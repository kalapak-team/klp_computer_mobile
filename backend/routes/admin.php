<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\BrandController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\InventoryController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\CouponController;
use App\Http\Controllers\Admin\BannerController;
use App\Http\Controllers\Admin\ReviewController;
use App\Http\Controllers\Admin\NotificationController;
use App\Http\Controllers\Admin\SettingsController;
use App\Http\Controllers\Admin\ActivityLogController;
use App\Http\Controllers\Admin\Auth\LoginController;

/*
|--------------------------------------------------------------------------
| Admin Routes
|--------------------------------------------------------------------------
|
| Routes for the admin panel using Inertia.js.
| All routes are prefixed with 'admin' and use the 'admin' middleware group.
|
*/

// Admin Auth (Guest)
Route::middleware('guest')->group(function () {
    Route::get('login', [LoginController::class, 'showLoginForm'])->name('admin.login');
    Route::post('login', [LoginController::class, 'login'])->name('admin.login.submit');
});

// Admin Protected Routes
Route::middleware(['auth', 'role:admin,superadmin'])->group(function () {
    Route::post('logout', [LoginController::class, 'logout'])->name('admin.logout');

    // Dashboard
    Route::get('/', [DashboardController::class, 'index'])->name('admin.dashboard');

    // Products
    Route::resource('products', ProductController::class)->names('admin.products');

    // Categories
    Route::resource('categories', CategoryController::class)->names('admin.categories');

    // Brands
    Route::resource('brands', BrandController::class)->names('admin.brands');

    // Orders
    Route::resource('orders', OrderController::class)->only(['index', 'show', 'update'])->names('admin.orders');
    Route::patch('orders/{order}/status', [OrderController::class, 'updateStatus'])->name('admin.orders.status');

    // Users
    Route::resource('users', UserController::class)->names('admin.users');
    Route::patch('users/{user}/toggle-status', [UserController::class, 'toggleStatus'])->name('admin.users.toggle-status');

    // Inventory
    Route::get('inventory', [InventoryController::class, 'index'])->name('admin.inventory.index');
    Route::patch('inventory/{product}', [InventoryController::class, 'update'])->name('admin.inventory.update');
    Route::get('inventory/low-stock', [InventoryController::class, 'lowStock'])->name('admin.inventory.low-stock');

    // Reports
    Route::get('reports', [ReportController::class, 'index'])->name('admin.reports.index');
    Route::get('reports/sales', [ReportController::class, 'sales'])->name('admin.reports.sales');
    Route::get('reports/products', [ReportController::class, 'products'])->name('admin.reports.products');
    Route::get('reports/customers', [ReportController::class, 'customers'])->name('admin.reports.customers');
    Route::post('reports/export', [ReportController::class, 'export'])->name('admin.reports.export');

    // Coupons
    Route::resource('coupons', CouponController::class)->names('admin.coupons');

    // Banners
    Route::resource('banners', BannerController::class)->names('admin.banners');
    Route::patch('banners/{banner}/toggle', [BannerController::class, 'toggle'])->name('admin.banners.toggle');

    // Reviews
    Route::get('reviews', [ReviewController::class, 'index'])->name('admin.reviews.index');
    Route::patch('reviews/{review}/approve', [ReviewController::class, 'approve'])->name('admin.reviews.approve');
    Route::delete('reviews/{review}', [ReviewController::class, 'destroy'])->name('admin.reviews.destroy');

    // Notifications
    Route::get('notifications', [NotificationController::class, 'index'])->name('admin.notifications.index');
    Route::post('notifications', [NotificationController::class, 'send'])->name('admin.notifications.send');

    // Settings
    Route::get('settings', [SettingsController::class, 'index'])->name('admin.settings.index');
    Route::put('settings', [SettingsController::class, 'update'])->name('admin.settings.update');

    // Activity Logs
    Route::get('activity-logs', [ActivityLogController::class, 'index'])->name('admin.activity-logs.index');
});
