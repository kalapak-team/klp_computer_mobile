import React from 'react';
import { useForm } from '@inertiajs/react';
import Button from '../../Components/UI/Button';
import Input from '../../Components/UI/Input';

export default function Login() {
  const { data, setData, post, processing, errors } = useForm({ email: '', password: '', remember: false });

  const handleSubmit = (e) => {
    e.preventDefault();
    post('/admin/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">KLP Computer</h1>
          <p className="text-sm text-gray-500 mt-1">Admin Dashboard Login</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} error={errors.email} required autoFocus />
          <Input label="Password" type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} error={errors.password} required />
          <label className="flex items-center text-sm">
            <input type="checkbox" checked={data.remember} onChange={(e) => setData('remember', e.target.checked)} className="rounded border-gray-300 text-blue-600 mr-2" />
            Remember me
          </label>
          <Button type="submit" loading={processing} className="w-full">Sign In</Button>
        </form>
      </div>
    </div>
  );
}
