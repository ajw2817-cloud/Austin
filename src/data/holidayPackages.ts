import {
  Egg, Leaf, Moon, Snowflake, type LucideIcon,
} from 'lucide-react';
import type { HolidayId } from '@/data/holidays';

export interface PackageSkin {
  collection: string;
  name: string;
  icon: LucideIcon;
}

type Names = Record<string, string>;

interface Edition {
  collection: string;
  icon: LucideIcon;
  names: Names;
}

const EDITIONS: Record<HolidayId, Edition> = {
  halloween: {
    collection: 'The Nightfall Edition',
    icon: Moon,
    names: {
      'first-impression': 'Midnight Gloss',
      'gloss-guard': 'Obsidian Guard',
      'cabin-refresh': 'Hallowed Cabin',
      'cabin-renewal': 'Lantern Cabin Renewal',
      precision: 'Precision Nightfall',
      'precision-plus': 'Precision Nightfall Plus',
      'co-pilot-care': 'Black Cat Care',
      'co-pilot-cabin': 'Black Cat Cabin',
      'family-miles': 'Harvest Moon Family',
      'family-miles-cabin': 'Harvest Moon Cabin',
      'second-nature': 'Candlelight Upkeep',
    },
  },
  thanksgiving: {
    collection: 'The Harvest Edition',
    icon: Leaf,
    names: {
      'first-impression': 'Amber Gloss',
      'gloss-guard': 'Harvest Guard',
      'cabin-refresh': 'Hearthside Cabin',
      'cabin-renewal': 'Hearthside Renewal',
      precision: 'Precision Harvest',
      'precision-plus': 'Precision Harvest Plus',
      'co-pilot-care': 'Autumn Co-Pilot',
      'co-pilot-cabin': 'Autumn Co-Pilot Cabin',
      'family-miles': 'Gathering Miles',
      'family-miles-cabin': 'Gathering Cabin',
      'second-nature': 'Grateful Upkeep',
    },
  },
  christmas: {
    collection: 'The Winter Reserve',
    icon: Snowflake,
    names: {
      'first-impression': 'Frost Gloss',
      'gloss-guard': 'Evergreen Guard',
      'cabin-refresh': 'Fireside Cabin',
      'cabin-renewal': 'Fireside Renewal',
      precision: 'Precision Reserve',
      'precision-plus': 'Precision Reserve Plus',
      'co-pilot-care': 'Winter Co-Pilot',
      'co-pilot-cabin': 'Winter Co-Pilot Cabin',
      'family-miles': 'Home for the Holidays',
      'family-miles-cabin': 'Holiday Homecoming Cabin',
      'second-nature': 'The Gift of Upkeep',
    },
  },
  easter: {
    collection: 'The Spring Edition',
    icon: Egg,
    names: {
      'first-impression': 'Pollen-Free Gloss',
      'gloss-guard': 'Bloom Guard',
      'cabin-refresh': 'Fresh Air Cabin',
      'cabin-renewal': 'Fresh Air Renewal',
      precision: 'Precision Bloom',
      'precision-plus': 'Precision Bloom Plus',
      'co-pilot-care': 'Springtime Co-Pilot',
      'co-pilot-cabin': 'Springtime Co-Pilot Cabin',
      'family-miles': 'Sunday Drive Family',
      'family-miles-cabin': 'Sunday Drive Cabin',
      'second-nature': 'Fresh Start Upkeep',
    },
  },
};

export function packageSkin(holiday: HolidayId | undefined, serviceId: string): PackageSkin | null {
  if (!holiday) return null;
  const edition = EDITIONS[holiday];
  const name = edition.names[serviceId];
  if (!name) return null;
  return { collection: edition.collection, name, icon: edition.icon };
}
