import { Check, Minus } from 'lucide-react';
import { getAddon, getService, getSize } from '@/data/catalog';
import { usePrices } from '@/lib/prices';
import { Link } from '@/lib/router';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';

export default function PrecisionCompare({ sizeId }: { sizeId: string }) {
  const prices = usePrices();
  const size = getSize(sizeId);
  const base = getService('precision');
  const plus = getService('precision-plus');
  if (!base || !plus) return null;

  const rows = Array.from(new Set([...base.includes, ...plus.includes]));
  const extras = plus.includedAddons.map((id) => getAddon(id)).filter((a): a is NonNullable<typeof a> => Boolean(a));
  const extrasValue = extras.reduce((sum, a) => sum + (prices.addon(a.id) ?? 0), 0);
  const basePrice = prices.pkg(base.id, size.id);
  const plusPrice = prices.pkg(plus.id, size.id);

  return (
    <section className="px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          eyebrow="Side by side"
          title="Full Detail or Precision Plus?"
          intro={`Precision Plus adds ${extras.map((e) => e.name.toLowerCase()).join(' and ')} (from $${extrasValue} on their own) plus upgraded finishing, for $${plusPrice - basePrice} more on your ${size.label.toLowerCase()}, before tax.`}
        />
        <Reveal className="surface surface-solid overflow-x-auto">
          <table className="w-full min-w-[520px] text-left">
            <thead>
              <tr className="border-b border-champagne-300/20">
                <th scope="col" className="p-5 font-label text-[14px] font-normal uppercase tracking-[0.16em] text-mist">Included</th>
                <th scope="col" className="p-5 text-center">
                  <span className="block font-display text-[20px] text-ivory">{base.name}</span>
                  <span className="font-label text-[15px] text-champagne-200">${basePrice}</span>
                </th>
                <th scope="col" className="bg-champagne-300/5 p-5 text-center">
                  <span className="block font-display text-[20px] text-ivory">Precision Plus</span>
                  <span className="font-label text-[15px] text-champagne-200">${plusPrice}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r} className="border-b border-champagne-300/10">
                  <th scope="row" className="p-4 pl-5 text-[15px] font-normal text-ivory">{r}</th>
                  <td className="p-4 text-center">{base.includes.includes(r) ? <Check className="mx-auto h-5 w-5 text-champagne-300" aria-label="Included" /> : <Minus className="mx-auto h-5 w-5 text-mist/40" aria-label="Not included" />}</td>
                  <td className="bg-champagne-300/5 p-4 text-center">{plus.includes.includes(r) ? <Check className="mx-auto h-5 w-5 text-champagne-300" aria-label="Included" /> : <Minus className="mx-auto h-5 w-5 text-mist/40" aria-label="Not included" />}</td>
                </tr>
              ))}
              <tr>
                <td className="p-5" />
                <td className="p-5 text-center"><Link to={`/book?package=precision&size=${size.id}`} className="btn-ghost !min-h-[44px]">Choose</Link></td>
                <td className="bg-champagne-300/5 p-5 text-center"><Link to={`/book?package=precision-plus&size=${size.id}`} className="btn-primary !min-h-[44px]">Choose</Link></td>
              </tr>
            </tbody>
          </table>
        </Reveal>
      </div>
    </section>
  );
}
