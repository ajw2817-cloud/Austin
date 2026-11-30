import { useMemo, useState } from 'react';
import { Check, Loader2, RotateCcw } from 'lucide-react';
import { SERVICES } from '@/data/catalog';
import { DEFAULT_PRICES, PRICE_GROUPS, SIZE_TIERS, type PriceGroup } from '@/data/prices';
import { savePriceOverrides, usePriceState } from '@/lib/prices';

const PACKAGE_GROUPS: PriceGroup[] = SERVICES.map((s) => ({
  title: s.name,
  fields: SIZE_TIERS.map((t) => ({ key: `pkg.${s.id}.${t.id}`, label: t.label })),
}));

const MAX_PRICE = 20000;

export default function PriceEditor() {
  const { book, reload } = usePriceState();
  const groups = useMemo(() => [...PACKAGE_GROUPS, ...PRICE_GROUPS], []);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.keys(DEFAULT_PRICES).map((k) => [k, String(book.get(k))])),
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const invalid = Object.entries(values).filter(([, v]) => !/^\d{1,5}$/.test(v.trim()) || Number(v) > MAX_PRICE).map(([k]) => k);
  const changed = Object.entries(values).filter(([k, v]) => Number(v) !== book.get(k));

  const save = async () => {
    if (saving) return;
    if (invalid.length) {
      setMessage({ ok: false, text: `Enter whole dollar amounts from 0 to ${MAX_PRICE}.` });
      return;
    }
    setSaving(true);
    setMessage(null);
    const ok = await savePriceOverrides(Object.fromEntries(changed.map(([k, v]) => [k, Number(v)])));
    const refreshed = ok && (await reload());
    setSaving(false);
    setMessage(ok ? { ok: true, text: refreshed ? 'Prices saved. The website now shows the new amounts.' : 'Prices saved. Refresh the page to see them everywhere.' } : { ok: false, text: 'Could not save prices. Check your connection and try again.' });
  };

  const resetAll = () => {
    setValues(Object.fromEntries(Object.keys(DEFAULT_PRICES).map((k) => [k, String(DEFAULT_PRICES[k])])));
    setMessage({ ok: true, text: 'Default prices filled in. Press Save to apply them.' });
  };

  return (
    <div>
      <p className="text-[15px] text-mist">
        Every price on the website, the booking estimate and the business page comes from here. Amounts are whole dollars before tax.
      </p>
      <div className="mt-6 space-y-5">
        {groups.map((g) => (
          <fieldset key={g.title} className="rounded-2xl border border-champagne-300/15 bg-ink/40 p-5">
            <legend className="px-1 font-label text-[15px] text-ivory">{g.title}</legend>
            {g.note && <p className="mb-3 text-[13px] text-mist">{g.note}</p>}
            <div className="grid gap-3 sm:grid-cols-3">
              {g.fields.map((f) => {
                const bad = invalid.includes(f.key);
                return (
                  <label key={f.key} className="block">
                    <span className="mb-1 block text-[13px] text-mist">{f.label}</span>
                    <span className="relative block">
                      <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mist">$</span>
                      <input
                        inputMode="numeric"
                        value={values[f.key] ?? ''}
                        onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value.replace(/[^\d]/g, '') }))}
                        aria-invalid={bad}
                        className={`field !pl-7 ${bad ? '!border-danger-500' : ''}`}
                      />
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      {message && (
        <p role="status" className={`mt-5 text-[14px] ${message.ok ? 'text-success-300' : 'text-danger-300'}`}>{message.text}</p>
      )}
      <div className="sticky bottom-0 -mx-6 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-champagne-300/15 bg-onyx px-6 py-4 sm:-mx-8 sm:px-8">
        <button type="button" onClick={resetAll} className="btn-ghost"><RotateCcw className="h-4 w-4" /> Fill defaults</button>
        <button type="button" onClick={save} disabled={saving || changed.length === 0} className="btn-primary">
          {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving</> : <><Check className="h-4 w-4" /> Save {changed.length > 0 ? `${changed.length} change${changed.length === 1 ? '' : 's'}` : 'prices'}</>}
        </button>
      </div>
    </div>
  );
}
