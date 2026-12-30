import { Translate } from '@/lib/language';
import { radioKeyboard } from '@/components/book/radioKeyboard';
import { CheckCircle2, Info, Sun, Sunrise, Sunset } from 'lucide-react';
import { earliestDate, TIME_WINDOWS, type ContactPreference } from '@/lib/booking';
import { townForZip } from '@/data/serviceArea';
import { Field, StepTitle, type StepProps } from './Field';
import AddressAutocomplete from './AddressAutocomplete';
import BookingCalendar from './BookingCalendar';
import PreparationGuide from '@/components/book/PreparationGuide';

const WINDOW_ICONS = { morning: Sunrise, midday: Sun, afternoon: Sunset };

const PREFS: { id: ContactPreference; label: string }[] = [
  { id: 'text', label: 'Text' },
  { id: 'call', label: 'Call' },
  { id: 'email', label: 'Email' },
];

export function ScheduleStep({ draft, update, errors }: StepProps) {
  const town = draft.zip.length === 5 ? townForZip(draft.zip) : undefined;
  return (
    <Translate>
    <div>
      <StepTitle title="When and where?" text="Pick your preferred time. We confirm the exact start time when we reply." />
      <p className="field-label">Preferred date</p>
      <BookingCalendar value={draft.preferredDate} min={earliestDate()} onChange={(preferredDate) => update({ preferredDate })} error={errors.preferredDate} />
      <p className="field-label mt-8">Preferred start window</p>
      <div role="radiogroup" aria-label="Preferred start window" className="grid gap-3 sm:grid-cols-3">
        {TIME_WINDOWS.map((w) => {
          const Icon = WINDOW_ICONS[w.id];
          const on = draft.preferredWindow === w.id;
          return (
            <button key={w.id} type="button" role="radio" {...radioKeyboard(TIME_WINDOWS.map(item => item.id), draft.preferredWindow, w.id)} aria-describedby={errors.preferredWindow ? 'window-error' : undefined} aria-invalid={!!errors.preferredWindow} aria-checked={on} onClick={() => update({ preferredWindow: w.id })} className={`surface surface-hover flex items-center gap-4 p-5 text-left sm:flex-col sm:items-start ${on ? 'surface-active' : ''}`}>
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors ${on ? 'border-champagne-300 bg-champagne-300 text-ink' : 'border-champagne-300/30 text-champagne-200'}`}>
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-label text-[18px] text-ivory">{w.label}</span>
                <span className="block text-[14px] text-mist">{w.time}</span>
              </span>
            </button>
          );
        })}
      </div>
      {errors.preferredWindow && <p id="window-error" role="alert" className="mt-2 text-[14px] text-danger-300">{errors.preferredWindow}</p>}

      <div className="hairline my-10" />

      <div className="grid gap-5">
        <Field label="Street address" htmlFor="addr" error={errors.addressLine}>
          <AddressAutocomplete
            id="addr"
            value={draft.addressLine}
            onChange={(addressLine) => update({ addressLine })}
            onPick={(s) => update({ addressLine: s.street, city: s.city || draft.city, zip: s.zip || draft.zip })}
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-[1fr_160px]">
          <Field label="City" htmlFor="city" error={errors.city}>
            <input id="city" autoComplete="address-level2" maxLength={80} className="field" value={draft.city} onChange={(e) => update({ city: e.target.value })} placeholder="Lakeland" />
          </Field>
          <Field label="ZIP code" htmlFor="zip" error={errors.zip}>
            <input
              id="zip"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              className="field"
              value={draft.zip}
              onChange={(e) => {
                const zip = e.target.value.replace(/\D/g, '').slice(0, 5);
                const found = zip.length === 5 ? townForZip(zip) : undefined;
                update(found && !draft.city.trim() ? { zip, city: found } : { zip });
              }}
              placeholder="33801"
            />
          </Field>
        </div>
        {draft.zip.length === 5 && (
          town ? (
            <p className="flex items-center gap-2 text-[15px] text-success-300"><CheckCircle2 className="h-4 w-4" /> Great, {town} is in our service area.</p>
          ) : (
            <p className="flex items-start gap-2 text-[15px] text-warning-300"><Info className="mt-0.5 h-4 w-4 shrink-0" /> This ZIP is outside our usual area. Send your request and we will let you know if we can make the trip.</p>
          )
        )}
        <Field label="Parking and access notes" htmlFor="access" hint="Gate codes, where to park, HOA rules. Optional.">
          <textarea id="access" rows={2} maxLength={600} className="field resize-y" value={draft.accessNotes} onChange={(e) => update({ accessNotes: e.target.value })} />
        </Field>
      </div>
      <PreparationGuide />
    </div>
    </Translate>
  );
}

export function ContactStep({ draft, update, errors }: StepProps) {
  return (
    <Translate>
    <div>
      <StepTitle title="How do we reach you?" text="We use this only to confirm and manage your appointment." />
      <div className="grid gap-5">
        <Field label="Full name" htmlFor="name" error={errors.name}>
          <input id="name" autoComplete="name" maxLength={120} className="field" value={draft.name} onChange={(e) => update({ name: e.target.value })} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Mobile phone" htmlFor="phone" error={errors.phone}>
            <input id="phone" type="tel" autoComplete="tel" maxLength={30} className="field" value={draft.phone} onChange={(e) => update({ phone: e.target.value })} placeholder="(863) 555-0123" />
          </Field>
          <Field label="Email (optional)" htmlFor="email" error={errors.email}>
            <input id="email" type="email" autoComplete="email" maxLength={200} className="field" value={draft.email} onChange={(e) => update({ email: e.target.value })} />
          </Field>
        </div>
        <div>
          <p className="field-label">Best way to reach you</p>
          <div role="radiogroup" aria-label="Contact preference" className="flex flex-wrap gap-2">
            {PREFS.map((p) => (
              <button key={p.id} type="button" role="radio" {...radioKeyboard(PREFS.map(item => item.id), draft.contactPreference, p.id)} aria-checked={draft.contactPreference === p.id} onClick={() => update({ contactPreference: p.id })} className={`chip min-h-[44px] ${draft.contactPreference === p.id ? 'border-champagne-200 bg-champagne-300/15 text-ivory' : ''}`}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <Field label="Referred by a friend? (optional)" htmlFor="referred" hint="Their name, so we can note the introduction. No referral discount is applied to this request.">
          <input id="referred" maxLength={80} className="field" value={draft.referredBy} onChange={(e) => update({ referredBy: e.target.value })} />
        </Field>
      </div>
    </div>
    </Translate>
  );
}
