// node tests/b/phone.check.mjs [L09-S04 ...]: on a phone a player sees what they pick, where it goes and what has the
// focus. One step per family (not `build`) in the real shell, two sizes, four pages side by side, exit 1 on a fault.
// (a) after a tap on a source, it and its target are in the visible part of the board; every target of a picked piece
//     can be brought there beside it. (b) after every Tab and Left/Right the focused control is wholly in that part.
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { startServer } from './server.mjs';

const SIZES = [{ width: 360, height: 640 }, { width: 390, height: 844 }];
const content = new URL('../../systems-metro/game/content/', import.meta.url);
const json = async (path) => JSON.parse(await readFile(new URL(path, content)));
const only = process.argv.slice(2);

const steps = [];
const seen = new Set();
for (const [station, list] of Object.entries((await json('index.json')).stations)) {
  for (const [i, { family }] of list.entries()) {
    if (seen.has(family) || (only.length && !only.includes(station))) continue;
    if ((await json(`families/${family}/family.json`)).template === 'build') continue;
    seen.add(family);
    steps.push({ station, step: i, family });
  }
}

/** Runs in the page: the measures. */
function measures() {
  const board = () => document.querySelector('.sm-ui-play-board');
  const area = (el) => {
    const b = board().getBoundingClientRect();
    const out = { top: Math.max(0, b.top), bottom: Math.min(innerHeight, b.bottom) };
    const run = document.querySelector('.sm-play-run');
    if (run && !run.contains(el) && getComputedStyle(run).position === 'sticky' && run.offsetHeight) out.bottom = Math.min(out.bottom, run.getBoundingClientRect().top);
    const cue = document.querySelector('.sm-ui-play-more');
    if (cue && !cue.hidden && !run?.contains(el) && getComputedStyle(cue).visibility !== 'hidden') out.bottom = Math.min(out.bottom, cue.getBoundingClientRect().top);
    for (let a = el.parentElement; a && a !== board(); a = a.parentElement) {
      if (getComputedStyle(a).overflowY === 'visible') continue;
      const r = a.getBoundingClientRect();
      out.top = Math.max(out.top, r.top);
      out.bottom = Math.min(out.bottom, r.bottom);
    }
    return out;
  };
  const name = (el) => (el.getAttribute('aria-label') || el.textContent.trim() || el.dataset.gaAction || el.className || el.tagName).toString().slice(0, 30);
  const hit = (el, x, y) => { const at = document.elementFromPoint(x, y); return Boolean(at) && (el.contains(at) || Boolean(at.closest('label')?.contains(el))); };
  /** null, or what is wrong. `part`: 44 px of a big thing is enough */
  window.look = (el, part) => {
    const r = el.getBoundingClientRect();
    const { top, bottom } = area(el);
    const from = Math.max(r.top, top);
    const to = Math.min(r.bottom, bottom);
    if (part) {
      if (to - from < Math.min(44, r.height) - 1) return `${name(el)}: ${Math.round(Math.max(r.bottom - bottom, top - r.top))} px out`;
    } else if (r.bottom > bottom + 1) return `${name(el)}: ${Math.round(r.bottom - bottom)} px below`;
    else if (r.top < top - 1) return `${name(el)}: ${Math.round(top - r.top)} px above`;
    return hit(el, r.left + r.width / 2, (from + to) / 2) || hit(el, r.left + 8, (from + to) / 2) ? null : `${name(el)}: covered`;
  };
  /** A swipe can bring the target beside the picked piece. */
  window.reach = (source, target) => {
    const box = board();
    const was = box.scrollTop;
    let ok = false;
    for (let y = 0; !ok; y += 16) {
      box.scrollTop = y;
      ok = !window.look(target, true) && !window.look(source);
      if (y > box.scrollHeight - box.clientHeight) break;
    }
    box.scrollTop = was;
    return ok;
  };
}

const faults = new Map();
const note = (key, text) => { const set = faults.get(key) ?? new Set(); faults.set(key, set.add(text)); };
const frames = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done)))));

async function open(page, { station, step, family }) {
  await page.evaluate(async ([id, at]) => {
    document.querySelector('.sm-ui-play')?.setAttribute('data-old', '');
    await window.__sm.jump(id, at);
  }, [station, step]);
  await page.waitForSelector('.sm-ui-play:not([data-old]) .sm-play-run', { timeout: 15000 });
  await frames(page);
  const got = await page.evaluate(() => window.__sm.state.step);
  if (got !== step) throw new Error(`${family}: wanted step ${step}, got ${got}`);
}

