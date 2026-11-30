import { useEffect, useState } from 'react';
import { Loader2, Lock, Star, Trash2 } from 'lucide-react';
import { fetchFeedback, markFeedbackRead, removeFeedback, type Feedback } from '@/lib/feedback';

const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function PrivateFeedback() {
  const [rows, setRows] = useState<Feedback[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = () =>
    fetchFeedback().then((r) => {
      setLoadFailed(r === null);
      setRows(r ?? []);
    });

  useEffect(() => {
    load();
  }, []);

  const toggleRead = async (f: Feedback) => {
    setBusy(f.id);
    const read = !f.read_at;
    const err = await markFeedbackRead(f.id, read);
    setBusy(null);
    if (err) return setMsg({ ok: false, text: err });
    setRows((r) => (r ?? []).map((x) => (x.id === f.id ? { ...x, read_at: read ? new Date().toISOString() : null } : x)));
  };

  const remove = async (f: Feedback) => {
    if (!window.confirm('Delete this feedback? This cannot be undone.')) return;
    setBusy(f.id);
    const err = await removeFeedback(f.id);
    setBusy(null);
    if (err) return setMsg({ ok: false, text: err });
    setRows((r) => (r ?? []).filter((x) => x.id !== f.id));
    setMsg({ ok: true, text: 'Feedback deleted.' });
  };

  const unread = rows?.filter((r) => !r.read_at).length ?? 0;

  return (
    <div className="rounded-2xl border border-champagne-300/15 bg-ink/40 p-5">
      <p className="eyebrow flex items-center gap-2"><Lock className="h-3.5 w-3.5" /> Private feedback</p>
      <p className="mt-2 text-[14px] text-mist">
        Messages customers send through "Your Experience Matters" on the home page. Only owners can see them, and they never appear on the website. Every message is kept, whatever the rating.
      </p>
      {msg && <p role="status" className={`mt-3 text-[14px] ${msg.ok ? 'text-success-300' : 'text-danger-300'}`}>{msg.text}</p>}

      <div className="mt-5 border-t border-champagne-300/10 pt-5">
        {loadFailed ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 text-[14px] text-danger-300">
            Could not load feedback.
            <button type="button" onClick={load} className="text-champagne-200 hover:underline">Try again</button>
          </div>
        ) : rows === null ? (
          <p className="flex items-center gap-2 text-[14px] text-mist"><Loader2 className="h-4 w-4 animate-spin" /> Loading feedback…</p>
        ) : rows.length === 0 ? (
          <p className="text-[14px] text-mist">No private feedback yet.</p>
        ) : (
          <>
            <p className="mb-3 text-[13px] text-mist">{rows.length} total &middot; {unread} unread</p>
            <ul className="space-y-3">
              {rows.map((f) => (
                <li key={f.id} className={`rounded-xl border px-4 py-3 ${f.read_at ? 'border-champagne-300/10 bg-onyx/40' : 'border-champagne-300/30 bg-onyx/80'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 font-label text-[15px] text-ivory">
                      {!f.read_at && <span className="h-2 w-2 rounded-full bg-champagne-300" aria-label="Unread" />}
                      {f.customer_name || 'No name given'}
                      {f.rating !== null && (
                        <span className="flex items-center gap-0.5 text-[13px] text-champagne-300"><Star className="h-3.5 w-3.5 fill-champagne-300" /> {f.rating}</span>
                      )}
                    </p>
                    <p className="text-[12px] text-mist">{dateFmt.format(new Date(f.created_at))}</p>
                  </div>
                  <p className="mt-2 whitespace-pre-line break-words text-[14px] text-ivory/90">{f.message}</p>
                  {f.contact && <p className="mt-2 break-all text-[13px] text-mist">Contact: {f.contact}</p>}
                  <div className="mt-3 flex items-center gap-2">
                    <button type="button" onClick={() => toggleRead(f)} disabled={busy === f.id} className="chip">
                      {f.read_at ? 'Mark unread' : 'Mark read'}
                    </button>
                    <button type="button" onClick={() => remove(f)} disabled={busy === f.id} aria-label="Delete feedback" className="ml-auto flex h-9 w-9 items-center justify-center rounded-full border border-champagne-300/20 text-mist transition hover:border-danger-300/60 hover:text-danger-300">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
