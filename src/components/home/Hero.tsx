import { useLayoutEffect, useRef } from 'react';
import { observeGarageCue } from '@/lib/garageCue';
import { Translate } from '@/lib/language';
import { ArrowRight, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Link } from '@/lib/router';
import { SCENE_IMAGE } from '@/data/scenes';
import { PHONE_DISPLAY, PHONE_TEL } from '@/data/catalog';

const PROMISES = ['Price confirmed before we start', 'Own water & power', 'Open daily, 7 AM to 7 PM'];

export default function Hero() {
  const hero = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (hero.current) return observeGarageCue(hero.current);
  }, []);

  return (
    <Translate>
    <section ref={hero} className="platform-arrival mobile-hero relative flex min-h-[100svh] items-center overflow-hidden px-5 pb-28 pt-32 sm:px-8">
      <div className="mx-auto w-full max-w-site">
        <div className="hero-copy max-w-3xl lg:max-w-[560px]">
          <p className="anim-fade-up inline-flex items-center gap-2 border-l border-champagne-300/60 bg-ink/30 px-4 py-2 font-label text-[13px] uppercase tracking-[0.22em] text-champagne-200 backdrop-blur" style={{ animationDelay: '0.3s' }}>
            <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.5} /> Mobile detailing &middot; Lakeland & Polk County
          </p>
          <h1 className="anim-fade-up mt-8 text-[38px] font-medium leading-[1.2] tracking-[-0.025em] text-ivory sm:text-[56px] lg:text-[72px]" style={{ animationDelay: '0.5s' }}>
            Two sets of eyes.
            <br />
            <span className="gilded italic">One standard.</span>
          </h1>
          <span aria-hidden className="anim-fade-up mt-8 block h-px w-24 bg-gradient-to-r from-champagne-300 to-transparent" style={{ animationDelay: '0.65s' }} />
          <p className="anim-fade-up mt-8 max-w-xl text-[17px] leading-relaxed text-ivory/90" style={{ animationDelay: '0.75s' }}>
            Showroom-level care, inside and out, brought to your driveway.
          </p>
          <div className="hero-actions anim-fade-up mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center" style={{ animationDelay: '0.95s' }}>
            <Link to="/book" className="btn-primary group !min-h-[60px] !px-9 !text-[16px]">
              Request an appointment <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link to="#collections" className="btn-ghost">
              Explore packages <ArrowRight className="h-4 w-4 text-champagne-300" />
            </Link>
            <a href={PHONE_TEL} className="hero-phone inline-flex min-h-11 items-center justify-center gap-2 px-4 text-sm text-ivory underline decoration-champagne-300/40 underline-offset-4">
              <Phone className="h-4 w-4 text-champagne-300" /> {PHONE_DISPLAY}
            </a>
          </div>
          <ul className="hero-trust anim-fade-up mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-champagne-300/20 pt-6 font-label text-[14px] tracking-[0.06em] text-mist" style={{ animationDelay: '1.15s' }}>
            {PROMISES.map((p) => (
              <li key={p} className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-champagne-300" /> {p}</li>
            ))}
          </ul>
          <img src={SCENE_IMAGE.lakeside} alt="" decoding="async" draggable={false} className="mobile-integrated-photo" />
        </div>
      </div>
      <a
        href="#garage"
        className="garage-cue group absolute bottom-24 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 rounded-full px-4 py-2 font-label text-[12px] uppercase tracking-[0.3em] text-ivory/90 transition-colors hover:text-champagne-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-300 sm:bottom-8"
      >
        Enter the garage
        <span className="h-10 w-px overflow-hidden bg-champagne-300/20" aria-hidden>
          <span className="block h-1/2 w-px animate-[scroll-cue_2.2s_ease-in-out_infinite] bg-champagne-300" />
        </span>
      </a>
    </section>
    </Translate>
  );
}
