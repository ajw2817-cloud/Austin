import { Translate } from '@/lib/language';
import { Check, ClipboardCheck } from 'lucide-react';
import { PHONE_DISPLAY, PHONE_SMS } from '@/data/catalog';

const STEPS = [
  ['Before we arrive', 'Remove valuables and personal belongings from the cabin and trunk areas you want cleaned. Have your keys available.'],
  ['Your driveway', 'Leave room around your vehicle for us to work safely. Share gate access, parking restrictions and HOA requirements when requesting your appointment.'],
  ['We bring the essentials', 'TWOFOLD comes to your driveway with our own water, power and detailing equipment. There is no shop drop-off.'],
  ['A clear agreement', 'Austin or Jayden will confirm your start time, service scope and price. Inspection-dependent extras require your approval before additional work. Your preferred date is a request, not confirmed availability.'],
  ['Your priorities', 'Point out stains, pet hair, odors, delicate materials or existing damage. Tell us about access or weather concerns so we can discuss arrangements.'],
  ['Before we leave', 'Review the results and ask about care recommendations. Any Routine Care interest is reviewed separately; selecting a cadence does not establish eligibility or automatic billing.'],
];

export default function PreparationGuide({ open = false }: { open?: boolean }) {
  return (
    <Translate>
    <details open={open || undefined} className="surface mt-8 p-5 text-left sm:p-6">
      <summary className="cursor-pointer font-label text-[18px] text-champagne-100">
        <ClipboardCheck className="mr-2 inline h-5 w-5" /> Before your appointment
      </summary>
      <p className="mt-4 text-[15px] leading-relaxed text-mist">A little preparation makes your mobile detail effortless.</p>
      <ul className="mt-5 grid gap-5 sm:grid-cols-2">
        {STEPS.map(([title, text]) => (
          <li key={title} className="flex items-start gap-3">
            <Check className="mt-1 h-4 w-4 shrink-0 text-champagne-200" />
            <div><h3 className="font-label text-[16px] text-ivory">{title}</h3><p className="mt-1 text-[14px] leading-relaxed text-mist">{text}</p></div>
          </li>
        ))}
      </ul>
      <a href={PHONE_SMS} className="mt-6 inline-block font-label text-[15px] text-champagne-200 underline underline-offset-4">Questions or changes? Text {PHONE_DISPLAY}</a>
    </details>
    </Translate>
  );
}
