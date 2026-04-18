import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Badge from '../../Components/UI/Badge';
import Pagination from '../../Components/UI/Pagination';
import Input from '../../Components/UI/Input';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from '../../Components/UI/Table';

const statusVariant = { pending: 'warning', confirmed: 'info', processing: 'primary', shipped: 'info', delivered: 'success', cancelled: 'danger', refunded: 'gray' };

export default function Index({ auth, orders, filters }) {
  const [search, setSearch] = useState(filters?.search || '');
  const [status, setStatus] = useState(filters?.status || '');

  const handleFilter = () => { router.get('/admin/orders', { search, status }, { preserveState: true }); };

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
      </div>
      <div className="flex items-center space-x-4 mb-6">
        <Input placeholder="Search orders..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleFilter()} className="w-64" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); router.get('/admin/orders', { search, status: e.target.value }, { preserveState: true }); }} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
          <option value="">All Status</option>
          {Object.keys(statusVariant).map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>
      <Table>
        <TableHead>
          <TableHeader>Order #</TableHeader>
          <TableHeader>Customer</TableHeader>
          <TableHeader>Items</TableHeader>
          <TableHeader>Total</TableHeader>
          <TableHeader>Payment</TableHeader>
          <TableHeader>Status</TableHeader>
          <TableHeader>Date</TableHeader>
          <TableHeader>Actions</TableHeader>
        </TableHead>
        <TableBody>
          {orders?.data?.map((order) => (
            <TableRow key={order.id}>
              <TableCell><Link href={`/admin/orders/${order.id}`} className="text-blue-600 font-medium">#{order.order_number}</Link></TableCell>
              <TableCell>{order.user?.name || 'Guest'}</TableCell>
              <TableCell>{order.items_count || order.items?.length || 0}</TableCell>
              <TableCell className="font-medium">${order.total?.toFixed(2)}</TableCell>
              <TableCell><Badge variant={order.payment_status === 'paid' ? 'success' : 'warning'}>{order.payment_status}</Badge></TableCell>
              <TableCell><Badge variant={statusVariant[order.status] || 'gray'}>{order.status}</Badge></TableCell>
              <TableCell className="text-gray-500">{new Date(order.created_at).toLocaleDateString()}</TableCell>
              <TableCell><Link href={`/admin/orders/${order.id}`} className="text-blue-600 text-sm">View</Link></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination links={orders?.links} />
    </AdminLayout>
  );
}
