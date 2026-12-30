import { useEffect, useRef, useState } from 'react';
import { KeyRound, Menu, Phone, UserRound, X } from 'lucide-react';
import { Link } from '@/lib/router';
import { PHONE_DISPLAY, PHONE_TEL } from '@/data/catalog';
import { Translate, useLanguage } from '@/lib/language';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/memberships', label: 'Club & Maintenance' },
  { to: '/our-story', label: 'Our Story' },
];

const MENU_GROUPS = [
  {
    title: 'Services & Prices',
    links: [
      { to: '/services', label: 'All services & prices' },
      { to: '/services/inside-out', label: 'Inside & Out' },
      { to: '/services/interior', label: 'Interior' },
      { to: '/services/exterior', label: 'Exterior' },
      { to: '/business', label: 'Business & Fleet Care' },
      { to: '/services#addons', label: 'Enhancements & vehicle sizes' },
    ],
  },
  {
    title: 'Maintenance service & Club membership',
    links: [
      { to: '/services/maintenance', label: 'Maintenance visits' },
      { to: '/memberships#maintenance', label: 'Maintenance schedules · every 2–4 weeks' },
      { to: '/memberships#tiers', label: 'Membership · three earned tiers' },
      { to: '/garage', label: 'Private Garage preview' },
    ],
  },
  {
    title: 'About & Help',
    links: [
      { to: '/our-story', label: 'Our Story' },
      { to: '/faq', label: 'FAQ' },
      { to: '/contact', label: 'Contact' },
      { to: '/account', label: 'Your account' },
      { to: '/owner', label: 'Owner Headquarters · sign in' },
    ],
  },
];

export default function Header({ path }: { path: string }) {
  const { language, setLanguage } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        menuButton.current?.focus({ preventScroll: true });
        return;
      }
      if (e.key !== 'Tab') return;
      const items = Array.from(document.querySelectorAll<HTMLElement>('#site-menu a[href], #site-menu button:not([disabled]), #site-menu input:not([disabled]), #site-menu select:not([disabled]), #site-menu textarea:not([disabled]), #site-menu [tabindex]:not([tabindex="-1"])')).filter((item) => item.getClientRects().length > 0);
      const close = menuButton.current;
      const last = items[items.length - 1] ?? close;
      const active = document.activeElement;
      if (e.shiftKey && (active === close || !items.includes(active as HTMLElement))) {
        e.preventDefault();
        last?.focus({ preventScroll: true });
      } else if (!e.shiftKey && (active === last || (active !== close && !items.includes(active as HTMLElement)))) {
        e.preventDefault();
        close?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <Translate>
    <header
      className={`${path === '/' ? 'homepage-header' : ''} fixed inset-x-0 top-0 z-50 border-b bg-ink transition-[box-shadow,border-color] duration-500 ${
        scrolled || open ? 'border-champagne-300/20 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9)]' : 'border-champagne-300/10'
      }`}
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[var(--holiday-accent-soft,rgba(221,187,110,0.35))] to-transparent" />
      <div data-navigation-bar className="mx-auto flex h-[76px] max-w-site items-center justify-between gap-2 px-3 sm:px-8">
        <Link to="/" aria-label="TWOFOLD Precision Auto Detailing, home" className="relative shrink-0">
          <img src="/logo.png" alt="TWOFOLD Precision Auto Detailing" width={1491} height={470} className="h-10 w-auto sm:h-11" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {NAV.map((n) => {
            const active = n.to === '/' ? path === '/' : path.startsWith(n.to);
            return (
              <Link
                key={n.to}
                to={n.to}
                aria-current={active ? 'page' : undefined}
                className={`group relative font-label text-[15px] tracking-[0.08em] transition-colors ${
                  active ? 'text-ivory' : 'text-mist hover:text-ivory'
                }`}
              >
                {n.label}
                <span
                  className={`absolute -bottom-1.5 left-0 h-px bg-champagne-300 transition-all duration-500 ${
                    active ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-3">
          <div role="group" aria-label={language === 'es' ? 'Idioma' : 'Language'} className="flex shrink-0 items-center text-[12px] text-ivory">
            {(['en', 'es'] as const).map((option, index) => (
              <span key={option} className="flex items-center">
                {index > 0 && <span aria-hidden="true" className="text-mist">|</span>}
                <button type="button" lang={option} aria-label={option === 'en' ? 'English' : 'Español'} aria-pressed={language === option} disabled={open} onClick={() => setLanguage(option)} className={`min-h-11 px-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-200 ${language === option ? 'text-champagne-200 underline underline-offset-4' : 'text-ivory'}`}>{option.toUpperCase()}</button>
              </span>
            ))}
          </div>
          <a href={PHONE_TEL} className="hidden items-center gap-2 font-label text-[14px] text-mist hover:text-ivory 2xl:flex">
            <Phone className="h-4 w-4 text-champagne-300" />
            {PHONE_DISPLAY}
          </a>
          <Link
            to="/garage"
            aria-label="Private Garage, member sign in"
            className="hidden h-11 w-11 items-center justify-center rounded-full border border-champagne-300/30 text-champagne-200 transition hover:border-champagne-300/80 sm:flex"
          >
            <KeyRound className="h-[18px] w-[18px]" />
          </Link>
          <Link
            to="/account"
            aria-label="Your account, saved details and bookings"
            aria-current={path === '/account' ? 'page' : undefined}
            className="hidden h-11 w-11 items-center justify-center rounded-full border border-champagne-300/30 text-champagne-200 transition hover:border-champagne-300/80 sm:flex"
          >
            <UserRound className="h-[18px] w-[18px]" />
          </Link>
          <Link to="/book" className="btn-primary hidden !min-h-[44px] sm:inline-flex">
            Book Now
          </Link>
          <button
            type="button"
            ref={menuButton}
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-champagne-300/50 px-2 text-champagne-200 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            <span className="hidden font-label text-sm min-[360px]:inline">{open ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </div>


      <div
        id="site-menu"
        hidden={!open}
        className={`overflow-y-auto border-t border-champagne-300/10 bg-ink transition-all duration-500 lg:hidden ${
          open ? 'max-h-[calc(100dvh-76px)] opacity-100' : 'pointer-events-none max-h-0 opacity-0'
        }`}
      >
        <div className="mx-auto grid max-w-site gap-8 px-6 py-8 sm:grid-cols-3">
          {MENU_GROUPS.map((g) => (
            <div key={g.title}>
              <p className="eyebrow mb-3">{g.title}</p>
              <ul className="space-y-1">
                {g.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} onClick={() => setOpen(false)} className="block py-2 font-display text-[22px] text-ivory hover:text-champagne-200">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="flex flex-col gap-3 sm:col-span-3">
            <Link to="/book" className="btn-primary w-full">
              Book Your Detail
            </Link>
            <a href={PHONE_TEL} className="btn-ghost w-full">
              <Phone className="h-4 w-4" /> Call {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </div>
    </header>
    </Translate>
  );
}
