import { useState } from 'react';
import { Car, Pause, Play } from 'lucide-react';
import { SERVICES, type Service } from '@/data/catalog';

function Entry({ service, hidden }: { service: Service; hidden?: boolean }) {
  return (
    <li aria-hidden={hidden || undefined} className={`flex shrink-0 items-center gap-4 px-8 motion-reduce:max-w-full motion-reduce:shrink motion-reduce:px-5 ${hidden ? 'motion-reduce:hidden' : ''}`}>
      <span className="font-display text-[22px] italic text-champagne-300 motion-reduce:break-words">{service.name}</span>
      <span aria-hidden className="ml-4 h-px w-8 shrink-0 bg-champagne-300/40" />
    </li>
  );
}

export default function RecentlyDetailed() {
  const [paused, setPaused] = useState(false);
  const services = SERVICES.filter((service) => ['cabin-refresh', 'first-impression', 'precision', 'second-nature'].includes(service.id));

  return (
    <section aria-label="TWOFOLD service highlights" className="relative overflow-hidden border-y border-champagne-300/15 bg-onyx/60 backdrop-blur-sm">
      <div className="mx-auto flex max-w-site items-center gap-3 px-5 pt-6 sm:px-8">
        <Car className="h-4 w-4 shrink-0 text-champagne-300" />
        <p className="eyebrow">Service highlights</p>
        <span className="hairline ml-2 hidden h-px flex-1 sm:block" />
        <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? 'Resume service strip' : 'Pause service strip'} aria-pressed={paused} className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-champagne-300/30 text-champagne-200 motion-reduce:hidden">
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
      </div>
      <div className="marquee-track marquee-mask overflow-hidden py-6 motion-reduce:[mask-image:none]">
        <ul className="anim-marquee flex w-max motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:gap-y-4" style={{ ['--marquee-duration' as string]: '48s', animationPlayState: paused ? 'paused' : 'running' }}>
          {services.map((service) => <Entry key={`a-${service.id}`} service={service} />)}
          {services.map((service) => <Entry key={`b-${service.id}`} service={service} hidden />)}
        </ul>
      </div>
    </section>
  );
}
