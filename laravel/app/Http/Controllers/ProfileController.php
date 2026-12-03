<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Support\CampusCache;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Str;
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
        $newUploadedPath = null;

        if ($request->boolean('remove_avatar')) {
            $oldAvatarToDelete = $user->avatar;
            $user->avatar = null;
        }

        if ($request->hasFile('avatar')) {
            $dir = public_path('uploads/avatars');
            if (!is_dir($dir)) {
                mkdir($dir, 0755, true);
            }
            $file = $request->file('avatar');
            $ext = $file->extension() ?: 'jpg';
            $filename = 'avatar_' . $user->id . '_' . time() . '_' . Str::random(8) . '.' . $ext;
            $file->move($dir, $filename);
            $newUploadedPath = '/uploads/avatars/' . $filename;
            $oldAvatarToDelete = $oldAvatarToDelete ?? $user->avatar;
            $user->avatar = $newUploadedPath;
        }

        try {
            $user->save();
        } catch (\Throwable $e) {
            if ($newUploadedPath) {
                $deleteAvatarFile($newUploadedPath);
            }
            throw $e;
        }

        if ($oldAvatarToDelete && $oldAvatarToDelete !== $user->avatar) {
            $deleteAvatarFile($oldAvatarToDelete);
        }

        if ($emailChanged && $user instanceof MustVerifyEmail) {
            $user->sendEmailVerificationNotification();
        }

        return Redirect::route('profile.edit')->with('success', 'Profil berhasil diperbarui.');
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
