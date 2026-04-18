import React from 'react';
import { useForm } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Card from '../../Components/UI/Card';

export default function Notifications({ auth, settings }) {
  const { data, setData, put, processing } = useForm({
    email_order_placed: settings?.email_order_placed ?? true,
    email_order_shipped: settings?.email_order_shipped ?? true,
    email_order_delivered: settings?.email_order_delivered ?? true,
    email_low_stock: settings?.email_low_stock ?? true,
    push_enabled: settings?.push_enabled ?? false,
    low_stock_threshold: settings?.low_stock_threshold || 10,
  });

  const Toggle = ({ label, checked, onChange }) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-100">
      <span className="text-sm text-gray-700">{label}</span>
      <button type="button" onClick={() => onChange(!checked)} className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-gray-300'}`}>
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  );

  return (
    <AdminLayout user={auth?.user}>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">Notification Settings</h1></div>
      <form onSubmit={(e) => { e.preventDefault(); put('/admin/settings/notifications'); }} className="max-w-2xl space-y-6">
        <Card title="Email Notifications">
          <Toggle label="Order Placed" checked={data.email_order_placed} onChange={(v) => setData('email_order_placed', v)} />
          <Toggle label="Order Shipped" checked={data.email_order_shipped} onChange={(v) => setData('email_order_shipped', v)} />
          <Toggle label="Order Delivered" checked={data.email_order_delivered} onChange={(v) => setData('email_order_delivered', v)} />
          <Toggle label="Low Stock Alert" checked={data.email_low_stock} onChange={(v) => setData('email_low_stock', v)} />
        </Card>
        <Card title="Push Notifications">
          <Toggle label="Enable Push Notifications" checked={data.push_enabled} onChange={(v) => setData('push_enabled', v)} />
        </Card>
        <Card title="Inventory Alerts">
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-700">Low Stock Threshold</label>
            <input type="number" value={data.low_stock_threshold} onChange={(e) => setData('low_stock_threshold', e.target.value)} className="w-20 px-2 py-1 border border-gray-300 rounded text-sm text-center" />
          </div>
        </Card>
        <div className="flex justify-end"><Button type="submit" loading={processing}>Save Notification Settings</Button></div>
      </form>
    </AdminLayout>
  );
}
