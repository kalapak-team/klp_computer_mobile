import React from 'react';

export default function RevenueChart({ total, data = [] }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Revenue</h3>
        <p className="text-2xl font-bold text-green-600">${total?.toLocaleString()}</p>
      </div>
      <div className="space-y-3">
        {data.map((item, i) => (
          <div key={i}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">{item.label}</span>
              <span className="font-medium text-gray-900">${item.value?.toLocaleString()}</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full transition-all" style={{ width: `${(item.value / (total || 1)) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
