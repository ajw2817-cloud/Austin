import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { fetchHolidayCopy, type HolidayCopyMap } from '@/lib/siteContent';
import { isHolidayMode, resolveHoliday, type Holiday, type HolidayMode } from '@/data/holidays';

const PREVIEW_KEY = 'twofold:theme-preview';

export const ActiveHolidayContext = createContext<Holiday | null>(null);

export function useActiveHoliday() {
  return useContext(ActiveHolidayContext);
}

export interface HolidayTheme {
  holiday: Holiday | null;
  previewing: boolean;
}

function readPreview(search: string): HolidayMode | null {
  const param = new URLSearchParams(search).get('theme');
  if (param === 'auto') {
    sessionStorage.removeItem(PREVIEW_KEY);
    return null;
  }
  if (param && param !== 'auto' && isHolidayMode(param)) {
    sessionStorage.setItem(PREVIEW_KEY, param);
    return param;
  }
  const saved = sessionStorage.getItem(PREVIEW_KEY);
  return saved && isHolidayMode(saved) ? saved : null;
}

export function withCopy(holiday: Holiday | null, copy: HolidayCopyMap): Holiday | null {
  const c = holiday && copy[holiday.id];
  if (!holiday || !c) return holiday;
  return { ...holiday, headline: c.headline, message: c.message, cta: { ...holiday.cta, label: c.cta_label } };
}

export function useHolidayTheme(search: string): HolidayTheme {
  const path = window.location.pathname;
  const excluded = path === '/book' || path === '/checkout' || path === '/owner';
  const [siteMode, setSiteMode] = useState<HolidayMode>('auto');
  const [copy, setCopy] = useState<HolidayCopyMap>({});
  const [theme, setTheme] = useState<HolidayTheme>({ holiday: null, previewing: false });

  useEffect(() => {
    fetchHolidayCopy().then((c) => c && setCopy(c));
    supabase.rpc('public_holiday_mode').then(({ data, error }) => {
      if (error) console.error('holiday mode lookup failed', error);
      else if (isHolidayMode(data)) setSiteMode(data);
    });
  }, []);

  useEffect(() => {
    const preview = readPreview(search);
    const now = new Date();
    if (preview) setTheme({ holiday: withCopy(resolveHoliday(preview, now), copy), previewing: true });
    else setTheme({ holiday: withCopy(resolveHoliday(siteMode, now), copy), previewing: false });
  }, [search, siteMode, copy]);

  const activeId = excluded ? undefined : theme.holiday?.id;
  useEffect(() => {
    const root = document.documentElement;
    if (activeId) root.dataset.holiday = activeId;
    else delete root.dataset.holiday;
  }, [activeId]);

  return excluded ? { holiday: null, previewing: false } : theme;
}
