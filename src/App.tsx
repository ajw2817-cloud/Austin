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
import { useNavigationScroll } from '@/lib/navigationScroll';
import { applyRouteMetadata, type RouteMetadata } from '@/lib/routeMetadata';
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

interface Route extends RouteMetadata {
  scenes: SceneId[];
  render: (search: string) => JSX.Element;
}

const ROUTES: Record<string, Route> = {
  '/': { title: 'Mobile Auto Detailing in Lakeland, FL', description: 'Mobile driveway detailing in Lakeland and Polk County, Florida, by Austin and Jayden. TWOFOLD brings its own water and power.', scenes: ['lakeside', 'showroom', 'platform'], render: () => <HomePage /> },
  '/services': { title: 'Services & Prices', description: 'Compare TWOFOLD interior, exterior and full detailing services, vehicle-size prices, included care and optional extras for mobile driveway visits.', scenes: ['platform', 'atelier', 'lakeside'], render: () => <ServicesPage /> },
  ...Object.fromEntries(
    CATEGORIES.map((c): [string, Route] => [
      `/services/${c.slug}`,
      { title: `${c.label} Detailing`, description: `${c.label} mobile detailing from TWOFOLD. Compare vehicle-size prices and included care, then request a driveway appointment for your vehicle.`, scenes: ['atelier', 'platform', 'lakeside'], render: () => <ServiceCategoryPage category={c.id} /> },
    ]),
  ),
  '/business': { title: 'Business & Fleet Care', description: 'Explore TWOFOLD mobile care for rideshare, company fleets and executive vehicles. Each program begins with a conversation and an approved quote.', scenes: ['platform', 'atelier'], render: () => <BusinessPage /> },
  '/memberships': { title: 'Routine Care & Twofold Club', description: 'Explore vehicle-specific, pay-per-visit Routine Care schedules and learn how earned Twofold Club tiers differ from maintenance, with owner-reviewed eligibility.', scenes: ['atelier', 'showroom', 'platform'], render: () => <MembershipsPage /> },
  '/our-story': { title: 'Our Story', description: 'Meet the story behind Austin and Jayden’s TWOFOLD mobile detailing business and the care, convenience and attention behind Two Sets of Eyes. One Standard.', scenes: ['sunset', 'lakeside'], render: () => <StoryPage /> },
  '/faq': { title: 'Questions & Answers', description: 'Find answers about TWOFOLD mobile detailing, appointment requests, driveway preparation, services, Routine Care and Club eligibility.', scenes: ['platform', 'atelier'], render: () => <FaqPage /> },
  '/contact': { title: 'Contact', description: 'Call or text TWOFOLD’s owners about mobile detailing in Lakeland and Polk County, service-area questions or an itemized multi-vehicle quote.', scenes: ['lakeside', 'sunset'], render: () => <ContactPage /> },
  '/book': { title: 'Book Your Detail', description: 'Request a TWOFOLD mobile detailing appointment. Select your vehicle and service, review estimated pricing and share your preferred time and driveway details.', scenes: ['atelier', 'platform'], render: (s) => <BookPage search={s} /> },
  '/account': { title: 'Your Account', description: 'Sign in to your TWOFOLD account to review your booking history and manage saved vehicle and contact details.', noindex: true, scenes: ['atelier', 'platform'], render: (s) => <AccountPage search={s} /> },
  '/garage': { title: 'Private Garage Preview', description: 'Preview TWOFOLD’s proposed member Garage experience. This is not an active dashboard; real booking history and saved details are available in your account.', noindex: true, scenes: ['showroom', 'atelier'], render: () => <GaragePage /> },
  '/privacy': { title: 'Privacy Policy', description: 'Read how TWOFOLD handles appointment information, private feedback, communication, vehicle photographs and requests about your personal information.', scenes: ['platform'], render: () => <LegalPage doc="privacy" /> },
  '/terms': { title: 'Terms of Service', description: 'Read TWOFOLD’s service terms covering appointment requests, pricing, deposits, rescheduling, driveway preparation, results, Routine Care and referrals.', scenes: ['platform'], render: () => <LegalPage doc="terms" /> },
};

const OWNER_METADATA: RouteMetadata = { title: 'Owner Dashboard', description: 'Private TWOFOLD workspace for authorized owners to review booking requests and service records.', noindex: true };
const NOT_FOUND: Route = { title: 'Page Not Found', description: 'This TWOFOLD page could not be found. Return to the homepage to explore services or request a mobile detailing appointment.', noindex: true, scenes: ['showroom'], render: () => <NotFoundPage /> };

export default function App() {
  const location = useLocation();
  const { path, search } = location;
  useNavigationScroll(location);
  const isOwner = path === '/owner';
  const route = ROUTES[path] ?? NOT_FOUND;
  const metadata = isOwner ? OWNER_METADATA : route;
  const theme = useHolidayTheme(search);
  const videos = useSceneVideos();

  useEffect(() => {
    applyRouteMetadata(metadata);
  }, [metadata]);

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
      <SceneBackdrop key={path} scenes={route.scenes} videos={videos} entrance={path === '/'} showroomLighting={['/', '/services', '/memberships'].includes(path) || path.startsWith('/services/')} />
      <Spotlight />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-champagne-300 focus:px-5 focus:py-3 focus:text-ink">
        Skip to content
      </a>
      <Header path={path} />
      <main id="main" key={path} className="relative z-10">
        {route.render(search)}
      </main>
      <HolidayLayer holiday={theme.holiday} previewing={theme.previewing} atmosphere={['/', '/services', '/memberships', '/our-story'].includes(path) || path.startsWith('/services/')} />
      <Footer />
      <MobileActionBar />
    </div>
    </ActiveHolidayContext.Provider>
  );
}
