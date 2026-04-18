<?php

namespace Database\Seeders;

use App\Models\Brand;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BrandSeeder extends Seeder
{
    public function run(): void
    {
        $brands = [
            ['name' => 'Apple', 'slug' => 'apple', 'description' => 'Apple Inc. - Think Different', 'is_active' => true],
            ['name' => 'Samsung', 'slug' => 'samsung', 'description' => 'Samsung Electronics', 'is_active' => true],
            ['name' => 'ASUS', 'slug' => 'asus', 'description' => 'ASUSTeK Computer Inc.', 'is_active' => true],
            ['name' => 'Lenovo', 'slug' => 'lenovo', 'description' => 'Lenovo Group Limited', 'is_active' => true],
            ['name' => 'HP', 'slug' => 'hp', 'description' => 'Hewlett-Packard', 'is_active' => true],
            ['name' => 'Dell', 'slug' => 'dell', 'description' => 'Dell Technologies', 'is_active' => true],
            ['name' => 'Xiaomi', 'slug' => 'xiaomi', 'description' => 'Xiaomi Corporation', 'is_active' => true],
            ['name' => 'OPPO', 'slug' => 'oppo', 'description' => 'OPPO Electronics', 'is_active' => true],
            ['name' => 'Huawei', 'slug' => 'huawei', 'description' => 'Huawei Technologies', 'is_active' => true],
            ['name' => 'Acer', 'slug' => 'acer', 'description' => 'Acer Inc.', 'is_active' => true],
        ];

        foreach ($brands as $brand) {
            Brand::updateOrCreate(['slug' => $brand['slug']], $brand);
        }
    }
}
