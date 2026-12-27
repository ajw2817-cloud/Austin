import { CalendarCheck, Crown, KeyRound } from 'lucide-react';
import { PLANS, REWARD_RULES, ROUTINE_RULES } from '@/data/club';
import { FAQ_GROUPS } from '@/data/faq';
import PageHero from '@/components/ui/PageHero';
import PlanCard from '@/components/ui/PlanCard';
import SizeSelector from '@/components/ui/SizeSelector';
import { useVehicleSelection } from '@/lib/vehicleSelection';
import FaqList from '@/components/ui/FaqList';
import FinalCta from '@/components/ui/FinalCta';
import { SectionHeading } from '@/components/ui/Reveal';
import TierCards from '@/components/club/TierCards';
import { Link } from '@/lib/router';

export default function MembershipsPage() {
  const [size, setSize] = useVehicleSelection();
  return (
    <>
      <PageHero eyebrow="The Twofold Club" title={<>Regular care. <span className="gilded italic">Earned recognition.</span></>} intro="Maintenance is the service. Membership is the relationship. Choose how often we care for your vehicle, then earn benefits through completed qualifying visits.">
        <div className="flex flex-wrap justify-center gap-3">
          <a href="#tiers" className="btn-primary">Compare the three tiers</a>
          <a href="#maintenance" className="btn-ghost">Maintenance schedules</a>
        </div>
      </PageHero>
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
          <SectionHeading eyebrow="Maintenance, not tiers" title="Choose your care schedule" intro="The same maintenance service at three intervals. Eligible member pricing is shown below; all visits are confirmed individually." />
          <div className="mb-8"><SizeSelector value={size} onChange={setSize} /></div>
          <div className="grid gap-6 md:grid-cols-3">{PLANS.map((p) => <PlanCard key={p.id} plan={p} sizeId={size} />)}</div>
          <details className="surface surface-solid mt-8 p-6"><summary className="cursor-pointer font-label text-champagne-200">How maintenance eligibility and pricing work</summary><ul className="mt-4 list-disc space-y-3 pl-5 text-[15px] text-mist">{ROUTINE_RULES.map((r) => <li key={r}>{r}</li>)}</ul></details>
        </div>
      </section>
      <section className="px-5 py-16 sm:px-8"><div className="mx-auto max-w-3xl"><SectionHeading eyebrow="Good to know" title="Your questions, answered" /><FaqList items={FAQ_GROUPS[3].items} /></div></section>
      <FinalCta title="Begin with a full detail." text="We will confirm the right service, maintenance schedule and membership eligibility together." />
    </>
  );
}
