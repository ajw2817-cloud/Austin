import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { getService, getSize } from '@/data/catalog';
import { money, type EstimateLine, type PriceBook } from '@/lib/pricing';
import { usePrices } from '@/lib/prices';
import { Link } from '@/lib/router';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';

interface Comparison {
  name: string;
  pkg: number;
  lines: EstimateLine[];
  why: string;
  to: string;
  equivalent: boolean;
}

const short = (id: string) => getService(id)?.name ?? '';

function comparisons(book: PriceBook, sizeId: string): Comparison[] {
  const from = (id: string) => book.pkg(id, sizeId);
  return [
    {
      name: short('precision'),
      pkg: from('precision'),
      lines: [
        { label: short('first-impression'), amount: from('first-impression') },
        { label: short('cabin-refresh'), amount: from('cabin-refresh') },
      ],
      why: 'One visit, one setup, inside and out. Both halves finished together and checked by both of us before we leave.',
      to: '/services/inside-out#precision',
      equivalent: false,
    },
    {
      name: short('precision-plus'),
      pkg: from('precision-plus'),
      lines: [
        { label: short('precision'), amount: from('precision') },
        { label: 'Extensive Upholstery Extraction (starting)', amount: book.addon('upholstery') ?? 0 },
        { label: 'Targeted Stain Extraction (starting)', amount: book.addon('stain') ?? 0 },
      ],
      why: 'Upgraded finishing with upholstery extraction and targeted stain care, subject to owner confirmation of equipment readiness and fabric suitability.',
      to: '/services/inside-out#precision-plus',
      equivalent: false,
    },
    {
      name: 'Routine Care',
      pkg: book.member(sizeId),
      lines: [{ label: `${short('second-nature')}, standard rate`, amount: from('second-nature') }],
      why: 'The same Maintenance Detail on a schedule you choose, at the member rate. Pay per visit, no subscription.',
      to: '/memberships#maintenance',
      equivalent: true,
    },
  ];
}

const totalOf = (c: Comparison) => Math.round(c.lines.reduce((s, l) => s + l.amount, 0) * 100) / 100;

export default function ValueCompare({ sizeId }: { sizeId: string }) {
  const prices = usePrices();
  const sizeLabel = getSize(sizeId).label;
  const COMPARISONS = comparisons(prices, sizeId);
  const [active, setActive] = useState(0);
  const c = COMPARISONS[active] ?? COMPARISONS[0];
  const separate = totalOf(c);
  const saved = c.equivalent ? Math.max(0, Math.round((separate - c.pkg) * 100) / 100) : 0;

  return (
    <section className="px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-site">
        <SectionHeading
          eyebrow="Honest value"
          title="Packages that add up"
          intro="Compare starting prices for your selected vehicle. Package scope can differ from separate services; maintenance savings apply only to qualifying visits."
        />
        <Reveal className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <div role="tablist" aria-label="Compare packages" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {COMPARISONS.map((item, i) => {
              const s = item.equivalent ? Math.max(0, Math.round((totalOf(item) - item.pkg) * 100) / 100) : 0;
              const on = i === active;
              return (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="value-receipt"
                  onClick={() => setActive(i)}
                  className={`surface surface-hover group flex items-center justify-between gap-4 p-5 text-left ${on ? 'surface-active' : ''}`}
                >
                  <span className="flex min-w-0 items-center gap-4">
                    <span>
                      <span className="block font-label text-[18px] text-ivory">{item.name}</span>
                      <span className="block text-[14px] text-mist">{money(item.pkg)} · {sizeLabel}{item.equivalent ? ' / visit' : ''}</span>
                    </span>
                  </span>
                  <span className={`rounded-full px-3 py-1 font-label text-[13px] transition-colors ${on ? 'bg-champagne-300 text-ink' : 'border border-champagne-300/30 text-champagne-200'}`}>
                    {s > 0 ? `Save ${money(s)}` : 'Compare'}
                  </span>
                </button>
              );
            })}
          </div>

          <div id="value-receipt" role="tabpanel" className="signature-panel relative overflow-hidden p-6 sm:p-10">
            <div key={active} className="anim-fade-up relative">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="eyebrow">Selected-vehicle value comparison</p>
                  <h3 className="mt-3 text-[32px] font-medium leading-tight text-ivory sm:text-[38px]">{c.name}</h3>
                </div>
              </div>
              <p className="mt-4 max-w-lg text-[16px] text-mist">{c.why}</p>

              <p className="mt-8 font-label text-[12px] uppercase tracking-[0.2em] text-mist/80">Reference starting prices</p>
              <ul className="mt-3 space-y-3">
                {c.lines.map((l) => (
                  <li key={l.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 border-b border-champagne-300/10 pb-3 text-[15px]">
                    <span className={l.amount < 0 ? 'text-success-300' : 'text-ivory/90'}>{l.label}</span>
                    <span className={`text-right font-label tabular-nums ${l.amount < 0 ? 'text-success-300' : 'text-ivory'}`}>{l.amount < 0 ? `-${money(-l.amount)}` : money(l.amount)}</span>
                  </li>
                ))}
                <li className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 pt-3 text-[15px]">
                  <span className="text-mist">Reference total</span>
                  <span className="text-right font-label text-mist tabular-nums">{money(separate)}</span>
                </li>
              </ul>

              <div className="mt-8 rounded-2xl border border-champagne-300/25 bg-ink/60 p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="font-label text-[12px] uppercase tracking-[0.2em] text-champagne-300">{c.equivalent ? 'As a Routine Care member' : 'As one TWOFOLD package'}</p>
                    <p className="mt-3 font-display text-[40px] leading-none tabular-nums sm:text-[48px]">
                      <span className="text-ivory">{money(c.pkg)}</span>
                      {c.equivalent && <span className="font-body text-[16px] text-mist">/visit</span>}
                    </p>
                  </div>
                  <p className="pb-1 text-right font-label text-[18px] text-champagne-100">
                    {saved > 0 ? `${money(saved)} less per eligible visit` : 'Not identical in scope'}
                  </p>
                </div>
                <p className="mt-5 border-t border-champagne-300/15 pt-4 text-[13px] leading-relaxed text-mist">{c.equivalent ? 'The same Maintenance Detail; qualifying rate requires owner review.' : 'Reference services differ from this package; their total is not a savings claim.'} This is a comparison, not a transaction receipt or approved quote.</p>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                <p className="flex items-center gap-2 text-[13px] text-mist/80">
                  <Check className="h-4 w-4 text-success-300" /> {sizeLabel} starting prices before tax{c.equivalent ? ', per visit' : '; reference services are not identical in scope'}. Final price is confirmed after we review your vehicle.
                </p>
                <Link to={c.to.replace('#', `?size=${getSize(sizeId).id}#`)} className="btn-primary">
                  View {c.name} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
