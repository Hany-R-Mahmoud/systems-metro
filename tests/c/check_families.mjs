// node tests/c/check_families.mjs [family …] checks every content/families/rush-*, or only the named ones.
import { readFileSync, readdirSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

const families = new URL('../../content/families/', import.meta.url);
const read = (family, file) => JSON.parse(readFileSync(new URL(`${family}/${file}`, families), 'utf8'));

// Every "$.…" string anywhere inside `node`.
const paths = (node) => {
  if (typeof node === 'string') return node.startsWith('$.') ? [node] : [];
  return node && typeof node === 'object' ? Object.values(node).flatMap(paths) : [];
};
const exists = (root, path) => {
  let node = root;
  for (const key of path.slice(2).split('.')) {
    if (!node || typeof node !== 'object' || !Object.hasOwn(node, key)) return false;
    node = node[key];
  }
  return true;
};
const inside = (value, part) =>
  part.kind === 'toggle'
    ? typeof value === 'boolean'
    : Number.isInteger(value) && value >= part.min && value <= part.max && (value - part.min) % part.step === 0;

async function problems(family) {
  const { solve, judge, accepts } = await import(new URL(`${family}/solve.js`, families));
  const { report } = await import(new URL('_model/model.js', families));
  const { rules, view } = read(family, 'family.json');
  const { cases } = read(family, 'cases.json');
  const { answers } = read(family, 'expected.json');
  const found = new Set();
  const failed = new Set();
  const ids = new Set();
  let passes = 0;
  if (cases.length !== answers.length) found.add(`${cases.length} cases, ${answers.length} answers`);
  for (const one of cases) {
    const got = { ...solve(one), id: one.id };
    if (!isDeepStrictEqual(got, answers.find((answer) => answer.id === one.id))) {
      found.add(`${one.id}: solve differs from expected.json`);
    }
    const { checks, pass } = report(one);
    if (pass) passes++;
    for (const check of checks) {
      ids.add(check.id);
      if (!check.ok) failed.add(check.id);
      if (!rules?.includes(check.rule)) found.add(`family.json rules miss ${check.rule} (${check.id})`);
      if (!one.rules?.includes(check.rule)) found.add(`${one.id}: rules miss ${check.rule} (${check.id})`);
    }
    const listed = accepts(one);
    if (!listed.length) found.add(`${one.id}: accepts() is empty`);
    for (const build of listed) {
      if (!judge(one, build).correct) found.add(`${one.id}: accepted build does not pass ${JSON.stringify(build)}`);
      if (!view.parts.every((part) => inside(build[part.id], part))) {
        found.add(`${one.id}: accepted build outside view.parts ${JSON.stringify(build)}`);
      }
    }
    for (const path of paths([view.facts, view.parts.map((part) => [part.cost, part.stats])])) {
      if (!exists(one, path)) found.add(`${one.id}: no ${path}`);
    }
    for (const part of view.parts) {
      if (!inside(one.build[part.id], part)) found.add(`${one.id}: build.${part.id} = ${one.build[part.id]} is outside view.parts`);
    }
  }
  if (!passes) found.add('no case passes');
  for (const id of ids) {
    if (!failed.has(id)) found.add(`check ${id} fails in no case`);
    if (!view.checks?.[id]) found.add(`view.checks has no ${id}`);
  }
  return { cases: cases.length, found: [...found] };
}

const named = process.argv.slice(2);
const list = named.length ? named : readdirSync(families).filter((name) => name.startsWith('rush-'));
let bad = list.length ? 0 : 1;
for (const family of list) {
  try {
    const { cases, found } = await problems(family);
    console.log(`${family}: ${cases} cases, ${found.length} problems`);
    for (const line of found) console.log(`  ${line}`);
    if (found.length) bad++;
  } catch (error) {
    console.log(`${family}: ${error.message}`);
    bad++;
  }
}
process.exit(bad ? 1 : 0);
