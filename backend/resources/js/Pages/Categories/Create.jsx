import React from 'react';
import { useForm, Link } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Input from '../../Components/UI/Input';
import Card from '../../Components/UI/Card';

export default function Create({ auth, parentCategories }) {
  const { data, setData, post, processing, errors } = useForm({ name: '', slug: '', description: '', parent_id: '', is_active: true, image: null });

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add Category</h1>
        <Link href="/admin/categories"><Button variant="outline">← Back</Button></Link>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); post('/admin/categories', { forceFormData: true }); }} className="max-w-2xl space-y-6">
        <Card title="Category Details">
          <div className="space-y-4">
            <Input label="Name" value={data.name} onChange={(e) => setData('name', e.target.value)} error={errors.name} required />
            <Input label="Slug" value={data.slug} onChange={(e) => setData('slug', e.target.value)} error={errors.slug} />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Parent Category</label>
              <select value={data.parent_id} onChange={(e) => setData('parent_id', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="">None (Top Level)</option>
                {parentCategories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea value={data.description} onChange={(e) => setData('description', e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
            <label className="flex items-center"><input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="rounded border-gray-300 text-blue-600 mr-2" />Active</label>
          </div>
        </Card>
        <div className="flex justify-end space-x-4">
          <Link href="/admin/categories"><Button variant="outline">Cancel</Button></Link>
          <Button type="submit" loading={processing}>Create Category</Button>
        </div>
      </form>
    </AdminLayout>
  );
}
