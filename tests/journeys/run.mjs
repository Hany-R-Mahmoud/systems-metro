// Plays the game like a person. node tests/journeys/run.mjs [--only <name>] [--size 390|1280]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { JOURNEYS } from './journeys.mjs';
import { Fault, player, WAIT } from './player.mjs';

// Set to false once lead B's turned-phone fix is on main: a sideways fault then fails the run.
const SIDEWAYS_KNOWN = false;

const RUN_LIMIT = 900_000;
const GAME = fileURLToPath(new URL('../../systems-metro/game', import.meta.url));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const { values } = parseArgs({ options: { only: { type: 'string' }, size: { type: 'string' } } });
const journeys = JOURNEYS.filter((j) => !values.only || j.name === values.only);
if (!journeys.length || ![undefined, '390', '1280'].includes(values.size)) {
  console.error(`usage: run.mjs [--only ${JOURNEYS.map((j) => j.name).join('|')}] [--size 390|1280]`);
  process.exit(2);
}
// The turned phone is a phone: --size 390 keeps it, --size 1280 leaves it out.
const wanted = (size) => !values.size || (values.size === '390' ? size.touch : !size.touch);

async function serve() {
  const server = createServer(async (req, res) => {
    let path;
    try {
      path = normalize(join(GAME, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
      if (path !== GAME && !path.startsWith(GAME + sep)) throw new Error('outside');
      if (path === GAME || path === GAME + sep) path = join(GAME, 'index.html');
      const body = await readFile(path);
      res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return server;
}

// One journey at one size, in its own context with an empty save. Returns the failures.
async function play(browser, base, index, journey, size) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height }, hasTouch: size.touch, isMobile: size.touch,
  });
  context.setDefaultTimeout(WAIT);
  const problems = [];
  const failures = [];
  let at = 'open the page';
  let page = null;
  const watch = (p) => {
    p.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error') problems.push(`console error: ${m.text()}`); });
    p.on('requestfailed', (r) => problems.push(`failed request: ${r.url()} ${r.failure()?.errorText}`));
    p.on('response', (r) => { if (r.status() >= 400) problems.push(`failed request: ${r.url()} ${r.status()}`); });
  };
  const report = (error) => {
    const first = error.message.split('\n');
    // a Playwright timeout names what it waited for on its "waiting for" line
    const target = first.find((line) => line.includes('waiting for'))?.trim().replace(/^- /, '');
    failures.push(error instanceof Fault
      ? `step: ${at} | expected: ${error.expected} | seen: ${error.seen}`
      : `step: ${at} | expected: the step to work | seen: ${first[0]}${target ? ` (${target})` : ''}`);
    if (problems.length) failures.push(`step: ${at} | expected: no errors | seen: ${[...new Set(problems.splice(0))].slice(0, 3).join(' ; ')}`);
  };
  const tools = {
    index,
    step: (name) => { at = name; },
    async open(hash, { samePage = false } = {}) {
      // `samePage` keeps the earlier page open beside the new one
      if (page && !samePage) await page.close();
      page = await context.newPage();
      watch(page);
      await page.goto(`${base}?seed=7${hash}`);
      return player(page, size);
    },
    async soft(name, fn) {
      try {
        await fn();
      } catch (error) {
        report(error);
      }
    },
  };
  let timer;
  try {
    await Promise.race([
      journey.play(tools),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Fault(`done within ${journey.limit / 1000} s`, 'time ran out')), journey.limit); }),
    ]);
  } catch (error) {
    report(error);
  } finally {
    clearTimeout(timer);
    if (problems.length) failures.push(`step: ${at} | expected: no errors | seen: ${[...new Set(problems)].slice(0, 3).join(' ; ')}`);
    await context.close();
  }
  return failures;
}

let server = null;
let browser = null;
let failed = false;
const close = async () => {
  await browser?.close();
  server?.closeAllConnections();
  server?.close();
};
const deadline = setTimeout(async () => {
  console.log(`fail  run  step: whole run | expected: done within ${RUN_LIMIT / 1000} s | seen: time ran out`);
  await Promise.race([close(), new Promise((r) => { setTimeout(r, 10_000); })]);
  process.exit(1);
}, RUN_LIMIT);

try {
  const index = JSON.parse(await readFile(join(GAME, 'content/index.json'), 'utf8'));
  server = await serve();
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true, timeout: 30_000 });
  } catch (error) {
    throw new Error(`Chrome could not be started; nothing is installed or fetched. ${error.message.split('\n')[0]}`);
  }
  const base = `http://127.0.0.1:${server.address().port}/`;
  for (const journey of journeys) {
    for (const size of journey.sizes.filter(wanted)) {
      const failures = await play(browser, base, index, journey, size);
      const name = `${journey.name.padEnd(9)} ${size.width}x${size.height}`;
      const known = journey.name === 'sideways' && SIDEWAYS_KNOWN;
      if (!failures.length) console.log(`pass   ${name}`);
      else {
        failed ||= !known;
        for (const line of failures) console.log(`${known ? 'known' : 'fail '}  ${name}  ${line}`);
      }
    }
  }
} catch (error) {
  failed = true;
  console.log(`fail   run  ${error.message}`);
} finally {
  clearTimeout(deadline);
  await close();
}
process.exitCode = failed ? 1 : 0;
