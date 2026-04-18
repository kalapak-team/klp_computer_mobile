import React from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Badge from '../../Components/UI/Badge';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from '../../Components/UI/Table';

export default function Index({ auth, banners }) {
  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Banners</h1>
        <Link href="/admin/banners/create"><Button>+ Add Banner</Button></Link>
      </div>
      <Table>
        <TableHead>
          <TableHeader>Image</TableHeader>
          <TableHeader>Title</TableHeader>
          <TableHeader>Position</TableHeader>
          <TableHeader>Order</TableHeader>
          <TableHeader>Status</TableHeader>
          <TableHeader>Actions</TableHeader>
        </TableHead>
        <TableBody>
          {banners?.map((banner) => (
            <TableRow key={banner.id}>
              <TableCell><img src={banner.image_url} className="w-24 h-12 rounded-lg object-cover" alt="" /></TableCell>
              <TableCell className="font-medium">{banner.title || '—'}</TableCell>
              <TableCell className="capitalize">{banner.position}</TableCell>
              <TableCell>{banner.sort_order}</TableCell>
              <TableCell><Badge variant={banner.is_active ? 'success' : 'gray'}>{banner.is_active ? 'Active' : 'Inactive'}</Badge></TableCell>
              <TableCell>
                <div className="flex space-x-2">
                  <button onClick={() => { if(confirm('Delete?')) router.delete(`/admin/banners/${banner.id}`); }} className="text-red-600 text-sm">Delete</button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </AdminLayout>
  );
}
