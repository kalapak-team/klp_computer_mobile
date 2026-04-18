import React from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../Components/Layout/AdminLayout';
import Button from '../../Components/UI/Button';
import Card from '../../Components/UI/Card';

export default function Index({ auth, notifications }) {
  const markAllRead = () => router.post('/admin/notifications/mark-all-read');

  return (
    <AdminLayout user={auth?.user}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
        <Button variant="outline" onClick={markAllRead}>Mark All as Read</Button>
      </div>
      <Card>
        <div className="divide-y divide-gray-200">
          {notifications?.map((notif) => (
            <div key={notif.id} className={`flex items-start p-4 ${!notif.read_at ? 'bg-blue-50' : ''}`}>
              <div className="text-2xl mr-4">{notif.data?.icon || '🔔'}</div>
              <div className="flex-1">
                <p className={`text-sm ${!notif.read_at ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>{notif.data?.title || notif.type}</p>
                <p className="text-sm text-gray-500 mt-1">{notif.data?.message}</p>
                <p className="text-xs text-gray-400 mt-1">{new Date(notif.created_at).toLocaleString()}</p>
              </div>
              {!notif.read_at && (
                <button onClick={() => router.post(`/admin/notifications/${notif.id}/read`)} className="text-blue-600 text-xs hover:underline">Mark Read</button>
              )}
            </div>
          ))}
          {(!notifications || notifications.length === 0) && <p className="text-center text-gray-500 py-8">No notifications</p>}
        </div>
      </Card>
    </AdminLayout>
  );
}
