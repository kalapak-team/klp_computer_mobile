import React from 'react';
import { useForm } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Input from '../../Components/UI/Input';
import Card from '../../Components/UI/Card';

export default function Shipping({ auth, settings }) {
  const { data, setData, put, processing } = useForm({
    free_shipping_threshold: settings?.free_shipping_threshold || '',
    default_shipping_fee: settings?.default_shipping_fee || '5.00',
    express_shipping_fee: settings?.express_shipping_fee || '15.00',
    estimated_delivery_days: settings?.estimated_delivery_days || '3-5',
    express_delivery_days: settings?.express_delivery_days || '1-2',
  });

  return (
    <AdminLayout user={auth?.user}>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">Shipping Settings</h1></div>
      <form onSubmit={(e) => { e.preventDefault(); put('/admin/settings/shipping'); }} className="max-w-2xl space-y-6">
        <Card title="Standard Shipping">
          <div className="space-y-4">
            <Input label="Default Shipping Fee ($)" type="number" step="0.01" value={data.default_shipping_fee} onChange={(e) => setData('default_shipping_fee', e.target.value)} />
            <Input label="Estimated Delivery (days)" value={data.estimated_delivery_days} onChange={(e) => setData('estimated_delivery_days', e.target.value)} />
            <Input label="Free Shipping Threshold ($)" type="number" step="0.01" value={data.free_shipping_threshold} onChange={(e) => setData('free_shipping_threshold', e.target.value)} placeholder="Leave empty to disable" />
          </div>
        </Card>
        <Card title="Express Shipping">
          <div className="space-y-4">
            <Input label="Express Shipping Fee ($)" type="number" step="0.01" value={data.express_shipping_fee} onChange={(e) => setData('express_shipping_fee', e.target.value)} />
            <Input label="Express Delivery (days)" value={data.express_delivery_days} onChange={(e) => setData('express_delivery_days', e.target.value)} />
          </div>
        </Card>
        <div className="flex justify-end"><Button type="submit" loading={processing}>Save Shipping Settings</Button></div>
      </form>
    </AdminLayout>
  );
}
