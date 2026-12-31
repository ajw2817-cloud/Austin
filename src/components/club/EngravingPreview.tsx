import { useState } from 'react';
import { useLanguage } from '@/lib/language';
import { CARD_FINISHES, TIERS } from '@/data/club';
import MemberCard from '@/components/club/MemberCard';

const DEFAULT = { name: '', motif: 'house', texture: 'satin' };
const MOTIFS = [['house', 'House signature', 'Firma de la casa'], ['racing', 'Racing line', 'Línea de competición'], ['palm', 'Palm frond', 'Hoja de palma'], ['gears', 'Machined gears', 'Engranajes mecanizados']];
const TEXTURES = [['satin', 'Satin-brushed', 'Satinado cepillado'], ['platinum', 'Platinum-cut', 'Corte de platino'], ['turned', 'Engine-turned', 'Guilloché']];

export default function EngravingPreview() {
  const { language } = useLanguage();
  const es = language === 'es';
  const [car, setCar] = useState('car-1');
  const [saved, setSaved] = useState<Record<string, typeof DEFAULT>>({});
  const [draft, setDraft] = useState(DEFAULT);
  const [finish, setFinish] = useState(CARD_FINISHES.find(item => item.id === 'ivory') ?? CARD_FINISHES[0]);
  const [savedFinishes, setSavedFinishes] = useState<Record<string, typeof finish>>({});
  const [status, setStatus] = useState('');
  const cancel = () => { setDraft(saved[car] ?? DEFAULT); setFinish(savedFinishes[car] ?? CARD_FINISHES.find(item => item.id === 'ivory') ?? CARD_FINISHES[0]); setStatus(es ? 'Cambios cancelados.' : 'Changes cancelled.'); };
  return (
    <div className="space-y-4" onKeyDown={event => { if (event.key === 'Escape') cancel(); }}>
      <MemberCard key={car} tier={TIERS[0]} planName={es ? 'Vista previa cosmética' : 'Cosmetic preview'} visits={0} finish={finish} engraving={draft} />
      <p className="text-sm text-mist">{es ? 'Vista previa local, sin identidad guardada ni beneficios. Se borra al salir de esta página.' : 'Local preview only, with no saved identity or benefits. Cleared when you leave this page.'}</p>
      <label className="field-label">{es ? 'Vehículo de muestra' : 'Preview vehicle'}
        <select className="field mt-2" value={car} onChange={event => { const id = event.target.value; setCar(id); setDraft(saved[id] ?? DEFAULT); setFinish(savedFinishes[id] ?? CARD_FINISHES.find(item => item.id === 'ivory') ?? CARD_FINISHES[0]); setStatus(''); }}>
          {['car-1', 'car-2'].map((id, index) => <option key={id} value={id}>{es ? 'Vehículo de muestra' : 'Preview vehicle'} {index + 1}</option>)}
        </select>
      </label>
      <label className="field-label">{es ? 'Nombre o apodo de muestra' : 'Preview name or nickname'}
        <input className="field mt-2" maxLength={40} autoComplete="off" value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field-label">{es ? 'Motivo' : 'Motif'}<select className="field mt-2" value={draft.motif} onChange={event => setDraft({ ...draft, motif: event.target.value })}>{MOTIFS.map(([id, en, spanish]) => <option key={id} value={id}>{es ? spanish : en}</option>)}</select></label>
        <label className="field-label">{es ? 'Acabado de grabado' : 'Engraving finish'}<select className="field mt-2" value={draft.texture} onChange={event => setDraft({ ...draft, texture: event.target.value })}>{TEXTURES.map(([id, en, spanish]) => <option key={id} value={id}>{es ? spanish : en}</option>)}</select></label>
      </div>
      <div role="group" aria-label={es ? 'Color cosmético' : 'Cosmetic color'} className="flex flex-wrap gap-2">{CARD_FINISHES.map(item => <button key={item.id} type="button" className="chip" aria-pressed={finish.id === item.id} onClick={() => setFinish(item)}>{item.label}</button>)}</div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={() => { setSaved({ ...saved, [car]: { ...draft } }); setSavedFinishes({ ...savedFinishes, [car]: finish }); setStatus(es ? 'Guardado solo en esta vista previa.' : 'Saved only in this preview.'); }}>{es ? 'Guardar' : 'Save'}</button>
        <button type="button" className="btn-ghost" onClick={cancel}>{es ? 'Cancelar' : 'Cancel'}</button>
        <button type="button" className="btn-ghost" onClick={() => { setDraft(DEFAULT); setSaved({ ...saved, [car]: DEFAULT }); setSavedFinishes({ ...savedFinishes, [car]: CARD_FINISHES.find(item => item.id === 'ivory') ?? CARD_FINISHES[0] }); setFinish(CARD_FINISHES.find(item => item.id === 'ivory') ?? CARD_FINISHES[0]); setStatus(es ? 'Vista previa restablecida.' : 'Preview reset.'); }}>{es ? 'Restablecer' : 'Reset'}</button>
      </div>
      <p role="status" className="text-sm text-mist">{status}</p>
    </div>
  );
}
