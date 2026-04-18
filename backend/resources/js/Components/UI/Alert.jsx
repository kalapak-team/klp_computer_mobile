import React from 'react';

const variants = {
  success: { bg: 'bg-green-50 border-green-200', text: 'text-green-800', icon: '✓' },
  error: { bg: 'bg-red-50 border-red-200', text: 'text-red-800', icon: '✕' },
  warning: { bg: 'bg-yellow-50 border-yellow-200', text: 'text-yellow-800', icon: '⚠' },
  info: { bg: 'bg-blue-50 border-blue-200', text: 'text-blue-800', icon: 'ℹ' },
};

export default function Alert({ children, variant = 'info', onDismiss }) {
  const v = variants[variant];
  return (
    <div className={`flex items-center justify-between p-4 rounded-lg border ${v.bg} ${v.text}`}>
      <div className="flex items-center">
        <span className="mr-2 text-lg">{v.icon}</span>
        <p className="text-sm font-medium">{children}</p>
      </div>
      {onDismiss && <button onClick={onDismiss} className="text-lg opacity-60 hover:opacity-100">&times;</button>}
    </div>
  );
}
