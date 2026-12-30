import { useState, type RefObject } from 'react';
import { SCENE_IMAGE } from '@/data/scenes';

export default function GarageEntrance({ openingRef }: { openingRef?: RefObject<HTMLDivElement> } = {}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <div ref={openingRef} className="absolute inset-0 overflow-hidden">
      <div className="hero-mobile-backdrop absolute inset-0 bg-ink">
        <img src={SCENE_IMAGE.lakeside} alt="" decoding="async" draggable={false} onError={() => setFailed(true)} className="hero-driveway-photo h-full w-full object-cover object-[60%_center] md:object-center" />
        <div className="hero-desktop-wash absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/25 to-transparent" />
        <div className="hero-desktop-wash absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-ink/10" />
        <div className="showroom-light-reveal" />
      </div>
    </div>
  );
}
