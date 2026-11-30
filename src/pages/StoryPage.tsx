import { Eye, Handshake, Heart, Target } from 'lucide-react';
import PageHero from '@/components/ui/PageHero';
import FinalCta from '@/components/ui/FinalCta';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';

const VALUES = [
  { icon: Eye, title: 'Two sets of eyes', text: 'We both detail every vehicle, side by side. Then we check each other\'s work, so nothing gets signed off by just one person.' },
  { icon: Target, title: 'One standard', text: 'A daily driver, a family SUV or a weekend car. Every vehicle gets the same care and the same final check.' },
  { icon: Handshake, title: 'Honest from the start', text: 'Clear prices, honest expectations about stains and wear, and no work we have not agreed with you first.' },
  { icon: Heart, title: 'Built on relationships', text: 'We would rather see you every month for years than once. That is why we built the Twofold Club.' },
];

export default function StoryPage() {
  return (
    <>
      <PageHero
        eyebrow="Our story"
        title={<>Two people. <span className="gilded italic">One standard.</span></>}
        intro="TWOFOLD Precision Auto Detailing is a two-owner mobile detailing business serving Lakeland and Polk County, established in 2026."
      />

      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto grid max-w-site items-center gap-12 lg:grid-cols-2">
          <Reveal className="surface overflow-hidden">
            <img src="/scenes/hero-car-sunset-glow.jpg" alt="A freshly detailed vehicle glowing at sunset" loading="lazy" className="aspect-[4/3] w-full object-cover" />
          </Reveal>
          <Reveal delay={120}>
            <p className="eyebrow">Why TWOFOLD</p>
            <h2 className="mt-4 text-[34px] font-medium text-ivory sm:text-[42px]">The name is the promise</h2>
            <div className="mt-6 space-y-5 text-mist">
              <p>
                We started TWOFOLD because we noticed how often detailing comes down to one tired person rushing to the next job. Small
                things get missed: a door jamb, a seat rail, a streak on the inside of the windshield.
              </p>
              <p>
                So we built our business the other way around. There are always two of us. We work every vehicle together, check each
                other's work, and walk around it with you before we leave.
              </p>
              <p>
                We are new, and we are honest about it. We offer the services we have mastered today, and we are training on paint
                correction and ceramic coating before we ever offer them to you.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-site">
          <SectionHeading eyebrow="What we stand for" title="How we work" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={i * 90} className="surface surface-hover p-7">
                <v.icon className="h-6 w-6 text-champagne-300" />
                <h3 className="mt-5 text-[21px] font-medium text-ivory">{v.title}</h3>
                <p className="mt-2 text-[16px] text-mist">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-24 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="font-display text-[30px] italic leading-[1.4] text-ivory sm:text-[40px]">
            &ldquo;If both of us would not be proud to drive it away, <span className="gilded">it is not finished.</span>&rdquo;
          </p>
          <p className="mt-6 font-label text-[14px] uppercase tracking-[0.24em] text-champagne-300">The owners of TWOFOLD</p>
        </Reveal>
      </section>

      <FinalCta title="Let us meet your vehicle." />
    </>
  );
}
