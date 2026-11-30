import Hero from '@/components/home/Hero';
import RecentlyDetailed from '@/components/home/RecentlyDetailed';
import Difference from '@/components/home/Difference';
import DetailFinder from '@/components/home/DetailFinder';
import Collections from '@/components/home/Collections';
import HolidayGallery from '@/components/home/HolidayGallery';
import ClubPreview from '@/components/home/ClubPreview';
import Proof from '@/components/home/Proof';
import StoryAreaFaq from '@/components/home/StoryAreaFaq';
import FinalCta from '@/components/ui/FinalCta';

export default function HomePage() {
  return (
    <>
      <Hero />
      <div id="garage" role="region" tabIndex={-1} aria-label="Inside the Twofold garage" className="scroll-mt-[76px] outline-none">
        <RecentlyDetailed />
        <Difference />
        <DetailFinder />
        <Collections />
        <HolidayGallery />
        <ClubPreview />
        <Proof />
        <StoryAreaFaq />
        <FinalCta title="Your driveway. Our standard." />
      </div>
    </>
  );
}
