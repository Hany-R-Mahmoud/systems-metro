// node tests/b/families.check.mjs [family ...]: the first case of every non-build family on two phones with touch,
// at the start, answered, in the replay and after reveal. A family with its own `judge` is played again with a wrong answer.
// Then every frame of every moving replay (every case), and a made one with a shelf of 12 and long names.
// Four pages side by side. One line per fault, exit 1 if any.
// --shots=<dir> also saves a picture of each state.
import { readdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { startServer } from './server.mjs';

const SIZES = [{ width: 390, height: 844 }, { width: 358, height: 620 }];
const root = new URL('../../content/families/', import.meta.url);
const shots = process.argv.find((a) => a.startsWith('--shots='))?.slice(8);
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const families = [];
for (const f of (await readdir(root)).sort()) {
  if (f === '_model' || (only.length && !only.includes(f))) continue;
  const { template } = JSON.parse(await readFile(new URL(`${f}/family.json`, root)));
  if (template === 'build') continue;
  const solver = await import(new URL(`${f}/solve.js`, root)).catch(() => null);
  let ids = [];
  if (solver?.replay) {
    const { cases } = JSON.parse(await readFile(new URL(`${f}/cases.json`, root)));
    ids = cases.map((c) => c.id);
  }
  families.push({ f, t: template, ids });
  if (solver?.judge) families.push({ f, t: template, wrong: true });
}

/** Faults on the screen as it stands. Runs in the page. */
export function faults() {
  const out = new Set();
  const host = document.getElementById('host');
  // a tray that sticks above Run lies over what scrolls under it by design (phone.check.mjs looks at what that hides):
  // measured where it stands in the page, only real overlaps are left
  const stuck = [...host.querySelectorAll('.sm-play-tray')].filter((el) => getComputedStyle(el).position === 'sticky');
  for (const el of stuck) el.style.setProperty('position', 'static', 'important');
  const tag = (el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}${el.dataset?.gaAction ? `[${el.dataset.gaAction}]` : ''}`;
  // on a phone the replay folds the question and the facts out of sight, for the eye only
  const folded = (el) => { for (let a = el; a && a !== host; a = a.parentElement) if (getComputedStyle(a).clipPath === 'inset(50%)') return true; return false; };
  const shown = (el) => {
    if (folded(el)) return false;
    const box = el.getBoundingClientRect();
    return box.width > 1 && box.height > 1 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('.sm-play-sr, .sm-play-live, [hidden]');
  };
  // what a scrolling box has scrolled away is not on screen
  const onScreen = (el, box) => {
    for (let a = el.parentElement; a && a !== host; a = a.parentElement) {
      const style = getComputedStyle(a);
      if (!/auto|scroll/.test(style.overflowY + style.overflowX)) continue;
      const frame = a.getBoundingClientRect();
      const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
      if (x < frame.left || x > frame.right || y < frame.top || y > frame.bottom) return false;
    }
    return true;
  };
  if (document.documentElement.scrollWidth > innerWidth) out.add(`page scrolls sideways: ${document.documentElement.scrollWidth}`);
  const controls = [...host.querySelectorAll('button, input, select, a[href], [role="button"], [role="slider"], [role="spinbutton"], [role="switch"]')].filter(shown);
  for (const el of controls) {
    const box = el.getBoundingClientRect();
    if (box.width < 43.5 || box.height < 43.5) out.add(`small target ${tag(el)} ${Math.round(box.width)}x${Math.round(box.height)}`);
    const by = (el.getAttribute('aria-labelledby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join('');
    const svg = [...el.querySelectorAll('[aria-label]')].map((x) => x.getAttribute('aria-label')).join('');
    if (![el.getAttribute('aria-label'), by, el.textContent, el.labels?.[0]?.textContent, svg].some((s) => s?.trim())) out.add(`no name ${tag(el)}`);
  }

  // every run of text, with the box it takes on screen
  const texts = [];
  const walk = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const el = node.parentElement;
    if (!node.data.trim() || !shown(el)) continue;
    const range = document.createRange();
    for (const word of node.data.matchAll(/[^\s-]+-?/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      if (range.getClientRects().length > 1) out.add(`word broken "${word[0]}" in ${tag(el)}`);
    }
    range.selectNodeContents(node);
    for (const box of range.getClientRects()) if (onScreen(el, box)) texts.push({ el, box, text: node.data.trim().slice(0, 24) });
  }
  // cut by the screen or by a box that hides what sticks out; a box that scrolls up and down is reported once
  for (const { el, box, text } of [...texts, ...controls.map((el) => ({ el, box: el.getBoundingClientRect(), text: tag(el) }))]) {
    let scrolled = false;
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const style = getComputedStyle(a);
      const frame = a.getBoundingClientRect();
      if (/auto|scroll/.test(style.overflowY) && a.scrollHeight > a.clientHeight + 1) scrolled = true;
      if (a === el && el.tagName === 'INPUT') continue;
      if (/hidden|clip/.test(style.overflowX) && (box.right > frame.right + 2 || box.left < frame.left - 2)) out.add(`clipped "${text}" sideways by ${tag(a)}`);
      if (/hidden|clip/.test(style.overflowY) && !scrolled && (box.bottom > frame.bottom + 3 || box.top < frame.top - 3)) out.add(`clipped "${text}" by ${tag(a)}`);
    }
    if (box.right > innerWidth + 1 || box.left < -1) out.add(`off screen sideways "${text}"`);
    if (!scrolled && (box.bottom > innerHeight + 1 || box.top < -1)) out.add(`off screen "${text}"`);
  }
  // a screen that scrolls slides under the Run at its foot; Run is last, so all of it can be scrolled clear
  const screen = host.querySelector('.sm-play');
  const slides = screen && screen.scrollHeight > screen.clientHeight + 2;
  const under = (el) => slides && el.matches('.sm-play-run, .sm-play-undo'); // the sticky foot
  for (const a of host.querySelectorAll('*')) {
    if (!shown(a)) continue;
    const style = getComputedStyle(a);
    if (/auto|scroll/.test(style.overflowX) && a.scrollWidth > a.clientWidth + 1) out.add(`scrolls sideways ${tag(a)} by ${a.scrollWidth - a.clientWidth}`);
    if (style.textOverflow === 'ellipsis' && a.scrollWidth > a.clientWidth + 1) out.add(`cut with dots ${tag(a)} "${a.textContent.slice(0, 24)}"`);
    // trays, the walk list and the still table scroll by design; any other box that scrolls is reported
    if (a !== screen && !a.matches('.sm-play-tray, .sm-mark-trays, .sm-trace-walks, .sm-replay-scroll') && /auto|scroll/.test(style.overflowY) && a.scrollHeight > a.clientHeight + 2) out.add(`scrolls down ${tag(a)} by ${a.scrollHeight - a.clientHeight}`);
  }
  // overlaps: two controls, two texts, or a text over a control that is not its own
  const hit = (p, q) => Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2;
  const apart = (a, b) => a !== b && !a.contains(b) && !b.contains(a);
  const boxes = controls.map((el) => ({ el, box: el.getBoundingClientRect() })).filter(({ el, box }) => onScreen(el, box));
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => { if (apart(a.el, b.el) && hit(a.box, b.box) && !under(a.el) && !under(b.el)) out.add(`overlap ${tag(a.el)} and ${tag(b.el)}`); }));
  for (const { el, box, text } of texts) {
    const own = el.closest('button')?.getBoundingClientRect();
    // a badge pinned to a corner sticks out by design
    if (own && getComputedStyle(el).position !== 'absolute' && (box.bottom > own.bottom + 2 || box.top < own.top - 2 || box.right > own.right + 2)) out.add(`text spills out of its control "${text}"`);
  }
  texts.forEach((a, i) => {
    for (const b of texts.slice(i + 1)) if (apart(a.el, b.el) && hit(a.box, b.box) && !under(a.el) && !under(b.el)) out.add(`overlap text "${a.text}" and "${b.text}"`);
    for (const b of boxes) if (apart(a.el, b.el) && hit(a.box, b.box) && !b.el.contains(a.el) && !under(a.el) && !under(b.el)) out.add(`overlap text "${a.text}" and ${tag(b.el)}`);
  });
  const run = host.querySelector('.sm-play-run');
  if (run && shown(run)) {
    const box = run.getBoundingClientRect();
    if (box.bottom > innerHeight + 1 || box.top < 0) out.add(`Run is off screen at ${Math.round(box.top)}-${Math.round(box.bottom)}`);
  }
  for (const el of stuck) el.style.removeProperty('position');
  return [...out];
}

/** Faults in the ruling of a wrong answer. Runs in the page. */
function wrongRuling() {
  const out = [];
  const { verdict } = window.__dev;
  if (verdict?.correct !== false) out.push('is not called wrong');
  if (!document.querySelector('#host .sm-play-mark')) out.push('no verdict on screen');
  const key = document.querySelector('#host :is(.sm-mark-answer > *, .sm-mark-key, .sm-dial-answer:not(:empty), .sm-place-hint, .sm-order-key > *)');
  if (verdict?.expected === undefined && key) out.push(`a right answer is shown: ${key.className}`);
  return out;
}

/** Presses through a moving replay, all in one task. Runs in the page. */
function walk(handle, frames, leaversSeen) {
  const out = new Set();
  const $ = (q) => [...document.querySelectorAll(`#host ${q}`)];
  const box = (el) => el.getBoundingClientRect();
  const within = (r, f) => r.top >= f.top - 2 && r.bottom <= f.bottom + 2 && r.left >= f.left - 2 && r.right <= f.right + 2;
  // the screen as every box around `el` that cuts or scrolls leaves it
  const room = (el) => {
    let [top, bottom, left, right] = [0, innerHeight, 0, innerWidth];
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      if (getComputedStyle(a).overflowY === 'visible') continue;
      const r = box(a);
      [top, bottom, left, right] = [Math.max(top, r.top), Math.min(bottom, r.bottom), Math.max(left, r.left), Math.min(right, r.right)];
    }
    return { top, bottom, left, right };
  };
  const inSight = (el) => within(box(el), room(el));
  // what of a tile is painted
  const seen = (el) => {
    const [r, f] = [box(el), room(el)];
    return { top: Math.max(r.top, f.top), bottom: Math.min(r.bottom, f.bottom), left: Math.max(r.left, f.left), right: Math.min(r.right, f.right) };
  };
  // each look at the clock is a second on, so that no press counts as a double press
  let clock = performance.now();
  performance.now = () => (clock += 1000);
  handle.replay(frames);
  for (let state = 1; state <= 40; state += 1) {
    for (const a of document.getAnimations()) a.finish();
    const last = !$('[data-ga-action="step"]').length;
    const where = last ? 'last frame' : `state ${state}`;
    const tiles = $('.sm-replay-tile').filter((el) => box(el).width);
    tiles.forEach((a, i) => {
      const p = seen(a);
      const name = a.textContent;
      for (const b of tiles.slice(i + 1)) {
        const q = seen(b);
        if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2) out.add(`${where}: tile "${name}" covers "${b.textContent}"`);
      }
      if (a.scrollWidth > a.clientWidth + 1 || a.scrollHeight > a.clientHeight + 1) out.add(`${where}: tile "${name}" is too small for what it holds`);
      const text = a.lastElementChild?.firstChild ?? a.firstChild;
      const range = document.createRange();
      for (const word of (text?.data ?? '').matchAll(/\S+/g)) {
        range.setStart(text, word.index);
        range.setEnd(text, word.index + word[0].length);
        if (range.getClientRects().length > 1) out.add(`${where}: word "${word[0]}" broken`);
      }
    });
    const must = ['.sm-replay-shelf', '.sm-replay-note', '.sm-replay-count', '.sm-replay-button', '.sm-replay-board'];
    if (last && leaversSeen) must.push('.sm-replay-out .sm-replay-tile');
    for (const el of $(must.join())) {
      if (getComputedStyle(el).visibility !== 'hidden' && !inSight(el)) out.add(`${where}: ${el.className} "${el.textContent.slice(0, 20)}" out of sight`);
    }
    for (const el of $('.sm-replay-board :is(.sm-board-node, .sm-board-badge, .sm-board-count, .sm-board-tag, .sm-board-step, .sm-board-token)')) {
      if (box(el).width && !(inSight(el) && within(box(el), box(el.closest('.sm-replay-board'))))) out.add(`${where}: board ${el.classList[0]} "${el.textContent.slice(0, 20)}" cut`);
    }
    if (last) break;
    $('[data-ga-action="step"]')[0].click();
  }
  document.querySelector('#host [data-ga-action="next"]')?.click();
  delete performance.now;
  return [...out];
}

