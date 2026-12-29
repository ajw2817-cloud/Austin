import { useEffect, useState } from 'react';
import { getService, VEHICLE_SIZES } from '@/data/catalog';
import { EMPTY_DRAFT, type BookingDraft, type ContactPreference } from '@/lib/booking';
import { useSession } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export interface CustomerProfile {
  full_name: string;
  phone: string;
  email: string;
  contact_preference: ContactPreference;
  address_line: string;
  city: string;
  zip: string;
  access_notes: string;
  vehicle_year: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_size: string;
}

export interface PastRequest {
  reference: string;
  status: string;
  created_at: string;
  preferred_date: string;
  preferred_window: string;
  scheduled_at: string | null;
  package_id: string;
  addon_ids: string[];
  vehicle_year: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_size: string;
  condition: string;
  address_line: string;
  city: string;
  zip: string;
  access_notes: string;
  estimate_total: number;
  quoted_total: number | null;
}

export interface RemoteDraft {
  draft: BookingDraft;
  step: number;
  updatedAt: string;
}

const PROFILE_COLUMNS = 'full_name, phone, email, contact_preference, address_line, city, zip, access_notes, vehicle_year, vehicle_make, vehicle_model, vehicle_size';
const GENERIC = 'Something went wrong. Please try again.';

export function useCustomer() {
  const { session, loading } = useSession();
  return { user: session?.user ?? null, loading };
}

export async function signInCustomer(email: string, password: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) {
    console.error('customer sign in failed', error);
    return 'That email and password did not match.';
  }
  return null;
}

export async function signUpCustomer(email: string, password: string): Promise<string | null> {
  const { error } = await supabase.auth.signUp({ email: email.trim().toLowerCase(), password });
  if (error) {
    console.error('customer sign up failed', error);
    return /registered|exists/i.test(error.message) ? 'An account with that email already exists. Try signing in.' : 'We could not create your account. Please try again.';
  }
  return null;
}

export async function signOutCustomer(): Promise<string | null> {
  try {
    const { error } = await supabase.auth.signOut();
    return error ? 'We could not confirm sign-out. Please try again.' : null;
  } catch {
    return 'We could not confirm sign-out. Please try again.';
  }
}

async function actorSession(userId: string) {
  const { data, error } = await supabase.auth.getSession();
  return !error && data.session?.user.id === userId ? data.session : null;
}

async function sessionStillCurrent(userId: string, token: string) {
  return (await actorSession(userId))?.access_token === token;
}

export async function fetchProfile(userId: string): Promise<CustomerProfile | null> {
  const session = await actorSession(userId);
  if (!session) return null;
  const { data, error } = await supabase.from('customer_profiles').select(PROFILE_COLUMNS).eq('user_id', userId).maybeSingle();
  if (!(await sessionStillCurrent(userId, session.access_token))) return null;
  if (error) console.error('profile fetch failed', error);
  return (data as CustomerProfile | null) ?? null;
}

export async function saveProfile(p: CustomerProfile, userId: string): Promise<string | null> {
  const session = await actorSession(userId);
  if (!session) return 'Please sign in again.';
  const { error } = await supabase.from('customer_profiles').upsert({
    user_id: userId,
    full_name: p.full_name.trim().slice(0, 120),
    phone: p.phone.trim().slice(0, 30),
    email: p.email.trim().slice(0, 200),
    contact_preference: p.contact_preference,
    address_line: p.address_line.trim().slice(0, 200),
    city: p.city.trim().slice(0, 80),
    zip: p.zip.trim().slice(0, 10),
    access_notes: p.access_notes.trim().slice(0, 600),
    vehicle_year: p.vehicle_year.trim().slice(0, 4),
    vehicle_make: p.vehicle_make.trim().slice(0, 60),
    vehicle_model: p.vehicle_model.trim().slice(0, 60),
    vehicle_size: VEHICLE_SIZES.some((s) => s.id === p.vehicle_size) ? p.vehicle_size : 'sedan',
    updated_at: new Date().toISOString(),
  });
  if (!(await sessionStillCurrent(userId, session.access_token))) return 'The account changed. Please review your current account.';
  if (error) {
    console.error('profile save failed', error);
    return GENERIC;
  }
  return null;
}

export function profileFromDraft(d: BookingDraft): CustomerProfile {
  return {
    full_name: d.name,
    phone: d.phone,
    email: d.email,
    contact_preference: d.contactPreference,
    address_line: d.addressLine,
    city: d.city,
    zip: d.zip,
    access_notes: d.accessNotes,
    vehicle_year: d.vehicleYear,
    vehicle_make: d.vehicleMake,
    vehicle_model: d.vehicleModel,
    vehicle_size: d.sizeId,
  };
}

