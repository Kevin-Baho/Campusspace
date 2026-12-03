<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Models\User;
use App\Support\CampusCache;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->safe()->except(['avatar', 'remove_avatar']);
        $user->fill($validated);

        $emailChanged = $user->isDirty('email');
        if ($emailChanged) {
            $user->email_verified_at = null;
        }

        $deleteAvatarFile = function (?string $avatarPath) {
            if ($avatarPath && str_starts_with($avatarPath, '/uploads/avatars/')) {
                $full = public_path(ltrim($avatarPath, '/'));
                if (is_file($full)) {
                    @unlink($full);
                }
            }
        };

        $oldAvatarToDelete = null;

        if ($request->boolean('remove_avatar')) {
            $oldAvatarToDelete = $user->avatar;
            $user->avatar = null;
            $user->avatar_data = null;
        }

        if ($request->hasFile('avatar')) {
            $file = $request->file('avatar');
            $oldAvatarToDelete = $oldAvatarToDelete ?? $user->avatar;
            $user->avatar_data = $this->encodeAvatarDataUri($file);
            $user->avatar = '/avatars/' . $user->id . '?v=' . time();
        }

        $user->save();

        if ($oldAvatarToDelete && $oldAvatarToDelete !== $user->avatar) {
            $deleteAvatarFile($oldAvatarToDelete);
        }

        if ($emailChanged && $user instanceof MustVerifyEmail) {
            $user->sendEmailVerificationNotification();
        }

        return Redirect::route('profile.edit')->with('success', 'Profil berhasil diperbarui.');
    }

    /**
     * Serve persistent avatar image from database (or legacy local file).
     */
    public function showAvatar(User $user)
    {
        $dataUri = $user->avatar_data;
        if (is_string($dataUri) && preg_match('/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/', $dataUri, $m)) {
            $binary = base64_decode($m[2], true);
            if ($binary !== false) {
                return response($binary, 200, [
                    'Content-Type' => $m[1],
                    'Cache-Control' => 'public, max-age=604800',
                ]);
            }
        }

        if ($user->avatar && str_starts_with($user->avatar, '/uploads/avatars/')) {
            $full = public_path(ltrim(explode('?', $user->avatar)[0], '/'));
            if (is_file($full)) {
                return response()->file($full, [
                    'Cache-Control' => 'public, max-age=604800',
                ]);
            }
        }

        abort(404);
    }

    private function encodeAvatarDataUri(\Illuminate\Http\UploadedFile $file): string
    {
        $raw = @file_get_contents($file->getRealPath());
        $mime = $file->getMimeType() ?: 'image/jpeg';

        if ($raw !== false && function_exists('imagecreatefromstring') && function_exists('imagejpeg')) {
            $img = @imagecreatefromstring($raw);
            if ($img !== false) {
                $w = imagesx($img);
                $h = imagesy($img);
                $maxDim = 256;
                if ($w > $maxDim || $h > $maxDim) {
                    $scale = min($maxDim / max($w, 1), $maxDim / max($h, 1));
                    $nw = max(1, (int) round($w * $scale));
                    $nh = max(1, (int) round($h * $scale));
                    $resized = imagecreatetruecolor($nw, $nh);
                    imagecopyresampled($resized, $img, 0, 0, 0, 0, $nw, $nh, $w, $h);
                    imagedestroy($img);
                    $img = $resized;
                }
                ob_start();
                imagejpeg($img, null, 82);
                $jpeg = ob_get_clean();
                imagedestroy($img);
                if (is_string($jpeg) && $jpeg !== '') {
                    return 'data:image/jpeg;base64,' . base64_encode($jpeg);
                }
            }
        }

        return 'data:' . $mime . ';base64,' . base64_encode((string) $raw);
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();
        $avatar = $user->avatar;

        Auth::logout();

        $user->delete();

        if ($avatar && str_starts_with($avatar, '/uploads/avatars/')) {
            $full = public_path(ltrim($avatar, '/'));
            if (is_file($full)) {
                @unlink($full);
            }
        }

        CampusCache::forgetBookingRelated();
        CampusCache::forgetReviewRelated();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
