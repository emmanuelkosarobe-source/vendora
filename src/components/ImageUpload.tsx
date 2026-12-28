import React, { useState } from 'react';
import { uploadImage } from '../lib/storage';

interface ImageUploadProps {
  label: string;
  folder: 'logos' | 'banners' | 'products';
  value?: string | null;
  onChange: (url: string) => void;
  aspect?: 'square' | 'wide';
  maxSizeMB?: number;
}

export function ImageUpload({
  label,
  folder,
  value,
  onChange,
  aspect = 'square',
  maxSizeMB = 10,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      setError(`File must be ${maxSizeMB}MB or smaller.`);
      e.target.value = '';
      return;
    }

    try {
      setError(null);
      setUploading(true);
      const url = await uploadImage(file, folder);
      onChange(url);
    } catch (err: any) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-slate-700 dark:text-slate-200">
        {label}
      </label>

      <div className="flex items-center gap-3">
        <div
          className={`relative overflow-hidden rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center justify-center shrink-0 ${
            aspect === 'wide' ? 'w-36 h-20' : 'w-20 h-20'
          }`}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-[11px] text-slate-400 dark:text-slate-500 text-center px-2">
              {uploading ? 'Uploading...' : 'No image'}
            </span>
          )}
        </div>

        <div className="space-y-1">
          <label className="inline-flex cursor-pointer items-center rounded-lg bg-slate-900 dark:bg-[#1D64EC] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:opacity-90 transition">
            {uploading ? 'Uploading...' : value ? 'Change Image' : 'Upload Image'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={handleFileChange}
            />
          </label>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            JPG, PNG, or WebP (max {maxSizeMB}MB)
          </p>
          {error && <p className="text-[11px] text-red-600 dark:text-red-400">{error}</p>}
        </div>
      </div>
    </div>
  );
}
