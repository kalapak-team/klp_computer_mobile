import React from 'react';
import { useForm, Link } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Input from '../../Components/UI/Input';
import Card from '../../Components/UI/Card';
import FileUploader from '../../Components/UI/FileUploader';

export default function Create({ auth, categories, brands }) {
  const { data, setData, post, processing, errors } = useForm({
    name: '', slug: '', description: '', short_description: '', sku: '', price: '', compare_price: '',
    cost_price: '', category_id: '', brand_id: '', stock_quantity: 0, is_active: true, is_featured: false,
    weight: '', meta_title: '', meta_description: '', images: [],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    post('/admin/products', { forceFormData: true });
  };

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add Product</h1>
        <Link href="/admin/products"><Button variant="outline">← Back</Button></Link>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card title="Basic Information">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Product Name" value={data.name} onChange={(e) => setData('name', e.target.value)} error={errors.name} required />
            <Input label="SKU" value={data.sku} onChange={(e) => setData('sku', e.target.value)} error={errors.sku} required />
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea value={data.description} onChange={(e) => setData('description', e.target.value)} rows={4} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500" />
            </div>
            <Input label="Short Description" value={data.short_description} onChange={(e) => setData('short_description', e.target.value)} error={errors.short_description} />
          </div>
        </Card>
        <Card title="Pricing & Stock">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Price ($)" type="number" step="0.01" value={data.price} onChange={(e) => setData('price', e.target.value)} error={errors.price} required />
            <Input label="Compare Price ($)" type="number" step="0.01" value={data.compare_price} onChange={(e) => setData('compare_price', e.target.value)} />
            <Input label="Cost Price ($)" type="number" step="0.01" value={data.cost_price} onChange={(e) => setData('cost_price', e.target.value)} />
            <Input label="Stock Quantity" type="number" value={data.stock_quantity} onChange={(e) => setData('stock_quantity', e.target.value)} error={errors.stock_quantity} />
            <Input label="Weight (kg)" type="number" step="0.01" value={data.weight} onChange={(e) => setData('weight', e.target.value)} />
          </div>
        </Card>
        <Card title="Organization">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select value={data.category_id} onChange={(e) => setData('category_id', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="">Select Category</option>
                {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
              <select value={data.brand_id} onChange={(e) => setData('brand_id', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="">Select Brand</option>
                {brands?.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="flex items-center space-x-6">
              <label className="flex items-center"><input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="rounded border-gray-300 text-blue-600 mr-2" />Active</label>
              <label className="flex items-center"><input type="checkbox" checked={data.is_featured} onChange={(e) => setData('is_featured', e.target.checked)} className="rounded border-gray-300 text-blue-600 mr-2" />Featured</label>
            </div>
          </div>
        </Card>
        <Card title="Images">
          <FileUploader onFileSelect={(files) => setData('images', [...data.images, ...files])} multiple accept="image/*" label="Upload Images" />
          {data.images.length > 0 && <p className="mt-2 text-sm text-gray-500">{data.images.length} image(s) selected</p>}
        </Card>
        <Card title="SEO">
          <div className="grid grid-cols-1 gap-4">
            <Input label="Meta Title" value={data.meta_title} onChange={(e) => setData('meta_title', e.target.value)} />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Meta Description</label>
              <textarea value={data.meta_description} onChange={(e) => setData('meta_description', e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
          </div>
        </Card>
        <div className="flex justify-end space-x-4">
          <Link href="/admin/products"><Button variant="outline">Cancel</Button></Link>
          <Button type="submit" loading={processing}>Create Product</Button>
        </div>
      </form>
    </AdminLayout>
  );
}
