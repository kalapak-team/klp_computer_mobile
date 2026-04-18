import React from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Badge from '../../Components/UI/Badge';
import Pagination from '../../Components/UI/Pagination';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from '../../Components/UI/Table';

export default function Index({ auth, products }) {
  const handleDelete = (id) => {
    if (confirm('Are you sure?')) router.delete(`/admin/products/${id}`);
  };

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <Link href="/admin/products/create"><Button>+ Add Product</Button></Link>
      </div>
      <Table>
        <TableHead>
          <TableHeader>Image</TableHeader>
          <TableHeader>Name</TableHeader>
          <TableHeader>Category</TableHeader>
          <TableHeader>Price</TableHeader>
          <TableHeader>Stock</TableHeader>
          <TableHeader>Status</TableHeader>
          <TableHeader>Actions</TableHeader>
        </TableHead>
        <TableBody>
          {products?.data?.map((product) => (
            <TableRow key={product.id}>
              <TableCell>
                {product.thumbnail ? <img src={product.thumbnail} className="w-12 h-12 rounded-lg object-cover" alt="" /> : <div className="w-12 h-12 bg-gray-100 rounded-lg" />}
              </TableCell>
              <TableCell><Link href={`/admin/products/${product.id}`} className="text-blue-600 hover:underline font-medium">{product.name}</Link></TableCell>
              <TableCell>{product.category?.name}</TableCell>
              <TableCell className="font-medium">${product.price?.toFixed(2)}</TableCell>
              <TableCell>{product.stock_quantity}</TableCell>
              <TableCell><Badge variant={product.is_active ? 'success' : 'gray'}>{product.is_active ? 'Active' : 'Inactive'}</Badge></TableCell>
              <TableCell>
                <div className="flex space-x-2">
                  <Link href={`/admin/products/${product.id}/edit`} className="text-blue-600 hover:text-blue-800 text-sm">Edit</Link>
                  <button onClick={() => handleDelete(product.id)} className="text-red-600 hover:text-red-800 text-sm">Delete</button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination links={products?.links} />
    </AdminLayout>
  );
}
