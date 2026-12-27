export interface PackageFinish {
  no: string;
  name: string;
  /** Space-separated RGB, used as rgb(var(--pkg) / alpha). */
  rgb: string;
  blackLabel?: boolean;
}

const FINISHES: Record<string, PackageFinish> = {
  'second-nature': { no: '01', name: 'Emerald', rgb: '127 211 166' },
  'first-impression': { no: '02', name: 'Pearl', rgb: '222 216 202' },
  'cabin-refresh': { no: '03', name: 'Cognac', rgb: '228 180 128' },
  precision: { no: '04', name: 'Champagne', rgb: '221 187 110' },
  'precision-plus': { no: '05', name: 'Black Label', rgb: '235 212 154', blackLabel: true },
};

const DEFAULT_FINISH: PackageFinish = { no: '', name: 'Champagne', rgb: '221 187 110' };

export const finishFor = (id: string): PackageFinish => FINISHES[id] ?? DEFAULT_FINISH;
