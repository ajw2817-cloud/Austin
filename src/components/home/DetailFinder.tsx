import { usePrices } from '@/lib/prices';
import { useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { getService, getSize } from '@/data/catalog';
import { serviceHref } from '@/data/categories';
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
  { id: 'moderate', label: 'Moderate', text: 'Daily-driver build-up', img: '/scenes/before-interior-moderate.jpg' },
  { id: 'heavy', label: 'Heavy', text: 'Spills, stains, sand, clutter', img: '/scenes/before-interior-heavy.jpg' },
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
  pets: 'Traveling with a pet? Add Pet Hair Removal or the Pet Care bundle when you book.',
  kids: 'Family miles? The Family Care bundle adds targeted stain and odor care.',
};

export default function DetailFinder({ sizeId }: { sizeId: string }) {
  const prices = usePrices();
  const size = getSize(sizeId);
  const [need, setNeed] = useState<Need | null>(null);
  const [condition, setCondition] = useState<Condition | null>(null);
  const [life, setLife] = useState<Life | null>(null);

  const step = !need ? 1 : !condition ? 2 : !life && need !== 'exterior' ? 3 : 4;
  const result = need && condition && step === 4 ? getService(recommend(need, condition)) : undefined;

  const reset = () => {
    setNeed(null);
    setCondition(null);
    setLife(null);
  };

  return (
    <section id="finder" className="scroll-mt-20 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-site">
        <SectionHeading
          eyebrow="Find your detail"
          title="Three questions. One clear answer."
          intro="Not sure where to start? Tell us a little about your vehicle and we will point you to the right detail."
        />
        <Reveal className="surface surface-solid mx-auto max-w-4xl p-6 sm:p-10">
          <div className="mb-8 flex items-center gap-3" aria-hidden>
            {[1, 2, 3].map((n) => (
              <span key={n} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${step > n ? 'bg-champagne-300' : step === n ? 'bg-champagne-300/50' : 'bg-champagne-300/15'}`} />
            ))}
          </div>

          {step === 1 && (
            <fieldset className="anim-fade-up">
              <legend className="font-display text-[28px] text-ivory">What would you like us to take care of?</legend>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {NEEDS.map((n) => (
                  <button key={n.id} type="button" onClick={() => setNeed(n.id)} className="surface surface-hover p-5 text-left">
                    <span className="block font-label text-[18px] text-ivory">{n.label}</span>
                    <span className="mt-1 block text-[15px] text-mist">{n.text}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 2 && (
            <fieldset className="anim-fade-up">
              <legend className="font-display text-[28px] text-ivory">How does it look right now?</legend>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {CONDITIONS.map((c) => (
                  <button key={c.id} type="button" onClick={() => setCondition(c.id)} className="surface surface-hover group overflow-hidden text-left">
                    <span className="block aspect-[4/3] overflow-hidden">
                      <img src={c.img} alt={`${c.label} interior condition example`} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    </span>
                    <span className="block p-5">
                      <span className="block font-label text-[18px] text-ivory">{c.label}</span>
                      <span className="mt-1 block text-[15px] text-mist">{c.text}</span>
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-4 text-[14px] text-mist/70">Photos are illustrative examples, not our customers' vehicles.</p>
            </fieldset>
          )}

          {step === 3 && (
            <fieldset className="anim-fade-up">
              <legend className="font-display text-[28px] text-ivory">Who usually rides along?</legend>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {LIVES.map((l) => (
                  <button key={l.id} type="button" onClick={() => setLife(l.id)} className="surface surface-hover p-5 text-left font-label text-[18px] text-ivory">
                    {l.label}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {result && (
            <div className="anim-fade-up">
              <p className="eyebrow">We recommend</p>
              <h3 className="mt-3 text-[34px] font-medium text-ivory">{result.name}</h3>
              <p className="mt-1 font-label text-champagne-200">
                {result.subtitle} &middot; from ${prices.pkg(result.id, size.id)}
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
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to={`/book?package=${result.id}&size=${size.id}`} className="btn-primary">Book This Detail <ArrowRight className="h-4 w-4" /></Link>
                <Link to={serviceHref(result, size.id)} className="btn-ghost">See full details</Link>
                <button type="button" onClick={reset} className="btn-ghost"><RotateCcw className="h-4 w-4" /> Start over</button>
              </div>
            </div>
          )}

          {step > 1 && !result && (
            <button type="button" onClick={reset} className="mt-8 font-label text-[15px] text-champagne-200 hover:text-ivory">Start over</button>
          )}
        </Reveal>
      </div>
    </section>
  );
}
