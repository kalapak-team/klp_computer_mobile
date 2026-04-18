import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Badge from '../../Components/UI/Badge';
import Input from '../../Components/UI/Input';
import Pagination from '../../Components/UI/Pagination';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from '../../Components/UI/Table';

export default function Index({ auth, users, filters }) {
  const [search, setSearch] = useState(filters?.search || '');

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <Link href="/admin/users/create"><Button>+ Add Customer</Button></Link>
      </div>
      <div className="mb-6">
        <Input placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && router.get('/admin/users', { search }, { preserveState: true })} className="w-64" />
      </div>
      <Table>
        <TableHead>
          <TableHeader>Name</TableHeader>
          <TableHeader>Email</TableHeader>
          <TableHeader>Phone</TableHeader>
          <TableHeader>Orders</TableHeader>
          <TableHeader>Joined</TableHeader>
          <TableHeader>Status</TableHeader>
          <TableHeader>Actions</TableHeader>
        </TableHead>
        <TableBody>
          {users?.data?.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">{user.name}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.phone || '—'}</TableCell>
              <TableCell>{user.orders_count || 0}</TableCell>
              <TableCell className="text-gray-500">{new Date(user.created_at).toLocaleDateString()}</TableCell>
              <TableCell><Badge variant={user.is_active ? 'success' : 'gray'}>{user.is_active ? 'Active' : 'Inactive'}</Badge></TableCell>
              <TableCell>
                <div className="flex space-x-2">
                  <Link href={`/admin/users/${user.id}/edit`} className="text-blue-600 text-sm">Edit</Link>
                  <button onClick={() => { if(confirm('Delete?')) router.delete(`/admin/users/${user.id}`); }} className="text-red-600 text-sm">Delete</button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination links={users?.links} />
    </AdminLayout>
  );
}
