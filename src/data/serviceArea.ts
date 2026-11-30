export const SERVICE_TOWNS = [
  'Lakeland',
  'Winter Haven',
  'Auburndale',
  'Bartow',
  'Mulberry',
  'Polk City',
  'Lake Alfred',
  'Haines City',
  'Eagle Lake',
  'Davenport',
  'Lake Wales',
  'Plant City',
];

const ZIP_TOWNS: Record<string, string> = {
  '33801': 'Lakeland', '33803': 'Lakeland', '33805': 'Lakeland', '33809': 'Lakeland', '33810': 'Lakeland',
  '33811': 'Lakeland', '33812': 'Lakeland', '33813': 'Lakeland', '33815': 'Lakeland',
  '33823': 'Auburndale', '33830': 'Bartow', '33837': 'Davenport', '33896': 'Davenport', '33897': 'Davenport',
  '33838': 'Dundee', '33839': 'Eagle Lake', '33841': 'Fort Meade', '33843': 'Frostproof',
  '33844': 'Haines City', '33849': 'Kathleen', '33850': 'Lake Alfred', '33851': 'Lake Hamilton',
  '33853': 'Lake Wales', '33859': 'Lake Wales', '33898': 'Lake Wales', '33860': 'Mulberry', '33868': 'Polk City',
  '33880': 'Winter Haven', '33881': 'Winter Haven', '33884': 'Winter Haven',
  '33563': 'Plant City', '33565': 'Plant City', '33566': 'Plant City', '33567': 'Plant City',
};

export function townForZip(zip: string): string | undefined {
  return ZIP_TOWNS[zip];
}
