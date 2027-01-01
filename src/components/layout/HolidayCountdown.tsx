import { useEffect, useRef, useState } from 'react';
import { claimHolidaySignature, countdownFor, holidaySignature, type HolidayId } from '@/data/holidays';
import { useLanguage } from '@/lib/language';

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return now;
}

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), mins: Math.floor((s % 3600) / 60), secs: s % 60 };
}

const pad = (n: number) => String(n).padStart(2, '0');

export default function HolidayCountdown({ id, name, compact }: { id: HolidayId; name: string; compact?: boolean }) {
  const now = useNow();
  const { language } = useLanguage();
  const signature = id === 'christmas' ? holidaySignature(now) : null;
  const previous = useRef(signature);
  const [animatedKey, setAnimatedKey] = useState('');
  const excluded = /^\/(book|checkout)(\/|$)/.test(window.location.pathname);
  useEffect(() => {
    const prior = previous.current;
    previous.current = signature;
    if (excluded || signature?.kind !== 'today') return;
    try {
      const first = claimHolidaySignature(signature.key, window.localStorage);
      if (first && prior?.key === signature.key && prior.kind === 'until' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setAnimatedKey(signature.key);
    } catch { setAnimatedKey(''); }
  }, [signature?.key, signature?.kind, excluded]);
  if (excluded) return null;
  if (signature?.kind === 'today') return <span className="holiday-signature inline-block pt-3 font-label text-sm" data-event={signature.event} data-animate={animatedKey === signature.key} role="status"><span>{language === 'es' ? signature.es : signature.en}</span></span>;
  const cd = signature?.kind === 'until' ? { kind: 'until' as const, target: signature.target } : countdownFor(id, now);
  if (!cd) return null;

  if (cd.kind === 'today') {
    return compact ? (
      <span className="font-label text-[12px] uppercase tracking-[0.16em]">Happy {name}</span>
    ) : (
      <p className="relative mt-4 rounded-2xl border border-[var(--holiday-accent-soft)] bg-[var(--holiday-glow)] px-4 py-3 text-center font-display text-[20px]"><span className="holiday-numeral">Happy {name} from Twofold</span></p>
    );
  }

  const p = parts(cd.target.getTime() - now.getTime());

  if (compact) {
    return (
      <span className="font-label text-[12px] tabular-nums tracking-[0.08em]" aria-label={`${p.days} days, ${p.hours} hours until ${name}`}>
        {p.days}d {pad(p.hours)}:{pad(p.mins)}:{pad(p.secs)}
      </span>
    );
  }

  const units: [number, string][] = [[p.days, 'Days'], [p.hours, 'Hours'], [p.mins, 'Min'], [p.secs, 'Sec']];
  return (
    <div className="relative mt-5" role="timer" aria-label={`${p.days} days, ${p.hours} hours and ${p.mins} minutes until ${name}`}>
      <p className="flex items-center gap-3 font-label text-[10px] uppercase tracking-[0.3em] text-mist">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--holiday-accent-soft)]" aria-hidden />
        Countdown to {name}
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--holiday-accent-soft)]" aria-hidden />
      </p>
      <div className="mt-3 grid grid-cols-4 divide-x divide-[color:var(--holiday-accent-soft)]" aria-hidden>
        {units.map(([v, label]) => (
          <div key={label} className="text-center">
            <span className="holiday-numeral block font-display text-[30px] leading-[1.1] tabular-nums">{label === 'Days' ? v : pad(v)}</span>
            <span className="mt-0.5 block font-label text-[10px] uppercase tracking-[0.22em] text-mist">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
