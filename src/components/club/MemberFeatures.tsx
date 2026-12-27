import { Lock } from 'lucide-react';
import { MEMBER_FEATURES } from '@/data/club';
import { Reveal } from '@/components/ui/Reveal';

export default function MemberFeatures({ limit }: { limit?: number }) {
  const items = limit ? MEMBER_FEATURES.slice(0, limit) : MEMBER_FEATURES;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((f, i) => (
        <Reveal key={f.title} delay={(i % 4) * 80} className="surface surface-hover group p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-champagne-300/30 bg-ink/60 transition-colors group-hover:border-champagne-300/70">
            <Lock className="h-4 w-4 text-champagne-300" />
          </span>
          <h3 className="mt-5 text-[19px] font-medium text-ivory">{f.title}</h3>
          <p className="mt-2 text-[15px] text-mist">{f.text}</p>
          <p className="mt-4 font-label text-[12px] uppercase tracking-[0.2em] text-champagne-300/80">Experience preview</p>
        </Reveal>
      ))}
    </div>
  );
}
