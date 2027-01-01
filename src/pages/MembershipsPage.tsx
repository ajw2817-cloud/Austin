import { Translate } from '@/lib/language';
import { CalendarCheck, Clock, Crown, KeyRound, ShieldCheck, Wallet } from 'lucide-react';
import { REWARD_RULES } from '@/data/club';
import { FAQ_GROUPS } from '@/data/faq';
import PageHero from '@/components/ui/PageHero';
import MaintenanceChoices from '@/components/club/MaintenanceChoices';
import SizeSelector from '@/components/ui/SizeSelector';
import { useVehicleSelection } from '@/lib/vehicleSelection';
import FaqList from '@/components/ui/FaqList';
import FinalCta from '@/components/ui/FinalCta';
import { SectionHeading } from '@/components/ui/Reveal';
import TierCards from '@/components/club/TierCards';
import ClubProgress from '@/components/club/ClubProgress';
import { Link } from '@/lib/router';

export default function MembershipsPage() {
  const [size, setSize] = useVehicleSelection();
  return (
    <Translate>
      <PageHero eyebrow="The Twofold Club" title={<>A private club for the <span className="gilded italic">regulars.</span></>} intro="Maintenance is the service. Membership is the relationship. Choose how often we care for your vehicle, then earn benefits through completed qualifying visits.">
        <div className="flex flex-wrap justify-center gap-3">
          <a href="#tiers" className="btn-primary">Compare the three tiers</a>
          <a href="#maintenance" className="btn-ghost">Maintenance schedules</a>
        </div>
      </PageHero>
      <section aria-label="The Twofold Club pillars" className="px-5 pb-16 sm:px-8">
        <div className="mx-auto grid max-w-site overflow-hidden rounded-2xl border border-champagne-200/25 bg-[linear-gradient(135deg,rgba(12,37,28,0.94),rgba(8,18,14,0.96))] backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: 'Pay-Per-Visit Care', icon: Wallet, text: 'Pay per completed visit. No subscription or automatic billing.' },
            { title: 'Two-Owner Inspection', icon: ShieldCheck, text: 'Two Sets of Eyes. One Standard. Verified completion requires both owners’ recorded checks.' },
            { title: 'Earned Tier Recognition', icon: Crown, text: 'Qualifying paid visits and owner approval—not your maintenance cadence.' },
            { title: 'Priority Scheduling', icon: Clock, text: 'Benefits awaiting approval. Preferred requests depend on the calendar; no guaranteed time.' },
          ].map(({ title, icon: Icon, text }, index) => (
            <article key={title} className={`relative p-6 sm:p-8 ${index > 0 ? 'border-t border-champagne-200/20' : ''} ${index === 1 ? 'sm:border-t-0 sm:border-l' : ''} ${index === 2 ? 'lg:border-t-0 lg:border-l' : ''} ${index === 3 ? 'sm:border-l lg:border-t-0' : ''}`}>
              <Icon aria-hidden="true" strokeWidth={1.25} className="h-6 w-6 text-champagne-100" />
              <h2 className="mt-4 font-label text-[17px] leading-snug text-ivory">{title}</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-ivory/80">{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="px-5 pb-16 sm:px-8">
        <div className="mx-auto grid max-w-site gap-6 md:grid-cols-2">
          <article className="surface surface-solid p-8">
            <CalendarCheck className="h-6 w-6 text-champagne-300" />
            <h2 className="mt-4 text-3xl">Maintenance visits</h2>
            <p className="mt-4 text-mist">A recurring detailing service to keep an already-detailed vehicle clean. Choose every 2, 3 or 4 weeks and pay per completed visit. These are schedules, not membership tiers.</p>
            <Link to={`/book?package=second-nature&size=${size}`} className="btn-ghost mt-6">Request maintenance</Link>
          </article>
          <article className="surface surface-solid p-8">
            <Crown className="h-6 w-6 text-champagne-300" />
            <h2 className="mt-4 text-3xl">Club membership</h2>
            <p className="mt-4 text-mist">Free, optional recognition for returning customers. Emerald, Champagne and Black Label are earned through qualifying paid visits, with owner approval. No subscription or automatic enrollment.</p>
            <a href="#tiers" className="btn-ghost mt-6">Explore membership benefits</a>
          </article>
        </div>
      </section>
      <section id="tiers" className="scroll-mt-24 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-site">
          <SectionHeading eyebrow="Exactly three tiers" title="Emerald. Champagne. Black Label." intro="One clear progression. Your schedule does not determine your tier; qualifying visits do." />
          <ClubProgress />
          <TierCards />
          <details className="surface surface-solid mt-8 p-6">
            <summary className="cursor-pointer font-label text-champagne-200">Membership eligibility and benefit limits</summary>
            <ul className="mt-4 list-disc space-y-3 pl-5 text-[15px] text-mist">{REWARD_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
          </details>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-champagne-300/20 bg-ink/80 p-6">
            <div><h3 className="text-2xl">Your Private Garage</h3><p className="mt-2 text-[15px] text-mist">Explore the member experience. Manage current bookings in your account.</p></div>
            <Link to="/garage" className="btn-ghost"><KeyRound className="h-4 w-4" /> View garage preview</Link>
          </div>
        </div>
      </section>
      <section id="maintenance" className="scroll-mt-24 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-site">
          <SectionHeading eyebrow="Maintenance, not tiers" title="Choose your care schedule" intro="The same maintenance service at three intervals. Standard pricing is shown first; possible future eligible return rates require owner approval and existing eligibility rules. All visits are confirmed individually." />
          <div className="mb-8"><SizeSelector value={size} onChange={setSize} /></div>
          <div className="mx-auto max-w-4xl"><MaintenanceChoices sizeId={size} /></div>
        </div>
      </section>
      <section className="px-5 py-16 sm:px-8"><div className="mx-auto max-w-3xl"><SectionHeading eyebrow="Good to know" title="Your questions, answered" /><FaqList items={FAQ_GROUPS[3].items} /></div></section>
      <FinalCta title="Begin with a full detail." text="We will confirm the right service, maintenance schedule and membership eligibility together." />
    </Translate>
  );
}
