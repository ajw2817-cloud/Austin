import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';
import { HOLIDAYS, type HolidayId } from '@/data/holidays';
import { fetchHolidayCopy, resetHolidayCopy, saveHolidayCopy, type HolidayCopy, type HolidayCopyMap } from '@/lib/siteContent';

const LIMITS = { headline: 80, message: 220, cta_label: 40 } as const;

const original = (id: HolidayId): HolidayCopy => {
  const h = HOLIDAYS.find((x) => x.id === id) ?? HOLIDAYS[0];
  return { headline: h.headline, message: h.message, cta_label: h.cta.label };
};

export default function HolidayMessages() {
  const [saved, setSaved] = useState<HolidayCopyMap | null>(null);
  const [active, setActive] = useState<HolidayId>(HOLIDAYS[0].id);
  const [drafts, setDrafts] = useState<Partial<Record<HolidayId, HolidayCopy>>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [loadFailed, setLoadFailed] = useState(false);

  const load = () => {
    setLoadFailed(false);
    fetchHolidayCopy().then((c) => (c === null ? setLoadFailed(true) : setSaved(c)));
  };

  useEffect(load, []);

  useEffect(() => setMsg(null), [active]);

  const holiday = HOLIDAYS.find((h) => h.id === active) ?? HOLIDAYS[0];
  const customized = Boolean(saved?.[active]);
  const stored = saved?.[active] ?? original(active);
  const draft = drafts[active] ?? stored;
  const setDraft = (next: HolidayCopy) => setDrafts((d) => ({ ...d, [active]: next }));
  const dirty = draft.headline !== stored.headline || draft.message !== stored.message || draft.cta_label !== stored.cta_label;
  const status = dirty ? 'Unsaved changes' : customized ? 'Saved wording' : 'Original wording';
  const clearDraft = () =>
    setDrafts((d) => {
      const next = { ...d };
      delete next[active];
      return next;
    });

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const clean = { headline: draft.headline.trim(), message: draft.message.trim(), cta_label: draft.cta_label.trim() };
    if (!clean.headline || !clean.message || !clean.cta_label) return setMsg({ ok: false, text: 'Fill in all three fields.' });
    setBusy(true);
    const err = await saveHolidayCopy(active, clean);
    setBusy(false);
    if (err) return setMsg({ ok: false, text: err });
    setSaved((s) => ({ ...s, [active]: clean }));
    clearDraft();
    setMsg({ ok: true, text: `${holiday.name} message saved.` });
  };

  const reset = async () => {
    setBusy(true);
    const err = await resetHolidayCopy(active);
    setBusy(false);
    if (err) return setMsg({ ok: false, text: err });
    setSaved((s) => {
      const next = { ...s };
      delete next[active];
      return next;
    });
    clearDraft();
    setMsg({ ok: true, text: `${holiday.name} message restored to the original wording.` });
  };

  const field = (key: keyof HolidayCopy, label: string, multiline?: boolean) => (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={`hm-${key}`} className="field-label">{label}</label>
        <span className={`text-[12px] tabular-nums ${draft[key].length > LIMITS[key] * 0.9 ? 'text-warning-300' : 'text-mist'}`}>{draft[key].length}/{LIMITS[key]}</span>
      </div>
      {multiline ? (
        <textarea id={`hm-${key}`} rows={3} maxLength={LIMITS[key]} className="field resize-none" value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
      ) : (
        <input id={`hm-${key}`} maxLength={LIMITS[key]} className="field" value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
      )}
    </div>
  );

  if (loadFailed) {
    return (
      <p role="alert" className="rounded-2xl border border-danger-500/40 bg-danger-500/10 p-5 text-[14px] text-danger-300">
        We could not load your saved greetings, so editing is paused to protect them.{' '}
        <button type="button" onClick={load} className="underline">Try again</button>
      </p>
    );
  }

  if (!saved) return <p className="flex items-center gap-2 text-[14px] text-mist"><Loader2 className="h-4 w-4 animate-spin" /> Loading messages…</p>;

  return (
    <div className="rounded-2xl border border-champagne-300/15 bg-ink/40 p-5">
      <p className="eyebrow">Holiday greeting</p>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Holiday">
        {HOLIDAYS.map((h) => (
          <button key={h.id} type="button" role="tab" aria-selected={active === h.id} onClick={() => setActive(h.id)} className="chip">
            <h.icon className="h-3.5 w-3.5" strokeWidth={1.5} /> {h.name}
          </button>
        ))}
      </div>

      <div className="mt-5 rounded-xl border border-champagne-300/20 bg-onyx/70 p-4" aria-label="Preview">
        <div className="flex items-center justify-between gap-3">
          <p className="font-label text-[10px] uppercase tracking-[0.22em] text-champagne-300">{holiday.name} at Twofold · preview</p>
          <span className={`rounded-full border px-2 py-0.5 font-label text-[10px] uppercase tracking-[0.14em] ${dirty ? 'border-warning-300/40 text-warning-300' : 'border-white/15 text-mist'}`}>{status}</span>
        </div>
        <p className="mt-1.5 font-display text-[18px] leading-[1.25] text-ivory">{draft.headline || 'Your headline'}</p>
        <p className="mt-2 text-[13px] leading-[1.5] text-mist">{draft.message || 'Your message'}</p>
        <p className="mt-3 font-label text-[12px] uppercase tracking-[0.16em] text-champagne-300">{draft.cta_label || 'Button'} &rarr;</p>
      </div>

      <form onSubmit={save} className="mt-5 space-y-4">
        {field('headline', 'Headline')}
        {field('message', 'Message', true)}
        {field('cta_label', 'Button text')}
        <p className="text-[13px] text-mist">The button opens {holiday.cta.to === '/book' ? 'the booking page' : 'the matching services page'}.</p>
        {msg && <p role="status" className={`text-[14px] ${msg.ok ? 'text-success-300' : 'text-danger-300'}`}>{msg.text}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={busy || !dirty} className="btn-primary disabled:opacity-50">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save {holiday.name} message</button>
          {dirty && (
            <button type="button" onClick={clearDraft} disabled={busy} className="text-[14px] text-mist hover:text-ivory">Discard changes</button>
          )}
          {customized && (
            <button type="button" onClick={reset} disabled={busy} className="inline-flex items-center gap-2 text-[14px] text-mist hover:text-ivory">
              <RotateCcw className="h-4 w-4" /> Restore original wording
            </button>
          )}
          {!dirty && (
            <a href={`/?theme=${holiday.id}`} target="_blank" rel="noreferrer" className="text-[14px] text-champagne-200 hover:underline">
              See it on your site
            </a>
          )}
        </div>
        {dirty && <p className="text-[13px] text-mist">Save first to see this wording on your site.</p>}
      </form>
    </div>
  );
}
