import { Translate } from '@/lib/language';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Quote, Star } from 'lucide-react';
import type { Testimonial } from '@/lib/siteContent';

const INTERVAL = 7000;

function Stars({ rating }: { rating: number }) {
  return (
    <Translate><div className="flex gap-1" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`h-5 w-5 ${i <= rating ? 'fill-champagne-300 text-champagne-300' : 'text-champagne-300/30'}`} />
      ))}
    </div></Translate>
  );
}

export default function TestimonialCarousel({ reviews }: { reviews: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = reviews.length;

  const go = useCallback((delta: number) => setIndex((i) => (i + delta + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused || hovered || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setTimeout(() => go(1), INTERVAL);
    return () => window.clearTimeout(t);
  }, [index, paused, hovered, count, go]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    touchX.current = null;
  };

  const average = reviews.reduce((s, r) => s + r.rating, 0) / count;
  const running = count > 1 && !paused;

  return (
    <Translate><div
      role="region"
      aria-roledescription="carousel"
      aria-label="Customer reviews"
      tabIndex={0}
      onKeyDown={onKey}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={onTouchEnd}
      className="surface surface-solid overflow-hidden p-8 outline-none sm:p-12"
    >
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-champagne-400/15 blur-3xl" />
      <Quote aria-hidden className="absolute right-8 top-8 h-16 w-16 text-champagne-300/10 sm:h-24 sm:w-24" strokeWidth={1} />

      <div className="flex flex-wrap items-center gap-4">
        <Stars rating={Math.round(average)} />
        <p className="font-label text-[14px] tracking-[0.06em] text-mist">
          {`${average.toFixed(1)} average from ${count} ${count === 1 ? 'review' : 'reviews'}`}
        </p>
      </div>

      <div className="relative mt-8 grid min-h-[260px] sm:min-h-[220px]" aria-live={running ? 'off' : 'polite'}>
        {reviews.map((r, i) => {
          const active = i === index;
          return (
            <figure
              key={r.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={!active}
              className={`col-start-1 row-start-1 transition-all duration-700 ease-out ${active ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
            >
              <Stars rating={r.rating} />
              <blockquote translate="no" className="mt-6 font-display text-[24px] italic leading-[1.4] text-ivory sm:text-[30px]">
                &ldquo;{r.quote}&rdquo;
              </blockquote>
              <figcaption translate="no" className="mt-8 flex items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-champagne-300/40 bg-champagne-300/10 font-display text-[20px] text-champagne-200">
                  {r.customer_name.trim().charAt(0).toUpperCase()}
                </span>
                <span>
                  <span className="block font-label text-[17px] text-ivory">{r.customer_name}</span>
                  {(r.vehicle || r.city) && <span className="block text-[14px] text-mist">{[r.vehicle, r.city].filter(Boolean).join(' · ')}</span>}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {count > 1 && (
        <div className="mt-10 flex items-center justify-between gap-4 border-t border-champagne-300/15 pt-6">
          <div className="flex items-center gap-2">
            {reviews.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show review ${i + 1}`}
                aria-current={i === index}
                className="group grid h-8 place-items-center px-0.5"
              >
                <span className={`block h-1.5 rounded-full transition-all duration-500 ${i === index ? 'w-8 bg-champagne-300' : 'w-1.5 bg-champagne-300/30 group-hover:bg-champagne-300/60'}`} />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play reviews' : 'Pause reviews'} className="carousel-btn">
              {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <button type="button" onClick={() => go(-1)} aria-label="Previous review" className="carousel-btn"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" onClick={() => go(1)} aria-label="Next review" className="carousel-btn"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>
      )}
    </div></Translate>
  );
}
