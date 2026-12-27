import type { SizeTier } from '@/data/prices';

export type Category = 'inside-out' | 'interior' | 'exterior' | 'maintenance';

export interface ScopeGroup {
  area: string;
  items: string[];
}

export interface Service {
  id: string;
  name: string;
  subtitle: string;
  category: Category;
  bestFor: string;
  message: string;
  highlights: string[];
  scope: ScopeGroup[];
  includes: string[];
  notIncluded: string[];
  value: string[];
  results: string;
  difference: string;
  includedAddons: string[];
  hasInterior: boolean;
  hasExterior: boolean;
  recommended?: boolean;
  badge?: string;
  confirmFirst?: string;
}

export interface Addon {
  id: string;
  name: string;
  /** 'starting' = priced from the price list; 'quote' = custom quote after assessment. */
  pricing: 'starting' | 'quote';
  area: 'interior' | 'exterior';
  description: string;
  includes: string[];
  pendingApproval?: boolean;
}

export interface Bundle {
  id: string;
  name: string;
  description: string;
  addonIds: string[];
}

export interface VehicleSize {
  id: 'sedan' | 'suv2' | 'truck' | 'suv3';
  label: string;
  example: string;
  tier: SizeTier;
}

export const PHONE_DISPLAY = '(863) 274-0297';
export const PHONE_TEL = 'tel:+18632740297';
export const PHONE_SMS = 'sms:+18632740297';
export const TAX_RATE = 0.07;
export const DEPOSIT_THRESHOLD = 350;
export const DEPOSIT_RATE = 0.1;

export const EVERY_VISIT = [
  'Both owners detail every vehicle, then check each other\'s work',
  'We bring our own water, power and professional products',
  'pH-balanced, paint-safe and interior-safe products only',
  'Clean, separated microfiber for paint, glass, wheels and cabin',
  'A two-person final inspection and a walk-around with you before payment',
];

const FABRIC_NOTE =
  'Extraction is subject to owner confirmation of equipment readiness and fabric suitability before an appointment is approved. Stain removal is not guaranteed.';

const WHEELS: ScopeGroup = {
  area: 'Wheels & tires',
  items: [
    'Wheel faces and barrels cleaned with dedicated brushes',
    'Tires scrubbed to lift old dressing and browning',
    'Wheel wells rinsed and cleaned',
  ],
};

const WASH: ScopeGroup = {
  area: 'Hand wash',
  items: [
    'Foam pre-wash to loosen grit before anything touches the paint',
    'Two-bucket hand wash with grit guards and clean mitts',
    'Door, hood and trunk jambs wiped down',
    'Plush microfiber drying to help prevent water spots',
  ],
};

const EXTERIOR_FINISH: ScopeGroup = {
  area: 'Finish & protection',
  items: [
    'Streak-free exterior glass and mirrors',
    'Spray protection suited to your paint for gloss and water beading',
    'Satin, non-sling tire dressing',
    'Exterior plastic and rubber trim wiped clean',
  ],
};

const SIGNATURE_PROTECTION: ScopeGroup = {
  area: 'Finish & protection',
  items: [
    'Streak-free exterior glass and mirrors',
    'Hand-applied paint protection chosen for your vehicle\u2019s finish',
    'Wheel faces protected so brake dust rinses off more easily',
    'Exterior plastic and rubber trim cleaned and dressed',
    'Satin, non-sling tire dressing',
  ],
};

const CABIN: ScopeGroup = {
  area: 'Cabin',
  items: [
    'Floor mats removed, cleaned and dried',
    'Compressed-air blowout of vents, seams and tight gaps',
    'Thorough vacuum: seats, carpets, under seats and cargo area',
    'Crevices, seat tracks and door pockets detailed',
    'Dashboard, console, door panels and cupholders cleaned',
    'Steering wheel, shifter, handles and screens cleaned with safe products',
    'Leather and vinyl cleaned and conditioned',
    'Light spot treatment of minor marks on suitable surfaces',
    'Streak-free interior glass and mirrors',
  ],
};

const EXTRACTION: ScopeGroup = {
  area: 'Upholstery care',
  items: [
    'Hot-water extraction of suitable fabric seats',
    'Carpets and floor mats extracted to lift embedded soil',
    'Targeted stain care on visible marks, with honest notes on anything permanent',
  ],
};

