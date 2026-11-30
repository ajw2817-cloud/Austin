import { ArrowRight, BriefcaseBusiness, CarTaxiFront, ClipboardCheck, MessageSquare, Phone, Repeat, Truck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PHONE_DISPLAY, PHONE_SMS, PHONE_TEL } from '@/data/catalog';
import { usePrices } from '@/lib/prices';
import type { PriceBook } from '@/lib/pricing';
import PageHero from '@/components/ui/PageHero';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';

interface Program {
  id: string;
  icon: LucideIcon;
  name: string;
  price: (b: PriceBook) => string;
  unit: string;
  summary: string;
  includes: string[];
  terms: string[];
  sms: string;
}

const PROGRAMS: Program[] = [
  {
    id: 'rideshare',
    icon: CarTaxiFront,
    name: 'Rideshare Driver Care',
    price: (b) => `$${b.get('rideshare.min')}–$${b.get('rideshare.max')}`,
    unit: 'per sedan visit',
    summary: 'Routine cleaning between shifts so your car stays rider-ready. This is upkeep, not a deep detail.',
    includes: ['Exterior hand wash and wheel faces', 'Interior vacuum, wipe-down of high-touch areas', 'Interior and exterior glass', 'Quick rider-area reset'],
    terms: ['For vehicles in maintained condition. Heavy soiling is quoted separately.', 'Rate depends on vehicle condition and visit frequency.', 'Owner approval required before the rate applies.'],
    sms: 'Hi TWOFOLD, I drive rideshare and am interested in Rideshare Driver Care. My vehicle is a ',
  },
  {
    id: 'fleet',
    icon: Truck,
    name: 'Fleet Maintenance',
    price: (b) => `$${b.get('fleet.min')}–$${b.get('fleet.max')}`,
    unit: 'per vehicle',
    summary: 'Scheduled maintenance cleaning for company vehicles, planned around your operation.',
    includes: ['A defined scope agreed in writing', 'An agreed visit frequency', 'Condition assessment before the first visit', 'One point of contact for scheduling'],
    terms: ['Requires a minimum number of vehicles, set in your quote.', 'Pricing applies only after an approved quote.', 'Not available for residential or single-vehicle bookings.'],
    sms: 'Hi TWOFOLD, I would like a fleet quote. Number of vehicles: , types: , location: ',
  },
  {
    id: 'executive',
    icon: BriefcaseBusiness,
    name: 'Executive & Business Vehicle Care',
    price: (b) => `From $${b.get('executive.from')}`,
    unit: 'per vehicle',
    summary: 'Presentation-level care for the vehicle you meet clients in, at your office or home.',
    includes: ['Interior and exterior care matched to the vehicle', 'Discreet on-site service at your workplace', 'Option to request recurring appointments', 'Two-person final inspection'],
    terms: ['Final scope and price confirmed after we review the vehicle.', 'Recurring appointments are requested, not guaranteed times.', 'Owner approval required.'],
    sms: 'Hi TWOFOLD, I am interested in Executive & Business Vehicle Care. My vehicle is a ',
  },
];

const STEPS = [
  { icon: MessageSquare, title: 'Tell us about your vehicles', text: 'How many, what types, where they are parked and how often you would like service.' },
  { icon: ClipboardCheck, title: 'Assessment and quote', text: 'We review condition and scope, then send an itemized quote for your approval.' },
  { icon: Repeat, title: 'Agree a rhythm', text: 'Once approved, we schedule visits together. Each visit is confirmed before we arrive.' },
];

export default function BusinessPage() {
  const prices = usePrices();
  return (
    <>
      <PageHero
        eyebrow="TWOFOLD Business & Fleet Care"
        title={<>Care that keeps <span className="gilded italic">your business moving</span></>}
        intro="Programs for rideshare drivers, company fleets and executive vehicles. Every rate shown is a starting range, and every program begins with a conversation and an approved quote."
      />

      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto grid max-w-site gap-6 lg:grid-cols-3">
          {PROGRAMS.map((p, i) => (
            <Reveal key={p.id} delay={i * 90}>
              <article id={p.id} className="surface surface-hover flex h-full scroll-mt-28 flex-col p-7 sm:p-8">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-champagne-300/35 bg-champagne-300/10">
                  <p.icon className="h-5 w-5 text-champagne-200" strokeWidth={1.6} />
                </span>
                <h2 className="mt-5 text-[24px] font-medium leading-tight text-ivory">{p.name}</h2>
                <p className="mt-4 font-display text-[36px] leading-none text-champagne-100">{p.price(prices)}</p>
                <p className="mt-1 text-[14px] text-mist">{p.unit}, before tax</p>
                <p className="mt-5 text-[16px] text-mist">{p.summary}</p>
                <ul className="mt-6 space-y-2.5">
                  {p.includes.map((line) => (
                    <li key={line} className="flex gap-3 text-[15px] text-ivory">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-champagne-300" /> {line}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 rounded-2xl border border-champagne-300/15 bg-ink/40 p-4">
                  <p className="font-label text-[11px] uppercase tracking-[0.2em] text-champagne-300">Good to know</p>
                  <ul className="mt-2 space-y-1.5">
                    {p.terms.map((t) => <li key={t} className="text-[14px] text-mist">{t}</li>)}
                  </ul>
                </div>
                <div className="mt-auto pt-8">
                  <a href={`${PHONE_SMS}?body=${encodeURIComponent(p.sms)}`} className="btn-primary w-full justify-center">
                    Request a Quote <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mx-auto mt-8 max-w-2xl text-center text-[14px] text-mist">
          Business rates do not combine with residential packages, Routine Care or Club savings, and do not apply to residential bookings.
        </p>
      </section>

      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto max-w-site">
          <SectionHeading eyebrow="How it starts" title="Quote first, then a schedule" />
          <ol className="grid gap-5 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 90} className="surface p-7">
                <div className="flex items-center justify-between">
                  <s.icon className="h-6 w-6 text-champagne-300" />
                  <span className="font-display text-[28px] italic text-champagne-300/50">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-[20px] font-medium text-ivory">{s.title}</h3>
                <p className="mt-2 text-[16px] text-mist">{s.text}</p>
              </Reveal>
            ))}
          </ol>
          <Reveal className="surface surface-solid mx-auto mt-12 max-w-3xl px-6 py-10 text-center sm:px-12">
            <h2 className="text-[28px] font-medium text-ivory sm:text-[36px]">Talk to both owners directly</h2>
            <p className="mx-auto mt-3 max-w-lg text-mist">Call or text with your vehicle count and location. A request is not a confirmed appointment or rate until we agree a quote together.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <a href={PHONE_TEL} className="btn-primary"><Phone className="h-4 w-4" /> {PHONE_DISPLAY}</a>
              <a href={PHONE_SMS} className="btn-ghost"><MessageSquare className="h-4 w-4" /> Text us</a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
