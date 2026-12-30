import { Translate } from '@/lib/language';
import { VEHICLE_SIZES } from '@/data/catalog';
import { SIZE_TIERS } from '@/data/prices';

const SHORT_LABELS: Record<string, string> = { sedan: 'Sedan / coupe', suv2: '2-row SUV', truck: 'Truck', suv3: '3-row / van / XL' };

export default function SizeSelector({ value, onChange, compact = false }: { value: string; onChange: (id: string) => void; compact?: boolean }) {
  return (
    <Translate>
    <div role="radiogroup" aria-label="Vehicle size" className={compact ? 'grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-center' : 'flex flex-wrap justify-center gap-2'}>
      {VEHICLE_SIZES.map((s) => (
        <button
          key={s.id}
          type="button"
          role="radio"
          aria-checked={value === s.id}
          aria-label={`${s.label}, ${SIZE_TIERS.find((t) => t.id === s.tier)?.label} rate`}
          onClick={() => onChange(s.id)}
          className={compact ? 'chip justify-center !px-2 !text-[13px] sm:!px-4 sm:!text-[14px]' : 'chip'}
        >
          {compact ? <><span className="sm:hidden">{SHORT_LABELS[s.id]}</span><span className="hidden sm:inline">{s.label}</span></> : s.label}
          <span className={compact ? 'hidden text-[12px] text-champagne-300 sm:inline' : 'text-[12px] text-champagne-300'}>{SIZE_TIERS.find((t) => t.id === s.tier)?.label} rate</span>
        </button>
      ))}
    </div>
    </Translate>
  );
}
