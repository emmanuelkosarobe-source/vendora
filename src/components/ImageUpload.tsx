import React, { useState } from 'react';
import { uploadImage } from '../lib/storage';

interface ImageUploadProps {
  label: string;
  folder: 'logos' | 'banners' | 'products';
  value?: string | null;
  onChange: (url: string) => void;
  aspect?: 'square' | 'wide';
}

export function ImageUpload({
  label,
  folder,
  value,
  onChange,
  aspect = 'square',
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setError(null);
      setUploading(true);
      const url = await uploadImage(file, folder);
      onChange(url);
    } catch (err: any) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">{label}</label>

      <div className="flex items-center gap-4">
        <div
          className={`relative overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center ${
            aspect === 'wide' ? 'w-40 h-24' : 'w-24 h-24'
          }`}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-xs text-slate-400 text-center px-2">
              {uploading ? 'Uploading...' : 'No image'}
            </span>
          )}
        </div>

        <div className="space-y-1">
          <label className="inline-flex cursor-pointer items-center rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition">
            {uploading ? 'Uploading...' : value ? 'Change Image' : 'Upload Image'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={handleFileChange}
            />
          </label>
          <p className="text-xs text-slate-500">JPG, PNG, or WebP (max 5MB)</p>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
