// node tests/b/phone.check.mjs [--sizes=upright|turned] [L09-S04 ...]: on a phone a player sees what they pick, where it goes and what has the
// focus. One step per family (not `build`) in the real shell, two sizes, four pages side by side, exit 1 on a fault.
// (a) after a tap on a source, it and its target are in the visible part of the board; every target of a picked piece
//     can be brought there beside it. (b) after every Tab and Left/Right the focused control is wholly in that part.
// Turned sideways: the families in TURNED; every card, target, control, Run, Undo, replay button and Retry is brought
// into sight by boxes a finger can scroll and pressed with a real tap. `SHOTS=<dir>` stores screenshots.
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { startServer } from './server.mjs';

const SIZES = [{ width: 360, height: 640 }, { width: 390, height: 844 }];
const content = new URL('../../systems-metro/game/content/', import.meta.url);
const json = async (path) => JSON.parse(await readFile(new URL(path, content)));
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const sizes = process.argv.find((a) => a.startsWith('--sizes='))?.slice('--sizes='.length);
const TURNED_SIZES = [{ width: 844, height: 390 }, { width: 932, height: 430 }, { width: 740, height: 360 }, { width: 667, height: 375 }];
// per template the family with the most cards and the one with the longest question, then the other replay kinds
const TURNED = [
  ['L07-S05', 1], ['L05-S02', 1], ['L04-S05', 0], // mark
  ['L05-S08', 0], ['L08-S05', 1], // order
  ['L09-S03', 1], ['L05-S03', 0], ['L04-S06', 0], // sort
  ['L11-S06', 0], ['L01-S01', 0], // trace
  ['L04-S01', 0], // place (one family)
  ['L08-S03', 2], ['L03-S04', 1], // connect
  ['L07-S06', 2], ['L02-S03', 0], // dial
  ['L03-S09', 0], // build
];
const turned = [];
for (const [station, step] of TURNED) {
  if (only.length && !only.includes(station)) continue;
  const { family } = (await json('index.json')).stations[station][step];
  turned.push({ station, step, family, template: (await json(`families/${family}/family.json`)).template, replay: /-cause$|^lru-evict$|^evict-compare$/.test(family) });
}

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
  const showing = (el) => {
    let top = 0; let left = 0; let bottom = innerHeight; let right = innerWidth;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const b = a.getBoundingClientRect();
      top = Math.max(top, b.top); bottom = Math.min(bottom, b.bottom);
      left = Math.max(left, b.left); right = Math.min(right, b.right);
    }
    return { top, bottom, left, right };
  };
  /** null, or why it is not in sight. `part`: 44 px of a big thing is enough */
  window.seen = (el, part) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return `${name(el)}: no box`;
    const v = showing(el);
    const w = Math.min(r.right, v.right) - Math.max(r.left, v.left);
    const h = Math.min(r.bottom, v.bottom) - Math.max(r.top, v.top);
    if (part ? h < Math.min(44, r.height) - 2 || w < Math.min(44, r.width) - 2 : h < r.height - 2 || w < r.width - 2) {
      return `${name(el)}: cut, ${Math.max(0, Math.round(w))}x${Math.max(0, Math.round(h))} of ${Math.round(r.width)}x${Math.round(r.height)} in sight`;
    }
    const spot = window.spot(el);
    return hit(el, spot.x, spot.y) || hit(el, Math.max(r.left, v.left) + 8, spot.y) ? null : `${name(el)}: covered`;
  };
  window.spot = (el) => {
    const r = el.getBoundingClientRect();
    const v = showing(el);
    return { x: (Math.max(r.left, v.left) + Math.min(r.right, v.right)) / 2, y: (Math.max(r.top, v.top) + Math.min(r.bottom, v.bottom)) / 2 };
  };
  /** Scrolls as a finger could (never a box with overflow hidden), then says what `seen` says. */
  window.bring = (el, part) => {
    if (!window.seen(el, part)) return null;
    for (const block of ['nearest', 'center', 'start', 'end']) {
      const kept = [];
      for (let a = el.parentElement; a; a = a.parentElement) {
        const s = getComputedStyle(a);
        if (!/auto|scroll/.test(s.overflowY) || !/auto|scroll/.test(s.overflowX)) kept.push([a, a.scrollTop, a.scrollLeft, !/auto|scroll/.test(s.overflowY), !/auto|scroll/.test(s.overflowX)]);
      }
      el.scrollIntoView({ block, inline: 'nearest' });
      for (const [a, top, left, y, x] of kept) {
        if (y) a.scrollTop = top;
        if (x) a.scrollLeft = left;
      }
      if (!window.seen(el, part)) return null;
    }
    return window.seen(el, part);
  };
  window.over = () => {
    const boxes = (selector) => [...document.querySelectorAll(selector)].map((el) => [el, el.getBoundingClientRect()]).filter(([el, r]) => r.width && r.height && getComputedStyle(el).visibility !== 'hidden');
    const words = boxes('.sm-replay :is(.sm-replay-note, .sm-replay-count, .sm-replay-button)');
    const picture = boxes('.sm-play-strip.is-replayed, .sm-replay-asked, .sm-replay :is(.sm-replay-shelfbox, .sm-replay-out, .sm-replay-scroll, .sm-board, .sm-board-node, .sm-board-badge)');
    const out = [];
    for (const [a, p] of picture) {
      for (const [b, q] of words) {
        if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2) out.push(`${name(a)}: covered by ${name(b)}`);
      }
    }
    return out;
  };
  window.sig = () => (document.querySelector('.sm-ui-play:not([data-old]) :is(.sm-play, .bul-root)')?.innerHTML ?? '').replace(/ data-(seen|tapped)=""/g, '');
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

