import { Check, Minus } from 'lucide-react';
import type { Service } from '@/data/catalog';
import { FEATURES } from '@/data/categories';
import { usePrices } from '@/lib/prices';
import { Reveal } from '@/components/ui/Reveal';

export default function CompareTable({ services, sizeId }: { services: Service[]; sizeId: string }) {
  const prices = usePrices();
  const rows = FEATURES.filter((f) => services.some((s) => f.test(s)));
  const cols = `minmax(160px,1.2fr) repeat(${services.length}, minmax(120px,1fr))`;

  return (
    <Reveal className="surface overflow-x-auto">
      <div className="min-w-[560px]">
        <div className="grid border-b border-champagne-300/20 bg-ink/50" style={{ gridTemplateColumns: cols }}>
          <span className="px-5 py-5 font-label text-[12px] uppercase tracking-[0.2em] text-mist sm:px-7">Side by side</span>
          {services.map((s) => (
            <span key={s.id} className="border-l border-champagne-300/10 px-4 py-5 text-center">
              <span className="block font-label text-[16px] text-ivory">{s.name.replace('TWOFOLD ', '')}</span>
              <span className="mt-1 block font-display text-[26px] leading-none text-champagne-200">${prices.pkg(s.id, sizeId)}</span>
            </span>
          ))}
        </div>
        {rows.map((f) => (
          <div key={f.label} className="grid border-b border-champagne-300/[0.08] last:border-0" style={{ gridTemplateColumns: cols }}>
            <span className="px-5 py-4 text-[15px] text-ivory/90 sm:px-7">{f.label}</span>
            {services.map((s) => (
              <span key={s.id} className="flex items-center justify-center border-l border-champagne-300/10 py-4">
                {f.test(s) ? (
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-success-500/15"><Check className="h-3.5 w-3.5 text-success-300" aria-label="Included" /></span>
                ) : (
                  <Minus className="h-4 w-4 text-mist/40" aria-label="Not included" />
                )}
              </span>
            ))}
          </div>
        ))}
      </div>
    </Reveal>
  );
}
