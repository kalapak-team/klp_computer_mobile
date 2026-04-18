<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Inventory;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Services\ReportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    protected ReportService $reportService;

    public function __construct(ReportService $reportService)
    {
        $this->reportService = $reportService;
    }

    public function index(): JsonResponse
    {
        $totalRevenue = Order::where('status', '!=', 'cancelled')->sum('total');
        $totalOrders = Order::count();
        $totalCustomers = User::whereHas('roles', fn($q) => $q->where('name', 'customer'))->count();
        $totalProducts = Product::count();

        $revenueChart = Order::where('status', '!=', 'cancelled')
            ->selectRaw('DATE(created_at) as date, SUM(total) as revenue')
            ->groupBy('date')
            ->orderBy('date')
            ->limit(30)
            ->get();

        $recentOrders = Order::with(['user:id,name,email'])
            ->orderByDesc('created_at')
            ->limit(10)
            ->get();

        $orderStatusBreakdown = Order::selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        $topSellingProducts = Product::orderByDesc('sales_count')
            ->limit(10)
            ->get(['id', 'name', 'slug', 'thumbnail', 'sales_count', 'price']);

        $lowStockAlerts = Inventory::with('product:id,name,sku')
            ->whereRaw('quantity - reserved_quantity <= 10')
            ->limit(20)
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Dashboard data retrieved.',
            'data' => [
                'total_revenue' => $totalRevenue,
                'total_orders' => $totalOrders,
                'total_customers' => $totalCustomers,
                'total_products' => $totalProducts,
                'revenue_chart' => $revenueChart,
                'recent_orders' => $recentOrders,
                'order_status_breakdown' => $orderStatusBreakdown,
                'top_selling_products' => $topSellingProducts,
                'low_stock_alerts' => $lowStockAlerts,
            ],
        ], 200);
    }
}
