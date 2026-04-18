<?php

namespace App\Repositories;

use App\Models\User;
use App\Repositories\Interfaces\UserRepositoryInterface;
use Illuminate\Support\Facades\DB;

class UserRepository implements UserRepositoryInterface
{
    public function getAll(array $filters = [], int $perPage = 15)
    {
        $query = User::with('roles');

        if (!empty($filters['role'])) {
            $query->whereHas('roles', function ($q) use ($filters) {
                $q->where('name', $filters['role']);
            });
        }

        if (isset($filters['is_active'])) {
            $query->where('is_active', $filters['is_active']);
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'ILIKE', "%{$search}%")
                    ->orWhere('email', 'ILIKE', "%{$search}%")
                    ->orWhere('phone', 'ILIKE', "%{$search}%");
            });
        }

        return $query->orderByDesc('created_at')->paginate($perPage);
    }

    public function findById(string $id)
    {
        return User::with(['roles', 'addresses'])->findOrFail($id);
    }

    public function findByEmail(string $email)
    {
        return User::with('roles')->where('email', $email)->first();
    }

    public function create(array $data)
    {
        return User::create($data);
    }

    public function update(string $id, array $data)
    {
        $user = User::findOrFail($id);
        $user->update($data);
        return $user->fresh();
    }

    public function delete(string $id)
    {
        $user = User::findOrFail($id);
        return $user->delete();
    }

    public function getCustomerStats()
    {
        return [
            'total_customers' => User::whereHas('roles', fn($q) => $q->where('name', 'customer'))->count(),
            'active_customers' => User::whereHas('roles', fn($q) => $q->where('name', 'customer'))
                ->where('is_active', true)->count(),
            'verified_customers' => User::whereHas('roles', fn($q) => $q->where('name', 'customer'))
                ->where('is_verified', true)->count(),
            'new_customers_today' => User::whereHas('roles', fn($q) => $q->where('name', 'customer'))
                ->whereDate('created_at', today())->count(),
            'new_customers_this_month' => User::whereHas('roles', fn($q) => $q->where('name', 'customer'))
                ->whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year)
                ->count(),
        ];
    }
}
