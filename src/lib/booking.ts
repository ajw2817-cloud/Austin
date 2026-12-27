import { useState } from 'react';
import { submitReviewedRequest } from '@/lib/bookingAttempt';
import { getAddon, getService, selectableAddons, VEHICLE_SIZES } from '@/data/catalog';
import { PLANS } from '@/data/club';
import { buildEstimate, type PriceBook } from '@/lib/pricing';
import { supabase } from '@/lib/supabase';

export type Condition = 'light' | 'moderate' | 'heavy';
export type TimeWindow = 'morning' | 'midday' | 'afternoon';
export type ContactPreference = 'call' | 'text' | 'email';

export interface BookingDraft {
  vehicleYear: string;
  vehicleMake: string;
  vehicleModel: string;
  sizeId: string;
  vehicleSizeChosen?: boolean;
  specialMaterials: boolean;
  condition: Condition | '';
  conditionFlags: string[];
  packageId: string;
  addonIds: string[];
  planId: string;
  concerns: string;
  preferredDate: string;
  preferredWindow: TimeWindow | '';
  addressLine: string;
  city: string;
  zip: string;
  accessNotes: string;
  name: string;
  phone: string;
  email: string;
  contactPreference: ContactPreference;
  referredBy: string;
}

export const EMPTY_DRAFT: BookingDraft = {
  vehicleYear: '',
  vehicleMake: '',
  vehicleModel: '',
  sizeId: 'sedan',
  specialMaterials: false,
  condition: '',
  conditionFlags: [],
  packageId: '',
  addonIds: [],
  planId: '',
  concerns: '',
  preferredDate: '',
  preferredWindow: '',
  addressLine: '',
  city: '',
  zip: '',
  accessNotes: '',
  name: '',
  phone: '',
  email: '',
  contactPreference: 'text',
  referredBy: '',
};

export const CONDITION_FLAGS: { id: string; label: string }[] = [
  { id: 'pet-hair', label: 'Pet hair' },
  { id: 'stains', label: 'Stains or spills' },
  { id: 'odor', label: 'Strong odors' },
  { id: 'sand', label: 'Excessive sand or debris' },
  { id: 'other', label: 'Other special concerns' },
];

/** True when the owners need to review the vehicle and approve an itemized quote before confirming. */
export function needsAssessment(d: BookingDraft): boolean {
  const service = getService(d.packageId);
  const allowed = selectableAddons(service).map((a) => a.id);
  const quoteAddon = d.addonIds.some((id) => allowed.includes(id) && getAddon(id)?.pricing === 'quote' && !service?.includedAddons.includes(id));
  return d.condition === 'heavy' || d.conditionFlags.length > 0 || quoteAddon;
}

export const TIME_WINDOWS: { id: TimeWindow; label: string; time: string }[] = [
  { id: 'morning', label: 'Morning', time: '7 to 10 AM start' },
  { id: 'midday', label: 'Midday', time: '10 AM to 1 PM start' },
  { id: 'afternoon', label: 'Afternoon', time: '1 to 3 PM start' },
];

const DRAFT_KEY = 'twofold-booking-draft';

