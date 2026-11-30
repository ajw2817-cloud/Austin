import { useRef, type PointerEvent } from 'react';
import { Crown, Nfc } from 'lucide-react';
import type { CardFinish, Tier } from '@/data/club';

const MEMBER_SINCE = new Date().toLocaleDateString('en-US', { month: '2-digit', year: '2-digit' });

interface MemberCardProps {
  tier: Tier;
  planName: string;
  visits: number;
  finish: CardFinish;
}

export default function MemberCard({ tier, planName, visits, finish }: MemberCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const darkInk = finish.ink === '#0A0A0B';

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(0.5 - y) * 14}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * 18}deg`);
    el.style.setProperty('--gx', `${x * 100}%`);
    el.style.setProperty('--gy', `${y * 100}%`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <div className="mx-auto w-full max-w-md [perspective:1200px]">
      <div
        ref={ref}
        key={finish.id}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="member-card anim-fade-up light-sweep relative aspect-[1.586] w-full overflow-hidden rounded-[22px] p-7 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.85)]"
        style={{ background: finish.bg, color: finish.ink, transition: 'background 600ms ease', boxShadow: `inset 0 0 0 1px ${finish.edge}, 0 40px 80px -30px rgba(0,0,0,0.85)` }}
        role="img"
        aria-label={`Sample member card in the ${finish.label} finish: ${tier.name} tier, ${planName} plan, ${visits} visits`}
      >
        <div className="member-card-glare pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border opacity-20" style={{ borderColor: finish.ink }} />
        <div className="pointer-events-none absolute -right-6 -top-6 h-36 w-36 rounded-full border opacity-10" style={{ borderColor: finish.ink }} />

        <div className="relative flex items-start justify-between">
          <img src="/logo.png" alt="" className="h-9 w-auto" style={{ filter: darkInk ? 'brightness(0.15)' : 'none' }} />
          <span className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-label text-[10px] uppercase tracking-[0.24em]" style={{ borderColor: finish.edge }}>
            <Crown className="h-3.5 w-3.5" /> {tier.name} tier
          </span>
        </div>

        <div className="relative mt-5 flex items-center gap-3">
          <span
            className="h-8 w-11 rounded-md"
            style={{ background: 'linear-gradient(135deg,#F5E9C8,#B9A27A 55%,#8C7650)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.25)' }}
            aria-hidden="true"
          />
          <Nfc className="h-5 w-5 opacity-60" aria-hidden="true" />
        </div>

        <div className="absolute inset-x-7 bottom-7">
          <p className="font-display text-[22px] italic">{planName}</p>
          <div className="mt-4 flex items-end justify-between font-label text-[11px] uppercase tracking-[0.2em] opacity-80">
            <span>
              <span className="block text-[9px] tracking-[0.3em] opacity-70">Member</span>
              Sample member
            </span>
            <span className="text-center">
              <span className="block text-[9px] tracking-[0.3em] opacity-70">Since</span>
              {MEMBER_SINCE}
            </span>
            <span className="text-right">
              <span className="block text-[9px] tracking-[0.3em] opacity-70">Visits</span>
              {String(visits).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
