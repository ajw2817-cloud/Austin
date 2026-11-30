import { useEffect, useState, type ReactNode } from 'react';
import { CalendarClock, ExternalLink, Loader2, PowerOff } from 'lucide-react';
import { fetchHolidayMode, saveHolidayMode } from '@/lib/owner';
import { playThemeSwitch } from '@/lib/sound';
import { HOLIDAYS, resolveHoliday, type HolidayMode } from '@/data/holidays';

function Switch({ on, label, disabled, onToggle }: { on: boolean; label: string; disabled: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-300 disabled:opacity-60 ${
        on ? 'border-emerald-300 bg-emerald-400' : 'border-champagne-300/25 bg-ink'
      }`}
    >
      <span
        className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full shadow transition-all duration-300 ${
          on ? 'left-[24px] bg-ivory' : 'left-[3px] bg-mist/70'
        }`}
      />
    </button>
  );
}

function Row({ icon, title, note, children }: { icon: JSX.Element; title: string; note: string; children: ReactNode }) {
  return (
    <li className="flex items-center justify-between gap-4 py-3.5">
      <span className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-champagne-300/20 text-champagne-300">{icon}</span>
        <span className="min-w-0">
          <span className="block text-[15px] text-ivory">{title}</span>
          <span className="block text-[13px] text-mist">{note}</span>
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-3">{children}</span>
    </li>
  );
}

export default function HolidaySettings() {
  const [mode, setMode] = useState<HolidayMode | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loadFailed, setLoadFailed] = useState(false);
  const [savedNote, setSavedNote] = useState('');

  const load = () => {
    setLoadFailed(false);
    fetchHolidayMode().then((m) => (m === null ? setLoadFailed(true) : setMode(m)));
  };

  useEffect(load, []);

  const choose = async (next: HolidayMode) => {
    if (mode === null || next === mode) return;
    const prev = mode;
    playThemeSwitch();
    setMode(next);
    setSaving(true);
    setError('');
    setSavedNote('');
    const err = await saveHolidayMode(next);
    setSaving(false);
    if (err) {
      setMode(prev);
      setError(err);
      return;
    }
    setSavedNote('Saved. Visitors see this the next time a page loads.');
  };

  if (loadFailed) {
    return (
      <div role="alert" className="mt-6 rounded-2xl border border-danger-500/40 bg-danger-500/10 p-5 text-[14px] text-danger-300">
        We could not load your holiday setting, so nothing can be changed right now.{' '}
        <button type="button" onClick={load} className="underline">Try again</button>
      </div>
    );
  }

  const live = mode ? resolveHoliday(mode, new Date()) : null;
  const busy = saving || mode === null;

  return (
    <div className="mt-6 rounded-2xl border border-champagne-300/15 bg-ink/40 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">Holiday themes</p>
        {saving && <Loader2 className="h-4 w-4 animate-spin text-mist" aria-label="Saving" />}
      </div>

      <div className="mt-4 rounded-xl border border-champagne-300/10 bg-onyx/60 px-4 py-3" role="status">
        <p className="font-label text-[11px] uppercase tracking-[0.2em] text-mist">Live on your site</p>
        <p className="mt-1 text-[15px] text-ivory">
          {mode === null ? 'Loading…' : live ? `${live.name} theme` : 'No holiday theme'}
          {mode === 'auto' && <span className="text-mist"> · following the calendar</span>}
          {mode !== null && mode !== 'auto' && <span className="text-mist"> · set by you</span>}
        </p>
      </div>

      <ul className="mt-2 divide-y divide-champagne-300/10">
        <Row icon={<CalendarClock className="h-4 w-4" strokeWidth={1.5} />} title="Follow the calendar" note="Themes switch on and off by date">
          <Switch on={mode === 'auto'} label="Follow the calendar" disabled={busy} onToggle={() => choose(mode === 'auto' ? 'off' : 'auto')} />
        </Row>
        {HOLIDAYS.map((h) => (
          <Row key={h.id} icon={<h.icon className="h-4 w-4" strokeWidth={1.5} />} title={h.name} note={mode === h.id ? 'Forced on until you change it' : h.season}>
            <a href={`/?theme=${h.id}`} target="_blank" rel="noreferrer" aria-label={`Preview ${h.name}`} className="text-mist transition-colors hover:text-champagne-300">
              <ExternalLink className="h-4 w-4" />
            </a>
            <Switch on={mode === h.id} label={`Force ${h.name} theme on`} disabled={busy} onToggle={() => choose(mode === h.id ? 'auto' : h.id)} />
          </Row>
        ))}
        <Row icon={<PowerOff className="h-4 w-4" strokeWidth={1.5} />} title="All themes off" note="Hide holiday looks, even on holidays">
          <Switch on={mode === 'off'} label="Turn all holiday themes off" disabled={busy} onToggle={() => choose(mode === 'off' ? 'auto' : 'off')} />
        </Row>
      </ul>

      {error && <p role="alert" className="mt-3 text-[14px] text-danger-300">{error}</p>}
      {savedNote && !error && <p role="status" className="mt-3 text-[14px] text-success-300">{savedNote}</p>}
      <p className="mt-3 text-[13px] text-mist">
        The arrow next to each holiday opens your site in a new tab as that holiday, for you only. Use Exit preview on that page to go back.
      </p>
      <p className="mt-3 text-[13px] text-mist">Only one choice can be on at a time. Turning off a forced holiday goes back to the calendar.</p>
    </div>
  );
}
