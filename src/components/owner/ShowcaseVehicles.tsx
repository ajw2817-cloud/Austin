import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { SERVICES } from '@/data/catalog';
import { VEHICLE_MAKES, VEHICLE_YEARS } from '@/data/vehicles';
import { addShowcase, fetchShowcase, removeShowcase, type ShowcaseDraft, type ShowcaseVehicle } from '@/lib/siteContent';

const EMPTY: ShowcaseDraft = { year: Number(VEHICLE_YEARS[1]), make: '', model: '', service: '', city: 'Lakeland' };

export default function ShowcaseVehicles() {
  const [rows, setRows] = useState<ShowcaseVehicle[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [draft, setDraft] = useState<ShowcaseDraft>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = () =>
    fetchShowcase().then((r) => {
      setLoadFailed(r === null);
      setRows(r ?? []);
    });

  useEffect(() => {
    load();
  }, []);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    const clean = { ...draft, make: draft.make.trim(), model: draft.model.trim(), city: draft.city.trim() };
    if (!clean.make || !clean.model) return setMsg({ ok: false, text: 'Add the make and model.' });
    setBusy(true);
    const err = await addShowcase(clean);
    setBusy(false);
    if (err) return setMsg({ ok: false, text: err });
    setMsg({ ok: true, text: `${clean.year} ${clean.make} ${clean.model} added to the banner.` });
    setDraft({ ...EMPTY, city: clean.city });
    load();
  };

  const remove = async (id: string) => {
    setBusy(true);
    const err = await removeShowcase(id);
    setBusy(false);
    if (err) return setMsg({ ok: false, text: err });
    setRows((r) => (r ?? []).filter((x) => x.id !== id));
    setMsg({ ok: true, text: 'Removed from the banner.' });
  };

  return (
    <div className="rounded-2xl border border-champagne-300/15 bg-ink/40 p-5">
      <p className="eyebrow">Recently detailed banner</p>
      <p className="mt-2 text-[14px] text-mist">
        Cars you add here scroll across the home page under the opening section. Only the car, package and city show, never customer details. The banner stays hidden until you add one.
      </p>

      <form onSubmit={add} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sv-year" className="field-label">Year</label>
          <select id="sv-year" className="field" value={draft.year} onChange={(e) => setDraft({ ...draft, year: Number(e.target.value) })}>
            {VEHICLE_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="sv-make" className="field-label">Make</label>
          <input id="sv-make" list="sv-makes" maxLength={40} className="field" placeholder="Tesla" value={draft.make} onChange={(e) => setDraft({ ...draft, make: e.target.value })} />
          <datalist id="sv-makes">{VEHICLE_MAKES.map((m) => <option key={m} value={m} />)}</datalist>
        </div>
        <div>
          <label htmlFor="sv-model" className="field-label">Model</label>
          <input id="sv-model" maxLength={40} className="field" placeholder="Model Y" value={draft.model} onChange={(e) => setDraft({ ...draft, model: e.target.value })} />
        </div>
        <div>
          <label htmlFor="sv-service" className="field-label">Package (optional)</label>
          <select id="sv-service" className="field" value={draft.service} onChange={(e) => setDraft({ ...draft, service: e.target.value })}>
            <option value="">Don't show</option>
            {SERVICES.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="sv-city" className="field-label">City (optional)</label>
          <input id="sv-city" maxLength={40} className="field" placeholder="Lakeland" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} />
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add to banner
          </button>
          {msg && <p role="status" className={`text-[14px] ${msg.ok ? 'text-success-300' : 'text-danger-300'}`}>{msg.text}</p>}
          <a href="/" target="_blank" rel="noreferrer" className="ml-auto text-[14px] text-champagne-200 hover:underline">See the banner on your home page</a>
        </div>
      </form>

      <div className="mt-6 border-t border-champagne-300/10 pt-5">
        {loadFailed ? (
          <p role="alert" className="text-[14px] text-danger-300">Could not load the banner list. Please try again.</p>
        ) : rows === null ? (
          <p className="flex items-center gap-2 text-[14px] text-mist"><Loader2 className="h-4 w-4 animate-spin" /> Loading cars…</p>
        ) : rows.length === 0 ? (
          <p className="text-[14px] text-mist">No cars yet. Add your first finished vehicle above.</p>
        ) : (
          <ul className="space-y-2">
            {rows.map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-3 rounded-xl border border-champagne-300/10 bg-onyx/60 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-label text-[15px] text-ivory">{v.year} {v.make} {v.model}</p>
                  {(v.service || v.city) && <p className="truncate text-[13px] text-mist">{[v.service, v.city].filter(Boolean).join(' · ')}</p>}
                </div>
                <button type="button" onClick={() => remove(v.id)} disabled={busy} aria-label={`Remove ${v.year} ${v.make} ${v.model}`} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-champagne-300/20 text-mist transition hover:border-danger-300/60 hover:text-danger-300">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
