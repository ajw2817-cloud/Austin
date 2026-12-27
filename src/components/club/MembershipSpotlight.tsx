import { Crown } from 'lucide-react';
import { getSize } from '@/data/catalog';
import { Link } from '@/lib/router';
import { Reveal } from '@/components/ui/Reveal';
import MaintenanceChoices from '@/components/club/MaintenanceChoices';

export default function MembershipSpotlight({ sizeId = 'sedan' }: { sizeId?: string }) {
  const size = getSize(sizeId);
  return (
    <section className="relative px-5 py-24 sm:px-8">
      <Reveal className="mx-auto grid max-w-site items-center gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <div>
          <p className="eyebrow flex items-center gap-2"><Crown className="h-4 w-4" /> Care that continues</p>
          <h2 className="mt-4 text-[34px] font-medium leading-[1.2] text-ivory sm:text-[44px]">A familiar rhythm.<br /><span className="gilded italic">A personal standard.</span></h2>
          <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-mist">Routine Care keeps your selected vehicle looking its best. The Twofold Club recognizes the relationship you build through qualifying visits.</p>
          <div className="mt-8 border-y border-champagne-300/20 py-6">
            <p className="font-label text-[15px] text-ivory">Emerald. Champagne. Black Label.</p>
            <p className="mt-3 text-[14px] leading-relaxed text-mist">Three earned tiers, not three care schedules. Membership is optional and requires owner approval; benefits awaiting approval are not promised.</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={`/memberships?size=${size.id}#tiers`} className="btn-ghost">Explore earned tiers</Link>
            <Link to="/garage" className="btn-ghost">Private Garage preview</Link>
          </div>
          <p className="mt-4 text-[13px] text-mist">The Garage is a preview. Your real saved details and bookings are in <Link to="/account" className="text-champagne-200 underline underline-offset-4">your account</Link>.</p>
        </div>
        <MaintenanceChoices sizeId={size.id} />
      </Reveal>
    </section>
  );
}
