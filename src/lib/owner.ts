import { supabase } from './supabase';
import { isHolidayMode, type HolidayMode } from '@/data/holidays';

export type BookingStatus = 'requested' | 'quoted' | 'approved' | 'scheduled' | 'completed' | 'cancelled';

export interface BookingRequest {
  id: string;
  reference: string;
  status: BookingStatus;
  vehicle_year: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_size: string;
  special_materials: boolean;
  condition: string;
  package_id: string;
  addon_ids: string[];
  concerns: string;
  preferred_date: string;
  preferred_window: string;
  address_line: string;
  city: string;
  zip: string;
  access_notes: string;
  customer_name: string;
  phone: string;
  email: string;
  contact_preference: string;
  referred_by: string;
  estimate_subtotal: number;
  estimate_discount: number;
  estimate_total: number;
  created_at: string;
  quoted_total: number | null;
  scheduled_at: string | null;
  owner_notes: string;
  review_requested_at: string | null;
  updated_at: string;
}

export type BookingUpdate = Partial<Pick<BookingRequest, 'status' | 'quoted_total' | 'scheduled_at' | 'owner_notes' | 'review_requested_at'>>;

export interface Invite {
  email: string;
  claimed_at: string | null;
  created_at: string;
}

export const STATUS_META: Record<BookingStatus, { label: string; tone: string }> = {
  requested: { label: 'New request', tone: 'border-warning-500/50 bg-warning-500/10 text-warning-300' },
  quoted: { label: 'Quote sent', tone: 'border-champagne-300/40 bg-champagne-300/10 text-champagne-200' },
  approved: { label: 'Approved', tone: 'border-emerald-400/50 bg-emerald-400/10 text-emerald-200' },
  scheduled: { label: 'Scheduled', tone: 'border-success-500/50 bg-success-500/10 text-success-300' },
  completed: { label: 'Completed', tone: 'border-platinum/30 bg-platinum/10 text-ivory' },
  cancelled: { label: 'Cancelled', tone: 'border-danger-500/40 bg-danger-500/10 text-danger-300' },
};

export const NEXT_STATUS: Partial<Record<BookingStatus, { to: BookingStatus; label: string }>> = {
  requested: { to: 'quoted', label: 'Mark quote sent' },
  quoted: { to: 'approved', label: 'Customer approved' },
  approved: { to: 'scheduled', label: 'Confirm schedule' },
  scheduled: { to: 'completed', label: 'Mark completed' },
};

const GENERIC = 'Something went wrong. Please try again.';

export async function claimOwner(): Promise<boolean | null> {
  const { data, error } = await supabase.rpc('claim_owner');
  if (error) {
    console.error('claim_owner failed', error);
    return null;
  }
  return data === true;
}

export async function ownerSetupOpen(): Promise<boolean> {
  const { data, error } = await supabase.rpc('owner_setup_open');
  if (error) return false;
  return data === true;
}

export async function fetchBookings(): Promise<{ data: BookingRequest[] } | { error: string }> {
  const { data, error } = await supabase.from('booking_requests').select('*').order('created_at', { ascending: false }).limit(500);
  if (error || !Array.isArray(data)) {
    console.error('fetch bookings failed', error);
    return { error: 'We could not load requests. Please refresh.' };
  }
  return { data: data as BookingRequest[] };
}

export async function updateBooking(id: string, patch: BookingUpdate): Promise<{ data: BookingRequest } | { error: string }> {
  const { data, error } = await supabase
    .from('booking_requests')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error || !data) {
    console.error('update booking failed', error);
    return { error: 'We could not save that change. Please try again.' };
  }
  return { data: data as BookingRequest };
}

export async function fetchSettings(): Promise<string> {
  const { data } = await supabase.from('business_settings').select('google_review_url').eq('id', 1).maybeSingle();
  return data?.google_review_url ?? '';
}

export async function saveReviewUrl(url: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('business_settings')
    .update({ google_review_url: url, updated_at: new Date().toISOString() })
    .eq('id', 1)
    .select('id')
    .maybeSingle();
  if (error || !data) {
    console.error('save review url failed', error);
    return GENERIC;
  }
  return null;
}

export async function fetchHolidayMode(): Promise<HolidayMode | null> {
  const { data, error } = await supabase.from('business_settings').select('holiday_mode').eq('id', 1).maybeSingle();
  if (error) {
    console.error('holiday mode fetch failed', error);
    return null;
  }
  return isHolidayMode(data?.holiday_mode) ? data.holiday_mode : 'auto';
}

export async function saveHolidayMode(mode: HolidayMode): Promise<string | null> {
  const { data, error } = await supabase
    .from('business_settings')
    .update({ holiday_mode: mode, updated_at: new Date().toISOString() })
    .eq('id', 1)
    .select('id')
    .maybeSingle();
  if (error || !data) {
    console.error('save holiday mode failed', error);
    return GENERIC;
  }
  return null;
}

export async function fetchTeam(): Promise<{ owners: string[]; invites: Invite[] }> {
  const [o, i] = await Promise.all([
    supabase.from('owners').select('email').order('created_at'),
    supabase.from('owner_invites').select('email, claimed_at, created_at').order('created_at'),
  ]);
  return {
    owners: (o.data ?? []).map((r) => r.email as string),
    invites: (i.data ?? []) as Invite[],
  };
}

export async function inviteOwner(email: string, userId: string): Promise<string | null> {
  const { error } = await supabase.from('owner_invites').insert({ email: email.trim().toLowerCase(), invited_by: userId });
  if (error) {
    if (error.code === '23505') return 'That email has already been invited.';
    console.error('invite failed', error);
    return GENERIC;
  }
  return null;
}

export async function removeInvite(email: string): Promise<string | null> {
  const { error } = await supabase.from('owner_invites').delete().eq('email', email);
  if (error) {
    console.error('remove invite failed', error);
    return GENERIC;
  }
  return null;
}

export function bookingPrice(b: BookingRequest): number {
  return Number(b.quoted_total ?? b.estimate_total) || 0;
}
