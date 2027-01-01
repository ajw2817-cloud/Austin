import { Translate, useLanguage } from '@/lib/language';
import { PHONE_TEL } from '@/data/catalog';
import { Link } from '@/lib/router';
import { MessageSquareQuote } from 'lucide-react';
import { Reveal, SectionHeading } from '@/components/ui/Reveal';
import { useTestimonials } from '@/lib/siteContent';
import TestimonialCarousel from '@/components/home/TestimonialCarousel';
import ExperienceInvite from '@/components/home/ExperienceInvite';
import ImageComparison from '@/components/ui/ImageComparison';
import { CURATED_RESULT_PAIRS } from '@/data/results';

const STEPS = [
  { n: '01', title: 'We finish together', text: 'Both of us walk around the vehicle with you before we pack up.' },
  { n: '02', title: 'What should we check twice?', text: 'Tell us the spot that matters most. Both owners check that spot and start the walk-around there.' },
  { n: '03', title: 'We read every word', text: 'Public or private, praise or criticism, both of us read it. If anything fell short, we will make it right.' },
];

function HowWeEarn() {
  return (
    <Translate>
      <span aria-hidden className="flex h-14 w-14 items-center justify-center rounded-full border border-champagne-300/40 bg-champagne-300/10">
        <MessageSquareQuote className="h-6 w-6 text-champagne-200" />
      </span>
      <h3 className="mt-6 text-[28px] font-medium text-ivory">How we ask for feedback</h3>
      <ol className="mt-8 space-y-6">
        {STEPS.map((s) => (
          <li key={s.n} className="flex gap-5">
            <span className="font-display text-[22px] italic text-champagne-300">{s.n}</span>
            <div>
              <p className="font-label text-[18px] text-ivory">{s.title}</p>
              <p className="mt-1 text-[16px] text-mist">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Translate>
  );
}

export default function Proof() {
  const { language } = useLanguage();
  const reviews = useTestimonials();
  const hasReviews = !!reviews && reviews.length > 0;
  const approvedPairs = CURATED_RESULT_PAIRS.filter(pair => pair.ownerApproved && pair.publicationPermissionVerified && pair.sameVehicleVisitVerified && pair.matchedFramingVerified);

  return (
    <section id="work-reviews" className="scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-site">
        {hasReviews ? (
          <SectionHeading
            eyebrow="Customer reviews"
            title="What Polk County drivers say"
            intro="Real words from real driveways. Every review here comes from a customer we have detailed, shared word for word with their permission."
          />
        ) : (
          <SectionHeading
            eyebrow="Reviews & results"
            title="Our reputation starts with you"
            intro="We are a new business, established in 2026, so we will not show reviews or photos that are not ours. Real customer reviews and before-and-after work will appear here as we earn them."
          />
        )}
        <Reveal className="surface p-8 sm:p-10">
          <HowWeEarn />
        </Reveal>
        <div className="mt-6 grid gap-6">
          {hasReviews ? (
            <Reveal>
              <TestimonialCarousel reviews={reviews} />
            </Reveal>
          ) : null}
          {approvedPairs.length > 0 && <Reveal delay={120} className="surface flex min-w-0 flex-col justify-center p-6 sm:p-8">
            <Translate>
              <div className="space-y-8">
                <h3 className="text-[26px] font-medium text-ivory">Before & after gallery</h3>
                {approvedPairs.map((pair) => <ImageComparison key={pair.id} pair={pair} />)}
              </div>
            </Translate>
          </Reveal>}
        </div>
        <div id="public-proof" className="mt-6 text-center">
          <div className="mt-4 flex flex-wrap justify-center gap-4">
            <a href={PHONE_TEL} className="inline-flex min-h-11 items-center underline">{language === 'es' ? 'Llamar' : 'Call'}</a>
            <Link to="/book" className="inline-flex min-h-11 items-center underline">{language === 'es' ? 'Solicitar cita' : 'Request appointment'}</Link>
            <a href="#private-feedback" className="inline-flex min-h-11 items-center underline">{language === 'es' ? 'Comentarios privados' : 'Private feedback'}</a>
          </div>
        </div>
        <ExperienceInvite />
      </div>
    </section>
  );
}
