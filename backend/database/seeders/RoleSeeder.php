<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['id' => 1, 'name' => 'guest', 'display_name' => 'Guest', 'description' => 'Guest user with limited access'],
            ['id' => 2, 'name' => 'customer', 'display_name' => 'Customer', 'description' => 'Registered customer'],
            ['id' => 3, 'name' => 'admin', 'display_name' => 'Administrator', 'description' => 'Site administrator'],
            ['id' => 4, 'name' => 'superadmin', 'display_name' => 'Super Administrator', 'description' => 'Full access super administrator'],
        ];

        foreach ($roles as $role) {
            Role::updateOrCreate(['id' => $role['id']], $role);
        }
    }
}
