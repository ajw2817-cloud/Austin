import { useRef, useState, type PointerEvent } from 'react';
import { useLanguage } from '@/lib/language';
import type { CardFinish, Tier } from '@/data/club';

interface MemberCardProps {
  tier: Tier;
  planName: string;
  visits: number;
  finish: CardFinish;
  engraving?: { name: string; motif: string; texture: string };
}

export default function MemberCard({ tier, planName, finish, engraving }: MemberCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [reverse, setReverse] = useState(false);
  const { language } = useLanguage();
  const es = language === 'es';
  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const card = ref.current;
    if (!card || event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty('--rx', `${(0.5 - (event.clientY - bounds.top) / bounds.height) * 6}deg`);
    card.style.setProperty('--ry', `${((event.clientX - bounds.left) / bounds.width - 0.5) * 8}deg`);
  };
  const resetTilt = () => {
    ref.current?.style.setProperty('--rx', '0deg');
    ref.current?.style.setProperty('--ry', '0deg');
  };
  return (
    <div className="club-tabletop mx-auto w-full max-w-md rounded-[24px] p-3 sm:p-4">
      <div ref={ref} onPointerMove={onMove} onPointerLeave={resetTilt} className="member-card club-touch-card" onKeyDown={event => {
        if (event.key === 'Escape') { setReverse(false); resetTilt(); }
      }}>
        <button type="button" aria-pressed={reverse} aria-label={es ? 'Girar tarjeta de muestra' : 'Flip preview card'} onClick={() => setReverse(value => !value)} data-motif={engraving?.motif} data-texture={engraving?.texture} className="club-card-face relative w-full rounded-[20px] p-5 text-left sm:p-6" style={{ background: finish.bg, color: finish.ink, border: `1px solid ${finish.edge}` }}>
          {engraving && <span aria-hidden="true" className="engraving-hairline pointer-events-none absolute inset-2 rounded-[14px] border border-current opacity-40" />}
          {reverse ? (
            <div className="space-y-4">
              <p className="font-label text-sm">{es ? 'Vista previa · no es un registro de membresía' : 'Preview · not a membership record'}</p>
              <p className="font-display text-xl">{engraving?.name || planName}</p>
              <p className="text-sm leading-relaxed">{es ? 'El acabado elegido no concede un nivel. El reconocimiento ganado requiere aprobación de los propietarios.' : 'Your chosen finish does not grant a tier. Earned recognition requires owner approval.'}</p>
              <p className="text-sm leading-relaxed">{es ? 'Los datos personalizados solo aparecerán con registros verificados. Beneficios pendientes de aprobación.' : 'Personalized details appear only with verified records. Benefits awaiting approval.'}</p>
            </div>
          ) : (
            <div className="space-y-6">
              <img src="/logo.png" alt="TWOFOLD" className="h-8 w-auto" style={{ filter: finish.ink === '#0A0A0B' ? 'brightness(0.15)' : 'none' }} />
              <p className="club-embossed font-display text-2xl">{engraving?.name || finish.label}</p>
              <p className="text-sm">{es ? 'Acabado de muestra' : 'Preview finish'}</p>
              <p className="text-sm">{es ? 'Nivel mostrado como ejemplo:' : 'Illustrative tier:'} {tier.name}</p>
            </div>
          )}
          <span className="mt-5 block text-xs underline underline-offset-4">{es ? 'Toque o pulse Intro para girar · Esc para volver' : 'Tap or press Enter to flip · Esc to return'}</span>
        </button>
      </div>
    </div>
  );
}
