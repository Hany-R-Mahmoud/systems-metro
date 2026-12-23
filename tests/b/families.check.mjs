// node tests/b/families.check.mjs [family ...]: the first case of every non-build family on two phones with touch,
// at the start, answered, in the replay and after reveal. A family with its own `judge` is played again with a wrong answer.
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
  families.push({ f, t: template });
  const solver = await import(new URL(`${f}/solve.js`, root)).catch(() => null);
  if (solver?.judge) families.push({ f, t: template, wrong: true });
}

/** Faults on the screen as it stands. Runs in the page. */
export function faults() {
  const out = new Set();
  const host = document.getElementById('host');
  const tag = (el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}${el.dataset?.gaAction ? `[${el.dataset.gaAction}]` : ''}`;
  const shown = (el) => {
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

const server = await startServer();
const browser = await chromium.launch();
const jobs = families.flatMap((family) => SIZES.map((size) => ({ ...family, size })));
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
    await page.waitForFunction(() => window.__dev?.handle, null, { timeout: 5000 });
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
    const lines = await look(job);
    bad += lines.length;
    if (lines.length) console.log(lines.join('\n'));
  }
}));
await browser.close();
await server.close();
console.log(`${families.filter((x) => !x.wrong).length} families, ${families.filter((x) => x.wrong).length} also wrong, ${bad} faults`);
process.exitCode = bad ? 1 : 0;
