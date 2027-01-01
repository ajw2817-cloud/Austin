import { useState } from 'react';
import { earnedTier, TIERS } from '@/data/club';
import { useLanguage } from '@/lib/language';
import { PHONE_SMS } from '@/data/catalog';

export default function ClubProgress() {
  const { language } = useLanguage();
  const es = language === 'es';
  const [visits, setVisits] = useState(0);
  const tier = earnedTier(visits);
  const next = TIERS.find(item => item.visits > visits);
  return <section className="surface my-6 rounded-2xl p-6" aria-label={es ? 'Vista ficticia del Club' : 'Fictional Club preview'}>
    <p className="eyebrow">{es ? 'Vista ficticia · no es un registro de socio' : 'Fictional preview · not a member record'}</p>
    <h2 className="mt-3 font-display text-[26px] text-ivory">{es ? 'Progreso y recompensas' : 'Progress & rewards'}</h2>
    <label className="mt-4 block text-ivory">{es ? 'Visitas elegibles verificadas de ejemplo' : 'Sample verified qualifying visits'}
      <input type="number" min={0} max={99} value={visits} onChange={event => setVisits(Math.max(0, Math.min(99, Number(event.target.value))))} className="field mt-2 max-w-32" />
    </label>
    <p className="mt-4 text-ivory" role="status">{tier?.name ?? (es ? '0 visitas · todavía sin nivel' : '0 visits · no earned tier yet')}{next ? ` · ${next.visits - visits} ${es ? 'para' : 'until'} ${next.name}` : ''}</p>
    <p className="mt-3 text-mist">{es ? 'Emerald: 1 · Champagne: 5 · Black Label: 12. Solo cuentan visitas elegibles completadas, pagadas, verificadas y aprobadas por un propietario. Routine Care se paga por visita y es independiente.' : 'Emerald: 1 · Champagne: 5 · Black Label: 12. Only completed, paid, verified qualifying visits with owner approval count. Routine Care is separate and paid per visit.'}</p>
    <details className="mt-3 border-t border-champagne-300/20">
      <summary className="min-h-11 cursor-pointer py-3 text-champagne-200">{es ? '¿Qué visitas cuentan?' : 'Which visits count?'}</summary>
      <p className="text-sm leading-relaxed text-mist">{es ? 'Cuentan las visitas de paquetes elegibles pagadas, completadas, verificadas y aprobadas por un propietario. No cuentan servicios adicionales solos, cotizaciones personalizadas, servicios comerciales o de flota, ni visitas pendientes, canceladas o duplicadas. El nivel se gana; Routine Care es cuidado independiente con pago por visita, no una suscripción ni un nivel.' : 'Paid, completed, verified, owner-approved qualifying package visits count. Enhancements-only visits, custom quotes, business or fleet work, and pending, cancelled or duplicate visits do not count. Your tier is earned; Routine Care is separate pay-per-visit care, not a subscription or tier.'}</p>
      <p className="mt-3 text-sm leading-relaxed text-mist">{es ? '¿Falta una visita? Escríbanos en privado con la referencia de la cita y el vehículo para solicitar una revisión. Esta vista no verifica ni concede crédito.' : 'Missing a visit? Text us privately with your appointment reference and vehicle to request a review. This preview does not verify or grant credit.'}</p>
      <a href={PHONE_SMS} className="inline-flex min-h-11 items-center text-champagne-200 underline underline-offset-4">{es ? 'Consultar una visita por mensaje' : 'Text us about a visit'}</a>
    </details>
    <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
      {[es ? 'Beneficios propuestos' : 'Proposed perks', es ? 'Recompensas aprobadas' : 'Approved rewards', es ? 'Canjeadas' : 'Redeemed', es ? 'Pendientes' : 'Pending'].map((label, index) => <div key={label} className="border-t border-champagne-300/20 pt-3"><dt className="text-ivory">{label}</dt><dd className="mt-1 text-mist">{index === 0 ? (es ? 'Esperando aprobación' : 'Awaiting approval') : (es ? 'Sin registro verificado disponible' : 'No verified record available')}</dd></div>)}
    </dl>
    <p className="mt-4 text-sm text-mist">{es ? 'Cumpleaños, aniversario e hitos: no hay registros ni beneficios aprobados verificados aquí. Esta vista no concede recompensas.' : 'Birthday, anniversary and milestones: no verified records or approved benefits are available here. This preview grants no rewards.'}</p>
  </section>;
}
