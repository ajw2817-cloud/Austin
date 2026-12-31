import { useEffect, useRef, useState } from 'react';
import { SCENE_IMAGE as SCENE_SRC, type SceneId } from '@/data/scenes';
import GarageEntrance from './GarageEntrance';

function usePrefersMotion() {
  const [ok, setOk] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setOk(!mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return ok;
}

interface Props {
  scenes: SceneId[];
  videos: Partial<Record<SceneId, string>>;
  entrance?: boolean;
  showroomLighting?: boolean;

}

export default function SceneBackdrop({ scenes, videos, entrance, showroomLighting = false }: Props) {
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const veil = useRef<HTMLDivElement>(null);
  const opening = useRef<HTMLDivElement>(null);
  const motion = usePrefersMotion();
  const light = useRef<HTMLDivElement>(null);
  const localTime = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'numeric', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const month = Number(localTime.find(part => part.type === 'month')?.value) - 1;
  const hour = Number(localTime.find(part => part.type === 'hour')?.value);
  const night = hour < 7 || hour >= 19;

  useEffect(() => {
    const ease = (t: number) => t * t * (3 - 2 * t);
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, window.scrollY / max);
      const span = scenes.length - 1;
      const pos = progress * span;
      const garage = entrance ? document.getElementById('garage') : null;
      const boundary = garage ? garage.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(garage).scrollMarginTop) || 76) : 0;
      const approach = Math.min(Math.max(1, boundary), window.innerHeight * 0.65);
      const indoor = garage ? (motion ? ease(Math.min(1, Math.max(0, (window.scrollY - boundary + approach) / approach))) : Number(window.scrollY >= boundary)) : 0;
      const collections = entrance ? document.getElementById('collections') : null;
      const platformEnd = collections ? Math.max(boundary + window.innerHeight, collections.getBoundingClientRect().top + window.scrollY - 76) : boundary + window.innerHeight * 2;
      const platform = garage ? (motion ? ease(Math.min(1, Math.max(0, (window.scrollY - boundary) / Math.max(1, platformEnd - boundary)))) : Number(window.scrollY >= platformEnd)) : 0;
      if (platform > 0 && light.current && !light.current.hasAttribute('data-started')) light.current.setAttribute('data-started', 'true');
      if (opening.current) {
        opening.current.style.opacity = String(1 - indoor);
        opening.current.style.visibility = indoor === 1 ? 'hidden' : 'visible';
      }
      let dip = 0;
      layers.current.forEach((el, i) => {
        if (!el) return;
        if (span === 0 || i === 0) {
          el.style.opacity = '1';
          return;
        }
        const enter = entrance ? (i === 1 ? indoor : platform) : ease(Math.min(1, Math.max(0, (pos - (i - 1) - 0.05) / 0.9)));
        el.style.opacity = enter.toFixed(3);
        el.style.transform = 'none';
        dip = Math.max(dip, Math.sin(Math.PI * enter));
      });
      if (veil.current) veil.current.style.opacity = (entrance ? 0 : dip * (showroomLighting ? 0.24 : 0.4)).toFixed(3);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    const observer = entrance ? new ResizeObserver(onScroll) : null;
    if (observer) observer.observe(document.getElementById('main') ?? document.documentElement);
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [scenes, showroomLighting, entrance, motion]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      <div className="absolute inset-0">
        {scenes.map((id, i) => {
          const image = SCENE_SRC[id];
          return (
          <div
            key={id}
            ref={(el) => (layers.current[i] = el)}
            className="absolute inset-0 origin-[60%_55%] will-change-[opacity,transform]"
            style={{ opacity: i === 0 ? 1 : 0 }}
          >
            <div
              className="absolute inset-0 bg-cover bg-[center_65%]"
              style={{ backgroundImage: `url(${image})` }}
            />
            {entrance && i === 2 && <>
              <img src={month === 11 ? '/scenes/workshop-december.webp' : '/scenes/workshop.webp'} alt="" className="absolute inset-0 h-full w-full object-cover object-center" onError={event => { event.currentTarget.hidden = true; }} />
              <div className="absolute inset-0" style={{ background: night ? 'linear-gradient(180deg,rgba(11,26,20,.12),rgba(10,10,11,.35))' : 'linear-gradient(180deg,rgba(185,154,112,.08),rgba(10,10,11,.18))' }} />
              <span className="workshop-cardinal" />
              <div ref={light} className="showroom-light-reveal platform-light" />
            </>}
            {motion && videos[id] && (
              <video
                className="absolute inset-0 h-full w-full object-cover object-[center_65%]"
                src={videos[id]}
                poster={image}
                autoPlay
                muted
                loop
                playsInline
                preload={i === 0 ? 'auto' : 'metadata'}
              />
            )}
          </div>
          );
        })}
        <div ref={veil} className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,10,11,0.55),rgba(10,10,11,0.95))]" style={{ opacity: 0 }} />
        {entrance && <GarageEntrance openingRef={opening} />}
      </div>
      <div className="absolute inset-0" style={{ background: showroomLighting ? 'radial-gradient(ellipse at center, transparent 0%, rgba(10,10,11,0.22) 70%, rgba(10,10,11,0.22) 100%)' : 'radial-gradient(ellipse at center, transparent 0%, rgba(10,10,11,0.45) 70%, rgba(10,10,11,0.85) 100%)' }} />
      <div className="absolute inset-0" style={{ background: showroomLighting ? 'linear-gradient(to bottom, rgba(10,10,11,0.28), rgba(10,10,11,0.15) 50%, rgba(10,10,11,0.48))' : 'linear-gradient(to bottom, rgba(10,10,11,0.55), rgba(10,10,11,0.15) 50%, rgba(10,10,11,0.80))' }} />
    </div>
  );
}
