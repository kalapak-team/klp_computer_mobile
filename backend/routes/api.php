<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Auth\RegisterController;
use App\Http\Controllers\Api\V1\Auth\LoginController;
use App\Http\Controllers\Api\V1\Auth\LogoutController;
use App\Http\Controllers\Api\V1\Auth\ForgotPasswordController;
use App\Http\Controllers\Api\V1\Auth\VerifyEmailController;
use App\Http\Controllers\Api\V1\Products\ProductController;
use App\Http\Controllers\Api\V1\Products\ProductSearchController;
use App\Http\Controllers\Api\V1\Products\ProductReviewController;
use App\Http\Controllers\Api\V1\Categories\CategoryController;
use App\Http\Controllers\Api\V1\Brands\BrandController;
use App\Http\Controllers\Api\V1\Cart\CartController;
use App\Http\Controllers\Api\V1\Wishlist\WishlistController;
use App\Http\Controllers\Api\V1\Orders\OrderController;
use App\Http\Controllers\Api\V1\Orders\OrderTrackingController;
use App\Http\Controllers\Api\V1\Payments\PaymentController;
use App\Http\Controllers\Api\V1\Payments\WebhookController;
use App\Http\Controllers\Api\V1\Users\ProfileController;
use App\Http\Controllers\Api\V1\Users\AddressController;
use App\Http\Controllers\Api\V1\Notifications\NotificationController;
use App\Http\Controllers\Api\V1\Banners\BannerController;

Route::prefix('v1')->middleware(['api.version', 'localization'])->group(function () {
    // Public Auth
    Route::post('auth/register', RegisterController::class);
    Route::post('auth/login', LoginController::class)->middleware('throttle:5,1');
    Route::post('auth/forgot-password', [ForgotPasswordController::class, 'send']);
    Route::post('auth/reset-password', [ForgotPasswordController::class, 'reset']);
    Route::post('auth/verify-otp', [VerifyEmailController::class, '__invoke']);

    // Public Product/Catalog
    Route::get('products', [ProductController::class, 'index']);
    Route::get('products/featured', [ProductController::class, 'featured']);
    Route::get('products/new-arrivals', [ProductController::class, 'newArrivals']);
    Route::get('products/{slug}', [ProductController::class, 'show']);
    Route::get('products/{slug}/reviews', [ProductReviewController::class, 'index']);
    Route::get('categories', [CategoryController::class, 'index']);
    Route::get('categories/{slug}', [CategoryController::class, 'show']);
    Route::get('brands', [BrandController::class, 'index']);
    Route::get('brands/{slug}', [BrandController::class, 'show']);
    Route::get('banners', [BannerController::class, 'index']);
    Route::get('search', [ProductSearchController::class, 'search']);
    Route::get('search/suggestions', [ProductSearchController::class, 'suggestions']);

    // Authenticated routes
    Route::middleware(['auth:sanctum', 'check.status'])->group(function () {
        // Auth
        Route::post('auth/logout', [LogoutController::class, '__invoke']);
        Route::get('auth/me', [AuthController::class, 'me']);

        // Cart
        Route::get('cart', [CartController::class, 'index']);
        Route::post('cart', [CartController::class, 'store']);
        Route::patch('cart/{id}', [CartController::class, 'update']);
        Route::delete('cart/{id}', [CartController::class, 'destroy']);
        Route::delete('cart', [CartController::class, 'clear']);

        // Wishlist
        Route::get('wishlist', [WishlistController::class, 'index']);
        Route::post('wishlist', [WishlistController::class, 'store']);
        Route::delete('wishlist/{id}', [WishlistController::class, 'destroy']);

        // Orders
        Route::get('orders', [OrderController::class, 'index']);
        Route::post('orders', [OrderController::class, 'store']);
        Route::get('orders/{id}', [OrderController::class, 'show']);
        Route::post('orders/{id}/cancel', [OrderController::class, 'cancel']);
        Route::get('orders/{id}/tracking', [OrderTrackingController::class, 'show']);

        // Payments
        Route::post('orders/{orderId}/pay', [PaymentController::class, 'process']);
        Route::get('orders/{orderId}/payment-status', [PaymentController::class, 'status']);

        // Profile
        Route::patch('profile', [ProfileController::class, 'update']);
        Route::patch('profile/password', [ProfileController::class, 'changePassword']);
        Route::post('profile/avatar', [ProfileController::class, 'uploadAvatar']);

        // Addresses
        Route::apiResource('addresses', AddressController::class);
        Route::patch('addresses/{id}/default', [AddressController::class, 'setDefault']);

        // Notifications
        Route::get('notifications', [NotificationController::class, 'index']);
        Route::get('notifications/unread-count', [NotificationController::class, 'unreadCount']);
        Route::patch('notifications/{id}/read', [NotificationController::class, 'markRead']);
        Route::post('notifications/read-all', [NotificationController::class, 'markAllRead']);

        // Reviews
        Route::post('reviews', [ProductReviewController::class, 'store']);
        Route::put('reviews/{id}', [ProductReviewController::class, 'update']);
    });

    // Webhook (no auth, verified by signature)
    Route::post('webhooks/payment', [WebhookController::class, 'handle']);
});
