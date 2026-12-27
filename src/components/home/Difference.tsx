import { Check, Droplets, Eye, ShieldCheck, Users } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';

const POINTS = [
  { icon: Users, title: 'Both owners on every car', short: 'Austin and Jayden, side by side.', text: 'You never get a stranger or a rotating crew. The two of us arrive together and work your vehicle side by side.' },
  { icon: Eye, title: 'A second set of eyes', short: 'One shared checklist. Two confirmations.', text: 'We complete one final checklist together for your exact vehicle and visit. Austin and Jayden each confirm once, from their own signed-in account; one person checking twice is not two confirmations.' },
  { icon: Droplets, title: 'We bring everything', short: 'Our water. Our power. Your driveway.', text: 'Our own water, power and professional products. All we need is a safe place to park and access to the vehicle.' },
  { icon: ShieldCheck, title: 'A walk-around before we leave', short: 'A thoughtful handoff, together.', text: 'We review the finished vehicle with you. If something is not right, we make it right while we are still there.' },
];
const CHECKPOINTS = ['Paint & glass', 'Wheels & wells', 'Jambs & seals', 'Cabin surfaces', 'Vents & seams', 'Final walk-around'];

export default function Difference() {
  return (
    <section className="relative px-5 py-24 sm:px-8 sm:py-32" aria-labelledby="standard-title">
      <Reveal className="signature-panel mx-auto max-w-site overflow-hidden">
        <div className="grid lg:grid-cols-[1.05fr_1fr]">
          <div className="p-6 sm:p-10 lg:p-12">
            <p className="eyebrow">The TWOFOLD Standard · our process</p>
            <h2 id="standard-title" className="mt-4 text-[32px] font-medium leading-[1.2] text-ivory sm:text-[44px]">Two Sets of Eyes.<br /><span className="gilded italic">One Standard.</span></h2>
            <p className="mt-5 max-w-lg text-mist">The details matter. So does knowing who is caring for your car.</p>
            <div className="mt-8 grid gap-x-6 sm:grid-cols-2">
              {POINTS.map(({ icon: Icon, title, short, text }) => (
                <details key={title} className="standard-promise border-t border-champagne-300/20 py-5">
                  <summary className="cursor-pointer text-ivory">
                    <span className="flex items-center gap-3"><Icon className="h-4 w-4 shrink-0 text-champagne-200" /><span className="font-label text-[15px]">{title}</span></span>
                    <span className="mt-2 block text-[14px] leading-relaxed text-mist">{short}</span>
                    <span className="mt-2 block font-label text-[12px] text-champagne-200">The detail behind it</span>
                  </summary>
                  <p className="mt-4 text-[14px] leading-relaxed text-mist">{text}</p>
                </details>
              ))}
            </div>
          </div>
          <figure className="flex flex-col border-t border-champagne-300/15 bg-[#071511] lg:border-l lg:border-t-0">
            <img src="/scenes/emerald-showroom-depth.jpg" alt="Emerald showroom artwork with a dark sports car and champagne architectural lighting" width="1920" height="1088" loading="lazy" className="aspect-[16/10] w-full object-cover object-[82%_center] lg:aspect-[4/3]" />
            <figcaption className="flex flex-1 flex-col justify-center p-6 sm:p-8">
              <p className="eyebrow">Care, then considered inspection</p>
              <p className="mt-3 font-display text-[24px] leading-tight text-ivory">One vehicle. One shared final checklist.</p>
              <p className="mt-3 text-[14px] leading-relaxed text-mist">Completed together, then independently confirmed by Austin and Jayden. The showroom and sequence illustrate our process, not a completed customer job.</p>
            </figcaption>
          </figure>
        </div>
        <div className="border-t border-champagne-300/20 bg-[#080e0c]/95 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-label text-[12px] uppercase tracking-[0.18em] text-mist">Six areas of attention · illustrative sequence</p>
            <div className="flex flex-wrap gap-4 text-[13px] text-ivory">
              <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-300" />Detailed</span>
              <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-champagne-200" />Inspected</span>
            </div>
          </div>
          <ol className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {CHECKPOINTS.map((label, index) => (
              <li key={label} className="border-t border-champagne-300/15 pt-4">
                <p className="font-label text-[14px] text-ivory">{label}</p>
                <div className="mt-3 flex gap-2" aria-hidden="true">
                  <span style={{ animationDelay: `${index * 90}ms` }} className="process-mark process-detailed"><Check className="h-3.5 w-3.5" /></span>
                  <span style={{ animationDelay: `${index * 90 + 200}ms` }} className="process-mark process-inspected"><Check className="h-3.5 w-3.5" /></span>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-[12px] leading-relaxed text-mist">This illustration is not a digital sign-off record. Verified HQ completion remains unavailable until the shared checklist and separate owner confirmations can be recorded securely.</p>
        </div>
      </Reveal>
    </section>
  );
}
