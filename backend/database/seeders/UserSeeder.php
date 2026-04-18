<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Super Admin
        $superadmin = User::updateOrCreate(
            ['email' => 'admin@klpcomputer.com'],
            [
                'name' => 'Super Admin',
                'email' => 'admin@klpcomputer.com',
                'password' => Hash::make('password'),
                'phone' => '012345678',
                'email_verified_at' => now(),
                'is_active' => true,
                'is_verified' => true,
                'role_id' => 4,
            ]
        );
        $superadmin->roles()->syncWithoutDetaching([4]); // superadmin role

        // Sample Customer
        $customer = User::updateOrCreate(
            ['email' => 'customer@example.com'],
            [
                'name' => 'John Customer',
                'email' => 'customer@example.com',
                'password' => Hash::make('password'),
                'phone' => '098765432',
                'email_verified_at' => now(),
                'is_active' => true,
                'is_verified' => true,
                'role_id' => 2,
            ]
        );
        $customer->roles()->syncWithoutDetaching([2]); // customer role
    }
}
