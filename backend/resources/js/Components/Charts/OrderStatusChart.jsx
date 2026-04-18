import React from 'react';

const colors = {
  pending: 'bg-yellow-400', confirmed: 'bg-blue-400', processing: 'bg-indigo-400',
  shipped: 'bg-purple-400', delivered: 'bg-green-400', cancelled: 'bg-red-400',
};

export default function OrderStatusChart({ data = [] }) {
  const total = data.reduce((sum, d) => sum + d.count, 0) || 1;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Status</h3>
      <div className="flex h-4 rounded-full overflow-hidden mb-4">
        {data.map((item) => (
          <div key={item.status} className={`${colors[item.status] || 'bg-gray-400'}`} style={{ width: `${(item.count / total) * 100}%` }} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {data.map((item) => (
          <div key={item.status} className="flex items-center text-sm">
            <div className={`w-3 h-3 rounded-full mr-2 ${colors[item.status] || 'bg-gray-400'}`} />
            <span className="text-gray-600 capitalize">{item.status}</span>
            <span className="ml-auto font-medium">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
