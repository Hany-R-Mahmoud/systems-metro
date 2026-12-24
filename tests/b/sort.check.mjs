// Mount check of the `sort` template. `SHOTS=<dir> node --test tests/b/sort.check.mjs` also writes screenshots.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { openDev, SIZES, expectedAnswer, setAnswer, getAnswer, submit, readResult, smallTargets, pageScroll, leftovers } from './mount.mjs';
import { solve as solveTwo } from './views/sort-two.solve.js';
import { solve as solveFive } from './views/sort-five.solve.js';

const CASES = [
  { f: 'sort-two', c: 'retry', bins: ['safe', 'unsafe'], want: solveTwo().bins },
  { f: 'sort-five', c: 'rush', bins: ['edge', 'store', 'queue', 'worker', 'refuse'], want: { parts: solveFive().parts } },
];
const partsOf = (answer) => answer.parts ?? [answer];
const wrap = (spec, parts) => (spec.want.parts ? { parts } : parts[0]);
/** every item moved one bin along, so all are wrong */
const allWrong = (spec) => wrap(spec, partsOf(spec.want).map((p) => Object.fromEntries(
  Object.entries(p).map(([id, bin]) => [id, spec.bins[(spec.bins.indexOf(bin) + 1) % spec.bins.length]]),
)));
const heaped = (spec) => wrap(spec, partsOf(spec.want).map((p) => Object.fromEntries(Object.keys(p).map((id) => [id, spec.bins[0]]))));
const firstHalf = (spec) => wrap(spec, partsOf(spec.want).map((p) => Object.fromEntries(Object.entries(p).slice(0, Object.keys(p).length / 2))));

async function withPage({ f, c }, size, run) {
  const dev = await openDev({ t: 'sort', f, c, size });
  try {
    await run(dev.page);
    assert.deepEqual(dev.errors, []);
  } finally {
    await dev.close();
  }
}

const item = (page, id) => page.locator(`#host .sm-sort-item[data-item="${id}"]`);
const bin = (page, id) => page.locator(`#host .sm-sort-bin[data-bin="${id}"]`);
const stop = (page, i) => page.locator('#host .sm-play-stop').nth(i);
const count = (page, selector) => page.locator(`#host ${selector}`).count();

async function drag(page, from, to) {
  const a = await from.boundingBox();
  const b = await to.boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
  await page.mouse.up();
}

/** Buttons that cover each other, a bin running into another, and text wider or taller than its button. */
const overlaps = (page) => page.evaluate(() => {
  const shown = [...document.querySelectorAll('#host button, #host .sm-sort-bin, #host .sm-sort-tray, #host .sm-play-head')]
    .filter((el) => el.checkVisibility({ visibilityProperty: true }))
    .map((el) => ({ el, r: el.getBoundingClientRect() }));
  const out = [];
  // the tray that sticks at the foot lies over what scrolls under it, as Run does
  const stuck = (el) => { const tray = el.closest('.sm-play-tray'); return Boolean(tray) && getComputedStyle(tray).position === 'sticky'; };
  shown.forEach((a, i) => shown.slice(i + 1).forEach((b) => {
    if (a.el.contains(b.el) || b.el.contains(a.el) || stuck(a.el) !== stuck(b.el)) return;
    if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1) out.push(`${a.el.className} ${a.el.textContent.slice(0, 20)} / ${b.el.className} ${b.el.textContent.slice(0, 20)}`);
  }));
  for (const { el } of shown) {
    if (el.matches('button') && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) out.push(`overflows ${el.textContent}`);
  }
  return out;
});
/** Bins that had to scroll. */
const scrolling = (page) => page.evaluate(() => [...document.querySelectorAll('#host .sm-sort-inside')]
  .filter((el) => el.scrollHeight > el.clientHeight + 1).map((el) => el.getAttribute('aria-label')));

async function clean(page, what) {
  assert.deepEqual(await overlaps(page), [], `overlap ${what}`);
  assert.deepEqual(await smallTargets(page), [], `small targets ${what}`);
  assert.deepEqual(await pageScroll(page), [], `scroll ${what}`);
  assert.deepEqual(await scrolling(page), [], `bin scroll ${what}`);
}

async function tabTo(page, selector) {
  for (let i = 0; i < 40; i++) {
    if (await page.evaluate((s) => document.activeElement.matches(s), selector)) return;
    await page.keyboard.press('Tab');
  }
  assert.fail(`Tab never reached ${selector}`);
}
async function arrowTo(page, selector) {
  for (let i = 0; i < 10; i++) {
    if (await page.evaluate((s) => document.activeElement.matches(s) || document.activeElement.closest(s) !== null, selector)) return;
    await page.keyboard.press('ArrowRight');
  }
  assert.fail(`arrows never reached ${selector}`);
}

