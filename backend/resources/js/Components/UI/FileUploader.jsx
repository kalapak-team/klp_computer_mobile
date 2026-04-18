import React, { useRef } from 'react';

export default function FileUploader({ onFileSelect, accept = 'image/*', multiple = false, label = 'Upload File' }) {
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) onFileSelect(multiple ? files : files[0]);
    e.target.value = '';
  };

  return (
    <div>
      <input ref={inputRef} type="file" accept={accept} multiple={multiple} onChange={handleChange} className="hidden" />
      <button type="button" onClick={() => inputRef.current?.click()}
        className="px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors">
        📁 {label}
      </button>
    </div>
  );
}
