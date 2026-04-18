<?php

namespace Database\Factories;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        $name = fake()->words(3, true) . ' ' . fake()->randomElement(['Pro', 'Max', 'Ultra', 'Plus', 'Lite']);
        $price = fake()->randomFloat(2, 50, 2500);

        return [
            'name' => $name,
            'slug' => Str::slug($name) . '-' . fake()->unique()->numberBetween(1000, 9999),
            'description' => fake()->paragraphs(3, true),
            'short_description' => fake()->sentence(10),
            'price' => $price,
            'compare_price' => $price * 1.2,
            'cost' => $price * 0.65,
            'sku' => 'KLP-' . strtoupper(Str::random(8)),
            'category_id' => Category::inRandomOrder()->first()?->id ?? 1,
            'brand_id' => Brand::inRandomOrder()->first()?->id ?? 1,
            'is_active' => true,
            'is_featured' => fake()->boolean(30),
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn(array $attributes) => [
            'is_active' => false,
        ]);
    }

    public function featured(): static
    {
        return $this->state(fn(array $attributes) => [
            'is_featured' => true,
        ]);
    }
}
