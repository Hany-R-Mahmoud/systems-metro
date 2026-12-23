// node tests/c/check_engine.mjs                     compares solve() and judge() with every rush-* answer key
// node tests/c/check_engine.mjs --seeds <family> <n> [level] prints [{ seed, case, answer, accepts }];
// at level 1 each row also has `cheaper` (a build passes with 1 less budget) and `plain`, the level 0 case.
// node tests/c/check_engine.mjs --slack <family> <case id> prints whether that case passes with 1 less budget.
// `accepts` is the family's accepts(case), each entry as { build, correct } from judge().
import { readFileSync, readdirSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { findPass } from '../../content/families/_model/model.js';

const families = new URL('../../content/families/', import.meta.url);
const load = (family) => import(new URL(`${family}/solve.js`, families));
const read = (family, file) => JSON.parse(readFileSync(new URL(`${family}/${file}`, families), 'utf8'));
// Whether any build inside the family's view.parts still passes with 1 less budget.
const cheaper = (family, one) => {
  const ranges = Object.fromEntries(
    read(family, 'family.json').view.parts.map((part) => [
      part.id,
      part.kind === 'toggle' ? [false, true] : [part.min, part.max, part.step],
    ]),
  );
  const targets = { ...one.scenario.targets, budget: one.scenario.targets.budget - 1 };
  return findPass({ ...one, scenario: { ...one.scenario, targets } }, ranges) !== null;
};
if (process.argv[2] === '--slack') {
  const [family, id] = process.argv.slice(3);
  console.log(cheaper(family, read(family, 'cases.json').cases.find((one) => one.id === id)));
} else if (process.argv[2] === '--seeds') {
  const [family, n, level = '0'] = process.argv.slice(3);
  const { generate, solve, judge, accepts } = await load(family);
  const rows = Array.from({ length: Number(n) }, (_, i) => {
    const made = generate(i + 1, undefined, Number(level));
    const listed = accepts(made).map((build) => ({ build, correct: judge(made, build).correct }));
    const row = { seed: i + 1, case: made, answer: solve(made), accepts: listed };
    return Number(level) ? { ...row, cheaper: cheaper(family, made), plain: generate(i + 1) } : row;
  });
  console.log(JSON.stringify(rows));
} else {
  let cases = 0;
  let bad = 0;
  for (const family of readdirSync(families).filter((name) => name.startsWith('rush-'))) {
    const { solve, judge } = await load(family);
    const { answers } = read(family, 'expected.json');
    const list = read(family, 'cases.json').cases;
    if (list.length !== answers.length) {
      bad++;
      console.error(`${family}: ${list.length} cases, ${answers.length} answers`);
    }
    for (const one of list) {
      cases++;
      const want = answers.find((answer) => answer.id === one.id);
      const got = { ...solve(one), id: one.id };
      if (!isDeepStrictEqual(got, want)) {
        bad++;
        console.error(`${family}/${one.id}\n  got  ${JSON.stringify(got)}\n  want ${JSON.stringify(want)}`);
      }
      if (judge(one, one.build).correct !== want?.pass) {
        bad++;
        console.error(`${family}/${one.id}: judge() disagrees with the key on pass`);
      }
    }
  }
  console.log(`${cases} cases, ${bad} mismatches`);
  if (bad || !cases) process.exit(1);
}
