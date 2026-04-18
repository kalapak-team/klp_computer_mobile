import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';

export default function Header({ user, onToggleSidebar }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    router.post('/admin/logout');
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div className="flex items-center">
        <button onClick={onToggleSidebar} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
          <span className="text-xl">☰</span>
        </button>
      </div>
      <div className="flex items-center space-x-4">
        <button className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-500">
          <span className="text-xl">🔔</span>
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <div className="relative">
          <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">{user?.name?.charAt(0) || 'A'}</span>
            </div>
            <span className="text-sm font-medium text-gray-700 hidden md:block">{user?.name || 'Admin'}</span>
          </button>
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
              <Link href="/admin/settings/general" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Settings</Link>
              <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100">Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
