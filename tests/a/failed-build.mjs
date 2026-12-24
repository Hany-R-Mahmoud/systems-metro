// After a failing Run on a phone, every row that failed is in sight above the ruling, on every building station.
// node tests/a/failed-build.mjs   reads game/content as built; exit 1 if a row is out of sight
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { ROOT, startServer } from '../b/server.mjs';

const game = `${ROOT}/systems-metro/game`;
const { stations } = JSON.parse(readFileSync(`${game}/content/index.json`, 'utf8'));
const template = (f) => JSON.parse(readFileSync(`${game}/content/families/${f}/family.json`, 'utf8')).template;
const steps = Object.entries(stations).flatMap(([id, s]) => (s.steps ?? s).flatMap((step, i) => (template(step.family) === 'build' ? [`${id}/${i + 1}`] : [])));
const server = await startServer();
const browser = await chromium.launch();
let faults = 0;
let seen = 0;
try {
  for (const [width, height] of [[390, 844], [360, 640]]) {
    for (const step of steps) {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.goto(`${server.url}/systems-metro/game/index.html?hook=1&seed=1#/${step}`);
      await page.locator('.bul-run').click();
      await page.locator('.sm-ui-play.is-ruled').waitFor();
      await page.waitForTimeout(500);
      const { failed, hidden } = await page.evaluate(() => {
        const view = document.querySelector('.sm-ui-play-board').getBoundingClientRect();
        const rows = [...document.querySelectorAll('.bul-meter:not(.bul-ok, .bul-off)')];
        return { failed: rows.length, hidden: rows.filter((r) => { const b = r.getBoundingClientRect(); return b.top < view.top - 1 || b.bottom > view.bottom + 1; }).map((r) => r.dataset.check) };
      });
      seen += 1;
      if (!failed || hidden.length) { faults += 1; console.log(`${step} ${width}x${height}: ${failed} failed, out of sight: ${hidden.join(', ') || 'none'}`); }
      await page.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
console.log(`${steps.length} building stations, ${seen} runs, ${faults} faults`);
if (faults || !seen) process.exitCode = 1;