async function keys(page, key) {
  const focused = () => page.evaluate(() => {
    const el = document.activeElement;
    if (!el?.closest('.sm-ui-play-board .sm-play')) return { out: true };
    const again = el.hasAttribute('data-seen');
    el.setAttribute('data-seen', '');
    return { again, fault: window.look(el) };
  });
  const check = async (after) => {
    await frames(page);
    const at = await focused();
    if (at.fault) note(key, `${after} ${at.fault}`);
    return at;
  };
  // a step opens on its question; from the first key on, what has the focus is in sight
  await frames(page);
  const opened = await page.evaluate(() => ({ top: document.querySelector('.sm-ui-play-board').scrollTop, ask: window.look(document.querySelector('.sm-ui-play-board .sm-play-head > *')) }));
  if (opened.top || opened.ask) note(key, `opens ${opened.top} px down: ${opened.ask}`);
  let at = await focused();
  for (let i = 0; i < 30 && !at.out; i += 1) {
    for (const arrow of ['ArrowRight', 'ArrowLeft']) {
      await page.keyboard.press(arrow);
      await check(arrow);
    }
    await page.keyboard.press('Tab');
    at = await check('Tab');
    if (at.again) break;
  }
}

async function taps(page, key) {
  const sources = page.locator('.sm-play-work .sm-play-source:not([aria-disabled="true"]), .sm-play-tray .sm-play-source:not([aria-disabled="true"])');
  const n = await sources.count();
  if (!n) return;
  const heads = page.locator('button.sm-mark-head');
  const trays = await heads.count();
  const touch = async (locator) => {
    // the player scrolls to what they tap
    await locator.evaluate((el) => {
      document.querySelectorAll('[data-tapped]').forEach((x) => x.removeAttribute('data-tapped'));
      el.setAttribute('data-tapped', '');
      for (const block of ['nearest', 'center']) if (window.look(el)) el.scrollIntoView({ block });
    });
    await frames(page);
    const fault = await locator.evaluate((el) => window.look(el));
    const b = await locator.boundingBox();
    await page.touchscreen.tap(b.x + b.width / 2, b.y + Math.min(b.height / 2, 22));
    await frames(page);
    return fault;
  };
  for (let tray = 0; tray < Math.max(1, trays); tray += 1) {
    if (trays) await touch(heads.nth(tray));
    for (const i of new Set([0, Math.floor(n / 2), n - 1])) {
      const source = sources.nth(i);
      if (!await source.count()) continue;
      const before = await touch(source);
      if (before) note(key, `source ${before}`);
      const found = await page.evaluate((index) => {
        const out = [];
        const picked = document.querySelector('.sm-play .sm-play-picked');
        if (picked) {
          const targets = [...document.querySelectorAll('.sm-play .sm-play-target')].filter((t) => !t.contains(picked) && t.getBoundingClientRect().height);
          if (window.look(picked)) out.push(`picked ${window.look(picked)}`);
          if (targets.length && !targets.some((t) => !window.look(t, true))) out.push(`no target in sight: ${window.look(targets[0], true)}`);
          for (const t of targets) if (!window.reach(picked, t)) out.push(`target ${index} never beside the piece: ${window.look(t, true) ?? 'piece leaves'}`);
          return out;
        }
        const source = document.querySelector('[data-tapped]');
        const moved = document.querySelector('.sm-play .is-new, .sm-play .is-settling, .sm-play .sm-order-settle');
        if (moved) {
          if (window.look(moved)) out.push(`went to ${window.look(moved)}`);
          if (source && window.look(source)) out.push(`after the tap, source ${window.look(source)}`);
        }
        return out;
      }, i);
      for (const f of found) note(key, f);
      await page.keyboard.press('Escape');
      await page.evaluate(() => document.querySelectorAll('.is-new, .is-settling, .sm-order-settle').forEach((el) => el.classList.remove('is-new', 'is-settling', 'sm-order-settle')));
    }
  }
}

const server = await startServer();
const browser = await chromium.launch();
const jobs = SIZES.flatMap((size) => steps.map((step) => ({ size, step })));
let done = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  const pages = new Map();
  while (jobs.length) {
    const { size, step } = jobs.shift();
    const key = `${step.station}/${step.step + 1} ${step.family} ${size.width}`;
    try {
      let page = pages.get(size.width);
      if (!page) {
        const context = await browser.newContext({ viewport: size, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
        page = await context.newPage();
        page.on('pageerror', (e) => note('page errors', e.message));
        await page.addInitScript(measures);
        await page.goto(`${server.url}/systems-metro/game/index.html?hook=1&seed=1`);
        await page.waitForFunction(() => window.__sm && window.__GA__, null, { timeout: 30000 });
        pages.set(size.width, page);
      }
      await open(page, step);
      await keys(page, key);
      await open(page, step);
      await taps(page, key);
    } catch (error) {
      note(key, `check broke: ${error.message.split('\n')[0]}`);
      pages.delete(size.width);
    }
    done += 1;
  }
}));
await browser.close();
await server.close();

for (const [key, set] of [...faults].sort()) console.log(`${key}: ${[...set].slice(0, 4).join(' | ')}${set.size > 4 ? ` (+${set.size - 4})` : ''}`);
console.log(`${done} looks, ${faults.size} with faults`);
process.exit(faults.size ? 1 : 0);
