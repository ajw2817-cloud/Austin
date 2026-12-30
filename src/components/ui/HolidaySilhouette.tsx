import { useEffect, useId, useRef, useState } from 'react';
import type { HolidayId } from '@/data/holidays';

function Pumpkin() {
  return (
    <>
      <path d="M60 34c-3-8-1-15 6-19" />
      <path d="M66 18c6-2 11 0 13 5" />
      <path d="M60 36c-20-6-40 8-40 32s18 36 40 36 40-12 40-36-20-38-40-32Z" />
      <path d="M60 36c-10 2-16 16-16 34s6 32 16 34" />
      <path d="M60 36c10 2 16 16 16 34s-6 32-16 34" />
      <path d="M38 44c-8 6-12 15-12 24s4 20 12 26" opacity="0.5" />
      <path d="M82 44c8 6 12 15 12 24s-4 20-12 26" opacity="0.5" />
    </>
  );
}

function MapleLeaf() {
  return (
    <>
      <path d="M60 14l7 16 11-6-3 20 15-7-4 13 14 3-17 13 4 10-21-4 1 22h-14l1-22-21 4 4-10-17-13 14-3-4-13 15 7-3-20 11 6Z" />
      <path d="M60 30v84" />
      <path d="M60 70L36 54M60 70l24-16M60 84L42 78M60 84l18-6" opacity="0.6" />
    </>
  );
}

function PineBough() {
  const needles = Array.from({ length: 12 }, (_, i) => {
    const x = 14 + ((i + 1) * 94) / 13;
    const y = 30 + ((i + 1) * 4) / 13;
    return <path key={i} d={`M${x} ${y}l-7 7M${x} ${y}l7 6`} />;
  });
  return (
    <>
      <path d="M14 30c30 6 60 10 94 4" />
      {needles}
      <path d="M78 35v26" />
      <circle cx="78" cy="72" r="10" />
      <path d="M74 62h8" />
      <path d="M70 70c4 3 12 3 16 0" opacity="0.5" />
      <path d="M40 33v18" />
      <circle cx="40" cy="57" r="6" />
    </>
  );
}

function Egg() {
  return (
    <>
      <path d="M60 16c-20 0-34 34-34 56 0 20 15 32 34 32s34-12 34-32c0-22-14-56-34-56Z" />
      <path d="M30 58c10 6 20 6 30 0s20-6 30 0" />
      <path d="M27 76c11 6 22 6 33 0s22-6 33 0" />
      <path d="M40 66l4 4 4-4M56 66l4 4 4-4M72 66l4 4 4-4" opacity="0.6" />
      <path d="M46 30c-4 6-8 14-9 22" opacity="0.5" />
    </>
  );
}

const ART: Record<HolidayId, () => JSX.Element> = {
  halloween: Pumpkin,
  thanksgiving: MapleLeaf,
  christmas: PineBough,
  easter: Egg,
};