export function loadDraft(actor: string): BookingDraft {
  try {
    localStorage.removeItem(DRAFT_KEY);
    localStorage.removeItem(STEP_KEY);
    const raw = sessionStorage.getItem(`twofold-draft:${actor}`);
    if (!raw) {
      const selected = JSON.parse(sessionStorage.getItem('twofold-booking-selection') ?? '{}');
      return {
        ...EMPTY_DRAFT,
        sizeId: VEHICLE_SIZES.some((size) => size.id === selected.sizeId) ? selected.sizeId : 'sedan',
        packageId: getService(selected.packageId) ? selected.packageId : '',
        planId: PLANS.some((plan) => plan.id === selected.planId) ? selected.planId : '',
      };
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return EMPTY_DRAFT;
    const draft = { ...EMPTY_DRAFT, ...(parsed as Partial<BookingDraft>) };
    if (!Array.isArray(draft.addonIds)) draft.addonIds = [];
    if (!Array.isArray(draft.conditionFlags)) draft.conditionFlags = [];
    return draft;
  } catch {
    return EMPTY_DRAFT;
  }
}

export function saveDraft(draft: BookingDraft, actor: string) {
  try {
    sessionStorage.setItem(`twofold-draft:${actor}`, JSON.stringify(draft));
    sessionStorage.setItem('twofold-booking-selection', JSON.stringify({ sizeId: draft.sizeId, packageId: draft.packageId, planId: draft.planId }));
  } catch {
    /* storage may be unavailable in private browsing */
  }
}

export function clearDraft(actor: string) {
  try {
    sessionStorage.removeItem(`twofold-draft:${actor}`);
    sessionStorage.removeItem(`twofold-step:${actor}`);
    localStorage.removeItem(DRAFT_KEY);
    localStorage.removeItem(STEP_KEY);
  } catch {
    /* storage may be unavailable in private browsing */
  }
}

export function useSizePreference(): [string, (id: string) => void] {
  const [size, setSize] = useState<string>(() => {
    try { const stored = localStorage.getItem('twofold-selected-size'); return VEHICLE_SIZES.find((vehicle) => vehicle.id === stored)?.id ?? 'sedan'; } catch { return 'sedan'; }
  });
  const choose = (id: string) => {
    setSize(id);
    try { localStorage.setItem('twofold-selected-size', id); } catch { /* Optional nonpersonal preference. */ }
  };
  return [size, choose];
}

const STEP_KEY = 'twofold-booking-step';

export function loadStep(actor: string): number {
  try {
    const n = Number(sessionStorage.getItem(`twofold-step:${actor}`));
    return Number.isInteger(n) && n >= 0 && n <= 4 ? n : 0;
  } catch {
    return 0;
  }
}

export function saveStep(step: number, actor: string) {
  try {
    sessionStorage.setItem(`twofold-step:${actor}`, String(step));
  } catch {
    /* storage may be unavailable in private browsing */
  }
}

export function hasProgress(d: BookingDraft): boolean {
  return JSON.stringify({ ...d, sizeId: 'sedan' }) !== JSON.stringify({ ...EMPTY_DRAFT, sizeId: 'sedan' });
}

export function resumeStep(d: BookingDraft, saved: number): number {
  for (let s = 0; s < Math.min(saved, 4); s++) {
    if (Object.keys(stepErrors(s, d)).length > 0) return s;
  }
  return Math.min(Math.max(saved, 0), 4);
}

export function earliestDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const digits = (s: string) => s.replace(/\D/g, '');

export function stepErrors(step: number, d: BookingDraft): Record<string, string> {
  const e: Record<string, string> = {};
  if (step === 0) {
    if (!VEHICLE_SIZES.some((s) => s.id === d.sizeId)) e.sizeId = 'Confirm your vehicle size';
    if (!/^\d{4}$/.test(d.vehicleYear.trim())) e.vehicleYear = 'Enter a 4-digit year';
    if (!d.vehicleMake.trim()) e.vehicleMake = 'Enter the make';
    if (!d.vehicleModel.trim()) e.vehicleModel = 'Enter the model';
    if (!d.condition) e.condition = 'Choose the closest condition';
  }
  if (step === 1 && !getService(d.packageId)) e.packageId = 'Choose a detail to continue';
  if (step === 2) {
    if (!d.preferredDate) e.preferredDate = 'Choose a preferred date';
    else if (d.preferredDate < earliestDate()) e.preferredDate = 'Choose tomorrow or later';
    if (!d.preferredWindow) e.preferredWindow = 'Choose a time window';
    if (d.addressLine.trim().length < 3) e.addressLine = 'Enter the street address';
    if (d.city.trim().length < 2) e.city = 'Enter the city';
    if (!/^\d{5}$/.test(d.zip)) e.zip = 'Enter a 5-digit ZIP code';
  }
  if (step === 3) {
    if (d.name.trim().length < 2) e.name = 'Enter your name';
    if (digits(d.phone).length < 10) e.phone = 'Enter a 10-digit phone number';
    if (d.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = 'Check your email address';
    if (d.contactPreference === 'email' && !d.email.trim()) e.email = 'Add an email so we can reply by email';
  }
  return e;
}

export async function submitBooking(d: BookingDraft, book: PriceBook, actor: string | null, rememberDetails: boolean): Promise<{ reference: string } | { error: string }> {
  const estimate = buildEstimate({ serviceId: d.packageId, sizeId: d.sizeId, addonIds: d.addonIds }, book);
  const plan = PLANS.find((p) => p.id === d.planId);
  const flags = CONDITION_FLAGS.filter((f) => d.conditionFlags.includes(f.id)).map((f) => f.label);
  const quoteNames = estimate.quoteAddonIds.map((id) => getAddon(id)?.name ?? id);
  const concerns = [
    needsAssessment(d) ? 'ASSESSMENT REQUIRED.' : '',
    flags.length ? `Condition: ${flags.join(', ')}.` : '',
    quoteNames.length ? `Quote requested: ${quoteNames.join(', ')}.` : '',
    plan ? `Interested in ${plan.name}.` : '',
    d.concerns.trim(),
  ]
    .filter(Boolean)
    .join(' ')
    .slice(0, 1500);
  const service = getService(d.packageId);

  return submitReviewedRequest({
      vehicle_year: d.vehicleYear.trim(),
      vehicle_make: d.vehicleMake.trim().slice(0, 60),
      vehicle_model: d.vehicleModel.trim().slice(0, 60),
      vehicle_size: d.sizeId,
      special_materials: d.specialMaterials && Boolean(service?.hasInterior),
      condition: d.condition,
      package_id: d.packageId,
      addon_ids: [...estimate.paidAddonIds, ...estimate.quoteAddonIds],
      concerns,
      preferred_date: d.preferredDate,
      preferred_window: d.preferredWindow,
      address_line: d.addressLine.trim().slice(0, 200),
      city: d.city.trim().slice(0, 80),
      zip: d.zip,
      access_notes: d.accessNotes.trim().slice(0, 600),
      customer_name: d.name.trim().slice(0, 120),
      phone: d.phone.trim().slice(0, 30),
      email: d.email.trim().slice(0, 200),
      contact_preference: d.contactPreference,
      referred_by: String(d.referredBy ?? '').trim().slice(0, 80),
      estimate_subtotal: estimate.subtotal,
      estimate_discount: estimate.discount,
      estimate_total: estimate.total,
    }, actor, async (row) => {
    const { data, error } = await supabase.auth.getSession();
    if (error || (data.session?.user.id ?? null) !== actor) return { error: { code: '42501' } };
    return supabase.from('booking_requests').insert(row);
  }, { draft: d, estimate, rememberDetails: actor ? rememberDetails : false });
}
