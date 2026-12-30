import { Translate } from '@/lib/language';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Check, Loader2, Lock, MessageSquareText, Star, X } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { submitFeedback, usePublicReviewUrl, type FeedbackDraft } from '@/lib/feedback';

const EMPTY: FeedbackDraft = { customer_name: '', contact: '', rating: null, message: '' };

function FeedbackDialog({ reviewUrl, onClose }: { reviewUrl: string; onClose: () => void }) {
  const [draft, setDraft] = useState<FeedbackDraft>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const first = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const clean = { ...draft, customer_name: draft.customer_name.trim(), contact: draft.contact.trim(), message: draft.message.trim() };
    if (clean.message.length < 2) return setError('Please write a few words about your experience.');
    setBusy(true);
    setError('');
    const err = await submitFeedback(clean);
    setBusy(false);
    if (err) return setError(err);
    setSent(true);
  };

  return (
    <Translate><div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="fb-title">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/75 backdrop-blur-sm" />
      <div className="anim-fade-up relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-champagne-300/20 bg-onyx p-6 sm:rounded-3xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Private feedback</p>
            <h2 id="fb-title" className="mt-2 text-[26px] font-medium leading-tight text-ivory">Tell us directly</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-champagne-300/30 text-ivory transition hover:border-champagne-300/60">
            <X className="h-5 w-5" />
          </button>
        </div>

        {sent ? (
          <div className="mt-6" role="status">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-success-300/40 bg-success-500/10">
              <Check className="h-6 w-6 text-success-300" />
            </span>
            <p className="mt-5 text-[17px] text-ivory">Thank you. Both of us will read your message.</p>
            <p className="mt-2 text-[15px] text-mist">Your feedback stays private and is never posted on our website.</p>
            {reviewUrl && (
              <p className="mt-4 text-[15px] text-mist">
                You are also welcome to share a public review on{' '}
                <a href={reviewUrl} target="_blank" rel="noopener noreferrer" className="text-champagne-200 underline-offset-4 hover:underline">Google</a>, whatever your experience.
              </p>
            )}
            <button type="button" onClick={onClose} className="btn-ghost mt-6">Close</button>
          </div>
        ) : (
          <form onSubmit={send} className="mt-6 grid gap-4" noValidate>
            <p className="flex items-start gap-2 text-[14px] text-mist">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-champagne-300" />
              Sent only to the two of us. Praise, suggestions and criticism are all welcome.
            </p>
            <div>
              <p className="field-label">Overall rating <span className="normal-case tracking-normal text-mist">(optional)</span></p>
              <div role="radiogroup" aria-label="Overall rating" className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={draft.rating === n}
                    aria-label={`${n} star${n > 1 ? 's' : ''}`}
                    onClick={() => setDraft({ ...draft, rating: draft.rating === n ? null : n })}
                    className="grid h-11 w-11 place-items-center rounded-full transition hover:bg-champagne-300/10"
                  >
                    <Star className={`h-6 w-6 transition ${draft.rating !== null && n <= draft.rating ? 'fill-champagne-300 text-champagne-300' : 'text-champagne-300/30'}`} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="fb-msg" className="field-label">Your experience</label>
              <textarea ref={first} id="fb-msg" rows={5} maxLength={1500} className="field py-3" value={draft.message} onChange={(e) => setDraft({ ...draft, message: e.target.value })} />
              <p className="mt-1 text-right text-[12px] text-mist/70">{draft.message.length}/1500</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fb-name" className="field-label">Name <span className="normal-case tracking-normal text-mist">(optional)</span></label>
                <input id="fb-name" maxLength={120} className="field" value={draft.customer_name} onChange={(e) => setDraft({ ...draft, customer_name: e.target.value })} />
              </div>
              <div>
                <label htmlFor="fb-contact" className="field-label">Phone or email <span className="normal-case tracking-normal text-mist">(optional)</span></label>
                <input id="fb-contact" maxLength={200} className="field" value={draft.contact} onChange={(e) => setDraft({ ...draft, contact: e.target.value })} />
              </div>
            </div>
            {error && <p role="alert" className="text-[14px] text-danger-300">{error}</p>}
            <button type="submit" disabled={busy} className="btn-primary justify-center">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquareText className="h-4 w-4" />} Send feedback
            </button>
          </form>
        )}
      </div>
    </div></Translate>
  );
}

export default function ExperienceInvite() {
  const reviewUrl = usePublicReviewUrl();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Reveal className="surface surface-solid relative mt-6 overflow-hidden p-8 sm:p-12">
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
        <div aria-hidden className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-champagne-300/60 to-transparent" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="eyebrow">Honest feedback</p>
            <h3 className="mt-3 text-[30px] font-medium leading-tight text-ivory sm:text-[36px]">Your Experience Matters</h3>
            <p className="mt-4 max-w-2xl text-[17px] text-mist">
              At TWOFOLD Precision Auto Detailing, every detail matters&mdash;including your experience. We welcome your honest feedback as we continue delivering exceptional automotive care.
            </p>
            <p className="mt-4 text-[14px] text-mist/80">Reviews are always voluntary. We never offer discounts, credits or rewards in exchange for them.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            {reviewUrl ? (
              <a href={reviewUrl} target="_blank" rel="noopener noreferrer" className="btn-primary justify-center">
                Share Your Experience <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : (
              <button type="button" onClick={() => setOpen(true)} className="btn-primary justify-center">
                Share Your Experience <ArrowUpRight className="h-4 w-4" />
              </button>
            )}
            {reviewUrl && (
              <button type="button" onClick={() => setOpen(true)} className="btn-ghost justify-center">
                <Lock className="h-4 w-4" /> Send private feedback
              </button>
            )}
          </div>
        </div>
      </Reveal>
      {open && createPortal(<FeedbackDialog reviewUrl={reviewUrl} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}
