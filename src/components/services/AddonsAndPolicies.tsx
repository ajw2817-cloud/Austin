import { Check, CloudRain, FileCheck2, PackageOpen, Percent, Receipt, Sparkles } from 'lucide-react';
import { ADDONS, BUNDLES, DEPOSIT_THRESHOLD, SERVICES, VEHICLE_SIZES } from '@/data/catalog';
import { SIZE_TIERS } from '@/data/prices';
import { usePrices } from '@/lib/prices';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';

const POLICIES = [
  { icon: FileCheck2, title: 'Price confirmed first', text: 'We confirm your final price before any work begins. If we find something unexpected, we ask before doing more.' },
  { icon: Sparkles, title: 'Assessment before extra work', text: 'Heavy soiling, pet hair, stains, odors or sand are never added automatically. We review your vehicle and send an itemized quote for your approval first.' },
  { icon: PackageOpen, title: 'Prep makes a difference', text: 'Please remove personal belongings and child seats so we can reach every area in your detail.' },
  { icon: CloudRain, title: 'Rain plan', text: 'If weather affects exterior work, we reach out to move your appointment at no cost.' },
  { icon: Receipt, title: 'Deposits', text: `A 10% deposit holds appointments of $${DEPOSIT_THRESHOLD} or more, applied to your total.` },
  { icon: Percent, title: 'Florida sales tax', text: 'Prices are shown before tax. Polk County sales tax is 7%: 6% state plus a 1% county surtax.' },
];

function AddonPrice({ id, pricing }: { id: string; pricing: 'starting' | 'quote' }) {
  const prices = usePrices();
  const amount = prices.addon(id);
  return (
    <p className="shrink-0 text-right font-display text-[22px] text-champagne-100">
      {pricing === 'quote' || amount === null ? <span className="font-label text-[15px] text-champagne-200">Custom quote</span> : `$${amount}+`}
    </p>
  );
}

export default function AddonsAndPolicies() {
  const prices = usePrices();
  const live = ADDONS.filter((a) => !a.pendingApproval);
  return (
    <>
      <section id="addons" className="scroll-mt-20 px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-site">
          <SectionHeading
            eyebrow="Enhancements & sizes"
            title="Tailor any detail"
            intro="Enhancements show starting prices. Anything already included in your package is never charged twice, and custom-quote items are priced after we assess your vehicle."
          />
          <div className="grid gap-6 lg:grid-cols-2">
            <Reveal className="surface p-7 sm:p-8">
              <h3 className="text-[24px] font-medium text-ivory">Enhancements</h3>
              <ul className="mt-6 divide-y divide-champagne-300/10">
                {live.map((a) => (
                  <li key={a.id} className="flex items-start justify-between gap-6 py-4">
                    <div>
                      <p className="font-label text-[17px] text-ivory">{a.name}</p>
                      <p className="mt-1 text-[15px] text-mist">{a.description}</p>
                      {a.includes.length > 0 && (
                        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                          {a.includes.map((i) => (
                            <li key={i} className="flex items-center gap-1.5 text-[13px] text-mist/90"><Check className="h-3.5 w-3.5 text-champagne-300" /> {i}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <AddonPrice id={a.id} pricing={a.pricing} />
                  </li>
                ))}
              </ul>
              <div className="mt-6 rounded-2xl border border-champagne-300/15 bg-ink/40 p-5">
                <p className="font-label text-[12px] uppercase tracking-[0.2em] text-champagne-300">Optional bundles</p>
                <ul className="mt-3 space-y-3">
                  {BUNDLES.map((b) => (
                    <li key={b.id}>
                      <p className="font-label text-[16px] text-ivory">{b.name}</p>
                      <p className="text-[14px] text-mist">{b.description}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[13px] text-mist/80">Bundles combine the enhancements above. Each part is priced as listed, and odor care is quoted after assessment.</p>
              </div>
            </Reveal>
            <Reveal delay={100} className="surface p-7 sm:p-8">
              <h3 className="text-[24px] font-medium text-ivory">Starting prices by vehicle size</h3>
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[420px] text-left text-[15px]">
                  <thead>
                    <tr className="text-[12px] uppercase tracking-[0.14em] text-mist">
                      <th scope="col" className="py-2 pr-3 font-label font-normal">Package</th>
                      {SIZE_TIERS.map((t) => <th key={t.id} scope="col" className="px-2 py-2 text-right font-label font-normal">{t.label}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-champagne-300/10">
                    {SERVICES.map((svc) => (
                      <tr key={svc.id}>
                        <th scope="row" className="py-3 pr-3 font-label font-normal text-ivory">{svc.name}</th>
                        {SIZE_TIERS.map((t) => <td key={t.id} className="px-2 py-3 text-right font-display text-[18px] text-champagne-100">${prices.tier(svc.id, t.id)}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="mt-6 divide-y divide-champagne-300/10">
                {VEHICLE_SIZES.map((s) => (
                  <li key={s.id} className="flex items-start justify-between gap-6 py-3">
                    <p className="font-label text-[15px] text-ivory">{s.label}</p>
                    <p className="text-right text-[14px] text-mist">e.g. {s.example}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[14px] text-mist">Leather care is part of every interior package. Suede, Alcantara and delicate trim get gentler products, and we confirm anything unusual first.</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="policies" className="scroll-mt-20 px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-site">
          <SectionHeading eyebrow="Clear policies" title="Clear expectations" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {POLICIES.map((p, i) => (
              <Reveal key={p.title} delay={(i % 3) * 80} className="surface p-7">
                <p.icon className="h-6 w-6 text-champagne-300" />
                <h3 className="mt-5 text-[20px] font-medium text-ivory">{p.title}</h3>
                <p className="mt-2 text-[16px] text-mist">{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
