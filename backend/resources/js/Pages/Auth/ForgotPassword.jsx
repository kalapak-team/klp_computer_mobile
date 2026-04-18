import React from 'react';
import { useForm } from '@inertiajs/react';
import Button from '../../Components/UI/Button';
import Input from '../../Components/UI/Input';

export default function ForgotPassword({ status }) {
  const { data, setData, post, processing, errors } = useForm({ email: '' });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Forgot Password</h2>
        <p className="text-sm text-gray-500 mb-6">Enter your email to receive a reset link.</p>
        {status && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">{status}</div>}
        <form onSubmit={(e) => { e.preventDefault(); post('/admin/forgot-password'); }} className="space-y-4">
          <Input label="Email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} error={errors.email} required autoFocus />
          <Button type="submit" loading={processing} className="w-full">Send Reset Link</Button>
        </form>
      </div>
    </div>
  );
}
