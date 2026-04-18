<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Mobile Phones',
                'slug' => 'mobile-phones',
                'description' => 'Smartphones and feature phones',
                'icon' => '📱',
                'is_active' => true,
                'children' => [
                    ['name' => 'Android', 'slug' => 'android-phones', 'description' => 'Android smartphones', 'icon' => '🤖'],
                    ['name' => 'iPhone', 'slug' => 'iphone', 'description' => 'Apple iPhones', 'icon' => ''],
                ],
            ],
            [
                'name' => 'Laptops',
                'slug' => 'laptops',
                'description' => 'Notebook computers',
                'icon' => '💻',
                'is_active' => true,
                'children' => [
                    ['name' => 'Gaming', 'slug' => 'gaming-laptops', 'description' => 'Gaming laptops', 'icon' => '🎮'],
                    ['name' => 'Business', 'slug' => 'business-laptops', 'description' => 'Business laptops', 'icon' => '💼'],
                    ['name' => 'Ultrabook', 'slug' => 'ultrabooks', 'description' => 'Thin and light ultrabooks', 'icon' => '✨'],
                ],
            ],
            [
                'name' => 'Desktops',
                'slug' => 'desktops',
                'description' => 'Desktop computers',
                'icon' => '🖥️',
                'is_active' => true,
                'children' => [],
            ],
            [
                'name' => 'Tablets',
                'slug' => 'tablets',
                'description' => 'Tablet devices',
                'icon' => '📲',
                'is_active' => true,
                'children' => [],
            ],
            [
                'name' => 'Accessories',
                'slug' => 'accessories',
                'description' => 'Phone and computer accessories',
                'icon' => '🎧',
                'is_active' => true,
                'children' => [
                    ['name' => 'Cases', 'slug' => 'cases', 'description' => 'Phone and laptop cases', 'icon' => '🛡️'],
                    ['name' => 'Chargers', 'slug' => 'chargers', 'description' => 'Chargers and cables', 'icon' => '🔌'],
                    ['name' => 'Cables', 'slug' => 'cables', 'description' => 'Data and charging cables', 'icon' => '🔗'],
                    ['name' => 'Screen Protectors', 'slug' => 'screen-protectors', 'description' => 'Screen protection films and glass', 'icon' => '🔒'],
                ],
            ],
            [
                'name' => 'Parts',
                'slug' => 'parts',
                'description' => 'Computer parts and components',
                'icon' => '⚙️',
                'is_active' => true,
                'children' => [
                    ['name' => 'RAM', 'slug' => 'ram', 'description' => 'Memory modules', 'icon' => '🧮'],
                    ['name' => 'SSD', 'slug' => 'ssd', 'description' => 'Solid state drives', 'icon' => '💾'],
                    ['name' => 'GPU', 'slug' => 'gpu', 'description' => 'Graphics cards', 'icon' => '🖼️'],
                ],
            ],
        ];

        foreach ($categories as $categoryData) {
            $children = $categoryData['children'];
            unset($categoryData['children']);

            $parent = Category::updateOrCreate(
                ['slug' => $categoryData['slug']],
                array_merge($categoryData, ['sort_order' => 0])
            );

            foreach ($children as $index => $child) {
                Category::updateOrCreate(
                    ['slug' => $child['slug']],
                    array_merge($child, [
                        'parent_id' => $parent->id,
                        'is_active' => true,
                        'sort_order' => $index,
                    ])
                );
            }
        }
    }
}
