<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function showLoginForm()
    {
        if (Auth::check()) {
            return redirect()->route('dashboard');
        }
        return view('auth.login');
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email'    => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        // Fallback for username login (matches vanilla)
        if (!filter_var($credentials['email'], FILTER_VALIDATE_EMAIL)) {
            $user = \App\Models\User::where('name', $credentials['email'])->first();
            if ($user) {
                $credentials['email'] = $user->email;
            }
        }

        if (!Auth::attempt([
            'email'    => $credentials['email'],
            'password' => $credentials['password'],
        ], $request->boolean('remember'))) {
            throw ValidationException::withMessages(['email' => 'Invalid email or password.']);
        }

        $user = Auth::user();

        // Inactive guard
        if (!$user->active || strtolower($user->status) !== 'active') {
            Auth::logout();
            throw ValidationException::withMessages(['email' => 'This account is inactive.']);
        }

        $request->session()->regenerate();
        ActivityLog::record('Logged In', 'Authentication', 'User logged in', $user->email);

        return redirect()->intended(route('dashboard'));
    }

  public function logout(Request $request)
{
    Auth::guard('web')->logout();

    $request->session()->invalidate();
    $request->session()->regenerateToken();

    return redirect()->route('login');
}
}