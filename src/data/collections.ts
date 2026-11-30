export interface CollectionChoice {
  label: string;
  serviceIds: string[];
  planIds?: string[];
}

export interface Collection {
  id: string;
  name: string;
  intro: string;
  icon: 'car' | 'users' | 'paw' | 'trophy' | 'refresh';
  choices: CollectionChoice[];
  comingSoon?: string;
}

export const COLLECTIONS: Collection[] = [
  {
    id: 'everyday',
    name: 'Everyday Care',
    icon: 'car',
    intro: 'A little attention for the vehicle that gets you through every day. Choose care for the cabin, the exterior, or both.',
    choices: [
      { label: 'Inside & Out', serviceIds: ['precision', 'precision-plus'] },
      { label: 'Interior', serviceIds: ['cabin-refresh'] },
      { label: 'Exterior', serviceIds: ['first-impression'] },
    ],
  },
  {
    id: 'family',
    name: 'Family Care',
    icon: 'users',
    intro:
      'School runs, snack stops, muddy shoes and busy weekends. Your vehicle carries a lot of family life. Choose a package, then add the optional Family Care bundle for targeted stain extraction and odor care.',
    choices: [{ label: 'Family options', serviceIds: ['cabin-refresh', 'precision', 'precision-plus'] }],
  },
  {
    id: 'pet',
    name: 'Pet Care',
    icon: 'paw',
    intro:
      'There is always room for your favorite co-pilot. We give the hair caught in carpets, seat seams and familiar travel spots the extra attention it needs. Choose a package, then add the optional Pet Care bundle when you book.',
    choices: [{ label: 'Pet options', serviceIds: ['cabin-refresh', 'precision'] }],
  },
  {
    id: 'show',
    name: 'Show Car Care',
    icon: 'trophy',
    intro:
      'For the car you enjoy taking care of, and taking out. Choose the attention it needs today, from an exterior detail to our Signature Experience.',
    choices: [{ label: 'Show car options', serviceIds: ['first-impression', 'precision', 'precision-plus'] }],
    comingSoon: 'Double Take show car packages with engine bay and exhaust-tip finishing are coming soon, along with ceramic coating.',
  },
  {
    id: 'maintenance',
    name: 'Maintenance',
    icon: 'refresh',
    intro: 'Keep that freshly detailed feeling part of your routine, with regular care built around how you use your vehicle.',
    choices: [
      { label: 'A single visit', serviceIds: ['second-nature'] },
      { label: 'An ongoing plan', serviceIds: [], planIds: ['twice-monthly', 'three-weeks', 'monthly'] },
    ],
  },
];
