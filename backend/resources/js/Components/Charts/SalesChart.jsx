import React from 'react';

export default function SalesChart({ data = [] }) {
  const maxValue = Math.max(...data.map(d => d.value), 1);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Overview</h3>
      <div className="flex items-end justify-between h-48 gap-1">
        {data.map((item, i) => (
          <div key={i} className="flex flex-col items-center flex-1">
            <div className="w-full bg-blue-100 rounded-t-sm relative" style={{ height: `${(item.value / maxValue) * 100}%` }}>
              <div className="absolute inset-0 bg-blue-500 rounded-t-sm opacity-80" />
            </div>
            <span className="text-xs text-gray-500 mt-2 truncate w-full text-center">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
