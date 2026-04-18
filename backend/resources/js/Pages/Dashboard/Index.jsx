import React from 'react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import StatCard from '../../Components/Dashboard/StatCard';
import RecentOrders from '../../Components/Dashboard/RecentOrders';
import TopProducts from '../../Components/Dashboard/TopProducts';
import SalesChart from '../../Components/Charts/SalesChart';
import RevenueChart from '../../Components/Charts/RevenueChart';
import OrderStatusChart from '../../Components/Charts/OrderStatusChart';

export default function Index({ auth, stats, recentOrders, topProducts, salesData, revenueData, orderStatusData }) {
  return (
    <AdminLayout user={auth?.user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back! Here's what's happening.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <StatCard title="Total Revenue" value={`$${stats?.totalRevenue?.toLocaleString() || '0'}`} change={stats?.revenueChange} changeType="increase" icon="💰" />
        <StatCard title="Total Orders" value={stats?.totalOrders || '0'} change={stats?.ordersChange} changeType="increase" icon="🛒" />
        <StatCard title="Total Customers" value={stats?.totalCustomers || '0'} change={stats?.customersChange} changeType="increase" icon="👥" />
        <StatCard title="Total Products" value={stats?.totalProducts || '0'} icon="📦" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <SalesChart data={salesData} />
        <RevenueChart total={stats?.totalRevenue} data={revenueData} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2"><RecentOrders orders={recentOrders} /></div>
        <TopProducts products={topProducts} />
      </div>
      <OrderStatusChart data={orderStatusData} />
    </AdminLayout>
  );
}
