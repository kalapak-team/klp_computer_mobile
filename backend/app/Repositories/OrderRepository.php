<?php

namespace App\Repositories;

use App\Models\Order;
use App\Repositories\Interfaces\OrderRepositoryInterface;
use Illuminate\Support\Facades\DB;

class OrderRepository implements OrderRepositoryInterface
{
    public function getAll(array $filters = [], int $perPage = 15)
    {
        $query = Order::with(['user', 'items', 'payment']);

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['payment_status'])) {
            $query->where('payment_status', $filters['payment_status']);
        }

        if (!empty($filters['date_from'])) {
            $query->whereDate('created_at', '>=', $filters['date_from']);
        }

        if (!empty($filters['date_to'])) {
            $query->whereDate('created_at', '<=', $filters['date_to']);
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'ILIKE', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('name', 'ILIKE', "%{$search}%")
                            ->orWhere('email', 'ILIKE', "%{$search}%");
                    });
            });
        }

        return $query->orderByDesc('created_at')->paginate($perPage);
    }

    public function findById(string $id)
    {
        return Order::with(['user', 'items.product', 'items.variant', 'payment', 'address', 'trackings', 'coupon'])
            ->findOrFail($id);
    }

    public function findByOrderNumber(string $orderNumber)
    {
        return Order::with(['user', 'items.product', 'items.variant', 'payment', 'address', 'trackings'])
            ->where('order_number', $orderNumber)
            ->firstOrFail();
    }

    public function getByUser(string $userId, array $filters = [], int $perPage = 15)
    {
        $query = Order::with(['items.product', 'payment'])
            ->where('user_id', $userId);

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query->orderByDesc('created_at')->paginate($perPage);
    }

    public function create(array $data)
    {
        return Order::create($data);
    }

    public function updateStatus(string $id, string $status)
    {
        $order = Order::findOrFail($id);

        $updateData = ['status' => $status];

        if ($status === 'confirmed') {
            $updateData['confirmed_at'] = now();
        } elseif ($status === 'shipped') {
            $updateData['shipped_at'] = now();
        } elseif ($status === 'delivered') {
            $updateData['delivered_at'] = now();
        }

        $order->update($updateData);

        return $order->fresh();
    }

    public function getRecentOrders(int $limit = 10)
    {
        return Order::with(['user', 'items'])
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get();
    }

    public function getOrderStats()
    {
        return [
            'total_orders' => Order::count(),
            'pending_orders' => Order::where('status', 'pending')->count(),
            'processing_orders' => Order::where('status', 'processing')->count(),
            'completed_orders' => Order::where('status', 'delivered')->count(),
            'cancelled_orders' => Order::where('status', 'cancelled')->count(),
            'total_revenue' => Order::where('status', '!=', 'cancelled')->sum('total'),
            'today_orders' => Order::whereDate('created_at', today())->count(),
            'today_revenue' => Order::whereDate('created_at', today())
                ->where('status', '!=', 'cancelled')
                ->sum('total'),
        ];
    }
}
