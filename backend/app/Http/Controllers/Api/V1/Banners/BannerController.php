<?php

namespace App\Http\Controllers\Api\V1\Banners;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BannerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $position = $request->get('position', 'home');

        $banners = Banner::active()
            ->where('position', $position)
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Banners retrieved successfully.',
            'data' => $banners,
        ], 200);
    }
}
