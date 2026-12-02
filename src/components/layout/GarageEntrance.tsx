import { useEffect, useRef, useState } from 'react';
import { SCENE_IMAGE } from '@/data/scenes';
import { playDoorway } from '@/lib/sound';

const EXTERIOR = '/scenes/hero-gold-studio.png';
const INTERIOR = SCENE_IMAGE.showroom;
const IMAGE = { w: 1376, h: 768 };
// The lit back bay in the opening photo, as fractions of the full image.
const DOOR = { left: 0.862, top: 0.25, right: 1, bottom: 0.585 };
const EXTERIOR_POS = { x: 1, y: 0.5 };
// Tall screens can't fit both the car and the back bay, so they frame the car and open from its cabin.
const TALL_POS = { x: 0.8, y: 0.5 };
const TALL_DOOR = { left: 0.24, top: 0.4, right: 0.76, bottom: 0.64 };

const isTall = (w: number, h: number) => w / h < 0.9;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function doorRect(w: number, h: number) {
  if (isTall(w, h)) {
    return { l: TALL_DOOR.left * w, t: TALL_DOOR.top * h, r: TALL_DOOR.right * w, b: TALL_DOOR.bottom * h };
  }
  const scale = Math.max(w / IMAGE.w, h / IMAGE.h);
  const rw = IMAGE.w * scale;
  const rh = IMAGE.h * scale;
  const ox = (w - rw) * EXTERIOR_POS.x;
  const oy = (h - rh) * EXTERIOR_POS.y;
  return {
    l: ox + DOOR.left * rw,
    t: oy + DOOR.top * rh,
    r: Math.min(w, ox + DOOR.right * rw),
    b: oy + DOOR.bottom * rh,
  };
}

export default function GarageEntrance() {
  const root = useRef<HTMLDivElement>(null);
  const exterior = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const portal = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (failed) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let chimed = window.scrollY > 40;

    const paint = () => {
      frame = 0;
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const mobile = w < 768;
      const p = clamp(window.scrollY / (h * (mobile ? 0.7 : 0.9)));
      if (!chimed && p > 0.3) {
        chimed = true;
        playDoorway();
      } else if (chimed && p < 0.02) {
        chimed = false;
      }
      const el = { root: root.current, ext: exterior.current, shade: shade.current, portal: portal.current, inner: inner.current, glow: glow.current };
      if (!el.root || !el.ext || !el.shade || !el.portal || !el.inner || !el.glow) return;

      el.root.style.visibility = p >= 1 ? 'hidden' : 'visible';
      el.shade.style.opacity = String(1 - ease(p / 0.6));
      const pos = isTall(w, h) ? TALL_POS : EXTERIOR_POS;
      if (photo.current) photo.current.style.objectPosition = `${pos.x * 100}% ${pos.y * 100}%`;

      if (reduced.matches) {
        el.ext.style.transform = 'none';
        el.portal.style.clipPath = 'none';
        el.inner.style.transform = 'none';
        el.portal.style.opacity = String(ease(p / 0.8));
        el.glow.style.opacity = '0';
        return;
      }

      const door = doorRect(w, h);
      const cx = (door.l + door.r) / 2;
      const cy = (door.t + door.b) / 2;
      const zoom = 1 + ease(p) * (mobile ? 0.35 : 0.6);
      const z = {
        l: cx + (door.l - cx) * zoom,
        t: cy + (door.t - cy) * zoom,
        r: cx + (door.r - cx) * zoom,
        b: cy + (door.b - cy) * zoom,
      };
      const open = ease((p - 0.12) / 0.88);
      const clip = { l: lerp(z.l, 0, open), t: lerp(z.t, 0, open), r: lerp(z.r, w, open), b: lerp(z.b, h, open) };
      const cw = Math.max(1, clip.r - clip.l);
      const ch = Math.max(1, clip.b - clip.t);
      const s = Math.max(cw / w, ch / h);
      const tx = (clip.l + clip.r) / 2 - w / 2;
      const ty = (clip.t + clip.b) / 2 - h / 2;

      el.ext.style.transformOrigin = `${cx}px ${cy}px`;
      el.ext.style.transform = `scale(${zoom.toFixed(4)})`;
      el.portal.style.opacity = String(ease(p / 0.18));
      el.portal.style.clipPath = `inset(${clip.t.toFixed(1)}px ${(w - clip.r).toFixed(1)}px ${(h - clip.b).toFixed(1)}px ${clip.l.toFixed(1)}px round ${lerp(6, 0, open).toFixed(1)}px)`;
      el.inner.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
      Object.assign(el.glow.style, {
        left: `${clip.l}px`,
        top: `${clip.t}px`,
        width: `${cw}px`,
        height: `${ch}px`,
        opacity: String(ease(p / 0.18) * (1 - open)),
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reduced.addEventListener('change', schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduced.removeEventListener('change', schedule);
    };
  }, [failed]);

  if (failed) return null;

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      <div ref={exterior} className="absolute inset-0 will-change-transform">
        <img
          ref={photo}
          src={EXTERIOR}
          alt=""
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
          className="scene-intro h-full w-full object-cover"
          style={{ objectPosition: `${EXTERIOR_POS.x * 100}% ${EXTERIOR_POS.y * 100}%` }}
        />
      </div>
      <div ref={shade} className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-ink/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/50" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_75%_60%,rgba(221,187,110,0.12),transparent_70%)]" />
      </div>
      <div ref={portal} className="absolute inset-0" style={{ opacity: 0 }}>
        <div ref={inner} className="absolute inset-0 bg-cover bg-[center_65%] will-change-transform" style={{ backgroundImage: `url(${INTERIOR})` }} />
      </div>
      <div ref={glow} className="absolute rounded-md shadow-[0_0_70px_12px_rgba(221,187,110,0.26),inset_0_0_0_1px_rgba(235,212,154,0.7),inset_0_0_0_5px_rgba(10,10,11,0.35),inset_0_0_0_6px_rgba(221,187,110,0.3)]" style={{ opacity: 0 }} />
    </div>
  );
}
