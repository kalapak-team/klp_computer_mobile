<?php

namespace App\Observers;

use App\Models\ActivityLog;
use App\Models\Product;
use Illuminate\Support\Str;

class ProductObserver
{
    public function creating(Product $product): void
    {
        if (empty($product->slug)) {
            $product->slug = Str::slug($product->name);

            // Ensure unique slug
            $count = Product::where('slug', 'like', $product->slug . '%')->count();
            if ($count > 0) {
                $product->slug .= '-' . ($count + 1);
            }
        }
    }

    public function created(Product $product): void
    {
        ActivityLog::create([
            'user_id' => auth()->id(),
            'action' => 'created',
            'model_type' => Product::class,
            'model_id' => $product->id,
            'description' => "Product '{$product->name}' was created.",
            'properties' => $product->toArray(),
        ]);
    }

    public function updated(Product $product): void
    {
        $changes = $product->getChanges();
        $original = $product->getOriginal();

        $oldValues = [];
        $newValues = [];
        foreach ($changes as $key => $value) {
            if ($key === 'updated_at')
                continue;
            $oldValues[$key] = $original[$key] ?? null;
            $newValues[$key] = $value;
        }

        ActivityLog::create([
            'user_id' => auth()->id(),
            'action' => 'updated',
            'model_type' => Product::class,
            'model_id' => $product->id,
            'description' => "Product '{$product->name}' was updated.",
            'properties' => [
                'old' => $oldValues,
                'new' => $newValues,
            ],
        ]);
    }

    public function deleted(Product $product): void
    {
        ActivityLog::create([
            'user_id' => auth()->id(),
            'action' => 'deleted',
            'model_type' => Product::class,
            'model_id' => $product->id,
            'description' => "Product '{$product->name}' was deleted.",
            'properties' => $product->toArray(),
        ]);
    }
}
