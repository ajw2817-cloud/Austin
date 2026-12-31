import { Bus, Car, CarFront, Truck } from 'lucide-react';
import { radioKeyboard } from '@/components/book/radioKeyboard';
import { Translate } from '@/lib/language';
import { VEHICLE_SIZES } from '@/data/catalog';
import { SIZE_TIERS } from '@/data/prices';

const VEHICLE_ICONS = { sedan: Car, suv2: CarFront, truck: Truck, suv3: Bus };

const SHORT_LABELS: Record<string, string> = { sedan: 'Sedan / coupe', suv2: '2-row SUV', truck: 'Truck', suv3: '3-row / van / XL' };

export default function SizeSelector({ value, onChange, compact = false, illustrated = false }: { value: string; onChange: (id: string) => void; compact?: boolean; illustrated?: boolean }) {
  return (
    <Translate>
    <div role="radiogroup" aria-label="Vehicle size" className={illustrated ? 'package-size-selector grid grid-cols-2 gap-2 sm:flex sm:flex-wrap' : compact ? 'grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-center' : 'flex flex-wrap justify-center gap-2'}>
      {VEHICLE_SIZES.map((s) => {
        const Icon = VEHICLE_ICONS[s.id];
        return (
        <button
          key={s.id}
          type="button"
          role="radio"
          aria-checked={value === s.id}
          aria-label={`${s.label}, ${SIZE_TIERS.find((t) => t.id === s.tier)?.label} rate`}
          {...(illustrated ? radioKeyboard(VEHICLE_SIZES.map(size => size.id), value, s.id) : {})}
          onClick={() => onChange(s.id)}
          className={compact ? 'chip justify-center !px-2 !text-[13px] sm:!px-4 sm:!text-[14px]' : 'chip'}
        >
          {illustrated && <Icon aria-hidden="true" className="h-6 w-8 shrink-0" strokeWidth={1.25} />}
          {compact ? <><span className="sm:hidden">{SHORT_LABELS[s.id]}</span><span className="hidden sm:inline">{s.label}</span></> : s.label}
          <span className={compact ? 'hidden text-[12px] text-champagne-300 sm:inline' : 'text-[12px] text-champagne-300'}>{SIZE_TIERS.find((t) => t.id === s.tier)?.label} rate</span>
        </button>
        );
      })}
    </div>
    </Translate>
  );
}
