import { useEffect } from 'react';
import FinalCta from '@/components/ui/FinalCta';
import CategoryTiles, { PriceIndex } from '@/components/services/CategoryTiles';
import AddonsAndPolicies from '@/components/services/AddonsAndPolicies';
import ComingSoon from '@/components/services/ComingSoon';
import SizeSelector from '@/components/ui/SizeSelector';
import { useSizePreference } from '@/lib/booking';
import { DEPOSIT_RATE, DEPOSIT_THRESHOLD, getSize } from '@/data/catalog';

export default function ServicesPage() {
  const [size, setSize] = useSizePreference();
  useEffect(() => {
    const revealAnchor = () => {
      const target = document.getElementById(window.location.hash.slice(1));
      const disclosure = target?.closest('details');
      if (disclosure) { disclosure.open = true; target?.scrollIntoView(); }
    };
    revealAnchor();
    window.addEventListener('hashchange', revealAnchor);
    return () => window.removeEventListener('hashchange', revealAnchor);
  }, []);
  return (
    <>
      <section className="px-5 pb-8 pt-28 sm:px-8 sm:pt-32">
        <div className="mx-auto max-w-site">
          <p className="eyebrow">Services & prices</p>
          <h1 className="mt-4 text-[32px] font-medium leading-[1.2] text-ivory sm:text-[48px]">What does <span className="gilded italic">your car need?</span></h1>
          <p className="mt-4 max-w-2xl text-mist">Four ways to care for your vehicle. Choose the area that needs attention, then compare its packages.</p>
          <div className="my-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <SizeSelector value={size} onChange={setSize} />
            <p className="text-[14px] text-ivory">{getSize(size).label} · starting prices before tax</p>
          </div>
          <CategoryTiles sizeId={size} />
          <p className="mt-5 text-[14px] leading-relaxed text-mist">Mobile driveway service — we bring water and power. Final scope, price and appointment time require owner confirmation. Maintenance is for qualifying vehicles and requires owner review.</p>
          <p className="mt-2 text-[14px] text-mist">{DEPOSIT_RATE * 100}% deposit for appointments of ${DEPOSIT_THRESHOLD} or more, applied to your total. Prices exclude 7% sales tax. <a href="#policies" className="text-champagne-200 underline underline-offset-4">Service policies</a></p>
        </div>
      </section>
      <section aria-label="Service details and guidance" className="px-5 pb-8 sm:px-8">
        <div className="mx-auto max-w-site space-y-4">
          <details className="surface p-5 sm:p-6">
            <summary className="cursor-pointer py-2 font-label text-champagne-200">Compare every package and Routine Care schedule</summary>
            <PriceIndex sizeId={size} />
          </details>
          <details className="surface p-5 sm:p-6">
            <summary className="cursor-pointer py-2 font-label text-champagne-200">Enhancements, vehicle size guide and service policies</summary>
            <AddonsAndPolicies />
          </details>
          <details className="surface p-5 sm:p-6">
            <summary className="cursor-pointer py-2 font-label text-champagne-200">Future services — not available to book yet</summary>
            <ComingSoon />
          </details>
        </div>
      </section>
      <FinalCta title="Not sure which one?" text="Text us a photo of your vehicle and we will tell you honestly which detail it needs." />
    </>
  );
}
