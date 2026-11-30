const BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/lookup`;
const HEADERS = { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` };

export interface AddressSuggestion {
  street: string;
  city: string;
  zip: string;
  county: string;
}

async function lookup<T>(params: Record<string, string>, signal?: AbortSignal): Promise<T[]> {
  const res = await fetch(`${BASE}?${new URLSearchParams(params)}`, { headers: HEADERS, signal });
  if (!res.ok) throw new Error(`lookup ${res.status}`);
  const data = await res.json();
  return Array.isArray(data?.results) ? data.results : [];
}

export function fetchModels(make: string, year: string, signal?: AbortSignal) {
  return lookup<string>({ type: 'models', make, year }, signal).then((r) => r.filter((m) => typeof m === 'string'));
}

export function fetchAddresses(q: string, signal?: AbortSignal) {
  return lookup<AddressSuggestion>({ type: 'address', q }, signal).then((r) =>
    r.filter((a) => a && typeof a.street === 'string' && typeof a.city === 'string'),
  );
}