const UPGRADED_FINISH: ScopeGroup = {
  area: 'Upgraded finishing',
  items: [
    'Hand-applied gloss enhancer for deeper color and clarity',
    'Premium long-wear tire finish',
    'Non-greasy UV protectant on interior plastics and trim',
  ],
};

const MAINTAIN: ScopeGroup = {
  area: 'Routine upkeep',
  items: [
    'Foam pre-wash and two-bucket hand wash',
    'Wheels, tires and tire dressing',
    'Spray protection refreshed on the paint',
    'Vacuum of seats, carpets and mats',
    'Wipe-down of dashboard, console, doors and touchpoints',
    'Interior and exterior glass',
  ],
};

const DEFS: Omit<Service, 'includes'>[] = [
  {
    id: 'second-nature',
    name: 'TWOFOLD Maintenance Detail',
    subtitle: 'Routine inside-and-out upkeep',
    category: 'maintenance',
    bestFor: 'A vehicle already in good condition that needs routine care inside and out to stay that way.',
    message:
      'Regular care is the most gentle way to keep a vehicle looking its best. We return to the essentials inside and out and refresh the protection, so small things never become big ones.',
    highlights: ['Keeps a cared-for vehicle that way', 'Inside and out essentials', 'Designed for a regular schedule'],
    scope: [MAINTAIN],
    notIncluded: ['Heavy soil, embedded pet hair or stains', 'Upholstery extraction', 'Paint decontamination'],
    value: [
      'Priced for vehicles kept on a routine schedule',
      'Both owners work the vehicle together, then inspect each other\u2019s work',
      'Routine Care customers qualify for the member maintenance rate',
    ],
    results: 'Most vehicles stay in maintenance condition with a visit every 2 to 4 weeks.',
    difference: 'If your vehicle has not been detailed recently, we may suggest a Precision Full Detail first.',
    includedAddons: [],
    hasInterior: true,
    hasExterior: true,
    confirmFirst: 'We confirm from your notes or photos that your vehicle is a good fit for maintenance before your visit.',
  },
  {
    id: 'first-impression',
    name: 'TWOFOLD Exterior Detail',
    subtitle: 'Paint, wheels, tires & glass',
    category: 'exterior',
    bestFor: 'Road film, dusty glass and wheels that need careful attention while the cabin is already in good shape.',
    message:
      'A true hand wash done the safe way, wheels and wells cleaned properly, every pane of glass made clear and a layer of spray protection to help the finish hold up to Florida sun and rain.',
    highlights: ['Thoroughly cleaned wheels and tires', 'Clear exterior glass', 'Spray protection for gloss and beading'],
    scope: [WHEELS, WASH, EXTERIOR_FINISH],
    notIncluded: ['Interior detailing', 'Paint decontamination (custom quote)', 'Paint correction, polishing or ceramic coating'],
    value: [
      'Safe-wash method that avoids the swirls automatic washes leave',
      'Wheels and wells cleaned by hand, not just sprayed',
      'Finished and inspected by both owners',
    ],
    results: 'Spray protection is a light, short-term layer. Regular washes keep it working.',
    difference: 'Choose Precision Full Detail to have the cabin cared for in the same visit.',
    includedAddons: [],
    hasInterior: false,
    hasExterior: true,
  },
  {
    id: 'cabin-refresh',
    name: 'TWOFOLD Interior Precision',
    subtitle: 'Thorough interior detail',
    category: 'interior',
    bestFor: 'Dust, crumbs, everyday buildup and interior glass that need careful attention, top to bottom.',
    message:
      'We work through every surface you touch, the crevices a quick vacuum misses and the glass you look through, with light spot treatment of minor marks along the way.',
    highlights: ['Crevices and seat tracks detailed', 'Clean touchpoints and cupholders', 'Light spot treatment included'],
    scope: [CABIN],
    notIncluded: ['Upholstery extraction (enhancement)', 'Targeted stain extraction (enhancement)', 'Pet hair removal (enhancement)', 'Exterior detailing'],
    value: [
      'Every touchpoint cleaned, not just the visible surfaces',
      'Leather care included at no extra charge',
      'Finished and inspected by both owners',
    ],
    results: 'Most daily drivers benefit from interior care every 1 to 2 months.',
    difference: 'Choose Precision Plus when seats and carpets also need extraction and stain care.',
    includedAddons: [],
    hasInterior: true,
    hasExterior: false,
  },
  {
    id: 'precision',
    name: 'TWOFOLD Precision Full Detail',
    subtitle: 'Signature inside-and-out detail',
    category: 'inside-out',
    bestFor: 'Everyday buildup inside and out, when the whole vehicle deserves coordinated care in one visit.',
    message:
      'Our signature visit. The full cabin and the full exterior in one appointment, with more time on the details and hand-applied protection suited to your paint. It is the detail we recommend first.',
    highlights: ['A complete cabin and exterior detail', 'More time on overlooked edges', 'Hand-applied paint protection'],
    scope: [CABIN, WHEELS, WASH, SIGNATURE_PROTECTION],
    notIncluded: ['Upholstery extraction (in Precision Plus)', 'Engine bay cleaning', 'Paint correction or ceramic coating'],
    value: [
      'Everything in Exterior Detail and Interior Precision, coordinated in one visit',
      'Upgraded, hand-applied paint protection and protected wheel faces',
      'A recommended starting point before a Routine Care schedule',
    ],
    results: 'An ideal reset. Keep it there with a Maintenance Detail every 2 to 4 weeks.',
    difference: 'Choose Precision Plus when seats and carpets also need extraction and stain care.',
    includedAddons: [],
    hasInterior: true,
    hasExterior: true,
    recommended: true,
    badge: 'Most Popular',
  },
  {
    id: 'precision-plus',
    name: 'TWOFOLD Precision Plus',
    subtitle: 'Enhanced inside-and-out detail',
    category: 'inside-out',
    bestFor: 'A vehicle that has carried more of everyday life, where the fabric needs extraction and the finish deserves extra care.',
    message:
      'Everything in Precision Full Detail, with upgraded finishing inside and out. Upholstery extraction and targeted stain care are subject to owner confirmation of equipment readiness and fabric suitability.',
    highlights: ['Upholstery and carpet extraction', 'Targeted stain care', 'Upgraded finishing inside and out'],
    scope: [CABIN, EXTRACTION, WHEELS, WASH, SIGNATURE_PROTECTION, UPGRADED_FINISH],
    notIncluded: ['Guaranteed removal of permanent stains or odors', 'Engine bay cleaning', 'Paint correction or ceramic coating'],
    value: [
      'Includes upholstery extraction and stain care that are enhancements on other packages',
      'Gloss enhancer, premium tire finish and interior UV protection',
      'The most time and attention we offer on a single visit',
    ],
    results: 'Fabric is usually dry within several hours, depending on weather. Leave windows cracked if you can.',
    difference: 'Upholstery extraction and targeted stain care are already included, so they are never charged twice.',
    includedAddons: ['upholstery', 'stain'],
    hasInterior: true,
    hasExterior: true,
    confirmFirst: FABRIC_NOTE,
    badge: 'Signature Experience',
  },
];

