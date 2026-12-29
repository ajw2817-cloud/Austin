import { ArrowRight, Check, Crown, Repeat } from 'lucide-react';
import type { Plan } from '@/data/club';
import { getSize } from '@/data/catalog';
import { usePrices } from '@/lib/prices';
import { Link } from '@/lib/router';

export default function PlanCard({ plan, featured, sizeId = 'sedan' }: { plan: Plan; featured?: boolean; sizeId?: string }) {
  const prices = usePrices();
  const size = getSize(sizeId);
  const member = prices.member(size.id);
  const standard = prices.pkg('second-nature', size.id);
  return (
    <article className={`surface surface-hover flex h-full flex-col p-7 sm:p-8 ${featured ? 'surface-active' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow">Routine Care</p>
        {featured && (
          <span className="rounded-full border border-champagne-300/60 bg-champagne-300/10 px-3 py-1 font-label text-[12px] uppercase tracking-[0.16em] text-champagne-100">
            Most balanced
          </span>
        )}
      </div>
      <h3 className="mt-4 text-[24px] font-medium text-ivory">{plan.short}</h3>
      <p className="mt-6 font-display text-[44px] font-medium leading-none text-ivory">
        ${standard}
        <span className="ml-1 font-body text-[16px] text-mist">/ visit before tax</span>
      </p>
      <p className="mt-3 text-[14px] text-mist">
        <span className="block">Routine Care standard: ${standard}/visit before tax.</span>
        <span className="block">Possible future eligible return rate: ${member}/visit before tax, subject to owner approval and existing eligibility rules.</span>
      </p>
      <p className="mt-3 font-label text-[15px] text-champagne-200">{plan.cadence}</p>
      <p className="mt-5 text-[16px] text-mist">{plan.description}</p>
      <ul className="mt-6 space-y-2.5">
        <li className="flex gap-3 text-[15px] text-ivory"><Repeat className="mt-1 h-4 w-4 shrink-0 text-champagne-300" /> Pay per completed visit, no subscription</li>
        <li className="flex gap-3 text-[15px] text-ivory"><Crown className="mt-1 h-4 w-4 shrink-0 text-champagne-300" /> Every visit counts toward your club tier</li>
        <li className="flex gap-3 text-[15px] text-ivory"><Check className="mt-1 h-4 w-4 shrink-0 text-champagne-300" /> Starts after a qualifying full detail or owner approval; initial detail quoted separately. Already eligible? Select Maintenance Detail in booking for review.</li>
      </ul>
      <div className="mt-auto pt-8">
        <Link to={`/book?plan=${plan.id}&size=${size.id}&package=precision`} className={featured ? 'btn-primary w-full' : 'btn-ghost w-full'}>
          Request This Schedule <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
