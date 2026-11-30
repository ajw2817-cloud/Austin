import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { isHolidayId, type HolidayId } from '@/data/holidays';

const BUCKET = 'holiday-gallery';
const MAX_BYTES = 10 * 1024 * 1024;
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const GENERIC = 'Something went wrong. Please try again.';

export interface GalleryPhoto {
  id: string;
  holiday: HolidayId;
  path: string;
  url: string;
  caption: string;
  vehicle: string;
}

export async function fetchGallery(): Promise<GalleryPhoto[] | null> {
  const { data, error } = await supabase
    .from('holiday_gallery')
    .select('id, holiday_id, path, caption, vehicle')
    .order('created_at', { ascending: false })
    .limit(120);
  if (error) {
    console.error('holiday gallery fetch failed', error);
    return null;
  }
  const photos: GalleryPhoto[] = [];
  for (const row of data ?? []) {
    if (!isHolidayId(row.holiday_id) || typeof row.path !== 'string') continue;
    photos.push({
      id: row.id,
      holiday: row.holiday_id,
      path: row.path,
      url: supabase.storage.from(BUCKET).getPublicUrl(row.path).data.publicUrl,
      caption: row.caption ?? '',
      vehicle: row.vehicle ?? '',
    });
  }
  return photos;
}

export function useGallery(): GalleryPhoto[] | null {
  const [photos, setPhotos] = useState<GalleryPhoto[] | null>(null);
  useEffect(() => {
    fetchGallery().then((r) => setPhotos(r ?? []));
  }, []);
  return photos;
}

export function checkPhotoFile(file: File): string | null {
  if (!TYPES[file.type]) return 'Please choose a JPG, PNG or WebP photo.';
  if (file.size > MAX_BYTES) return 'That photo is over 10 MB. Export a smaller copy.';
  return null;
}

export async function addGalleryPhoto(holiday: HolidayId, file: File, caption: string, vehicle: string): Promise<string | null> {
  const invalid = checkPhotoFile(file);
  if (invalid) return invalid;
  const path = `${holiday}/${crypto.randomUUID()}.${TYPES[file.type]}`;
  const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, cacheControl: '31536000' });
  if (up.error) {
    console.error('gallery upload failed', up.error);
    return GENERIC;
  }
  const { error } = await supabase.from('holiday_gallery').insert({ holiday_id: holiday, path, caption, vehicle });
  if (error) {
    console.error('gallery save failed', error);
    await supabase.storage.from(BUCKET).remove([path]);
    return GENERIC;
  }
  return null;
}

export async function removeGalleryPhoto(photo: GalleryPhoto): Promise<string | null> {
  const { error } = await supabase.from('holiday_gallery').delete().eq('id', photo.id);
  if (error) {
    console.error('gallery remove failed', error);
    return GENERIC;
  }
  await supabase.storage.from(BUCKET).remove([photo.path]);
  return null;
}
