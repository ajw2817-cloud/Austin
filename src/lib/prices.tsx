import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_PRICES } from '@/data/prices';
import { DEFAULT_PRICE_BOOK, makePriceBook, type PriceBook } from '@/lib/pricing';
import { supabase } from '@/lib/supabase';

interface PriceState {
  book: PriceBook;
  overrides: Record<string, number>;
  reload: () => Promise<boolean>;
}

const PriceContext = createContext<PriceState>({ book: DEFAULT_PRICE_BOOK, overrides: {}, reload: async () => false });

export async function fetchPriceOverrides(): Promise<Record<string, number> | null> {
  const { data, error } = await supabase.from('price_settings').select('key, amount');
  if (error || !Array.isArray(data)) return null;
  const map: Record<string, number> = {};
  for (const row of data) {
    if (typeof row.key === 'string' && row.key in DEFAULT_PRICES && Number.isInteger(row.amount) && row.amount >= 0) map[row.key] = row.amount;
  }
  return map;
}

export async function savePriceOverrides(values: Record<string, number>): Promise<boolean> {
  const changed = Object.entries(values).filter(([k]) => k in DEFAULT_PRICES);
  const reset = changed.filter(([k, v]) => v === DEFAULT_PRICES[k]).map(([k]) => k);
  const upserts = changed.filter(([k, v]) => v !== DEFAULT_PRICES[k]).map(([key, amount]) => ({ key, amount, updated_at: new Date().toISOString() }));
  if (upserts.length) {
    const { error } = await supabase.from('price_settings').upsert(upserts);
    if (error) return false;
  }
  if (reset.length) {
    const { error } = await supabase.from('price_settings').delete().in('key', reset);
    if (error) return false;
  }
  return true;
}

export function PriceProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<Record<string, number>>({});

  const reload = useCallback(async () => {
    const next = await fetchPriceOverrides();
    if (next) setOverrides(next);
    return next !== null;
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const value = useMemo(() => ({ book: makePriceBook(overrides), overrides, reload }), [overrides, reload]);
  return <PriceContext.Provider value={value}>{children}</PriceContext.Provider>;
}

export const usePrices = () => useContext(PriceContext).book;
export const usePriceState = () => useContext(PriceContext);
