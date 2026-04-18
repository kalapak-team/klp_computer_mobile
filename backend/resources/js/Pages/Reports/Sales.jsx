import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Card from '../../Components/UI/Card';
import Button from '../../Components/UI/Button';
import SalesChart from '../../Components/Charts/SalesChart';
import StatCard from '../../Components/Dashboard/StatCard';

export default function Sales({ auth, stats, salesData, period }) {
  const [dateRange, setDateRange] = useState(period || '30days');

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Sales Report</h1>
        <div className="flex items-center space-x-4">
          <select value={dateRange} onChange={(e) => { setDateRange(e.target.value); router.get('/admin/reports/sales', { period: e.target.value }, { preserveState: true }); }} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
            <option value="year">This Year</option>
          </select>
          <Button variant="outline" onClick={() => router.get('/admin/reports/sales/export', { period: dateRange })}>Export CSV</Button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <StatCard title="Total Sales" value={`$${stats?.totalSales?.toLocaleString() || '0'}`} icon="💰" />
        <StatCard title="Orders" value={stats?.totalOrders || '0'} icon="🛒" />
        <StatCard title="Avg Order Value" value={`$${stats?.avgOrderValue?.toFixed(2) || '0'}`} icon="📊" />
        <StatCard title="Conversion Rate" value={`${stats?.conversionRate || '0'}%`} icon="📈" />
      </div>
      <SalesChart data={salesData} />
    </AdminLayout>
  );
}
