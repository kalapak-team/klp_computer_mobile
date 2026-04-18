<?php

namespace App\Repositories\Interfaces;

interface ProductRepositoryInterface
{
    public function getAll(array $filters = [], int $perPage = 15);
    public function findBySlug(string $slug);
    public function findById(string $id);
    public function create(array $data);
    public function update(string $id, array $data);
    public function delete(string $id);
    public function getFeatured(int $limit = 10);
    public function getNewArrivals(int $limit = 10);
    public function getByCategory(int $categoryId, int $perPage = 15);
    public function getByBrand(int $brandId, int $perPage = 15);
    public function search(string $query, int $perPage = 15);
    public function getRelated(string $productId, int $limit = 8);
}
