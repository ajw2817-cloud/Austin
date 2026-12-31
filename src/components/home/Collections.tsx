import { Translate } from '@/lib/language';
import { useState } from 'react';
import { Car, Clock3, PawPrint, RefreshCw, Trophy, Users, type LucideIcon } from 'lucide-react';
import { COLLECTIONS, type Collection } from '@/data/collections';
import { getService } from '@/data/catalog';
import { PLANS } from '@/data/club';
import PackageCard from '@/components/ui/PackageCard';
import PlanCard from '@/components/ui/PlanCard';
import SizeSelector from '@/components/ui/SizeSelector';
import { Reveal } from '@/components/ui/Reveal';

const ICONS: Record<Collection['icon'], LucideIcon> = { car: Car, users: Users, paw: PawPrint, trophy: Trophy, refresh: RefreshCw };

export default function Collections({ size, onSizeChange }: { size: string; onSizeChange: (id: string) => void }) {
  const [collectionId, setCollectionId] = useState(COLLECTIONS[0].id);
  const [choiceIndex, setChoiceIndex] = useState(0);

  const collection = COLLECTIONS.find((c) => c.id === collectionId) ?? COLLECTIONS[0];
  const choice = collection.choices[choiceIndex] ?? collection.choices[0];
  const services = choice.serviceIds.map((id) => getService(id)).filter((s): s is NonNullable<typeof s> => Boolean(s));
  const plans = (choice.planIds ?? []).map((id) => PLANS.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const pick = (id: string) => {
    setCollectionId(id);
    setChoiceIndex(0);
  };

  return (
    <Translate>
    <section id="collections" className="collection-entry scroll-mt-20 px-5 pb-16 pt-4 sm:px-8 sm:pb-24 sm:pt-8">
      <div className="mx-auto max-w-site">
        <Reveal className="mb-3 sm:mb-6">
          <p className="eyebrow">Care collections</p>
          <h2 className="mt-2 text-[24px] font-medium leading-[1.2] text-ivory sm:text-[36px]">Considered care. Clearly chosen.</h2>
        </Reveal>

        <Reveal>
          <div role="tablist" aria-label="Care collections" className="collection-tabs -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:justify-start sm:px-0">
            {COLLECTIONS.map((c) => {
              const Icon = ICONS[c.icon];
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={c.id === collection.id}
                  onClick={() => pick(c.id)}
                  onFocus={(event) => event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })}
                  className="chip shrink-0 !px-4 !py-2 !text-[14px]"
                >
                  <Icon className="h-4 w-4" /> {c.name}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div key={collection.id} className="finder-step mt-2 sm:mt-4">
          <details className="mb-2 text-[13px] leading-relaxed text-mist sm:hidden">
            <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-ivory">About {collection.name} <span aria-hidden>+</span></summary>
            <p className="pb-2">{collection.intro}</p>
          </details>
          <p className="hidden max-w-3xl text-[15px] leading-relaxed text-mist sm:block">{collection.intro}</p>

          {collection.choices.length > 1 && (
            <div role="tablist" aria-label={`${collection.name} options`} className="mt-2 flex flex-wrap gap-2 sm:mt-4">
              {collection.choices.map((c, i) => (
                <button key={c.label} type="button" role="tab" aria-selected={i === choiceIndex} onClick={() => setChoiceIndex(i)} className="chip">
                  {c.label}
                </button>
              ))}
            </div>
          )}

          {services.length + plans.length > 0 && (
            <div className="mt-2 sm:mt-4">
              <SizeSelector value={size} onChange={onSizeChange} compact illustrated />
            </div>
          )}

          <div key={`${collection.id}-${choiceIndex}`} className={`finder-step mt-4 grid gap-6 lg:gap-8 sm:mt-6 ${services.length + plans.length >= 3 ? 'lg:grid-cols-3' : 'mx-auto max-w-4xl lg:max-w-[904px]'} md:grid-cols-2`}>
            {services.map((s) => (
              <PackageCard key={s.id} service={s} sizeId={size} />
            ))}
            {plans.map((p, i) => (
              <PlanCard key={p.id} plan={p} featured={i === 1} sizeId={size} />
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
    </Translate>
  );
}
