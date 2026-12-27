import { useSizePreference } from '@/lib/booking';
import Hero from '@/components/home/Hero';
import RecentlyDetailed from '@/components/home/RecentlyDetailed';
import Difference from '@/components/home/Difference';
import DetailFinder from '@/components/home/DetailFinder';
import Collections from '@/components/home/Collections';
import ValueCompare from '@/components/home/ValueCompare';
import FloridaSeasons from '@/components/home/FloridaSeasons';
import HolidayGallery from '@/components/home/HolidayGallery';
import ClubPreview from '@/components/home/ClubPreview';
import MembershipSpotlight from '@/components/club/MembershipSpotlight';
import Proof from '@/components/home/Proof';
import StoryAreaFaq from '@/components/home/StoryAreaFaq';
import FinalCta from '@/components/ui/FinalCta';

export default function HomePage() {
  const [size, setSize] = useSizePreference();
  return (
    <>
      <Hero />
      <div id="garage" role="region" tabIndex={-1} aria-label="Inside the Twofold garage" className="scroll-mt-[76px] outline-none">
        <RecentlyDetailed />
        <Difference />
        <DetailFinder />
        <Collections size={size} onSizeChange={setSize} />
        <FloridaSeasons />
        <HolidayGallery />
        <ValueCompare sizeId={size} />
        <MembershipSpotlight sizeId={size} />
        <ClubPreview />
        <Proof />
        <StoryAreaFaq />
        <FinalCta title="Your driveway. Our standard." />
      </div>
    </>
  );
}
