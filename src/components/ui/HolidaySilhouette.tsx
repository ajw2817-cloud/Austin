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

export default function HolidaySilhouette({ holiday, className = '' }: { holiday: HolidayId; className?: string }) {
  const Art = ART[holiday];
  return (
    <svg aria-hidden viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <Art />
    </svg>
  );
}
