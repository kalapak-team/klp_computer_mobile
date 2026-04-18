<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ReportService
{
    public function getSalesReport(array $dateRange): array
    {
        $query = Order::where('status', '!=', 'cancelled');

        if (!empty($dateRange['from'])) {
            $query->whereDate('created_at', '>=', $dateRange['from']);
        }

        if (!empty($dateRange['to'])) {
            $query->whereDate('created_at', '<=', $dateRange['to']);
        }

        return [
            'total_orders' => $query->count(),
            'total_revenue' => $query->sum('total'),
            'total_discount' => $query->sum('discount_amount'),
            'total_shipping' => $query->sum('shipping_fee'),
            'total_tax' => $query->sum('tax_amount'),
            'average_order_value' => round($query->avg('total') ?? 0, 2),
            'daily_sales' => (clone $query)
                ->select(
                    DB::raw('DATE(created_at) as date'),
                    DB::raw('COUNT(*) as orders'),
                    DB::raw('SUM(total) as revenue')
                )
                ->groupBy('date')
                ->orderBy('date')
                ->get(),
        ];
    }

    public function getProductReport(array $dateRange): array
    {
        $query = DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->where('orders.status', '!=', 'cancelled');

        if (!empty($dateRange['from'])) {
            $query->whereDate('orders.created_at', '>=', $dateRange['from']);
        }

        if (!empty($dateRange['to'])) {
            $query->whereDate('orders.created_at', '<=', $dateRange['to']);
        }

        return [
            'top_selling' => (clone $query)
                ->select(
                    'order_items.product_id',
                    'order_items.product_name',
                    DB::raw('SUM(order_items.quantity) as total_sold'),
                    DB::raw('SUM(order_items.subtotal) as total_revenue')
                )
                ->groupBy('order_items.product_id', 'order_items.product_name')
                ->orderByDesc('total_sold')
                ->limit(20)
                ->get(),
            'total_products_sold' => (clone $query)->sum('order_items.quantity'),
            'unique_products_sold' => (clone $query)->distinct('order_items.product_id')->count('order_items.product_id'),
        ];
    }

    public function getCustomerReport(array $dateRange): array
    {
        $query = User::whereHas('roles', fn($q) => $q->where('name', 'customer'));

        if (!empty($dateRange['from'])) {
            $query->whereDate('created_at', '>=', $dateRange['from']);
        }

        if (!empty($dateRange['to'])) {
            $query->whereDate('created_at', '<=', $dateRange['to']);
        }

        $topCustomers = DB::table('users')
            ->join('orders', 'users.id', '=', 'orders.user_id')
            ->where('orders.status', '!=', 'cancelled')
            ->select(
                'users.id',
                'users.name',
                'users.email',
                DB::raw('COUNT(orders.id) as total_orders'),
                DB::raw('SUM(orders.total) as total_spent')
            )
            ->groupBy('users.id', 'users.name', 'users.email')
            ->orderByDesc('total_spent')
            ->limit(20)
            ->get();

        return [
            'new_customers' => $query->count(),
            'top_customers' => $topCustomers,
        ];
    }

    public function getDashboardStats(): array
    {
        $today = today();
        $thisMonth = now()->startOfMonth();

        return [
            'total_products' => Product::where('status', 'active')->count(),
            'total_orders' => Order::count(),
            'total_customers' => User::whereHas('roles', fn($q) => $q->where('name', 'customer'))->count(),
            'total_revenue' => Order::where('status', '!=', 'cancelled')->sum('total'),
            'today_orders' => Order::whereDate('created_at', $today)->count(),
            'today_revenue' => Order::whereDate('created_at', $today)->where('status', '!=', 'cancelled')->sum('total'),
            'month_orders' => Order::where('created_at', '>=', $thisMonth)->count(),
            'month_revenue' => Order::where('created_at', '>=', $thisMonth)->where('status', '!=', 'cancelled')->sum('total'),
            'pending_orders' => Order::where('status', 'pending')->count(),
            'low_stock_count' => DB::table('inventories')
                ->whereColumn('quantity', '<=', 'low_stock_threshold')
                ->count(),
        ];
    }

    public function getRevenueChart(string $period = 'monthly'): array
    {
        $query = Order::where('status', '!=', 'cancelled');

        if ($period === 'daily') {
            return $query->select(
                DB::raw('DATE(created_at) as label'),
                DB::raw('SUM(total) as revenue'),
                DB::raw('COUNT(*) as orders')
            )
                ->where('created_at', '>=', now()->subDays(30))
                ->groupBy('label')
                ->orderBy('label')
                ->get()
                ->toArray();
        }

        if ($period === 'weekly') {
            return $query->select(
                DB::raw("TO_CHAR(created_at, 'IYYY-IW') as label"),
                DB::raw('SUM(total) as revenue'),
                DB::raw('COUNT(*) as orders')
            )
                ->where('created_at', '>=', now()->subWeeks(12))
                ->groupBy('label')
                ->orderBy('label')
                ->get()
                ->toArray();
        }

        // monthly
        return $query->select(
            DB::raw("TO_CHAR(created_at, 'YYYY-MM') as label"),
            DB::raw('SUM(total) as revenue'),
            DB::raw('COUNT(*) as orders')
        )
            ->where('created_at', '>=', now()->subMonths(12))
            ->groupBy('label')
            ->orderBy('label')
            ->get()
            ->toArray();
    }

    public function getOrderStatusChart(): array
    {
        return Order::select('status', DB::raw('COUNT(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();
    }
}
