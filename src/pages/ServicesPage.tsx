import PageHero from '@/components/ui/PageHero';
import FinalCta from '@/components/ui/FinalCta';
import CategoryTiles, { PriceIndex } from '@/components/services/CategoryTiles';
import AddonsAndPolicies from '@/components/services/AddonsAndPolicies';
import ComingSoon from '@/components/services/ComingSoon';

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services & prices"
        title={<>Start with what <span className="gilded italic">your car needs</span></>}
        intro="Five kinds of care, each with its own page. Pick the one that fits and you will only see the packages made for it, with every detail spelled out."
      />
      <section className="px-5 pb-8 sm:px-8">
        <div className="mx-auto max-w-site">
          <CategoryTiles />
        </div>
      </section>
      <PriceIndex />
      <AddonsAndPolicies />
      <ComingSoon />
      <FinalCta title="Not sure which one?" text="Text us a photo of your vehicle and we will tell you honestly which detail it needs." />
    </>
  );
}
