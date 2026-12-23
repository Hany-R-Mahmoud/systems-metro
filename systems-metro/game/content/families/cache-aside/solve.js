const READ = ['read-cache', 'read-store', 'add-to-cache', 'return'];
const ASK = 'Put the steps of each operation in order. Is the item in the cache at the end?';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const through = c.strategy === 'write-through';
  let cached = c.cachedAtStart;
  const ops = c.ops.map((op) => {
    if (op === 'update') {
      cached = through;
      return through
        ? { op, steps: ['write-store', 'write-cache'], orderMatters: false, rule: 'K4' }
        : { op, steps: ['write-store', 'invalidate-cache'], orderMatters: true, rule: 'K3' };
    }
    const hit = cached;
    cached = true;
    return hit
      ? { op, result: 'hit', steps: ['read-cache', 'return'], rule: 'K1' }
      : { op, result: 'miss', steps: [...READ], rule: 'K2' };
  });
  return { ops, cachedAtEnd: cached };
}

export function generate(seed, tag = 'cache-aside', level = 0) {
  const random = mulberry32(seed >>> 0);
  const strategy = random() < 0.5 ? 'cache-aside' : 'write-through';
  const cachedAtStart = random() < 0.5;
  const length = level === 1 ? 4 + Math.floor(random() * 2) : 1 + Math.floor(random() * 5);
  let ops;
  do {
    ops = Array.from({ length }, () => (random() < 0.6 ? 'read' : 'update'));
    // No gold rule covers a write-through read that misses, so an uncached item is updated first.
    if (strategy === 'write-through' && !cachedAtStart) ops[0] = 'update';
    // Level 1 always reads after an update, where the two strategies part.
  } while (level === 1 && !(ops.includes('update') && ops.lastIndexOf('read') > ops.indexOf('update')));
  const c = { id: `cache-aside-seed-${seed}`, tag, rules: [], ask: ASK, strategy, cachedAtStart, ops };
  c.rules = [...new Set(solve(c).ops.map((o) => o.rule))].sort();
  return c;
}
