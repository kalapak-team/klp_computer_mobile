<?php

namespace App\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $hasDiscount = $this->compare_price && $this->compare_price > $this->price;
        $discountPercentage = null;
        if ($hasDiscount) {
            $discountPercentage = round((($this->compare_price - $this->price) / $this->compare_price) * 100);
        }

        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'sku' => $this->sku,
            'description' => $this->description,
            'short_description' => $this->short_description,
            // price = original/compare price (shown crossed-out), sale_price = actual selling price
            'price' => $hasDiscount ? $this->compare_price : $this->price,
            'sale_price' => $hasDiscount ? $this->price : null,
            'compare_price' => $this->compare_price,
            'discount_percentage' => $discountPercentage,
            'thumbnail' => $this->thumbnail,
            'status' => $this->status,
            'is_active' => $this->status === 'active',
            'type' => $this->type,
            'is_featured' => $this->is_featured,
            'is_new' => $this->is_new,
            'is_on_sale' => $this->is_on_sale,
            'views_count' => $this->views_count,
            'sales_count' => $this->sales_count,
            'average_rating' => $this->rating_avg ?? 0,
            'review_count' => $this->rating_count ?? 0,
            'category_id' => $this->category_id,
            'brand_id' => $this->brand_id,
            'category_name' => $this->whenLoaded('category', fn() => $this->category?->name),
            'brand_name' => $this->whenLoaded('brand', fn() => $this->brand?->name),
            'category' => new CategoryResource($this->whenLoaded('category')),
            'brand' => new BrandResource($this->whenLoaded('brand')),
            'images' => ProductImageResource::collection($this->whenLoaded('images')),
            'variants' => ProductVariantResource::collection($this->whenLoaded('variants')),
            'specifications' => $this->whenLoaded('specifications', function () {
                return $this->specifications->groupBy('spec_group')->map(function ($group) {
                    return $group->map(fn($spec) => [
                        'key' => $spec->spec_key,
                        'value' => $spec->spec_value,
                    ]);
                });
            }),
            'in_stock' => $this->whenLoaded('inventory', fn() => $this->inventory && $this->inventory->quantity > 0, null),
            'created_at' => $this->created_at?->format('Y-m-d H:i:s'),
        ];
    }
}
