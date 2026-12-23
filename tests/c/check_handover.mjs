// Lead B's judge hands every build family over to its own judge: node tests/c/check_handover.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { judge } from '../../systems-metro/game/src/play/answer.js';

const root = new URL('../../content/families/', import.meta.url);
const load = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
let wrong = 0;
let tried = 0;
for (const name of readdirSync(root).filter((n) => n.startsWith('rush-'))) {
  const family = load(`${name}/family.json`);
  const module = await import(new URL(`${name}/solve.js`, root));
  const seeds = [1, 2, 3, 4, 5].map((seed) => module.generate(seed));
  for (const c of [...load(`${name}/cases.json`).cases, ...seeds]) {
    const start = judge({ family, module, case: c, answer: c.build });
    const good = judge({ family, module, case: c, answer: module.accepts(c)[0] });
    tried++;
    if (good.correct !== true || start.correct !== module.solve(c).pass || (!start.correct && !start.failed?.length)) {
      wrong++;
      console.log(`${name} ${c.id}:`, start.correct, good.correct);
    }
  }
}
console.log(`${tried} cases, ${wrong} wrong`);
process.exitCode = wrong ? 1 : 0;