export const SERVICES: Service[] = DEFS.map((d) => ({ ...d, includes: d.scope.flatMap((g) => g.items) }));

export const ADDONS: Addon[] = [
  {
    id: 'pet-hair',
    name: 'Pet Hair Removal',
    pricing: 'starting',
    area: 'interior',
    description: 'Focused removal of embedded hair from seats, carpets and the cargo area.',
    includes: ['Rubber pet-hair tools worked through seat and carpet fibers', 'Seams, crevices and cargo area', 'Heavily matted hair is assessed and quoted first'],
  },
  {
    id: 'stain',
    name: 'Targeted Stain Extraction',
    pricing: 'starting',
    area: 'interior',
    description: 'Spot extraction of specific marks on suitable fabric.',
    includes: ['Pre-treatment matched to the stain', 'Spot extraction on suitable fabric', 'Honest notes on anything that may be permanent'],
  },
  {
    id: 'upholstery',
    name: 'Extensive Upholstery Extraction',
    pricing: 'starting',
    area: 'interior',
    description: 'Hot-water extraction of fabric seats, carpets and mats to lift embedded soil.',
    includes: ['Fabric seats extracted', 'Carpets and floor mats extracted', 'Drying time varies with fabric and weather'],
  },
  {
    id: 'odor',
    name: 'Odor Treatment',
    pricing: 'quote',
    area: 'interior',
    description: 'Cleaning aimed at the source, then a treatment suited to what we find.',
    includes: ['Source check after cleaning', 'Treatment matched to the cause', 'Persistent odors may need more than one approach'],
  },
  {
    id: 'severe',
    name: 'Severe Contamination',
    pricing: 'quote',
    area: 'interior',
    description: 'Excessive sand, heavy soil, spills or debris that need extra time and care.',
    includes: ['Assessment of the affected areas', 'Itemized quote for your approval', 'Nothing begins until you approve'],
  },
  {
    id: 'paint-decon',
    name: 'Paint Decontamination',
    pricing: 'quote',
    area: 'exterior',
    description: 'Removal of bonded contamination a wash leaves behind, on suitable paint.',
    includes: ['Iron decontamination for embedded brake dust', 'Clay treatment where the paint is suitable', 'Quoted after we see the paint'],
  },
  {
    id: 'engine-bay',
    name: 'Engine Bay Cleaning',
    pricing: 'starting',
    area: 'exterior',
    description: 'Careful presentation of the visible engine bay.',
    includes: ['Available once both owners complete training', 'Not yet bookable'],
    pendingApproval: true,
  },
];

