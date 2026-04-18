<?php

namespace App\Repositories;

use App\Models\Product;
use App\Repositories\Interfaces\ProductRepositoryInterface;

class ProductRepository implements ProductRepositoryInterface
{
    public function getAll(array $filters = [], int $perPage = 15)
    {
        $query = Product::with(['category', 'brand', 'images']);

        if (!empty($filters['category_id'])) {
            $query->where('category_id', $filters['category_id']);
        }

        if (!empty($filters['brand_id'])) {
            $query->where('brand_id', $filters['brand_id']);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (isset($filters['is_featured'])) {
            $query->where('is_featured', $filters['is_featured']);
        }

        if (!empty($filters['price_min'])) {
            $query->where('price', '>=', $filters['price_min']);
        }

        if (!empty($filters['price_max'])) {
            $query->where('price', '<=', $filters['price_max']);
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'ILIKE', "%{$search}%")
                    ->orWhere('description', 'ILIKE', "%{$search}%")
                    ->orWhere('sku', 'ILIKE', "%{$search}%");
            });
        }

        $sortBy = $filters['sort_by'] ?? 'created_at';
        $sortDir = $filters['sort_dir'] ?? 'desc';
        $allowedSorts = ['price', 'name', 'created_at', 'sales_count', 'rating_avg'];

        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir);
        }

        return $query->paginate($perPage);
    }

    public function findBySlug(string $slug)
    {
        return Product::with(['category', 'brand', 'images', 'variants', 'specifications', 'tags'])
            ->where('slug', $slug)
            ->firstOrFail();
    }

    public function findById(string $id)
    {
        return Product::with(['category', 'brand', 'images', 'variants', 'specifications'])
            ->findOrFail($id);
    }

    public function create(array $data)
    {
        return Product::create($data);
    }

    public function update(string $id, array $data)
    {
        $product = Product::findOrFail($id);
        $product->update($data);
        return $product->fresh();
    }

    public function delete(string $id)
    {
        $product = Product::findOrFail($id);
        return $product->delete();
    }

    public function getFeatured(int $limit = 10)
    {
        return Product::with(['category', 'brand', 'images'])
            ->where('is_featured', true)
            ->where('status', 'active')
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get();
    }

    public function getNewArrivals(int $limit = 10)
    {
        return Product::with(['category', 'brand', 'images'])
            ->where('status', 'active')
            ->where('is_new', true)
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get();
    }

    public function getByCategory(int $categoryId, int $perPage = 15)
    {
        return Product::with(['category', 'brand', 'images'])
            ->where('category_id', $categoryId)
            ->where('status', 'active')
            ->orderByDesc('created_at')
            ->paginate($perPage);
    }

    public function getByBrand(int $brandId, int $perPage = 15)
    {
        return Product::with(['category', 'brand', 'images'])
            ->where('brand_id', $brandId)
            ->where('status', 'active')
            ->orderByDesc('created_at')
            ->paginate($perPage);
    }

    public function search(string $query, int $perPage = 15)
    {
        return Product::with(['category', 'brand', 'images'])
            ->where('status', 'active')
            ->where(function ($q) use ($query) {
                $q->where('name', 'ILIKE', "%{$query}%")
                    ->orWhere('description', 'ILIKE', "%{$query}%")
                    ->orWhere('sku', 'ILIKE', "%{$query}%");
            })
            ->orderByDesc('sales_count')
            ->paginate($perPage);
    }

    public function getRelated(string $productId, int $limit = 8)
    {
        $product = Product::findOrFail($productId);

        return Product::with(['category', 'brand', 'images'])
            ->where('id', '!=', $productId)
            ->where('status', 'active')
            ->where(function ($q) use ($product) {
                $q->where('category_id', $product->category_id)
                    ->orWhere('brand_id', $product->brand_id);
            })
            ->orderByDesc('sales_count')
            ->limit($limit)
            ->get();
    }
}
