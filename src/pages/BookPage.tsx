import { Translate } from '@/lib/language';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CornerDownLeft, Loader2, Phone } from 'lucide-react';
import { getService, PHONE_DISPLAY, PHONE_TEL, VEHICLE_SIZES } from '@/data/catalog';
import { PLANS } from '@/data/club';
import { bookingAttemptNotice } from '@/lib/bookingAttempt';
import { usePrices } from '@/lib/prices';
import { clearDraft, EMPTY_DRAFT, hasProgress, needsAssessment, loadDraft, loadStep, resumeStep, saveDraft, saveStep, stepErrors, submitBooking, type BookingDraft } from '@/lib/booking';
import { clearRemoteDraft, readRemoteDraft, fillFromProfile, profileFromDraft, saveProfile, saveRemoteDraft, useCustomer, useProfile, type RemoteDraft } from '@/lib/customer';
import { Link } from '@/lib/router';
import { VehicleStep, DetailStep } from '@/components/book/VehicleDetailSteps';
import { ScheduleStep, ContactStep } from '@/components/book/ScheduleContactSteps';
import { Confirmation, EstimatePanel, MobileEstimate, ReviewStep } from '@/components/book/BookSummary';
import WelcomeBack, { type Greeting } from '@/components/book/WelcomeBack';

const STEPS = ['Vehicle', 'Detail', 'When & where', 'Contact', 'Review'];

function applyParams(draft: BookingDraft, search: string): BookingDraft {
  const next = { ...draft };
  const params = new URLSearchParams(search);
  const pkg = params.get('package');
  const size = params.get('size');
  const plan = params.get('plan');
  if (pkg && getService(pkg)) next.packageId = pkg;
  if (size && VEHICLE_SIZES.some((s) => s.id === size)
    && !draft.vehicleYear.trim() && !draft.vehicleMake.trim() && !draft.vehicleModel.trim()) {
    next.sizeId = size;
    next.vehicleSizeChosen = true;
  }
  if (plan && PLANS.some((p) => p.id === plan)) {
    next.planId = plan;
    if (!next.packageId) next.packageId = 'precision';
  }
  return next;
}

export default function BookPage({ search }: { search: string }) {
  const { user, loading } = useCustomer();
  if (loading) return <section className="grid min-h-[70vh] place-items-center px-5" aria-busy="true"><Loader2 className="h-6 w-6 animate-spin text-champagne-300" aria-label="Loading your booking" /></section>;
  const scope = user?.id ?? 'guest';
  return <ScopedBookPage key={`${scope}:${search}`} search={search} scope={scope} user={user} />;
}

