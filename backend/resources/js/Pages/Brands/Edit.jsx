import React from 'react';
import { useForm, Link } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Input from '../../Components/UI/Input';
import Card from '../../Components/UI/Card';

export default function Edit({ auth, brand }) {
  const { data, setData, put, processing, errors } = useForm({ name: brand.name || '', slug: brand.slug || '', description: brand.description || '', website: brand.website || '', is_active: brand.is_active ?? true });

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Brand</h1>
        <Link href="/admin/brands"><Button variant="outline">← Back</Button></Link>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); put(`/admin/brands/${brand.id}`); }} className="max-w-2xl space-y-6">
        <Card title="Brand Details">
          <div className="space-y-4">
            <Input label="Name" value={data.name} onChange={(e) => setData('name', e.target.value)} error={errors.name} required />
            <Input label="Slug" value={data.slug} onChange={(e) => setData('slug', e.target.value)} />
            <Input label="Website" type="url" value={data.website} onChange={(e) => setData('website', e.target.value)} />
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea value={data.description} onChange={(e) => setData('description', e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
            <label className="flex items-center"><input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="rounded border-gray-300 text-blue-600 mr-2" />Active</label>
          </div>
        </Card>
        <div className="flex justify-end space-x-4">
          <Link href="/admin/brands"><Button variant="outline">Cancel</Button></Link>
          <Button type="submit" loading={processing}>Update Brand</Button>
        </div>
      </form>
    </AdminLayout>
  );
}
