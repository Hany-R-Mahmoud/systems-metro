const ASK = 'Sort each key by where its newest write is at the end.';
const RULE = { 'write-through': 'K4', 'write-behind': 'K405', 'write-around': 'K406' };
const LABEL = { flush: 'copy all to database', wipe: 'cache wiped' };

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Tracks only whether each copy is the newest one.
export function solve(c) {
  const cache = new Map(); // key -> the cached value is the newest
  const db = new Map(c.keys.map((k) => [k, true])); // key -> the stored value is the newest
  const waiting = new Set(); // write-behind: cached, not yet copied
  for (const { do: op, key } of c.events) {
    if (op === 'write') {
      db.set(key, c.strategy !== 'write-behind');
      if (c.strategy !== 'write-around') cache.set(key, true);
      if (c.strategy === 'write-behind') waiting.add(key);
    } else if (op === 'read') {
      if (!cache.has(key)) cache.set(key, db.get(key));
    } else if (op === 'flush') {
      for (const k of waiting) db.set(k, true);
      waiting.clear();
    } else {
      cache.clear();
      waiting.clear();
    }
  }
  const where = (k) => {
    if (db.get(k)) return cache.get(k) ? 'both' : 'db';
    return cache.get(k) ? 'cache' : 'lost';
  };
  return { answer: Object.fromEntries(c.keys.map((k) => [k, where(k)])), rule: RULE[c.strategy] };
}

// A list of events, or null when the draw does not make a playable case.
function draw(strategy, keys, length, int) {
  const events = [];
  const cached = new Set();
  let waiting = false;
  let wipes = 0;
  for (let tries = 0; events.length < length && tries < 60; tries++) {
    const roll = int(10);
    const key = keys[int(keys.length)];
    if (roll < 5) {
      // No rule says what write-around does to a copy already cached.
      if (strategy === 'write-around' && cached.has(key)) continue;
      if (strategy !== 'write-around') cached.add(key);
      waiting ||= strategy === 'write-behind';
      events.push({ do: 'write', key, label: `write ${key}` });
    } else if (roll < 7) {
      cached.add(key);
      events.push({ do: 'read', key, label: `read ${key}` });
    } else if (roll < 8) {
      if (!waiting) continue;
      waiting = false;
      events.push({ do: 'flush', label: LABEL.flush });
    } else {
      if (!cached.size || wipes === 2) continue;
      wipes++;
      waiting = false;
      cached.clear();
      events.push({ do: 'wipe', label: LABEL.wipe });
    }
  }
  const written = new Set(events.filter((e) => e.do === 'write').map((e) => e.key));
  return events.length === length && written.size === keys.length ? events : null;
}

export function generate(seed, tag = 'write-outcome', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  // Level 0 is the retry: the size of the first try (wo-behind-no-wipe, 3 keys and 5 events), or one event more.
  // Level 1: write-behind only, more keys and events, and at least one write is lost among three outcomes.
  const hard = level === 1;
  const strategy = hard ? 'write-behind' : Object.keys(RULE)[int(3)];
  const keys = [...'ABCDE'.slice(0, hard ? 4 + int(2) : 3)];
  for (;;) {
    const events = draw(strategy, keys, hard ? 10 + int(3) : 5 + int(2), int);
    if (!events) continue;
    const outcomes = Object.values(solve({ strategy, keys, events }).answer);
    if (new Set(outcomes).size < (hard ? 3 : 2)) continue;
    if (hard && !(outcomes.includes('lost') && events.some((e) => e.do === 'flush'))) continue;
    return { id: `write-outcome-seed-${seed}`, tag, rules: [RULE[strategy], 'K1', 'K2'], ask: ASK, strategy, keys, events };
  }
}
