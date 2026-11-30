import type { ReactNode } from 'react';

export default function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="px-5 pb-16 pt-40 sm:px-8 sm:pb-20 sm:pt-48">
      <div className="mx-auto max-w-site text-center">
        <p className="eyebrow anim-fade-up">{eyebrow}</p>
        <h1 className="anim-fade-up mx-auto mt-6 max-w-4xl text-[42px] font-medium leading-[1.1] text-ivory sm:text-[64px]" style={{ animationDelay: '0.15s' }}>
          {title}
        </h1>
        <div className="hairline anim-fade-up mx-auto mt-8 w-28" style={{ animationDelay: '0.3s' }} />
        {intro && (
          <p className="anim-fade-up mx-auto mt-8 max-w-2xl text-[19px] text-mist" style={{ animationDelay: '0.4s' }}>
            {intro}
          </p>
        )}
        {children && (
          <div className="anim-fade-up mt-10" style={{ animationDelay: '0.55s' }}>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
