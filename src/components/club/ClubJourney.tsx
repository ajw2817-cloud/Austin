import { useState } from 'react';
import { Check } from 'lucide-react';
import { CARD_FINISHES, PLANS, TIERS, earnedTier } from '@/data/club';
import { usePrices } from '@/lib/prices';
import { Link } from '@/lib/router';
import { Reveal } from '@/components/ui/Reveal';
import MemberCard from '@/components/club/MemberCard';

const MAX_VISITS = 15;


export default function ClubJourney() {
  const prices = usePrices();
  const [planId, setPlanId] = useState(PLANS[1].id);
  const [visits, setVisits] = useState(0);
  const [finishId, setFinishId] = useState(CARD_FINISHES[0].id);
  const finish = CARD_FINISHES.find((f) => f.id === finishId) ?? CARD_FINISHES[0];
  const plan = PLANS.find((p) => p.id === planId) ?? PLANS[0];
  const earned = earnedTier(visits);
  const tier = earned ?? TIERS[0];
  const nextTier = TIERS.find((t) => t.visits > visits);
  const weeksToNext = nextTier ? (nextTier.visits - visits) * plan.weeks : 0;
  const member = prices.member('sedan');
  const standard = prices.from('second-nature');

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.05fr] lg:items-start">
      <Reveal className="space-y-6">
        <div className="surface p-6 sm:p-8">
          <p className="eyebrow">Choice 1 &middot; Visit frequency</p>
          <h3 className="mt-3 text-[24px] font-medium text-ivory">How often we come to you</h3>
          <p className="mt-2 text-[15px] text-mist">Each visit is a Maintenance Detail at the member rate, paid per visit. No subscription and no automatic billing.</p>
          <div role="radiogroup" aria-label="Routine Care schedule" className="mt-5 grid gap-3">
            {PLANS.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={planId === p.id}
                onClick={() => setPlanId(p.id)}
                className={`flex items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition-all duration-300 ${
                  planId === p.id ? 'border-champagne-300/70 bg-champagne-300/10' : 'border-champagne-300/15 bg-ink/40 hover:border-champagne-300/40'
                }`}
              >
                <span>
                  <span className="block font-label text-[16px] text-ivory">{p.short}</span>
                  <span className="block text-[14px] text-mist">{p.description}</span>
                </span>
                <span className="shrink-0 font-display text-[22px] text-ivory">${member}<span className="text-[14px] text-mist">/visit</span></span>
              </button>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-champagne-300/10 bg-ink/40 px-5 py-4">
            <span className="text-[14px] text-mist">
              Standard Maintenance Detail: <span className="text-mist/70 line-through decoration-champagne-300/60">${standard}</span> per sedan visit
            </span>
            <span className="font-label text-[14px] text-success-300">You keep ${standard - member} per visit</span>
          </div>
        </div>

        <div className="surface p-6 sm:p-8">
          <p className="eyebrow">Not a choice &middot; Earned tier</p>
          <h3 className="mt-3 text-[24px] font-medium text-ivory">Earned with visits, never bought</h3>
          <p className="mt-2 text-[15px] text-mist">Your tier rises as qualifying visits are completed, with or without Routine Care. Slide to preview what each tier unlocks.</p>
          <label htmlFor="visits" className="mt-5 flex items-baseline justify-between text-[15px] text-mist">
            Completed qualifying visits <span className="font-display text-[28px] text-ivory">{visits}</span>
          </label>
          <input
            id="visits"
            type="range"
            min={0}
            max={MAX_VISITS}
            value={visits}
            onChange={(e) => setVisits(Number(e.target.value))}
            className="mt-3 w-full accent-[#DDBB6E]"
          />
          <div className="mt-5 grid grid-cols-3 gap-2" role="group" aria-label="Preview a tier">
            {TIERS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={earned?.id === t.id}
                onClick={() => setVisits(t.visits)}
                style={{ '--pkg': t.accent } as React.CSSProperties}
                className={`rounded-xl border px-2 py-2.5 text-center transition-all duration-300 ${
                  earned?.id === t.id
                    ? 'border-[rgb(var(--pkg)/0.75)] bg-[rgb(var(--pkg)/0.12)] text-ivory shadow-[0_0_24px_-10px_rgb(var(--pkg)/0.8)]'
                    : 'border-[rgb(var(--pkg)/0.18)] text-mist hover:border-[rgb(var(--pkg)/0.45)] hover:text-ivory'
                } ${t.id === 'black-label' ? 'bg-black/40' : ''}`}
              >
                <span className="flex items-center justify-center gap-1.5 font-label text-[12px] uppercase tracking-[0.14em]">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[rgb(var(--pkg))]" />
                  {t.name}
                </span>
                <span className="block text-[12px] opacity-70">{t.visits === 1 ? 'First visit' : `${t.visits} visits`}</span>
              </button>
            ))}
          </div>
          <p className="mt-5 text-[15px] text-mist">{visits === 0 ? '0 visits · no earned tier yet. Fictional preview only.' : 'Fictional preview only · owner approval required.'}</p>
          <p className="mt-5 text-[15px] text-mist">
            {nextTier
              ? <>About <span className="text-ivory">{weeksToNext} weeks</span> to {nextTier.name} on this schedule.</>
              : <>You have reached the top tier. Welcome to Black Label.</>}
          </p>
        </div>
      </Reveal>

      <Reveal delay={120} className="lg:sticky lg:top-28">
        <p className="eyebrow text-center">Choice 2 &middot; Card finish</p>
        <div className="mt-5">
          <MemberCard tier={tier} planName={plan.short} visits={visits} finish={finish} />
        </div>
        <div role="radiogroup" aria-label="Card finish" className="mt-5 flex flex-wrap justify-center gap-2">
          {CARD_FINISHES.map((f) => (
            <button key={f.id} type="button" role="radio" aria-checked={finish.id === f.id} onClick={() => setFinishId(f.id)} className="chip">
              <span className="h-3.5 w-3.5 rounded-full border border-white/30" style={{ background: f.bg }} />
              {f.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-[13px] text-mist/80">Decorative only: the finish never changes your price, tier or benefits. Sample card; names and numbers are examples.</p>

        <div className="surface mt-6 p-6">
          <p className="font-label text-[17px] text-ivory">{tier.name} · Benefits awaiting approval</p>
          <ul className="mt-4 space-y-3 text-[15px]">
            {tier.benefits.map((line) => (
              <li key={line} className="flex gap-3 text-mist">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success-300" /> {line}
              </li>
            ))}
          </ul>
          <Link to={`/book?plan=${plan.id}`} className="btn-primary mt-6 w-full justify-center">Request {plan.short.toLowerCase()}</Link>
        </div>
      </Reveal>
    </div>
  );
}
