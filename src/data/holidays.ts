import { Egg, Ghost, Leaf, Snowflake, type LucideIcon } from 'lucide-react';

export type HolidayId = 'halloween' | 'thanksgiving' | 'christmas' | 'easter';
export type Particle = 'embers' | 'leaves' | 'snow' | 'petals';

export interface Holiday {
  id: HolidayId;
  name: string;
  icon: LucideIcon;
  particle: Particle;
  season: string;
  headline: string;
  message: string;
  cta: { label: string; to: string };
}

export const HOLIDAYS: Holiday[] = [
  {
    id: 'halloween',
    name: 'Halloween',
    icon: Ghost,
    particle: 'embers',
    season: 'Oct 10 – Oct 31',
    headline: 'No tricks. Just a spotless treat.',
    message: 'Candy wrappers, costume glitter and trunk-or-treat chaos, gone before the porch lights come on.',
    cta: { label: 'Book a cabin reset', to: '/services/interior' },
  },
  {
    id: 'thanksgiving',
    name: 'Thanksgiving',
    icon: Leaf,
    particle: 'leaves',
    season: 'Nov 1 – Thanksgiving',
    headline: 'Grateful for every mile.',
    message: 'Arrive at the family table in a car that feels new. Pre-holiday dates fill fast.',
    cta: { label: 'Reserve before the drive', to: '/book' },
  },
  {
    id: 'christmas',
    name: 'Christmas',
    icon: Snowflake,
    particle: 'snow',
    season: 'Dec 1 – Jan 1',
    headline: 'Home for the holidays, in a showroom finish.',
    message: 'Give the gift of a Twofold detail, or treat yourself before the travel begins.',
    cta: { label: 'Explore the Club', to: '/memberships' },
  },
  {
    id: 'easter',
    name: 'Easter',
    icon: Egg,
    particle: 'petals',
    season: 'Two weeks before Easter',
    headline: 'Spring clean, Florida style.',
    message: 'Pollen season meets a fresh start. Wash away the yellow film and bring back the gloss.',
    cta: { label: 'See exterior care', to: '/services/exterior' },
  },
];

function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function thanksgiving(year: number) {
  const first = new Date(year, 10, 1).getDay();
  return new Date(year, 10, 1 + ((4 - first + 7) % 7) + 21);
}

export function holidayFor(date: Date): Holiday | null {
  const y = date.getFullYear();
  const day = new Date(y, date.getMonth(), date.getDate());
  const between = (start: Date, end: Date) => day >= start && day <= end;
  const easter = easterSunday(y);
  const pick = (id: HolidayId) => HOLIDAYS.find((h) => h.id === id) ?? null;

  if (between(new Date(y, 9, 10), new Date(y, 9, 31))) return pick('halloween');
  if (between(new Date(y, 10, 1), thanksgiving(y))) return pick('thanksgiving');
  const eastern = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'numeric', day: 'numeric' }).formatToParts(date);
  const easternMonth = Number(eastern.find(part => part.type === 'month')?.value);
  const easternDay = Number(eastern.find(part => part.type === 'day')?.value);
  if (easternMonth === 12 || (easternMonth === 1 && easternDay === 1)) return pick('christmas');
  if (between(new Date(y, easter.getMonth(), easter.getDate() - 14), easter)) return pick('easter');
  return null;
}

export function isHolidayId(value: string): value is HolidayId {
  return HOLIDAYS.some((h) => h.id === value);
}

export type HolidayMode = 'auto' | 'off' | HolidayId;

export function seasonalFrameAllowed(path: string) {
  return path === '/' || path === '/services' || path === '/memberships' || path.startsWith('/services/');
}

export function seasonalFramePreview(search: string): HolidayId | null {
  const value = new URLSearchParams(search).get('theme');
  return value && isHolidayId(value) ? value : null;
}

function holidayDay(id: HolidayId, year: number): Date {
  if (id === 'halloween') return new Date(year, 9, 31);
  if (id === 'thanksgiving') return thanksgiving(year);
  if (id === 'christmas') return new Date(year, 11, 25);
  return easterSunday(year);
}

export interface HolidaySignature {
  event: 'christmas' | 'new-year';
  key: string;
  kind: 'until' | 'today';
  target: Date;
  en: string;
  es: string;
}

export function holidaySignature(now: Date): HolidaySignature | null {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
  const value = (type: string) => Number(parts.find(part => part.type === type)?.value);
  const year = value('year'), month = value('month'), day = value('day');
  const christmas = month === 12 && (day === 24 || day === 25);
  const newYear = (month === 12 && day === 31) || (month === 1 && day === 1);
  if (!christmas && !newYear) return null;
  const event = christmas ? 'christmas' : 'new-year';
  const eventYear = newYear && month === 12 ? year + 1 : year;
  const date = christmas ? `${eventYear}-12-25` : `${eventYear}-01-01`;
  return { event, key: `twofold-holiday-signature:${event}:${eventYear}`, kind: (christmas ? day === 25 : month === 1) ? 'today' : 'until', target: new Date(`${date}T00:00:00-05:00`), en: christmas ? 'Merry Christmas' : 'Happy New Year', es: christmas ? '¡Feliz Navidad!' : '¡Feliz Año Nuevo!' };
}

export function claimHolidaySignature(key: string, storage: Pick<Storage, 'getItem' | 'setItem'>): boolean {
  try {
    if (storage.getItem(key)) return false;
    storage.setItem(key, 'seen');
    return true;
  } catch { return false; }
}

export type Countdown = { kind: 'until'; target: Date } | { kind: 'today' } | null;

export function countdownFor(id: HolidayId, now: Date): Countdown {
  if (id === 'christmas') {
    const eastern = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
    const part = (type: string) => Number(eastern.find(item => item.type === type)?.value);
    if (part('month') === 12 && part('day') === 25) return { kind: 'today' };
    const target = new Date(`${part('year')}-12-25T00:00:00-05:00`);
    const days = (target.getTime() - now.getTime()) / 86_400_000;
    return days > 0 && days <= 60 ? { kind: 'until', target } : null;
  }
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (const year of [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1]) {
    const day = holidayDay(id, year);
    if (day.getTime() === today.getTime()) return { kind: 'today' };
    const days = (day.getTime() - now.getTime()) / 86_400_000;
    if (days > 0 && days <= 60) return { kind: 'until', target: day };
  }
  return null;
}

export function isHolidayMode(value: unknown): value is HolidayMode {
  return value === 'auto' || value === 'off' || (typeof value === 'string' && isHolidayId(value));
}

export function resolveHoliday(mode: HolidayMode, date: Date): Holiday | null {
  if (mode === 'off') return null;
  if (mode === 'auto') return holidayFor(date);
  return HOLIDAYS.find((h) => h.id === mode) ?? null;
}
