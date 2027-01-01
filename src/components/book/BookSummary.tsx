import { Translate, translateText, useLanguage } from '@/lib/language';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { CheckCircle2, ChevronDown, MessageSquare, Pencil, Phone } from 'lucide-react';
import { getAddon, getService, getSize, PHONE_DISPLAY, PHONE_SMS, PHONE_TEL } from '@/data/catalog';
import { buildEstimate, money, type PriceBook } from '@/lib/pricing';
import { usePrices } from '@/lib/prices';
import { CONDITION_FLAGS, needsAssessment, TIME_WINDOWS, type BookingDraft } from '@/lib/booking';
import { PLANS } from '@/data/club';
import { Link } from '@/lib/router';
import PreparationGuide from '@/components/book/PreparationGuide';

function draftEstimate(d: BookingDraft, book: PriceBook) {
  return buildEstimate({ serviceId: d.packageId, sizeId: d.sizeId, addonIds: d.addonIds }, book);
}

const draftPlan = (d: BookingDraft) => PLANS.find((p) => p.id === d.planId);

function Row({ label, value, tone = 'text-ivory', sub }: { label: string; value: string; tone?: string; sub?: string }) {
  return (
    <Translate>
    <li className="flex justify-between gap-4">
      <span className="text-mist">
        {label}
        {sub && <span className="block text-[12px] text-mist/70">{sub}</span>}
      </span>
      <span className={`shrink-0 tabular-nums ${tone}`}>{value}</span>
    </li>
    </Translate>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Translate>
    <div className="mt-5">
      <p className="mb-2 font-label text-[11px] uppercase tracking-[0.2em] text-champagne-300/80">{title}</p>
      <ul className="space-y-2 text-[15px]">{children}</ul>
    </div>
    </Translate>
  );
}

function EstimateBreakdown({ draft }: { draft: BookingDraft }) {
  const prices = usePrices();
  const service = getService(draft.packageId);
  const est = draftEstimate(draft, prices);
  const assess = needsAssessment(draft);
  const size = getSize(draft.sizeId);

  if (!service) {
    return <Translate><p className="mt-4 text-[15px] text-mist">Choose a detail to see your itemized price. Every price is confirmed with you before work begins.</p></Translate>;
  }

  return (
    <Translate>
    <div aria-live="polite">
      <p className="mt-3 font-display text-[22px] text-ivory">{service.name.replace('TWOFOLD ', '')}</p>
      <p className="text-[14px] text-mist">{size.label}</p>

      <Group title="Service">
        <Row label="Package starting price" sub={`${size.label} rate`} value={money(est.base)} />
      </Group>

      {est.includedAddons.length > 0 && (
        <Group title="Already in your package">
          {est.includedAddons.map((id) => (
            <Row key={id} label={getAddon(id)?.name ?? id} value="Included" tone="text-success-300" />
          ))}
        </Group>
      )}

      <Group title="Enhancements">
        {est.paidAddonIds.length + est.quoteAddonIds.length === 0 ? (
          <li className="text-mist/80">No enhancements added</li>
        ) : (
          <>
            {est.paidAddonIds.map((id) => (
              <Row key={id} label={getAddon(id)?.name ?? id} sub="Starting price" value={`+${money(prices.addon(id) ?? 0)}`} />
            ))}
            {est.quoteAddonIds.map((id) => (
              <Row key={id} label={getAddon(id)?.name ?? id} sub="Quoted after assessment" value="Quote" tone="text-champagne-200" />
            ))}
          </>
        )}
      </Group>

      <div className="hairline my-5" />
      <div className="mt-4 flex items-end justify-between">
        <span className="font-label text-[15px] text-mist">Estimated total<span className="block text-[12px] text-mist/70">before tax</span></span>
        <span className="font-display text-[34px] leading-none text-ivory">{money(est.total)}</span>
      </div>
      <p className="mt-2 text-right text-[14px] text-mist">+ about {money(est.taxEstimate)} Florida sales tax (7%) = {money(est.totalWithTax)}</p>
      {est.deposit > 0 && (
        <p className="mt-4 rounded-xl bg-champagne-300/10 p-3 text-[14px] text-champagne-100">Visits of $350 or more: a {money(est.deposit)} deposit (10%) holds the date once we confirm. It comes off your total. Nothing is charged today.</p>
      )}
      {assess && <p className="mt-4 rounded-xl bg-warning-500/10 p-3 text-[14px] text-warning-300"><span className="font-label text-ivory">Additional assessment required.</span> We send an itemized quote for your approval before confirming.</p>}

    </div>
    </Translate>
  );
}

