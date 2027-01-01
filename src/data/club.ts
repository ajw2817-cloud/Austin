export interface Plan {
  id: string;
  name: string;
  short: string;
  cadence: string;
  description: string;
  weeks: number;
}

/** Routine Care: a per-visit maintenance schedule. No subscription and no automatic billing. */
export const PLANS: Plan[] = [
  {
    id: 'twice-monthly',
    name: 'Routine Care, every 2 weeks',
    short: 'Every 2 weeks',
    cadence: 'A Maintenance Detail every 2 weeks',
    description: 'For daily drivers that see heavy use, Florida pollen season or long commutes.',
    weeks: 2,
  },
  {
    id: 'three-weeks',
    name: 'Routine Care, every 3 weeks',
    short: 'Every 3 weeks',
    cadence: 'A Maintenance Detail every 3 weeks',
    description: 'A balanced rhythm for most households and commuters.',
    weeks: 3,
  },
  {
    id: 'monthly',
    name: 'Routine Care, every 4 weeks',
    short: 'Every 4 weeks',
    cadence: 'A Maintenance Detail every 4 weeks',
    description: 'For lightly driven or garaged vehicles that stay clean longer.',
    weeks: 4,
  },
];

export const ROUTINE_RULES = [
  'Begins after a completed Precision Full Detail or Precision Plus, or owner approval of a vehicle already in good condition.',
  'The member rate applies to Maintenance Detail visits kept on your schedule, within 5 weeks of the previous visit. After a longer gap, the standard rate applies until the schedule resumes.',
  'You pay per completed visit. There is no subscription, no automatic billing and no enrollment without your agreement.',
  'Visit times are requested and confirmed one at a time. A specific day or time cannot be guaranteed.',
  'The member rate does not combine with other offers, custom quotes or business and fleet pricing.',
];

export interface Tier {
  id: 'emerald' | 'champagne' | 'black-label';
  name: string;
  visits: number;
  requirement: string;
  summary: string;
  benefits: string[];
  /** Space-separated RGB, used as rgb(var(--pkg) / alpha). */
  accent: string;
}

export const TIERS: Tier[] = [
  {
    id: 'emerald',
    name: 'Emerald',
    visits: 1,
    requirement: 'With your first qualifying visit',
    summary: 'The beginning of your TWOFOLD membership.',
    benefits: [
      'A personalized vehicle profile in your Private Garage',
      'Maintenance reminders on your schedule',
      'Eligible member pricing on Routine Care maintenance visits',
      'A personal welcome note from both owners',
    ],
    accent: '95 185 140',
  },
  {
    id: 'champagne',
    name: 'Champagne',
    visits: 5,
    requirement: 'After 5 completed qualifying visits',
    summary: 'For customers who have made TWOFOLD part of their routine.',
    benefits: [
      'Everything in Emerald',
      'Preferred scheduling requests, offered whenever our calendar allows',
      'A $20 milestone credit at your 5th and 10th visits',
      '10% off one eligible enhancement per visit, up to $15',
    ],
    accent: '221 187 110',
  },
  {
    id: 'black-label',
    name: 'Black Label',
    visits: 12,
    requirement: 'After 12 completed qualifying visits',
    summary: 'Our highest recognition, for our most loyal customers.',
    benefits: [
      'Everything in Champagne',
      '15% off eligible enhancements per visit, up to $25',
      'A $25 anniversary credit each membership year',
      'Personalized maintenance planning with both owners',
    ],
    accent: '235 212 154',
  },
];

export const REWARD_RULES = [
  'A qualifying visit is a completed, paid package visit. Enhancements on their own, custom quotes and business or fleet visits do not count.',
  'Credits apply to one future visit, expire 90 days after they are issued and have no cash value.',
  'One member saving per visit. Savings never stack with other offers and never apply to custom quotes, Coming Soon services or business and fleet pricing.',
  'Tiers are kept with at least 4 qualifying visits in each 12-month period; otherwise membership moves down one tier.',
  'Club benefits are provisional and begin only after owner approval. Nothing here is a subscription.',
];

export function earnedTier(visits: number): Tier | null {
  return [...TIERS].reverse().find(tier => visits >= tier.visits) ?? null;
}

export interface QualifyingVisit {
  id: string;
  status: string;
  paid: boolean;
  verified: boolean;
  ownerApproved: boolean;
  packageEligible: boolean;
}

export function qualifyingVisitCount(visits: readonly QualifyingVisit[]): number {
  return new Set(visits.filter(visit => visit.status === 'completed' && visit.paid && visit.verified && visit.ownerApproved && visit.packageEligible).map(visit => visit.id)).size;
}

export interface CardFinish {
  id: string;
  label: string;
  bg: string;
  ink: string;
  edge: string;
}

export const CARD_FINISHES: CardFinish[] = [
  { id: 'forest', label: 'Emerald', bg: 'linear-gradient(135deg,#145C42 0%,#0B4431 35%,#001E11 75%,#0A0A0B 100%)', ink: '#F4EEE1', edge: 'rgba(221,187,110,0.35)' },
  { id: 'ivory', label: 'Champagne', bg: 'linear-gradient(135deg,#F5E9C8 0%,#DDBB6E 45%,#8C6B26 100%)', ink: '#0A0A0B', edge: 'rgba(255,255,255,0.55)' },
  { id: 'onyx', label: 'Black Label', bg: 'linear-gradient(135deg,#1a1f1d 0%,#121214 50%,#000 100%)', ink: '#EBD49A', edge: 'rgba(235,212,154,0.3)' },
];

export const MEMBER_FEATURES = [
  { title: 'Your Private Garage', text: 'A personal space with your vehicles, next appointment and one-tap Book Again.' },
  { title: 'Care Journal', text: 'Before and after photos and notes from both of us after every visit.' },
  { title: 'Saved preferences', text: 'Extra attention on the driver seat, unscented products, your gate code. Remembered every time.' },
  { title: 'Member inbox', text: 'Message us directly from your Garage, and hear back from one of the two owners personally.' },
  { title: 'Digital membership card', text: 'Three signature finishes: Emerald, Champagne and Black Label. Your membership tier is earned through qualifying visits.' },
  { title: 'Florida care calendar', text: 'Reminders for lovebug season, summer sun on your interior and hurricane-season prep.' },
  { title: 'Daily Drive tips', text: 'Short, practical care tips from us, written for members only.' },
  { title: 'First access to new services', text: 'Members hear first when paint correction and ceramic coating are ready, once both owners complete training.' },
];
