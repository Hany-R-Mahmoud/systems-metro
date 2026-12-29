// Which case to play, plan-a section 6 and contract amendments 2, 4 and 9.
import { bindView, expectedFor, plain } from '../play/answer.js';

// FNV-1a over the parts; returns an unsigned 32-bit seed.
export function hashSeed(...parts) {
  let h = 0x811c9dc5;
  for (const ch of JSON.stringify(parts)) h = Math.imul(h ^ ch.codePointAt(0), 0x01000193);
  return h >>> 0;
}

const DRAWS = 12;

// The entries in every list, lists inside lists included.
const count = (x) => (x && typeof x === 'object'
  ? Object.values(x).reduce((n, v) => n + count(v), Array.isArray(x) ? x.length : 0) : 0);

// What the player reads and has to answer: its size, and a text that is the same for the same case.
function measure(family, c) {
  const face = [bindView(family.meta, c), plain(expectedFor(family.meta, c, family.solve(c)))];
  return { c, size: count(face[0]) + count(face[1]), text: JSON.stringify(face) };
}

// Amendment 9: of up to 12 draws, the new case nearest in size to the first try. The tries before this
// one are dealt again from their seeds, so the same seed gives the same cases after a restore too.
function pickRetry(family, tag, attempt, first, level, seedOf, { generateFirst = false } = {}) {
  const start = generateFirst ? 0 : level;
  const tries = [measure(family, pickCase(family, tag, seedOf(start), start, first, level, null, { generateFirst }))];
  const gap = (x) => Math.abs(x.size - tries[0].size);
  for (let n = start + 1; n <= attempt; n += 1) {
    const drawn = [];
    for (let i = 0; i < DRAWS; i += 1) {
      const x = measure(family, pickCase(family, tag, (seedOf(n) + i * 1000003) >>> 0, n, first, level));
      drawn.push(x);
      if (!gap(x) && !tries.some((y) => y.text === x.text)) break;
    }
    const unseen = drawn.filter((x) => !tries.some((y) => y.text === x.text));
    const other = drawn.filter((x) => x.text !== tries.at(-1).text);
    const pool = [unseen, other, drawn].find((list) => list.length);
    tries.push(pool.reduce((best, x) => (gap(x) < gap(best) ? x : best)));
  }
  return tries.at(-1).c;
}

// `first` is the step's optional case id for attempt 0. `level` 1 asks for a harder case (amendment 4);
// a finished station then starts at attempt 1. `seedOf` gives the seed of any attempt of this sitting:
// with it, an attempt after the first is a retry that stays near the size of the first.
// `generateFirst` generates from attempt 0 when an optional practice step has no named first case.
export function pickCase(family, tag, seed, attempt, first, level = 0, seedOf = null, { generateFirst = false } = {}) {
  // A build step has no answer to count, and every case of it shows the same parts.
  const counted = family.meta?.view && family.meta.template !== 'build' && family.solve;
  const start = generateFirst ? 0 : level;
  if (seedOf && attempt > start && counted) return pickRetry(family, tag, attempt, first, level, seedOf, { generateFirst });
  if (attempt > 0 || generateFirst) {
    for (let i = 0; i < 200; i += 1) {
      const c = family.generate((seed + i) >>> 0, tag, level);
      if (c.tag === tag) return c;
    }
  } else {
    const chosen = family.cases.find((c) => c.id === first && c.tag === tag);
    if (chosen) return chosen;
  }
  const tagged = family.cases.filter((c) => c.tag === tag);
  if (!tagged.length) throw new Error(`No case with tag "${tag}"`);
  return tagged[(seed >>> 0) % tagged.length];
}
