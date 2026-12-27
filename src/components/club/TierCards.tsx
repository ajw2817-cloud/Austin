import { Check, Crown } from 'lucide-react';
import { TIERS } from '@/data/club';
import { Reveal } from '@/components/ui/Reveal';

export default function TierCards() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {TIERS.map((t, i) => (
        <Reveal key={t.id} delay={i * 110}>
          <article
            style={{ '--pkg': t.accent } as React.CSSProperties}
            className={`pkg-card relative h-full overflow-hidden p-7 sm:p-8 ${t.id === 'black-label' ? 'pkg-card-black' : ''}`}
          >
            <div aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[rgb(var(--pkg))] to-transparent opacity-70" />
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-24" style={{ background: t.id === 'emerald' ? 'linear-gradient(180deg,rgba(20,92,66,0.5),transparent)' : t.id === 'champagne' ? 'linear-gradient(180deg,rgba(221,187,110,0.18),transparent)' : 'linear-gradient(180deg,#050505,transparent)' }} />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgb(var(--pkg)/0.6)] bg-[rgb(var(--pkg)/0.12)]">
                  <Crown className="h-5 w-5 text-[rgb(var(--pkg))]" />
                </span>
                <p className="font-label text-[13px] uppercase tracking-[0.2em] text-mist">Tier {i + 1}</p>
              </div>
              <h3 className="mt-5 text-[30px] font-medium text-ivory">
                {t.id === 'black-label' ? <span className="gilded">{t.name}</span> : t.name}
              </h3>
              <p className="mt-1 font-label text-[15px] text-[rgb(var(--pkg))]">{t.requirement}</p>
              <p className="mt-4 text-[15px] text-mist">{t.summary}</p>
              <p className="mt-5 text-[12px] leading-relaxed text-mist">Earned recognition requires owner approval. Benefits awaiting approval.</p>
              <details className="mt-5 border-t border-[rgb(var(--pkg)/0.2)] pt-4">
                <summary className="cursor-pointer font-label text-[14px] text-[rgb(var(--pkg))]">Explore proposed tier benefits</summary>
              <ul className="mt-5 space-y-3 text-[15px]">
                {t.benefits.map((b) => (
                  <li key={b} className="flex gap-3 border-b border-[rgb(var(--pkg)/0.12)] pb-3 text-ivory last:border-b-0">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[rgb(var(--pkg))]" /> {b}
                  </li>
                ))}
              </ul>
              </details>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
