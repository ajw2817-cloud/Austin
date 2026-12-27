import { useEffect, useState } from 'react';
import { CalendarClock, Mail, MessageSquare, Phone, Star, X } from 'lucide-react';
import { getAddon, getSize, packageName } from '@/data/catalog';
import { NEXT_STATUS, STATUS_META, updateBooking, type BookingRequest, type BookingUpdate } from '@/lib/owner';
import { confirmMessage, formatSchedule, quoteMessage, reminderMessage, reviewMessage, smsLink, telLink } from '@/lib/ownerMessages';
import { money } from '@/lib/pricing';
import { TIME_WINDOWS } from '@/lib/booking';

interface Props {
  booking: BookingRequest;
  reviewUrl: string;
  onClose: () => void;
  onSaved: (b: BookingRequest) => void;
  onOpenSettings: () => void;
}

const toLocalInput = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function RequestDrawer({ booking: b, reviewUrl, onClose, onSaved, onOpenSettings }: Props) {
  const [quote, setQuote] = useState(String(b.quoted_total ?? b.estimate_total));
  const [when, setWhen] = useState(toLocalInput(b.scheduled_at));
  const [notes, setNotes] = useState(b.owner_notes ?? '');
  const [busy, setBusy] = useState(false);
  const [followUpAllowed, setFollowUpAllowed] = useState(false);
  const [reviewOpened, setReviewOpened] = useState(false);

  useEffect(() => { setReviewOpened(false); setFollowUpAllowed(false); }, [b.id]);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const save = async (extra: BookingUpdate = {}, okText = 'Saved.') => {
    const price = Number(quote);
    if (!Number.isFinite(price) || price < 0 || price > 20000) {
      setMessage({ ok: false, text: 'Enter a valid price.' });
      return false;
    }
    setBusy(true);
    const result = await updateBooking(b.id, {
      quoted_total: Math.round(price * 100) / 100,
      scheduled_at: when ? new Date(when).toISOString() : null,
      owner_notes: notes.slice(0, 3000),
      ...extra,
    });
    setBusy(false);
    if ('error' in result) {
      setMessage({ ok: false, text: result.error });
      return false;
    }
    onSaved(result.data);
    setMessage({ ok: true, text: okText });
    return true;
  };

  const next = NEXT_STATUS[b.status];
  const advance = () => {
    if (!next) return;
    if (next.to === 'scheduled' && !when) {
      setMessage({ ok: false, text: 'Set the appointment time first.' });
      return;
    }
    save({ status: next.to }, `Moved to ${STATUS_META[next.to].label}.`);
  };

  const sendReview = () => {
    if (!reviewUrl) return onOpenSettings();
    if (!followUpAllowed || b.review_requested_at) return;
    setReviewOpened(true);
    window.location.href = smsLink(b, reviewMessage(b, reviewUrl));
  };

  const windowLabel = TIME_WINDOWS.find((w) => w.id === b.preferred_window);
  const details: [string, string][] = [
    ['Detail', packageName(b.package_id)],
    ['Vehicle', `${b.vehicle_year} ${b.vehicle_make} ${b.vehicle_model} (${getSize(b.vehicle_size).label})`],
    ['Special materials', b.special_materials ? 'Yes' : 'No'],
    ['Condition', b.condition],
    ['Add-ons', b.addon_ids.length ? b.addon_ids.map((id) => getAddon(id)?.name ?? id).join(', ') : 'None'],
    ['Preferred', `${new Date(`${b.preferred_date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}, ${windowLabel ? `${windowLabel.label} (${windowLabel.time})` : b.preferred_window}`],
    ['Address', `${b.address_line}, ${b.city} ${b.zip}`],
    ['Access notes', b.access_notes || 'None'],
    ['Customer notes', b.concerns || 'None'],
    ['Contact by', b.contact_preference],
    ['Referred by', b.referred_by ? `${b.referred_by} ($20 off this detail, $20 credit to them)` : 'No one'],
    ['Website estimate', `${money(b.estimate_total)}${b.estimate_discount ? ` (after ${money(b.estimate_discount)} off)` : ''}`],
  ];

  const texts = [
    { label: 'Send quote', body: quoteMessage(b) },
    ...(b.scheduled_at ? [{ label: 'Send confirmation', body: confirmMessage(b) }, { label: 'Send reminder', body: reminderMessage(b) }] : []),
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`Request ${b.reference}`}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/70 backdrop-blur-sm" />
      <div className="anim-fade-up relative h-full w-full max-w-xl overflow-y-auto border-l border-champagne-300/20 bg-onyx p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className={`inline-block rounded-full border px-3 py-0.5 font-label text-[13px] ${STATUS_META[b.status].tone}`}>{STATUS_META[b.status].label}</span>
            <h2 className="mt-3 text-[30px] font-medium text-ivory">{b.customer_name}</h2>
            <p className="text-[14px] text-mist">{b.reference} &middot; received {new Date(b.created_at).toLocaleDateString()}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-champagne-300/30 text-ivory">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          <a href={telLink(b)} className="btn-ghost justify-center !px-3"><Phone className="h-4 w-4" /> Call</a>
          <a href={smsLink(b, '')} className="btn-ghost justify-center !px-3"><MessageSquare className="h-4 w-4" /> Text</a>
          <a href={`mailto:${b.email}`} className="btn-ghost justify-center !px-3"><Mail className="h-4 w-4" /> Email</a>
        </div>
        <p className="mt-3 text-[14px] text-mist">{b.phone} &middot; {b.email}</p>

        <dl className="mt-6 divide-y divide-champagne-300/10 rounded-2xl border border-champagne-300/15 bg-ink/40">
          {details.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[130px_1fr] gap-3 px-4 py-3 text-[15px]">
              <dt className="text-mist">{k}</dt>
              <dd className="break-words text-ivory first-letter:uppercase">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 rounded-2xl border border-champagne-300/15 bg-ink/40 p-5">
          <p className="eyebrow">Manage</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="rq" className="field-label">Confirmed price (before tax)</label>
              <input id="rq" type="number" min={0} step="1" inputMode="decimal" className="field" value={quote} onChange={(e) => setQuote(e.target.value)} />
            </div>
            <div>
              <label htmlFor="rw" className="field-label">Appointment start</label>
              <input id="rw" type="datetime-local" className="field" value={when} onChange={(e) => setWhen(e.target.value)} />
            </div>
          </div>
          <label htmlFor="rn" className="field-label mt-4">Private notes</label>
          <textarea id="rn" rows={3} maxLength={3000} className="field" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Only owners can see this" />
          {message && <p role="status" className={`mt-3 text-[14px] ${message.ok ? 'text-success-300' : 'text-danger-300'}`}>{message.text}</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" disabled={busy} onClick={() => save()} className="btn-ghost">Save</button>
            {next && (
              <button type="button" disabled={busy} onClick={advance} className="btn-primary">
                {next.to === 'scheduled' && <CalendarClock className="h-4 w-4" />} {next.label}
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-champagne-300/15 bg-ink/40 p-5">
          <p className="eyebrow">Ready-made texts</p>
          <p className="mt-2 text-[14px] text-mist">Opens your messages app with the text filled in. Check it, then press send.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {texts.map((t) => (
              <a key={t.label} href={smsLink(b, t.body)} className="chip">{t.label}</a>
            ))}
            {b.status === 'completed' && (
              <button type="button" disabled={!!b.review_requested_at || (!!reviewUrl && !followUpAllowed)} onClick={sendReview} className="chip disabled:opacity-50">
                <Star className="h-4 w-4" /> {b.review_requested_at ? 'Follow-up already recorded' : reviewUrl ? 'Open follow-up text' : 'Add review link first'}
              </button>
            )}
          </div>
          {b.status === 'completed' && (
            <div className="mt-5 border-t border-champagne-300/15 pt-5">
              <p className="font-label text-ivory">Post-service follow-up</p>
              <p className="mt-2 text-[14px] text-mist">Prepared automatically for completed records, not sent automatically. Confirm the service handoff and permission to contact before sending. Invite honest feedback from every customer, regardless of rating.</p>
              {reviewUrl && <p className="mt-4 break-words rounded-xl bg-ink/40 p-4 text-[14px] leading-relaxed text-ivory">{reviewMessage(b, reviewUrl)}</p>}
              {!b.review_requested_at && <label className="mt-4 flex items-start gap-3 text-[14px] text-ivory"><input type="checkbox" checked={followUpAllowed} onChange={(e) => setFollowUpAllowed(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#DDBB6E]" />I have confirmed the completed handoff, permission to send this follow-up, and that it has not already been sent.</label>}
              {reviewOpened && !b.review_requested_at && <button type="button" disabled={busy || !followUpAllowed} className="btn-ghost mt-4" onClick={async () => {
                setBusy(true);
                const result = await updateBooking(b.id, { review_requested_at: new Date().toISOString() });
                setBusy(false);
                if ('error' in result) { setMessage({ ok: false, text: result.error }); return; }
                onSaved(result.data);
                setReviewOpened(false);
                setMessage({ ok: true, text: 'Your manual send confirmation was recorded. Delivery is not verified.' });
              }}>I sent this message — record it</button>}
              {b.review_requested_at && <p className="mt-3 text-[13px] text-mist">Follow-up recorded {formatSchedule(b.review_requested_at)}. Delivery is not verified; older entries may only reflect opening a text. Check your message history before contacting again.</p>}
            </div>
          )}
        </div>

        {b.status !== 'cancelled' && b.status !== 'completed' && (
          <button type="button" disabled={busy} onClick={() => window.confirm('Cancel this request?') && save({ status: 'cancelled' }, 'Request cancelled.')} className="mt-8 text-[14px] text-danger-300 hover:underline">
            Cancel this request
          </button>
        )}
      </div>
    </div>
  );
}