/** Every frame of a case's replay, for each answer its solver can name; with no family, the made one. */
async function every({ f, t, c: id, size }) {
  const context = await browser.newContext({ viewport: size, hasTouch: true, isMobile: true, reducedMotion: 'no-preference' });
  await context.addInitScript({ content: `window.__walk = ${walk}` });
  const page = await context.newPage();
  const name = `${f ? `${f} ${id}` : 'made shelf'} ${size.width}x${size.height}`;
  const lines = [];
  try {
    await page.goto(`${server.url}/tests/b/page.html?${new URLSearchParams({ t, f: f ?? 'prefetch-window-cause', real: '1', ...(id ? { c: id } : {}) })}`);
    await page.waitForFunction(() => window.__dev?.handle, null, { timeout: 30000 });
    const found = await page.evaluate(async ([family, caseId]) => {
      const { expected, wrong, handle } = window.__dev;
      if (!family) {
        handle.destroy();
        const { mountFrame } = await import('/systems-metro/game/src/play/frame.js');
        const words = ['Payment service', 'Notification', 'Search', 'Inventory', 'Sessions', 'Shipping', 'Catalogue', 'Reporting', 'Accounts', 'Messaging', 'Analytics', 'Checkout'];
        const items = [...words, ...words].map((label, i) => ({ id: `i${i}`, label }));
        const [a, b] = [items.slice(0, 12), items.slice(12)].map((part) => part.map((x) => x.id));
        const made = mountFrame(document.getElementById('host'), { bound: { ask: 'What is held?', items, replay: { room: 12, label: 'Buffer', ends: ['Oldest', 'Newest'] }, facts: [], strips: [] } });
        const frames = [a, [], a, b, b.slice(5), a.slice(0, 1)].map((holds, i) => ({ holds, note: `Step ${i + 1}` }));
        return window.__walk(made, frames, false);
      }
      const solver = await import(`/content/families/${family}/solve.js`);
      const c = (await (await fetch(`/content/families/${family}/cases.json`)).json()).cases.find((x) => x.id === caseId);
      const solved = solver.solve(c);
      const answers = [expected, wrong, solved.belief?.answer, ...(solved.extremes ?? [])].filter(Boolean);
      const out = [];
      for (const answer of new Map(answers.map((x) => [JSON.stringify(x), x])).values()) {
        handle.setAnswer(answer);
        out.push(...window.__walk(handle, solver.replay(c, answer), true));
      }
      return [...new Set(out)];
    }, [f, id]);
    // the first few of a kind say enough
    lines.push(...found.slice(0, 5).map((x) => `${name} ${x}`));
    if (found.length > 5) lines.push(`${name} and ${found.length - 5} more`);
  } catch (err) {
    lines.push(`${name}: ${err.message.split('\n')[0]}`);
  }
  await context.close();
  return lines;
}

