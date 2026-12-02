import { useEffect } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import MobileActionBar from '@/components/layout/MobileActionBar';
import SceneBackdrop from '@/components/layout/SceneBackdrop';
import type { SceneId } from '@/data/scenes';
import { useSceneVideos } from '@/lib/siteContent';
import Spotlight from '@/components/layout/Spotlight';
import HolidayLayer from '@/components/layout/HolidayLayer';
import { ActiveHolidayContext, useHolidayTheme } from '@/lib/holidayTheme';
import { useLocation } from '@/lib/router';
import HomePage from '@/pages/HomePage';
import ServicesPage from '@/pages/ServicesPage';
import ServiceCategoryPage from '@/pages/ServiceCategoryPage';
import { CATEGORIES } from '@/data/categories';
import MembershipsPage from '@/pages/MembershipsPage';
import BusinessPage from '@/pages/BusinessPage';
import StoryPage from '@/pages/StoryPage';
import FaqPage from '@/pages/FaqPage';
import ContactPage from '@/pages/ContactPage';
import BookPage from '@/pages/BookPage';
import GaragePage from '@/pages/GaragePage';
import AccountPage from '@/pages/AccountPage';
import NotFoundPage from '@/pages/NotFoundPage';
import OwnerPage from '@/pages/OwnerPage';
import LegalPage from '@/pages/LegalPage';

interface Route {
  title: string;
  scenes: SceneId[];
  render: (search: string) => JSX.Element;
}

const ROUTES: Record<string, Route> = {
  '/': { title: 'Mobile Auto Detailing in Lakeland, FL', scenes: ['showroom', 'platform', 'sunset'], render: () => <HomePage /> },
  '/services': { title: 'Services & Prices', scenes: ['platform', 'atelier', 'lakeside'], render: () => <ServicesPage /> },
  ...Object.fromEntries(
    CATEGORIES.map((c): [string, Route] => [
      `/services/${c.slug}`,
      { title: `${c.label} Detailing`, scenes: ['atelier', 'platform', 'lakeside'], render: () => <ServiceCategoryPage category={c.id} /> },
    ]),
  ),
  '/business': { title: 'Business & Fleet Care', scenes: ['platform', 'atelier'], render: () => <BusinessPage /> },
  '/memberships': { title: 'Routine Care & Twofold Club', scenes: ['atelier', 'showroom', 'platform'], render: () => <MembershipsPage /> },
  '/our-story': { title: 'Our Story', scenes: ['sunset', 'lakeside'], render: () => <StoryPage /> },
  '/faq': { title: 'Questions & Answers', scenes: ['platform', 'atelier'], render: () => <FaqPage /> },
  '/contact': { title: 'Contact', scenes: ['lakeside', 'sunset'], render: () => <ContactPage /> },
  '/book': { title: 'Book Your Detail', scenes: ['atelier', 'platform'], render: (s) => <BookPage search={s} /> },
  '/account': { title: 'Your Account', scenes: ['atelier', 'platform'], render: (s) => <AccountPage search={s} /> },
  '/garage': { title: 'Private Garage', scenes: ['showroom', 'atelier'], render: () => <GaragePage /> },
  '/privacy': { title: 'Privacy Policy', scenes: ['platform'], render: () => <LegalPage doc="privacy" /> },
  '/terms': { title: 'Terms of Service', scenes: ['platform'], render: () => <LegalPage doc="terms" /> },
};

const NOT_FOUND: Route = { title: 'Page Not Found', scenes: ['showroom'], render: () => <NotFoundPage /> };

export default function App() {
  const { path, search } = useLocation();
  const isOwner = path === '/owner';
  const route = ROUTES[path] ?? NOT_FOUND;
  const title = isOwner ? 'Owner Dashboard' : route.title;
  const theme = useHolidayTheme(search);
  const videos = useSceneVideos();

  useEffect(() => {
    document.title = `${title} | TWOFOLD Precision Auto Detailing`;
  }, [title]);

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    const t = window.setTimeout(() => document.getElementById(hash)?.scrollIntoView(), 120);
    return () => window.clearTimeout(t);
  }, [path]);

  if (isOwner) {
    return (
      <div className="relative min-h-screen bg-ink font-body text-ivory">
        <OwnerPage />
      </div>
    );
  }

  return (
    <ActiveHolidayContext.Provider value={theme.holiday}>
    <div className="relative min-h-screen font-body text-ivory">
      <SceneBackdrop key={path} scenes={route.scenes} videos={videos} entrance={path === '/'} />
      <Spotlight />
      <HolidayLayer holiday={theme.holiday} previewing={theme.previewing} />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-champagne-300 focus:px-5 focus:py-3 focus:text-ink">
        Skip to content
      </a>
      <Header path={path} />
      <main id="main" key={path} className="relative z-10">
        {route.render(search)}
      </main>
      <Footer />
      <MobileActionBar />
    </div>
    </ActiveHolidayContext.Provider>
  );
}
