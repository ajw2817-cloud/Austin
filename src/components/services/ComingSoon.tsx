import { Bell, Clock3 } from 'lucide-react';
import { COMING_SOON, PHONE_SMS } from '@/data/catalog';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';

export default function ComingSoon() {
  return (
    <section id="coming-soon" className="scroll-mt-20 px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-site">
        <SectionHeading
          eyebrow="Coming soon"
          title="Worth the wait"
          intro="We are training on these services now. We will only offer them once they meet our standard, so prices will be shared at launch. Twofold Club members hear first."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {COMING_SOON.map((c, i) => (
            <Reveal key={c.name} delay={(i % 3) * 80} className="surface relative overflow-hidden p-7">
              <span className="absolute right-6 top-6 inline-flex items-center gap-1.5 rounded-full border border-champagne-300/30 px-3 py-1 font-label text-[12px] uppercase tracking-[0.16em] text-champagne-200">
                <Clock3 className="h-3.5 w-3.5" /> Soon
              </span>
              <h3 className="pr-20 text-[22px] font-medium text-ivory">{c.name}</h3>
              <p className="mt-3 text-[16px] text-mist">{c.note}</p>
              {c.name === 'Ceramic Coating' && (
                <p className="mt-4 rounded-xl border border-champagne-300/20 bg-champagne-300/[0.06] px-4 py-3 text-[14px] text-champagne-100">
                  Club members save at launch: <span className="font-semibold">20% Champagne</span>, <span className="font-semibold">30% Black Label</span>.
                </p>
              )}
              <a
                href={`${PHONE_SMS}?body=${encodeURIComponent(`Hi TWOFOLD, please add me to the ${c.name} waitlist.`)}`}
                className="mt-6 inline-flex items-center gap-2 font-label text-[15px] text-champagne-200 hover:text-ivory"
              >
                <Bell className="h-4 w-4" /> Text to join the waitlist
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
