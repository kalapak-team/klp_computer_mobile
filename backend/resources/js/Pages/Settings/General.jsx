import React from 'react';
import { useForm } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Input from '../../Components/UI/Input';
import Card from '../../Components/UI/Card';
import Alert from '../../Components/UI/Alert';

export default function General({ auth, settings, flash }) {
  const { data, setData, put, processing } = useForm({
    site_name: settings?.site_name || 'KLP Computer',
    site_email: settings?.site_email || '',
    site_phone: settings?.site_phone || '',
    site_address: settings?.site_address || '',
    currency: settings?.currency || 'USD',
    timezone: settings?.timezone || 'Asia/Phnom_Penh',
  });

  return (
    <AdminLayout user={auth?.user}>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">General Settings</h1></div>
      {flash?.success && <Alert variant="success" className="mb-6">{flash.success}</Alert>}
      <form onSubmit={(e) => { e.preventDefault(); put('/admin/settings/general'); }} className="max-w-2xl space-y-6">
        <Card title="Site Information">
          <div className="space-y-4">
            <Input label="Site Name" value={data.site_name} onChange={(e) => setData('site_name', e.target.value)} />
            <Input label="Contact Email" type="email" value={data.site_email} onChange={(e) => setData('site_email', e.target.value)} />
            <Input label="Phone" value={data.site_phone} onChange={(e) => setData('site_phone', e.target.value)} />
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <textarea value={data.site_address} onChange={(e) => setData('site_address', e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                <select value={data.currency} onChange={(e) => setData('currency', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value="USD">USD ($)</option>
                  <option value="KHR">KHR (៛)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
                <select value={data.timezone} onChange={(e) => setData('timezone', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value="Asia/Phnom_Penh">Asia/Phnom_Penh</option>
                  <option value="UTC">UTC</option>
                </select>
              </div>
            </div>
          </div>
        </Card>
        <div className="flex justify-end"><Button type="submit" loading={processing}>Save Settings</Button></div>
      </form>
    </AdminLayout>
  );
}
