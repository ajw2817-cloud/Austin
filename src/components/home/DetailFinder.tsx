import { Translate } from '@/lib/language';
import { usePrices } from '@/lib/prices';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { getService, getSize } from '@/data/catalog';
import { Link } from '@/lib/router';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';

type Need = 'both' | 'interior' | 'exterior' | 'maintain';
type Condition = 'light' | 'moderate' | 'heavy';
type Life = 'none' | 'pets' | 'kids';

const NEEDS: { id: Need; label: string; text: string }[] = [
  { id: 'both', label: 'Inside & out', text: 'The full reset' },
  { id: 'interior', label: 'Just the interior', text: 'Seats, carpets, cabin' },
  { id: 'exterior', label: 'Just the exterior', text: 'Wash, wheels, glass' },
  { id: 'maintain', label: 'Keep it clean', text: 'It was detailed recently' },
];

const CONDITIONS: { id: Condition; label: string; text: string; img: string }[] = [
  { id: 'light', label: 'Light', text: 'Dust, crumbs, a few marks', img: '/scenes/before-interior-light.jpg' },
  { id: 'moderate', label: 'Moderate', text: 'Ground-in crumbs, light stains and everyday build-up', img: '/scenes/before-interior-moderate.jpg' },
  { id: 'heavy', label: 'Heavy', text: 'Deep stains, heavy sand or extensive build-up', img: '/scenes/before-interior-heavy.jpg' },
];

const LIVES: { id: Life; label: string }[] = [
  { id: 'none', label: 'Mostly just me' },
  { id: 'pets', label: 'A four-legged co-pilot' },
  { id: 'kids', label: 'Kids and family miles' },
];

function recommend(need: Need, condition: Condition): string {
  if (need === 'maintain') return condition === 'heavy' ? 'precision' : 'second-nature';
  if (need === 'exterior') return 'first-impression';
  if (need === 'interior') return 'cabin-refresh';
  return condition === 'heavy' ? 'precision-plus' : 'precision';
}

const LIFE_NOTE: Partial<Record<Life, string>> = {
  pets: 'Traveling with a pet? You can review optional pet-hair care when booking; nothing is added automatically.',
  kids: 'Family miles? Tell us about stains or odors when booking so we can review the right care.',
};

