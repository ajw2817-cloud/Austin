import { useEffect, useId, useRef, useState } from 'react';
import { Loader2, MapPin } from 'lucide-react';
import { fetchAddresses, type AddressSuggestion } from '@/lib/lookup';

interface Props {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onPick: (s: AddressSuggestion) => void;
}

export default function AddressAutocomplete({ id, value, onChange, onPick }: Props) {
  const [items, setItems] = useState<AddressSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const typed = useRef(false);
  const listId = useId();

  useEffect(() => {
    if (!typed.current || value.trim().length < 4) {
      setItems([]);
      setLoading(false);
      return;
    }
    const ctrl = new AbortController();
    const t = window.setTimeout(() => {
      setLoading(true);
      fetchAddresses(value, ctrl.signal)
        .then((r) => {
          setItems(r);
          setActive(-1);
          setOpen(true);
        })
        .catch((err) => {
          if (!ctrl.signal.aborted) {
            console.error('address lookup failed', err);
            setItems([]);
          }
        })
        .finally(() => {
          if (!ctrl.signal.aborted) setLoading(false);
        });
    }, 300);
    return () => {
      ctrl.abort();
      window.clearTimeout(t);
    };
  }, [value]);

  const pick = (s: AddressSuggestion) => {
    typed.current = false;
    onPick(s);
    setOpen(false);
    setItems([]);
  };

  const showList = open && items.length > 0;

  return (
    <div className="relative">
      <input
        id={id}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="street-address"
        maxLength={200}
        className="field pr-11"
        value={value}
        placeholder="Start typing, e.g. 123 Lake Morton Dr"
        onChange={(e) => {
          typed.current = true;
          onChange(e.target.value);
        }}
        onFocus={() => items.length && setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (!showList) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => (a + 1) % items.length);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => (a <= 0 ? items.length - 1 : a - 1));
          } else if (e.key === 'Enter' && active >= 0) {
            e.preventDefault();
            pick(items[active]);
          } else if (e.key === 'Escape') setOpen(false);
        }}
      />
      <span aria-hidden className="pointer-events-none absolute right-4 top-[26px] -translate-y-1/2 text-champagne-300">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
      </span>
      {showList && (
        <ul id={listId} role="listbox" className="surface-solid anim-fade-up absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-champagne-300/20 py-2 shadow-2xl">
          {items.map((s, i) => (
            <li
              key={`${s.street}-${s.city}-${i}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(s);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors ${i === active ? 'bg-champagne-300/10' : ''}`}
            >
              <MapPin aria-hidden className="mt-1 h-4 w-4 shrink-0 text-champagne-300" />
              <span>
                <span className="block text-[16px] text-ivory">{s.street}</span>
                <span className="block text-[14px] text-mist">{[s.city, 'FL', s.zip].filter(Boolean).join(', ')}{s.county ? ` · ${s.county} County` : ''}</span>
              </span>
            </li>
          ))}
          <li aria-hidden className="px-4 pt-2 text-[12px] text-mist/60">Not seeing it? Keep typing or fill it in yourself.</li>
        </ul>
      )}
    </div>
  );
}
