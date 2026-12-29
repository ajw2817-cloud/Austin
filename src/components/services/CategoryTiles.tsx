import { ArrowRight } from 'lucide-react';
import { CATEGORIES, categoryHref, servicesIn } from '@/data/categories';
import { PLANS } from '@/data/club';
import { finishFor } from '@/data/packageFinishes';
import type { CSSProperties } from 'react';
import { usePrices } from '@/lib/prices';
import { Link } from '@/lib/router';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';

export default function CategoryTiles({ sizeId = 'sedan' }: { sizeId?: string }) {
  const prices = usePrices();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {CATEGORIES.map((c, i) => {
        const list = servicesIn(c.id);
        const from = Math.min(...list.map((s) => prices.pkg(s.id, sizeId)));
        return (
          <div key={c.id}>
            <Link to={`${categoryHref(c.id)}?size=${sizeId}`} style={{ '--pkg': finishFor(list[0].id).rgb } as CSSProperties} className="pkg-card group flex h-full flex-col border-t-2 border-t-[rgb(var(--pkg))] p-5">
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-champagne-300/35 bg-champagne-300/10 transition-colors group-hover:bg-champagne-300/20">
                  <c.icon className="h-5 w-5 text-champagne-200" strokeWidth={1.6} />
                </span>
                <span className="font-display text-[15px] text-mist/60">0{i + 1}</span>
              </div>
              <p className="mt-4 eyebrow">{c.tagline}</p>
              <h3 className="mt-2 text-[24px] font-medium text-ivory">{c.label}</h3>
              <p className="mt-3 text-[15px] text-mist">{c.pickIf}.</p>
              <div className="mt-auto pt-4">
                <div className="hairline mb-4" />
                <p className="flex items-center justify-between text-[14px] text-mist">
                  <span>
                    {list.length} {list.length === 1 ? 'option' : 'options'}
                    {c.id === 'maintenance' ? ' + plans' : ''} &middot; from <span className="font-label text-champagne-200">${from}</span>{c.id === 'maintenance' ? '/visit' : ''}
                  </span>
                  <ArrowRight className="h-4 w-4 text-champagne-300 transition-transform group-hover:translate-x-1" />
                </p>
              </div>
            </Link>
          </div>
        );
      })}
    </div>
  );
}

export function PriceIndex({ sizeId = 'sedan' }: { sizeId?: string }) {
  const prices = usePrices();
  return (
    <section className="py-8">
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow="The full menu" title="Every package at a glance" intro="Starting prices for your selected vehicle, before tax. Tap any package for full details." />
        <Reveal className="surface p-6 sm:p-10">
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
            {CATEGORIES.map((c) => (
              <div key={c.id}>
                <Link to={`${categoryHref(c.id)}?size=${sizeId}`} className="group flex items-center gap-3">
                  <c.icon className="h-4 w-4 text-champagne-300" />
                  <span className="font-label text-[13px] uppercase tracking-[0.22em] text-champagne-200 group-hover:text-ivory">{c.label}</span>
                </Link>
                <div className="hairline mt-3" />
                <ul className="mt-2">
                  {servicesIn(c.id).map((s) => (
                    <li key={s.id}>
                      <Link to={`${categoryHref(c.id)}?size=${sizeId}#${s.id}`} className="group flex items-baseline gap-3 py-2.5">
                        <span className="text-[16px] text-ivory transition-colors group-hover:text-champagne-100">{s.name.replace('TWOFOLD ', '')}</span>
                        <span aria-hidden className="flex-1 translate-y-[-4px] border-b border-dotted border-champagne-300/25" />
                        <span className="font-display text-[19px] text-champagne-200">${prices.pkg(s.id, sizeId)}</span>
                      </Link>
                    </li>
                  ))}
                  {c.id === 'maintenance' &&
                    PLANS.map((p) => (
                      <li key={p.id}>
                        <Link to={`/memberships?size=${sizeId}#maintenance`} className="group flex min-w-0 flex-col gap-1 py-2.5">
                          <span className="text-[16px] text-ivory transition-colors group-hover:text-champagne-100">{p.name}</span>
                          <span className="max-w-full break-words font-display text-[19px] text-champagne-200">Routine Care standard: ${prices.pkg('second-nature', sizeId)}<span className="font-body text-[13px] text-mist">/visit before tax.</span></span>
                          <span className="max-w-full break-words text-[13px] leading-relaxed text-mist">Possible future eligible return rate: ${prices.member(sizeId)}/visit before tax, subject to owner approval and existing eligibility rules.</span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
