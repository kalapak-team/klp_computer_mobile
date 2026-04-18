import React from 'react';
import { Link, usePage } from '@inertiajs/react';

const menuItems = [
  { label: 'Dashboard', icon: '📊', href: '/admin/dashboard' },
  { label: 'Products', icon: '📦', href: '/admin/products', children: [
    { label: 'All Products', href: '/admin/products' },
    { label: 'Add Product', href: '/admin/products/create' },
  ]},
  { label: 'Categories', icon: '📁', href: '/admin/categories' },
  { label: 'Brands', icon: '🏷️', href: '/admin/brands' },
  { label: 'Orders', icon: '🛒', href: '/admin/orders' },
  { label: 'Customers', icon: '👥', href: '/admin/users' },
  { label: 'Inventory', icon: '📋', href: '/admin/inventory' },
  { label: 'Banners', icon: '🖼️', href: '/admin/banners' },
  { label: 'Coupons', icon: '🎟️', href: '/admin/coupons' },
  { label: 'Reviews', icon: '⭐', href: '/admin/reviews' },
  { label: 'Reports', icon: '📈', href: '/admin/reports/sales' },
  { label: 'Notifications', icon: '🔔', href: '/admin/notifications' },
  { label: 'Settings', icon: '⚙️', href: '/admin/settings/general' },
  { label: 'Activity Log', icon: '📝', href: '/admin/activity-log' },
];

export default function Sidebar({ isOpen }) {
  const { url } = usePage();

  return (
    <aside className={`fixed inset-y-0 left-0 z-30 bg-white border-r border-gray-200 transition-all duration-300 ${isOpen ? 'w-64' : 'w-16'} overflow-y-auto`}>
      <div className="flex items-center h-16 px-4 border-b border-gray-200">
        {isOpen ? (
          <h1 className="text-xl font-bold text-blue-600">KLP Computer</h1>
        ) : (
          <span className="text-xl font-bold text-blue-600 mx-auto">K</span>
        )}
      </div>
      <nav className="mt-4 px-2">
        {menuItems.map((item) => {
          const isActive = url.startsWith(item.href);
          return (
            <div key={item.label}>
              <Link
                href={item.href}
                className={`flex items-center px-3 py-2.5 mb-1 rounded-lg text-sm font-medium transition-colors
                  ${isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
              >
                <span className="text-lg">{item.icon}</span>
                {isOpen && <span className="ml-3">{item.label}</span>}
              </Link>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
