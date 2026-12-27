import { useState } from 'react';
import { ArrowRight, Bug, CloudLightning, Flower2, Plane, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { getService, getSize } from '@/data/catalog';
import { usePrices } from '@/lib/prices';
import { serviceHref } from '@/data/categories';
import { Link } from '@/lib/router';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';

interface Season {
  id: string;
  name: string;
  months: number[];
  icon: LucideIcon;
  threat: string;
  effect: string;
  serviceId: string;
}

const SEASONS: Season[] = [
  {
    id: 'pollen',
    name: 'Pollen season',
    months: [1, 2, 3, 4],
    icon: Flower2,
    threat: 'Oak pollen settles as a yellow film',
    effect: 'It scratches when wiped dry, clogs window cowls and works its way into cabin vents.',
    serviceId: 'first-impression',
  },
  {
    id: 'lovebugs',
    name: 'Lovebug flights',
    months: [5, 9],
    icon: Bug,
    threat: 'Acidic bug residue on the nose and mirrors',
    effect: 'Left in the sun, it can etch clear coat within days. A fresh sealant makes removal far gentler.',
    serviceId: 'first-impression',
  },
  {
    id: 'sun',
    name: 'Peak sun and storms',
    months: [6, 7, 8],
    icon: Sun,
    threat: 'Cabins pass 140°F, afternoon rain leaves spots',
    effect: 'Heat dries dashboards and leather while hard-water spots bake onto glass and paint.',
    serviceId: 'cabin-refresh',
  },
  {
    id: 'storms',
    name: 'Late storm season',
    months: [10],
    icon: CloudLightning,
    threat: 'Debris, sap and standing water',
    effect: 'Storm grime and damp floor mats invite odor. A full reset keeps the car ready to go.',
    serviceId: 'precision',
  },
  {
    id: 'holidays',
    name: 'Holiday travel',
    months: [11, 12],
    icon: Plane,
    threat: 'Family in town, long drives ahead',
    effect: 'Back seats, sand from the coast and snacks on the road. Start the season guest-ready.',
    serviceId: 'precision-plus',
  },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const seasonFor = (m: number) => SEASONS.find((s) => s.months.includes(m)) ?? SEASONS[0];

export default function FloridaSeasons({ sizeId }: { sizeId: string }) {
  const today = new Date().getMonth() + 1;
  const prices = usePrices();
  const size = getSize(sizeId);
  const [month, setMonth] = useState(today);
  const season = seasonFor(month);
  const service = getService(season.serviceId);
  const Icon = season.icon;

  return (
    <section className="px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-site">
        <SectionHeading
          eyebrow="Built for Polk County"
          title="Your car lives in Florida. We plan for it."
          intro="Sun, pollen, lovebugs and storms each leave a different mark. Tap a month to see what your vehicle is up against and how we would care for it."
        />
        <Reveal>
          <div role="radiogroup" aria-label="Month" className="grid grid-cols-6 gap-2 sm:grid-cols-12">
            {MONTHS.map((label, i) => {
              const m = i + 1;
              const on = m === month;
              const same = seasonFor(m).id === season.id;
              return (
                <button
                  key={label}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setMonth(m)}
                  className={`relative rounded-xl border py-3 font-label text-[14px] transition-all duration-300 ${
                    on
                      ? 'border-champagne-300 bg-champagne-300 text-ink'
                      : same
                        ? 'border-champagne-300/40 bg-champagne-300/10 text-champagne-100'
                        : 'border-champagne-300/15 text-mist hover:border-champagne-300/40 hover:text-ivory'
                  }`}
                >
                  {label}
                  {m === today && (
                    <>
                      <span aria-hidden className={`absolute left-1/2 top-1.5 h-1 w-1 -translate-x-1/2 rounded-full ${on ? 'bg-ink' : 'bg-success-300'}`} />
                      <span className="sr-only"> (this month)</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <div className="surface mt-6 overflow-hidden">
            <div key={season.id} className="anim-fade-up grid gap-8 p-7 sm:p-10 md:grid-cols-[auto_1fr_auto] md:items-center">
              <span className="grid h-20 w-20 place-items-center rounded-full border border-champagne-300/30 bg-ink/60">
                <Icon className="h-9 w-9 text-champagne-200" strokeWidth={1.4} />
              </span>
              <div>
                <p className="eyebrow">{month === today ? 'Right now in Lakeland' : MONTHS[month - 1]} &middot; {season.name}</p>
                <h3 className="mt-3 text-[26px] font-medium leading-tight text-ivory sm:text-[30px]">{season.threat}</h3>
                <p className="mt-3 max-w-xl text-[16px] text-mist">{season.effect}</p>
              </div>
              {service && (
                <Link to={serviceHref(service, size.id)} className="surface surface-hover group block min-w-[220px] p-5">
                  <span className="block font-label text-[12px] uppercase tracking-[0.2em] text-mist/80">We would suggest</span>
                  <span className="mt-2 block font-label text-[18px] text-ivory">{service.name.replace('TWOFOLD ', '')}</span>
                  <span className="mt-1 flex items-center justify-between text-[15px] text-champagne-200">
                    ${prices.pkg(service.id, size.id)} · {size.label}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
