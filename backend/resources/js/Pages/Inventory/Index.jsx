import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Badge from '../../Components/UI/Badge';
import Input from '../../Components/UI/Input';
import Pagination from '../../Components/UI/Pagination';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from '../../Components/UI/Table';

export default function Index({ auth, inventory, filters }) {
  const [search, setSearch] = useState(filters?.search || '');

  return (
    <AdminLayout user={auth?.user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
        <p className="text-sm text-gray-500 mt-1">Monitor stock levels across all products</p>
      </div>
      <div className="mb-6">
        <Input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && router.get('/admin/inventory', { search }, { preserveState: true })} className="w-64" />
      </div>
      <Table>
        <TableHead>
          <TableHeader>Product</TableHeader>
          <TableHeader>SKU</TableHeader>
          <TableHeader>In Stock</TableHeader>
          <TableHeader>Reserved</TableHeader>
          <TableHeader>Available</TableHeader>
          <TableHeader>Status</TableHeader>
          <TableHeader>Last Updated</TableHeader>
        </TableHead>
        <TableBody>
          {inventory?.data?.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.product?.name}</TableCell>
              <TableCell className="text-gray-500">{item.sku}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>{item.reserved_quantity || 0}</TableCell>
              <TableCell className="font-medium">{item.quantity - (item.reserved_quantity || 0)}</TableCell>
              <TableCell>
                <Badge variant={item.quantity > 10 ? 'success' : item.quantity > 0 ? 'warning' : 'danger'}>
                  {item.quantity > 10 ? 'In Stock' : item.quantity > 0 ? 'Low Stock' : 'Out of Stock'}
                </Badge>
              </TableCell>
              <TableCell className="text-gray-500">{new Date(item.updated_at).toLocaleDateString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination links={inventory?.links} />
    </AdminLayout>
  );
}
