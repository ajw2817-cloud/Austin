import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronUp, Leaf } from 'lucide-react';
import { Link, navigate } from '@/lib/router';
import { HOLIDAYS, seasonalFrameAllowed, seasonalFramePreview, type Holiday, type Particle } from '@/data/holidays';
import { playSoft, playThemeSwitch } from '@/lib/sound';
import HolidayCountdown from '@/components/layout/HolidayCountdown';
import HolidaySilhouette, { SeasonalFrameAccent } from '@/components/ui/HolidaySilhouette';

const COUNT: Record<Particle, number> = { snow: 14, leaves: 8, embers: 2, petals: 8 };
const LEAF_TONES = ['#C98A4A', '#D8B272', '#A8683C', '#C9AE80'];
const PETAL_TONES = ['#E9C3C6', '#B9D9C4', '#EADBBE', '#F1E0D6'];
const COLLAPSE_KEY = 'twofold:holiday-collapsed';

function seeded(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function Particles({ kind }: { kind: Particle }) {
  const items = useMemo(
    () =>
      Array.from({ length: COUNT[kind] }, (_, i) => {
        const r = (s: number) => seeded(i, s);
        const duration = kind === 'embers' ? 10 + r(2) * 10 : kind === 'snow' ? 14 + r(2) * 14 : 16 + r(2) * 14;
        return {
          left: `${r(1) * 100}%`,
          size: kind === 'snow' ? 2 + r(3) * 2 : kind === 'embers' ? 2 + r(3) * 3 : 12 + r(3) * 10,
          style: {
            '--drift': `${(r(4) - 0.5) * 160}px`,
            '--spin': `${(r(5) - 0.5) * 720}deg`,
            animationDuration: `${duration}s`,
            animationDelay: `${-r(6) * duration}s`,
            opacity: kind === 'snow' ? 0.18 + r(7) * 0.22 : 0.2 + r(7) * 0.2,
          } as CSSProperties,
          tone: (kind === 'leaves' ? LEAF_TONES : PETAL_TONES)[i % 4],
        };
      }),
    [kind],
  );

  if (kind === 'embers') return (
    <div aria-hidden className="holiday-particles pointer-events-none fixed inset-0 z-0 overflow-hidden motion-reduce:hidden">
      {[0, 1].map((i) => <span key={i} className="holiday-mist" style={{ bottom: `${8 + i * 12}%`, left: i === 0 ? '-12%' : '38%', animationDelay: `${-i * 9}s` }} />)}
    </div>
  );
  const motion = 'holiday-fall';

  return (
    <div aria-hidden className="holiday-particles pointer-events-none fixed inset-0 z-0 overflow-hidden motion-reduce:hidden">
      {items.map((p, i) => (
        <span key={i} className={`absolute top-0 ${motion} ${i >= 8 ? 'hidden sm:block' : ''}`} style={{ ...p.style, left: p.left }}>
          {kind === 'leaves' ? (
            <Leaf style={{ width: p.size, height: p.size, color: p.tone }} strokeWidth={1.5} />
          ) : kind === 'petals' ? (
            <span className="block rounded-[60%_40%_60%_40%]" style={{ width: p.size * 0.7, height: p.size, background: p.tone }} />

          ) : (
            <span className="block rounded-full bg-[#F4ECDC] blur-[0.5px]" style={{ width: p.size, height: p.size }} />
          )}
        </span>
      ))}
    </div>
  );
}

function PreviewSwitcher({ current }: { current: Holiday | null }) {
  const go = (theme: string) => {
    playThemeSwitch();
    navigate(`${window.location.pathname}?theme=${theme}`);
  };
  return (
    <div className="mt-4 border-t border-[var(--holiday-accent-soft,rgba(255,255,255,0.1))] pt-4">
      <p className="font-label text-[11px] uppercase tracking-[0.2em] text-mist">Owner preview</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {HOLIDAYS.map((h) => (
          <button
            key={h.id}
            type="button"
            onClick={() => go(h.id)}
            className={`rounded-full border px-3 py-1.5 font-label text-[12px] transition-all duration-300 ${
              current?.id === h.id ? 'btn-holiday !min-h-0 !px-3 !py-1.5 !text-[12px] border-transparent' : 'border-white/15 bg-white/[0.03] text-ivory hover:border-[var(--holiday-accent-soft,rgba(255,255,255,0.4))]'
            }`}
          >
            {h.name}
          </button>
        ))}
        <button type="button" onClick={() => go('auto')} className="rounded-full border border-white/15 px-3 py-1.5 font-label text-[12px] text-mist hover:border-white/40 hover:text-ivory">
          Exit preview
        </button>
      </div>
    </div>
  );
}

export default function HolidayLayer({ holiday, previewing, atmosphere = false }: { holiday: Holiday | null; previewing: boolean; atmosphere?: boolean }) {
  const [moving, setMoving] = useState(false);
  const [visible, setVisible] = useState(() => !document.hidden);
  const [shown, setShown] = useState(false);
  const [collapsed, setCollapsed] = useState(() => sessionStorage.getItem(COLLAPSE_KEY) !== '0');
  const holidayId = holiday?.id;
  const path = window.location.pathname;
  const frameTheme = seasonalFrameAllowed(path) ? seasonalFramePreview(window.location.search) : null;
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!frameTheme) { setFrame(null); return; }
    const target = document.querySelector<HTMLElement>('#finder .concierge-panel');
    if (!target) return;
    const edge = document.createElement('div');
    edge.setAttribute('aria-hidden', 'true');
    edge.style.pointerEvents = 'none';
    edge.style.position = 'absolute';
    edge.style.inset = '0';
    const previousPosition = target.style.position;
    target.style.position = 'relative';
    target.appendChild(edge);
    setFrame(edge);
    return () => { edge.remove(); target.style.position = previousPosition; };
  }, [frameTheme, path]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    const update = () => {
      window.clearTimeout(timer);
      const enabled = atmosphere && !!holidayId && !media.matches;
      setMoving(enabled);
      if (enabled) timer = window.setTimeout(() => setMoving(false), 24000);
    };
    const visibility = () => setVisible(!document.hidden);
    update();
    media.addEventListener('change', update);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.clearTimeout(timer);
      media.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [holidayId, atmosphere]);

  useEffect(() => {
    if (!holidayId) return setShown(false);
    const t = window.setTimeout(() => setShown(true), previewing ? 200 : 1400);
    return () => window.clearTimeout(t);
  }, [holidayId, previewing]);

  const setCollapse = (next: boolean) => {
    sessionStorage.setItem(COLLAPSE_KEY, next ? '1' : '0');
    setCollapsed(next);
    playSoft();
  };

  if (!seasonalFrameAllowed(path) || (!holiday && !previewing)) return null;
  const Icon = holiday?.icon;

  return (
    <>
      {frame && frameTheme && createPortal(<SeasonalFrameAccent key={frameTheme} holiday={frameTheme} />, frame)}
      {holiday && atmosphere && moving && <div data-season-paused={!visible || undefined}><Particles kind={holiday.particle} /></div>}

      {holiday && shown && Icon && (
        <aside
          key={holiday.id}
          aria-label={`${holiday.name} message`}
          className={`holiday-glass holiday-unfold relative z-20 mx-3 mb-[calc(76px+env(safe-area-inset-bottom))] mt-6 max-w-[calc(100%-24px)] overflow-hidden sm:mx-6 sm:mb-6 sm:max-w-none ${
            collapsed ? 'w-fit rounded-full' : 'rounded-[22px] sm:w-[372px]'
          }`}
        >
          {collapsed ? (
            <button
              type="button"
              onClick={() => setCollapse(false)}
              aria-expanded={false}
              aria-label={`Show ${holiday.name} message`}
              className="holiday-expand group flex min-h-11 w-full flex-wrap items-center gap-2.5 py-2 pl-2.5 pr-3 text-[var(--holiday-accent)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--holiday-accent-soft)] bg-[var(--holiday-glow)]">
                <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
              </span>
              <HolidayCountdown id={holiday.id} name={holiday.name} compact />
              <ChevronUp className="h-4 w-4 text-mist transition-all duration-300 group-hover:-translate-y-0.5 group-hover:text-ivory" />
            </button>
          ) : (
            <div className="holiday-expand relative p-5 sm:p-6">
              <HolidaySilhouette
                holiday={holiday.id}
                className="pointer-events-none absolute bottom-1 right-1 h-10 w-10 text-[var(--holiday-accent)] opacity-[0.06]"
              />
              <div aria-hidden className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[var(--holiday-accent)] to-transparent opacity-80" />
              <div className="relative flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--holiday-accent-soft)] bg-[var(--holiday-glow)] text-[var(--holiday-accent)] shadow-[0_0_24px_-6px_var(--holiday-accent-soft)]">
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-label text-[11px] uppercase tracking-[0.28em] text-[var(--holiday-accent)]">{holiday.name} at Twofold</p>
                  <p className="mt-1.5 font-display text-[21px] leading-[1.2] text-ivory">{holiday.headline}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCollapse(true)}
                  aria-expanded
                  aria-label="Minimize message"
                  title="Minimize"
                  className="-mr-1 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-mist transition-colors hover:bg-white/5 hover:text-ivory"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>
              <p className="relative mt-3 text-[14px] leading-[1.55] text-ivory/75">{holiday.message}</p>
              <HolidayCountdown id={holiday.id} name={holiday.name} />
              <Link
                to={holiday.cta.to}
                onClick={() => !previewing && setCollapse(true)}
                className="btn-holiday group relative mt-5 w-full !min-h-[48px] !text-[14px]"
              >
                {holiday.cta.label} <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
              </Link>
              {previewing && <PreviewSwitcher current={holiday} />}
            </div>
          )}
        </aside>
      )}

      {previewing && !holiday && (
        <aside className="holiday-glass holiday-unfold relative z-20 mx-3 mb-[calc(76px+env(safe-area-inset-bottom))] mt-6 max-w-[calc(100%-24px)] rounded-[22px] p-5 sm:mx-6 sm:mb-6 sm:w-[372px] sm:max-w-none">
          <p className="text-[14px] text-mist">Holiday themes are off for this preview.</p>
          <PreviewSwitcher current={null} />
        </aside>
      )}
    </>
  );
}
