import { supabase } from './supabase';

const BUCKET = 'findora-media';
const DEFAULT_MAX_SIZE_MB = 10;

/**
 * Validates and uploads an image to Supabase Storage.
 * Returns the public URL of the uploaded image.
 */
export async function uploadImage(
  file: File,
  folder: 'logos' | 'banners' | 'products',
  maxSizeMB: number = DEFAULT_MAX_SIZE_MB
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (JPG, PNG, WebP).');
  }

  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(`Image must be smaller than ${maxSizeMB}MB.`);
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
  return data.publicUrl;
}
