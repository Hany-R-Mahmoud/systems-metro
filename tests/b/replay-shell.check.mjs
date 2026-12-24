// node tests/b/replay-shell.check.mjs [L04-S06 ...] [--shots=<dir>]: every step with a replay, in the game's own shell on
// three phones, answered wrong and right, moving and as the still table, first showing and "See it again".
// A fault is a part of the picture, the caption, the count or a button that is not wholly in sight in the board area.
// The later showing counts twice: as the shell is (only the main button must be in sight) and with SHEET, the one
// rule the shell needs, injected (everything must be in sight; --no-rule leaves it out, to see what the rule buys).
// Four pages side by side, exit 1 on a fault.
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { startServer } from './server.mjs';

const SIZES = [{ width: 360, height: 640 }, { width: 360, height: 800 }, { width: 390, height: 844 }];
/** For the shell: while a later showing plays, the ruling sheet shrinks to its title line. */
const SHEET = '@media (max-width: 799px) { .sm-ui-play.is-ruled:has(.sm-play.is-replay) .sm-ruling > :not(.sm-ruling-head), .sm-ui-play.is-ruled:has(.sm-play.is-replay) .sm-ruling-head .sm-pic { display: none; } }';
const content = new URL('../../systems-metro/game/content/', import.meta.url);
const json = async (path) => JSON.parse(await readFile(new URL(path, content)));
const args = process.argv.slice(2);
const shots = args.find((a) => a.startsWith('--shots='))?.slice(8);
const only = args.filter((a) => !a.startsWith('--'));

const steps = [];
for (const [station, list] of Object.entries((await json('index.json')).stations)) {
  if (only.length && !only.includes(station)) continue;
  for (const [i, { family }] of list.entries()) {
    const meta = await json(`families/${family}/family.json`);
    if (meta.template === 'build') continue;
    const solver = await import(new URL(`families/${family}/solve.js`, content));
    if (solver.replay && meta.view.replay) steps.push({ station, step: i + 1, family });
  }
}

