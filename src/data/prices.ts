export type SizeTier = 'sedan' | 'suv' | 'xl';

export const SIZE_TIERS: { id: SizeTier; label: string }[] = [
  { id: 'sedan', label: 'Sedan / Coupe' },
  { id: 'suv', label: 'SUV / Truck' },
  { id: 'xl', label: '3-Row SUV / XL' },
];

export const PACKAGE_IDS = ['second-nature', 'first-impression', 'cabin-refresh', 'precision', 'precision-plus'] as const;

const tiered = (id: string, sedan: number, suv: number, xl: number) => ({
  [`pkg.${id}.sedan`]: sedan,
  [`pkg.${id}.suv`]: suv,
  [`pkg.${id}.xl`]: xl,
});

/** Built-in starting prices. Owners can override any key from the owner dashboard. */
export const DEFAULT_PRICES: Record<string, number> = {
  ...tiered('second-nature', 129, 149, 169),
  ...tiered('first-impression', 119, 139, 159),
  ...tiered('cabin-refresh', 159, 189, 219),
  ...tiered('precision', 249, 289, 329),
  ...tiered('precision-plus', 349, 399, 449),
  'addon.pet-hair': 40,
  'addon.stain': 35,
  'addon.upholstery': 80,
  'addon.engine-bay': 60,
  'member.sedan': 119,
  'member.suv': 139,
  'member.xl': 159,
  'rideshare.min': 89,
  'rideshare.max': 109,
  'fleet.min': 79,
  'fleet.max': 99,
  'executive.from': 149,
};

export interface PriceField {
  key: string;
  label: string;
}

export interface PriceGroup {
  title: string;
  note?: string;
  fields: PriceField[];
}

export const PRICE_GROUPS: PriceGroup[] = [
  {
    title: 'Enhancements (starting prices)',
    fields: [
      { key: 'addon.pet-hair', label: 'Pet Hair Removal' },
      { key: 'addon.stain', label: 'Targeted Stain Extraction' },
      { key: 'addon.upholstery', label: 'Extensive Upholstery Extraction' },
      { key: 'addon.engine-bay', label: 'Engine Bay Cleaning (not yet bookable)' },
    ],
  },
  {
    title: 'Routine Care member maintenance rate',
    note: 'Per visit, for qualifying customers on a regular schedule.',
    fields: SIZE_TIERS.map((t) => ({ key: `member.${t.id}`, label: t.label })),
  },
  {
    title: 'Business & Fleet Care (provisional)',
    fields: [
      { key: 'rideshare.min', label: 'Rideshare, low end' },
      { key: 'rideshare.max', label: 'Rideshare, high end' },
      { key: 'fleet.min', label: 'Fleet, low end' },
      { key: 'fleet.max', label: 'Fleet, high end' },
      { key: 'executive.from', label: 'Executive, starting at' },
    ],
  },
];
