import { useState } from 'react';
import { useLanguage } from '@/lib/language';
import ClubProgress from '@/components/club/ClubProgress';

const ENTRIES = [
  ['hq-daily-register', 'Inventory & restock', 'Inventario y reposición', 'Equipment, supplies, reorder costs', 'Equipo, suministros, costos de reposición'],
  ['hq-clients-register', 'Clients, cars & family', 'Clientes, autos y familia', 'Household permissions and vehicle tools', 'Permisos familiares y herramientas de vehículos'],
  ['hq-business-register', 'Business tools', 'Herramientas del negocio', 'Subscriptions, integrations, skills, costs and links', 'Suscripciones, integraciones, habilidades, costos y enlaces'],
  ['hq-proof-register', 'Reviews & consented work', 'Opiniones y trabajos autorizados', 'Publication consent and verified work records', 'Permiso de publicación y registros verificados'],
] as const;
const TEMPLATES = [
  ['Arrival', 'Llegada', 'We are preparing for your visit. Please confirm access instructions.', 'Estamos preparando su visita. Confirme las instrucciones de acceso.'],
  ['Scope approval', 'Aprobación del servicio', 'Please review the proposed scope and estimate. We will not begin additional work without your approval.', 'Revise el servicio propuesto y la estimación. No comenzaremos trabajo adicional sin su aprobación.'],
  ['Walk-around', 'Recorrido final', 'What should we check twice? Tell us the spot that matters most; we will start the walk-around there.', '¿Qué debemos revisar dos veces? Díganos qué zona le importa más; comenzaremos allí el recorrido final.'],
  ['Optional feedback', 'Opinión opcional', 'If you wish, share honest feedback about your experience. Feedback is optional and no reward depends on it.', 'Si lo desea, comparta su opinión honesta. Es opcional y ninguna recompensa depende de ella.'],
] as const;

export default function OwnerRegister() {
  const { language } = useLanguage();
  const es = language === 'es';
  const [query, setQuery] = useState('');
  const [drafts, setDrafts] = useState(() => TEMPLATES.map(item => ({ en: item[2] as string, es: item[3] as string })));
  const matches = (text: string) => text.toLowerCase().includes(query.trim().toLowerCase());
  return <section className="mt-10">
    <h2 className="font-display text-[28px] text-ivory">{es ? 'Registro privado de herramientas' : 'Private tools register'}</h2>
    <p className="mt-2 text-mist">{es ? 'Sin conexiones ni envíos. Los borradores solo duran mientras esta pantalla esté abierta.' : 'No connections or sends. Drafts last only while this screen is open.'}</p>
    <label className="mt-4 block text-ivory">{es ? 'Buscar herramientas y plantillas' : 'Search tools and templates'}<input type="search" value={query} onChange={event => setQuery(event.target.value)} className="field mt-2" /></label>
    {ENTRIES.map(([id, en, spanish, detail, translated]) => <section key={id} id={id} className="scroll-mt-24 border-b border-champagne-300/20 py-5"><h3 className="font-display text-xl text-ivory">{es ? spanish : en}</h3>{matches(`${en} ${spanish} ${detail} ${translated}`) ? <><p className="mt-2 text-mist">{es ? translated : detail}</p><p className="mt-2 text-sm text-champagne-100">{es ? 'No verificado · herramienta, costo y enlace no disponibles' : 'Unverified · tool, cost and link unavailable'}</p></> : <p className="mt-2 text-sm text-mist">{es ? 'Sin coincidencias en esta sección' : 'No matches in this section'}</p>}</section>)}
    <div id="hq-club" className="scroll-mt-24"><ClubProgress /></div>
    <section id="hq-message-register" className="scroll-mt-24 py-5"><h3 className="font-display text-xl text-ivory">{es ? 'Plantillas y seguimiento' : 'Templates & follow-ups'}</h3><p className="mt-2 text-sm text-mist">{es ? 'Solo texto editable. Sin guardado permanente, envío automático ni historial de seguimiento verificado.' : 'Editable copy only. No permanent saving, automatic sending or verified follow-up history.'}</p>
      {TEMPLATES.map((item, index) => matches(item.join(' ')) && <label key={item[0]} className="mt-5 block text-ivory">{es ? item[1] : item[0]} · {es ? 'borrador ES' : 'EN draft'}<textarea rows={3} maxLength={1500} value={drafts[index][language]} onChange={event => setDrafts(values => values.map((value, i) => i === index ? { ...value, [language]: event.target.value } : value))} className="field mt-2" /></label>)}
    </section>
  </section>;
}