/** In the page: what of the replay is not wholly in sight now, as [kind, px]. `main` looks at the main button only. */
async function look(main) {
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  for (const a of document.getAnimations()) a.finish();
  const out = [];
  const box = (el) => el.getBoundingClientRect();
  const board = document.querySelector('.sm-ui-play-board');
  const b = box(board);
  const area = { top: Math.max(0, b.top), bottom: Math.min(innerHeight, b.bottom), left: 0, right: innerWidth };
  // the shell's "more below" shade and the ruling sheet lie over the board's foot
  const cue = document.querySelector('.sm-ui-play-more');
  if (cue && !cue.hidden) area.bottom = Math.min(area.bottom, box(cue).top);
  const ruled = document.querySelector('.sm-ui-play.is-ruled');
  if (ruled && board.classList.contains('has-more')) area.bottom -= 16;
  const sheet = document.querySelector('.sm-ui-play-side > *');
  if (sheet) area.bottom = Math.min(area.bottom, box(sheet).top);
  const room = (el) => {
    let { top, bottom, left, right } = area;
    for (let a = el.parentElement; a && a !== board; a = a.parentElement) {
      if (getComputedStyle(a).overflowY === 'visible') continue;
      const r = box(a);
      [top, bottom, left, right] = [Math.max(top, r.top), Math.min(bottom, r.bottom), Math.max(left, r.left), Math.min(right, r.right)];
    }
    return { top, bottom, left, right };
  };
  const shown = (el) => { const r = box(el); return r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== 'hidden'; };
  const cut = (el) => { const [r, f] = [box(el), room(el)]; return Math.round(Math.max(f.top - r.top, r.bottom - f.bottom, f.left - r.left, r.right - f.right)); };
  const all = (q) => [...document.querySelectorAll(q)].filter(shown);
  const add = (kind, px) => { if (px > 2) out.push([kind, px]); };

  if (main) {
    for (const el of all('.sm-replay-button.is-main')) add('main button', cut(el));
    return out;
  }
  const still = document.querySelector('.sm-replay.is-still');
  const manyLeft = all('.sm-replay-out .sm-replay-tile').length > 5;
  if (still) {
    for (const el of all('.sm-replay-button, .sm-replay-asked')) add(el.className, cut(el));
    // every row can be brought into sight by scrolling; the places are put back
    const was = [...document.querySelectorAll('*')].filter((n) => n.scrollTop).map((n) => [n, n.scrollTop]);
    for (const row of all('.sm-replay-table tr')) {
      row.scrollIntoView({ block: 'nearest' });
      const [r, f] = [box(row), room(row)];
      add('table row out of reach', Math.round(Math.max(f.top - r.top, r.bottom - f.bottom)));
    }
    for (const n of document.querySelectorAll('*')) if (n.scrollTop) n.scrollTop = 0;
    for (const [n, top] of was) n.scrollTop = top;
    return out;
  }
  // folded out of sight, not out of the page: a screen reader still has them
  for (const el of document.querySelectorAll('.sm-play-ask, .sm-play-facts')) {
    const style = getComputedStyle(el);
    if (box(el).height > 1) out.push(['question or facts not folded', Math.round(box(el).height)]);
    if (style.display === 'none' || style.visibility === 'hidden') out.push(['question or facts lost to a screen reader', 1]);
  }
  const lit = document.querySelector('.sm-play-strip-item.is-lit')?.closest('.sm-play-strip');
  if (lit) {
    const items = [...lit.querySelectorAll('.sm-play-strip-item')];
    for (const el of items) add('strip', cut(el));
    const rows = new Set(items.map((el) => Math.round(box(el).top))).size;
    if (rows > 2) out.push(['strip rows', rows]);
  }
  const parts = {
    stage: '.sm-replay-stage',
    shelf: '.sm-replay-shelfbox, .sm-replay-label, .sm-replay-incoming > .sm-replay-tile, .sm-replay-slot, .sm-replay-slot > .sm-replay-tile, .sm-replay-ends > span',
    left: '.sm-replay-caption, .sm-replay-pair, .sm-replay-out .sm-replay-tile',
    board: '.sm-replay-board',
    node: '.sm-replay-board .sm-board-node',
    'badge/mark/count/token': '.sm-replay-board :is(.sm-board-badge, .sm-board-count, .sm-board-tag, .sm-board-step, .sm-board-token, .sm-board-mark, .sm-board-load)',
    caption: '.sm-replay-note',
    count: '.sm-replay-count',
    button: '.sm-replay-button',
    asked: '.sm-replay-asked',
  };
  for (const [kind, q] of Object.entries(parts)) {
    for (const el of all(q)) {
      if (manyLeft && el.closest('.sm-replay-out')) continue;
      add(kind, cut(el));
    }
  }
  for (const el of all('.sm-replay, .sm-replay *')) {
    if (manyLeft && el.closest('.sm-replay-out')) continue;
    if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 2) add(`scrolls inside ${el.classList[0]}`, el.scrollHeight - el.clientHeight);
  }
  // the least sizes: text 12 px, buttons 44 px, names whole
  for (const el of all('.sm-replay *, .sm-play-strip *')) {
    if (el.closest('svg') || ![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue;
    if (parseFloat(getComputedStyle(el).fontSize) < 12) out.push(['text under 12 px', 1]);
    for (const node of el.childNodes) {
      if (node.nodeType !== 3) continue;
      const range = document.createRange();
      for (const word of node.data.matchAll(/[^\s-]+-?/g)) {
        range.setStart(node, word.index);
        range.setEnd(node, word.index + word[0].length);
        if (range.getClientRects().length > 1) out.push([`word broken "${word[0]}"`, 1]);
      }
    }
  }
  for (const el of all('.sm-replay-tile, .sm-replay-board .sm-board-node')) {
    if (el.scrollWidth > el.clientWidth + 2 && el.matches('.sm-replay-tile')) out.push(['tile too small', el.scrollWidth - el.clientWidth]);
  }
  for (const el of all('.sm-replay-button')) if (box(el).height < 43.5 || box(el).width < 43.5) out.push(['button under 44 px', 1]);
  const over = (p, q) => Math.min(Math.min(p.right, q.right) - Math.max(p.left, q.left), Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top));
  const nodes = all('.sm-replay-board .sm-board-node');
  nodes.forEach((a, i) => nodes.slice(i + 1).forEach((c) => add('node over node', Math.round(over(box(a), box(c))))));
  for (const badge of all('.sm-replay-board .sm-board-badge')) {
    for (const name of all('.sm-replay-board .sm-board-label')) {
      // up to 4 px is the empty foot of the name's line, where a three-row board puts its badges (board/layout.js)
      const px = Math.round(over(box(badge), box(name)));
      if (px > 4) out.push(['badge over name', px]);
    }
  }
  return out;
}

/** In the page: presses through the replay on screen, one look per picture, and leaves it. */
async function walk(main) {
  const found = new Map();
  const keep = (faults, where) => {
    for (const [kind, px] of faults) if (!(found.get(kind)?.px >= px)) found.set(kind, { px, where });
  };
  // each look at the clock is a second on, so that no press counts as a double press
  let clock = performance.now();
  performance.now = () => (clock += 1000);
  for (let state = 1; state <= 40; state += 1) {
    const replay = document.querySelector('.sm-replay');
    if (!replay) break;
    const step = replay.querySelector('[data-ga-action="step"]');
    const waiting = replay.querySelector('.sm-replay-shelf.is-full');
    keep(await window.__look(main), `picture ${state}${waiting ? ' (waiting)' : ''}`);
    if (!step) break;
    step.click();
  }
  document.querySelector('.sm-replay :is([data-ga-action="next"], [data-ga-action="back"])')?.click();
  delete performance.now;
  return [...found].map(([kind, { px, where }]) => `${kind} ${px} (${where})`);
}

