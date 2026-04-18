import React from 'react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Card from '../../Components/UI/Card';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from '../../Components/UI/Table';

export default function Products({ auth, topProducts, lowStockProducts }) {
  return (
    <AdminLayout user={auth?.user}>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">Product Report</h1></div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Top Selling Products">
          <Table>
            <TableHead>
              <TableHeader>Product</TableHeader>
              <TableHeader>Sold</TableHeader>
              <TableHeader>Revenue</TableHeader>
            </TableHead>
            <TableBody>
              {topProducts?.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.sales_count}</TableCell>
                  <TableCell className="font-medium">${p.revenue?.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
        <Card title="Low Stock Products">
          <Table>
            <TableHead>
              <TableHeader>Product</TableHeader>
              <TableHeader>Stock</TableHeader>
              <TableHeader>Status</TableHeader>
            </TableHead>
            <TableBody>
              {lowStockProducts?.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.stock_quantity}</TableCell>
                  <TableCell><span className={`text-sm font-medium ${p.stock_quantity === 0 ? 'text-red-600' : 'text-yellow-600'}`}>{p.stock_quantity === 0 ? 'Out of Stock' : 'Low Stock'}</span></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </AdminLayout>
  );
}
