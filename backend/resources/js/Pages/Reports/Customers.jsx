import React from 'react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Card from '../../Components/UI/Card';
import StatCard from '../../Components/Dashboard/StatCard';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from '../../Components/UI/Table';

export default function Customers({ auth, stats, topCustomers }) {
  return (
    <AdminLayout user={auth?.user}>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">Customer Report</h1></div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <StatCard title="Total Customers" value={stats?.total || '0'} icon="👥" />
        <StatCard title="New This Month" value={stats?.newThisMonth || '0'} icon="🆕" />
        <StatCard title="Returning" value={`${stats?.returningRate || '0'}%`} icon="🔄" />
        <StatCard title="Avg Lifetime Value" value={`$${stats?.avgLifetimeValue?.toFixed(2) || '0'}`} icon="💎" />
      </div>
      <Card title="Top Customers by Spending">
        <Table>
          <TableHead>
            <TableHeader>Customer</TableHeader>
            <TableHeader>Email</TableHeader>
            <TableHeader>Orders</TableHeader>
            <TableHeader>Total Spent</TableHeader>
            <TableHeader>Joined</TableHeader>
          </TableHead>
          <TableBody>
            {topCustomers?.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell className="text-gray-500">{c.email}</TableCell>
                <TableCell>{c.orders_count}</TableCell>
                <TableCell className="font-bold">${c.total_spent?.toFixed(2)}</TableCell>
                <TableCell className="text-gray-500">{new Date(c.created_at).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </AdminLayout>
  );
}