for (const size of Object.keys(SIZES)) {
  for (const spec of CASES) {
    const label = `${spec.f} ${size}`;

    test(`${label}: set and submit`, () => withPage(spec, size, async (page) => {
      const want = await expectedAnswer(page);
      assert.deepEqual(want, spec.want, 'view file and solve module agree');
      await setAnswer(page, want);
      assert.deepEqual(await getAnswer(page), want);
      await submit(page);
      await submit(page);
      assert.deepEqual(await readResult(page), { submits: [want], correct: true });
      assert.equal(await count(page, '.sm-play-mark[aria-label="Wrong"]'), 0);
      assert.ok(await count(page, '.sm-play-mark[aria-label="Right"]'));
    }));

    test(`${label}: pointer only`, () => withPage(spec, size, async (page) => {
      for (const [p, key] of partsOf(spec.want).entries()) {
        if (p) await stop(page, p).click();
        const [[first, firstBin], ...rest] = Object.entries(key);
        // into a wrong bin, back to the tray, then where it belongs
        await drag(page, item(page, first), bin(page, spec.bins.find((b) => b !== firstBin)));
        await drag(page, item(page, first), page.locator('#host .sm-sort-home'));
        assert.equal(await page.locator(`#host .sm-sort-tray [data-item="${first}"]`).count(), 1);
        await drag(page, item(page, first), bin(page, firstBin));
        for (const [i, [id, to]] of rest.entries()) {
          if (i % 2) await drag(page, item(page, id), bin(page, to));
          else {
            await item(page, id).click();
            await bin(page, to).locator('.sm-sort-sign').click();
          }
        }
      }
      await page.locator('#host .sm-play-run').click();
      assert.deepEqual(await readResult(page), { submits: [spec.want], correct: true });
    }));

    test(`${label}: keyboard only`, () => withPage(spec, size, async (page) => {
      for (const [p, key] of partsOf(spec.want).entries()) {
        if (p) {
          await tabTo(page, '.sm-play-stop');
          await page.keyboard.press('ArrowRight');
        }
        for (const [n, [id, to]] of Object.entries(key).entries()) {
          await tabTo(page, '.sm-sort-tray .sm-sort-item');
          await arrowTo(page, `[data-item="${id}"]`);
          await page.keyboard.press('Enter');
          await tabTo(page, '.sm-sort-sign');
          await arrowTo(page, `[data-bin="${to}"]`);
          await page.keyboard.press('Enter');
          assert.equal(await page.evaluate(() => document.activeElement !== document.body), true, 'focus kept');
          if (n) continue;
          // take it back with Backspace, put it away again, then by the tray button
          await page.keyboard.press('Backspace');
          assert.equal(await page.locator(`#host .sm-sort-tray [data-item="${id}"]`).count(), 1);
          await tabTo(page, '.sm-sort-tray .sm-sort-item');
          await arrowTo(page, `[data-item="${id}"]`);
          await page.keyboard.press('Space');
          await tabTo(page, '.sm-sort-sign');
          await arrowTo(page, `[data-bin="${to}"]`);
          await page.keyboard.press('Space');
          await tabTo(page, `[data-item="${id}"]`);
          await page.keyboard.press('Enter');
          await tabTo(page, '.sm-sort-home');
          await page.keyboard.press('Escape');
          assert.equal(await page.evaluate(() => document.activeElement.dataset.item), id, 'focus back on the item');
          await page.keyboard.press('Enter');
          await tabTo(page, '.sm-sort-home');
          await page.keyboard.press('Enter');
          assert.equal(await page.evaluate(() => document.activeElement.dataset.item), id, 'focus follows to the tray');
          await page.keyboard.press('Enter');
          await tabTo(page, '.sm-sort-sign');
          await arrowTo(page, `[data-bin="${to}"]`);
          await page.keyboard.press('Enter');
        }
      }
      await tabTo(page, '.sm-play-run');
      await page.keyboard.press('Enter');
      assert.deepEqual(await readResult(page), { submits: [spec.want], correct: true });
    }));

    test(`${label}: layout, run not ready, reveal`, () => withPage(spec, size, async (page) => {
      const shots = process.env.SHOTS;
      if (shots) await mkdir(shots, { recursive: true });
      const shot = async (name) => shots && page.screenshot({ path: `${shots}/${spec.f}-${size}-${name}.png` });

      await shot('start');
      await clean(page, 'at start');
      await page.locator('#host .sm-play-run').click({ force: true });
      assert.deepEqual((await readResult(page)).submits, []);
      assert.match(await page.locator('#host .sm-play-note').textContent(), /^(Put every item into a bin first\.|Part 1 is still empty\.)$/);
      await setAnswer(page, firstHalf(spec));
      await shot('half');
      await clean(page, 'half played');
      await item(page, Object.keys(partsOf(spec.want)[0])[0]).click();
      await shot('holding');
      await clean(page, 'holding');
      await page.keyboard.press('Escape');
      await setAnswer(page, heaped(spec));
      await shot('heaped');
      await clean(page, 'all in one bin');

      const wrong = allWrong(spec);
      await setAnswer(page, wrong);
      await submit(page);
      assert.equal((await readResult(page)).correct, false);
      const n = Object.keys(partsOf(spec.want)[0]).length;
      assert.equal(await count(page, '.sm-sort-item .sm-play-mark[aria-label="Wrong"]'), n);
      assert.equal(await count(page, '.sm-play-stop .sm-play-mark[aria-label="Wrong"]'), Object.keys(spec.want.parts ?? []).length, 'every part stop is judged');
      assert.equal(await count(page, '.sm-sort-item small'), n, 'every wrong item names its bin');
      await shot('reveal');
      await clean(page, 'revealed');

      await setAnswer(page, heaped(spec));
      await shot('reveal-heaped');
      assert.deepEqual(await overlaps(page), [], 'overlap revealed, all in one bin');
      assert.deepEqual(await pageScroll(page), []);
      assert.deepEqual(await scrolling(page), []);

      assert.deepEqual(await leftovers(page), []);
    }));
  }
}

