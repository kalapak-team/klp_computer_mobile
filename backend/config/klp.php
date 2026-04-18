<?php

return [
    'app_name' => env('APP_NAME', 'KLP Computer'),
    'currency' => [
        'default' => 'USD',
        'supported' => ['USD', 'KHR'],
        'khr_rate' => 4100,
    ],
    'pagination' => [
        'per_page' => 15,
        'max_per_page' => 100,
    ],
    'order' => [
        'prefix' => 'KLP',
        'tax_rate' => 0,
        'default_shipping_fee' => 2.50,
        'free_shipping_threshold' => 50.00,
    ],
    'otp' => [
        'length' => 6,
        'expiry_minutes' => 10,
    ],
    'upload' => [
        'max_size' => 2048,
        'allowed_types' => ['jpg', 'jpeg', 'png', 'webp'],
        'product_images_path' => 'products',
        'avatar_path' => 'avatars',
        'banner_path' => 'banners',
    ],
    'inventory' => [
        'low_stock_threshold' => 5,
    ],
    'cache' => [
        'products_ttl' => 300,
        'categories_ttl' => 3600,
        'brands_ttl' => 3600,
    ],
];
