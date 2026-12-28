import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { CalendarClock, Camera, Car, Inbox, KeyRound, Lock, MessageSquare } from 'lucide-react';
import { PHONE_SMS } from '@/data/catalog';
import { CARD_FINISHES } from '@/data/club';
import { Link } from '@/lib/router';
import PageHero from '@/components/ui/PageHero';
import { Reveal } from '@/components/ui/Reveal';

const PREVIEW = [
  { icon: Car, title: 'My vehicles', text: 'Saved sizes, materials and notes' },
  { icon: CalendarClock, title: 'Next visit', text: 'Book Again in one tap' },
  { icon: Camera, title: 'Care Journal', text: 'Photos and notes from every visit' },
  { icon: Inbox, title: 'Member inbox', text: 'Message us directly' },
];

export default function GaragePage() {
  const [finish, setFinish] = useState(CARD_FINISHES[0]);
  const card = useRef<HTMLDivElement>(null);
  const resetReflection = useCallback(() => {
    const element = card.current;
    if (!element) return;
    element.style.setProperty('--rx', '0deg');
    element.style.setProperty('--ry', '0deg');
    element.style.setProperty('--gx', '30%');
    element.style.setProperty('--gy', '20%');
  }, []);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    media.addEventListener('change', resetReflection);
    return () => media.removeEventListener('change', resetReflection);
  }, [resetReflection]);
  const reflect = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      resetReflection();
      return;
    }
    const element = event.currentTarget;
    const bounds = element.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
    const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height));
    element.style.setProperty('--rx', `${(0.5 - y) * 10}deg`);
    element.style.setProperty('--ry', `${(x - 0.5) * 10}deg`);
    element.style.setProperty('--gx', `${x * 100}%`);
    element.style.setProperty('--gy', `${y * 100}%`);
  };

  return (
    <>
      <PageHero
        eyebrow="Member experience · preview"
        title={<>The Private <span className="gilded italic">Garage</span></>}
        intro="A quieter space for your vehicle’s care. Explore the Club experience below; your current bookings and saved details are available in your account."
      />
      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto grid max-w-site items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div
              ref={card}
              onPointerMove={reflect}
              onPointerLeave={resetReflection}
              onPointerCancel={resetReflection}
              className="member-card relative mx-auto aspect-[1.586] w-full max-w-md overflow-hidden rounded-[22px] border border-white/10 p-5 sm:p-7 motion-reduce:!transform-none motion-reduce:!transition-none"
              style={{ background: finish.bg, color: finish.ink, boxShadow: `inset 0 0 0 1px ${finish.edge}, inset 0 1px 0 rgba(255,248,232,0.2), 0 40px 80px -30px rgba(0,0,0,0.8)` }}
            >
              <div aria-hidden className="member-card-glare pointer-events-none absolute inset-0" />
              <div aria-hidden className="pointer-events-none absolute inset-[8px] rounded-[16px]" style={{ boxShadow: `inset 0 0 0 1px ${finish.edge}`, background: 'repeating-linear-gradient(110deg, transparent 0px, transparent 3px, rgba(255,248,232,0.025) 4px)' }} />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="font-label text-[14px] tracking-[0.28em] sm:text-[18px]">TWOFOLD</p>
                  <p className="mt-1 font-label text-[8px] uppercase tracking-[0.14em] sm:text-[10px]">Precision Auto Detailing</p>
                </div>
                <div className="text-right font-label">
                  <p className="text-[10px] uppercase tracking-[0.14em] sm:text-[12px]">{finish.label}</p>
                  <p className="mt-1 text-[9px] tracking-[0.08em]">Tier preview</p>
                </div>
              </div>
              <svg aria-hidden viewBox="0 0 400 90" fill="none" className="pointer-events-none absolute inset-x-5 top-[35%] h-[28%] w-[calc(100%-40px)]" style={{ color: finish.ink }}>
                <path d="M12 66 C40 62 59 53 94 51 L142 22 C158 13 197 13 221 20 L267 46 C305 47 343 51 385 63 M142 22 L158 46 L252 46 M35 70 L78 70 M126 70 L282 70 M330 70 L377 70" stroke="currentColor" strokeWidth="1" opacity="0.55" strokeLinecap="round" />
                <path d="M80 70 C80 43 124 43 124 70 M284 70 C284 43 328 43 328 70" stroke="currentColor" strokeWidth="1" opacity="0.55" />
              </svg>
              <div className="absolute inset-x-5 bottom-5 sm:inset-x-7 sm:bottom-7">
                <p className="font-display text-[22px] italic tracking-[0.02em] sm:text-[28px]" style={{ textShadow: '0 1px 0 rgba(255,248,232,0.12)' }}>Sample Member</p>
              </div>
            </div>
            <p className="mt-8 text-center font-label text-[14px] uppercase tracking-[0.2em] text-mist">Three signature finishes</p>
            <p className="mt-1 text-center text-[13px] text-mist/80">Decorative only. Your tier is earned separately.</p>
            <div role="radiogroup" aria-label="Card finish" className="mt-4 flex flex-wrap justify-center gap-2">
              {CARD_FINISHES.map((f) => (
                <button key={f.id} type="button" role="radio" aria-checked={finish.id === f.id} onClick={() => setFinish(f)} className="chip">
                  <span className="h-3.5 w-3.5 rounded-full border border-white/30" style={{ background: f.bg }} />
                  {f.label}
                </button>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120} className="surface surface-solid p-7 sm:p-10">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-champagne-300/40 bg-champagne-300/10">
                <KeyRound className="h-5 w-5 text-champagne-200" />
              </span>
              <div>
                <p className="font-label text-[18px] text-ivory">Member access</p>
                <p className="text-[14px] text-mist">By invitation only</p>
              </div>
            </div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {PREVIEW.map((p) => (
                <li key={p.title} className="relative overflow-hidden rounded-2xl border border-champagne-300/15 bg-ink/60 p-5">
                  <p.icon className="h-5 w-5 text-champagne-300" />
                  <p className="mt-3 font-label text-[16px] text-ivory">{p.title}</p>
                  <p className="mt-1 text-[14px] text-mist">{p.text}</p>
                  <Lock className="absolute right-4 top-4 h-4 w-4 text-champagne-300/60" />
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[16px] text-mist">
              These member features are a preview, not an active dashboard. View real booking history and saved details in your account, or text us about Club eligibility.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link to="/account" className="btn-primary">Open your account</Link>
              <a href={`${PHONE_SMS}?body=${encodeURIComponent('Hi TWOFOLD, I would like to ask about Twofold Club membership.')}`} className="btn-ghost">
                <MessageSquare className="h-4 w-4" /> Ask about membership
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
