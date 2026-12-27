import { useId, useState } from 'react';
import { CalendarClock, Check, ChevronDown, Crown, Gem, Info, Minus, ShieldCheck, Users } from 'lucide-react';
import type { Service } from '@/data/catalog';
import { EVERY_VISIT, getSize } from '@/data/catalog';
import { featuresOf, getCategory } from '@/data/categories';
import { SIZE_TIERS } from '@/data/prices';
import { usePrices } from '@/lib/prices';
import { Link } from '@/lib/router';
import { useActiveHoliday } from '@/lib/holidayTheme';
import { packageSkin } from '@/data/holidayPackages';
import { finishFor } from '@/data/packageFinishes';
import CountUp from './CountUp';
import HolidaySilhouette from './HolidaySilhouette';

function SpecRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[72px_minmax(0,1fr)] gap-4 sm:grid-cols-[88px_minmax(0,1fr)] border-t border-[rgb(var(--pkg)/0.12)] py-3.5 first:border-t-0">
      <dt className="pt-0.5 font-label text-[11px] uppercase tracking-[0.2em] text-[rgb(var(--pkg))]">{label}</dt>
      <dd className="text-[15px] leading-relaxed text-ivory/90">{children}</dd>
    </div>
  );
}

export default function PackageCard({ service, sizeId = 'sedan' }: { service: Service; sizeId?: string }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const size = getSize(sizeId);
  const prices = usePrices();
  const price = prices.pkg(service.id, size.id);
  const featured = !!service.recommended;
  const holiday = useActiveHoliday();
  const skin = packageSkin(holiday?.id, service.id);
  const SkinIcon = skin?.icon;
  const finish = finishFor(service.id);
  const premiumScope = service.scope.filter((group) => ['Upholstery care', 'Upgraded finishing'].includes(group.area)).flatMap((group) => [group.items[0], group.items[2]]).filter(Boolean);
  const highlights = finish.blackLabel ? premiumScope : service.highlights;

  return (
    <article
      id={service.id}
      data-finish={finish.no}
      style={{ '--pkg': finish.rgb } as React.CSSProperties}
      className={`pkg-card group/card relative flex h-full scroll-mt-28 flex-col overflow-hidden ${finish.blackLabel ? 'pkg-card-black' : ''} ${featured ? 'pkg-card-featured' : ''}`}
    >
      <div aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[rgb(var(--pkg))] to-transparent opacity-70" />
      {holiday && (
        <>
          <div aria-hidden className="holiday-card-wash pointer-events-none absolute inset-0" />
          <div aria-hidden className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[var(--holiday-accent-soft)] to-transparent" />
          <HolidaySilhouette
            holiday={holiday.id}
            className="pointer-events-none absolute -right-3 top-14 h-36 w-36 text-[var(--holiday-accent)] opacity-[0.13] transition-opacity duration-700 group-hover/card:opacity-[0.22] sm:h-40 sm:w-40"
          />
        </>
      )}

      <div className="relative flex flex-1 flex-col p-6 sm:p-8">
        <div className="package-heading">
        <div className="package-finish flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {finish.no && (
              <span className="font-display text-[30px] leading-none text-[rgb(var(--pkg)/0.85)]">{finish.no}</span>
            )}
            <span className="h-8 w-px bg-[rgb(var(--pkg)/0.3)]" aria-hidden />
            <span>
              <span className="block font-label text-[11px] uppercase tracking-[0.24em] text-mist">{getCategory(service.category).label}</span>
              <span className="mt-0.5 flex items-center gap-1.5 font-label text-[12px] uppercase tracking-[0.2em] text-[rgb(var(--pkg))]">
                <span className="h-2 w-2 rounded-full bg-[rgb(var(--pkg))] shadow-[0_0_10px_rgb(var(--pkg)/0.7)]" aria-hidden />
                {finish.name} finish
              </span>
            </span>
          </div>
          {featured && <span className="font-label text-[11px] uppercase tracking-[0.12em] text-[rgb(var(--pkg))]">Signature care</span>}
        </div>

        {skin && SkinIcon ? (
          <>
            <p className="mt-4 flex items-center gap-2 font-label text-[11px] uppercase tracking-[0.24em] text-[var(--holiday-accent)]">
              <SkinIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
              {skin.collection}
            </p>
            <h3 className="mt-2 font-display text-[30px] font-medium leading-[1.2] tracking-[-0.02em] text-ivory sm:text-[32px]">{skin.name}</h3>
            <p className="package-service-line mt-2 font-label text-[14px] leading-relaxed text-champagne-200">
              <span className="package-service-name">{service.name}</span> <span className="package-subtitle text-mist">&middot; {service.subtitle}</span>
            </p>
          </>
        ) : (
          <>
            <h3 className="package-service-name mt-6 font-display text-[30px] font-medium leading-[1.2] tracking-[-0.02em] text-ivory sm:text-[32px]">{service.name}</h3>
            <p className="mt-2 font-label text-[14px] leading-relaxed text-champagne-200">{service.subtitle}</p>
          </>
        )}

        </div>
        <div className="package-price relative mt-8 rounded-2xl border border-[rgb(var(--pkg)/0.22)] bg-gradient-to-br from-[rgb(var(--pkg)/0.08)] to-ink/30 p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-label text-[11px] uppercase tracking-[0.22em] text-mist/80">From</p>
              <p className="mt-1 font-display text-[40px] leading-[1.1] tracking-[-0.025em] tabular-nums sm:text-[46px]">
                <span className="gilded"><CountUp value={price} /></span>
              </p>
            </div>
            <div className="pb-1 text-right text-[13px] leading-snug text-mist">
              <span className="block font-label text-ivory">{size.label}</span>
              before tax
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[rgb(var(--pkg)/0.12)] pt-4 text-[14px] text-mist">
            <span className="inline-flex items-center gap-2"><Users className="h-4 w-4 text-[rgb(var(--pkg))]" /> 2 detailers</span>
            <span className="text-ivory/90">{service.hasInterior && service.hasExterior ? 'Inside & out' : service.hasInterior ? 'Interior care' : 'Exterior care'}</span>
          </div>
        </div>

        <div className="package-copy mt-8 rounded-xl">
        <dl>
          <SpecRow label="Best for">{service.bestFor}</SpecRow>
        </dl>

        <div className="hairline mt-2" />
        <p className="mt-5 font-label text-[11px] uppercase tracking-[0.2em] text-mist">What you will notice</p>
        <ul className="mt-4 space-y-3">
          {highlights.slice(0, 4).map((h) => (
            <li key={h} className="flex gap-3 text-[15px] leading-relaxed text-ivory">
              <Check className="mt-1 h-4 w-4 shrink-0 text-[rgb(var(--pkg))]" />
              {h}
            </li>
          ))}
        </ul>

        <p className="mt-6 border-l border-[rgb(var(--pkg)/0.45)] pl-4 text-[14px] leading-relaxed italic text-mist">{service.difference}</p>

        {service.confirmFirst && (
          <p className="mt-4 flex gap-2 rounded-xl bg-warning-500/10 p-3 text-[14px] text-warning-300">
            <Info className="mt-0.5 h-4 w-4 shrink-0" /> {service.confirmFirst}
          </p>
        )}

        </div>
        <div className="mt-auto pt-7">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={detailsId}
            className="flex w-full items-center justify-between border-t border-[rgb(var(--pkg)/0.15)] py-4 font-label text-[15px] text-champagne-200 transition-colors hover:text-ivory"
          >
            {open ? 'Hide the full list' : 'See everything included'}
            <span className={`grid h-7 w-7 place-items-center rounded-full border border-[rgb(var(--pkg)/0.35)] transition-transform duration-[180ms] motion-reduce:transition-none ${open ? 'rotate-180 bg-[rgb(var(--pkg)/0.1)]' : ''}`}>
              <ChevronDown className="h-4 w-4" />
            </span>
          </button>
          <div
            id={detailsId}
            aria-hidden={!open}
            className={`grid transition-[grid-template-rows,opacity] duration-[180ms] ease-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
          >
            <div className="overflow-hidden">
              <div className="pb-6">
                <dl className="mb-5">
                  <SpecRow label="Covers">{featuresOf(service).join(' · ')}</SpecRow>
                </dl>
                {highlights.length > 4 && <p className="mb-5 text-[15px] text-ivory">{highlights.slice(4).join(' · ')}</p>}
                <p className="mb-5 text-[16px] italic text-mist">{service.message}</p>
                <div className="mb-3 rounded-2xl border border-[rgb(var(--pkg)/0.15)] bg-ink/30 p-4">
                  {finish.blackLabel && <p className="mb-4 text-[14px] leading-relaxed text-mist">{service.highlights.join(' · ')}</p>}
                  <p className="mb-3 font-label text-[12px] uppercase tracking-[0.2em] text-mist">Price by vehicle size, before tax</p>
                  <dl className="grid grid-cols-3 gap-2">
                    {SIZE_TIERS.map((t) => (
                      <div key={t.id} className={`rounded-xl border px-2 py-2 sm:px-3 ${t.id === size.tier ? 'border-[rgb(var(--pkg)/0.55)] bg-[rgb(var(--pkg)/0.1)]' : 'border-[rgb(var(--pkg)/0.12)]'}`}>
                        <dt className="text-[12px] text-mist">{t.label}</dt>
                        <dd className="font-display text-[18px] text-ivory">${prices.tier(service.id, t.id)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="rounded-2xl border border-[rgb(var(--pkg)/0.2)] bg-[rgb(var(--pkg)/0.05)] p-4">
                  <p className="mb-1 flex items-center justify-between font-label text-[12px] uppercase tracking-[0.2em] text-[rgb(var(--pkg))]">
                    The full scope of work <span className="text-mist/70">{service.includes.length}</span>
                  </p>
                  {service.scope.map((g) => (
                    <div key={g.area} className="mt-3 border-t border-[rgb(var(--pkg)/0.12)] pt-3 first:mt-2 first:border-t-0 first:pt-0">
                      <p className="mb-2 font-label text-[11px] uppercase tracking-[0.2em] text-champagne-300/80">{g.area}</p>
                      <ul className="space-y-2">
                        {g.items.map((i) => (
                          <li key={i} className="flex gap-3 text-[15px] text-ivory">
                            <Check className="mt-1 h-4 w-4 shrink-0 text-[rgb(var(--pkg))]" /> {i}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-2xl border border-[rgb(var(--pkg)/0.12)] bg-ink/25 p-4">
                  <p className="mb-3 font-label text-[12px] uppercase tracking-[0.2em] text-mist">Not included</p>
                  <ul className="space-y-2">
                    {service.notIncluded.map((i) => (
                      <li key={i} className="flex gap-3 text-[15px] text-mist">
                        <Minus className="mt-1 h-4 w-4 shrink-0 text-mist/60" /> {i}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-3 rounded-2xl border border-champagne-300/20 bg-champagne-300/[0.05] p-4">
                  <p className="mb-3 flex items-center gap-2 font-label text-[12px] uppercase tracking-[0.2em] text-champagne-200">
                    <Gem className="h-3.5 w-3.5" /> What your price covers
                  </p>
                  <ul className="space-y-2">
                    {service.value.map((v) => (
                      <li key={v} className="flex gap-3 text-[15px] text-ivory/90">
                        <span className="mt-2.5 h-px w-3 shrink-0 bg-champagne-300/70" /> {v}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="mt-3 flex gap-3 rounded-2xl border border-[rgb(var(--pkg)/0.12)] bg-ink/25 p-4 text-[15px] text-mist">
                  <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-champagne-300" />
                  <span><span className="font-label text-ivory">How long it lasts. </span>{service.results}</span>
                </p>
                <div className="mt-3 rounded-2xl border border-[rgb(var(--pkg)/0.12)] bg-ink/25 p-4">
                  <p className="mb-3 flex items-center gap-2 font-label text-[12px] uppercase tracking-[0.2em] text-mist">
                    <ShieldCheck className="h-3.5 w-3.5 text-champagne-300" /> Every TWOFOLD visit
                  </p>
                  <ul className="space-y-2">
                    {EVERY_VISIT.map((v) => (
                      <li key={v} className="flex gap-3 text-[14px] text-mist">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-champagne-300/80" /> {v}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <Link to={`/book?package=${service.id}&size=${size.id}`} className="btn-primary w-full">
            Choose This Detail
          </Link>
          {service.category !== 'maintenance' && (
            <Link
              to={`/memberships?size=${size.id}#maintenance`}
              className="group mt-3 flex items-center justify-center gap-2 rounded-full py-2 text-[14px] text-mist transition-colors hover:text-ivory"
            >
              <Crown className="h-4 w-4 text-champagne-300" />
              Keep it this way with eligible Routine Care at <span className="font-label text-champagne-200 group-hover:text-champagne-100">${prices.member(size.id)}/visit</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