export function fillFromProfile(d: BookingDraft, p: CustomerProfile, sizeChosen = false): BookingDraft {
  const pick = (current: string, saved: string) => current.trim() || saved;
  const hasVehicle = Boolean(d.vehicleYear.trim() || d.vehicleMake.trim() || d.vehicleModel.trim());
  const useSavedVehicle = !hasVehicle && !sizeChosen && !d.vehicleSizeChosen && d.sizeId === EMPTY_DRAFT.sizeId
    && /^\d{4}$/.test(p.vehicle_year.trim()) && Boolean(p.vehicle_make.trim() && p.vehicle_model.trim())
    && VEHICLE_SIZES.some((s) => s.id === p.vehicle_size);
  return {
    ...d,
    name: pick(d.name, p.full_name),
    phone: pick(d.phone, p.phone),
    email: pick(d.email, p.email),
    contactPreference: d.name.trim() ? d.contactPreference : p.contact_preference,
    addressLine: pick(d.addressLine, p.address_line),
    city: pick(d.city, p.city),
    zip: pick(d.zip, p.zip),
    accessNotes: pick(d.accessNotes, p.access_notes),
    vehicleYear: useSavedVehicle ? p.vehicle_year : d.vehicleYear,
    vehicleMake: useSavedVehicle ? p.vehicle_make : d.vehicleMake,
    vehicleModel: useSavedVehicle ? p.vehicle_model : d.vehicleModel,
    sizeId: useSavedVehicle ? p.vehicle_size : d.sizeId,
  };
}

function sanitizeDraft(raw: unknown): BookingDraft | null {
  if (!raw || typeof raw !== 'object') return null;
  const d = { ...EMPTY_DRAFT, ...(raw as Partial<BookingDraft>) };
  if (!Array.isArray(d.addonIds)) d.addonIds = [];
  if (!Array.isArray(d.conditionFlags)) d.conditionFlags = [];
  if (!VEHICLE_SIZES.some((s) => s.id === d.sizeId)) d.sizeId = '';
  if (d.packageId && !getService(d.packageId)) d.packageId = '';
  return d;
}

export type RemoteDraftRead = { verified: true; value: RemoteDraft | null } | { verified: false };

export async function readRemoteDraft(userId: string): Promise<RemoteDraftRead> {
  try {
    const session = await actorSession(userId);
    if (!session) return { verified: false };
    const { data, error } = await supabase.from('booking_drafts').select('draft, step, updated_at').eq('user_id', userId).maybeSingle();
    if (!(await sessionStillCurrent(userId, session.access_token)) || error) return { verified: false };
    if (data === null) return { verified: true, value: null };
    const raw = data?.draft;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)
      || Object.entries(EMPTY_DRAFT).some(([key, value]) => Array.isArray(value)
        ? !Array.isArray(raw[key]) || raw[key].some((item: unknown) => typeof item !== 'string')
        : typeof raw[key] !== typeof value)
      || !Number.isInteger(data.step) || data.step < 0 || data.step > 4
      || typeof data.updated_at !== 'string' || !Number.isFinite(Date.parse(data.updated_at))) return { verified: false };
    const draft = sanitizeDraft(raw);
    if (!draft) return { verified: false };
    return { verified: true, value: { draft, step: data.step, updatedAt: data.updated_at } };
  } catch {
    return { verified: false };
  }
}

export async function fetchRemoteDraft(userId: string): Promise<RemoteDraft | null> {
  const result = await readRemoteDraft(userId);
  return result.verified ? result.value : null;
}

export async function saveRemoteDraft(userId: string, draft: BookingDraft, step: number) {
  if (!(await actorSession(userId))) return;
  const { error } = await supabase.from('booking_drafts').upsert({ user_id: userId, draft, step, updated_at: new Date().toISOString() });
  if (error) console.error('draft save failed', error);
}

export async function clearRemoteDraft(userId: string) {
  if (!(await actorSession(userId))) return;
  const { error } = await supabase.from('booking_drafts').delete().eq('user_id', userId);
  if (error) console.error('draft clear failed', error);
}

export async function fetchMyRequests(userId: string): Promise<PastRequest[] | null> {
  const session = await actorSession(userId);
  if (!session) return null;
  const { data, error } = await supabase.rpc('my_booking_requests');
  if (!(await sessionStillCurrent(userId, session.access_token))) return null;
  if (error) {
    console.error('history fetch failed', error);
    return null;
  }
  return Array.isArray(data) ? (data as PastRequest[]) : [];
}

export function draftFromRequest(r: PastRequest, profile: CustomerProfile | null): BookingDraft {
  const base: BookingDraft = {
    ...EMPTY_DRAFT,
    vehicleYear: r.vehicle_year,
    vehicleMake: r.vehicle_make,
    vehicleModel: r.vehicle_model,
    sizeId: VEHICLE_SIZES.some((s) => s.id === r.vehicle_size) ? r.vehicle_size : '',
    condition: r.condition === 'light' || r.condition === 'moderate' || r.condition === 'heavy' ? r.condition : '',
    packageId: getService(r.package_id) ? r.package_id : '',
    addonIds: Array.isArray(r.addon_ids) ? r.addon_ids : [],
    addressLine: r.address_line,
    city: r.city,
    zip: r.zip,
    accessNotes: r.access_notes,
  };
  return profile ? fillFromProfile(base, profile) : base;
}

export function useProfile(userId: string | undefined) {
  const [result, setResult] = useState<{ actor: string; profile: CustomerProfile | null } | null>(null);
  useEffect(() => {
    if (!userId) return;
    let active = true;
    fetchProfile(userId).then((profile) => { if (active) setResult({ actor: userId, profile }); });
    return () => { active = false; };
  }, [userId]);
  const current = Boolean(result && result.actor === userId);
  return {
    profile: current ? result?.profile ?? null : null,
    loaded: !userId || current,
    setProfile: (profile: CustomerProfile) => { if (userId) setResult({ actor: userId, profile }); },
  };
}
