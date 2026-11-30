import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Plus, Star, Trash2 } from 'lucide-react';
import { addTestimonial, fetchTestimonials, removeTestimonial, type Testimonial, type TestimonialDraft } from '@/lib/siteContent';

const EMPTY: TestimonialDraft = { customer_name: '', city: 'Lakeland', vehicle: '', quote: '', rating: 5 };

export default function CustomerReviews() {
  const [rows, setRows] = useState<Testimonial[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [draft, setDraft] = useState<TestimonialDraft>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = () =>
    fetchTestimonials().then((r) => {
      setLoadFailed(r === null);
      setRows(r ?? []);
    });

  useEffect(() => {
    load();
  }, []);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    const clean = { ...draft, customer_name: draft.customer_name.trim(), city: draft.city.trim(), vehicle: draft.vehicle.trim(), quote: draft.quote.trim() };
    if (!clean.customer_name) return setMsg({ ok: false, text: 'Add the customer name as they want it shown.' });
    if (clean.quote.length < 10) return setMsg({ ok: false, text: 'The review needs at least 10 characters.' });
    setBusy(true);
    const err = await addTestimonial(clean);
    setBusy(false);
    if (err) return setMsg({ ok: false, text: err });
    setMsg({ ok: true, text: `Review from ${clean.customer_name} is now on your home page.` });
    setDraft({ ...EMPTY, city: clean.city });
    load();
  };

  const remove = async (id: string) => {
    setBusy(true);
    const err = await removeTestimonial(id);
    setBusy(false);
    if (err) return setMsg({ ok: false, text: err });
    setRows((r) => (r ?? []).filter((x) => x.id !== id));
    setMsg({ ok: true, text: 'Review removed from your home page.' });
  };

  return (
    <div className="rounded-2xl border border-champagne-300/15 bg-ink/40 p-5">
      <p className="eyebrow">Customer reviews</p>
      <p className="mt-2 text-[14px] text-mist">
        Reviews you add here rotate in the reviews slider on the home page. Only add real reviews, word for word, with the customer's permission to share their name. Do not reword a review or leave out parts in a way that changes its meaning, and do not hold back a review because it is critical. Remove one only at the customer's request, or to protect privacy or remove offensive language. Private feedback stays in its own tab and is never published here. The slider stays hidden until you add a review.
      </p>

      <form onSubmit={add} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="tr-name" className="field-label">Customer name</label>
          <input id="tr-name" maxLength={60} className="field" placeholder="Maria G." value={draft.customer_name} onChange={(e) => setDraft({ ...draft, customer_name: e.target.value })} />
        </div>
        <div>
          <label htmlFor="tr-city" className="field-label">City (optional)</label>
          <input id="tr-city" maxLength={40} className="field" placeholder="Lakeland" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="tr-vehicle" className="field-label">Vehicle (optional)</label>
          <input id="tr-vehicle" maxLength={60} className="field" placeholder="2022 Ford F-150" value={draft.vehicle} onChange={(e) => setDraft({ ...draft, vehicle: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="tr-quote" className="field-label">Their review</label>
          <textarea id="tr-quote" rows={4} maxLength={600} className="field py-3" value={draft.quote} onChange={(e) => setDraft({ ...draft, quote: e.target.value })} />
          <p className="mt-1 text-right text-[12px] text-mist/70">{draft.quote.length}/600</p>
        </div>
        <div className="sm:col-span-2">
          <p className="field-label">Star rating</p>
          <div role="radiogroup" aria-label="Star rating" className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={draft.rating === n}
                aria-label={`${n} star${n > 1 ? 's' : ''}`}
                onClick={() => setDraft({ ...draft, rating: n })}
                className="grid h-11 w-11 place-items-center rounded-full transition hover:bg-champagne-300/10"
              >
                <Star className={`h-6 w-6 transition ${n <= draft.rating ? 'fill-champagne-300 text-champagne-300' : 'text-champagne-300/30'}`} />
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add review
          </button>
          {msg && <p role="status" className={`text-[14px] ${msg.ok ? 'text-success-300' : 'text-danger-300'}`}>{msg.text}</p>}
          <a href="/" target="_blank" rel="noreferrer" className="ml-auto text-[14px] text-champagne-200 hover:underline">See reviews on your home page</a>
        </div>
      </form>

      <div className="mt-6 border-t border-champagne-300/10 pt-5">
        {loadFailed ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 text-[14px] text-danger-300">
            Could not load your reviews.
            <button type="button" onClick={load} className="text-champagne-200 hover:underline">Try again</button>
          </div>
        ) : rows === null ? (
          <p className="flex items-center gap-2 text-[14px] text-mist"><Loader2 className="h-4 w-4 animate-spin" /> Loading reviews…</p>
        ) : rows.length === 0 ? (
          <p className="text-[14px] text-mist">No reviews yet. Add your first one above.</p>
        ) : (
          <ul className="space-y-2">
            {rows.map((r) => (
              <li key={r.id} className="flex items-start justify-between gap-3 rounded-xl border border-champagne-300/10 bg-onyx/60 px-4 py-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-label text-[15px] text-ivory">
                    {r.customer_name}
                    <span className="flex items-center gap-0.5 text-[13px] text-champagne-300"><Star className="h-3.5 w-3.5 fill-champagne-300" /> {r.rating}</span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-[13px] text-mist">{r.quote}</p>
                </div>
                <button type="button" onClick={() => remove(r.id)} disabled={busy} aria-label={`Remove review from ${r.customer_name}`} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-champagne-300/20 text-mist transition hover:border-danger-300/60 hover:text-danger-300">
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
