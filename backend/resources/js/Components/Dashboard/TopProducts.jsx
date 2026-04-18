import React from 'react';

export default function TopProducts({ products = [] }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Top Selling Products</h3>
      </div>
      <div className="p-6">
        {products.map((product, index) => (
          <div key={product.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
            <div className="flex items-center">
              <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold mr-3">{index + 1}</span>
              <div>
                <p className="text-sm font-medium text-gray-900">{product.name}</p>
                <p className="text-xs text-gray-500">{product.sales_count} sold</p>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-900">${product.price?.toFixed(2)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
