import { useState } from 'react';
import { Car, Clock3, PawPrint, RefreshCw, Trophy, Users, type LucideIcon } from 'lucide-react';
import { COLLECTIONS, type Collection } from '@/data/collections';
import { getService } from '@/data/catalog';
import { PLANS } from '@/data/club';
import PackageCard from '@/components/ui/PackageCard';
import PlanCard from '@/components/ui/PlanCard';
import SizeSelector from '@/components/ui/SizeSelector';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';
import { useSizePreference } from '@/lib/booking';

const ICONS: Record<Collection['icon'], LucideIcon> = { car: Car, users: Users, paw: PawPrint, trophy: Trophy, refresh: RefreshCw };

export default function Collections() {
  const [collectionId, setCollectionId] = useState(COLLECTIONS[0].id);
  const [choiceIndex, setChoiceIndex] = useState(0);
  const [size, setSize] = useSizePreference();

  const collection = COLLECTIONS.find((c) => c.id === collectionId) ?? COLLECTIONS[0];
  const choice = collection.choices[choiceIndex] ?? collection.choices[0];
  const services = choice.serviceIds.map((id) => getService(id)).filter((s): s is NonNullable<typeof s> => Boolean(s));
  const plans = (choice.planIds ?? []).map((id) => PLANS.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const pick = (id: string) => {
    setCollectionId(id);
    setChoiceIndex(0);
  };

  return (
    <section id="collections" className="scroll-mt-20 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-site">
        <SectionHeading
          eyebrow="Care collections"
          title="Choose care built around your life"
          intro="Every starting price is shown up front. Pick your vehicle size and the price updates instantly."
        />

        <Reveal>
          <div role="tablist" aria-label="Care collections" className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
            {COLLECTIONS.map((c) => {
              const Icon = ICONS[c.icon];
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={c.id === collection.id}
                  onClick={() => pick(c.id)}
                  className="chip shrink-0 !px-5 !py-3 !text-[16px]"
                >
                  <Icon className="h-4 w-4" /> {c.name}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div key={collection.id} className="anim-fade-up mt-10">
          <p className="mx-auto max-w-2xl text-center text-mist">{collection.intro}</p>

          {collection.choices.length > 1 && (
            <div role="tablist" aria-label={`${collection.name} options`} className="mt-8 flex flex-wrap justify-center gap-2">
              {collection.choices.map((c, i) => (
                <button key={c.label} type="button" role="tab" aria-selected={i === choiceIndex} onClick={() => setChoiceIndex(i)} className="chip">
                  {c.label}
                </button>
              ))}
            </div>
          )}

          {services.length > 0 && (
            <div className="mt-8">
              <SizeSelector value={size} onChange={setSize} />
            </div>
          )}

          <div key={`${collection.id}-${choiceIndex}`} className={`anim-fade-up mt-10 grid gap-6 ${services.length + plans.length >= 3 ? 'lg:grid-cols-3' : 'mx-auto max-w-4xl'} md:grid-cols-2`}>
            {services.map((s) => (
              <PackageCard key={s.id} service={s} sizeId={size} />
            ))}
            {plans.map((p, i) => (
              <PlanCard key={p.id} plan={p} featured={i === 1} />
            ))}
          </div>

          {collection.comingSoon && (
            <p className="mx-auto mt-10 flex max-w-2xl items-center justify-center gap-3 rounded-full border border-champagne-300/25 bg-ink/50 px-6 py-4 text-center text-[15px] text-mist">
              <Clock3 className="h-4 w-4 shrink-0 text-champagne-300" /> {collection.comingSoon}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
