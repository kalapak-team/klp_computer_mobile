<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class SearchService
{
    public function search(string $query, array $filters = [], int $perPage = 15)
    {
        $tsQuery = $this->buildTsQuery($query);

        $productQuery = Product::with(['category', 'brand', 'images'])
            ->where('status', 'active')
            ->whereRaw(
                "to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '') || ' ' || coalesce(sku, '')) @@ to_tsquery('english', ?)",
                [$tsQuery]
            );

        if (!empty($filters['category_id'])) {
            $productQuery->where('category_id', $filters['category_id']);
        }

        if (!empty($filters['brand_id'])) {
            $productQuery->where('brand_id', $filters['brand_id']);
        }

        if (!empty($filters['price_min'])) {
            $productQuery->where('price', '>=', $filters['price_min']);
        }

        if (!empty($filters['price_max'])) {
            $productQuery->where('price', '<=', $filters['price_max']);
        }

        $sortBy = $filters['sort_by'] ?? 'relevance';

        if ($sortBy === 'relevance') {
            $productQuery->orderByRaw(
                "ts_rank(to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '')), to_tsquery('english', ?)) DESC",
                [$tsQuery]
            );
        } elseif ($sortBy === 'price_asc') {
            $productQuery->orderBy('price', 'asc');
        } elseif ($sortBy === 'price_desc') {
            $productQuery->orderBy('price', 'desc');
        } elseif ($sortBy === 'newest') {
            $productQuery->orderByDesc('created_at');
        } elseif ($sortBy === 'popular') {
            $productQuery->orderByDesc('sales_count');
        }

        return $productQuery->paginate($perPage);
    }

    public function getSuggestions(string $query, int $limit = 5): array
    {
        return Product::where('status', 'active')
            ->where('name', 'ILIKE', "%{$query}%")
            ->orderByDesc('sales_count')
            ->limit($limit)
            ->pluck('name')
            ->toArray();
    }

    public function getPopularSearches(int $limit = 10): array
    {
        return Cache::remember('popular_searches', 3600, function () use ($limit) {
            return Product::where('status', 'active')
                ->orderByDesc('views_count')
                ->limit($limit)
                ->pluck('name')
                ->toArray();
        });
    }

    protected function buildTsQuery(string $query): string
    {
        $words = array_filter(explode(' ', trim($query)));
        $tsWords = array_map(fn($word) => preg_replace('/[^a-zA-Z0-9]/', '', $word) . ':*', $words);
        return implode(' & ', $tsWords);
    }
}
