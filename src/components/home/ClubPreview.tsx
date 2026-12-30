import { Translate } from '@/lib/language';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/lib/router';
import { getSize } from '@/data/catalog';
import { SectionHeading } from '@/components/ui/Reveal';
import TierCards from '@/components/club/TierCards';
import MemberFeatures from '@/components/club/MemberFeatures';

export default function ClubPreview({ sizeId }: { sizeId: string }) {
  return (
    <Translate><section className="px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-site">
        <SectionHeading
          eyebrow="The Twofold Club"
          title={<>A private club for the <span className="gilded italic">regulars</span></>}
          intro="Three earned tiers, separate from your maintenance schedule. Maintenance keeps your vehicle clean; optional Club membership recognizes qualifying visits with additional benefits."
        />
        <TierCards />
        <div className="mt-20">
          <p className="eyebrow mb-6 text-center">Inside your Private Garage</p>
          <MemberFeatures limit={4} />
        </div>
        <div className="mt-12 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={`/memberships?size=${getSize(sizeId).id}#tiers`} className="btn-primary">Explore Membership <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/garage" className="btn-ghost">Garage preview</Link>
        </div>
      </div>
    </section></Translate>
  );
}
