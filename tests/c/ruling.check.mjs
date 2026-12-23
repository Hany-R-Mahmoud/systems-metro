// node tests/c/ruling.check.mjs   the ruling line of every failed check, over every rush-* case and 50 seeds each
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { rulingLines } from '../../systems-metro/game/src/play/build/ruling.js';

const base = new URL('../../content/families/', import.meta.url);
const json = (path) => JSON.parse(readFileSync(new URL(path, base)));
const names = readdirSync(base).filter((name) => name.startsWith('rush-')).sort();
assert.equal(names.length, 14);

const faults = new Set();
let lines = 0;
for (const name of names) {
  const family = json(`${name}/family.json`);
  const { generate, judge } = await import(new URL(`${name}/solve.js`, base));
  const cases = [...json(`${name}/cases.json`).cases, ...Array.from({ length: 50 }, (_, i) => ({ ...generate(i + 1), id: `seed-${i + 1}` }))];
  for (const one of cases) {
    const result = judge(one, one.build);
    const out = rulingLines(family, result);
    assert.deepEqual(out.map((l) => [l.id, l.rule]), result.failed.map((f) => [f.id, f.rule]));
    for (const { id, text } of out) {
      lines++;
      const at = `${name}/${one.id} ${id}: ${text}`;
      if (/[{}]|undefined|NaN/.test(text)) faults.add(`unfilled: ${at}`);
      if (text.match(/\d+(\.\d+)?/g)?.some((n) => n.length > 9)) faults.add(`long number: ${at}`);
      const fail = family.view.checks[id]?.fail;
      if (!fail) continue;
      const pattern = fail.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(actual|limit)\}/g, '(?<$1>\\S+?)');
      const found = new RegExp(`^${pattern}$`).exec(text)?.groups;
      if (!found) faults.add(`not the sentence: ${at}`);
      else if (found.actual === found.limit) faults.add(`reads equal: ${at}`);
    }
  }
}

// no `fail` sentence: the label stands in
assert.deepEqual(
  rulingLines({ view: { checks: { a: { label: 'Cost' } } } }, { failed: [{ id: 'a', actual: '2', limit: '1', op: '<=', rule: 'K1' }] }),
  [{ id: 'a', text: 'Cost', rule: 'K1' }],
);

for (const fault of faults) console.error(fault);
console.log(`${lines} ruling lines, ${faults.size} faults`);
process.exit(faults.size ? 1 : 0);
