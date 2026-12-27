import { AlertTriangle } from 'lucide-react';
import { STATUS_META, type BookingRequest, type BookingUpdate } from '@/lib/owner';
import { formatSchedule } from '@/lib/ownerMessages';
import { money } from '@/lib/pricing';

interface Props {
  record: BookingRequest;
  quote: string;
  when: string;
  notes: string;
  action: BookingUpdate | null;
  blocked: boolean;
  uncertain: boolean;
}

export default function EditConflict({ record, quote, when, notes, action, blocked, uncertain }: Props) {
  const rows = [
    ['Price before tax', money(record.quoted_total ?? record.estimate_total), quote ? `$${quote}` : 'Empty proposal'],
    ['Appointment start', record.scheduled_at ? formatSchedule(record.scheduled_at) : 'Not scheduled', when ? `${when.replace('T', ' at ')} ET (Lakeland)` : 'Not scheduled'],
    ['Status', STATUS_META[record.status].label, action?.status ? STATUS_META[action.status].label : 'No status change proposed'],
    ['Private notes', record.owner_notes || 'None', notes || 'None'],
    ['Manual follow-up', record.review_requested_at ? formatSchedule(record.review_requested_at) : 'No record', action?.review_requested_at ? `${formatSchedule(action.review_requested_at)} — unsaved proposal` : 'No new record proposed'],
  ];
  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-warning-500/50 bg-warning-500/10" aria-label="Review booking conflict">
      <div role={blocked ? 'alert' : 'status'} className="flex items-start gap-3 p-5">
        <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-warning-300" />
        <div>
          <h3 className="font-label text-[18px] text-warning-300">{blocked ? uncertain ? 'Save outcome uncertain — saving paused' : 'Stale edit conflict — saving paused' : 'Reloaded visit — compare before saving'}</h3>
          <p className="mt-2 text-[14px] leading-relaxed text-ivory">{blocked ? 'Your proposals are preserved. Reload the recorded visit below before deciding what to keep. No automatic overwrite or retry will occur.' : 'The recorded visit is now loaded. Your edited values remain proposals until you deliberately save them.'}</p>
          <p className="mt-2 break-all text-[12px] text-mist">Last loaded revision: {record.updated_at}. {blocked && 'Reload to obtain the latest recorded values.'}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 border-y border-warning-500/25 px-5 py-3 font-label text-[14px] text-champagne-100"><span>Recorded · last loaded</span><span>Your proposal · unsaved</span></div>
      <dl className="divide-y divide-warning-500/20">
        {rows.map(([label, recorded, proposed]) => <div key={label} className="p-5"><dt className="mb-2 font-label text-[13px] text-champagne-200">{label}</dt><dd className="grid grid-cols-2 gap-3 text-[14px] leading-relaxed text-ivory"><span className="min-w-0 whitespace-pre-wrap break-words">{recorded}</span><span className="min-w-0 whitespace-pre-wrap break-words">{proposed}</span></dd></div>)}
      </dl>
      <p className="px-5 pb-5 text-[13px] leading-relaxed text-mist">A manual follow-up timestamp is a record only, not proof of sending or delivery.</p>
    </section>
  );
}
