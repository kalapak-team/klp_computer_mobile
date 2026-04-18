<?php

namespace App\Repositories\Interfaces;

interface OrderRepositoryInterface
{
    public function getAll(array $filters = [], int $perPage = 15);
    public function findById(string $id);
    public function findByOrderNumber(string $orderNumber);
    public function getByUser(string $userId, array $filters = [], int $perPage = 15);
    public function create(array $data);
    public function updateStatus(string $id, string $status);
    public function getRecentOrders(int $limit = 10);
    public function getOrderStats();
}
