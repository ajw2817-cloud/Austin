import { Translate, useLanguage } from '@/lib/language';
import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MAX_DAYS_AHEAD = 90;

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (s: string) => new Date(`${s}T12:00:00`);

interface Props {
  value: string;
  min: string;
  onChange: (date: string) => void;
  error?: string;
}

export default function BookingCalendar({ value, min, onChange, error }: Props) {
  const { language } = useLanguage();
  const locale = language === 'es' ? 'es-US' : 'en-US';
  const minDate = parse(min);
  const maxDate = new Date(minDate);
  maxDate.setDate(maxDate.getDate() + MAX_DAYS_AHEAD);
  const start = value && value >= min ? parse(value) : minDate;
  const [view, setView] = useState(new Date(start.getFullYear(), start.getMonth(), 1));

  const year = view.getFullYear();
  const month = view.getMonth();
  const lead = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1, 12))];
  while (cells.length % 7) cells.push(null);

  const canPrev = new Date(year, month, 1) > new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  const canNext = new Date(year, month + 1, 1) <= maxDate;
  const todayIso = iso(new Date());
  const maxIso = iso(maxDate);
  const selected = value ? parse(value) : null;

  return (
    <Translate>
    <div className={`surface surface-solid overflow-hidden ${error ? 'ring-1 ring-danger-500/60' : ''}`}>
      <div className="flex items-center justify-between border-b border-champagne-300/15 px-5 py-4 sm:px-6">
        <button type="button" onClick={() => setView(new Date(year, month - 1, 1))} disabled={!canPrev} aria-label="Previous month" className="grid h-10 w-10 place-items-center rounded-full border border-champagne-300/25 text-champagne-200 transition-colors hover:bg-champagne-300/10 disabled:cursor-not-allowed disabled:opacity-30">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="font-display text-[24px] text-ivory sm:text-[28px]" aria-live="polite">
          {view.toLocaleDateString(locale, { month: 'long' })} <span className="text-champagne-200">{year}</span>
        </p>
        <button type="button" onClick={() => setView(new Date(year, month + 1, 1))} disabled={!canNext} aria-label="Next month" className="grid h-10 w-10 place-items-center rounded-full border border-champagne-300/25 text-champagne-200 transition-colors hover:bg-champagne-300/10 disabled:cursor-not-allowed disabled:opacity-30">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-champagne-300/15 px-5 py-4">
        {[0, 1, 2].map((offset) => {
          const date = new Date(minDate);
          date.setDate(date.getDate() + offset);
          const key = iso(date);
          return <button key={key} type="button" aria-pressed={key === value} className={`chip min-h-11 ${key === value ? 'border-champagne-300 text-champagne-100' : ''}`} onClick={() => { onChange(key); setView(new Date(date.getFullYear(), date.getMonth(), 1)); }}>{date.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' })}</button>;
        })}
      </div>
      <div className="p-3 sm:p-5">
        <div className="grid grid-cols-7 pb-2">
          {WEEKDAYS.map((d) => (
            <span key={d} className="py-2 text-center font-label text-[12px] uppercase tracking-[0.16em] text-mist">{d}</span>
          ))}
        </div>
        <div aria-label="Choose a date" className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {cells.map((d, i) => {
            if (!d) return <span key={`e${i}`} aria-hidden />;
            const key = iso(d);
            const disabled = key < min || key > maxIso;
            const isSelected = key === value;
            const isToday = key === todayIso;
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                aria-pressed={isSelected}
                aria-label={d.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric' })}
                onClick={() => onChange(key)}
                className={`relative flex h-12 flex-col items-center justify-center rounded-xl font-label text-[16px] transition-all duration-200 sm:h-16 sm:text-[18px] ${
                  isSelected
                    ? 'bg-champagne-300 text-ink shadow-[0_8px_30px_-8px_rgba(221,187,110,0.7)]'
                    : disabled
                      ? 'cursor-not-allowed text-mist/25'
                      : 'border border-champagne-300/10 bg-ink/40 text-ivory hover:-translate-y-0.5 hover:border-champagne-300/50 hover:bg-champagne-300/10'
                }`}
              >
                {d.getDate()}
                {isToday && <span className="absolute bottom-1.5 text-[9px] uppercase tracking-[0.14em] text-mist/60">Today</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-champagne-300/15 bg-ink/40 px-5 py-4 sm:px-6">
        <CalendarDays className="h-5 w-5 shrink-0 text-champagne-300" />
        <p className="text-[15px] text-ivory">
          {selected ? selected.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : 'Choose a preferred date. Availability and start time require owner confirmation.'}
        </p>
      </div>
      {error && <p role="alert" className="px-5 pb-4 text-[14px] text-danger-300 sm:px-6">{error}</p>}
    </div>
    </Translate>
  );
}
