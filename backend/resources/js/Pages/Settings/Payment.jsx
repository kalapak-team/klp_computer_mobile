import React from 'react';
import { useForm } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Input from '../../Components/UI/Input';
import Card from '../../Components/UI/Card';

export default function Payment({ auth, settings }) {
  const { data, setData, put, processing } = useForm({
    stripe_enabled: settings?.stripe_enabled || false,
    stripe_key: settings?.stripe_key || '',
    paypal_enabled: settings?.paypal_enabled || false,
    paypal_client_id: settings?.paypal_client_id || '',
    cod_enabled: settings?.cod_enabled || true,
    bank_transfer_enabled: settings?.bank_transfer_enabled || false,
    bank_name: settings?.bank_name || '',
    bank_account: settings?.bank_account || '',
  });

  return (
    <AdminLayout user={auth?.user}>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">Payment Settings</h1></div>
      <form onSubmit={(e) => { e.preventDefault(); put('/admin/settings/payment'); }} className="max-w-2xl space-y-6">
        <Card title="Stripe">
          <div className="space-y-4">
            <label className="flex items-center"><input type="checkbox" checked={data.stripe_enabled} onChange={(e) => setData('stripe_enabled', e.target.checked)} className="rounded border-gray-300 text-blue-600 mr-2" />Enable Stripe</label>
            {data.stripe_enabled && <Input label="Stripe Public Key" value={data.stripe_key} onChange={(e) => setData('stripe_key', e.target.value)} />}
          </div>
        </Card>
        <Card title="PayPal">
          <div className="space-y-4">
            <label className="flex items-center"><input type="checkbox" checked={data.paypal_enabled} onChange={(e) => setData('paypal_enabled', e.target.checked)} className="rounded border-gray-300 text-blue-600 mr-2" />Enable PayPal</label>
            {data.paypal_enabled && <Input label="PayPal Client ID" value={data.paypal_client_id} onChange={(e) => setData('paypal_client_id', e.target.value)} />}
          </div>
        </Card>
        <Card title="Cash on Delivery">
          <label className="flex items-center"><input type="checkbox" checked={data.cod_enabled} onChange={(e) => setData('cod_enabled', e.target.checked)} className="rounded border-gray-300 text-blue-600 mr-2" />Enable Cash on Delivery</label>
        </Card>
        <Card title="Bank Transfer">
          <div className="space-y-4">
            <label className="flex items-center"><input type="checkbox" checked={data.bank_transfer_enabled} onChange={(e) => setData('bank_transfer_enabled', e.target.checked)} className="rounded border-gray-300 text-blue-600 mr-2" />Enable Bank Transfer</label>
            {data.bank_transfer_enabled && (<>
              <Input label="Bank Name" value={data.bank_name} onChange={(e) => setData('bank_name', e.target.value)} />
              <Input label="Account Number" value={data.bank_account} onChange={(e) => setData('bank_account', e.target.value)} />
            </>)}
          </div>
        </Card>
        <div className="flex justify-end"><Button type="submit" loading={processing}>Save Payment Settings</Button></div>
      </form>
    </AdminLayout>
  );
}
