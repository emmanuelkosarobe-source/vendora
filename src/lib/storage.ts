import { supabase } from './supabase';

const BUCKET = 'vendora-media';

/**
 * Compresses/validates and uploads an image to Supabase Storage.
 * Returns the public URL of the uploaded image.
 */
export async function uploadImage(
  file: File,
  folder: 'logos' | 'banners' | 'products'
): Promise<string> {
  // Basic validation (max 5MB, images only)
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (JPG, PNG, WebP).');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be smaller than 5MB.');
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
