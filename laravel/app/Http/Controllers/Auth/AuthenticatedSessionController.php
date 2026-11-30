<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(Request $request): Response
    {
        // Simpan redirect URL jika dikirim dari tombol Booking Now / fasilitas publik
        if ($request->has('redirect') && !session()->has('url.intended')) {
            session(['url.intended' => $request->input('redirect')]);
        }

        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
            'redirect' => $request->input('redirect'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): SymfonyResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        // Prioritas ke intended URL (misal: /bookings/create?unit=5 atau halaman fasilitas yang sebelumnya dibuka)
        $defaultRoute = $request->user()?->isAdmin()
            ? route('admin.dashboard', absolute: false)
            : route('dashboard', absolute: false);

        $target = $request->filled('redirect')
            ? $request->input('redirect')
            : redirect()->intended($defaultRoute)->getTargetUrl();

        if ($request->inertia()) {
            return Inertia::location($target);
        }

        return redirect()->to($target);
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): SymfonyResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        if ($request->inertia()) {
            return Inertia::location('/');
        }

        return redirect('/');
    }
}
