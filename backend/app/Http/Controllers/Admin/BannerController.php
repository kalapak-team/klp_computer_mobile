<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Services\UploadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BannerController extends Controller
{
    protected UploadService $uploadService;

    public function __construct(UploadService $uploadService)
    {
        $this->uploadService = $uploadService;
    }

    public function index(Request $request): JsonResponse
    {
        $query = Banner::query();

        if ($position = $request->get('position')) {
            $query->where('position', $position);
        }

        $banners = $query->orderBy('sort_order')->get();

        return response()->json([
            'success' => true,
            'message' => 'Banners retrieved successfully.',
            'data' => $banners,
        ], 200);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'subtitle' => 'nullable|string|max:255',
            'image' => 'required|image|mimes:jpeg,png,jpg,webp|max:5120',
            'link_type' => 'nullable|string|in:product,category,brand,url',
            'link_value' => 'nullable|string|max:255',
            'position' => 'required|string|max:50',
            'is_active' => 'boolean',
            'sort_order' => 'nullable|integer',
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date|after_or_equal:starts_at',
        ]);

        if ($request->hasFile('image')) {
            $validated['image'] = $this->uploadService->uploadImage($request->file('image'), 'banners');
        }

        $banner = Banner::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Banner created successfully.',
            'data' => $banner,
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        $banner = Banner::findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Banner retrieved successfully.',
            'data' => $banner,
        ], 200);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $banner = Banner::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'subtitle' => 'nullable|string|max:255',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'link_type' => 'nullable|string|in:product,category,brand,url',
            'link_value' => 'nullable|string|max:255',
            'position' => 'sometimes|string|max:50',
            'is_active' => 'boolean',
            'sort_order' => 'nullable|integer',
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date|after_or_equal:starts_at',
        ]);

        if ($request->hasFile('image')) {
            if ($banner->image) {
                $this->uploadService->deleteImage($banner->image);
            }
            $validated['image'] = $this->uploadService->uploadImage($request->file('image'), 'banners');
        }

        $banner->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Banner updated successfully.',
            'data' => $banner->fresh(),
        ], 200);
    }

    public function destroy(string $id): JsonResponse
    {
        $banner = Banner::findOrFail($id);

        if ($banner->image) {
            $this->uploadService->deleteImage($banner->image);
        }

        $banner->delete();

        return response()->json([
            'success' => true,
            'message' => 'Banner deleted successfully.',
            'data' => null,
        ], 200);
    }
}
