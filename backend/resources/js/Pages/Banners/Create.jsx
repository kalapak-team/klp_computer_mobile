import React from 'react';
import { useForm, Link } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Input from '../../Components/UI/Input';
import Card from '../../Components/UI/Card';
import FileUploader from '../../Components/UI/FileUploader';

export default function Create({ auth }) {
  const { data, setData, post, processing, errors } = useForm({ title: '', subtitle: '', link_url: '', position: 'home_slider', sort_order: 0, is_active: true, image: null });

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add Banner</h1>
        <Link href="/admin/banners"><Button variant="outline">← Back</Button></Link>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); post('/admin/banners', { forceFormData: true }); }} className="max-w-2xl space-y-6">
        <Card title="Banner Details">
          <div className="space-y-4">
            <Input label="Title" value={data.title} onChange={(e) => setData('title', e.target.value)} />
            <Input label="Subtitle" value={data.subtitle} onChange={(e) => setData('subtitle', e.target.value)} />
            <Input label="Link URL" value={data.link_url} onChange={(e) => setData('link_url', e.target.value)} />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
              <select value={data.position} onChange={(e) => setData('position', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="home_slider">Home Slider</option>
                <option value="home_promo">Home Promo</option>
                <option value="category_banner">Category Banner</option>
              </select>
            </div>
            <Input label="Sort Order" type="number" value={data.sort_order} onChange={(e) => setData('sort_order', e.target.value)} />
            <FileUploader onFileSelect={(file) => setData('image', file)} accept="image/*" label="Upload Banner Image" />
            <label className="flex items-center"><input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="rounded border-gray-300 text-blue-600 mr-2" />Active</label>
          </div>
        </Card>
        <div className="flex justify-end space-x-4">
          <Link href="/admin/banners"><Button variant="outline">Cancel</Button></Link>
          <Button type="submit" loading={processing}>Create Banner</Button>
        </div>
      </form>
    </AdminLayout>
  );
}
