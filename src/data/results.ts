export interface CuratedResultPair {
  id: string;
  caption: string;
  before: { src: string; alt: string };
  after: { src: string; alt: string };
  width: number;
  height: number;
  sameVehicleVisitVerified: true;
  matchedFramingVerified: true;
  publicationPermissionVerified: true;
  ownerApproved: true;
}

export const CURATED_RESULT_PAIRS: readonly CuratedResultPair[] = [];
