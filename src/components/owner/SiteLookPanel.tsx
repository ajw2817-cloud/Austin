import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import BackgroundVideos from '@/components/owner/BackgroundVideos';
import HolidaySettings from '@/components/owner/HolidaySettings';
import HolidayMessages from '@/components/owner/HolidayMessages';
import HolidayPhotos from '@/components/owner/HolidayPhotos';
import ShowcaseVehicles from '@/components/owner/ShowcaseVehicles';
import CustomerReviews from '@/components/owner/CustomerReviews';
import PrivateFeedback from '@/components/owner/PrivateFeedback';
import PriceEditor from '@/components/owner/PriceEditor';

type Tab = 'prices' | 'backgrounds' | 'holidays' | 'photos' | 'banner' | 'reviews' | 'feedback';

const TAB_LABEL: Record<Tab, string> = { prices: 'Prices', backgrounds: 'Background videos', holidays: 'Holidays', photos: 'Holiday photos', banner: 'Cars banner', reviews: 'Public reviews', feedback: 'Private feedback' };

export default function SiteLookPanel({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('backgrounds');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Site and prices">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/70 backdrop-blur-sm" />
      <div className="anim-fade-up relative h-full w-full max-w-xl overflow-y-auto border-l border-champagne-300/20 bg-onyx p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <h2 className="text-[28px] font-medium text-ivory">Site & prices</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full border border-champagne-300/30 text-ivory">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Site look sections">
          {(Object.keys(TAB_LABEL) as Tab[]).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className="chip">
              {TAB_LABEL[t]}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {tab === 'prices' && <PriceEditor />}
          {tab === 'backgrounds' && <BackgroundVideos />}
          {tab === 'banner' && <ShowcaseVehicles />}
          {tab === 'photos' && <HolidayPhotos />}
          {tab === 'reviews' && <CustomerReviews />}
          {tab === 'feedback' && <PrivateFeedback />}
          {tab === 'holidays' && (
            <>
              <HolidayMessages />
              <HolidaySettings />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
