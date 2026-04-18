<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\ProductSpecification;
use App\Models\Inventory;
use App\Models\Category;
use App\Models\Brand;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        // Base URL for picsum photos — reliable free CDN, no auth needed
        $img = fn(string $seed, int $w = 400, int $h = 400) => "https://picsum.photos/seed/{$seed}/{$w}/{$h}";

        $products = [
            // ── iPhones ──────────────────────────────────────────────────────────
            [
                'name' => 'iPhone 15 Pro Max',
                'category' => 'iphone', 'brand' => 'apple',
                'price' => 1019, 'compare_price' => 1199,
                'is_featured' => true, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.9, 'rating_count' => 2341,
                'short_description' => 'The most powerful iPhone ever with A17 Pro chip and titanium design.',
                'description' => 'Apple iPhone 15 Pro Max features the groundbreaking A17 Pro chip built on 3nm technology, a titanium frame, and the most advanced camera system ever in an iPhone. With ProMotion display at up to 120Hz and up to 29 hours battery life.',
                'images' => [
                    $img('iphone15promax1'), $img('iphone15promax2'), $img('iphone15promax3'),
                ],
                'specs' => [
                    'Display' => '6.7-inch Super Retina XDR, 120Hz ProMotion',
                    'Processor' => 'A17 Pro chip (3nm)',
                    'Storage' => '256GB / 512GB / 1TB',
                    'Camera' => '48MP Main + 12MP Ultra Wide + 12MP 5x Telephoto',
                    'Battery' => 'Up to 29 hours video playback',
                    'OS' => 'iOS 17',
                ],
            ],
            [
                'name' => 'iPhone 15',
                'category' => 'iphone', 'brand' => 'apple',
                'price' => 699, 'compare_price' => 799,
                'is_featured' => true, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.7, 'rating_count' => 1876,
                'short_description' => 'Dynamic Island comes to iPhone 15 with 48MP camera.',
                'description' => 'iPhone 15 introduces Dynamic Island, 48MP Main camera, and USB-C connectivity. Featuring a durable color-infused glass back and aluminum design, plus the A16 Bionic chip.',
                'images' => [
                    $img('iphone15-1'), $img('iphone15-2'),
                ],
                'specs' => [
                    'Display' => '6.1-inch Super Retina XDR',
                    'Processor' => 'A16 Bionic chip',
                    'Camera' => '48MP Main + 12MP Ultra Wide',
                    'Battery' => 'Up to 20 hours video playback',
                    'OS' => 'iOS 17',
                ],
            ],

            // ── Android Phones ────────────────────────────────────────────────────
            [
                'name' => 'Samsung Galaxy S24 Ultra',
                'category' => 'android-phones', 'brand' => 'samsung',
                'price' => 1099, 'compare_price' => 1299,
                'is_featured' => true, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.8, 'rating_count' => 3102,
                'short_description' => 'Galaxy AI meets S Pen. The ultimate Android flagship.',
                'description' => 'Samsung Galaxy S24 Ultra is packed with Galaxy AI features, an integrated S Pen, and a 200MP camera system. Powered by Snapdragon 8 Gen 3 with a 5000mAh battery and 45W fast charging.',
                'images' => [
                    $img('samsungs24ultra1'), $img('samsungs24ultra2'), $img('samsungs24ultra3'),
                ],
                'specs' => [
                    'Display' => '6.8-inch Dynamic AMOLED 2X, 120Hz',
                    'Processor' => 'Snapdragon 8 Gen 3',
                    'Camera' => '200MP + 12MP + 50MP + 10MP',
                    'Battery' => '5000mAh, 45W fast charging',
                    'OS' => 'Android 14, One UI 6.1',
                ],
            ],
            [
                'name' => 'Samsung Galaxy A55 5G',
                'category' => 'android-phones', 'brand' => 'samsung',
                'price' => 379, 'compare_price' => 449,
                'is_featured' => false, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.5, 'rating_count' => 892,
                'short_description' => 'Premium mid-range with 50MP OIS camera and 5000mAh.',
                'description' => 'Samsung Galaxy A55 5G offers a premium mid-range experience with Gorilla Glass Victus+ protection, 50MP OIS camera, and 5000mAh battery. Features Samsung security and IP67 water resistance.',
                'images' => [
                    $img('samsungA55-1'), $img('samsungA55-2'),
                ],
                'specs' => [
                    'Display' => '6.6-inch Super AMOLED, 120Hz',
                    'Camera' => '50MP OIS + 12MP Ultra Wide + 5MP Macro',
                    'Battery' => '5000mAh, 25W charging',
                    'Storage' => '128GB / 256GB',
                ],
            ],
            [
                'name' => 'Xiaomi 14 Pro',
                'category' => 'android-phones', 'brand' => 'xiaomi',
                'price' => 529, 'compare_price' => 649,
                'is_featured' => true, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.6, 'rating_count' => 674,
                'short_description' => 'Leica-tuned cameras with Snapdragon 8 Gen 3 power.',
                'description' => 'Xiaomi 14 Pro features a Leica-tuned triple camera system, Snapdragon 8 Gen 3, 50W wireless charging, and a stunning 6.73-inch LTPO AMOLED display with 1-120Hz adaptive refresh rate.',
                'images' => [
                    $img('xiaomi14pro-1'), $img('xiaomi14pro-2'),
                ],
                'specs' => [
                    'Display' => '6.73-inch LTPO AMOLED, 1-120Hz',
                    'Processor' => 'Snapdragon 8 Gen 3',
                    'Camera' => '50MP Leica + 50MP Telephoto + 50MP Ultra Wide',
                    'Battery' => '4880mAh, 120W HyperCharge',
                ],
            ],

            // ── Laptops ───────────────────────────────────────────────────────────
            [
                'name' => 'MacBook Pro 16" M3 Max',
                'category' => 'ultrabooks', 'brand' => 'apple',
                'price' => 2199, 'compare_price' => 2499,
                'is_featured' => true, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.9, 'rating_count' => 1543,
                'short_description' => 'The most powerful MacBook Pro ever for professionals.',
                'description' => 'MacBook Pro 16-inch with M3 Max chip delivers extraordinary performance with up to 128GB unified memory. Features a stunning Liquid Retina XDR display, ProRes video acceleration, and up to 22 hours battery life.',
                'images' => [
                    $img('macbookpro16-1'), $img('macbookpro16-2'), $img('macbookpro16-3'),
                ],
                'specs' => [
                    'Processor' => 'Apple M3 Max (16-core CPU)',
                    'Memory' => '36GB / 48GB / 128GB Unified Memory',
                    'Storage' => '512GB / 1TB / 2TB / 4TB SSD',
                    'Display' => '16.2-inch Liquid Retina XDR, 120Hz',
                    'Battery' => 'Up to 22 hours',
                    'Weight' => '2.14 kg',
                ],
            ],
            [
                'name' => 'MacBook Air 15" M3',
                'category' => 'ultrabooks', 'brand' => 'apple',
                'price' => 1149, 'compare_price' => 1299,
                'is_featured' => true, 'is_on_sale' => true, 'is_new' => false,
                'rating_avg' => 4.8, 'rating_count' => 987,
                'short_description' => 'The world\'s best consumer laptop just got bigger.',
                'description' => 'MacBook Air 15-inch with M3 chip is the world\'s best consumer laptop with up to 18 hours battery, a stunning Liquid Retina display, and fanless silent design.',
                'images' => [
                    $img('macbookair15-1'), $img('macbookair15-2'),
                ],
                'specs' => [
                    'Processor' => 'Apple M3 (8-core CPU, 10-core GPU)',
                    'Memory' => '8GB / 16GB / 24GB Unified Memory',
                    'Display' => '15.3-inch Liquid Retina',
                    'Battery' => 'Up to 18 hours',
                ],
            ],
            [
                'name' => 'ASUS ROG Strix G16',
                'category' => 'gaming-laptops', 'brand' => 'asus',
                'price' => 1349, 'compare_price' => 1599,
                'is_featured' => true, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.7, 'rating_count' => 765,
                'short_description' => 'RTX 4070 gaming powerhouse with 240Hz display.',
                'description' => 'ASUS ROG Strix G16 packs an RTX 4070 GPU, Intel Core i9-14900HX, 16GB DDR5 RAM, and a 240Hz ROG Nebula display. Dominate every game with ROG Intelligent Cooling and MUX Switch.',
                'images' => [
                    $img('asusrogstrix-1'), $img('asusrogstrix-2'), $img('asusrogstrix-3'),
                ],
                'specs' => [
                    'Processor' => 'Intel Core i9-14900HX',
                    'GPU' => 'NVIDIA GeForce RTX 4070 8GB GDDR6',
                    'Memory' => '16GB DDR5-4800',
                    'Display' => '16-inch FHD+, 240Hz ROG Nebula',
                    'Storage' => '1TB NVMe SSD',
                    'Battery' => '90Wh, 240W adapter',
                ],
            ],
            [
                'name' => 'Dell XPS 15',
                'category' => 'business-laptops', 'brand' => 'dell',
                'price' => 1199, 'compare_price' => 1399,
                'is_featured' => false, 'is_new' => false, 'is_on_sale' => true,
                'rating_avg' => 4.6, 'rating_count' => 534,
                'short_description' => 'Premium OLED laptop with InfinityEdge display.',
                'description' => 'Dell XPS 15 features an OLED InfinityEdge display, Intel Core Ultra 9, NVIDIA RTX 4060, and a premium aluminum chassis. The ultimate portable workstation for creative professionals.',
                'images' => [
                    $img('dellxps15-1'), $img('dellxps15-2'),
                ],
                'specs' => [
                    'Processor' => 'Intel Core Ultra 9 185H',
                    'GPU' => 'NVIDIA GeForce RTX 4060 8GB',
                    'Display' => '15.6-inch 3.5K OLED, 60Hz',
                    'Memory' => '16GB / 32GB / 64GB DDR5',
                    'Storage' => '512GB / 1TB / 2TB SSD',
                ],
            ],
            [
                'name' => 'Lenovo ThinkPad X1 Carbon',
                'category' => 'business-laptops', 'brand' => 'lenovo',
                'price' => 1249, 'compare_price' => 1449,
                'is_featured' => false, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.7, 'rating_count' => 412,
                'short_description' => 'Ultra-lightweight business laptop at 1.12 kg.',
                'description' => 'Lenovo ThinkPad X1 Carbon Gen 12 is the world\'s lightest business laptop at just 1.12 kg. Features Intel Core Ultra 7, stunning 2.8K OLED display, and MIL-SPEC durability tested to 12 military standards.',
                'images' => [
                    $img('thinkpadx1-1'), $img('thinkpadx1-2'),
                ],
                'specs' => [
                    'Processor' => 'Intel Core Ultra 7 165U',
                    'Display' => '14-inch 2.8K OLED, 120Hz',
                    'Memory' => '16GB / 32GB / 64GB LPDDR5',
                    'Weight' => '1.12 kg',
                    'Battery' => 'Up to 15 hours',
                ],
            ],
            [
                'name' => 'Acer Nitro V 16',
                'category' => 'gaming-laptops', 'brand' => 'acer',
                'price' => 769, 'compare_price' => 899,
                'is_featured' => false, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.4, 'rating_count' => 321,
                'short_description' => 'Budget gaming powerhouse with RTX 4060.',
                'description' => 'Acer Nitro V 16 delivers RTX 4060 performance at an affordable price. Features AMD Ryzen 7 8745H, 16GB DDR5, and a 165Hz IPS display perfect for gaming on a budget.',
                'images' => [
                    $img('acernitro-1'), $img('acernitro-2'),
                ],
                'specs' => [
                    'Processor' => 'AMD Ryzen 7 8745H',
                    'GPU' => 'NVIDIA GeForce RTX 4060 8GB',
                    'Display' => '16-inch FHD IPS, 165Hz',
                    'Memory' => '16GB DDR5',
                    'Storage' => '512GB NVMe SSD',
                ],
            ],

            // ── Tablets ───────────────────────────────────────────────────────────
            [
                'name' => 'iPad Pro 13" M4',
                'category' => 'tablets', 'brand' => 'apple',
                'price' => 1099, 'compare_price' => 1299,
                'is_featured' => true, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.9, 'rating_count' => 876,
                'short_description' => 'Thinnest Apple product ever with Ultra Retina XDR OLED.',
                'description' => 'iPad Pro with M4 chip features the world\'s most advanced display — an Ultra Retina XDR OLED — Apple Pencil Pro support, and desktop-class performance in an impossibly thin 5.1mm design.',
                'images' => [
                    $img('ipadprom4-1'), $img('ipadprom4-2'), $img('ipadprom4-3'),
                ],
                'specs' => [
                    'Processor' => 'Apple M4 (10-core CPU)',
                    'Display' => '13-inch Ultra Retina XDR OLED',
                    'Storage' => '256GB / 512GB / 1TB / 2TB',
                    'Camera' => '12MP Wide, 10MP Ultra Wide, LiDAR',
                    'Connectivity' => 'Wi-Fi 6E, Optional 5G',
                ],
            ],
            [
                'name' => 'Samsung Galaxy Tab S9',
                'category' => 'tablets', 'brand' => 'samsung',
                'price' => 679, 'compare_price' => 799,
                'is_featured' => false, 'is_new' => false, 'is_on_sale' => true,
                'rating_avg' => 4.6, 'rating_count' => 543,
                'short_description' => 'IP68 tablet with S Pen and Snapdragon 8 Gen 2.',
                'description' => 'Samsung Galaxy Tab S9 is the first Android tablet with IP68 water resistance. Features Snapdragon 8 Gen 2, Dynamic AMOLED 2X display, and the included S Pen for creative work.',
                'images' => [
                    $img('samsungtabs9-1'), $img('samsungtabs9-2'),
                ],
                'specs' => [
                    'Processor' => 'Snapdragon 8 Gen 2',
                    'Display' => '11-inch Dynamic AMOLED 2X, 120Hz',
                    'Storage' => '128GB / 256GB',
                    'Battery' => '8400mAh',
                    'S Pen' => 'Included',
                ],
            ],

            // ── Parts & Components ────────────────────────────────────────────────
            [
                'name' => 'Samsung 990 Pro 2TB SSD',
                'category' => 'ssd', 'brand' => 'samsung',
                'price' => 149, 'compare_price' => 179,
                'is_featured' => false, 'is_new' => false, 'is_on_sale' => true,
                'rating_avg' => 4.8, 'rating_count' => 1234,
                'short_description' => 'PCIe 4.0 NVMe SSD — up to 7450 MB/s reads.',
                'description' => 'Samsung 990 Pro 2TB NVMe M.2 SSD delivers sequential read speeds of up to 7450 MB/s and write speeds up to 6900 MB/s. Optimized for gaming, content creation, and heavy multitasking workloads.',
                'images' => [
                    $img('samsung990pro-1'), $img('samsung990pro-2'),
                ],
                'specs' => [
                    'Interface' => 'PCIe Gen 4.0 x4, NVMe 2.0',
                    'Sequential Read' => '7450 MB/s',
                    'Sequential Write' => '6900 MB/s',
                    'Capacity' => '2TB',
                    'TBW' => '1200 TBW',
                    'Warranty' => '5 Years',
                ],
            ],
            [
                'name' => 'Corsair Vengeance DDR5 32GB',
                'category' => 'ram', 'brand' => 'samsung',
                'price' => 79, 'compare_price' => 99,
                'is_featured' => false, 'is_new' => false, 'is_on_sale' => true,
                'rating_avg' => 4.7, 'rating_count' => 892,
                'short_description' => 'DDR5-5600 high-performance gaming RAM kit.',
                'description' => 'Corsair Vengeance DDR5 32GB (2x16GB) kit rated at 5600MHz for blazing-fast performance. Features Intel XMP 3.0 and AMD EXPO support for one-click overclocking.',
                'images' => [
                    $img('corsairram-1'), $img('corsairram-2'),
                ],
                'specs' => [
                    'Type' => 'DDR5',
                    'Speed' => '5600MHz',
                    'Capacity' => '32GB (2×16GB)',
                    'CAS Latency' => 'CL36',
                    'Voltage' => '1.25V',
                ],
            ],
            [
                'name' => 'HP Spectre x360 14',
                'category' => 'ultrabooks', 'brand' => 'hp',
                'price' => 1149, 'compare_price' => 1349,
                'is_featured' => false, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.6, 'rating_count' => 287,
                'short_description' => '2-in-1 convertible with OLED display and Intel Ultra 7.',
                'description' => 'HP Spectre x360 14 is the premium 2-in-1 convertible laptop with an OLED display, Intel Core Ultra 7, and long battery life. Featuring HP\'s AI-powered features and gem-cut design.',
                'images' => [
                    $img('hpspectrex360-1'), $img('hpspectrex360-2'),
                ],
                'specs' => [
                    'Processor' => 'Intel Core Ultra 7 155H',
                    'Display' => '14-inch 2.8K OLED, 120Hz',
                    'Memory' => '16GB / 32GB LPDDR5',
                    'Battery' => 'Up to 17 hours',
                ],
            ],
            [
                'name' => 'OPPO Find X7 Ultra',
                'category' => 'android-phones', 'brand' => 'oppo',
                'price' => 879, 'compare_price' => 999,
                'is_featured' => false, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.5, 'rating_count' => 213,
                'short_description' => 'Dual periscope cameras with Hasselblad imaging.',
                'description' => 'OPPO Find X7 Ultra features a revolutionary dual periscope camera system with Hasselblad imaging, Snapdragon 8 Gen 3, and 100W SuperVOOC charging that fully charges in just 28 minutes.',
                'images' => [
                    $img('oppofindx7-1'), $img('oppofindx7-2'),
                ],
                'specs' => [
                    'Processor' => 'Snapdragon 8 Gen 3',
                    'Camera' => 'Dual Periscope + 50MP Hasselblad',
                    'Battery' => '5000mAh, 100W SuperVOOC',
                    'Display' => '6.82-inch 2K+ AMOLED, 120Hz',
                ],
            ],
            [
                'name' => 'Huawei MateBook X Pro 2024',
                'category' => 'ultrabooks', 'brand' => 'huawei',
                'price' => 1099, 'compare_price' => 1299,
                'is_featured' => false, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.4, 'rating_count' => 178,
                'short_description' => 'Ultra-thin premium laptop with 3.1K OLED display.',
                'description' => 'Huawei MateBook X Pro 2024 features an ultra-slim 13.5mm design with a stunning 3.1K OLED touchscreen display, Intel Core Ultra 9, and Huawei\'s SuperConnect ecosystem integration.',
                'images' => [
                    $img('huaweimx-1'), $img('huaweimx-2'),
                ],
                'specs' => [
                    'Processor' => 'Intel Core Ultra 9 185H',
                    'Display' => '14.2-inch 3.1K OLED, 120Hz',
                    'Memory' => '32GB LPDDR5',
                    'Weight' => '1.26 kg',
                ],
            ],
            [
                'name' => 'Lenovo IdeaPad Slim 5',
                'category' => 'ultrabooks', 'brand' => 'lenovo',
                'price' => 579, 'compare_price' => 699,
                'is_featured' => false, 'is_new' => true, 'is_on_sale' => true,
                'rating_avg' => 4.3, 'rating_count' => 445,
                'short_description' => 'Everyday laptop with AMD Ryzen 7 and great value.',
                'description' => 'Lenovo IdeaPad Slim 5 offers excellent value with AMD Ryzen 7 7730U, a bright 1080p IPS display, all-day battery life, and a lightweight 1.6 kg chassis perfect for students and professionals.',
                'images' => [
                    $img('lenovoideapad-1'), $img('lenovoideapad-2'),
                ],
                'specs' => [
                    'Processor' => 'AMD Ryzen 7 7730U',
                    'Display' => '15.6-inch FHD IPS, 300 nits',
                    'Memory' => '16GB DDR4',
                    'Storage' => '512GB SSD',
                    'Battery' => 'Up to 10 hours',
                ],
            ],
            [
                'name' => 'ASUS TUF Gaming A15',
                'category' => 'gaming-laptops', 'brand' => 'asus',
                'price' => 849, 'compare_price' => 999,
                'is_featured' => false, 'is_new' => false, 'is_on_sale' => true,
                'rating_avg' => 4.5, 'rating_count' => 567,
                'short_description' => 'MIL-STD tested gaming laptop with RTX 4060.',
                'description' => 'ASUS TUF Gaming A15 passes 8 military-grade tests for durability. Features AMD Ryzen 9 7845HX, RTX 4060, 144Hz FHD display, and effective TUF thermal system for sustained gaming performance.',
                'images' => [
                    $img('asustuf-1'), $img('asustuf-2'),
                ],
                'specs' => [
                    'Processor' => 'AMD Ryzen 9 7845HX',
                    'GPU' => 'NVIDIA GeForce RTX 4060 8GB',
                    'Display' => '15.6-inch FHD, 144Hz',
                    'Memory' => '16GB DDR5',
                    'Storage' => '512GB NVMe SSD',
                ],
            ],
        ];

        foreach ($products as $index => $productData) {
            $category = Category::where('slug', $productData['category'])->first();
            $brand = Brand::where('slug', $productData['brand'])->first();

            if (!$category || !$brand) {
                continue;
            }

            $slug = Str::slug($productData['name']);
            // Avoid duplicate slugs
            $slugCount = Product::where('slug', 'LIKE', $slug . '%')->count();
            if ($slugCount > 0) {
                $slug .= '-' . ($slugCount + 1);
            }

            $product = Product::create([
                'name' => $productData['name'],
                'slug' => $slug,
                'description' => $productData['description'],
                'short_description' => $productData['short_description'],
                'price' => $productData['price'],
                'compare_price' => $productData['compare_price'],
                'cost_price' => round($productData['price'] * 0.65, 2),
                'sku' => 'KLP-' . str_pad($index + 1, 5, '0', STR_PAD_LEFT),
                'category_id' => $category->id,
                'brand_id' => $brand->id,
                'status' => 'active',
                'is_featured' => $productData['is_featured'],
                'is_new' => $productData['is_new'],
                'is_on_sale' => $productData['is_on_sale'],
                'rating_avg' => $productData['rating_avg'],
                'rating_count' => $productData['rating_count'],
                'thumbnail' => $productData['images'][0],
            ]);

            // Product images
            foreach ($productData['images'] as $sortOrder => $imageUrl) {
                ProductImage::create([
                    'product_id' => $product->id,
                    'url' => $imageUrl,
                    'alt' => $product->name . ' - Image ' . ($sortOrder + 1),
                    'sort_order' => $sortOrder,
                    'is_primary' => $sortOrder === 0,
                ]);
            }

            // Product variants (storage options for phones)
            if (in_array($productData['category'], ['iphone', 'android-phones'])) {
                foreach (['128GB' => 0, '256GB' => 80, '512GB' => 180] as $storage => $extraPrice) {
                    ProductVariant::create([
                        'product_id' => $product->id,
                        'name' => $storage,
                        'sku' => $product->sku . '-' . strtolower(str_replace('/', '-', $storage)),
                        'price' => $productData['price'] + $extraPrice,
                        'compare_price' => $productData['compare_price'] + $extraPrice,
                        'attributes' => ['storage' => $storage],
                        'is_active' => true,
                    ]);
                }
            }

            // Product specifications
            if (!empty($productData['specs'])) {
                $specOrder = 0;
                foreach ($productData['specs'] as $key => $value) {
                    ProductSpecification::create([
                        'product_id' => $product->id,
                        'spec_group' => 'General',
                        'spec_key' => $key,
                        'spec_value' => $value,
                        'sort_order' => $specOrder++,
                    ]);
                }
            }

            // Inventory
            Inventory::create([
                'product_id' => $product->id,
                'quantity' => rand(15, 120),
                'reserved_quantity' => rand(0, 5),
                'low_stock_threshold' => 5,
            ]);
        }
    }
}
