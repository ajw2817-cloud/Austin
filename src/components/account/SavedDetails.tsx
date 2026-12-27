import { useState, type FormEvent } from 'react';
import { Car, CheckCircle2, Loader2, MapPin, Pencil, Phone } from 'lucide-react';
import { getSize, VEHICLE_SIZES } from '@/data/catalog';
import { saveProfile, type CustomerProfile } from '@/lib/customer';
import type { ContactPreference } from '@/lib/booking';

const BLANK: CustomerProfile = {
  full_name: '', phone: '', email: '', contact_preference: 'text', address_line: '', city: '', zip: '', access_notes: '',
  vehicle_year: '', vehicle_make: '', vehicle_model: '', vehicle_size: 'sedan',
};

const PREFS: ContactPreference[] = ['text', 'call', 'email'];

export default function SavedDetails({ userId, profile, fallbackEmail, onSaved }: { userId: string; profile: CustomerProfile | null; fallbackEmail: string; onSaved: (p: CustomerProfile) => void }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<CustomerProfile>(BLANK);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const open = () => {
    setForm(profile ?? { ...BLANK, email: fallbackEmail });
    setError('');
    setSaved(false);
    setEditing(true);
  };

  const set = (patch: Partial<CustomerProfile>) => setForm((f) => ({ ...f, ...patch }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.zip && !/^\d{5}$/.test(form.zip.trim())) return setError('ZIP code should be 5 digits.');
    if (form.vehicle_year && !/^\d{4}$/.test(form.vehicle_year.trim())) return setError('Vehicle year should be 4 digits.');
    setBusy(true);
    const err = await saveProfile(form, userId);
    setBusy(false);
    if (err) return setError(err);
    onSaved(form);
    setEditing(false);
    setSaved(true);
  };

  if (editing) {
    return (
      <form onSubmit={submit} noValidate className="surface surface-solid p-6 sm:p-8">
        <h2 className="text-[24px] font-medium text-ivory">Edit saved details</h2>
        <p className="mt-1 text-[15px] text-mist">Used to fill in your next booking. You can still change anything before you send it.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Input id="pn" label="Full name" value={form.full_name} onChange={(full_name) => set({ full_name })} autoComplete="name" />
          <Input id="pp" label="Mobile phone" value={form.phone} onChange={(phone) => set({ phone })} autoComplete="tel" type="tel" />
          <Input id="pe" label="Email" value={form.email} onChange={(email) => set({ email })} autoComplete="email" type="email" />
          <div>
            <p className="field-label">Best way to reach you</p>
            <div role="radiogroup" aria-label="Best way to reach you" className="flex gap-2">
              {PREFS.map((p) => (
                <button key={p} type="button" role="radio" aria-checked={form.contact_preference === p} onClick={() => set({ contact_preference: p })} className="chip capitalize">{p}</button>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2"><Input id="pa" label="Street address" value={form.address_line} onChange={(address_line) => set({ address_line })} autoComplete="street-address" /></div>
          <Input id="pc" label="City" value={form.city} onChange={(city) => set({ city })} autoComplete="address-level2" />
          <Input id="pz" label="ZIP code" value={form.zip} onChange={(zip) => set({ zip: zip.replace(/\D/g, '').slice(0, 5) })} autoComplete="postal-code" inputMode="numeric" />
          <div className="sm:col-span-2">
            <label htmlFor="pac" className="field-label">Access notes</label>
            <textarea id="pac" rows={2} className="field" value={form.access_notes} onChange={(e) => set({ access_notes: e.target.value })} placeholder="Gate code, where to park, water access" />
          </div>
          <Input id="vy" label="Vehicle year" value={form.vehicle_year} onChange={(vehicle_year) => set({ vehicle_year: vehicle_year.replace(/\D/g, '').slice(0, 4) })} inputMode="numeric" />
          <Input id="vm" label="Make" value={form.vehicle_make} onChange={(vehicle_make) => set({ vehicle_make })} />
          <Input id="vmo" label="Model" value={form.vehicle_model} onChange={(vehicle_model) => set({ vehicle_model })} />
          <div>
            <label htmlFor="vs" className="field-label">Vehicle size</label>
            <select id="vs" className="field" value={form.vehicle_size} onChange={(e) => set({ vehicle_size: e.target.value })}>
              {VEHICLE_SIZES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
        </div>
        {error && <p role="alert" className="mt-4 text-[14px] text-danger-300">{error}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="btn-primary">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save details</button>
          <button type="button" onClick={() => setEditing(false)} className="btn-ghost">Cancel</button>
        </div>
      </form>
    );
  }

  const vehicle = profile ? [profile.vehicle_year, profile.vehicle_make, profile.vehicle_model].filter(Boolean).join(' ') : '';
  const address = profile ? [profile.address_line, profile.city, profile.zip].filter(Boolean).join(', ') : '';

  return (
    <section className="surface p-6 sm:p-8" aria-labelledby="saved-title">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="saved-title" className="text-[24px] font-medium text-ivory">Saved details</h2>
          <p className="mt-1 text-[15px] text-mist">Filled in automatically when you book.</p>
        </div>
        <button type="button" onClick={open} className="btn-ghost shrink-0"><Pencil className="h-4 w-4" /> {profile ? 'Edit' : 'Add'}</button>
      </div>
      {saved && <p role="status" className="mt-4 flex items-center gap-2 text-[14px] text-success-300"><CheckCircle2 className="h-4 w-4" /> Details saved.</p>}
      {profile ? (
        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          <Item icon={Car} label="Vehicle" value={vehicle ? `${vehicle} · ${getSize(profile.vehicle_size).label}` : 'Not added'} />
          <Item icon={MapPin} label="Service address" value={address || 'Not added'} />
          <Item icon={Phone} label="Contact" value={[profile.full_name, profile.phone, `Prefers ${profile.contact_preference}`].filter(Boolean).join(' · ')} />
        </dl>
      ) : (
        <p className="mt-6 text-[15px] text-mist">Nothing saved yet. Add your details now, or tick "Save my details" when you send your next booking.</p>
      )}
    </section>
  );
}

function Item({ icon: Icon, label, value }: { icon: typeof Car; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 p-4">
      <dt className="flex items-center gap-2 text-[13px] uppercase tracking-[0.14em] text-champagne-200"><Icon className="h-4 w-4" /> {label}</dt>
      <dd className="mt-2 text-[15px] leading-relaxed text-ivory">{value}</dd>
    </div>
  );
}

function Input({ id, label, value, onChange, ...rest }: { id: string; label: string; value: string; onChange: (v: string) => void; type?: string; autoComplete?: string; inputMode?: 'numeric' }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <input id={id} className="field" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
    </div>
  );
}
