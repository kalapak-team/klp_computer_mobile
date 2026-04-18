<?php

namespace App\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'avatar' => $this->avatar ? url($this->avatar) : null,
            'gender' => $this->gender,
            'date_of_birth' => $this->date_of_birth,
            'is_active' => $this->is_active,
            'is_verified' => $this->is_verified,
            'locale' => $this->locale,
            'role' => $this->whenLoaded('roles', fn() => $this->roles->first()?->name),
            'created_at' => $this->created_at?->format('Y-m-d H:i:s'),
        ];
    }
}
