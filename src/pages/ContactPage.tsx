import { ArrowRight, Building2, CalendarCheck, Clock, MapPin, MessageSquare, Phone } from 'lucide-react';
import { PHONE_DISPLAY, PHONE_SMS, PHONE_TEL } from '@/data/catalog';
import { SERVICE_TOWNS } from '@/data/serviceArea';
import { Link } from '@/lib/router';
import PageHero from '@/components/ui/PageHero';
import { Reveal } from '@/components/ui/Reveal';

const CHANNELS = [
  { icon: Phone, title: 'Call', value: PHONE_DISPLAY, href: PHONE_TEL, note: 'Talk to an owner directly' },
  { icon: MessageSquare, title: 'Text', value: PHONE_DISPLAY, href: PHONE_SMS, note: 'Send photos of your vehicle' },
  { icon: CalendarCheck, title: 'Book online', value: 'Request a detail', href: '/book', note: 'We confirm your price and time' },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={<>We are a <span className="gilded italic">text away</span></>}
        intro="Questions, quotes or a vehicle that needs a closer look. Reach out and one of the owners will reply personally."
      />
      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto grid max-w-site gap-5 md:grid-cols-3">
          {CHANNELS.map((c, i) => {
            const inner = (
              <>
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-champagne-300/40 bg-champagne-300/10">
                  <c.icon className="h-5 w-5 text-champagne-200" />
                </span>
                <p className="mt-6 eyebrow">{c.title}</p>
                <p className="mt-2 font-display text-[26px] text-ivory">{c.value}</p>
                <p className="mt-2 text-[15px] text-mist">{c.note}</p>
                <ArrowRight className="mt-6 h-5 w-5 text-champagne-300 transition-transform group-hover:translate-x-1" />
              </>
            );
            return (
              <Reveal key={c.title} delay={i * 90}>
                {c.href.startsWith('/') ? (
                  <Link to={c.href} className="surface surface-hover group block h-full p-8">{inner}</Link>
                ) : (
                  <a href={c.href} className="surface surface-hover group block h-full p-8">{inner}</a>
                )}
              </Reveal>
            );
          })}
        </div>

        <div className="mx-auto mt-6 grid max-w-site gap-5 md:grid-cols-2">
          <Reveal className="surface p-8">
            <p className="eyebrow flex items-center gap-2"><Clock className="h-4 w-4" /> Hours</p>
            <p className="mt-4 font-display text-[28px] text-ivory">Every day, 7 AM to 7 PM</p>
            <p className="mt-3 text-[16px] text-mist">Request your preferred day and time. We review the service duration and travel before confirming your appointment.</p>
          </Reveal>
          <Reveal delay={100} className="surface p-8">
            <p className="eyebrow flex items-center gap-2"><MapPin className="h-4 w-4" /> Service area</p>
            <p className="mt-4 font-display text-[28px] text-ivory">Lakeland & Polk County</p>
            <p className="mt-3 text-[16px] text-mist">{SERVICE_TOWNS.join(', ')} and nearby. Outside the area? Ask us.</p>
          </Reveal>
        </div>

        <Reveal id="fleet" className="surface surface-solid mx-auto mt-6 grid max-w-site scroll-mt-24 gap-8 p-8 sm:p-10 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <p className="eyebrow flex items-center gap-2"><Building2 className="h-4 w-4" /> Multiple vehicles & fleets</p>
            <p className="mt-4 font-display text-[28px] text-ivory">Families, offices, dealerships and rideshare drivers</p>
            <p className="mt-3 text-[16px] text-mist">
              Two or more vehicles at one address? Text us the vehicle count, a few photos and the location. We will review the service needed for each vehicle and send an itemized quote. Pricing and a coordinated schedule require owner confirmation.
            </p>
          </div>
          <a
            href={`${PHONE_SMS}?body=${encodeURIComponent('Hi TWOFOLD, I would like a quote for multiple vehicles. Number of vehicles: \nTypes: \nLocation: ')}`}
            className="btn-primary justify-center"
          >
            <MessageSquare className="h-4 w-4" /> Text for a group quote
          </a>
        </Reveal>
      </section>
    </>
  );
}
