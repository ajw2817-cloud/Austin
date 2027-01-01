import { CalendarClock, Camera, Car, Inbox, KeyRound, Lock, MessageSquare } from 'lucide-react';
import { PHONE_SMS } from '@/data/catalog';
import { Link } from '@/lib/router';
import { Translate, useLanguage } from '@/lib/language';
import PageHero from '@/components/ui/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import EngravingPreview from '@/components/club/EngravingPreview';
import ClubProgress from '@/components/club/ClubProgress';
import FamilyGarageDemo from '@/components/club/FamilyGarageDemo';

const PREVIEW = [
  { icon: Car, title: 'My vehicles', text: 'Saved sizes, materials and notes' },
  { icon: CalendarClock, title: 'Next visit', text: 'Book Again in one tap' },
  { icon: Camera, title: 'Care Journal', text: 'Photos and notes from every visit' },
  { icon: Inbox, title: 'Member inbox', text: 'Message us directly' },
];

export default function GaragePage() {
  const { language } = useLanguage();
  const es = language === 'es';
  return (
    <Translate>
      <PageHero eyebrow="Member experience · preview" title={<>The Private <span className="gilded italic">Garage</span></>} intro="A quieter space for your vehicle’s care. Explore the Club experience below; your current bookings and saved details are available in your account." />
      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto grid max-w-site items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <EngravingPreview />
            <ClubProgress />
            <p className="mt-8 text-center font-label text-[14px] uppercase tracking-[0.2em] text-mist">Three signature finishes</p>
            <p className="mt-1 text-center text-[13px] text-mist/80">Decorative only. Your tier is earned separately.</p>
          </Reveal>
          <Reveal delay={120} className="surface surface-solid p-7 sm:p-10">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-champagne-300/40 bg-champagne-300/10"><KeyRound className="h-5 w-5 text-champagne-200" /></span>
              <div><p className="font-label text-[18px] text-ivory">Member access</p><p className="text-[14px] text-mist">By invitation only</p></div>
            </div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {PREVIEW.map(p => <li key={p.title} className="relative overflow-hidden rounded-2xl border border-champagne-300/15 bg-ink/60 p-5"><p.icon className="h-5 w-5 text-champagne-300" /><p className="mt-3 font-label text-[16px] text-ivory">{p.title}</p><p className="mt-1 text-[14px] text-mist">{p.text}</p><Lock className="absolute right-4 top-4 h-4 w-4 text-champagne-300/60" /></li>)}
            </ul>
            <FamilyGarageDemo />
            <p className="mt-8 text-[16px] text-mist">These member features are a preview, not an active dashboard. View real booking history and saved details in your account, or text us about Club eligibility.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <div className="min-w-0 flex-1">
                <p className="mb-4 text-[15px] leading-relaxed text-ivory">{es ? 'Su primera visita elegible, completada, pagada y verificada, puede iniciar Emerald con aprobación de los propietarios. Solicitar una cita no confirma la visita ni concede beneficios.' : 'Your first completed, paid, verified qualifying visit can begin Emerald with owner approval. Requesting an appointment does not confirm the visit or grant benefits.'}</p>
                <Link to="/book" className="btn-primary">{es ? 'Solicitar primera visita' : 'Request your first visit'}</Link>
                <Link to="/account" className="mt-3 block min-h-11 py-3 text-champagne-100 underline">Open your account</Link>
              </div>
              <a href={`${PHONE_SMS}?body=${encodeURIComponent('Hi TWOFOLD, I would like to ask about Twofold Club membership.')}`} className="btn-ghost"><MessageSquare className="h-4 w-4" /> Ask about membership</a>
            </div>
          </Reveal>
        </div>
      </section>
    </Translate>
  );
}
