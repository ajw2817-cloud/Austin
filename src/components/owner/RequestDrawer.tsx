import { useEffect, useRef, useState } from 'react';
import { CalendarClock, Mail, MessageSquare, Phone, Star, X } from 'lucide-react';
import { getAddon, getSize, packageName } from '@/data/catalog';
import { NEXT_STATUS, STATUS_META, fetchBooking, updateBooking, type BookingRequest, type BookingUpdate } from '@/lib/owner';
import { confirmMessage, formatSchedule, quoteMessage, reminderMessage, reviewMessage, smsLink, telLink } from '@/lib/ownerMessages';
import { money } from '@/lib/pricing';
import { TIME_WINDOWS } from '@/lib/booking';
import EditConflict from '@/components/owner/EditConflict';
import { toLocalInput, resolveScheduleInput, validSchedule } from '@/lib/ownerTime';

interface Props {
  booking: BookingRequest;
  reviewUrl: string;
  onClose: () => void;
  onSaved: (b: BookingRequest) => void;
  onOpenSettings: () => void;
}

export default function RequestDrawer({ booking, reviewUrl, onClose, onSaved, onOpenSettings }: Props) {
  const [b, setRecord] = useState(booking);
  const baseline = useRef(booking);
  const inFlight = useRef(false);
  const alive = useRef(true);
  const [blocked, setBlocked] = useState(false);
  const [showRecorded, setShowRecorded] = useState(false);
  const [proposedAction, setProposedAction] = useState<BookingUpdate | null>(null);
  const refreshGeneration = useRef(0);
  const uncertain = useRef(false);
  const [quote, setQuote] = useState(String(b.quoted_total ?? b.estimate_total));
  const [when, setWhen] = useState(toLocalInput(b.scheduled_at));
  const [timeError, setTimeError] = useState('');
  const [notes, setNotes] = useState(b.owner_notes ?? '');
  const [busy, setBusy] = useState(false);
  const [followUpAllowed, setFollowUpAllowed] = useState(false);
  const [reviewOpened, setReviewOpened] = useState(false);

  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => {
    if (JSON.stringify(booking) !== JSON.stringify(baseline.current)) {
      refreshGeneration.current += 1;
      setRecord(booking);
      setBlocked(true);
      setShowRecorded(true);
      setMessage({ ok: false, text: 'This visit refreshed while you were editing. Reload and review; your proposed changes are preserved.' });
    }
  }, [booking]);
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
    const patch: BookingUpdate = { ...extra };
    if (!extra.review_requested_at) {
      if (quote !== String(baseline.current.quoted_total ?? baseline.current.estimate_total)) patch.quoted_total = Math.round(price * 100) / 100;
      const schedule = resolveScheduleInput(when, baseline.current.scheduled_at, extra.status === 'scheduled');
      if ('error' in schedule) {
        setTimeError(schedule.error);
        setMessage({ ok: false, text: schedule.error });
        return false;
      }
      setTimeError('');
      if (when !== toLocalInput(baseline.current.scheduled_at)) patch.scheduled_at = schedule.value;
      if (notes !== (baseline.current.owner_notes ?? '')) patch.owner_notes = notes.slice(0, 3000);
    }
    if (inFlight.current || blocked) return false;
    if (!Object.keys(patch).length) { setMessage({ ok: true, text: 'No changes to save.' }); return true; }
    if (Object.keys(extra).length) setProposedAction(extra);
    inFlight.current = true;
    setBusy(true);
    const generation = refreshGeneration.current;
    const result = await updateBooking(baseline.current, patch);
    if (!alive.current) return false;
    inFlight.current = false;
    setBusy(false);
    if (generation !== refreshGeneration.current) {
      if ('error' in result && result.uncertain) uncertain.current = true;
      setBlocked(true); setShowRecorded(true);
      setMessage({ ok: false, text: 'The visit refreshed during this save. Reload and review the recorded result; your proposals are preserved.' });
      return false;
    }
    if ('error' in result) {
      setShowRecorded(true);
      uncertain.current = result.uncertain;
      setBlocked(true);
      setMessage({ ok: false, text: result.error });
      return false;
    }
    baseline.current = result.data;
    setProposedAction(null);
    setRecord(result.data);
    onSaved(result.data);
    setMessage({ ok: true, text: okText });
    return true;
  };

  const next = NEXT_STATUS[b.status];
  const advance = () => {
    if (!next) return;
    save({ status: next.to }, `Moved to ${STATUS_META[next.to].label}.`);
  };

  const sendReview = () => {
    if (!reviewUrl) return onOpenSettings();
    if (inFlight.current || blocked || !followUpAllowed || b.review_requested_at) return;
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
    ...(validSchedule(b.scheduled_at) ? [{ label: 'Send confirmation', body: confirmMessage(b) }, { label: 'Send reminder', body: reminderMessage(b) }] : []),
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`Request ${b.reference}`}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/70 backdrop-blur-sm" />
      <div className="owner-request anim-fade-up relative h-full w-full min-w-0 max-w-xl overflow-y-auto border-l border-champagne-300/20 bg-onyx p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 break-words">
            <span className={`inline-block rounded-full border px-3 py-0.5 font-label text-[13px] ${STATUS_META[b.status].tone}`}>{STATUS_META[b.status].label}</span>
            <h2 className="mt-3 text-[30px] font-medium text-ivory">{b.customer_name}</h2>
            <p className="text-[14px] text-mist">{b.reference} &middot; received {new Date(b.created_at).toLocaleDateString()}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-champagne-300/30 text-ivory">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="owner-care-note mt-5 break-words text-ivory"><p className="font-label">{b.vehicle_year} {b.vehicle_make} {b.vehicle_model}</p>{b.concerns && <p className="mt-2 text-sm leading-relaxed">{b.concerns}</p>}</div>
        {showRecorded && <EditConflict record={b} quote={quote} when={when} notes={notes} action={proposedAction} blocked={blocked} uncertain={uncertain.current} />}

        <div className="mt-6 grid grid-cols-3 gap-2">
          <a href={telLink(b)} className="btn-ghost justify-center !px-3"><Phone className="h-4 w-4" /> Call</a>
          <a href={smsLink(b, '')} className="btn-ghost justify-center !px-3"><MessageSquare className="h-4 w-4" /> Text</a>
          <a href={`mailto:${b.email}`} className="btn-ghost justify-center !px-3"><Mail className="h-4 w-4" /> Email</a>
        </div>
        <p className="mt-3 break-words text-[14px] text-mist">{b.phone} &middot; {b.email}</p>

        <dl className="owner-ivory mt-6 divide-y divide-[#B99A70]/40 rounded-2xl">
          {details.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[minmax(0,96px)_minmax(0,1fr)] sm:grid-cols-[130px_minmax(0,1fr)] gap-3 px-4 py-3 text-[15px]">
              <dt className="text-mist">{k}</dt>
              <dd className="break-words text-ivory first-letter:uppercase">{v}</dd>
            </div>
          ))}
        </dl>

        <section aria-label="Shared final inspection" className="owner-ivory mt-6 rounded-2xl p-5">
          <p className="eyebrow">Shared final inspection</p>
          <p className="mt-3 text-[14px] leading-relaxed text-ivory">The TWOFOLD standard requires a shared checklist for this exact visit and vehicle, plus separate Austin and Jayden inspections under their own signed-in accounts. Separate inspections are unavailable here; no saved checks are shown.</p>
          <p className="mt-3 text-[14px] leading-relaxed text-mist">Verified sign-off is unavailable: shared checklist storage, individual confirmation records and a server completion guard are not connected. No confirmation count can be verified. New completion is blocked here; this does not enforce completion outside this app.</p>
          {b.status === 'completed' && <p className="mt-3 text-[14px] leading-relaxed text-warning-300">This existing completed status is administrative only, not proof of TWOFOLD sign-off. Manual follow-up records remain separate.</p>}
        </section>

        <div className="owner-ivory mt-6 rounded-2xl p-5">
          <p className="eyebrow">Manage</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="rq" className="field-label">Confirmed price (before tax)</label>
              <input id="rq" type="number" min={0} step="1" inputMode="decimal" disabled={busy} className="field" value={quote} onChange={(e) => setQuote(e.target.value)} />
            </div>
            <div>
              <label htmlFor="rw" className="field-label">Appointment start · Lakeland (ET)</label>
              <input id="rw" type="datetime-local" disabled={busy} className="field" value={when} aria-invalid={!!timeError} aria-describedby="rw-help" onChange={(e) => { setWhen(e.target.value); setTimeError(''); }} />
              <p id="rw-help" role={timeError ? 'alert' : undefined} className={`mt-2 text-[13px] ${timeError ? 'text-danger-300' : 'text-mist'}`}>{timeError || (b.scheduled_at && !validSchedule(b.scheduled_at) ? 'The recorded time is invalid. Enter a valid Lakeland (ET) appointment time before confirming.' : 'All appointment times use Lakeland time (ET), regardless of your device location.')}</p>
            </div>
          </div>
          <label htmlFor="rn" className="field-label mt-4">Private notes</label>
          <textarea id="rn" rows={3} maxLength={3000} disabled={busy} className="field" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Only owners can see this" />
          {message && <p role="status" className={`mt-3 text-[14px] ${message.ok ? 'text-success-300' : 'text-danger-300'}`}>{message.text}</p>}
          {blocked && <button type="button" disabled={busy} className="btn-ghost mt-4" onClick={async () => {
            if (inFlight.current) return;
            inFlight.current = true; setBusy(true);
            const result = await fetchBooking(b.id);
            if (!alive.current) return;
            inFlight.current = false; setBusy(false);
            if ('error' in result) { setMessage({ ok: false, text: result.error }); return; }
            const prior = baseline.current;
            if (quote === String(prior.quoted_total ?? prior.estimate_total)) setQuote(String(result.data.quoted_total ?? result.data.estimate_total));
            if (when === toLocalInput(prior.scheduled_at)) setWhen(toLocalInput(result.data.scheduled_at));
            if (notes === (prior.owner_notes ?? '')) setNotes(result.data.owner_notes ?? '');
            baseline.current = result.data; setRecord(result.data); onSaved(result.data);
            setReviewOpened(false); setFollowUpAllowed(false);
            setBlocked(uncertain.current);
            setMessage({ ok: false, text: uncertain.current ? 'Recorded visit reloaded. The earlier save outcome remains uncertain; saving is blocked in this drawer. Check the recorded changes before closing.' : 'Latest visit loaded. Your edited fields remain proposed below. Compare with the recorded values before deliberately saving again.' });
          }}>Reload recorded visit — keep my proposals</button>}
          {proposedAction && <div className="mt-4 text-[14px] text-ivory">
            <p>Unsaved proposed action: {proposedAction.status ? STATUS_META[proposedAction.status].label : 'Manual follow-up record (not recorded yet)'}</p>
            {!blocked && <button type="button" disabled={busy} className="btn-ghost mt-3" onClick={() => save(proposedAction, 'Your reviewed action was saved. Any follow-up delivery remains unverified.')}>Apply my proposed action after review</button>}
          </div>}
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" disabled={busy || blocked} onClick={() => save()} className="btn-ghost">Save</button>
            {next && (
              <button type="button" disabled={busy || blocked} onClick={advance} className="btn-primary">
                {next.to === 'scheduled' && <CalendarClock className="h-4 w-4" />} {next.label}
              </button>
            )}
          </div>
        </div>

        <div className="owner-ivory mt-6 rounded-2xl p-5">
          <p className="eyebrow">Ready-made texts</p>
          <p className="mt-2 text-[14px] text-mist">Opens your messages app with the text filled in. Check it, then press send.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {texts.map((t) => (
              <a key={t.label} href={smsLink(b, t.body)} className="chip">{t.label}</a>
            ))}
            {b.status === 'completed' && (
              <button type="button" disabled={busy || blocked || !!b.review_requested_at || (!!reviewUrl && !followUpAllowed)} onClick={sendReview} className="chip disabled:opacity-50">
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
              {reviewOpened && !b.review_requested_at && <button type="button" disabled={busy || blocked || !followUpAllowed} className="btn-ghost mt-4" onClick={async () => {
                const saved = await save({ review_requested_at: new Date().toISOString() }, 'Your manual send confirmation was recorded. Delivery is not verified.');
                if (saved && alive.current) setReviewOpened(false);
              }}>I sent this message — record it</button>}
              {b.review_requested_at && <p className="mt-3 text-[13px] text-mist">Follow-up recorded {formatSchedule(b.review_requested_at)}. Delivery is not verified; older entries may only reflect opening a text. Check your message history before contacting again.</p>}
            </div>
          )}
        </div>

        {b.status !== 'cancelled' && b.status !== 'completed' && (
          <button type="button" disabled={busy || blocked} onClick={() => window.confirm('Cancel this request?') && save({ status: 'cancelled' }, 'Request cancelled.')} className="mt-8 text-[14px] text-danger-300 hover:underline">
            Cancel this request
          </button>
        )}
      </div>
    </div>
  );
}
