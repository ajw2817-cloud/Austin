import { useId, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { getSize } from '@/data/catalog';
import { PLANS, ROUTINE_RULES } from '@/data/club';
import { usePrices } from '@/lib/prices';
import { money } from '@/lib/pricing';
import { Link } from '@/lib/router';

export default function MaintenanceChoices({ sizeId }: { sizeId: string }) {
  const prices = usePrices();
  const size = getSize(sizeId);
  const name = useId();
  const [planId, setPlanId] = useState(PLANS[1].id);
  const plan = PLANS.find((item) => item.id === planId) ?? PLANS[1];
  const rate = prices.member(size.id);
  const standard = prices.pkg('second-nature', size.id);
  const saving = Math.max(0, Math.round((standard - rate) * 100) / 100);
  return (
    <div className="signature-panel p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-champagne-300/20 pb-6">
        <div>
          <p className="eyebrow">Routine Care · {size.label}</p>
          <p className="mt-3 font-display text-[40px] leading-none text-ivory tabular-nums">{money(rate)}<span className="ml-2 font-body text-[15px] text-mist">/ eligible visit</span></p>
        </div>
        <div className="text-[14px] text-mist">
          <p>Standard Maintenance Detail: {money(standard)}/visit</p>
          <p className="mt-1 text-champagne-200">{saving > 0 ? `${money(saving)} less per qualifying visit` : 'Owner-reviewed qualifying rate'} · before tax</p>
        </div>
      </div>
      <fieldset className="mt-6">
        <legend className="font-label text-[15px] text-ivory">Choose how often we return</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {PLANS.map((item) => (
            <label key={item.id} className="relative cursor-pointer">
              <input type="radio" name={name} value={item.id} checked={item.id === plan.id} onChange={() => setPlanId(item.id)} className="peer sr-only" />
              <span className="block rounded-xl border border-champagne-300/20 bg-ink/50 px-4 py-4 font-label text-[16px] text-ivory transition-colors peer-checked:border-champagne-200/70 peer-checked:bg-champagne-300/10 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-champagne-200">{item.short}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-4 text-[14px] leading-relaxed text-mist">{plan.description}</p>
      <p className="mt-5 text-[14px] leading-relaxed text-ivory">Pay per completed visit. No subscription or automatic billing. Every appointment is confirmed individually.</p>
      <p className="mt-2 text-[14px] leading-relaxed text-mist">Starts after a qualifying full detail or owner approval. Initial detail quoted separately; a schedule is not an earned Club tier.</p>
      <div className="mt-6 flex flex-col gap-3 xl:flex-row">
        <Link to={`/book?plan=${plan.id}&size=${size.id}&package=precision`} className="btn-primary">Start with a full detail <ArrowRight className="h-4 w-4" /></Link>
        <Link to={`/book?plan=${plan.id}&size=${size.id}&package=second-nature`} className="btn-ghost">Already eligible? Request maintenance</Link>
      </div>
      <details className="mt-6 border-t border-champagne-300/20 pt-5">
        <summary className="cursor-pointer font-label text-[14px] text-champagne-200">Eligibility, visit limits and care terms</summary>
        <p className="mt-4 text-[14px] text-mist">Eligibility requires owner review. Selecting a schedule does not approve maintenance or discount the initial detail. Qualifying visits may contribute to your earned tier, with owner approval.</p>
        <ul className="mt-4 list-disc space-y-3 pl-5 text-[14px] leading-relaxed text-mist">{ROUTINE_RULES.map((rule) => <li key={rule}>{rule}</li>)}</ul>
      </details>
    </div>
  );
}
