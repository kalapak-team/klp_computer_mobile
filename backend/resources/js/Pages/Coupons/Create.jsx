import React from 'react';
import { useForm, Link } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Input from '../../Components/UI/Input';
import Card from '../../Components/UI/Card';

export default function Create({ auth }) {
  const { data, setData, post, processing, errors } = useForm({
    code: '', discount_type: 'percentage', discount_value: '', min_order_amount: '',
    max_discount_amount: '', usage_limit: '', usage_limit_per_user: 1,
    starts_at: '', expires_at: '', is_active: true,
  });

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add Coupon</h1>
        <Link href="/admin/coupons"><Button variant="outline">← Back</Button></Link>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); post('/admin/coupons'); }} className="max-w-2xl space-y-6">
        <Card title="Coupon Details">
          <div className="space-y-4">
            <Input label="Coupon Code" value={data.code} onChange={(e) => setData('code', e.target.value.toUpperCase())} error={errors.code} required placeholder="e.g. SUMMER20" />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Discount Type</label>
                <select value={data.discount_type} onChange={(e) => setData('discount_type', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount ($)</option>
                </select>
              </div>
              <Input label={data.discount_type === 'percentage' ? 'Discount (%)' : 'Discount ($)'} type="number" step="0.01" value={data.discount_value} onChange={(e) => setData('discount_value', e.target.value)} error={errors.discount_value} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Min Order Amount ($)" type="number" step="0.01" value={data.min_order_amount} onChange={(e) => setData('min_order_amount', e.target.value)} />
              <Input label="Max Discount ($)" type="number" step="0.01" value={data.max_discount_amount} onChange={(e) => setData('max_discount_amount', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Usage Limit" type="number" value={data.usage_limit} onChange={(e) => setData('usage_limit', e.target.value)} placeholder="Unlimited" />
              <Input label="Per User Limit" type="number" value={data.usage_limit_per_user} onChange={(e) => setData('usage_limit_per_user', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Start Date" type="datetime-local" value={data.starts_at} onChange={(e) => setData('starts_at', e.target.value)} />
              <Input label="Expiry Date" type="datetime-local" value={data.expires_at} onChange={(e) => setData('expires_at', e.target.value)} />
            </div>
            <label className="flex items-center"><input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="rounded border-gray-300 text-blue-600 mr-2" />Active</label>
          </div>
        </Card>
        <div className="flex justify-end space-x-4">
          <Link href="/admin/coupons"><Button variant="outline">Cancel</Button></Link>
          <Button type="submit" loading={processing}>Create Coupon</Button>
        </div>
      </form>
    </AdminLayout>
  );
}
