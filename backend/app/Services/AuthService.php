<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class AuthService
{
    public function register(array $data): User
    {
        $data['password'] = Hash::make($data['password']);
        $data['role_id'] = 2; // customer role
        $user = User::create($data);

        // Assign customer role (many-to-many pivot)
        $user->roles()->attach(2);

        // Generate and send OTP
        $this->generateOtp($user->email);

        return $user;
    }

    public function login(array $credentials): ?array
    {
        $user = User::where('email', $credentials['email'])->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return null;
        }

        if (!$user->is_active) {
            return null;
        }

        // Update last login
        $user->update([
            'last_login_at' => now(),
            'fcm_token' => $credentials['fcm_token'] ?? $user->fcm_token,
        ]);

        $token = $user->createToken('mobile-app')->plainTextToken;

        return [
            'user' => $user->load('roles'),
            'token' => $token,
        ];
    }

    public function logout(User $user): void
    {
        $user->currentAccessToken()->delete();
    }

    public function generateOtp(string $email): string
    {
        $otp = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        Cache::put("otp:{$email}", $otp, now()->addMinutes(10));
        return $otp;
    }

    public function verifyOtp(string $email, string $otp): bool
    {
        $cachedOtp = Cache::get("otp:{$email}");
        if ($cachedOtp && $cachedOtp === $otp) {
            Cache::forget("otp:{$email}");
            User::where('email', $email)->update([
                'is_verified' => true,
                'email_verified_at' => now(),
            ]);
            return true;
        }
        return false;
    }

    public function resetPassword(string $email, string $password): void
    {
        User::where('email', $email)->update([
            'password' => Hash::make($password),
        ]);
    }
}
