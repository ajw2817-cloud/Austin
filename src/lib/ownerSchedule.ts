import type { BookingRequest } from '@/lib/owner';

const ZONE = 'America/New_York';
const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
const timeFormat = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, hour: 'numeric', minute: '2-digit' });
const dateFormat = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, month: 'short', day: 'numeric', year: 'numeric' });

function dayKey(instant: number) {
  const parts = dayFormat.formatToParts(instant);
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type)!.value).join('-');
}

export function scheduleLabel(value: string | null, now: number) {
  const instant = value ? Date.parse(value) : NaN;
  if (!Number.isFinite(instant)) return 'Schedule date needs review';
  const today = dayKey(now);
  const tomorrow = new Date(`${today}T12:00:00Z`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const nextDay = tomorrow.toISOString().slice(0, 10);
  const day = dayKey(instant);
  const label = day === today ? 'Today' : day === nextDay ? 'Tomorrow' : dateFormat.format(instant);
  return `${label} · ${timeFormat.format(instant)} ET`;
}

export function selectSchedule(bookings: BookingRequest[], now: number) {
  const future: BookingRequest[] = [];
  const past: BookingRequest[] = [];
  const undated: BookingRequest[] = [];
  for (const booking of bookings) {
    if (booking.status !== 'scheduled') continue;
    const instant = booking.scheduled_at ? Date.parse(booking.scheduled_at) : NaN;
    if (!Number.isFinite(instant)) undated.push(booking);
    else if (instant < now) past.push(booking);
    else future.push(booking);
  }
  const chronological = (a: BookingRequest, b: BookingRequest) => Date.parse(a.scheduled_at!) - Date.parse(b.scheduled_at!) || a.id.localeCompare(b.id);
  future.sort(chronological);
  past.sort(chronological);
  undated.sort((a, b) => a.id.localeCompare(b.id));
  return { future, past, undated };
}