/** In the page: the answer through the template's own handle; false when no replay came. */
async function answer({ family, right }) {
  const { handle, c } = window.__mounted;
  const dir = `/systems-metro/game/content/families/${family}`;
  const [solver, meta, { judge, plain }] = await Promise.all([
    import(`${dir}/solve.js`), fetch(`${dir}/family.json`).then((r) => r.json()), import('/systems-metro/game/src/play/answer.js'),
  ]);
  const verdict = (a) => judge({ family: meta, module: solver, case: c, answer: a });
  const key = solver.accepts?.(c)?.[0] ?? verdict(null).expected;
  let given = plain(key);
  if (!right) {
    const solved = solver.solve(c);
    // with no belief to offer: the key, reversed or with its values passed one along
    const turn = (v) => {
      if (Array.isArray(v)) return new Set(v).size > 1 ? [...v].reverse() : [...v, ...v];
      if (v?.parts) return { ...v, parts: v.parts.map(turn) };
      const values = Object.values(v);
      return Object.fromEntries(Object.keys(v).map((k, i) => [k, values[(i + 1) % values.length]]));
    };
    given = [solved.belief?.answer, ...(solved.extremes ?? []), turn(given)].filter(Boolean).map(plain).find((a) => !verdict(a).correct);
  }
  if (given === undefined) return false;
  handle.setAnswer(given);
  handle.submit();
  for (let i = 0; i < 50 && !document.querySelector('.sm-replay'); i += 1) await new Promise((done) => setTimeout(done, 20));
  return Boolean(document.querySelector('.sm-replay'));
}

const server = await startServer();
const browser = await chromium.launch();

async function run({ station, step, family, size, right, still }) {
  const context = await browser.newContext({ viewport: size, hasTouch: true, isMobile: true, reducedMotion: still ? 'reduce' : 'no-preference' });
  await context.addInitScript({ content: `window.__look = ${look}` });
  const page = await context.newPage();
  const name = `${station}/${step} ${size.width}x${size.height} ${right ? 'right' : 'wrong'}${still ? ' still' : ''}`;
  const lines = [];
  const say = (showing, found, hard = true) => { if (found.length) lines.push({ text: `${name} ${showing}: ${found.join(', ')}`, hard }); };
  page.on('pageerror', (e) => lines.push({ text: `${name} error: ${e.message}`, hard: true }));
  // the template's handle is how an answer goes in without a script of taps for every template
  await page.route('**/systems-metro/game/src/play/*/index.js', (route) => route.fulfill({
    contentType: 'text/javascript',
    body: "import * as real from './index.js?real';\nexport function mount(host, options) { const handle = real.mount(host, options); window.__mounted = { handle, c: options.case }; return handle; }",
  }));
  const picture = (at) => (shots && !still ? page.screenshot({ path: `${shots}/${station}-${size.height}-${right ? 'right' : 'wrong'}-${at}.png` }) : null);
  try {
    await page.goto(`${server.url}/systems-metro/game/index.html?hook=1&seed=1#/${station}/${step}`);
    await page.waitForFunction(() => window.__mounted, null, { timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    if (!(await page.evaluate(answer, { family, right }))) throw new Error('no replay after the answer');
    await picture('first');
    say('first', await page.evaluate(walk, false));
    const again = page.locator('[data-ga-action="replay"]');
    await again.waitFor({ timeout: 5000 });
    await page.locator('.sm-ruling').waitFor({ timeout: 5000 });
    const play = async (main) => {
      await again.evaluate((el) => el.click());
      return page.evaluate(walk, main);
    };
    say('later, shell as it is, main button', await play(true));
    // adopted, not a <style>: the page's content policy refuses inline styles
    await page.evaluate((css) => { const sheet = new CSSStyleSheet(); sheet.replaceSync(css); document.adoptedStyleSheets = [sheet]; }, args.includes('--no-rule') ? '' : SHEET);
    await again.evaluate((el) => el.click());
    await picture('later');
    say('later, with the sheet rule', await page.evaluate(walk, false));
  } catch (err) {
    lines.push({ text: `${name}: ${err.message.split('\n')[0]}`, hard: true });
  }
  await context.close();
  return lines;
}

// the still table is the same after either answer but for its rows: wrong only, which keeps the run in its four minutes
const jobs = steps.flatMap((s) => SIZES.flatMap((size) => [{ right: false }, { right: true }, { right: false, still: true }].map((way) => ({ ...s, size, ...way }))));
const runs = jobs.length;
const lines = [];
const began = Date.now();
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) lines.push(...await run(job));
}));
await browser.close();
await server.close();
lines.sort((a, b) => a.text.localeCompare(b.text, 'en', { numeric: true }));
if (lines.length) console.log(lines.map((l) => l.text).join('\n'));
const bad = lines.filter((l) => l.hard).length;
console.log(`${steps.length} steps with a replay, ${runs} runs at ${SIZES.length} sizes, ${bad} faults, ${Math.round((Date.now() - began) / 1000)} s`);
process.exitCode = bad || !steps.length ? 1 : 0;
