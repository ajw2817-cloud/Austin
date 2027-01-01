import { useState } from 'react';
import { earnedTier, TIERS } from '@/data/club';
import { useLanguage } from '@/lib/language';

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
    <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
      {[es ? 'Beneficios propuestos' : 'Proposed perks', es ? 'Recompensas aprobadas' : 'Approved rewards', es ? 'Canjeadas' : 'Redeemed', es ? 'Pendientes' : 'Pending'].map((label, index) => <div key={label} className="border-t border-champagne-300/20 pt-3"><dt className="text-ivory">{label}</dt><dd className="mt-1 text-mist">{index === 0 ? (es ? 'Esperando aprobación' : 'Awaiting approval') : (es ? 'Sin registro verificado disponible' : 'No verified record available')}</dd></div>)}
    </dl>
    <p className="mt-4 text-sm text-mist">{es ? 'Cumpleaños, aniversario e hitos: no hay registros ni beneficios aprobados verificados aquí. Esta vista no concede recompensas.' : 'Birthday, anniversary and milestones: no verified records or approved benefits are available here. This preview grants no rewards.'}</p>
  </section>;
}
