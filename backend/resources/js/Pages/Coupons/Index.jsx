import React from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Badge from '../../Components/UI/Badge';
import Pagination from '../../Components/UI/Pagination';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from '../../Components/UI/Table';

export default function Index({ auth, coupons }) {
  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Coupons</h1>
        <Link href="/admin/coupons/create"><Button>+ Add Coupon</Button></Link>
      </div>
      <Table>
        <TableHead>
          <TableHeader>Code</TableHeader>
          <TableHeader>Type</TableHeader>
          <TableHeader>Value</TableHeader>
          <TableHeader>Used</TableHeader>
          <TableHeader>Expires</TableHeader>
          <TableHeader>Status</TableHeader>
          <TableHeader>Actions</TableHeader>
        </TableHead>
        <TableBody>
          {coupons?.data?.map((coupon) => (
            <TableRow key={coupon.id}>
              <TableCell className="font-mono font-medium">{coupon.code}</TableCell>
              <TableCell className="capitalize">{coupon.discount_type}</TableCell>
              <TableCell>{coupon.discount_type === 'percentage' ? `${coupon.discount_value}%` : `$${coupon.discount_value}`}</TableCell>
              <TableCell>{coupon.used_count || 0}{coupon.usage_limit ? `/${coupon.usage_limit}` : ''}</TableCell>
              <TableCell className="text-gray-500">{coupon.expires_at ? new Date(coupon.expires_at).toLocaleDateString() : 'Never'}</TableCell>
              <TableCell><Badge variant={coupon.is_active ? 'success' : 'gray'}>{coupon.is_active ? 'Active' : 'Inactive'}</Badge></TableCell>
              <TableCell>
                <button onClick={() => { if(confirm('Delete?')) router.delete(`/admin/coupons/${coupon.id}`); }} className="text-red-600 text-sm">Delete</button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination links={coupons?.links} />
    </AdminLayout>
  );
}
