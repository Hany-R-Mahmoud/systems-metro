// Progress on this device. The only file that touches localStorage; every call is wrapped.
export const KEY = 'systems-metro:v1';
export const MAX_BEST = 9;
export const blankSave = () => ({ v: 1, done: [], best: {}, seen: [] });

export const isRecord = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
export const isStepId = (s) => typeof s === 'string' && /^L\d{2}-S\d{2}#\d{1,2}$/.test(s);
export const isStationId = (s) => typeof s === 'string' && /^L\d{2}-S\d{2}$/.test(s);
export const isFamily = (s) => /^[a-z][a-z0-9-]*$/.test(s);

const union = (a, b) => [...new Set([...a, ...b])].sort();
const list = (x, ok) => (Array.isArray(x) ? union(x.filter(ok), []) : []);

// Keeps what has the right type, drops the rest, so one bad field never costs the whole save.
export function normalize(j) {
  if (!isRecord(j) || j.v !== 1) return blankSave();
  const best = isRecord(j.best)
    ? Object.fromEntries(Object.entries(j.best)
      .filter(([f, n]) => isFamily(f) && Number.isInteger(n) && n >= 1)
      .map(([f, n]) => [f, Math.min(n, MAX_BEST)]))
    : {};
  return { v: 1, done: list(j.done, isStepId), best, seen: list(j.seen, isStationId) };
}

// Union of done and seen, highest best per family.
export function mergeSaves(a, b) {
  const x = normalize(a);
  const y = normalize(b);
  const best = { ...x.best };
  for (const [f, n] of Object.entries(y.best)) best[f] = Object.hasOwn(best, f) ? Math.max(best[f], n) : n;
  return { v: 1, done: union(x.done, y.done), best, seen: union(x.seen, y.seen) };
}

export function createStore(storage) {
  let mem = null; // scratch mode (test runs): storage is not touched
  let unsaved = null; // progress of this session that storage did not take
  let failed = false;
  let problem = null; // 'corrupt' or 'future', from the last load
  const target = () => storage ?? globalThis.localStorage;

  function load() {
    problem = null;
    let raw;
    try {
      raw = target().getItem(KEY);
      failed = false;
    } catch {
      failed = true;
      return blankSave();
    }
    if (raw == null) return blankSave();
    let j = null;
    try {
      j = JSON.parse(raw);
    } catch {
      // reported below as corrupt
    }
    if (Number.isInteger(j?.v) && j.v > 1) problem = 'future';
    else if (j?.v !== 1) problem = 'corrupt';
    return normalize(j);
  }

  const current = () => mergeSaves(load(), unsaved);
  const read = () => (mem ? normalize(mem) : current());

  return {
    read,
    // A local bookmark, separate from transferable achievements.
    bookmark(id) {
      if (mem) return null;
      try {
        if (id) target().setItem(`${KEY}:station`, id);
        else return target().getItem(`${KEY}:station`);
      } catch { return null; }
    },
    // Reads again first, so what a second tab saved is kept. Returns true when the save is stored.
    write(update, { replaceCorrupt = false } = {}) {
      if (mem) {
        mem = mergeSaves(mem, update(normalize(mem)));
        return true;
      }
      const before = current();
      unsaved = mergeSaves(before, update(normalize(before)));
      // A save that could not be read, or is corrupt or newer, is not overwritten.
      if (failed || problem === 'future' || (problem === 'corrupt' && !replaceCorrupt)) return false;
      try {
        target().setItem(KEY, JSON.stringify(unsaved));
      } catch {
        failed = true;
        return false;
      }
      unsaved = null;
      problem = null;
      return true;
    },
    // Calls `fn(save)` when another tab changes or clears the save. Returns a stop function.
    onChange(fn) {
      const win = globalThis.window;
      if (!win) return () => {};
      const handler = (e) => {
        if (!mem && (e.key === KEY || e.key === null)) fn(read());
      };
      win.addEventListener('storage', handler);
      return () => win.removeEventListener('storage', handler);
    },
    isSaved: () => mem !== null || (!failed && !problem && unsaved === null),
    issue() {
      load();
      return problem;
    },
    scratch(on, from = null) {
      mem = on ? normalize(from) : null;
    },
  };
}
