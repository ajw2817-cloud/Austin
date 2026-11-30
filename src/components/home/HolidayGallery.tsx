import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { HOLIDAYS, type HolidayId } from '@/data/holidays';
import { useActiveHoliday } from '@/lib/holidayTheme';
import { useGallery, type GalleryPhoto } from '@/lib/holidayGallery';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';

function Lightbox({ photos, index, onMove, onClose }: { photos: GalleryPhoto[]; index: number; onMove: (i: number) => void; onClose: () => void }) {
  const photo = photos[index];
  const step = (d: number) => onMove((index + d + photos.length) % photos.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onMove((index + 1) % photos.length);
      if (e.key === 'ArrowLeft') onMove((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, photos.length, onMove, onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-10" role="dialog" aria-modal="true" aria-label={photo.caption}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/90 backdrop-blur-md" />
      <figure key={photo.id} className="anim-fade-up relative w-full max-w-5xl">
        <img src={photo.url} alt={photo.caption} className="max-h-[78vh] w-full rounded-2xl border border-champagne-300/20 object-contain" />
        <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-2 text-ivory">
          <span className="text-[16px]">{photo.caption}</span>
          <span className="font-label text-[13px] tracking-[0.08em] text-mist">
            {[photo.vehicle, `${index + 1} of ${photos.length}`].filter(Boolean).join(' · ')}
          </span>
        </figcaption>
      </figure>
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-champagne-300/30 bg-ink/70 text-ivory">
        <X className="h-5 w-5" />
      </button>
      {photos.length > 1 && (
        <>
          <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-300/30 bg-ink/70 text-ivory transition hover:border-champagne-300">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next photo" className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-300/30 bg-ink/70 text-ivory transition hover:border-champagne-300">
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </div>
  );
}

export default function HolidayGallery() {
  const photos = useGallery();
  const active = useActiveHoliday();
  const [chosen, setChosen] = useState<HolidayId | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  if (!photos || photos.length === 0) return null;

  const available = HOLIDAYS.filter((h) => photos.some((p) => p.holiday === h.id));
  const fallback = available.find((h) => h.id === active?.id) ?? available[0];
  const current = available.find((h) => h.id === chosen) ?? fallback;
  const list = photos.filter((p) => p.holiday === current.id);

  return (
    <section className="px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-site">
        <SectionHeading
          eyebrow="Seasonal work"
          title={<>Holiday-ready, <span className="gilded italic">by hand.</span></>}
          intro="Real vehicles we detailed around each holiday. Tap a photo to see it full size."
        />
        {available.length > 1 && (
          <Reveal>
            <div role="tablist" aria-label="Holiday" className="mb-10 flex flex-wrap justify-center gap-2">
              {available.map((h) => {
                const Icon = h.icon;
                return (
                  <button key={h.id} type="button" role="tab" aria-selected={current.id === h.id} onClick={() => setChosen(h.id)} className="chip">
                    <Icon className="h-4 w-4" strokeWidth={1.5} /> {h.name}
                  </button>
                );
              })}
            </div>
          </Reveal>
        )}
        <ul key={current.id} className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {list.map((p, i) => (
            <li key={p.id} className="anim-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 0.06}s` }}>
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="group relative block w-full overflow-hidden rounded-2xl border border-champagne-300/15 bg-onyx text-left transition-all duration-500 hover:-translate-y-1 hover:border-champagne-300/45 hover:shadow-[0_24px_60px_-28px_rgba(221,187,110,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-300"
              >
                <img src={p.url} alt={p.caption} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/75 to-transparent px-4 pb-3 pt-10">
                  <span className="block truncate text-[14px] text-ivory sm:text-[15px]">{p.caption}</span>
                  {p.vehicle && <span className="block truncate font-label text-[12px] tracking-[0.08em] text-champagne-200">{p.vehicle}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {open !== null && list[open] && <Lightbox photos={list} index={open} onMove={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
