import React from 'react';
import { useForm, Link } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Input from '../../Components/UI/Input';
import Card from '../../Components/UI/Card';

export default function Create({ auth }) {
  const { data, setData, post, processing, errors } = useForm({ name: '', email: '', phone: '', password: '', password_confirmation: '', role: 'customer' });

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add Customer</h1>
        <Link href="/admin/users"><Button variant="outline">← Back</Button></Link>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); post('/admin/users'); }} className="max-w-2xl space-y-6">
        <Card title="Customer Information">
          <div className="space-y-4">
            <Input label="Full Name" value={data.name} onChange={(e) => setData('name', e.target.value)} error={errors.name} required />
            <Input label="Email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} error={errors.email} required />
            <Input label="Phone" value={data.phone} onChange={(e) => setData('phone', e.target.value)} error={errors.phone} />
            <Input label="Password" type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} error={errors.password} required />
            <Input label="Confirm Password" type="password" value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select value={data.role} onChange={(e) => setData('role', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
                <option value="staff">Staff</option>
              </select>
            </div>
          </div>
        </Card>
        <div className="flex justify-end space-x-4">
          <Link href="/admin/users"><Button variant="outline">Cancel</Button></Link>
          <Button type="submit" loading={processing}>Create Customer</Button>
        </div>
      </form>
    </AdminLayout>
  );
}
