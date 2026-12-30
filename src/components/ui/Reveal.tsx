import { Translate } from '@/lib/language';
import { useEffect, useRef, type ElementType, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
  id?: string;
}

export function Reveal({ children, className = '', delay = 0, as: Tag = 'div', id }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-visible');
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-visible');
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: '0px 0px -40px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} id={id} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      <Translate>{children}</Translate>
    </Tag>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = 'center',
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: 'center' | 'left';
}) {
  const center = align === 'center';
  return (
    <Reveal className={`mb-12 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 text-[34px] font-medium text-ivory sm:text-[44px]">{title}</h2>
      <div className={`hairline mt-6 w-24 ${center ? 'mx-auto' : ''}`} />
      {intro && <p className="mt-6 text-mist">{intro}</p>}
    </Reveal>
  );
}
