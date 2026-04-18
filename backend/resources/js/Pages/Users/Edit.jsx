import React from 'react';
import { useForm, Link } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Input from '../../Components/UI/Input';
import Card from '../../Components/UI/Card';

export default function Edit({ auth, user }) {
  const { data, setData, put, processing, errors } = useForm({ name: user.name || '', email: user.email || '', phone: user.phone || '', role: user.role || 'customer', is_active: user.is_active ?? true });

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Customer</h1>
        <Link href="/admin/users"><Button variant="outline">← Back</Button></Link>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); put(`/admin/users/${user.id}`); }} className="max-w-2xl space-y-6">
        <Card title="Customer Information">
          <div className="space-y-4">
            <Input label="Full Name" value={data.name} onChange={(e) => setData('name', e.target.value)} error={errors.name} required />
            <Input label="Email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} error={errors.email} required />
            <Input label="Phone" value={data.phone} onChange={(e) => setData('phone', e.target.value)} error={errors.phone} />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select value={data.role} onChange={(e) => setData('role', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
                <option value="staff">Staff</option>
              </select>
            </div>
            <label className="flex items-center"><input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="rounded border-gray-300 text-blue-600 mr-2" />Active</label>
          </div>
        </Card>
        <div className="flex justify-end space-x-4">
          <Link href="/admin/users"><Button variant="outline">Cancel</Button></Link>
          <Button type="submit" loading={processing}>Update Customer</Button>
        </div>
      </form>
    </AdminLayout>
  );
}
