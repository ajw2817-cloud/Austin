import type { LucideIcon } from 'lucide-react';
import { Car, Droplets, RefreshCw, Sofa } from 'lucide-react';
import { SERVICES, type Category, type Service } from './catalog';

export interface CategoryInfo {
  id: Category;
  slug: string;
  label: string;
  tagline: string;
  intro: string;
  pickIf: string;
  icon: LucideIcon;
}

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'inside-out',
    slug: 'inside-out',
    label: 'Inside & Out',
    tagline: 'The complete detail',
    intro: 'Cabin and exterior cared for together in one visit. Precision Full Detail is our most popular; Precision Plus is our signature experience.',
    pickIf: 'The whole vehicle needs attention',
    icon: Car,
  },
  {
    id: 'interior',
    slug: 'interior',
    label: 'Interior',
    tagline: 'Cabin only',
    intro: 'Seats, carpets, vents, glass and every surface you touch. The exterior is left as it is.',
    pickIf: 'Only the inside needs work',
    icon: Sofa,
  },
  {
    id: 'exterior',
    slug: 'exterior',
    label: 'Exterior',
    tagline: 'Paint, wheels & glass',
    intro: 'A careful hand wash, wheels, tires and glass, finished with spray protection suited to your paint.',
    pickIf: 'Only the outside needs work',
    icon: Droplets,
  },
  {
    id: 'maintenance',
    slug: 'maintenance',
    label: 'Maintenance',
    tagline: 'Keep it this way',
    intro: 'Routine upkeep for vehicles already in good condition, as a single visit or on a Routine Care schedule.',
    pickIf: 'It is already in good condition',
    icon: RefreshCw,
  },
];

export const getCategory = (id: Category) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
export const servicesIn = (id: Category) => SERVICES.filter((s) => s.category === id);
export const categoryHref = (id: Category) => `/services/${getCategory(id).slug}`;
export const serviceHref = (s: Service, sizeId?: string) => `${categoryHref(s.category)}${sizeId ? `?size=${sizeId}` : ''}#${s.id}`;

const has = (s: Service, addon: string) => s.includedAddons.includes(addon);
const PROTECTION = ['precision', 'precision-plus'];
const UPGRADED = ['precision-plus'];

export const FEATURES: { label: string; test: (s: Service) => boolean }[] = [
  { label: 'Interior detail', test: (s) => s.hasInterior && s.category !== 'maintenance' },
  { label: 'Exterior hand wash', test: (s) => s.hasExterior },
  { label: 'Routine upkeep', test: (s) => s.category === 'maintenance' },
  { label: 'Hand-applied paint protection', test: (s) => PROTECTION.includes(s.id) },
  { label: 'Upholstery extraction', test: (s) => has(s, 'upholstery') },
  { label: 'Targeted stain care', test: (s) => has(s, 'stain') },
  { label: 'Upgraded finishing', test: (s) => UPGRADED.includes(s.id) },
];

export const featuresOf = (s: Service) => FEATURES.filter((f) => f.test(s)).map((f) => f.label);
