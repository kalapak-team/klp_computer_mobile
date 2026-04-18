<?php

namespace App\Http\Controllers\Api\V1\Products;

use App\Http\Controllers\Controller;
use App\Services\SearchService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductSearchController extends Controller
{
    protected SearchService $searchService;

    public function __construct(SearchService $searchService)
    {
        $this->searchService = $searchService;
    }

    public function search(Request $request): JsonResponse
    {
        $request->validate([
            'q' => 'required|string|min:1|max:255',
        ]);

        $query = $request->get('q');
        $filters = $request->only(['category_id', 'brand_id', 'price_min', 'price_max', 'sort_by']);
        $perPage = (int) $request->get('per_page', 15);

        $results = $this->searchService->search($query, $filters, $perPage);

        return response()->json([
            'success' => true,
            'message' => 'Search results retrieved.',
            'data' => $results,
        ], 200);
    }

    public function suggestions(Request $request): JsonResponse
    {
        $request->validate([
            'q' => 'required|string|min:1|max:255',
        ]);

        $suggestions = $this->searchService->getSuggestions(
            $request->get('q'),
            (int) $request->get('limit', 5)
        );

        return response()->json([
            'success' => true,
            'message' => 'Suggestions retrieved.',
            'data' => $suggestions,
        ], 200);
    }
}
