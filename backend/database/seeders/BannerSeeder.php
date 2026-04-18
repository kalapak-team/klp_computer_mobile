<?php

namespace Database\Seeders;

use App\Models\Banner;
use Illuminate\Database\Seeder;

class BannerSeeder extends Seeder
{
    public function run(): void
    {
        $banners = [
            [
                'title' => 'iPhone 15 Series',
                'subtitle' => 'A17 Pro · Titanium Design · ProRAW Camera',
                'image' => 'https://picsum.photos/seed/banner-iphone15/900/400',
                'link_type' => 'category',
                'link_value' => 'iphone',
                'position' => 'home',
                'is_active' => true,
                'sort_order' => 1,
                'starts_at' => now(),
                'ends_at' => now()->addMonths(3),
            ],
            [
                'title' => 'Gaming Laptop Sale',
                'subtitle' => 'Up to 20% Off · RTX 4070 & 4080 · Free Delivery',
                'image' => 'https://picsum.photos/seed/banner-gaming2024/900/400',
                'link_type' => 'category',
                'link_value' => 'gaming-laptops',
                'position' => 'home',
                'is_active' => true,
                'sort_order' => 2,
                'starts_at' => now(),
                'ends_at' => now()->addMonths(1),
            ],
            [
                'title' => 'Samsung Galaxy S24 Ultra',
                'subtitle' => 'Galaxy AI · 200MP Camera · Titanium Frame',
                'image' => 'https://picsum.photos/seed/banner-samsung-s24/900/400',
                'link_type' => 'category',
                'link_value' => 'android-phones',
                'position' => 'home',
                'is_active' => true,
                'sort_order' => 3,
                'starts_at' => now(),
                'ends_at' => now()->addMonths(2),
            ],
            [
                'title' => 'MacBook Pro with M3 Max',
                'subtitle' => 'Pro Performance · Up to 128GB Memory · 22hr Battery',
                'image' => 'https://picsum.photos/seed/banner-macbookpro/900/400',
                'link_type' => 'category',
                'link_value' => 'ultrabooks',
                'position' => 'home',
                'is_active' => true,
                'sort_order' => 4,
                'starts_at' => now(),
                'ends_at' => now()->addMonths(3),
            ],
        ];

        foreach ($banners as $banner) {
            Banner::updateOrCreate(['title' => $banner['title']], $banner);
        }
    }
}

