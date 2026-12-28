import { useId, useState } from 'react';
import { ChevronsLeftRight } from 'lucide-react';
import type { CuratedResultPair } from '@/data/results';

export default function ImageComparison({ pair }: { pair: CuratedResultPair }) {
  const [position, setPosition] = useState(50);
  const [failed, setFailed] = useState(false);
  const labelId = useId();
  if (!pair.ownerApproved || !pair.publicationPermissionVerified || !pair.sameVehicleVisitVerified || !pair.matchedFramingVerified) return null;
  if (failed) return <p role="status" className="rounded-xl border border-champagne-200/25 bg-ink/80 p-6 text-[15px] text-ivory">These comparison photos are unavailable. Please try again on your next visit to this page.</p>;
  const imageClass = 'absolute inset-0 h-full w-full object-contain';
  return (
    <figure className="min-w-0 w-full">
      <div className="relative isolate w-full overflow-hidden rounded-2xl border border-champagne-200/40 bg-[#081710] shadow-[inset_0_0_0_1px_rgba(244,232,209,0.16)]" style={{ aspectRatio: `${pair.width} / ${pair.height}` }}>
        <img src={pair.after.src} alt={pair.after.alt} width={pair.width} height={pair.height} loading="lazy" decoding="async" onError={() => setFailed(true)} className={imageClass} />
        <img src={pair.before.src} alt={pair.before.alt} width={pair.width} height={pair.height} loading="lazy" decoding="async" onError={() => setFailed(true)} className={imageClass} style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap justify-between gap-2 text-[12px] text-ivory">
          <span className="rounded-full border border-champagne-200/30 bg-ink/90 px-3 py-1">Before</span>
          <span className="rounded-full border border-champagne-200/30 bg-ink/90 px-3 py-1">After</span>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-[#dcc6a1]" style={{ left: `${position}%` }}>
          <span className="absolute top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#f4e8d1] bg-[linear-gradient(135deg,#f4e8d1,#dcc6a1_45%,#b99a70)] text-ink shadow-lg"><ChevronsLeftRight className="h-5 w-5" /></span>
        </div>
        <input type="range" min={0} max={100} step={1} value={position} onChange={(event) => setPosition(Number(event.target.value))} aria-label="Before and after photo comparison" aria-describedby={labelId} aria-valuetext={`${position}% before, ${100 - position}% after`} className="absolute inset-0 m-0 h-full w-full cursor-ew-resize appearance-none bg-transparent opacity-0 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-champagne-100 [&::-webkit-slider-thumb]:h-11 [&::-webkit-slider-thumb]:w-11 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-champagne-200 [&::-moz-range-thumb]:h-11 [&::-moz-range-thumb]:w-11 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-champagne-200" style={{ touchAction: 'pan-y' }} />
      </div>
      <figcaption id={labelId} className="mt-4 break-words text-[15px] leading-relaxed text-ivory">{pair.caption}</figcaption>
      <p className="mt-2 text-[13px] leading-relaxed text-mist">Slide to compare, or use the arrow keys. View either full photo below.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => setPosition(100)} className="btn-ghost !min-h-11 !px-4 !text-[13px]">Show before</button>
        <button type="button" onClick={() => setPosition(0)} className="btn-ghost !min-h-11 !px-4 !text-[13px]">Show after</button>
      </div>
    </figure>
  );
}