test('reveal without a key marks the whole part', () => withPage(CASES[0], 'phone', async (page) => {
  await setAnswer(page, CASES[0].want);
  await page.evaluate(() => window.__dev.handle.reveal(undefined, { correct: false }));
  assert.equal(await count(page, '.sm-play-mark[aria-label="Wrong"]'), 1);
}));

test('the smallest phone area: every bin can be scrolled above the tray', () => withPage(CASES[1], 'phone', async (page) => {
  await page.setViewportSize({ width: 390, height: 704 }); // 620 px for the template
  const bad = await page.evaluate(() => {
    const screen = document.querySelector('#host .sm-play');
    screen.scrollTop = screen.scrollHeight; // the tray sticks at the foot: the bins scroll by above it
    const tray = document.querySelector('#host .sm-play-tray').getBoundingClientRect();
    const run = document.querySelector('#host .sm-play-run').getBoundingClientRect();
    if (run.bottom > innerHeight || document.documentElement.scrollHeight > innerHeight) return ['page or Run'];
    return [...document.querySelectorAll('#host .sm-sort-bin')].filter((el) => el.getBoundingClientRect().bottom > tray.top).map((el) => el.dataset.bin);
  });
  assert.deepEqual(bad, []);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/sort-five-short.png` });
}));

/** A finger on a card, moved by (dx, dy) in steps and lifted. */
async function finger(page, card, dx, dy) {
  const box = await page.locator(card).first().boundingBox();
  const touch = await page.context().newCDPSession(page);
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const send = (type, at) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] });
  await send('touchStart', { x, y });
  for (let i = 1; i <= 8; i++) await send('touchMove', { x: x + (dx * i) / 8, y: y + (dy * i) / 8 });
  await send('touchEnd');
  await touch.detach();
}

test('a sort tray with more cards than fit says so and scrolls by a swipe', async () => {
  const dev = await openDev({ t: 'sort', f: 'sort-two' });
  try {
    // so short that half the screen can't hold the eight cards: the tray is otherwise as high as they are
    const context = await dev.page.context().browser().newContext({ viewport: { width: 358, height: 400 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    const url = new URL(dev.page.url());
    url.search = new URLSearchParams({ t: 'sort', f: 'bucket-gate', real: '1' });
    await page.goto(url.href);
    await page.waitForFunction(() => window.__dev?.handle, null, { timeout: 5000 });
    const tray = page.locator('#host .sm-play-tray');
    await tray.scrollIntoViewIfNeeded();
    assert.equal(await page.locator('#host .sm-play-tray.has-more').count(), 1);
    await finger(page, '#host .sm-play-tray [data-ga-action^="item:"]', 0, -60);
    await page.waitForFunction(() => document.querySelector('#host .sm-play-tray').scrollTop > 0);
    assert.equal(await page.locator('.sm-play-picked').count(), 0, 'the swipe picked nothing');
  } finally { await dev.close(); }
});
