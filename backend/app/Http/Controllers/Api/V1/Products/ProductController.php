<?php

namespace App\Http\Controllers\Api\V1\Products;

use App\Http\Controllers\Controller;
use App\Resources\ProductCollection;
use App\Resources\ProductResource;
use App\Services\ProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    protected ProductService $productService;

    public function __construct(ProductService $productService)
    {
        $this->productService = $productService;
    }

    public function index(Request $request): JsonResponse
    {
        $filters = $request->only([
            'category_id',
            'brand_id',
            'price_min',
            'price_max',
            'sort_by',
            'is_featured',
            'is_new',
            'is_on_sale',
            'search',
        ]);
        $perPage = (int) $request->get('per_page', 15);

        $products = $this->productService->getProducts($filters, $perPage);

        $collection = new ProductCollection($products);

        return response()->json([
            'success' => true,
            'message' => 'Products retrieved successfully.',
            'data' => $collection->response()->getData(true),
        ], 200);
    }

    public function featured(Request $request): JsonResponse
    {
        $limit = (int) $request->get('limit', 10);
        $products = $this->productService->getFeaturedProducts($limit);

        return response()->json([
            'success' => true,
            'message' => 'Featured products retrieved successfully.',
            'data' => ProductResource::collection($products),
        ], 200);
    }

    public function newArrivals(Request $request): JsonResponse
    {
        $limit = (int) $request->get('limit', 10);
        $products = $this->productService->getNewArrivals($limit);

        return response()->json([
            'success' => true,
            'message' => 'New arrivals retrieved successfully.',
            'data' => ProductResource::collection($products),
        ], 200);
    }

    public function show(string $slug): JsonResponse
    {
        try {
            $product = $this->productService->getProductBySlug($slug);

            if (!$product || $product->status !== 'active') {
                return response()->json([
                    'success' => false,
                    'message' => 'Product not found.',
                    'data' => null,
                ], 404);
            }

            $product->load(['variants', 'specifications', 'images', 'category', 'brand', 'tags']);

            return response()->json([
                'success' => true,
                'message' => 'Product retrieved successfully.',
                'data' => new ProductResource($product),
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found.',
                'data' => null,
            ], 404);
        }
    }
}

