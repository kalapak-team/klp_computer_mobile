<?php

namespace App\Repositories\Interfaces;

interface UserRepositoryInterface
{
    public function getAll(array $filters = [], int $perPage = 15);
    public function findById(string $id);
    public function findByEmail(string $email);
    public function create(array $data);
    public function update(string $id, array $data);
    public function delete(string $id);
    public function getCustomerStats();
}
