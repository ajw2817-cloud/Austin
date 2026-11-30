import { CalendarClock, RotateCcw } from 'lucide-react';
import { getService, getSize } from '@/data/catalog';
import { money } from '@/lib/pricing';
import { usePrices } from '@/lib/prices';
import type { PastRequest } from '@/lib/customer';

const STATUS: Record<string, { label: string; tone: string }> = {
  requested: { label: 'Request received', tone: 'border-warning-500/50 bg-warning-500/10 text-warning-300' },
  quoted: { label: 'Quote sent', tone: 'border-champagne-300/40 bg-champagne-300/10 text-champagne-200' },
  approved: { label: 'Approved', tone: 'border-emerald-400/50 bg-emerald-400/10 text-emerald-200' },
  scheduled: { label: 'Scheduled', tone: 'border-success-500/50 bg-success-500/10 text-success-300' },
  completed: { label: 'Completed', tone: 'border-platinum/30 bg-platinum/10 text-ivory' },
  cancelled: { label: 'Cancelled', tone: 'border-danger-500/40 bg-danger-500/10 text-danger-300' },
};

const dateLabel = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function BookingHistory({ requests, onBookAgain }: { requests: PastRequest[] | null; onBookAgain: (r: PastRequest) => void }) {
  const prices = usePrices();
  return (
    <section className="surface p-6 sm:p-8" aria-labelledby="history-title">
      <h2 id="history-title" className="text-[24px] font-medium text-ivory">Your bookings</h2>
      <p className="mt-1 text-[15px] text-mist">Requests sent while signed in. Booking again uses today's prices and asks for a new date.</p>
      {requests === null ? (
        <p role="alert" className="mt-6 text-[15px] text-danger-300">We could not load your bookings. Refresh the page to try again.</p>
      ) : requests.length === 0 ? (
        <p className="mt-6 text-[15px] text-mist">No bookings yet. Your requests will appear here after you send them.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {requests.map((r) => {
            const service = getService(r.package_id);
            const status = STATUS[r.status] ?? STATUS.requested;
            const vehicle = [r.vehicle_year, r.vehicle_make, r.vehicle_model].filter(Boolean).join(' ');
            const total = r.quoted_total ?? r.estimate_total;
            return (
              <li key={r.reference} className="flex flex-col gap-4 rounded-2xl border border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-label text-[18px] text-ivory">{service?.name ?? 'Custom request'}</span>
                    <span className={`rounded-full border px-3 py-0.5 text-[12px] ${status.tone}`}>{status.label}</span>
                  </div>
                  <p className="mt-1 text-[14px] text-mist">{vehicle || getSize(r.vehicle_size).label} · Ref {r.reference}</p>
                  <p className="mt-1 flex items-center gap-2 text-[14px] text-mist">
                    <CalendarClock className="h-4 w-4 text-champagne-300" />
                    {r.scheduled_at ? `Scheduled ${dateLabel(r.scheduled_at)}` : `Requested for ${dateLabel(r.preferred_date)}`}
                    <span aria-hidden>·</span> {r.quoted_total != null ? 'Quoted' : 'Estimate'} {money(Number(total))}
                  </p>
                </div>
                {service && (
                  <button type="button" onClick={() => onBookAgain(r)} className="btn-ghost shrink-0" aria-label={`Book ${service.name} again`}>
                    <RotateCcw className="h-4 w-4" /> Book again · {money(prices.pkg(service.id, r.vehicle_size))}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
