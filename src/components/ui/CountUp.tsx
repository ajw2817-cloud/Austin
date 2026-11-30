import { useEffect, useRef, useState } from 'react';

export default function CountUp({ value, prefix = '$' }: { value: number; prefix?: string }) {
  const [shown, setShown] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef<number | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const from = previous.current ?? Math.round(value * 0.6);
    previous.current = value;
    if (reduce || from === value) {
      setShown(value);
      return;
    }
    let raf = 0;
    const run = () => {
      const start = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - start) / 900);
        const eased = 1 - Math.pow(1 - p, 3);
        setShown(Math.round(from + (value - from) * eased));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        run();
        io.disconnect();
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span ref={ref} aria-label={`${prefix}${value}`}>
      <span aria-hidden>
        {prefix}
        {shown}
      </span>
    </span>
  );
}