function ScopedBookPage({ search, scope, user }: { search: string; scope: string; user: ReturnType<typeof useCustomer>['user'] }) {
  const params = new URLSearchParams(search);
  const again = params.get('again') === '1';
  const fromLink = !again && Boolean(
    (params.get('package') && getService(params.get('package')!))
    || PLANS.some((p) => p.id === params.get('plan'))
  );
  const isolated = fromLink;
  const [reviewSaved, setReviewSaved] = useState(() => fromLink && hasProgress(loadDraft(scope)));
  const [saveNotice, setSaveNotice] = useState('');

  const sizeChosen = useRef((() => {
    if (VEHICLE_SIZES.some((s) => s.id === params.get('size'))) return true;
    try {
      const stored = sessionStorage.getItem(`twofold-draft:${scope}`);
      const selection = JSON.parse(sessionStorage.getItem('twofold-booking-selection') ?? '{}');
      const local = stored ? JSON.parse(stored) : null;
      return local?.vehicleSizeChosen === true
        || Boolean(local && local.sizeId !== 'sedan' && VEHICLE_SIZES.some((s) => s.id === local.sizeId))
        || Boolean(!local && selection.sizeId !== 'sedan' && VEHICLE_SIZES.some((s) => s.id === selection.sizeId));
    } catch { return false; }
  })());
  const [draft, setDraft] = useState(() => applyParams(fromLink ? EMPTY_DRAFT : loadDraft(scope), search));
  const [step, setStep] = useState(() => (again || fromLink ? 0 : resumeStep(loadDraft(scope), loadStep(scope))));
  const [returnToReview, setReturnToReview] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const prices = usePrices();
  const [submitError, setSubmitError] = useState(bookingAttemptNotice);
  const [done, setDone] = useState<{ reference: string; name: string; assessment: boolean } | null>(null);
  const [greeting, setGreeting] = useState<Greeting | null>(null);
  const [remote, setRemote] = useState<RemoteDraft | null>(null);
  const [syncedUser, setSyncedUser] = useState<string | null>(null);
  const [rememberDetails, setRememberDetails] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const focusChosenStep = useRef(false);
  const draftRef = useRef(draft);
  draftRef.current = draft;

  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const actorRef = useRef<string | null>(user?.id ?? null);
  actorRef.current = user?.id ?? null;
  const { profile, loaded: profileLoaded } = useProfile(user?.id);
  const firstName = (profile?.full_name ?? '').trim().split(/\s+/)[0] ?? '';

  useEffect(() => {
    if (done || isolated || reviewSaved) return;
    saveDraft(draft, scope);
    saveStep(step, scope);
  }, [draft, step, done, scope, isolated, reviewSaved]);

  useEffect(() => {
    if (isolated) return;
    if (!user) {
      setSyncedUser(null);
      setGreeting(hasProgress(draftRef.current) && !again ? { kind: 'local' } : { kind: 'guest' });
      return;
    }
    if (!profileLoaded || syncedUser === user.id) return;
    let active = true;
    readRemoteDraft(user.id).then((result) => {
      if (!active || !alive.current || actorRef.current !== user.id) return;
      if (!result.verified) {
        setSaveNotice('Your account draft could not be checked. Local progress is kept; account saving and clearing are paused. Reload to retry. / No se pudo comprobar el borrador de su cuenta. Su progreso local se conserva; guardar y borrar en la cuenta está pausado. Recargue para reintentar.');
        return;
      }
      setSaveNotice('');
      const r = result.value;
      setSyncedUser(user.id);
      const local = draftRef.current;
      if (!again && r && hasProgress(r.draft) && JSON.stringify(r.draft) !== JSON.stringify(local)) {
        setRemote(r);
        setGreeting({ kind: 'resume', firstName, packageName: getService(r.draft.packageId)?.name ?? '', updatedAt: r.updatedAt });
        return;
      }
      if (profile) setDraft((d) => fillFromProfile(d, profile, sizeChosen.current));
      setGreeting(again ? { kind: 'again', firstName } : profile ? { kind: 'filled', firstName } : hasProgress(local) ? { kind: 'local' } : null);
    });
    return () => {
      active = false;
    };
  }, [user, profileLoaded, profile, syncedUser, again, isolated, firstName]);

  useEffect(() => {
    if (isolated || reviewSaved || !user || done || syncedUser !== user.id || greeting?.kind === 'resume' || !hasProgress(draft)) return;
    const t = window.setTimeout(() => { if (alive.current && actorRef.current === user.id) saveRemoteDraft(user.id, draft, step); }, 1200);
    return () => window.clearTimeout(t);
  }, [user, draft, step, done, syncedUser, greeting, isolated, reviewSaved]);

  const errors = showErrors ? stepErrors(step, draft) : {};
  const update = (patch: Partial<BookingDraft>) => {
    if (['vehicleYear', 'vehicleMake', 'vehicleModel', 'sizeId'].some(key => key in patch)) setRememberDetails(false);
    if (patch.sizeId !== undefined) sizeChosen.current = true;
    setDraft((d) => ({ ...d, ...patch, ...(patch.sizeId !== undefined ? { vehicleSizeChosen: true } : {}) }));
  };

  const goTo = (n: number, fromReview = false) => {
    setStep(n);
    setReturnToReview(fromReview);
    setShowErrors(false);
    topRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };

  const advance = (target: number) => {
    if (Object.keys(stepErrors(step, draft)).length > 0) {
      setShowErrors(true);
      return;
    }
    goTo(target);
  };

  const resume = () => {
    setRememberDetails(false);
    if (!remote) return;
    setDraft(remote.draft);
    goTo(resumeStep(remote.draft, remote.step));
    setGreeting(null);
  };

  const startFresh = () => {
    setRememberDetails(false);
    if (isolated) {
      setDraft(applyParams(EMPTY_DRAFT, search));
      goTo(0);
      setGreeting(null);
      return;
    }
    if (user && syncedUser !== user.id) return;
    clearDraft(scope);
    const fresh = applyParams(EMPTY_DRAFT, search);
    sizeChosen.current = VEHICLE_SIZES.some((s) => s.id === params.get('size'));
    setDraft(profile ? fillFromProfile(fresh, profile, sizeChosen.current) : fresh);
    goTo(0);
    if (user && syncedUser === user.id) clearRemoteDraft(user.id);
    setGreeting(profile ? { kind: 'filled', firstName } : null);
  };

  const submit = async () => {
    if (reviewSaved || submittingRef.current || !alive.current) return;
    const actor = user?.id ?? null;
    for (let s = 0; s < 4; s++) {
      if (Object.keys(stepErrors(s, draft)).length > 0) {
        goTo(s, true);
        setShowErrors(true);
        return;
      }
    }
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');
    let result: Awaited<ReturnType<typeof submitBooking>>;
    try {
      result = await submitBooking(draft, prices, actor, rememberDetails && !isolated);
    } catch {
      console.error('Booking request recovery failed');
      setSubmitError('Your request outcome could not be checked. Please do not resend; call or text us to check whether it arrived.');
      return;
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
    if (!alive.current) return;
    if (actorRef.current !== actor) {
      setSubmitError('The account changed while sending. Please contact us to check the request; it has not been sent again.');
      return;
    }
    if ('error' in result) {
      setSubmitError(result.error);
      return;
    }
    if (JSON.stringify(draftRef.current) !== JSON.stringify(draft)) {
      setSubmitError('The reviewed request was sent before your latest edits. Please contact us about those changes; they have not been submitted.');
      return;
    }
    if (!isolated) clearDraft(scope);
    setDone({ reference: result.reference, name: draft.name, assessment: needsAssessment(draft) });
    window.scrollTo({ top: 0 });
    if (user && !isolated) {
      if (rememberDetails) saveProfile(profileFromDraft(draft), user.id);
      if (syncedUser === user.id) clearRemoteDraft(user.id);
    }
  };

  if (done) {
    return (
      <Translate>
      <section className="px-5 pb-24 pt-36 sm:px-8 sm:pt-44">
        <Confirmation reference={done.reference} name={done.name} assessment={done.assessment} />
        {user && (
          <p className="mx-auto mt-6 max-w-2xl text-center text-[15px] text-mist">
            You can follow this request any time in <Link to="/account" className="text-champagne-200 hover:underline">your account</Link>.
          </p>
        )}
      </section>
      </Translate>
    );
  }

  return (
    <Translate>
    <section className="booking-flow px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      <div ref={topRef} className="mx-auto max-w-site scroll-mt-28">
        {!reviewSaved && <div className="anim-fade-up text-center">
          <p className="eyebrow">Book your detail</p>
          <h1 className="mt-3 text-[32px] font-medium text-ivory sm:text-[44px]">Request an appointment</h1>
          <p className="mx-auto mt-4 max-w-xl text-mist">
            A few quick steps. {isolated ? 'This separate request stays in memory only. Reloading starts it again; your saved draft is unchanged. / Esta solicitud queda solo en memoria. Al recargar comienza de nuevo; su borrador guardado no cambia.' : user ? 'Account saving is attempted after your saved draft is checked.' : 'Device saving is attempted as you continue.'}
          </p>
        </div>}

        {reviewSaved && (
          <div role="region" aria-label="Review saved request / Revisar solicitud guardada" className="mx-auto max-w-2xl rounded-2xl border border-champagne-300/25 bg-ink p-4 sm:p-5">
            <h1 className="text-xl font-medium leading-tight text-ivory">Choose your request / Elija su solicitud</h1>
            <p className="mt-2 text-sm leading-relaxed text-ivory">Saved draft unchanged. Separate progress is lost on reload. / El borrador guardado no cambia. El progreso separado se pierde al recargar.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn-ghost min-h-[44px] w-full whitespace-normal px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-200 sm:w-auto" onClick={() => {
                const saved = loadDraft(scope);
                setRememberDetails(false);
                setDraft(saved);
                setStep(resumeStep(saved, loadStep(scope)));
                focusChosenStep.current = true;
                setReviewSaved(false);
                setSaveNotice('Saved draft shown without changes. Reload returns to the separate link. / Borrador guardado mostrado sin cambios. Al recargar vuelve al enlace separado.');
              }}>Review saved / Revisar guardado</button>
              <button type="button" className="btn-primary min-h-[44px] w-full whitespace-normal px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-200 sm:w-auto" onClick={() => {
                setRememberDetails(false);
                setDraft(applyParams(EMPTY_DRAFT, search));
                setStep(0);
                focusChosenStep.current = true;
                setReviewSaved(false);
              }}>Start separate / Empezar separado</button>
            </div>
            <h2 className="mt-6 text-base font-medium text-ivory">New request estimate / Estimación de la nueva solicitud<span className="block">{getService(draft.packageId)?.name}</span></h2>
            <EstimatePanel draft={draft} />
          </div>
        )}
        {!reviewSaved && <>
        {saveNotice && <p role="status" className="mx-auto mt-4 max-w-2xl text-mist">{saveNotice}</p>}
        {!VEHICLE_SIZES.some((s) => s.id === draft.sizeId) && (
          <p role="alert" className="mx-auto mt-4 max-w-2xl text-center text-[15px] text-mist">Confirm your vehicle size below before continuing.</p>
        )}
        {profile && !draft.vehicleMake.trim() && !draft.vehicleModel.trim() && (
          <p role="status" className="mx-auto mt-4 max-w-2xl text-center text-[15px] text-mist">
            Your saved vehicle has not been applied. Complete the vehicle details below and confirm its size before continuing.
          </p>
        )}
        {greeting && <WelcomeBack greeting={greeting} onResume={resume} onFresh={startFresh} onDismiss={() => setGreeting(null)} />}

        <ol className="mx-auto mt-6 flex max-w-3xl items-center gap-2" aria-label="Booking steps">
          {STEPS.map((label, i) => (
            <li key={label} className="flex flex-1 flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => i < step && goTo(i)}
                disabled={i > step}
                aria-current={i === step ? 'step' : undefined}
                className="flex min-h-[44px] w-full items-center rounded-lg px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-200"
                aria-label={`Step ${i + 1}: ${label}`}
              ><span className={`h-1.5 w-full rounded-full transition-colors duration-150 motion-reduce:transition-none ${i < step ? 'bg-champagne-300' : i === step ? 'bg-champagne-200' : 'bg-champagne-300/20'}`} /></button>
              <span className={`hidden font-label text-[13px] sm:block ${i === step ? 'text-ivory' : 'text-mist/70'}`}>{label}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-center font-label text-[14px] text-mist sm:hidden">{`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`}</p>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <MobileEstimate draft={draft} />
            <div className="rounded-3xl border border-champagne-300/25 bg-[#081b14]/90 p-5 shadow-[0_20px_60px_-40px_rgba(0,0,0,0.8)] backdrop-blur-sm sm:p-8">
              <div key={step} className="finder-step" tabIndex={-1} role="group" aria-label={`Step ${step + 1}: ${STEPS[step]}`} ref={(node) => {
                if (node && focusChosenStep.current) {
                  focusChosenStep.current = false;
                  node.focus({ preventScroll: true });
                }
              }}>
                {step === 0 && <VehicleStep draft={draft} update={update} errors={errors} />}
                {step === 1 && <DetailStep draft={draft} update={update} errors={errors} />}
                {step === 2 && <ScheduleStep draft={draft} update={update} errors={errors} />}
                {step === 3 && <ContactStep draft={draft} update={update} errors={errors} />}
                {step === 4 && <ReviewStep draft={draft} goTo={(n) => goTo(n, true)} />}
              </div>

              {step === 4 && user && !isolated && (
                <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-2xl border border-champagne-300/15 bg-ink/40 p-4 text-[15px] text-ivory">
                  <input type="checkbox" checked={rememberDetails} onChange={(e) => setRememberDetails(e.target.checked)} className="mt-1 h-4 w-4 accent-champagne-300" />
                  <span>
                    {rememberDetails ? 'Replace my saved profile details' : 'This visit only'}
                    <span className="block text-[14px] text-mist">Opt in to replace the single saved vehicle, contact details, address and access notes with this request’s details. Your care note stays with this visit. Unchecked keeps your saved profile unchanged.</span>
                  </span>
                </label>
              )}

              {submitError && (
                <div role="alert" className="mt-8 rounded-xl border border-danger-500/40 bg-danger-500/10 p-4 text-[15px] text-danger-300">
                  {submitError}{' '}
                  <a href={PHONE_TEL} className="inline-flex items-center gap-1 underline"><Phone className="h-3.5 w-3.5" /> {PHONE_DISPLAY}</a>
                </div>
              )}

              <div className="mt-10 flex flex-col-reverse gap-3 border-t border-champagne-300/15 pt-6 sm:flex-row sm:justify-between">
                {step > 0 ? (
                  <button type="button" onClick={() => goTo(step - 1)} className="btn-ghost"><ArrowLeft className="h-4 w-4" /> Back</button>
                ) : (
                  <span />
                )}
                {step < STEPS.length - 1 ? (
                  <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    {returnToReview && (
                      <button type="button" onClick={() => advance(4)} className="btn-ghost"><CornerDownLeft className="h-4 w-4" /> Back to review</button>
                    )}
                    <button type="button" onClick={() => advance(step + 1)} className="btn-primary">Continue <ArrowRight className="h-4 w-4" /></button>
                  </div>
                ) : (
                  <button type="button" onClick={submit} disabled={submitting || reviewSaved} className="btn-primary">
                    {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending</> : <>Send My Request <ArrowRight className="h-4 w-4" /></>}
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="hidden lg:sticky lg:top-28 lg:block">
            <EstimatePanel draft={draft} />
          </div>
        </div>
        </>}
      </div>
    </section>
    </Translate>
  );
}
