// How many card points show before "More", on a phone, for the content of this worktree.
// node tests/a/card-points.mjs [L05 L10-S02 ...] [--size 390x844]   prints every card under three; exit 1 if there is one
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { ROOT, startServer } from '../b/server.mjs';

const { values, positionals } = parseArgs({ allowPositionals: true, options: { size: { type: 'string', default: '390x844' } } });
const [width, height] = values.size.split('x').map(Number);
const temp = mkdtempSync(join(tmpdir(), 'sm-cards-'));
let server;
let browser;
try {
  cpSync(join(ROOT, 'systems-metro/game'), temp, { recursive: true });
  const built = spawnSync(process.execPath, [join(ROOT, 'systems-metro/tools/build-content.mjs'), '--out', join(temp, 'content')], { encoding: 'utf8' });
  if (built.status) throw new Error(built.stderr);
  server = await startServer(temp);
  browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  const page = await context.newPage();
  const { curriculum } = await (await fetch(`${server.url}/content/index.json`)).json();
  const all = curriculum.lines.flatMap((l) => l.stations.map((s) => s.id));
  const wanted = all.filter((id) => !positionals.length || positionals.some((p) => id.startsWith(p)));
  const few = [];
  for (const id of wanted) {
    await page.goto(`${server.url}/index.html?hook=1#${id}`);
    await page.reload();
    await page.waitForSelector('.sm-card li');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const [shown, total] = await page.evaluate(() => {
      const points = [...document.querySelectorAll('.sm-card-points li')];
      return [points.filter((p) => p.getClientRects().length).length, points.length];
    });
    if (shown < 3) few.push(`${id} shows ${shown} of ${total}`);
  }
  console.log(few.join('\n'));
  console.log(`${wanted.length} cards at ${values.size}, ${few.length} show fewer than three points`);
  if (few.length || !wanted.length) process.exitCode = 1;
} finally {
  await browser?.close();
  await server?.close();
  rmSync(temp, { recursive: true, force: true });
}
