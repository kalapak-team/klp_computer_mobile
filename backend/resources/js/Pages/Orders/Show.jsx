import React from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Badge from '../../Components/UI/Badge';
import Card from '../../Components/UI/Card';

const statusVariant = { pending: 'warning', confirmed: 'info', processing: 'primary', shipped: 'info', delivered: 'success', cancelled: 'danger' };

export default function Show({ auth, order }) {
  const { data, setData, put, processing } = useForm({ status: order.status });

  const handleUpdateStatus = (e) => { e.preventDefault(); put(`/admin/orders/${order.id}/status`); };

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order #{order.order_number}</h1>
          <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleString()}</p>
        </div>
        <Link href="/admin/orders"><Button variant="outline">← Back</Button></Link>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Order Items">
            <div className="divide-y divide-gray-200">
              {order.items?.map((item) => (
                <div key={item.id} className="flex items-center py-3">
                  {item.product_image ? <img src={item.product_image} className="w-14 h-14 rounded-lg object-cover mr-4" alt="" /> : <div className="w-14 h-14 bg-gray-100 rounded-lg mr-4" />}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{item.product_name}</p>
                    {item.variant_name && <p className="text-xs text-gray-500">{item.variant_name}</p>}
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">x{item.quantity} × ${item.unit_price?.toFixed(2)}</p>
                    <p className="text-sm font-bold">${item.total_price?.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 pt-4 mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>${order.subtotal?.toFixed(2)}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-${order.discount?.toFixed(2)}</span></div>}
              <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span>${order.shipping_fee?.toFixed(2)}</span></div>
              <div className="flex justify-between text-lg font-bold"><span>Total</span><span>${order.total?.toFixed(2)}</span></div>
            </div>
          </Card>
          <Card title="Tracking History">
            {order.tracking?.length > 0 ? (
              <div className="space-y-4">
                {order.tracking.map((t) => (
                  <div key={t.id} className="flex items-start">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mt-1 mr-3 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium capitalize">{t.status}</p>
                      {t.description && <p className="text-sm text-gray-500">{t.description}</p>}
                      <p className="text-xs text-gray-400">{new Date(t.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-gray-500">No tracking updates</p>}
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Update Status">
            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div><Badge variant={statusVariant[order.status] || 'gray'} className="text-sm">{order.status}</Badge></div>
              <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                {['pending','confirmed','processing','shipped','delivered','cancelled'].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
              </select>
              <Button type="submit" loading={processing} className="w-full">Update Status</Button>
            </form>
          </Card>
          <Card title="Customer">
            <div className="text-sm space-y-2">
              <p className="font-medium">{order.user?.name}</p>
              <p className="text-gray-500">{order.user?.email}</p>
              <p className="text-gray-500">{order.user?.phone}</p>
            </div>
          </Card>
          <Card title="Shipping Address">
            <div className="text-sm space-y-1 text-gray-600">
              <p className="font-medium text-gray-900">{order.shipping_address?.receiver_name}</p>
              <p>{order.shipping_address?.phone}</p>
              <p>{order.shipping_address?.address_line1}</p>
              <p>{[order.shipping_address?.city, order.shipping_address?.province].filter(Boolean).join(', ')}</p>
            </div>
          </Card>
          <Card title="Payment">
            <div className="text-sm space-y-2">
              <div className="flex justify-between"><span className="text-gray-500">Method</span><span className="capitalize">{order.payment_method}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Status</span><Badge variant={order.payment_status === 'paid' ? 'success' : 'warning'}>{order.payment_status}</Badge></div>
            </div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
