import { useEffect, useRef } from 'react';
import { playDoorway } from '@/lib/sound';

export default function GarageEntrance() {
  const exterior = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    let entered = window.scrollY > window.innerHeight * 0.35;
    const paint = () => {
      frame = 0;
      const progress = Math.min(1, Math.max(0, (window.scrollY / window.innerHeight - 0.25) / 0.35));
      if (exterior.current) {
        exterior.current.style.opacity = String(1 - progress * progress * (3 - 2 * progress));
        exterior.current.style.visibility = progress === 1 ? 'hidden' : 'visible';
      }
      if (!entered && progress > 0.5) {
        entered = true;
        playDoorway();
      } else if (progress === 0) {
        entered = false;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={exterior} className="absolute inset-0 will-change-[opacity]">
      <img src="/home-sunset-open-garage.webp" alt="" className="h-full w-full object-cover object-center" fetchPriority="high" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/65 via-ink/15 to-transparent" />
    </div>
  );
}
