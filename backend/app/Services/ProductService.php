<?php

namespace App\Services;

use App\Repositories\Interfaces\ProductRepositoryInterface;
use Illuminate\Support\Facades\Cache;

class ProductService
{
    protected ProductRepositoryInterface $productRepository;

    public function __construct(ProductRepositoryInterface $productRepository)
    {
        $this->productRepository = $productRepository;
    }

    public function getProducts(array $filters = [], int $perPage = 15)
    {
        return $this->productRepository->getAll($filters, $perPage);
    }

    public function getProductBySlug(string $slug)
    {
        $product = $this->productRepository->findBySlug($slug);

        // Increment view count
        $product->increment('views_count');

        return $product;
    }

    public function getFeaturedProducts(int $limit = 10)
    {
        return Cache::remember('featured_products', 300, function () use ($limit) {
            return $this->productRepository->getFeatured($limit);
        });
    }

    public function getNewArrivals(int $limit = 10)
    {
        return Cache::remember('new_arrivals', 300, function () use ($limit) {
            return $this->productRepository->getNewArrivals($limit);
        });
    }

    public function searchProducts(string $query, array $filters = [], int $perPage = 15)
    {
        if (!empty($filters)) {
            $filters['search'] = $query;
            return $this->productRepository->getAll($filters, $perPage);
        }

        return $this->productRepository->search($query, $perPage);
    }

    public function getRelatedProducts(string $productId, int $limit = 8)
    {
        return $this->productRepository->getRelated($productId, $limit);
    }
}
