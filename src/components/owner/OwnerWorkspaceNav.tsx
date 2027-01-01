import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '@/lib/language';

export const HQ_GROUPS = [
  { en: 'Daily work', es: 'Trabajo diario', links: [['hq-schedule', 'Today & calendar', 'Hoy y calendario'], ['hq-records', 'Jobs & checks', 'Trabajos e inspecciones'], ['hq-daily-register', 'Inventory & restock', 'Inventario y reposición']] },
  { en: 'Clients & Garage', es: 'Clientes y Garage', links: [['hq-clients-register', 'Clients, cars & family', 'Clientes, autos y familia'], ['hq-club', 'Club & rewards', 'Club y recompensas']] },
  { en: 'Business', es: 'Negocio', links: [['hq-overview', 'Finances & reports', 'Finanzas e informes'], ['hq-business-register', 'Subscriptions, integrations & skills', 'Suscripciones, integraciones y habilidades']] },
  { en: 'Messages & proof', es: 'Mensajes y resultados', links: [['hq-message-register', 'Templates & follow-ups', 'Plantillas y seguimiento'], ['hq-updates', 'Recent updates', 'Novedades recientes'], ['hq-proof-register', 'Reviews & consented work', 'Opiniones y trabajos autorizados']] },
] as const;

export default function OwnerWorkspaceNav({ onSettings, onStudio }: { onSettings: () => void; onStudio: () => void }) {
  const { language } = useLanguage();
  const es = language === 'es';
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('hq-schedule');
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.querySelector<HTMLAnchorElement>('a')?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
      if (event.key !== 'Tab') return;
      const controls = Array.from(panel.current?.querySelectorAll<HTMLElement>('a, button') ?? []);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    window.addEventListener('keydown', key);
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', key); };
  }, [open]);
  const contents = <>{HQ_GROUPS.map(group => <div key={group.en} className="border-b border-champagne-300/20 py-3">
    <p className="font-display text-lg text-ivory">{es ? group.es : group.en}</p>
    {group.links.map(([id, en, spanish]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => { setActive(id); setOpen(false); requestAnimationFrame(() => { const destination = document.getElementById(id); destination?.setAttribute('tabindex', '-1'); destination?.focus({ preventScroll: true }); }); }} className={`owner-engraved-tab mt-1 block rounded-lg px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-300 ${active === id ? 'bg-champagne-300/15 text-champagne-100' : 'text-ivory/90 hover:bg-white/5'}`}>{es ? spanish : en}</a>)}
    {group.en === 'Business' && <div className="flex flex-wrap gap-3 px-3 py-2 text-sm text-champagne-100"><button onClick={() => { setOpen(false); onStudio(); }}>{es ? 'Estudio del sitio' : 'Site studio'}</button><button onClick={() => { setOpen(false); onSettings(); }}>{es ? 'Configuración' : 'Settings'}</button></div>}
  </div>)}</>;
  return <>
    <button ref={trigger} type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="owner-workspace-drawer" className="btn-ghost mb-4 lg:hidden"><Menu className="h-4 w-4" />{es ? 'Espacio de trabajo' : 'Workspace'}</button>
    <nav aria-label={es ? 'Espacio de trabajo de propietarios' : 'Owner workspace'} className="mb-6 hidden grid-cols-4 gap-6 rounded-2xl border border-champagne-300/25 bg-[linear-gradient(160deg,rgba(247,243,234,0.08),#0b241b)] p-5 lg:grid">{contents}</nav>
    {open && <div className="fixed inset-0 z-40 bg-ink/80" onClick={() => { setOpen(false); trigger.current?.focus(); }}><nav ref={panel} id="owner-workspace-drawer" role="dialog" aria-modal="true" aria-label={es ? 'Espacio de trabajo' : 'Workspace'} onClick={event => event.stopPropagation()} className="h-full w-[min(320px,90vw)] overflow-y-auto border-r border-champagne-300/30 bg-[#0b241b] p-5"><button className="mb-2 flex min-h-11 items-center gap-2 text-ivory" onClick={() => { setOpen(false); trigger.current?.focus(); }}><X className="h-4 w-4" />{es ? 'Cerrar' : 'Close'}</button>{contents}</nav></div>}
  </>;
}
