export interface PackageFinish {
  no: string;
  name: string;
  /** Space-separated RGB, used as rgb(var(--pkg) / alpha). */
  rgb: string;
  blackLabel?: boolean;
}

const FINISHES: Record<string, PackageFinish> = {
  'second-nature': { no: '01', name: 'Emerald', rgb: '158 196 176' },
  'first-impression': { no: '02', name: 'Pearl', rgb: '226 227 222' },
  'cabin-refresh': { no: '03', name: 'Cognac', rgb: '211 178 151' },
  precision: { no: '04', name: 'Champagne', rgb: '200 182 154' },
  'precision-plus': { no: '05', name: 'Black Label', rgb: '220 207 185', blackLabel: true },
};

const DEFAULT_FINISH: PackageFinish = { no: '', name: 'Champagne', rgb: '200 182 154' };

export const finishFor = (id: string): PackageFinish => FINISHES[id] ?? DEFAULT_FINISH;