const PIECES = '.sm-play-work .sm-play-source:not([aria-disabled="true"]), .sm-play-tray .sm-play-source:not([aria-disabled="true"])';
const CONTROLS = '.sm-dial-step, .sm-dial-slider, .sm-dial-digit, .sm-play-flag, .bul-step, .bul-root [data-ga-action^="node:"]';

async function turnedStep(page, key, step, size) {
  const shot = async (name) => {
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${step.station}-${step.step + 1}-${size.width}-${name}.png` });
  };
  const reopen = async () => {
    await page.evaluate(async ([id, at]) => {
      document.querySelector('.sm-ui-play')?.setAttribute('data-old', '');
      await window.__sm.jump(id, at);
    }, [step.station, step.step]);
    await page.waitForSelector('.sm-ui-play:not([data-old]) :is(.sm-play-run, .bul-run)', { timeout: 15000 });
    await frames(page);
  };
  const all = (selector) => page.locator(`.sm-ui-play:not([data-old]) :is(${selector})`);
  /** brings it into sight and taps it; false when a finger cannot */
  const press = async (loc, what, part, at = 0.5) => {
    const fault = await loc.evaluate((el, p) => window.bring(el, p), Boolean(part));
    if (fault) { note(key, `${what} ${fault}`); return false; }
    await frames(page);
    const spot = await loc.evaluate((el, f) => {
      const r = el.getBoundingClientRect();
      return f === 0.5 ? window.spot(el) : { x: r.left + r.width * f, y: window.spot(el).y };
    }, at);
    await page.touchscreen.tap(spot.x, spot.y);
    await frames(page);
    return true;
  };
  const changes = async (loc, what, part, at, other) => {
    const fault = await loc.evaluate((el, p) => window.bring(el, p), Boolean(part));
    if (fault) { note(key, `${what} ${fault}`); return false; }
    await frames(page);
    const before = await page.evaluate(() => window.sig());
    if (!await press(loc, what, part, at)) return false;
    // a slider may already stand where the finger lands: then another spot has to move it
    if (other !== undefined && await page.evaluate(() => window.sig()) === before) await press(loc, what, part, other);
    if (await page.evaluate(() => window.sig()) === before) note(key, `${what} ${await loc.evaluate((el) => (el.getAttribute('aria-label') || el.textContent || el.className).toString().trim().slice(0, 30))}: a tap does nothing`);
    return true;
  };

  await reopen();
  await shot('open');
  const picked = () => all('.sm-play-picked').count();

  // every card
  const n = await all(PIECES).count();
  for (let i = 0; i < n; i += 1) {
    if (i) await reopen();
    await changes(all(PIECES).nth(i), 'card');
  }
  // every place a card can go
  if (n) {
    await reopen();
    await press(all(PIECES).first(), 'card');
    if (await picked()) {
      const targets = await all('.sm-play-target').count();
      for (let j = 0; j < targets; j += 1) {
        await reopen();
        await press(all(PIECES).first(), 'card');
        const target = all('.sm-play-target').nth(j);
        if (!await target.count() || await target.evaluate((el) => !el.getBoundingClientRect().height || Boolean(el.querySelector('.sm-play-picked')) || el.matches('.sm-play-picked'))) continue;
        await changes(target, 'target', true);
      }
    }
  }
  // every dial, switch and button of the board
  await reopen();
  const controls = await all(CONTROLS).count();
  for (let i = 0; i < controls; i += 1) {
    const control = all(CONTROLS).nth(i);
    if (!await control.count() || !await control.evaluate((el) => el.getBoundingClientRect().height && !el.disabled && el.getAttribute('aria-disabled') !== 'true')) continue;
    const [digit, slider] = await control.evaluate((el) => [el.matches('.sm-dial-digit, .bul-root [data-ga-action^="node:"]'), el.matches('.sm-dial-slider')]);
    if (digit) await press(control, 'control');
    else await changes(control, 'control', false, slider ? 0.85 : 0.5, slider ? 0.15 : undefined);
  }
  if (step.template === 'build') {
    await press(all('.bul-run'), 'Run');
    return;
  }

  const run = all('.sm-play-run').first();
  const off = () => run.evaluate((el) => el.getAttribute('aria-disabled') === 'true');
  const act = (id) => all(`[data-ga-action="${id}"]`).first();
  const give = async (id, to) => {
    await press(act(id), id);
    if (to && await picked()) await press(act(to), to, true);
  };
  /** the right answer from the family's solve.js, as the taps a player would make */
  const moves = async () => {
    const key = await page.evaluate(async (family) => {
      const dir = `/systems-metro/game/content/families/${family}`;
      const [solver, meta, { judge, plain }] = await Promise.all([
        import(`${dir}/solve.js`), fetch(`${dir}/family.json`).then((r) => r.json()), import('/systems-metro/game/src/play/answer.js'),
      ]);
      const c = window.__sm.state.case;
      return plain(solver.accepts?.(c)?.[0] ?? judge({ family: meta, module: solver, case: c, answer: null }).expected);
    }, step.family);
    const out = [];
    const { template } = step;
    if (['trace', 'mark', 'order'].includes(template)) {
      for (const [p, list] of (key.parts ?? [key]).entries()) {
        for (const [i, id] of (template === 'trace' ? list.slice(1) : list).entries()) {
          out.push(async () => {
            if (p && !i) await press(act(`part:${p}`), `part ${p + 1}`);
            if (template === 'trace') await press(act(`node:${id}`), `node ${id}`, true);
            else await give(`item:${id}`, `place:${template === 'mark' ? p : i}`);
          });
        }
      }
    } else if (template === 'sort') {
      for (const [item, bin] of Object.entries(key)) out.push(() => give(`item:${item}`, `place:${bin}`));
    } else if (template === 'place') {
      for (const [slot, tile] of Object.entries(key)) out.push(() => give(`item:${tile}`, `node:${slot}`));
    } else if (template === 'connect') {
      for (const [from, to] of key) out.push(async () => { await press(act(`node:${from}`), `node ${from}`, true); await press(act(`node:${to}`), `node ${to}`, true); });
    } else if (template === 'dial') {
      for (const [id, want] of Object.entries(key)) {
        out.push(async () => {
          for (let k = 0; k < 40; k += 1) {
            const now = Number(await act(`set:${id}`).inputValue());
            if (now === want || !await press(act(`${now < want ? 'plus' : 'minus'}:${id}`), id)) break;
          }
        });
      }
    }
    for (const [id, on] of Object.entries(key.flags ?? {})) if (on) out.push(() => press(act(`flag:${id}`), `flag ${id}`));
    return out;
  };

  /** cards and places in turn until Run lights: the answer this gives is mostly a wrong one */
  const blind = async () => {
    for (let k = 0; k < 40 && await off(); k += 1) {
      if (await picked()) {
        const targets = all('.sm-play-target:not(.sm-play-picked):not(.sm-play-tray):not(.sm-play-tray *)');
        const m = await targets.count();
        if (m) await press(targets.nth(k % m), 'target', true);
        else await page.keyboard.press('Escape');
      } else {
        const free = all('.sm-play-tray .sm-play-source:not([aria-disabled="true"]):not(.is-used)');
        const list = await free.count() ? free : all(PIECES);
        const m = await list.count();
        if (!m) break;
        await press(list.nth(k % m), 'card');
      }
    }
  };

  const ruled = () => page.waitForSelector('.sm-ui-play.is-ruled:not([data-old])', { timeout: 8000 }).then(() => true, () => false);
  const buttons = (action) => all(`.sm-replay [data-ga-action="${action}"]`);
  /** walks a replay picture by picture to its closing button */
  const walk = async (when, close) => {
    for (let i = 0; i < 16; i += 1) {
      // a push holds the full shelf before the picture is up, and only then does the last one rename its button
      if (await page.locator('.sm-replay-shelf.is-full').count()) {
        await page.waitForSelector('.sm-replay-shelf.is-full', { state: 'detached' });
        await page.waitForTimeout(400);
      }
      await page.waitForTimeout(450); // the picture is up, and a second press is not a double one
      for (const part of await page.locator('.sm-replay :is(.sm-replay-shelfbox, .sm-replay-board, .sm-replay-out, .sm-replay-note)').all()) {
        if (!await part.evaluate((el) => el.getBoundingClientRect().height)) continue;
        const fault = await part.evaluate((el) => window.bring(el));
        if (fault) note(key, `${when} picture ${fault}`);
      }
      if (i === 1) await shot(`replay-${when}`);
      // as the picture stands, before any scrolling of ours: nothing lies on the sentence or a button
      for (const fault of await page.evaluate(() => window.over())) note(key, `${when} ${fault}`);
      if (await buttons(close).count()) return press(buttons(close), `${when} ${close}`);
      for (const action of ['skip', 'step']) {
        const fault = await buttons(action).evaluate((el) => window.bring(el));
        if (fault) note(key, `${when} ${action} ${fault}`);
      }
      if (!await press(buttons('step'), `${when} step`)) return false;
    }
    note(key, `${when} replay never ends`);
    return false;
  };
  const replaying = () => page.locator('.sm-replay').count();

  /** Run, both showings of the replay, the right answer, Retry */
  const after = async (way) => {
    await shot(`answered-${way}`);
    if (!await press(run, 'Run')) return;
    if (step.replay) {
      if (!await replaying()) note(key, 'no replay after Run');
      else await walk('before', 'next');
    }
    if (!await ruled()) { note(key, 'Run gives no ruling'); return; }
    await page.waitForTimeout(400);
    await shot(`ruled-${way}`);
    if (step.replay) {
      const again = all('[data-ga-action="replay"]');
      if (await press(again, 'See it again')) {
        if (!await replaying()) note(key, 'See it again does nothing');
        else await walk('after', 'back');
        // and Skip really skips
        if (await press(again, 'See it again') && await replaying()) {
          await press(buttons('skip'), 'after skip');
          if (await replaying()) note(key, 'Skip does nothing');
        }
      }
    }
    // the right answer can be read
    const right = all('.sm-order-chip, .sm-mark-key, .sm-place-key > *, .sm-trace-stop, .sm-dial-answer:not(:empty), .sm-sort-item, .sm-connect .sm-board-node');
    for (const el of await right.all()) {
      if (!await el.evaluate((x) => x.getBoundingClientRect().height)) continue;
      const fault = await el.evaluate((x) => window.bring(x));
      if (fault) { note(key, `after Run ${fault}`); break; }
    }
    const retry = all('[data-ga-action="retry"]');
    if (await retry.count() && await press(retry, 'Retry') && await page.locator('.sm-ui-play.is-ruled:not([data-old])').count()) {
      note(key, 'Retry does nothing');
    }
  };

  // the right answer by taps, Undo on the way, then Run: every step reaches the ruling
  await reopen();
  const steps = await moves();
  await steps[0]?.();
  const undo = all('.sm-play-undo:not([hidden])');
  if (await undo.count() && await undo.first().evaluate((el) => getComputedStyle(el).visibility !== 'hidden')) {
    await changes(undo.first(), 'Undo');
    await steps[0]?.();
  }
  for (const move of steps.slice(1)) await move();
  if (await off()) note(key, 'Run stays off: the right answer by taps does not light it');
  else await after('right');

  // a wrong answer, where taps give one: the wrong ruling, its replay and Retry
  await reopen();
  await (await moves())[0]?.();
  await blind();
  if (!await off()) await after('wrong');
}

const server = await startServer();
const browser = await chromium.launch();
if (process.env.SHOTS) await mkdir(process.env.SHOTS, { recursive: true });
const jobs = [
  ...(sizes === 'turned' ? [] : SIZES.flatMap((size) => steps.map((step) => ({ size, step })))),
  ...(sizes === 'upright' ? [] : TURNED_SIZES.flatMap((size) => turned.map((step) => ({ size, step, sideways: true })))),
];
let done = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  const pages = new Map();
  while (jobs.length) {
    const { size, step, sideways } = jobs.shift();
    const key = `${step.station}/${step.step + 1} ${step.family} ${size.width}${sideways ? `x${size.height}` : ''}`;
    // the replay's pictures move only for a player who has not asked for stillness
    const motion = sideways && step.replay ? 'no-preference' : 'reduce';
    const slot = `${size.width} ${motion}`;
    try {
      let page = pages.get(slot);
      if (!page) {
        const context = await browser.newContext({ viewport: size, hasTouch: true, isMobile: true, reducedMotion: motion });
        page = await context.newPage();
        page.on('pageerror', (e) => note('page errors', e.message));
        await page.addInitScript(measures);
        await page.goto(`${server.url}/systems-metro/game/index.html?hook=1&seed=1`);
        await page.waitForFunction(() => window.__sm && window.__GA__, null, { timeout: 30000 });
        pages.set(slot, page);
      }
      if (sideways) await turnedStep(page, key, step, size);
      else {
        await open(page, step);
        await keys(page, key);
        await open(page, step);
        await taps(page, key);
      }
    } catch (error) {
      note(key, `check broke: ${error.message.split('\n')[0]}`);
      pages.delete(slot);
    }
    done += 1;
  }
}));
await browser.close();
await server.close();

for (const [key, set] of [...faults].sort()) console.log(`${key}: ${[...set].slice(0, 4).join(' | ')}${set.size > 4 ? ` (+${set.size - 4})` : ''}`);
console.log(`${done} looks, ${faults.size} with faults`);
process.exit(faults.size ? 1 : 0);
