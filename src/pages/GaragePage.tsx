import { useState } from 'react';
import { CalendarClock, Camera, Car, Inbox, KeyRound, Lock, MessageSquare } from 'lucide-react';
import { PHONE_SMS } from '@/data/catalog';
import { CARD_FINISHES } from '@/data/club';
import { Link } from '@/lib/router';
import PageHero from '@/components/ui/PageHero';
import { Reveal } from '@/components/ui/Reveal';

const PREVIEW = [
  { icon: Car, title: 'My vehicles', text: 'Saved sizes, materials and notes' },
  { icon: CalendarClock, title: 'Next visit', text: 'Book Again in one tap' },
  { icon: Camera, title: 'Care Journal', text: 'Photos and notes from every visit' },
  { icon: Inbox, title: 'Member inbox', text: 'Message us directly' },
];

export default function GaragePage() {
  const [finish, setFinish] = useState(CARD_FINISHES[0]);

  return (
    <>
      <PageHero
        eyebrow="Member experience · preview"
        title={<>The Private <span className="gilded italic">Garage</span></>}
        intro="A quieter space for your vehicle’s care. Explore the Club experience below; your current bookings and saved details are available in your account."
      />
      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto grid max-w-site items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div
              className="light-sweep relative mx-auto aspect-[1.586] w-full max-w-md overflow-hidden rounded-[22px] border border-white/10 p-7 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] transition-[background] duration-700"
              style={{ background: finish.bg, color: finish.ink }}
            >
              <div className="flex items-start justify-between">
                <img src="/logo.png" alt="" className="h-9 w-auto" style={{ filter: finish.ink === '#0A0A0B' ? 'brightness(0.15)' : 'none' }} />
                <span className="font-label text-[11px] uppercase tracking-[0.3em] opacity-80">Member</span>
              </div>
              <div className="absolute inset-x-7 bottom-7">
                <p className="font-display text-[24px] italic">Two Sets of Eyes.</p>
                <div className="mt-4 flex items-end justify-between font-label text-[12px] uppercase tracking-[0.2em] opacity-80">
                  <span>Your name here</span>
                  <span>Member since 2026</span>
                </div>
              </div>
            </div>
            <p className="mt-8 text-center font-label text-[14px] uppercase tracking-[0.2em] text-mist">Three signature finishes</p>
            <p className="mt-1 text-center text-[13px] text-mist/80">Decorative only. Your tier is earned separately.</p>
            <div role="radiogroup" aria-label="Card finish" className="mt-4 flex flex-wrap justify-center gap-2">
              {CARD_FINISHES.map((f) => (
                <button key={f.id} type="button" role="radio" aria-checked={finish.id === f.id} onClick={() => setFinish(f)} className="chip">
                  <span className="h-3.5 w-3.5 rounded-full border border-white/30" style={{ background: f.bg }} />
                  {f.label}
                </button>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120} className="surface surface-solid p-7 sm:p-10">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-champagne-300/40 bg-champagne-300/10">
                <KeyRound className="h-5 w-5 text-champagne-200" />
              </span>
              <div>
                <p className="font-label text-[18px] text-ivory">Member access</p>
                <p className="text-[14px] text-mist">By invitation only</p>
              </div>
            </div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {PREVIEW.map((p) => (
                <li key={p.title} className="relative overflow-hidden rounded-2xl border border-champagne-300/15 bg-ink/60 p-5">
                  <p.icon className="h-5 w-5 text-champagne-300" />
                  <p className="mt-3 font-label text-[16px] text-ivory">{p.title}</p>
                  <p className="mt-1 text-[14px] text-mist">{p.text}</p>
                  <Lock className="absolute right-4 top-4 h-4 w-4 text-champagne-300/60" />
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[16px] text-mist">
              These member features are a preview, not an active dashboard. View real booking history and saved details in your account, or text us about Club eligibility.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link to="/account" className="btn-primary">Open your account</Link>
              <a href={`${PHONE_SMS}?body=${encodeURIComponent('Hi TWOFOLD, I would like to ask about Twofold Club membership.')}`} className="btn-ghost">
                <MessageSquare className="h-4 w-4" /> Ask about membership
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
