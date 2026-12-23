// node tests/c/format-check.mjs
// Every number a player reads on a build board or in its ruling: no more places than the target has, and
// the numbers shown always agree with "Met" or "Not met". Every rush-* case, 100 seeds each, many builds.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { compare } from '../../systems-metro/game/src/play/build/format.js';
import { report } from '../../systems-metro/game/src/sim/model.js';

const shown = (actual, limit, op) => compare({ actual, limit, op });
assert.deepEqual(shown('0.9899999', '0.99', '>='), ['0.98', '0.99']); // a near miss still reads as a miss
assert.deepEqual(shown('0.9999999', '0.999', '>='), ['0.999', '0.999']);
assert.deepEqual(shown('0.899999', '0.9', '>='), ['0.8', '0.9']);
assert.deepEqual(shown('20.75', '21', '<='), ['21', '21']);
assert.deepEqual(shown('40.00000001', '40', '<='), ['41', '40']);
assert.deepEqual(shown('666', '666.666666666667', '>='), ['666', '666.67']);
assert.deepEqual(shown('4000', '1200', '>='), ['4000', '1200']);

const base = new URL('../../content/families/', import.meta.url);
const json = (path) => JSON.parse(readFileSync(new URL(path, base)));
const read = (c, path) => path.replace(/^\$\./, '').split('.').reduce((o, k) => o?.[k], c);
const places = (text) => (String(text).split('.')[1] ?? '').length;
const faults = new Set();
let readouts = 0;
for (const name of readdirSync(base).filter((n) => n.startsWith('rush-'))) {
  const { view } = json(`${name}/family.json`);
  const { generate } = await import(new URL(`${name}/solve.js`, base));
  const cases = [...json(`${name}/cases.json`).cases, ...Array.from({ length: 100 }, (_, i) => generate(i, undefined, i % 2))];
  for (const c of cases) {
    for (const { path } of [...(view.facts ?? []), ...view.parts.flatMap((p) => p.stats ?? [])]) {
      if (places(read(c, path)) > 6) faults.add(`${name} ${path}: ${read(c, path)}`);
    }
    for (let i = 0; i < 12; i++) {
      const build = Object.fromEntries(view.parts.map((p, j) => {
        const step = (i * 7 + j * 5) % 12;
        return [p.id, p.kind === 'toggle' ? step % 2 === 1 : Math.min(p.max, p.min + step * (p.step ?? 1))];
      }));
      for (const check of report(c, build).checks) {
        const [actual, limit] = compare(check);
        readouts++;
        const at = `${name} ${check.id}: ${check.actual} shown as ${actual}, target ${check.limit} as ${limit}`;
        const most = places(check.limit) > 6 ? 2 : places(check.limit);
        if (Math.max(places(actual), places(limit)) > most) faults.add(`more places than the target: ${at}`);
        const reads = check.op === '<=' ? Number(actual) <= Number(limit) : Number(actual) >= Number(limit);
        if (Number.isFinite(Number(actual)) && reads !== check.ok) faults.add(`reads ${reads}, is ${check.ok}: ${at}`);
      }
    }
  }
}
for (const fault of [...faults].slice(0, 20)) console.error(fault);
console.log(`${readouts} readouts, ${faults.size} faults`);
process.exit(faults.size ? 1 : 0);
