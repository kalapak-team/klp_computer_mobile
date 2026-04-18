<?php

namespace App\Policies;

use App\Models\Order;
use App\Models\User;

class OrderPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Order $order): bool
    {
        return $user->id === $order->user_id
            || $user->hasRole('admin')
            || $user->hasRole('superadmin');
    }

    public function create(User $user): bool
    {
        return $user->hasRole('customer');
    }

    public function update(User $user, Order $order): bool
    {
        return $user->hasRole('admin') || $user->hasRole('superadmin');
    }

    public function cancel(User $user, Order $order): bool
    {
        return $user->id === $order->user_id
            && in_array($order->status, ['pending', 'confirmed']);
    }

    public function delete(User $user, Order $order): bool
    {
        return $user->hasRole('superadmin');
    }
}