const server = await startServer();
const browser = await chromium.launch();
const jobs = families.flatMap((family) => SIZES.map((size) => ({ ...family, size })));
const moving = families.filter((x) => !x.wrong).flatMap((x) => x.ids.map((c) => ({ f: x.f, t: x.t, c })));
if (!only.length) moving.push({ t: 'dial' });
jobs.push(...moving.flatMap((x) => SIZES.map((size) => ({ ...x, size, frames: true }))));
let bad = 0;

async function look({ f, t, size, wrong }) {
  const context = await browser.newContext({ viewport: size, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const lines = [];
  const scan = async (state) => {
    await page.waitForTimeout(80);
    if (shots) await page.screenshot({ path: `${shots}/${f}-${size.width}-${wrong ? 'wrong-' : ''}${state}.png` });
    for (const fault of await page.evaluate(faults)) lines.push(`${f} ${size.width}x${size.height} ${wrong ? 'wrong ' : ''}${state}: ${fault}`);
  };
  try {
    await page.goto(`${server.url}/tests/b/page.html?${new URLSearchParams({ t, f, real: '1', replay: '1' })}`);
    await page.waitForFunction(() => window.__dev?.handle, null, { timeout: 30000 });
    await scan('start');
    await page.evaluate((w) => window.__dev.handle.setAnswer(w ? window.__dev.wrong : window.__dev.expected), Boolean(wrong));
    await scan('answered');
    await page.evaluate(() => window.__dev.handle.submit());
    const next = page.locator('[data-ga-action="next"]');
    if (await next.count()) {
      await scan('replay');
      await next.tap();
    }
    await scan('revealed');
    const again = page.locator('[data-ga-action="replay"]');
    if (await again.count()) {
      await again.tap();
      await scan('again');
      await page.locator('#host .sm-replay [data-ga-action="back"]').tap();
    }
    if (!wrong) {
      if (await page.evaluate(() => window.__dev.verdict?.correct) !== true) lines.push(`${f} ${size.width}x${size.height}: the right answer is not called right`);
    } else {
      for (const fault of await page.evaluate(wrongRuling)) lines.push(`${f} ${size.width}x${size.height} wrong answer: ${fault}`);
    }
  } catch (err) {
    lines.push(`${f} ${size.width}x${size.height}: ${err.message.split('\n')[0]}`);
  }
  for (const e of errors) lines.push(`${f} ${size.width}x${size.height} error: ${e}`);
  await context.close();
  return lines;
}

await Promise.all(Array.from({ length: 4 }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const lines = await (job.frames ? every(job) : look(job));
    bad += lines.length;
    if (lines.length) console.log(lines.join('\n'));
  }
}));
await browser.close();
await server.close();
console.log(`${families.filter((x) => !x.wrong).length} families, ${families.filter((x) => x.wrong).length} also wrong, ${moving.length} replays frame by frame, ${bad} faults`);
process.exitCode = bad ? 1 : 0;
