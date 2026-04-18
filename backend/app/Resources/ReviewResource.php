<?php

namespace App\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReviewResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'rating' => $this->rating,
            'title' => $this->title,
            'body' => $this->body,
            'images' => $this->images ? collect($this->images)->map(fn($img) => url($img))->toArray() : [],
            'is_verified' => $this->is_verified,
            'helpful_count' => $this->helpful_count,
            'user' => $this->whenLoaded('user', fn() => [
                'name' => $this->user->name,
                'avatar' => $this->user->avatar ? url($this->user->avatar) : null,
            ]),
            'created_at' => $this->created_at?->format('Y-m-d H:i:s'),
        ];
    }
}