function RoutineCareRates({ draft }: { draft: BookingDraft }) {
  const prices = usePrices();
  const plan = draftPlan(draft);
  if (!plan) return null;
  return (
    <Translate>
    <p className="mt-4 text-[14px] leading-relaxed text-mist">
      <span className="block">Routine Care standard: {money(prices.pkg('second-nature', draft.sizeId))}/visit before tax · {plan.short.toLowerCase()}.</span>
      <span className="block">Possible future eligible return rate: {money(prices.member(draft.sizeId))}/visit before tax, subject to owner approval and existing eligibility rules. Future visits are not part of this estimate.</span>
    </p>
    </Translate>
  );
}

export function EstimatePanel({ draft }: { draft: BookingDraft }) {
  const prices = usePrices();
  const service = getService(draft.packageId);
  return (
    <Translate>
    <aside aria-label="Your estimate" className="reading-panel rounded-2xl border border-champagne-300/25 p-6">
      <p className="eyebrow">Your estimate</p>
      <p className="mt-3 text-ivory">{getSize(draft.sizeId).label}</p>
      {service && <p className="mt-2 font-display text-[32px] text-ivory">{money(draftEstimate(draft, prices).total)} <span className="font-label text-[13px] text-mist">before tax</span></p>}
      <RoutineCareRates draft={draft} />
      <details className="mt-4">
        <summary className="min-h-[44px] cursor-pointer py-3 text-champagne-200">Price breakdown &amp; terms</summary>
        <EstimateBreakdown draft={draft} />
      </details>
      <p className="mt-4 text-[13px] text-mist">Nothing is charged when you send a request.</p>
    </aside>
    </Translate>
  );
}

