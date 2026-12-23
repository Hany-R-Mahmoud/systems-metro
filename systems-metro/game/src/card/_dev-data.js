// SAMPLE DATA for _dev.html only: made up, about a post office. Never game content.
export const line = {
  id: 'L04',
  name: 'Parcel Line (sample)',
  hex: '#FACC15',
  stations: Array.from({ length: 12 }, (_, i) => ({ id: `S${i + 1}` })),
};

export const station = { id: 'sample', title: 'The sorting shelf by the front counter (sample)' };

const long = n => `Sample ${n}: a parcel that arrives before noon waits on the shelf, and the clerk who weighed it writes the street on the side so the next round can find it soon.`.slice(0, 160);

export const points = {
  long: [1, 2, 3, 4, 5, 6].map(long),
  short: ['Sample: letters go in the tray.', 'Sample: parcels go on the shelf.', 'Sample: the van leaves at noon.'],
};

export const sources = [
  { id: 'a', publisher: 'Sample Post Office handbook', url: 'https://example.com/handbook' },
  { id: 'b', publisher: 'Sample Counter notes, not a secure link', url: 'http://example.com/notes' },
];

export const rules = [
  { id: 'S1', sourceId: 'a', section: 'Front shelf', statement: 'Sample: the shelf holds what arrived most recently, and the oldest parcel goes to the back room first.' },
  { id: 'S2', sourceId: 'b', section: 'Van rounds', statement: 'Sample: a parcel with no street written on it stays behind until someone writes one.' },
];
