import { useState } from 'react';
import { useLanguage } from '@/lib/language';

export default function FamilyGarageDemo() {
  const { language } = useLanguage();
  const es = language === 'es';
  const [car, setCar] = useState('Demo sedan');
  const [member, setMember] = useState('Alex');
  const [visits, setVisits] = useState('separate');
  const [permission, setPermission] = useState('vehicle');
  const [end, setEnd] = useState('');
  const [revoked, setRevoked] = useState(false);
  const reset = () => setRevoked(false);
  return <details className="mt-6 rounded-2xl border border-champagne-300/30 bg-gradient-to-br from-[#18231f] to-[#242321] p-5 text-ivory">
    <summary className="min-h-11 cursor-pointer font-display text-2xl">{es ? 'Family Garage · demostración' : 'Family Garage · demonstration'}</summary>
    <p className="mt-3 text-sm leading-relaxed text-mist">{es ? 'Ejemplos ficticios, solo en memoria. No envía invitaciones, guarda permisos ni da acceso a cuentas.' : 'Fictional examples in memory only. No invitations, saved permissions or account access.'}</p>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <label>{es ? 'Vehículo ficticio' : 'Fictional car'}<select className="field mt-2 w-full" value={car} onChange={e => { setCar(e.target.value); reset(); }}><option>Demo sedan</option><option>Demo SUV</option></select></label>
      <label>{es ? 'Familiar ficticio' : 'Fictional family member'}<select className="field mt-2 w-full" value={member} onChange={e => { setMember(e.target.value); reset(); }}><option>Alex</option><option>Sam</option></select></label>
      <label>{es ? 'Visitas' : 'Visits'}<select className="field mt-2 w-full" value={visits} onChange={e => { setVisits(e.target.value); reset(); }}><option value="separate">{es ? 'Separadas' : 'Separate'}</option><option value="together">{es ? 'Juntas · solo ejemplo' : 'Together · example only'}</option></select></label>
      <label>{es ? 'Vista limitada' : 'Limited permission'}<select className="field mt-2 w-full" value={permission} onChange={e => { setPermission(e.target.value); reset(); }}><option value="vehicle">{es ? 'Solo nombre del vehículo' : 'Car name only'}</option><option value="visit">{es ? 'Vehículo y opción de visita ficticia' : 'Car and fictional visit choice'}</option></select></label>
      <label className="sm:col-span-2">{es ? 'Fecha final opcional · sin política fija' : 'Optional end date · no fixed expiry policy'}<input type="date" className="field mt-2 w-full" value={end} onChange={e => { setEnd(e.target.value); reset(); }} /></label>
    </div>
    <div className="mt-5 border-t border-champagne-300/25 pt-4" role="status">
      <p className="font-label">{es ? 'Vista previa limitada' : 'Limited view preview'}</p>
      <p className="mt-2 break-words">{revoked ? (es ? 'Acceso revocado en esta demostración.' : 'Access revoked within this demo.') : `${member} · ${car}${permission === 'visit' ? ` · ${visits === 'together' ? (es ? 'Juntas' : 'Together') : (es ? 'Separadas' : 'Separate')}` : ''}`}</p>
      {end && <p className="mt-2 text-sm text-mist">{es ? 'Fecha propuesta en el ejemplo:' : 'Example end date:'} {end}</p>}
      <p className="mt-3 text-sm leading-relaxed text-mist">{es ? 'Nunca muestra notas privadas, pagos, direcciones, historial ni recompensas. No reserva visitas ni comparte beneficios.' : 'Never shows private notes, billing, addresses, history or rewards. It does not book visits or pool benefits.'}</p>
    </div>
    <button type="button" disabled={revoked} onClick={() => setRevoked(true)} className="btn-ghost mt-4 w-full whitespace-normal">{es ? 'Revocar solo en la demostración' : 'Revoke within demo only'}</button>
  </details>;
}
