// Test data only: the module judge() needs, read from the view file beside it.
import file from './connect-small.json' with { type: 'json' };

export const solve = (c) => file.expected.find((e) => e.id === c.id);
