import { Check, Minus, Gift, MessageSquare, Users } from 'lucide-react';
import { PHONE_SMS } from '@/data/catalog';
import { Reveal } from '@/components/ui/Reveal';

const ROWS: [string, string, string][] = [
  ['Booking', 'Request any open time', 'Preferred scheduling requests from Champagne, whenever our calendar allows'],
  ['Pricing', 'Standard package prices', 'Routine Care member rate on scheduled Maintenance Details'],
  ['Enhancements', 'Standard starting prices', '10% off one (up to $15) at Champagne, 15% (up to $25) at Black Label'],
  ['Your details', 'Shared each time you book', 'Saved in your Private Garage'],
  ['Visit history', 'Not kept for you', 'Care Journal with photos and notes'],
  ['Reaching us', 'Call or text', 'Member inbox, plus call or text'],
  ['New services', 'Announced publicly', 'Hear first when coating and correction are ready'],
  ['Milestones', '', '$20 credits at visits 5 and 10, $25 anniversary credit at Black Label'],
];

export function ClubCompare() {
  return (
    <Reveal className="surface overflow-hidden">
      <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-champagne-300/15 bg-ink/50 px-5 py-4 font-label text-[13px] uppercase tracking-[0.18em] sm:px-8">
        <span className="text-mist">&nbsp;</span>
        <span className="text-mist">Guest</span>
        <span className="text-champagne-200">Club member</span>
      </div>
      <dl className="divide-y divide-champagne-300/10">
        {ROWS.map(([label, guest, member]) => (
          <div key={label} className="grid grid-cols-[1fr_1fr_1fr] gap-3 px-5 py-4 text-[15px] sm:px-8">
            <dt className="font-label text-ivory">{label}</dt>
            <dd className="flex gap-2 text-mist">{guest || <Minus className="h-4 w-4 text-mist/50" aria-label="Not included" />}</dd>
            <dd className="flex gap-2 text-ivory"><Check className="mt-0.5 hidden h-4 w-4 shrink-0 text-success-300 sm:block" /> {member}</dd>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}

const REFERRAL_TEXT = 'Hi TWOFOLD, I would like to refer a friend. Their name is: ';

export function ReferralCard() {
  return (
    <Reveal className="surface surface-solid light-sweep relative overflow-hidden p-8 sm:p-12">
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-champagne-400/25 blur-3xl" />
      <div className="relative grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-center">
        <div>
          <p className="eyebrow flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2"><Gift className="h-4 w-4" /> Refer a friend</span>
            <span className="rounded-full border border-champagne-300/30 px-3 py-1 text-[10px] tracking-[0.22em] text-mist">Preview &middot; Not a referral code</span>
          </p>
          <h3 className="mt-4 text-[34px] font-medium leading-[1.15] text-ivory sm:text-[42px]">
            Give <span className="gilded italic">$20</span>. Get <span className="gilded italic">$20</span>.
          </h3>
          <p className="mt-4 max-w-lg text-mist">
            Your friend gets $20 off their first full detail. Once we complete it, you get a $20 credit toward your next visit. Open to every customer, member or not.
          </p>
          <a href={`${PHONE_SMS}?body=${encodeURIComponent(REFERRAL_TEXT)}`} className="btn-primary mt-8">
            <MessageSquare className="h-4 w-4" /> Text us a referral
          </a>
        </div>
        <ol className="space-y-4">
          {[
            'Your friend books online and adds your name under "Referred by"',
            'We complete their first full detail',
            'Your $20 credit is applied to your next visit',
          ].map((s, i) => (
            <li key={s} className="flex gap-4 rounded-2xl border border-champagne-300/15 bg-ink/50 p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-champagne-300/40 font-display text-[15px] text-champagne-200">{i + 1}</span>
              <span className="text-[15px] text-mist">{s}</span>
            </li>
          ))}
          <li className="flex items-center gap-2 pl-1 text-[13px] text-mist/80">
            <Users className="h-4 w-4" /> One credit per new customer. Does not combine with other offers.
          </li>
        </ol>
      </div>
    </Reveal>
  );
}
