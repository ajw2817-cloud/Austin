import { History } from 'lucide-react';
import { STATUS_META, type BookingRequest } from '@/lib/owner';
import { formatSchedule } from '@/lib/ownerMessages';

interface Props {
  bookings: BookingRequest[];
  loading: boolean;
  error: string;
  onOpen: (id: string) => void;
}

export default function RecentUpdates({ bookings, loading, error, onOpen }: Props) {
  const recent = [...bookings].filter((b) => Number.isFinite(Date.parse(b.updated_at))).sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at) || a.id.localeCompare(b.id)).slice(0, 6);
  return (
    <details id="hq-updates" className="surface mt-8 scroll-mt-24 p-5 sm:p-6">
      <summary className="cursor-pointer font-label text-[18px] text-champagne-100"><History className="mr-2 inline h-5 w-5" /> Recent recorded updates</summary>
      <p className="mt-3 text-[14px] leading-relaxed text-mist">Latest revision of each loaded visit, newest first. This lightweight audit view is not a full change history: earlier values and who made a change are unavailable. Refresh HQ to check for new revisions.</p>
      {loading ? <p role="status" className="mt-5 text-mist">Checking recorded updates…</p> : error ? <p role="status" className="mt-5 text-warning-300">Updates could not be refreshed. Try the HQ refresh control.</p> : recent.length === 0 ? <p className="mt-5 text-mist">No recorded updates to display.</p> : (
        <ul className="mt-5 divide-y divide-champagne-300/15">
          {recent.map((b) => <li key={b.id}>
            <button type="button" onClick={() => onOpen(b.id)} className="min-h-11 w-full rounded-xl py-4 text-left transition-colors hover:bg-champagne-300/5">
              <span className="block font-label text-[16px] text-ivory">{b.reference} · {b.customer_name}</span>
              <span className="mt-1 block text-[14px] text-champagne-100">{b.vehicle_year} {b.vehicle_make} {b.vehicle_model} · {STATUS_META[b.status].label}</span>
              <span className="mt-2 block text-[13px] text-mist">Updated {formatSchedule(b.updated_at)}</span>
              <span className="mt-1 block break-all text-[12px] text-mist">Exact revision: {b.updated_at}</span>
              <span className="mt-2 block text-[13px] text-ivory">{b.review_requested_at ? `Manual follow-up recorded: ${b.review_requested_at}` : 'Manual follow-up: no recorded timestamp'}</span>
            </button>
          </li>)}
        </ul>
      )}
      <p className="mt-4 text-[13px] leading-relaxed text-mist">Follow-up timestamps do not verify sending or delivery. Older entries may reflect opening a text; check message history before contacting again.</p>
    </details>
  );
}
