import { Translate } from '@/lib/language';
import { Clock, Droplets, MapPin, MessageSquare, Phone, Volume2, VolumeX } from 'lucide-react';
import { Link } from '@/lib/router';
import { PHONE_DISPLAY, PHONE_SMS, PHONE_TEL } from '@/data/catalog';
import { setSoundEnabled, useSoundEnabled } from '@/lib/sound';

const COLUMNS = [
  {
    title: 'Services',
    links: [
      { to: '/services', label: 'All services & prices' },
      { to: '/services/inside-out', label: 'Inside & Out' },
      { to: '/services/interior', label: 'Interior' },
      { to: '/services/exterior', label: 'Exterior' },
      { to: '/business', label: 'Business & Fleet Care' },
      { to: '/services/maintenance', label: 'Maintenance' },
      { to: '/services#addons', label: 'Enhancements' },
      { to: '/services#coming-soon', label: 'Coming soon' },
    ],
  },
  {
    title: 'Membership',
    links: [
      { to: '/memberships', label: 'Routine Care' },
      { to: '/memberships#tiers', label: 'Twofold Club' },
      { to: '/garage', label: 'Club preview' },
      { to: '/garage', label: 'Private Garage' },
    ],
  },
  {
    title: 'Help',
    links: [
      { to: '/our-story', label: 'Our Story' },
      { to: '/faq', label: 'FAQ' },
      { to: '/contact', label: 'Contact' },
      { to: '/contact#fleet', label: 'Multiple vehicles & fleets' },
      { to: '/book', label: 'Book a detail' },
    ],
  },
];

export default function Footer() {
  return (
    <Translate><footer className="relative z-10 border-t border-champagne-300/15 bg-ink/95 pb-24 sm:pb-0">
      <div className="mx-auto max-w-site px-6 py-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <img src="/logo.png" alt="TWOFOLD Precision Auto Detailing" width={1491} height={470} loading="lazy" className="h-14 w-auto" />
            <p className="mt-5 font-display text-[22px] italic text-champagne-200">Two Sets of Eyes. One Standard.</p>
            <p className="mt-2 font-label text-[13px] uppercase tracking-[0.24em] text-mist/70">Established 2026</p>
            <ul className="mt-8 space-y-3 text-[16px] text-mist">
              <li className="flex gap-3"><MapPin className="mt-1 h-4 w-4 shrink-0 text-champagne-300" /> Lakeland & all of Polk County, Florida</li>
              <li className="flex gap-3"><Clock className="mt-1 h-4 w-4 shrink-0 text-champagne-300" /> Open daily, 7:00 AM to 7:00 PM</li>
              <li className="flex gap-3"><Droplets className="mt-1 h-4 w-4 shrink-0 text-champagne-300" /> Fully mobile. We bring our own water and power.</li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={PHONE_TEL} className="btn-ghost"><Phone className="h-4 w-4" /> {PHONE_DISPLAY}</a>
              <a href={PHONE_SMS} className="btn-ghost"><MessageSquare className="h-4 w-4" /> Text us</a>
            </div>
          </div>
          <div className="grid gap-10 sm:grid-cols-3">
            {COLUMNS.map((c) => (
              <div key={c.title}>
                <p className="eyebrow mb-4">{c.title}</p>
                <ul className="space-y-3">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className="text-[16px] text-mist transition-colors hover:text-ivory">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="surface p-6 sm:col-span-3">
              <p className="eyebrow">Before our visit</p>
              <p className="mt-3 text-[16px] text-mist">
                Please remove personal belongings and child seats so we can reach every area included in your detail, and have your keys ready.
              </p>
            </div>
          </div>
        </div>
        <div className="hairline mt-14" />
        <div className="mt-6 flex flex-col items-center justify-between gap-4 text-[14px] text-mist/60 md:flex-row">
          <p className="text-center md:text-left">
            &copy; {new Date().getFullYear()} TWOFOLD Precision Auto Detailing LLC. Prices shown before Florida sales tax (7% in Polk County).
          </p>
          <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-5">
            <SoundToggle />
            <Link to="/privacy" className="transition-colors hover:text-ivory">Privacy</Link>
            <Link to="/terms" className="transition-colors hover:text-ivory">Terms</Link>
            <Link to="/owner" className="transition-colors hover:text-ivory">Owner login</Link>
          </nav>
        </div>
      </div>
    </footer></Translate>
  );
}

function SoundToggle() {
  const on = useSoundEnabled();
  const Icon = on ? Volume2 : VolumeX;
  return (
    <Translate><button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setSoundEnabled(!on)}
      className="inline-flex items-center gap-1.5 transition-colors hover:text-ivory"
    >
      <Icon className="h-4 w-4" strokeWidth={1.5} /> Sound {on ? 'on' : 'off'}
    </button></Translate>
  );
}
