import { Translate } from '@/lib/language';
import { radioKeyboard } from '@/components/book/radioKeyboard';
import { Check, ClipboardCheck, Sparkles } from 'lucide-react';
import { ADDONS, BUNDLES, VEHICLE_SIZES, getService, selectableAddons } from '@/data/catalog';
import { SIZE_TIERS } from '@/data/prices';
import { PLANS } from '@/data/club';
import { CONDITION_FLAGS, needsAssessment, type Condition } from '@/lib/booking';
import { money } from '@/lib/pricing';
import { usePrices } from '@/lib/prices';
import { Field, StepTitle, type StepProps } from './Field';
import VehiclePicker from './VehiclePicker';
import PackagePicker from './PackagePicker';

const CONDITIONS: { id: Condition; label: string; text: string; img: string }[] = [
  { id: 'light', label: 'Light', text: 'Dust, crumbs, a few marks', img: '/scenes/before-interior-light.jpg' },
  { id: 'moderate', label: 'Moderate', text: 'Daily-driver build-up', img: '/scenes/before-interior-moderate.jpg' },
  { id: 'heavy', label: 'Heavy', text: 'Spills, stains, sand, clutter', img: '/scenes/before-interior-heavy.jpg' },
];

export function VehicleStep({ draft, update, errors }: StepProps) {
  const toggleFlag = (id: string) =>
    update({ conditionFlags: draft.conditionFlags.includes(id) ? draft.conditionFlags.filter((f) => f !== id) : [...draft.conditionFlags, id] });

  return (
    <Translate>
    <div>
      <StepTitle title="Tell us about your vehicle" text="This helps us bring the right products and give you an accurate price." />
      <VehiclePicker draft={draft} update={update} errors={errors} />

      <p className="field-label mt-8">Vehicle size</p>
      <div role="radiogroup" aria-label="Vehicle size" className="grid gap-3 sm:grid-cols-2">
        {VEHICLE_SIZES.map((s) => (
          <button key={s.id} type="button" role="radio" {...radioKeyboard(VEHICLE_SIZES.map(item => item.id), draft.sizeId, s.id)} aria-describedby={errors.sizeId ? 'vehicle-size-error' : undefined} aria-invalid={!!errors.sizeId} aria-checked={draft.sizeId === s.id} onClick={() => update({ sizeId: s.id })} className={`surface surface-hover flex items-center justify-between gap-4 p-4 text-left ${draft.sizeId === s.id ? 'surface-active' : ''}`}>
            <span>
              <span className="block font-label text-[17px] text-ivory">{s.label}</span>
              <span className="block text-[14px] text-mist">{s.example}</span>
            </span>
            <span className="shrink-0 font-label text-[13px] uppercase tracking-[0.12em] text-champagne-200">{SIZE_TIERS.find((t) => t.id === s.tier)?.label} rate</span>
          </button>
        ))}
      </div>

      {errors.sizeId && <p id="vehicle-size-error" role="alert" className="mt-2 text-[14px] text-danger-300">{errors.sizeId}</p>}
      <label className="mt-5 flex cursor-pointer items-start gap-4 rounded-2xl border border-champagne-300/15 bg-ink/40 p-4">
        <input type="checkbox" className="mt-1 h-5 w-5 accent-[#DDBB6E]" checked={draft.specialMaterials} onChange={(e) => update({ specialMaterials: e.target.checked })} />
        <span>
          <span className="block font-label text-[16px] text-ivory">Suede, Alcantara or other delicate finishes</span>
          <span className="block text-[14px] text-mist">Tell us about delicate interior materials so we can review suitable care. No treatment or extra charge is selected here.</span>
        </span>
      </label>

      <p className="field-label mt-8">Current condition</p>
      <div role="radiogroup" aria-label="Current condition" className="grid gap-3 sm:grid-cols-3">
        {CONDITIONS.map((c) => (
          <button key={c.id} type="button" role="radio" {...radioKeyboard(CONDITIONS.map(item => item.id), draft.condition, c.id)} aria-describedby={errors.condition ? 'condition-error' : undefined} aria-invalid={!!errors.condition} aria-checked={draft.condition === c.id} onClick={() => update({ condition: c.id })} className={`surface surface-hover overflow-hidden text-left ${draft.condition === c.id ? 'surface-active' : ''}`}>
            <img src={c.img} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
            <span className="block p-4">
              <span className="flex items-center justify-between font-label text-[17px] text-ivory">
                {c.label} {draft.condition === c.id && <Check className="h-4 w-4 text-champagne-300" />}
              </span>
              <span className="block text-[14px] text-mist">{c.text}</span>
            </span>
          </button>
        ))}
      </div>
      {errors.condition && <p id="condition-error" role="alert" className="mt-2 text-[14px] text-danger-300">{errors.condition}</p>}
      <p className="mt-3 text-[13px] text-mist/70">Photos are illustrative examples.</p>

      <fieldset className="mt-8">
        <legend className="field-label">Anything specific? <span className="normal-case tracking-normal text-mist">(optional, choose any)</span></legend>
        <div className="flex flex-wrap gap-2">
          {CONDITION_FLAGS.map((f) => {
            const on = draft.conditionFlags.includes(f.id);
            return (
              <button key={f.id} type="button" aria-pressed={on} onClick={() => toggleFlag(f.id)} className={`inline-flex items-center gap-2 rounded-full border min-h-[44px] px-4 py-2 text-[14px] transition-colors ${on ? 'border-champagne-300/70 bg-champagne-300/15 text-ivory' : 'border-champagne-300/20 bg-ink/40 text-mist hover:border-champagne-300/45 hover:text-ivory'}`}>
                {on && <Check className="h-3.5 w-3.5 text-champagne-300" />} {f.label}
              </button>
            );
          })}
        </div>
      </fieldset>
      {needsAssessment(draft) && <AssessmentNote />}
    </div>
    </Translate>
  );
}

