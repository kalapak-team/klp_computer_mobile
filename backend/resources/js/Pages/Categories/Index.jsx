import React from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Pagination from '../../Components/UI/Pagination';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from '../../Components/UI/Table';

export default function Index({ auth, categories }) {
  const handleDelete = (id) => { if (confirm('Delete this category?')) router.delete(`/admin/categories/${id}`); };

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
        <Link href="/admin/categories/create"><Button>+ Add Category</Button></Link>
      </div>
      <Table>
        <TableHead>
          <TableHeader>Image</TableHeader>
          <TableHeader>Name</TableHeader>
          <TableHeader>Parent</TableHeader>
          <TableHeader>Products</TableHeader>
          <TableHeader>Status</TableHeader>
          <TableHeader>Actions</TableHeader>
        </TableHead>
        <TableBody>
          {categories?.data?.map((cat) => (
            <TableRow key={cat.id}>
              <TableCell>{cat.image ? <img src={cat.image} className="w-10 h-10 rounded-lg object-cover" alt="" /> : <div className="w-10 h-10 bg-gray-100 rounded-lg" />}</TableCell>
              <TableCell className="font-medium">{cat.name}</TableCell>
              <TableCell>{cat.parent?.name || '—'}</TableCell>
              <TableCell>{cat.products_count || 0}</TableCell>
              <TableCell><span className={`text-sm ${cat.is_active ? 'text-green-600' : 'text-gray-400'}`}>{cat.is_active ? 'Active' : 'Inactive'}</span></TableCell>
              <TableCell>
                <div className="flex space-x-2">
                  <Link href={`/admin/categories/${cat.id}/edit`} className="text-blue-600 hover:text-blue-800 text-sm">Edit</Link>
                  <button onClick={() => handleDelete(cat.id)} className="text-red-600 hover:text-red-800 text-sm">Delete</button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination links={categories?.links} />
    </AdminLayout>
  );
}
