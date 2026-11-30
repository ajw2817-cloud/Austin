import { useEffect, useState } from 'react';
import { Check, Droplets, Eye, ShieldCheck, Users } from 'lucide-react';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';

const POINTS = [
  { icon: Users, title: 'Both owners on every car', text: 'You never get a stranger or a rotating crew. The two of us arrive together and work your vehicle side by side.' },
  { icon: Eye, title: 'A second set of eyes', text: 'We both detail your car, then each of us checks the other\'s work. Every panel, seat and seam gets looked at twice before we call it finished.' },
  { icon: Droplets, title: 'We bring everything', text: 'Our own water, power and professional products. All we need is a safe place to park and access to the vehicle.' },
  { icon: ShieldCheck, title: 'A walk-around before we leave', text: 'We review the finished vehicle with you. If something is not right, we make it right while we are still there.' },
];

const CHECKPOINTS = ['Paint & glass', 'Wheels & wells', 'Jambs & seals', 'Cabin surfaces', 'Vents & seams', 'Final walk-around'];

function InspectionLedger() {
  const [active, setActive] = useState(-1);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActive(CHECKPOINTS.length);
      return;
    }
    const t = window.setInterval(() => setActive((a) => (a >= CHECKPOINTS.length + 1 ? -1 : a + 1)), 900);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div className="mx-auto mt-20 max-w-site px-5 sm:px-8">
      <div className="surface surface-solid overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-champagne-300/15 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="eyebrow">The TWOFOLD Standard &middot; signed off twice</p>
          <div className="flex items-center gap-5 font-label text-[12px] uppercase tracking-[0.18em] text-mist">
            <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Detailed</span>
            <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-champagne-300" /> Inspected</span>
          </div>
        </div>
        <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {CHECKPOINTS.map((c, i) => {
            const detailed = active >= i;
            const inspected = active >= i + 1;
            return (
              <li key={c} className="relative border-b border-r border-champagne-300/10 px-6 py-6 last:border-r-0 lg:border-b-0">
                <span
                  aria-hidden
                  className={`absolute inset-x-0 top-0 h-px origin-left bg-gradient-to-r from-emerald-400 to-champagne-300 transition-transform duration-700 ${inspected ? 'scale-x-100' : 'scale-x-0'}`}
                />
                <span className="font-display text-[15px] text-mist/70">{String(i + 1).padStart(2, '0')}</span>
                <p className="mt-2 font-label text-[16px] text-ivory">{c}</p>
                <div className="mt-4 flex gap-2" aria-hidden>
                  <span className={`grid h-6 w-6 place-items-center rounded-full border transition-all duration-500 ${detailed ? 'border-emerald-400 bg-emerald-400/20 text-emerald-50' : 'border-champagne-300/15 text-transparent'}`}>
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                  <span className={`grid h-6 w-6 place-items-center rounded-full border transition-all duration-500 ${inspected ? 'border-champagne-300 bg-champagne-300/20 text-champagne-100' : 'border-champagne-300/15 text-transparent'}`}>
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export default function Difference() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-site px-5 sm:px-8">
        <SectionHeading
          eyebrow="The TWOFOLD difference"
          title={<>Built on a simple promise</>}
          intro="Detailing is about the small things. That is why there are always two of us, and why we hold every vehicle to the same standard."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {POINTS.map((p, i) => (
            <Reveal key={p.title} delay={i * 90} className="surface surface-hover p-7">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-champagne-300/40 bg-champagne-300/10">
                <p.icon className="h-5 w-5 text-champagne-200" />
              </span>
              <h3 className="mt-6 text-[22px] font-medium text-ivory">{p.title}</h3>
              <p className="mt-3 text-[16px] text-mist">{p.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
      <InspectionLedger />
    </section>
  );
}