export default function DetailFinder({ sizeId }: { sizeId: string }) {
  const prices = usePrices();
  const size = getSize(sizeId);
  const [need, setNeed] = useState<Need | null>(null);
  const [condition, setCondition] = useState<Condition | null>(null);
  const [life, setLife] = useState<Life | null>(null);

  const [editing, setEditing] = useState<number | null>(null);
  const questions = need === 'exterior' ? 2 : 3;
  const step = editing ?? (!need ? 1 : !condition ? 2 : !life && need !== 'exterior' ? 3 : 4);
  const chooseNeed = (value: Need) => { if (value !== need) { setCondition(null); setLife(null); } setNeed(value); setEditing(null); };
  const chooseCondition = (value: Condition) => { setCondition(value); setEditing(null); };
  const choiceClass = (selected: boolean) => `min-h-[64px] concierge-choice relative rounded-2xl border p-5 text-left text-ivory shadow-[inset_0_1px_0_rgba(244,232,209,0.12)] transition-[transform,background-color,border-color,box-shadow] duration-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-200 ${selected ? 'border-[#dcc6a1] bg-[#14372b]/90 shadow-[inset_0_1px_0_rgba(244,232,209,0.2),0_8px_24px_-16px_rgba(220,198,161,0.35)]' : 'border-[#dcc6a1]/30 bg-[#091c16]/85 hover:-translate-y-0.5 hover:border-[#dcc6a1]/70 hover:bg-[#123328]/95 hover:shadow-[inset_0_1px_0_rgba(244,232,209,0.2),0_12px_28px_-18px_rgba(220,198,161,0.3)]'}`;
  const result = need && condition && step === 4 ? getService(recommend(need, condition)) : undefined;

  return (
    <Translate>
    <section id="finder" className="scroll-mt-20 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-site">
        <SectionHeading
          eyebrow="Find your detail"
          title="The right care, without the guesswork."
          intro="A short, thoughtful consultation. Tell us what matters to you, and we’ll guide you to the right care."
        />
        <Reveal className="concierge-panel relative mx-auto max-w-4xl rounded-3xl !border-[#dcc6a1]/35 !bg-[linear-gradient(125deg,#124E3B_0%,#081C15_72%)] p-6 sm:p-10">
          <span aria-hidden className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#f4e8d1]/60 to-transparent" />
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-champagne-300/20 pb-5">
            <p className="font-label text-[11px] uppercase tracking-[0.2em] text-champagne-200">Your care consultation</p>
            <p className="text-[14px] text-ivory">{size.label}</p>
          </div>
          <div className="mb-6 flex items-center gap-3" aria-hidden>
            {Array.from({ length: questions }, (_, i) => i + 1).map((n) => (
              <span key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-champagne-300/15"><span className="block h-full origin-left rounded-full bg-[#dcc6a1] transition-transform duration-500 motion-reduce:transition-none" style={{ transform: `scaleX(${step > n ? 1 : step === n ? 0.5 : 0})` }} /></span>
            ))}
          </div>

          <p className="mb-4 font-label text-[13px] text-champagne-200" aria-live="polite">{step === 4 ? 'Your recommendation' : `Question ${step} of ${questions}`}</p>
          {step === 1 && (
            <fieldset className="finder-step">
              <legend className="font-display text-[26px] leading-[1.2] tracking-[-0.015em] text-ivory sm:text-[32px]">What would you like us to take care of?</legend>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {NEEDS.map((n) => (
                  <button key={n.id} type="button" onClick={() => chooseNeed(n.id)} aria-pressed={need === n.id} className={choiceClass(need === n.id)}>
                    <span className="block font-display text-[22px] leading-[1.2] text-ivory">{n.label}</span>
                    <span className="mt-1 block text-[15px] text-mist">{n.text}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 2 && (
            <fieldset className="finder-step">
              <legend className="font-display text-[26px] leading-[1.2] tracking-[-0.015em] text-ivory sm:text-[32px]">How does it look right now?</legend>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {CONDITIONS.map((c) => (
                  <button key={c.id} type="button" onClick={() => chooseCondition(c.id)} aria-pressed={condition === c.id} className={choiceClass(condition === c.id)}>
                    {need !== 'exterior' && <span className="block aspect-[4/3] overflow-hidden rounded-lg">
                      <img src={c.img} alt={`Illustrative ${c.label.toLowerCase()} interior soil, not a customer result`} loading="lazy" className="h-full w-full object-cover" />
                    </span>}
                    <span className="block pt-5">
                      <span className="block font-display text-[22px] leading-[1.2] text-ivory">{c.label}</span>
                      <span className="mt-1 block text-[15px] text-mist">{need === 'exterior' ? ({ light: 'Light dust and a few road marks', moderate: 'Road film, bugs and dirty wheels', heavy: 'Heavy mud, stubborn deposits or neglected surfaces' }[c.id]) : c.text}</span>
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-4 text-[14px] text-mist/70">{need === 'exterior' ? 'Describe the exterior only. Stubborn deposits need owner assessment, not automatic extra charges.' : 'Interior images are illustrative, not customer results. For inside-and-out care, also consider road film, wheels and stubborn exterior deposits.'}</p>
            </fieldset>
          )}

          {step === 3 && (
            <fieldset className="finder-step">
              <legend className="font-display text-[26px] leading-[1.2] tracking-[-0.015em] text-ivory sm:text-[32px]">Who usually rides along?</legend>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {LIVES.map((l) => (
                  <button key={l.id} type="button" onClick={() => { setLife(l.id); setEditing(null); }} aria-pressed={life === l.id} className={`${choiceClass(life === l.id)} font-label text-[18px]`}>
                    {l.label}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {result && (
            <div className="reading-panel finder-step relative rounded-2xl border border-[#dcc6a1]/40 p-5 shadow-[inset_0_1px_0_rgba(244,232,209,0.16),0_24px_48px_-32px_rgba(0,0,0,0.85)] sm:p-8">
              <span aria-hidden className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#f4e8d1]/65 to-transparent" />
              <p className="eyebrow">We recommend</p>
              <h3 className="mt-3 text-[28px] font-medium leading-[1.2] text-ivory sm:text-[34px]">{result.name}</h3>
              <p className="mt-1 font-label text-champagne-200">
                {size.label} &middot; from ${prices.pkg(result.id, size.id)} before tax
              </p>
              <p className="mt-5 text-mist">{result.bestFor}</p>
              <ul className="mt-5 grid gap-2 sm:grid-cols-3">
                {result.highlights.map((h) => (
                  <li key={h} className="flex gap-2 text-[15px] text-ivory"><Check className="mt-1 h-4 w-4 shrink-0 text-champagne-300" /> {h}</li>
                ))}
              </ul>
              {condition === 'heavy' && (
                <p className="mt-5 rounded-xl bg-warning-500/10 p-4 text-[15px] text-warning-300">
                  Additional assessment required. We review your photos or details and send an itemized quote for your approval before any work begins.
                </p>
              )}
              {need === 'maintain' && condition !== 'heavy' && (
                <p className="mt-5 text-[15px] text-mist">Owner-reviewed eligibility required; pay per visit, no subscription. Want this on a schedule? Routine Care members pay ${prices.member(size.id)} per qualifying {size.label.toLowerCase()} visit instead of ${prices.pkg('second-nature', size.id)}.</p>
              )}
              {life && LIFE_NOTE[life] && need !== 'exterior' && <p className="mt-5 text-[15px] text-mist">{LIFE_NOTE[life]}</p>}
              <p className="mt-5 text-[14px] text-mist">You’ll confirm the vehicle condition again in booking. No extras are selected for you.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to={`/book?package=${result.id}&size=${size.id}`} className="btn-primary">Request this detail <ArrowRight className="h-4 w-4" /></Link>

              </div>
            </div>
          )}

          {step > 1 && <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => setEditing(step === 4 ? questions : step - 1)} className="btn-ghost"><ArrowLeft className="h-4 w-4" /> Back</button>
            {result && <button type="button" onClick={() => setEditing(1)} className="btn-ghost">Edit care choice</button>}
            {result && <button type="button" onClick={() => setEditing(2)} className="btn-ghost">Edit condition</button>}
          </div>}
        </Reveal>
      </div>
    </section>
    </Translate>
  );
}
