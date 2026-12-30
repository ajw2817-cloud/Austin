import { Translate } from '@/lib/language';
import { radioKeyboard } from '@/components/book/radioKeyboard';
import { useState } from 'react';
import { Check, Minus, Star } from 'lucide-react';
import type { Category } from '@/data/catalog';
import { CATEGORIES, featuresOf, servicesIn } from '@/data/categories';
import { getService } from '@/data/catalog';
import { usePrices } from '@/lib/prices';

interface Props {
  packageId: string;
  sizeId: string;
  onChange: (id: string) => void;
  error?: string;
}

export default function PackagePicker({ packageId, sizeId, onChange, error }: Props) {
  const prices = usePrices();
  const [category, setCategory] = useState<Category>(getService(packageId)?.category ?? 'inside-out');
  const list = servicesIn(category);
  const active = CATEGORIES.find((c) => c.id === category);

  return (
    <Translate>
    <div>
      <p className="field-label">1. What does your vehicle need?</p>
      <div role="tablist" aria-label="Type of detail" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CATEGORIES.map((c) => {
          const on = c.id === category;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setCategory(c.id)}
              className={`group flex flex-col items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-300 ${
                on ? 'border-champagne-300/70 bg-champagne-300/[0.12] shadow-[0_0_0_1px_rgba(221,187,110,0.25)]' : 'border-champagne-300/15 bg-ink/40 hover:border-champagne-300/40'
              }`}
            >
              <c.icon className={`h-5 w-5 ${on ? 'text-champagne-200' : 'text-mist group-hover:text-champagne-200'}`} strokeWidth={1.6} />
              <span className="font-label text-[15px] leading-tight text-ivory">{c.label}</span>
            </button>
          );
        })}
      </div>
      {active && <p className="mt-3 text-[14px] text-mist">{active.intro}</p>}

      <p className="field-label mt-8">2. Choose your package</p>
      <div role="radiogroup" aria-label="Detail package" className="grid gap-3">
        {list.map((s) => {
          const selected = packageId === s.id;
          const features = featuresOf(s);
          return (
            <div key={s.id} className={`surface overflow-hidden transition-all duration-300 ${selected ? 'surface-active' : 'surface-hover'}`}>
              <button type="button" role="radio" {...radioKeyboard(list.map(item => item.id), packageId, s.id)} aria-describedby={error ? 'package-error' : undefined} aria-invalid={!!error} aria-checked={selected} onClick={() => onChange(s.id)} className="flex w-full items-start gap-4 p-5 text-left">
                <span className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors ${selected ? 'border-champagne-300 bg-champagne-300' : 'border-champagne-300/40'}`}>
                  {selected && <Check className="h-3 w-3 text-ink" strokeWidth={3} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 font-label text-[18px] text-ivory">
                    {s.name.replace('TWOFOLD ', '')}
                    {s.badge && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-champagne-300/15 px-2 py-0.5 text-[11px] uppercase tracking-[0.14em] text-champagne-100">
                        <Star className="h-3 w-3" /> {s.badge}
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-[14px] text-mist">{s.subtitle}</span>
                  <span className="mt-3 flex flex-wrap gap-1.5">
                    {features.map((f) => (
                      <span key={f} className="rounded-full border border-champagne-300/15 bg-ink/40 px-2.5 py-1 text-[12px] text-ivory/80">{f}</span>
                    ))}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-display text-[28px] leading-none text-champagne-100">${prices.pkg(s.id, sizeId)}</span>
                  <span className="mt-1 block text-[12px] text-mist">before tax</span>
                </span>
              </button>

              <div className={`grid transition-[grid-template-rows] duration-[180ms] ease-out motion-reduce:transition-none ${selected ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                  <div className="border-t border-champagne-300/15 px-5 pb-6 pt-5">
                    <p className="text-[15px] text-ivory"><span className="font-label text-champagne-200">Best for:</span> {s.bestFor}</p>
                    <div className="mt-5 grid gap-5 md:grid-cols-[1.4fr_1fr]">
                      <div className="rounded-xl border border-success-500/25 bg-success-500/[0.06] p-4">
                        <p className="font-label text-[12px] uppercase tracking-[0.2em] text-success-300">What you get</p>
                        <div className="mt-3 grid gap-4 sm:grid-cols-2">
                          {s.scope.map((g) => (
                            <div key={g.area}>
                              <p className="mb-2 font-label text-[11px] uppercase tracking-[0.18em] text-champagne-300/80">{g.area}</p>
                              <ul className="grid gap-2 text-[14px] text-ivory/90">
                                {g.items.map((x) => (
                                  <li key={x} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-success-300" />{x}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-xl border border-champagne-300/15 bg-ink/40 p-4">
                        <p className="font-label text-[12px] uppercase tracking-[0.2em] text-mist">Not in this package</p>
                        <ul className="mt-3 grid gap-2 text-[14px] text-mist">
                          {s.notIncluded.map((x) => (
                            <li key={x} className="flex gap-2"><Minus className="mt-0.5 h-4 w-4 shrink-0 text-mist/60" />{x}</li>
                          ))}
                        </ul>
                        <p className="mt-5 font-label text-[12px] uppercase tracking-[0.2em] text-champagne-200">Why it is priced this way</p>
                        <ul className="mt-3 grid gap-2 text-[14px] text-ivory/85">
                          {s.value.map((x) => (
                            <li key={x} className="flex gap-2"><span className="mt-2 h-px w-3 shrink-0 bg-champagne-300/70" />{x}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <p className="mt-4 text-[14px] text-mist"><span className="font-label text-ivory">Good to know:</span> {s.results}</p>
                    <p className="mt-2 text-[14px] italic text-champagne-100/90">{s.difference}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
    </Translate>
  );
}
