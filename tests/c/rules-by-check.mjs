// node tests/c/rules-by-check.mjs   for every rush-* check that can fail: its label, its rule and the rule's first sentence, to read by eye
import { readdirSync, readFileSync } from 'node:fs';
const root = new URL('../../content/', import.meta.url), J = (p) => JSON.parse(readFileSync(new URL(p, root)));
const R = new Map();
for (const f of readdirSync(new URL('knowledge/', root)).filter((n) => n.endsWith('.json'))) for (const r of J(`knowledge/${f}`).rules) if (!R.has(r.id) || r.rewords) R.set(r.id, r.statement);
for (const n of readdirSync(new URL('families/', root)).filter((x) => x.startsWith('rush-'))) {
  const F = J(`families/${n}/family.json`), { generate, judge } = await import(new URL(`families/${n}/solve.js`, root));
  const seen = new Map();
  const cs = [...J(`families/${n}/cases.json`).cases, ...Array.from({ length: 200 }, (_, i) => generate(i + 1))];
  for (const c of cs) for (const f of judge(c, c.build).failed) seen.set(f.id, f.rule);
  console.log(`## ${n}`);
  for (const [id, r] of seen) console.log(`  ${id} [${F.view.checks[id].label}] ${r}: ${R.get(r).split('. ')[0].slice(0, 130)}`);
}
