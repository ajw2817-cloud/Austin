import { useEffect, useRef, useState } from 'react';
import { SCENE_IMAGE } from '@/data/scenes';
import { playDoorway } from '@/lib/sound';

export default function GarageEntrance() {
  const root = useRef<HTMLDivElement>(null);
  const opening = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let chimed = window.scrollY > 40;
    const paint = () => {
      frame = 0;
      const progress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight * 0.8)));
      if (!chimed && progress > 0.3) { chimed = true; if (!reduced.matches) playDoorway(); }
      if (progress < 0.02) chimed = false;
      if (root.current) root.current.style.visibility = progress >= 1 ? 'hidden' : 'visible';
      if (opening.current) opening.current.style.opacity = String(reduced.matches ? (progress < 1 ? 1 : 0) : 1 - progress * progress * (3 - 2 * progress));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    paint();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reduced.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduced.removeEventListener('change', schedule);
    };
  }, []);

  if (failed) return null;
  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      <div ref={opening} className="absolute inset-0 bg-ink">
        <img src={SCENE_IMAGE.sunset} alt="" decoding="async" draggable={false} onError={() => setFailed(true)} className="sunset-arrival-image h-full w-full object-cover object-[66%_center] md:object-center" />
        <div className="sunset-arrival-light pointer-events-none absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/25 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-ink/20" />
      </div>
    </div>
  );
}
