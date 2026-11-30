import { useId } from 'react';
import type { HolidayId } from '@/data/holidays';

const EDGE = '#5E4A2C';

interface Paint {
  gold: string;
  pearl: string;
  shine: string;
}

const line = { stroke: EDGE, strokeWidth: 0.45, strokeLinejoin: 'round' as const };

function Hat({ id, p }: { id: HolidayId; p: Paint }) {
  switch (id) {
    case 'christmas':
      return (
        <>
          <path d="M8.5 23.5 C9.6 14 15.4 6.6 23.6 5.4 C29.8 4.5 34 8.6 35.4 15.2 C33.6 13.6 31.6 12.4 29.4 12.2 C25.4 11.8 21.4 15.4 20.6 23.5 Z" fill={p.gold} {...line} />
          <path d="M12.4 21 C13.8 14 17.8 9.4 23.4 8" fill="none" stroke={p.shine} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M6.4 22.4 C10 21.4 18 21.2 23.2 22.2 C24.6 22.5 25 24.2 24.6 25.6 C24.2 27 23.2 27.7 21.8 27.5 C16 26.6 10.4 26.8 7.2 27.7 C5.7 28 4.8 26.9 4.9 25.3 C5 23.9 5.5 22.7 6.4 22.4 Z" fill={p.pearl} {...line} />
          {[7.6, 10.6, 13.6, 16.6, 19.6, 22.4].map((x) => (
            <circle key={x} cx={x} cy={24.8 + (x % 2 ? 0.6 : 0)} r="0.55" fill={EDGE} opacity="0.35" />
          ))}
          <circle cx="35" cy="16.8" r="3.1" fill={p.pearl} {...line} />
          <circle cx="34" cy="15.8" r="1" fill="#fff" opacity="0.7" />
        </>
      );
    case 'halloween':
      return (
        <>
          <path d="M13.5 23 C15.5 17 17.5 11 19.6 6.6 C20.6 4.4 22.8 3.4 24.8 4.4 C26.6 5.3 28.6 7.2 30.4 9.6 C28.4 8.8 26.6 8.8 25.4 9.6 C25.4 14 25.8 18.6 26.6 23 Z" fill={p.gold} {...line} />
          <path d="M17 20 C18.4 15 19.8 10.6 21.4 7.4" fill="none" stroke={p.shine} strokeWidth="1" strokeLinecap="round" />
          <path d="M14.2 19.4 C17.8 18.8 22.2 18.8 25.9 19.4 L26.3 21.8 C22.4 21.2 18 21.2 13.7 21.8 Z" fill={EDGE} opacity="0.75" />
          <rect x="18.6" y="18.9" width="3.4" height="3.2" rx="0.4" fill="none" stroke={p.pearl} strokeWidth="0.7" />
          <path d="M4 25 C9 22.2 31 22.2 36 25 C33 27.4 7 27.4 4 25 Z" fill={p.gold} {...line} />
          <path d="M8 24.4 C14 23.4 26 23.4 32 24.4" fill="none" stroke={p.shine} strokeWidth="0.6" />
        </>
      );
    case 'thanksgiving':
      return (
        <g transform="rotate(14 20 18)">
          <path d="M20 3 l2.6 5.6 4.2-2.2 -1.2 7.2 5.6-2.6 -1.4 4.8 5 1 -6.2 4.8 1.4 3.6 -7.6-1.4 0.4 6.6 h-5.6 l0.4-6.6 -7.6 1.4 1.4-3.6 -6.2-4.8 5-1 -1.4-4.8 5.6 2.6 -1.2-7.2 4.2 2.2 Z" fill={p.gold} {...line} />
          <path d="M20 8 V30" stroke={EDGE} strokeWidth="0.5" opacity="0.7" />
          <path d="M20 20 L12.6 14.6 M20 20 L27.4 14.6 M20 25 L14.6 23 M20 25 L25.4 23" stroke={EDGE} strokeWidth="0.35" opacity="0.6" />
          <path d="M17.4 9.6 C16.2 12 15.6 15 15.8 18" fill="none" stroke={p.shine} strokeWidth="0.9" strokeLinecap="round" />
        </g>
      );
    case 'easter':
      return (
        <g transform="rotate(10 20 18)">
          <path d="M20 3.4 C13.6 3.4 9.4 13.4 9.4 20 C9.4 26 14 29.6 20 29.6 C26 29.6 30.6 26 30.6 20 C30.6 13.4 26.4 3.4 20 3.4 Z" fill={p.gold} {...line} />
          <path d="M10.4 15.4 C13.6 17 16.8 17 20 15.4 C23.2 13.8 26.4 13.8 29.6 15.4" fill="none" stroke={p.pearl} strokeWidth="1.1" />
          <path d="M9.6 21.4 C13 23 16.6 23 20 21.4 C23.4 19.8 27 19.8 30.4 21.4" fill="none" stroke={p.pearl} strokeWidth="1.1" />
          <path d="M13.6 18.6 l1.2 1 1.2-1 M19 18.4 l1 1 1-1 M24 18.6 l1.2 1 1.2-1" fill="none" stroke={EDGE} strokeWidth="0.45" opacity="0.7" />
          <path d="M14.6 8.6 C13 11 12 14 11.8 17" fill="none" stroke={p.shine} strokeWidth="1" strokeLinecap="round" />
        </g>
      );
  }
}

export default function LogoHat({ holiday }: { holiday: HolidayId | undefined }) {
  const uid = useId().replace(/:/g, '');
  if (!holiday) return null;
  const paint: Paint = { gold: `url(#g${uid})`, pearl: `url(#p${uid})`, shine: 'rgba(255,250,238,0.55)' };
  return (
    <svg
      key={holiday}
      viewBox="0 0 40 32"
      aria-hidden
      className="logo-hat pointer-events-none absolute left-[39%] top-[-15px] h-[22px] w-[28px] sm:top-[-16px] sm:h-[24px] sm:w-[30px]"
    >
      <defs>
        <linearGradient id={`g${uid}`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#F3E6C8" />
          <stop offset="0.3" stopColor="#D4B77F" />
          <stop offset="0.55" stopColor="#A9854C" />
          <stop offset="0.78" stopColor="#D9C092" />
          <stop offset="1" stopColor="#8C6C3C" />
        </linearGradient>
        <linearGradient id={`p${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFBF2" />
          <stop offset="0.6" stopColor="#EFE4CC" />
          <stop offset="1" stopColor="#CDB98F" />
        </linearGradient>
      </defs>
      <Hat id={holiday} p={paint} />
    </svg>
  );
}
