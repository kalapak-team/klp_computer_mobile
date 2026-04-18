import React from 'react';
import { Link } from '@inertiajs/react';
import Badge from '../UI/Badge';

const statusVariant = {
  pending: 'warning', confirmed: 'info', processing: 'primary',
  shipped: 'info', delivered: 'success', cancelled: 'danger',
};

export default function RecentOrders({ orders = [] }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
        <Link href="/admin/orders" className="text-sm text-blue-600 hover:text-blue-800 font-medium">View All</Link>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-blue-600">
                  <Link href={`/admin/orders/${order.id}`}>#{order.order_number}</Link>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{order.user?.name || 'Guest'}</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">${order.total?.toFixed(2)}</td>
                <td className="px-6 py-4"><Badge variant={statusVariant[order.status] || 'gray'}>{order.status}</Badge></td>
                <td className="px-6 py-4 text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