export function MobileEstimate({ draft }: { draft: BookingDraft }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    if (open && root.current && root.current.getBoundingClientRect().top < 84) {
      root.current.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [open]);
  const prices = usePrices();
  const service = getService(draft.packageId);
  const est = draftEstimate(draft, prices);

  return (
    <Translate>
    <div ref={root} className={`scroll-mt-[84px] lg:hidden ${open ? 'relative' : 'sticky top-[84px] z-30'}`}>
      <div className="surface surface-solid overflow-hidden shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)]">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={id} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
          <span className="min-w-0">
            <span className="block font-label text-[11px] uppercase tracking-[0.2em] text-champagne-300">Your estimate</span>
            <span className="block text-[14px] leading-relaxed text-ivory">{service ? service.name.replace('TWOFOLD ', '') : 'Choose a detail'}</span>
          </span>
          <span className="flex shrink-0 items-center gap-3">
            {service && <span className="text-right"><span className="block font-display text-[24px] text-ivory">{money(est.total)}</span><span className="block text-[11px] text-mist">before tax</span></span>}
            <ChevronDown className={`h-5 w-5 text-champagne-200 transition-transform duration-300 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
          </span>
        </button>
        <div id={id} hidden={!open}>
          <div>
            <div className="reading-panel border-t border-champagne-300/15 px-5 pb-5">
              <EstimateBreakdown draft={draft} />
              <RoutineCareRates draft={draft} />
              <p className="mt-5 text-[13px] text-mist/80">Nothing is charged when you send a request.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    </Translate>
  );
}

export function ReviewStep({ draft, goTo }: { draft: BookingDraft; goTo: (step: number) => void }) {
  const { language } = useLanguage();
  const t = (text: string) => translateText(text, language);
  const service = getService(draft.packageId);
  const slot = TIME_WINDOWS.find((w) => w.id === draft.preferredWindow);
  const date = draft.preferredDate ? new Date(`${draft.preferredDate}T12:00:00`).toLocaleDateString(language === 'es' ? 'es-US' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : '';
  const prices = usePrices();
  const est = draftEstimate(draft, prices);
  const extras = [...est.paidAddonIds, ...est.quoteAddonIds].map((id) => t(getAddon(id)?.name ?? id)).filter(Boolean);
  const flags = CONDITION_FLAGS.filter((f) => draft.conditionFlags.includes(f.id)).map((f) => t(f.label).toLowerCase());
  const plan = draftPlan(draft);

  const sections = [
    { title: 'Vehicle', step: 0, lines: [`${draft.vehicleYear} ${draft.vehicleMake} ${draft.vehicleModel}`, `${t(getSize(draft.sizeId).label)}, ${t('condition')}: ${t(draft.condition)}${draft.specialMaterials ? t(', delicate finishes noted') : ''}`, flags.length ? `${t('Noted:')} ${flags.join(', ')}` : ''] },
    { title: 'Detail', step: 1, lines: [service?.name ?? '', extras.length ? `${t('Enhancements:')} ${extras.join(', ')}` : t('No enhancements'), plan ? `${t('Routine Care interest:')} ${t(plan.short).toLowerCase()}${t(', planned together after this visit')}` : '', draft.concerns ? `${t('Notes:')} ${draft.concerns}` : ''] },
    { title: 'When & where', step: 2, lines: [`${t('Requested time:')} ${date}, ${t(slot?.label ?? '').toLowerCase()} (${t(slot?.time ?? '')})`, `${draft.addressLine}, ${draft.city} ${draft.zip}`, draft.accessNotes ? `${t('Access:')} ${draft.accessNotes}` : ''] },
    { title: 'Contact', step: 3, lines: [draft.name, draft.phone, draft.email, `${t('Prefers:')} ${t(draft.contactPreference)}`, draft.referredBy ? `${t('Referred by:')} ${draft.referredBy}` : ''] },
  ];

  return (
    <Translate>
    <div>
      <h2 className="mb-2 text-[30px] font-medium text-ivory sm:text-[34px]">Review your request</h2>
      <p className="mb-8 text-[16px] text-mist">Check the details below. This is a booking request, not a confirmed appointment. We confirm your price and exact time before anything is booked. Extras require your approval before work begins.</p>
      <div className="grid gap-4">
        {sections.map((s) => (
          <div key={s.title} className="rounded-2xl border border-champagne-300/15 bg-ink/40 p-5">
            <div className="flex items-center justify-between">
              <p className="eyebrow">{s.title}</p>
              <button type="button" onClick={() => goTo(s.step)} className="inline-flex min-h-[44px] items-center gap-1.5 px-2 font-label text-[14px] text-champagne-200 hover:text-ivory">
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
            </div>
            <div className="mt-3 space-y-1 text-[16px] text-ivory">
              {s.lines.filter(Boolean).map((l) => (
                <p key={l} translate="no" className="break-words">{l}</p>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
    </Translate>
  );
}

export function Confirmation({ reference, name, assessment }: { reference: string; name: string; assessment: boolean }) {
  return (
    <Translate>
    <div role="status" className="surface surface-solid mx-auto max-w-2xl p-8 text-center sm:p-12">
      <CheckCircle2 aria-hidden="true" className="request-check mx-auto h-16 w-16 text-champagne-200" strokeWidth={1.5} />
      <h1 className="mt-6 text-[36px] font-medium text-ivory sm:text-[44px]">Request received</h1>
      <p className="mt-4 text-mist">
        Thank you<span translate="no">{name ? `, ${name.split(' ')[0]}` : ''}</span>. Your appointment is not confirmed yet. One of us will review your vehicle details and reach out to confirm your price and start time{assessment ? ', including an itemized quote for your approval' : ''}.
      </p>
      <div className="mx-auto mt-8 inline-block rounded-2xl border border-champagne-300/40 bg-champagne-300/10 px-8 py-5">
        <p className="font-label text-[13px] uppercase tracking-[0.24em] text-mist">Your reference</p>
        <p className="mt-1 font-display text-[32px] tracking-[0.08em] text-champagne-100"><span translate="no">{reference}</span></p>
      </div>
      <PreparationGuide open />
      <p className="mt-8 text-[15px] text-mist">Need to change something? Call or text {PHONE_DISPLAY} and mention your reference.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <a href={PHONE_SMS} className="btn-ghost"><MessageSquare className="h-4 w-4" /> Text us</a>
        <a href={PHONE_TEL} className="btn-ghost"><Phone className="h-4 w-4" /> Call us</a>
        <Link to="/" className="btn-primary">Back to home</Link>
      </div>
    </div>
    </Translate>
  );
}
