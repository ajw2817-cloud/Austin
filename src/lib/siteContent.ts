import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { isSceneId, type SceneId } from '@/data/scenes';
import { isHolidayId, type HolidayId } from '@/data/holidays';

const BUCKET = 'scene-videos';
const MAX_BYTES = 50 * 1024 * 1024;
const TYPES = ['video/mp4', 'video/webm'];
const GENERIC = 'Something went wrong. Please try again.';

export type SceneVideos = Partial<Record<SceneId, string>>;

export interface HolidayCopy {
  headline: string;
  message: string;
  cta_label: string;
}

export type HolidayCopyMap = Partial<Record<HolidayId, HolidayCopy>>;

const publicUrl = (path: string) => supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

export async function fetchSceneVideos(): Promise<{ urls: SceneVideos; paths: SceneVideos } | null> {
  const { data, error } = await supabase.from('scene_videos').select('scene_id, path');
  if (error) {
    console.error('scene videos fetch failed', error);
    return null;
  }
  const urls: SceneVideos = {};
  const paths: SceneVideos = {};
  for (const row of data ?? []) {
    if (!isSceneId(row.scene_id) || typeof row.path !== 'string') continue;
    paths[row.scene_id] = row.path;
    urls[row.scene_id] = publicUrl(row.path);
  }
  return { urls, paths };
}

export function useSceneVideos(): SceneVideos {
  const [urls, setUrls] = useState<SceneVideos>({});
  useEffect(() => {
    fetchSceneVideos().then((r) => r && setUrls(r.urls));
  }, []);
  return urls;
}

export function checkVideoFile(file: File): string | null {
  if (!TYPES.includes(file.type)) return 'Please choose an MP4 or WebM video.';
  if (file.size > MAX_BYTES) return 'That video is over 50 MB. Export a shorter or smaller clip.';
  return null;
}

export async function uploadSceneVideo(scene: SceneId, file: File, oldPath?: string): Promise<string | null> {
  const invalid = checkVideoFile(file);
  if (invalid) return invalid;
  const ext = file.type === 'video/webm' ? 'webm' : 'mp4';
  const path = `${scene}-${Date.now()}.${ext}`;
  const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, cacheControl: '31536000' });
  if (up.error) {
    console.error('video upload failed', up.error);
    return GENERIC;
  }
  const { error } = await supabase.from('scene_videos').upsert({ scene_id: scene, path, updated_at: new Date().toISOString() });
  if (error) {
    console.error('scene video save failed', error);
    await supabase.storage.from(BUCKET).remove([path]);
    return GENERIC;
  }
  if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath]);
  return null;
}

export async function removeSceneVideo(scene: SceneId, path: string): Promise<string | null> {
  const { error } = await supabase.from('scene_videos').delete().eq('scene_id', scene);
  if (error) {
    console.error('scene video remove failed', error);
    return GENERIC;
  }
  await supabase.storage.from(BUCKET).remove([path]);
  return null;
}

export interface ShowcaseVehicle {
  id: string;
  year: number;
  make: string;
  model: string;
  service: string;
  city: string;
}

export type ShowcaseDraft = Omit<ShowcaseVehicle, 'id'>;

export async function fetchShowcase(): Promise<ShowcaseVehicle[] | null> {
  const { data, error } = await supabase
    .from('showcase_vehicles')
    .select('id, year, make, model, service, city')
    .order('created_at', { ascending: false })
    .limit(40);
  if (error) {
    console.error('showcase fetch failed', error);
    return null;
  }
  return (data ?? []) as ShowcaseVehicle[];
}

export function useShowcase(): ShowcaseVehicle[] {
  const [rows, setRows] = useState<ShowcaseVehicle[]>([]);
  useEffect(() => {
    fetchShowcase().then((r) => setRows(r ?? []));
  }, []);
  return rows;
}

export async function addShowcase(draft: ShowcaseDraft): Promise<string | null> {
  const { error } = await supabase.from('showcase_vehicles').insert(draft);
  if (error) {
    console.error('showcase add failed', error);
    return GENERIC;
  }
  return null;
}

export async function removeShowcase(id: string): Promise<string | null> {
  const { error } = await supabase.from('showcase_vehicles').delete().eq('id', id);
  if (error) {
    console.error('showcase remove failed', error);
    return GENERIC;
  }
  return null;
}

export interface Testimonial {
  id: string;
  customer_name: string;
  city: string;
  vehicle: string;
  quote: string;
  rating: number;
}

export type TestimonialDraft = Omit<Testimonial, 'id'>;

export async function fetchTestimonials(): Promise<Testimonial[] | null> {
  const { data, error } = await supabase
    .from('testimonials')
    .select('id, customer_name, city, vehicle, quote, rating')
    .order('created_at', { ascending: false })
    .limit(30);
  if (error) {
    console.error('testimonials fetch failed', error);
    return null;
  }
  return (data ?? []) as Testimonial[];
}

export function useTestimonials(): Testimonial[] | null {
  const [rows, setRows] = useState<Testimonial[] | null>(null);
  useEffect(() => {
    fetchTestimonials().then((r) => setRows(r ?? []));
  }, []);
  return rows;
}

export async function addTestimonial(draft: TestimonialDraft): Promise<string | null> {
  const { error } = await supabase.from('testimonials').insert(draft);
  if (error) {
    console.error('testimonial add failed', error);
    return GENERIC;
  }
  return null;
}

export async function removeTestimonial(id: string): Promise<string | null> {
  const { error } = await supabase.from('testimonials').delete().eq('id', id);
  if (error) {
    console.error('testimonial remove failed', error);
    return GENERIC;
  }
  return null;
}

export async function fetchHolidayCopy(): Promise<HolidayCopyMap | null> {
  const { data, error } = await supabase.from('holiday_messages').select('holiday_id, headline, message, cta_label');
  if (error) {
    console.error('holiday messages fetch failed', error);
    return null;
  }
  const map: HolidayCopyMap = {};
  for (const row of data ?? []) {
    if (isHolidayId(row.holiday_id)) map[row.holiday_id] = { headline: row.headline, message: row.message, cta_label: row.cta_label };
  }
  return map;
}

export async function saveHolidayCopy(id: HolidayId, copy: HolidayCopy): Promise<string | null> {
  const { error } = await supabase.from('holiday_messages').upsert({ holiday_id: id, ...copy, updated_at: new Date().toISOString() });
  if (error) {
    console.error('holiday message save failed', error);
    return GENERIC;
  }
  return null;
}

export async function resetHolidayCopy(id: HolidayId): Promise<string | null> {
  const { error } = await supabase.from('holiday_messages').delete().eq('holiday_id', id);
  if (error) {
    console.error('holiday message reset failed', error);
    return GENERIC;
  }
  return null;
}
