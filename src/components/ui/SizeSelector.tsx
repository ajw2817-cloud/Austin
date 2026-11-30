import { VEHICLE_SIZES } from '@/data/catalog';
import { SIZE_TIERS } from '@/data/prices';

export default function SizeSelector({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Vehicle size" className="flex flex-wrap justify-center gap-2">
      {VEHICLE_SIZES.map((s) => (
        <button
          key={s.id}
          type="button"
          role="radio"
          aria-checked={value === s.id}
          onClick={() => onChange(s.id)}
          className="chip"
        >
          {s.label}
          <span className="text-[12px] text-champagne-300">{SIZE_TIERS.find((t) => t.id === s.tier)?.label} rate</span>
        </button>
      ))}
    </div>
  );
}
