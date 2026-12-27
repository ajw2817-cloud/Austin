import { useState } from 'react';
import { ArrowRight, Info } from 'lucide-react';
import { VEHICLE_SIZES, type Category } from '@/data/catalog';
import { CATEGORIES, categoryHref, getCategory, servicesIn } from '@/data/categories';
import { PLANS } from '@/data/club';
import { Link, useLocation } from '@/lib/router';
import PageHero from '@/components/ui/PageHero';
import PackageCard from '@/components/ui/PackageCard';
import PlanCard from '@/components/ui/PlanCard';
import SizeSelector from '@/components/ui/SizeSelector';
import FinalCta from '@/components/ui/FinalCta';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';
import CompareTable from '@/components/services/CompareTable';
import PrecisionCompare from '@/components/services/PrecisionCompare';
import MembershipSpotlight from '@/components/club/MembershipSpotlight';
import { useSizePreference } from '@/lib/booking';

function CategoryNav({ active, sizeId }: { active: Category; sizeId: string }) {
  return (
    <nav aria-label="Service categories" className="sticky top-[76px] z-20 border-y border-champagne-300/15 bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-site items-center gap-2 overflow-x-auto px-5 py-3 sm:px-8">
        <Link to="/services" className="shrink-0 pr-3 font-label text-[12px] uppercase tracking-[0.2em] text-mist hover:text-ivory">All</Link>
        <span aria-hidden className="h-5 w-px shrink-0 bg-champagne-300/20" />
        {CATEGORIES.map((c) => {
          const on = c.id === active;
          return (
            <Link
              key={c.id}
              to={`${categoryHref(c.id)}?size=${sizeId}`}
              aria-current={on ? 'page' : undefined}
              className={`chip shrink-0 gap-2 ${on ? 'border-champagne-300/60 bg-champagne-300/15 text-champagne-100' : ''}`}
            >
              <c.icon className="h-4 w-4" />
              {c.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default function ServiceCategoryPage({ category }: { category: Category }) {
  const info = getCategory(category);
  const list = servicesIn(category);
  const { search } = useLocation();
  const [preferredSize, setPreferredSize] = useSizePreference();
  const [size, setSelectedSize] = useState(() => {
    const requested = new URLSearchParams(search).get('size');
    return VEHICLE_SIZES.some((vehicle) => vehicle.id === requested) ? requested! : preferredSize;
  });
  const setSize = (id: string) => { setSelectedSize(id); setPreferredSize(id); };
  const index = CATEGORIES.findIndex((c) => c.id === category);
  const next = CATEGORIES[(index + 1) % CATEGORIES.length];

  return (
    <>
      <PageHero eyebrow={`0${index + 1} / ${info.tagline}`} title={info.label} intro={info.intro}>
        <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-champagne-300/25 bg-ink/40 px-4 py-2 text-[14px] text-mist">
          <Info className="h-4 w-4 text-champagne-300" /> Best when: <span className="text-ivory">{info.pickIf.toLowerCase()}</span>
        </p>
      </PageHero>

      <CategoryNav active={category} sizeId={size} />

      <section className="px-5 pb-16 pt-12 sm:px-8">
        <div className="mx-auto max-w-site">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">{list.length} {list.length === 1 ? 'package' : 'packages'}</p>
              <p className="mt-2 text-[16px] text-mist">Prices update for your vehicle size. Open any card to see everything included.</p>
            </div>
            <SizeSelector value={size} onChange={setSize} />
          </div>
          <div className={`grid gap-6 ${list.length > 1 ? 'md:grid-cols-2' : 'mx-auto max-w-xl'} ${list.length > 2 ? 'xl:grid-cols-3' : ''}`}>
            {list.map((s, i) => (
              <Reveal key={s.id} delay={i * 80}>
                <PackageCard service={s} sizeId={size} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {list.length > 1 && (
        <section className="px-5 pb-20 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <SectionHeading eyebrow="Know before you book" title="What separates each package" />
            <CompareTable services={list} sizeId={size} />
          </div>
        </section>
      )}

      {category === 'inside-out' && <PrecisionCompare />}

      {category === 'maintenance' ? (
        <section className="px-5 pb-20 sm:px-8">
          <div className="mx-auto max-w-site">
            <SectionHeading eyebrow="Routine Care" title="Or put upkeep on a schedule" intro="Choose a rhythm and pay the member rate per visit. No subscription and no automatic billing." />
            <div className="grid gap-6 lg:grid-cols-3">
              {PLANS.map((p, i) => (
                <Reveal key={p.id} delay={i * 90}>
                  <PlanCard plan={p} featured={i === 1} sizeId={size} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <MembershipSpotlight sizeId={size} />
      )}

      <section className="px-5 pb-8 sm:px-8">
        <div className="mx-auto max-w-site">
          <Link to={`${categoryHref(next.id)}?size=${size}`} className="surface surface-hover group flex items-center justify-between gap-6 p-6 sm:p-8">
            <span>
              <span className="eyebrow">Next category</span>
              <span className="mt-2 block font-display text-[28px] text-ivory">{next.label}</span>
              <span className="text-[15px] text-mist">{next.pickIf}.</span>
            </span>
            <ArrowRight className="h-6 w-6 shrink-0 text-champagne-300 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
