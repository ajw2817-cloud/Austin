import { Translate } from '@/lib/language';
import { useVehicleSelection } from '@/lib/vehicleSelection';
import Hero from '@/components/home/Hero';
import RecentlyDetailed from '@/components/home/RecentlyDetailed';
import Difference from '@/components/home/Difference';
import DetailFinder from '@/components/home/DetailFinder';
import Collections from '@/components/home/Collections';
import FloridaSeasons from '@/components/home/FloridaSeasons';
import HolidayGallery from '@/components/home/HolidayGallery';
import ClubPreview from '@/components/home/ClubPreview';
import MembershipSpotlight from '@/components/club/MembershipSpotlight';
import Proof from '@/components/home/Proof';
import StoryAreaFaq from '@/components/home/StoryAreaFaq';
import FinalCta from '@/components/ui/FinalCta';

export default function HomePage() {
  const [size, setSize] = useVehicleSelection();
  return (
    <Translate>
      <Hero />
      <div id="garage" role="region" tabIndex={-1} aria-label="Inside the Twofold garage" className="scroll-mt-[76px] outline-none">
        <div data-entrance-threshold className="pointer-events-none relative border-y border-[#dcc6a1]/30 bg-ink/65 px-5 py-4 text-center">
          <span aria-hidden className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#f4e8d1]/70 to-transparent" />
          <span aria-hidden className="absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-[#dcc6a1]/40 to-transparent" />
          <span aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(244,232,209,0.09), transparent 65%)' }} />
          <p className="relative font-label text-[11px] uppercase tracking-[0.24em] text-[#f4e8d1]">THE TWOFOLD SHOWROOM</p>
        </div>
        <ul className="mx-auto flex max-w-site flex-wrap justify-center gap-x-6 gap-y-2 px-5 py-4 text-center font-label text-[12px] leading-relaxed text-mist">
          <li>Price confirmed before we start</li>
          <li>Own water &amp; power</li>
          <li>Open daily, 7 AM to 7 PM</li>
        </ul>
        <RecentlyDetailed />
        <Difference />
        <DetailFinder sizeId={size} />
        <Collections size={size} onSizeChange={setSize} />
        <FloridaSeasons sizeId={size} />
        <HolidayGallery />
        <MembershipSpotlight sizeId={size} />
        <ClubPreview sizeId={size} />
        <Proof />
        <StoryAreaFaq />
        <FinalCta title="Your driveway. Our standard." />
      </div>
    </Translate>
  );
}
