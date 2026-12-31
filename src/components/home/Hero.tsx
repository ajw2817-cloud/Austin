import { useLayoutEffect, useRef } from 'react';
import { observeGarageCue } from '@/lib/garageCue';
import { Translate } from '@/lib/language';
import { Link } from '@/lib/router';
import { SCENE_IMAGE } from '@/data/scenes';
import { PHONE_DISPLAY, PHONE_TEL } from '@/data/catalog';

export default function Hero() {
  const hero = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (hero.current) return observeGarageCue(hero.current);
  }, []);

  return (
    <Translate>
      <section ref={hero} className="platform-arrival mobile-hero homepage-first-pass relative flex min-h-[100svh] items-center overflow-hidden px-5 pb-28 pt-32 sm:px-8">
        <div className="mx-auto w-full max-w-site">
          <div className="hero-copy max-w-3xl lg:max-w-[560px]">
            <p className="hero-location font-label text-[12px] tracking-[0.08em] text-mist">Mobile detailing &middot; Lakeland & Polk County</p>
            <h1 className="mt-8 text-[38px] font-medium leading-[1.2] tracking-[-0.025em] text-ivory sm:text-[56px] lg:text-[72px]">
              Two sets of eyes.<br /><span className="italic text-champagne-200">One standard.</span>
            </h1>
            <p className="hero-subtitle mt-6 max-w-xl text-[17px] leading-relaxed text-ivory/90">Showroom-level care, inside and out, brought to your driveway.</p>
            <img src={SCENE_IMAGE.lakeside} alt="" decoding="async" draggable={false} className="mobile-integrated-photo" />
            <div className="hero-actions mt-8 flex flex-col items-start gap-2">
              <Link to="/book" className="btn-primary !min-h-[52px] !px-9 !text-[16px]">Book Now</Link>
              <a href={PHONE_TEL} className="hero-phone inline-flex min-h-11 items-center text-sm text-ivory underline decoration-champagne-300/40 underline-offset-4">{PHONE_DISPLAY}</a>
              <Link to="/memberships#tiers" className="hero-club inline-flex min-h-11 items-center text-sm text-champagne-200 underline decoration-champagne-300/40 underline-offset-4">Join Twofold Club</Link>
              <Link to="#collections" className="hero-explore inline-flex min-h-11 items-center text-sm text-ivory underline decoration-champagne-300/40 underline-offset-4">Explore packages</Link>
              <Link to="#work-reviews" className="hero-explore inline-flex min-h-11 items-center text-sm text-ivory underline decoration-champagne-300/40 underline-offset-4">Work & Reviews</Link>
            </div>
          </div>
        </div>
        <a href="#garage" className="garage-cue group absolute bottom-24 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 rounded-full px-4 py-2 font-label text-[12px] uppercase tracking-[0.3em] text-ivory/90 transition-colors hover:text-champagne-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-300 sm:bottom-8">
          Enter the garage
          <span className="h-10 w-px overflow-hidden bg-champagne-300/20" aria-hidden><span className="block h-1/2 w-px animate-[scroll-cue_2.2s_ease-in-out_infinite] bg-champagne-300" /></span>
        </a>
      </section>
    </Translate>
  );
}
