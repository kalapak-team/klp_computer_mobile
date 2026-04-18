import React from 'react';
import { Link } from '@inertiajs/react';

export default function Pagination({ links }) {
  if (!links || links.length <= 3) return null;

  return (
    <nav className="flex items-center justify-between px-4 py-3">
      <div className="flex space-x-1">
        {links.map((link, i) => (
          <Link
            key={i}
            href={link.url || '#'}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
              ${link.active ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}
              ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
            dangerouslySetInnerHTML={{ __html: link.label }}
            preserveState
          />
        ))}
      </div>
    </nav>
  );
}
