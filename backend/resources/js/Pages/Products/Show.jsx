import React from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Badge from '../../Components/UI/Badge';
import Card from '../../Components/UI/Card';

export default function Show({ auth, product }) {
  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
        <div className="flex space-x-3">
          <Link href={`/admin/products/${product.id}/edit`}><Button>Edit</Button></Link>
          <Link href="/admin/products"><Button variant="outline">← Back</Button></Link>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Product Details">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">SKU:</span><p className="font-medium">{product.sku}</p></div>
              <div><span className="text-gray-500">Category:</span><p className="font-medium">{product.category?.name}</p></div>
              <div><span className="text-gray-500">Brand:</span><p className="font-medium">{product.brand?.name}</p></div>
              <div><span className="text-gray-500">Status:</span><p><Badge variant={product.is_active ? 'success' : 'gray'}>{product.is_active ? 'Active' : 'Inactive'}</Badge></p></div>
            </div>
            {product.description && <div className="mt-4 text-sm text-gray-600">{product.description}</div>}
          </Card>
          <Card title="Images">
            <div className="grid grid-cols-4 gap-4">
              {product.images?.map((img) => <img key={img.id} src={img.image_url} className="w-full h-24 object-cover rounded-lg" alt="" />)}
              {(!product.images || product.images.length === 0) && <p className="text-sm text-gray-500 col-span-4">No images uploaded</p>}
            </div>
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Pricing">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Price:</span><span className="font-bold text-lg">${product.price?.toFixed(2)}</span></div>
              {product.compare_price && <div className="flex justify-between"><span className="text-gray-500">Compare:</span><span className="line-through text-gray-400">${product.compare_price?.toFixed(2)}</span></div>}
              {product.cost_price && <div className="flex justify-between"><span className="text-gray-500">Cost:</span><span>${product.cost_price?.toFixed(2)}</span></div>}
            </div>
          </Card>
          <Card title="Inventory">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Stock:</span><span className="font-medium">{product.stock_quantity}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Weight:</span><span>{product.weight || 'N/A'} kg</span></div>
            </div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