export function AssessmentNote() {
  return (
    <Translate>
    <div className="mt-5 flex gap-3 rounded-xl border border-warning-500/25 bg-warning-500/10 p-4 text-[15px] text-warning-300">
      <ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0" />
      <p>
        <span className="block font-label text-ivory">Additional assessment required</span>
        Standard prices apply to vehicles in typical condition. We will review your notes and send an itemized quote for your approval before confirming your appointment. Nothing is added without your approval.
      </p>
    </div>
    </Translate>
  );
}

export function DetailStep({ draft, update, errors }: StepProps) {
  const prices = usePrices();
  const service = getService(draft.packageId);
  const plan = PLANS.find((p) => p.id === draft.planId);
  const available = selectableAddons(service);
  const toggleAddon = (id: string) =>
    update({ addonIds: draft.addonIds.includes(id) ? draft.addonIds.filter((a) => a !== id) : [...draft.addonIds, id] });
  const bundleIds = (ids: string[]) => ids.filter((id) => available.some((a) => a.id === id) && !service?.includedAddons.includes(id));
  const bundleOn = (ids: string[]) => bundleIds(ids).length > 0 && bundleIds(ids).every((id) => draft.addonIds.includes(id));
  const toggleBundle = (ids: string[]) => {
    const relevant = bundleIds(ids);
    update({ addonIds: bundleOn(ids) ? draft.addonIds.filter((a) => !relevant.includes(a)) : [...new Set([...draft.addonIds, ...relevant])] });
  };
  const priceLabel = (id: string) => {
    const p = prices.addon(id);
    return p === null ? 'Custom quote' : `${money(p)}+`;
  };

  return (
    <Translate>
    <div>
      <StepTitle title="Choose your detail" text="Start with what your vehicle needs, then pick the package. Tap one to see exactly what is included." />
      {plan && (
        <div className="mb-6 flex items-start justify-between gap-4 rounded-2xl border border-champagne-300/40 bg-champagne-300/10 p-4">
          <p className="text-[15px] text-ivory">
            <Sparkles className="mr-2 inline h-4 w-4 text-champagne-300" />
            Interested in <strong>{plan.name}</strong>. We will plan your schedule together after this visit.
          </p>
          <button type="button" onClick={() => update({ planId: '' })} className="shrink-0 font-label text-[14px] text-champagne-200 hover:text-ivory">Remove</button>
        </div>
      )}
      <PackagePicker packageId={draft.packageId} sizeId={draft.sizeId} onChange={(id) => update({ packageId: id })} error={errors.packageId} />
      {errors.packageId && <p id="package-error" role="alert" className="mt-3 text-[14px] text-danger-300">{errors.packageId}</p>}
      {service?.confirmFirst && <p className="mt-4 rounded-xl bg-warning-500/10 p-4 text-[15px] text-warning-300">{service.confirmFirst}</p>}

      <p className="field-label mt-10">Enhancements <span className="normal-case tracking-normal text-mist">(optional)</span></p>
      {!service ? (
        <p className="text-[14px] text-mist">Choose a package first to see the enhancements that suit it.</p>
      ) : (
        <>
          {service.hasInterior && (
            <div className="mb-4 grid gap-3 sm:grid-cols-2">
              {BUNDLES.map((b) => {
                const ids = bundleIds(b.addonIds);
                if (ids.length === 0) return null;
                const on = bundleOn(b.addonIds);
                return (
                  <button key={b.id} type="button" aria-pressed={on} onClick={() => toggleBundle(b.addonIds)} className={`rounded-2xl border p-4 text-left transition-colors ${on ? 'border-champagne-300/60 bg-champagne-300/10' : 'border-champagne-300/15 bg-ink/40 hover:border-champagne-300/40'}`}>
                    <span className="flex items-center justify-between gap-3 font-label text-[16px] text-ivory">
                      {b.name} <span className="text-[12px] uppercase tracking-[0.16em] text-champagne-200">{on ? 'Added' : 'Enhancement set'}</span>
                    </span>
                    <span className="mt-1 block text-[14px] text-mist">{b.description}</span>
                    <span className="mt-2 block text-[14px] text-champagne-200">{ids.some((id) => prices.addon(id) === null) ? 'Custom quote' : `From ${money(ids.reduce((total, id) => total + (prices.addon(id) ?? 0), 0))} before tax`} · No bundle discount applied</span>
                  </button>
                );
              })}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {available.map((a) => {
              const included = service.includedAddons.includes(a.id);
              const checked = included || draft.addonIds.includes(a.id);
              return (
                <label key={a.id} className={`flex items-start gap-4 rounded-2xl border p-4 transition-colors ${checked ? 'border-champagne-300/60 bg-champagne-300/10' : 'border-champagne-300/15 bg-ink/40'} ${included ? 'cursor-default' : 'cursor-pointer hover:border-champagne-300/40'}`}>
                  <input type="checkbox" className="mt-1 h-5 w-5 accent-[#DDBB6E]" checked={checked} disabled={included} onChange={() => toggleAddon(a.id)} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-3 font-label text-[16px] text-ivory">
                      {a.name}
                      <span className="shrink-0 text-champagne-200">{included ? 'Included' : priceLabel(a.id)}</span>
                    </span>
                    <span className="mt-1 block text-[14px] text-mist">{a.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <p className="mt-3 text-[13px] text-mist">Starting prices are confirmed after we see the vehicle. Anything already in your package is marked included and never charged twice. {ADDONS.some((a) => a.pendingApproval) && 'Engine bay cleaning will be offered once both owners complete training.'}</p>
        </>
      )}
      {needsAssessment(draft) && <AssessmentNote />}

      <div className="mt-10">
        <p className="field-label">Routine Care <span className="normal-case tracking-normal text-mist">(optional, we plan it together after this visit)</span></p>
        <div role="radiogroup" aria-label="Routine Care" className="grid gap-3 sm:grid-cols-2">
          {[{ id: '', label: 'Just this visit', sub: 'No schedule for now', price: '' }, ...PLANS.map((p) => ({ id: p.id, label: p.short, sub: p.cadence, price: `${money(prices.pkg('second-nature', draft.sizeId))}/visit before tax` }))].map((o) => {
            const selected = draft.planId === o.id;
            return (
              <button
                key={o.id || 'none'}
                type="button"
                role="radio"
                {...radioKeyboard(['', ...PLANS.map(item => item.id)], draft.planId, o.id)}
                aria-checked={selected}
                onClick={() => update({ planId: o.id })}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-colors ${selected ? 'border-champagne-300/60 bg-champagne-300/10' : 'border-champagne-300/15 bg-ink/40 hover:border-champagne-300/40'}`}
              >
                <span className="min-w-0">
                  <span className="block font-label text-[16px] text-ivory">{o.label}</span>
                  <span className="block text-[13px] text-mist">{o.sub}</span>
                </span>
                {o.price && <span className="min-w-0 text-[13px] text-mist"><span className="block font-label text-[15px] text-champagne-200">Routine Care standard: {o.price}.</span><span className="block">Possible future eligible return rate: {money(prices.member(draft.sizeId))}/visit before tax, subject to owner approval and existing eligibility rules.</span></span>}
              </button>
            );
          })}
        </div>
        <p className="mt-3 flex items-center gap-2 text-[13px] text-mist"><Check className="h-4 w-4 text-success-300" /> Nothing is charged now. Routine Care is pay-per-visit, before tax, with no subscription or automatic billing. Eligibility requires owner review. Any qualifying initial detail is quoted separately from future Maintenance Details; selecting a cadence does not discount this visit.</p>
      </div>

      <div className="mt-8">
        <Field label="What should we check twice?" htmlFor="concerns" hint="Tell us the spot that matters most. Both owners check that spot and start the walk-around there. Include delicate surfaces or areas to avoid; suitable care is reviewed before work. Example: Please check sand under the rear seats in my SUV.">
          <textarea id="concerns" rows={3} maxLength={1200} className="field resize-y" value={draft.concerns} onChange={(e) => update({ concerns: e.target.value })} />
        </Field>
      </div>
    </div>
    </Translate>
  );
}