export const BUNDLES: Bundle[] = [
  {
    id: 'family-care',
    name: 'Family Care',
    description: 'For busy family vehicles: targeted stain extraction plus an odor assessment, with extra attention around child-seat areas and cupholders.',
    addonIds: ['stain', 'odor'],
  },
  {
    id: 'pet-care',
    name: 'Pet Care',
    description: 'For your four-legged co-pilot: pet hair removal plus an odor assessment of the areas they ride in.',
    addonIds: ['pet-hair', 'odor'],
  },
];

export const VEHICLE_SIZES: VehicleSize[] = [
  { id: 'sedan', label: 'Sedan or coupe', example: 'Camry, Civic, Model 3', tier: 'sedan' },
  { id: 'suv2', label: '2-row SUV', example: 'RAV4, CR-V, Model Y', tier: 'suv' },
  { id: 'truck', label: 'Truck', example: 'F-150, Tacoma, Silverado', tier: 'suv' },
  { id: 'suv3', label: '3-row SUV, van or XL', example: 'Tahoe, Highlander, Odyssey', tier: 'xl' },
];

export const COMING_SOON = [
  { name: 'Paint Correction', note: 'Machine polishing to reduce swirls and restore gloss, once both owners complete training.' },
  { name: 'Ceramic Coating', note: 'Professional coatings, applied after proper paint preparation, pending training and approval.' },
  { name: 'Engine Bay Cleaning', note: 'Careful, safe presentation of the visible engine bay, pending owner training.' },
  { name: 'Headlight Restoration', note: 'Clearer, brighter lenses for better night visibility.' },
];

const LEGACY_NAMES: Record<string, string> = {
  'gloss-guard': 'TWOFOLD Gloss & Guard',
  'cabin-renewal': 'TWOFOLD Cabin Renewal',
  'co-pilot-care': 'TWOFOLD Co-Pilot Care',
  'co-pilot-cabin': 'TWOFOLD Co-Pilot Cabin',
  'family-miles': 'TWOFOLD Family Miles',
  'family-miles-cabin': 'TWOFOLD Family Miles: Cabin',
};

/** Display name for any package id, including retired packages on older requests. */
export function packageName(id: string): string {
  return getService(id)?.name ?? LEGACY_NAMES[id] ?? id;
}

export function selectableAddons(service: Service | undefined): Addon[] {
  return ADDONS.filter((a) => !a.pendingApproval && (!service || (a.area === 'interior' ? service.hasInterior : service.hasExterior)));
}

export function getService(id: string | null | undefined): Service | undefined {
  return SERVICES.find((s) => s.id === id);
}

export function getAddon(id: string): Addon | undefined {
  return ADDONS.find((a) => a.id === id);
}

export function getSize(id: string): VehicleSize {
  return VEHICLE_SIZES.find((s) => s.id === id) ?? VEHICLE_SIZES[0];
}
