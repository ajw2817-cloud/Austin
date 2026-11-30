import { CarFront, ClipboardList, MessageSquareText, ShieldCheck } from 'lucide-react';
import { PHONE_SMS } from '@/data/catalog';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';

const GARAGE = [
  { src: '/scenes/club-garage-emerald.webp', tier: 'Emerald', caption: 'Emerald coupe at golden hour', note: 'From your first qualifying visit' },
  { src: '/scenes/club-garage-champagne.webp', tier: 'Champagne', caption: 'Champagne pearl sedan', note: 'After 5 verified visits' },
  { src: '/scenes/club-garage-black.webp', tier: 'Black Label', caption: 'Gloss black coupe', note: 'After 12 verified visits' },
];

export function ClubGarage() {
  return (
    <>
      <SectionHeading
        eyebrow="The Twofold Garage"
        title={<>A place for <span className="gilded italic">pride of ownership</span></>}
        intro="Your membership is an identity that grows with verified visits, not another monthly fee. Every tier has its own finish, on your card and in your Garage."
      />
      <div className="grid gap-5 md:grid-cols-3">
        {GARAGE.map((g, i) => (
          <Reveal key={g.tier} delay={i * 110} className={i === 1 ? 'md:translate-y-10' : ''}>
            <figure className="group surface-hover relative overflow-hidden rounded-[22px] border border-champagne-300/15">
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src={g.src}
                  alt={`Illustrative ${g.caption.toLowerCase()}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.07]"
                />
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 p-6">
                <p className="font-label text-[12px] uppercase tracking-[0.3em] text-champagne-200">{g.tier}</p>
                <p className="mt-2 font-display text-[22px] italic leading-[1.2] text-ivory">{g.caption}</p>
                <p className="mt-2 flex items-center gap-2 text-[14px] text-mist">
                  <span className="h-px w-6 bg-champagne-300/60 transition-all duration-500 group-hover:w-12" /> {g.note}
                </p>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
      <p className="mt-16 text-center font-label text-[12px] uppercase tracking-[0.22em] text-mist/70">Illustrative vehicles, not customer work.</p>
    </>
  );
}

const ORGANIZED = [
  { icon: CarFront, title: 'Your vehicle, on file', text: 'Make, model, color, size and any special materials, so every visit is priced and prepared correctly.' },
  { icon: ClipboardList, title: 'Your preferences, remembered', text: 'Scent or no scent, tire finish, gate codes, where to park, and the areas you care about most.' },
  { icon: ShieldCheck, title: 'Extras, only with your yes', text: 'Any extra is agreed for that visit and never repeats without your permission.' },
];

const FLEET_TEXT = 'Hi TWOFOLD, I have multiple vehicles. Count: , Location: . Photos attached.';

export function CareOrganized() {
  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
      <Reveal>
        <p className="eyebrow">Your care, organized</p>
        <h2 className="mt-4 text-[34px] font-medium leading-[1.2] text-ivory sm:text-[42px]">
          Your vehicle and preferences, <span className="gilded italic">in one place.</span>
        </h2>
        <p className="mt-5 max-w-lg text-mist">
          Tell us once. We bring the same standard, the same products and the same attention to every visit, without you having to repeat yourself.
        </p>
        <div className="mt-8 rounded-2xl border border-champagne-300/15 bg-ink/50 p-5">
          <p className="font-label text-[15px] text-ivory">Multiple vehicles?</p>
          <p className="mt-1 text-[15px] text-mist">Text us your vehicle count, a few photos and your location. We will build one plan around all of them.</p>
          <a href={`${PHONE_SMS}?body=${encodeURIComponent(FLEET_TEXT)}`} className="btn-ghost mt-4">
            <MessageSquareText className="h-4 w-4" /> Text us your vehicles
          </a>
        </div>
      </Reveal>
      <ul className="grid gap-4">
        {ORGANIZED.map((o, i) => (
          <Reveal as="li" key={o.title} delay={i * 100} className="surface surface-hover flex gap-5 p-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-champagne-300/30 bg-champagne-500/20">
              <o.icon className="h-5 w-5 text-champagne-300" />
            </span>
            <span>
              <span className="block font-label text-[17px] text-ivory">{o.title}</span>
              <span className="mt-1 block text-[15px] text-mist">{o.text}</span>
            </span>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}
