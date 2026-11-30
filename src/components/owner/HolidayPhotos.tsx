import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { HOLIDAYS, type HolidayId } from '@/data/holidays';
import { addGalleryPhoto, checkPhotoFile, fetchGallery, removeGalleryPhoto, type GalleryPhoto } from '@/lib/holidayGallery';

export default function HolidayPhotos() {
  const [holiday, setHoliday] = useState<HolidayId>(HOLIDAYS[0].id);
  const [rows, setRows] = useState<GalleryPhoto[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const load = () =>
    fetchGallery().then((r) => {
      setLoadFailed(r === null);
      setRows(r ?? []);
    });

  useEffect(() => {
    load();
  }, []);

  const pick = (f: File | undefined) => {
    if (!f) return setFile(null);
    const invalid = checkPhotoFile(f);
    if (invalid) {
      setFile(null);
      if (input.current) input.current.value = '';
      return setMsg({ ok: false, text: invalid });
    }
    setMsg(null);
    setFile(f);
  };

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return setMsg({ ok: false, text: 'Choose a photo first.' });
    const cap = caption.trim();
    if (!cap) return setMsg({ ok: false, text: 'Add a short caption describing the work.' });
    setBusy(true);
    const err = await addGalleryPhoto(holiday, file, cap, vehicle.trim());
    setBusy(false);
    if (err) return setMsg({ ok: false, text: err });
    setMsg({ ok: true, text: 'Photo added to the gallery.' });
    setFile(null);
    setCaption('');
    setVehicle('');
    if (input.current) input.current.value = '';
    load();
  };

  const remove = async (photo: GalleryPhoto) => {
    setBusy(true);
    const err = await removeGalleryPhoto(photo);
    setBusy(false);
    if (err) return setMsg({ ok: false, text: err });
    setRows((r) => (r ?? []).filter((x) => x.id !== photo.id));
    setMsg({ ok: true, text: 'Photo removed.' });
  };

  const list = (rows ?? []).filter((p) => p.holiday === holiday);
  const name = HOLIDAYS.find((h) => h.id === holiday)?.name ?? '';

  return (
    <div className="rounded-2xl border border-champagne-300/15 bg-ink/40 p-5">
      <p className="eyebrow">Holiday photo gallery</p>
      <p className="mt-2 text-[14px] text-mist">
        Photos of real cars you detailed, grouped by holiday. They appear on the home page under &ldquo;Seasonal work.&rdquo; Only upload your own photos, and leave out license plates and faces unless the customer agreed. The gallery stays hidden until you add a photo.
      </p>

      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Holiday">
        {HOLIDAYS.map((h) => (
          <button key={h.id} type="button" role="tab" aria-selected={holiday === h.id} onClick={() => setHoliday(h.id)} className="chip">
            {h.name} <span className="text-mist">{(rows ?? []).filter((p) => p.holiday === h.id).length}</span>
          </button>
        ))}
      </div>

      <form onSubmit={add} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="hp-file" className="field-label">Photo (JPG, PNG or WebP, up to 10 MB)</label>
          <input
            ref={input}
            id="hp-file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => pick(e.target.files?.[0])}
            className="field file:mr-3 file:rounded-full file:border-0 file:bg-champagne-300/15 file:px-3 file:py-1 file:text-champagne-100"
          />
        </div>
        <div>
          <label htmlFor="hp-caption" className="field-label">Caption</label>
          <input id="hp-caption" maxLength={120} className="field" placeholder="Cabin reset after a trunk-or-treat" value={caption} onChange={(e) => setCaption(e.target.value)} />
        </div>
        <div>
          <label htmlFor="hp-vehicle" className="field-label">Vehicle (optional)</label>
          <input id="hp-vehicle" maxLength={60} className="field" placeholder="2022 Kia Telluride" value={vehicle} onChange={(e) => setVehicle(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Add to {name}
          </button>
          {msg && <p role="status" className={`text-[14px] ${msg.ok ? 'text-success-300' : 'text-danger-300'}`}>{msg.text}</p>}
        </div>
      </form>

      <div className="mt-6 border-t border-champagne-300/10 pt-5">
        {loadFailed ? (
          <p role="alert" className="text-[14px] text-danger-300">Could not load the gallery. Please try again.</p>
        ) : rows === null ? (
          <p className="flex items-center gap-2 text-[14px] text-mist"><Loader2 className="h-4 w-4 animate-spin" /> Loading photos…</p>
        ) : list.length === 0 ? (
          <p className="text-[14px] text-mist">No {name} photos yet.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {list.map((p) => (
              <li key={p.id} className="group relative overflow-hidden rounded-xl border border-champagne-300/10 bg-onyx/60">
                <img src={p.url} alt={p.caption} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                <p className="truncate px-3 py-2 text-[12px] text-mist">{p.caption}</p>
                <button
                  type="button"
                  onClick={() => remove(p)}
                  disabled={busy}
                  aria-label={`Remove photo: ${p.caption}`}
                  className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-ink/80 text-mist backdrop-blur transition hover:border-danger-300/60 hover:text-danger-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
