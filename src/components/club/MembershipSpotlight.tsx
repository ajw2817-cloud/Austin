import { ArrowRight, CalendarCheck, Crown, Gift, IdCard } from 'lucide-react';
import { PLANS } from '@/data/club';
import { getSize } from '@/data/catalog';
import { usePrices } from '@/lib/prices';
import { Link } from '@/lib/router';
import CountUp from '@/components/ui/CountUp';
import { Reveal } from '@/components/ui/Reveal';

const PERKS = [
  { icon: CalendarCheck, text: 'A recurring rhythm we plan with you, confirmed visit by visit' },
  { icon: Gift, text: 'Milestone rewards and enhancement savings as you move up' },
  { icon: IdCard, text: 'Your Twofold Club card, from Emerald to Black Label' },
];

export default function MembershipSpotlight({ sizeId = 'sedan' }: { sizeId?: string }) {
  const prices = usePrices();
  const size = getSize(sizeId);
  const member = prices.member(size.id);
  const standard = prices.pkg('second-nature', size.id);
  const saving = Math.max(0, standard - member);
  return (
    <section className="relative px-6 py-24">
      <Reveal className="mx-auto max-w-6xl">
        <div className="spotlight-frame rounded-[30px] p-px">
          <div className="relative overflow-hidden rounded-[29px] bg-onyx/95 p-8 sm:p-12">
            <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-champagne-500/15 blur-3xl" />
            <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-champagne-300/10 blur-3xl" />
            <div className="relative grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
              <div>
                <p className="eyebrow flex items-center gap-2"><Crown className="h-4 w-4" /> The Twofold Club</p>
                <h2 className="mt-4 text-[38px] font-medium leading-[1.1] text-ivory sm:text-[48px]">
                  Stop booking. <span className="gilded">Start belonging.</span>
                </h2>
                <p className="mt-5 max-w-md text-[17px] leading-relaxed text-mist">
                  Pay per qualifying visit, before tax; no subscription or automatic billing. Starts after a qualifying full detail or owner approval. Initial detail quoted separately. Already eligible? Select Maintenance Detail in booking for owner review.
                </p>
                <div className="mt-8 flex items-end gap-4">
                  <span className="font-display text-[64px] leading-none text-champagne-200"><CountUp value={member} /></span>
                  <span className="pb-2 font-label text-[14px] uppercase tracking-[0.16em] text-mist">{size.label} · per visit<br />vs ${standard} standard / visit</span>
                </div>
                <ul className="mt-8 space-y-3">
                  {PERKS.map(({ icon: Icon, text }) => (
                    <li key={text} className="flex items-center gap-3 text-[16px] text-ivory/90">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-champagne-300/25 bg-ink/50"><Icon className="h-4 w-4 text-champagne-300" /></span>
                      {text}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                {PLANS.map((p, i) => (
                  <Link
                    key={p.id}
                    to={`/book?plan=${p.id}&size=${size.id}&package=precision`}
                    className="surface surface-hover group relative flex items-center justify-between gap-4 p-5 sm:p-6"
                  >
                    {i === 1 && <span className="absolute -top-3 left-5 rounded-full bg-champagne-300 px-3 py-1 font-label text-[11px] uppercase tracking-[0.16em] text-ink">Most balanced</span>}
                    <span>
                      <span className="block font-label text-[18px] text-ivory">{p.short}</span>
                      <span className="block text-[14px] text-mist">{p.cadence}</span>
                      <span className="mt-1 block text-[13px] text-success-300">{saving > 0 ? `Save ${saving} per qualifying ${size.label.toLowerCase()} visit` : 'Qualifying maintenance rate, per visit'}</span>
                    </span>
                    <span className="flex items-center gap-4 text-right">
                      <span>
                        <span className={`block text-[13px] text-mist/70 ${saving > 0 ? 'line-through' : ''}`}>${standard}/visit</span>
                        <span className="block font-display text-[30px] leading-none text-champagne-200">${member}<span className="font-body text-[14px] text-mist">/visit</span></span>
                      </span>
                      <ArrowRight className="h-5 w-5 text-champagne-300 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                ))}
                <Link to={`/memberships?size=${size.id}#tiers`} className="btn-ghost mt-4 w-full justify-center">See everything members get</Link>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