export function SeasonalFrameAccent({ holiday }: { holiday: HolidayId }) {
  const id = useId().replace(/:/g, '');
  const frame = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const target = frame.current?.parentElement?.parentElement;
    if (!target) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.35)) {
        setStarted(true);
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  const spider = holiday === 'halloween';
  const bunny = holiday === 'easter';
  return (
    <div ref={frame} data-started={started} aria-hidden="true" style={{ pointerEvents: 'none', position: 'absolute', right: 0, top: 'calc(100% - 1px)', width: 96, height: 112, overflow: 'hidden', background: 'transparent', color: '#dcc6a1' }}>
      <style>{`
        @keyframes tf-spider-edge { 0% { transform: translateY(-38px); } 40%, 65% { transform: translateY(24px); } 85% { transform: translate(8px,24px) rotateY(22deg); } 100% { transform: translate(18px,16px) rotateY(38deg) rotate(14deg); } }
        @keyframes tf-silk-edge { 0% { transform: scaleY(.12); } 40%, 65% { transform: scaleY(1); } 100% { transform: scaleY(.78); } }
        @keyframes tf-bunny-settle { from { transform: translateY(6px); } to { transform: none; } }
        .tf-edge-spider { animation: tf-spider-edge 6s cubic-bezier(.22,1,.36,1) both; transform-origin: center; }
        .tf-edge-silk { animation: tf-silk-edge 6s cubic-bezier(.22,1,.36,1) both; transform-origin: top; }
        .tf-edge-bunny { animation: tf-bunny-settle 3s cubic-bezier(.22,1,.36,1) both; }
        [data-started='false'] .tf-edge-spider, [data-started='false'] .tf-edge-silk, [data-started='false'] .tf-edge-bunny { animation-play-state: paused; visibility: hidden; }
        @media (prefers-reduced-motion: reduce) { [data-started='false'] .tf-edge-spider, [data-started='false'] .tf-edge-silk, [data-started='false'] .tf-edge-bunny { visibility: visible; } .tf-edge-spider, .tf-edge-silk, .tf-edge-bunny { animation: none !important; transform: none !important; } }
      `}</style>
      <svg width="96" height="112" viewBox="0 0 96 112" style={{ position: 'absolute', right: 0, top: 0, overflow: 'hidden', perspective: 240 }}>
        <defs><radialGradient id={id}><stop stopColor="#8d8475" /><stop offset=".5" stopColor="#393a34" /><stop offset="1" stopColor="#151b17" /></radialGradient></defs>
        {spider && <>
          <path className="tf-edge-silk" d="M48 0V34" stroke="#F4E8D1" strokeOpacity=".65" strokeWidth=".6" />
          <g className="tf-edge-spider" style={{ filter: 'drop-shadow(2px 3px 2px rgba(0,0,0,.45))' }}>
            <g fill="none" stroke="#b4aa91" strokeWidth="1.4" strokeLinecap="round"><path d="M43 43L32 35 27 25M43 47L29 43 21 34M43 51L30 55 24 65M44 55L35 64 32 74M53 43L64 35 69 25M53 47L67 43 75 34M53 51L66 55 72 65M52 55L61 64 64 74" /></g>
            <ellipse cx="48" cy="52" rx="7" ry="10" fill={`url(#${id})`} /><circle cx="48" cy="40" r="5" fill={`url(#${id})`} /><path d="M45 48q-2 4 0 7" stroke="#d1c5a9" strokeWidth=".7" opacity=".6" fill="none" />
          </g>
        </>}
        {bunny && <g className="tf-edge-bunny" fill="none" stroke="#D8C7A8" strokeWidth="1.1" style={{ filter: 'drop-shadow(1px 2px 1px rgba(0,0,0,.25))' }}><g transform="translate(28 36) scale(.65)">
          <ellipse cx="57" cy="85" rx="18" ry="21" /><ellipse cx="47" cy="65" rx="12" ry="13" /><ellipse cx="41" cy="45" rx="5" ry="17" transform="rotate(-12 41 45)" /><ellipse cx="51" cy="44" rx="5" ry="18" transform="rotate(9 51 44)" /><circle cx="77" cy="88" r="6" /><ellipse cx="48" cy="103" rx="15" ry="4" /><circle cx="42" cy="65" r="1" fill="#D8C7A8" stroke="none" /><path d="M54 81q-7 9-4 16" fill="none" />
        </g></g>}
      </svg>
      {!spider && !bunny && <HolidaySilhouette holiday={holiday} className="absolute bottom-1 right-1 h-12 w-12 opacity-30" />}
    </div>
  );
}

export default function HolidaySilhouette({ holiday, className = '' }: { holiday: HolidayId; className?: string }) {
  const Art = ART[holiday];
  return (
    <svg aria-hidden="true" style={{ pointerEvents: 'none' }} viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <Art />
    </svg>
  );
}
