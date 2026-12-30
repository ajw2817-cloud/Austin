import { Translate } from '@/lib/language';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { OTHER, VEHICLE_MAKES, VEHICLE_YEARS } from '@/data/vehicles';
import { fetchModels } from '@/lib/lookup';
import { Field, type StepProps } from './Field';

type ModelState = { status: 'idle' | 'loading' | 'error' } | { status: 'ready'; models: string[] };

export default function VehiclePicker({ draft, update, errors }: StepProps) {
  const [customMake, setCustomMake] = useState(() => !!draft.vehicleMake && !VEHICLE_MAKES.includes(draft.vehicleMake));
  const [customModel, setCustomModel] = useState(false);
  const [models, setModels] = useState<ModelState>({ status: 'idle' });
  const year = draft.vehicleYear;
  const make = draft.vehicleMake;

  useEffect(() => {
    if (customMake || !make || year.length !== 4) {
      setModels({ status: 'idle' });
      return;
    }
    const ctrl = new AbortController();
    setModels({ status: 'loading' });
    fetchModels(make, year, ctrl.signal)
      .then((list) => setModels(list.length ? { status: 'ready', models: list } : { status: 'error' }))
      .catch((err) => {
        if (ctrl.signal.aborted) return;
        console.error('model lookup failed', err);
        setModels({ status: 'error' });
      });
    return () => ctrl.abort();
  }, [make, year, customMake]);

  const list = models.status === 'ready' ? models.models : [];
  const modelInList = !draft.vehicleModel || list.includes(draft.vehicleModel);
  const typeModel = customMake || customModel || models.status === 'error' || (models.status === 'ready' && !modelInList);

  return (
    <Translate>
    <div className="grid gap-5 sm:grid-cols-[140px_1fr_1fr]">
      <Field label="Year" htmlFor="vy" error={errors.vehicleYear}>
        <select id="vy" className="field" value={year} onChange={(e) => update({ vehicleYear: e.target.value, vehicleModel: '' })}>
          <option value="">Year</option>
          {VEHICLE_YEARS.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </Field>

      <Field label="Make" htmlFor="vmk" error={errors.vehicleMake}>
        {customMake ? (
          <div>
            <input id="vmk" maxLength={60} className="field" value={make} onChange={(e) => update({ vehicleMake: e.target.value })} placeholder="Type your make" autoFocus />
            <button type="button" className="mt-2 font-label text-[13px] text-champagne-200 underline-offset-4 hover:underline" onClick={() => { setCustomMake(false); update({ vehicleMake: '', vehicleModel: '' }); }}>
              Choose from list
            </button>
          </div>
        ) : (
          <select
            id="vmk"
            className="field"
            value={make}
            onChange={(e) => {
              setCustomModel(false);
              if (e.target.value === OTHER) {
                setCustomMake(true);
                update({ vehicleMake: '', vehicleModel: '' });
              } else update({ vehicleMake: e.target.value, vehicleModel: '' });
            }}
          >
            <option value="">Select make</option>
            {VEHICLE_MAKES.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
            <option value={OTHER}>Other make</option>
          </select>
        )}
      </Field>

      <Field label="Model" htmlFor="vmd" error={errors.vehicleModel} hint={models.status === 'error' && !customMake ? 'Type your model and we will confirm the details.' : undefined}>
        {typeModel ? (
          <div>
            <input id="vmd" maxLength={60} className="field" value={draft.vehicleModel} onChange={(e) => update({ vehicleModel: e.target.value })} placeholder="Type your model" />
            {!customMake && models.status === 'ready' && (
              <button type="button" className="mt-2 font-label text-[13px] text-champagne-200 underline-offset-4 hover:underline" onClick={() => { setCustomModel(false); update({ vehicleModel: '' }); }}>
                Choose from list
              </button>
            )}
          </div>
        ) : (
          <div className="relative">
            <select
              id="vmd"
              className="field"
              disabled={models.status !== 'ready'}
              value={draft.vehicleModel}
              onChange={(e) => {
                if (e.target.value === OTHER) {
                  setCustomModel(true);
                  update({ vehicleModel: '' });
                } else update({ vehicleModel: e.target.value });
              }}
            >
              <option value="">{models.status === 'loading' ? 'Loading models' : models.status === 'idle' ? 'Pick year and make first' : 'Select model'}</option>
              {list.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
              <option value={OTHER}>Not listed</option>
            </select>
            {models.status === 'loading' && <Loader2 aria-hidden className="absolute right-10 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-champagne-300" />}
          </div>
        )}
      </Field>
    </div>
    </Translate>
  );
}
