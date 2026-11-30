import { Car } from 'lucide-react';
import { useShowcase, type ShowcaseVehicle } from '@/lib/siteContent';

function Entry({ v, hidden }: { v: ShowcaseVehicle; hidden?: boolean }) {
  return (
    <li aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-4 px-8">
      <span className="font-display text-[22px] italic text-champagne-300">{v.year}</span>
      <span className="font-label text-[17px] uppercase tracking-[0.14em] text-ivory">
        {v.make} {v.model}
      </span>
      {(v.service || v.city) && (
        <span className="font-label text-[12px] uppercase tracking-[0.2em] text-mist">
          {[v.service, v.city].filter(Boolean).join(' · ')}
        </span>
      )}
      <span aria-hidden className="ml-4 h-1.5 w-1.5 rotate-45 bg-champagne-300/70" />
    </li>
  );
}

export default function RecentlyDetailed() {
  const rows = useShowcase();
  if (rows.length === 0) return null;

  const loop: ShowcaseVehicle[] = [];
  while (loop.length < 8) loop.push(...rows);
  const duration = `${Math.max(30, loop.length * 6)}s`;

  return (
    <section aria-label="Vehicles we have recently detailed" className="relative border-y border-champagne-300/15 bg-onyx/60 backdrop-blur-sm">
      <div className="mx-auto flex max-w-site items-center gap-3 px-5 pt-6 sm:px-8">
        <Car className="h-4 w-4 text-champagne-300" />
        <p className="eyebrow">Recently detailed by TWOFOLD</p>
        <span className="hairline ml-2 hidden h-px flex-1 sm:block" />
      </div>
      <div className="marquee-track marquee-mask overflow-hidden py-6">
        <ul className="anim-marquee flex w-max" style={{ ['--marquee-duration' as string]: duration }}>
          {loop.map((v, i) => <Entry key={`a-${v.id}-${i}`} v={v} />)}
          {loop.map((v, i) => <Entry key={`b-${v.id}-${i}`} v={v} hidden />)}
        </ul>
      </div>
    </section>
  );
}
