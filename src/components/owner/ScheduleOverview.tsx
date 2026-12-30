import { packageName } from '@/data/catalog';
import type { BookingRequest } from '@/lib/owner';
import { scheduleLabel, selectSchedule } from '@/lib/ownerSchedule';

export default function ScheduleOverview({ bookings, now, loading, error, loadedAt, onOpen, onRecords }: {
  bookings: BookingRequest[]; now: number; loading: boolean; error: string; loadedAt: number | null;
  onOpen: (id: string) => void; onRecords: () => void;
}) {
  const schedule = selectSchedule(bookings, now);
  const groups = [
    { title: 'Future scheduled visits', rows: schedule.future, note: 'Chronological by scheduled time. The first is your next scheduled visit.' },
    { title: 'Scheduled time has passed', rows: schedule.past, note: 'Still marked scheduled. Review the record; this does not establish missed service or completion.' },
    { title: 'Schedule date needs review', rows: schedule.undated, note: 'Still marked scheduled, with a missing or invalid date.' },
  ];
  return (
    <section id="hq-schedule" aria-busy={loading} className="owner-ivory owner-today order-[-1] mb-8 min-w-0 scroll-mt-24 rounded-[20px] p-6 lg:order-none lg:mb-0">
      <h2 className="font-display text-[24px] text-ivory">Today / Next scheduled visit</h2>
      <p className="mt-2 text-[13px] text-mist">Lakeland time · ET</p>
      {loading && <p role="status" className="mt-3 text-[14px] text-mist">{loadedAt ? 'Refreshing schedule. Rows below are last loaded, not confirmed current.' : 'Loading schedule…'}</p>}
      {error && <p role="alert" className="mt-3 text-[14px] text-danger-300">Could not refresh the schedule. {loadedAt ? 'Rows below are last loaded, not confirmed current.' : 'Appointment counts are unavailable.'}</p>}
      {loadedAt !== null && <>
        <p className="mt-3 text-[13px] text-mist">{bookings.length} loaded records · Last loaded {scheduleLabel(new Date(loadedAt).toISOString(), now)}. Latest up to 500 records only; older records may be outside this view.</p>
        {groups.map(group => <div key={group.title} className="mt-5 border-t border-champagne-300/15 pt-4">
          <h3 className="font-label text-[16px] text-champagne-100">{group.title} · {group.rows.length} loaded</h3>
          <p className="mt-2 text-[13px] leading-relaxed text-mist">{group.note}</p>
          {group.rows.length === 0 ? <p className="mt-3 text-[14px] text-mist">None in {loading || error ? 'the last loaded' : 'these loaded'} records.</p> : <>
            <ul className="mt-3 space-y-1">
              {group.rows.slice(0, 5).map((booking, index) => <li key={booking.id}>
                <button type="button" onClick={() => onOpen(booking.id)} className={`owner-schedule-row min-h-11 w-full min-w-0 break-words rounded-xl px-3 py-4 text-left transition-colors ${group.rows === schedule.future && index === 0 ? 'owner-next-visit' : ''}`}>
                  {group.rows === schedule.future && index === 0 && <span className="mb-2 block font-label text-[13px]">Next action · Open scheduled visit</span>}
                  <span className="block text-[15px] text-ivory">{booking.customer_name} · {booking.city}</span>
                  <span className="mt-1 block text-[14px] text-champagne-100">{booking.vehicle_year} {booking.vehicle_make} {booking.vehicle_model}</span>
                  <span className="block text-[13px] text-mist">{packageName(booking.package_id)} · {scheduleLabel(booking.scheduled_at, now)}</span>
                  <span className="mt-2 block text-[13px] text-ivory">Service address: {[booking.address_line, booking.city, booking.zip].filter(Boolean).join(', ') || 'Not recorded'}</span>
                  {booking.access_notes && <span className="mt-1 block text-[13px] text-mist">Access: {booking.access_notes}</span>}
                </button>
              </li>)}
            </ul>
            {group.rows.length > 5 && <p className="mt-2 text-[13px] text-mist">Showing 5 of {group.rows.length} loaded visits. Open scheduled records below for the remaining {group.rows.length - 5}.</p>}
          </>}
        </div>)}
        <a href="#hq-records" onClick={onRecords} className="btn-ghost mt-5">View all loaded scheduled records</a>
      </>}
    </section>
  );
}
