// node --test tests/b/order.check.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { openDev, SIZES, expectedAnswer, setAnswer, getAnswer, submit, readResult, smallTargets, pageScroll, leftovers } from './mount.mjs';

const json = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const { cases } = await json('../../data/cases/cache-aside.json');
const LONG = 'aside-read-update-read-read';

async function withDev(options, fn) {
  const dev = await openDev({ t: 'order', f: 'cache-aside', ...options });
  try {
    await fn(dev.page);
    assert.deepEqual(dev.errors, []);
  } finally {
    await dev.close();
  }
}

const tile = (id) => `.sm-order-tray [data-tile="${id}"]`;
const stop = (n) => `.sm-order-stop:nth-child(${n}) > button`;
const count = (page, sel) => page.locator(sel).count();
const placed = async (page) => (await getAnswer(page)).parts;

async function drag(page, from, to) {
  const a = await page.locator(from).boundingBox();
  const b = await page.locator(to).boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
  await page.mouse.up();
}

// Tab between groups, arrows inside one
async function keyTo(page, sel) {
  for (let i = 0; i < 60; i += 1) {
    const where = await page.evaluate((s) => {
      const now = document.activeElement;
      if (now?.matches(s)) return 'there';
      return now?.closest('[data-group], .sm-play-line')?.querySelector(`${s}:not(:disabled)`) ? 'group' : 'away';
    }, sel);
    if (where === 'there') return;
    await page.keyboard.press(where === 'group' ? 'ArrowRight' : 'Tab');
  }
  throw new Error(`keyboard cannot reach ${sel}`);
}

test('every case: the key is accepted once, shows no cross, and reads back unchanged', async () => {
  assert.equal(cases.length, 8);
  for (const size of Object.keys(SIZES)) {
    for (const { id } of cases) {
      await withDev({ c: id, size }, async (page) => {
        const key = await expectedAnswer(page);
        await setAnswer(page, key);
        assert.deepEqual(await getAnswer(page), key);
        await submit(page);
        await submit(page);
        const { submits, correct } = await readResult(page);
        assert.deepEqual(submits, [key], id);
        assert.equal(correct, true, id);
        assert.equal(await count(page, '.sm-order-wrong, .sm-order-missed'), 0, id);
        assert.equal(await count(page, '.sm-play-mark[aria-label="Wrong"]'), 0, id);
      });
    }
  }
});

test('pointer only: taps, a drag between two tiles, a move and both ways of taking out', async () => {
  for (const size of Object.keys(SIZES)) {
    await withDev({ c: LONG, size }, async (page) => {
      const key = await expectedAnswer(page);
      // part 1: leave the second step out, then drag it in between
      const [first, second, ...rest] = key.parts[0];
      for (const id of [first, ...rest]) await page.click(tile(id));
      await drag(page, tile(second), stop(2));
      assert.deepEqual((await placed(page))[0], key.parts[0]);
      // a distractor, taken out by a drag to the tray; then one by tap and tap
      await page.click(tile('write-cache'));
      await drag(page, stop(5), '.sm-order-tray');
      await page.click(tile('write-cache'));
      await page.click(stop(5));
      await page.click(tile('write-cache'));
      assert.deepEqual((await placed(page))[0], key.parts[0]);
      // a move by tap and tap, and back by drag
      await page.click(stop(1));
      await page.click(stop(3));
      assert.notDeepEqual((await placed(page))[0], key.parts[0]);
      await drag(page, stop(3), stop(1));
      assert.deepEqual((await placed(page))[0], key.parts[0]);
      // Undo takes back the last move
      await page.click(tile('write-cache'));
      await page.click('.sm-play-undo');
      for (let i = 1; i < key.parts.length; i += 1) {
        await page.click(`.sm-play-stop >> nth=${i}`);
        for (const id of key.parts[i]) await page.click(tile(id));
      }
      if (key.flags.cachedAtEnd) await page.click('.sm-play-flag');
      await page.click('.sm-play-run', { force: true }); // aria-disabled, still pressable
      const { submits, correct } = await readResult(page);
      assert.deepEqual(submits, [key]);
      assert.equal(correct, true);
    });
  }
});

test('keyboard only', async () => {
  for (const size of Object.keys(SIZES)) {
    await withDev({ c: LONG, size }, async (page) => {
      const key = await expectedAnswer(page);
      const enter = async (sel) => { await keyTo(page, sel); await page.keyboard.press('Enter'); };
      for (let i = 0; i < key.parts.length; i += 1) {
        await keyTo(page, `.sm-play-stop:nth-child(${i + 1})`);
        // second step first, then moved down with the keys
        const [a, b, ...rest] = key.parts[i];
        for (const id of [b, a, ...rest]) await enter(tile(id));
        await enter(stop(2));
        await enter(stop(1));
        // a distractor out again: once by Backspace, once through its empty spot
        await enter(tile('write-cache'));
        await page.keyboard.press('Backspace');
        await enter(tile('write-cache'));
        await enter(stop(key.parts[i].length + 1));
        await enter(tile('write-cache'));
        assert.equal(await page.evaluate(() => document.activeElement.dataset.tile), 'write-cache');
        assert.deepEqual((await placed(page))[i], key.parts[i]);
      }
      if (key.flags.cachedAtEnd) await enter('.sm-play-flag');
      await enter('.sm-play-run');
      const { correct } = await readResult(page);
      assert.equal(correct, true);
    });
  }
});

test('write-through update is right in both orders', async () => {
  for (const order of [['write-store', 'write-cache'], ['write-cache', 'write-store']]) {
    await withDev({ c: 'through-update' }, async (page) => {
      for (const id of order) await page.click(tile(id));
      await page.click('.sm-play-flag');
      await page.click('.sm-play-run', { force: true }); // aria-disabled, still pressable
      assert.equal((await readResult(page)).correct, true);
      assert.equal(await count(page, '.sm-order-right'), 2);
      assert.equal(await count(page, '.sm-order-wrong'), 0);
    });
  }
});

test('Run waits for every part and goes to the first empty one', async () => {
  await withDev({ c: 'aside-miss-then-hit' }, async (page) => {
    await page.click(tile('read-cache'));
    await page.click('.sm-play-run', { force: true }); // aria-disabled, still pressable
    assert.equal((await readResult(page)).submits.length, 0);
    assert.equal(await page.locator('.sm-play-stop >> nth=1').getAttribute('aria-current'), 'step');
    // the words name the empty part and the way back, whatever part 1 holds
    const words = 'Part 2 is still empty. You can go back to part 1 and change it.';
    assert.equal(await page.locator('.sm-play-note').textContent(), words);
    await page.waitForFunction((w) => document.querySelector('.sm-play-live').textContent === w, words);
    await page.click('.sm-play-stop >> nth=0');
    await page.click(tile('write-cache'));
    await page.click('.sm-play-run', { force: true });
    assert.equal(await page.locator('.sm-play-note').textContent(), words);
  });
});

async function layoutIsClean(page, label) {
  assert.deepEqual(await pageScroll(page), [], label);
  assert.deepEqual(await smallTargets(page), [], label);
  const overlaps = await page.evaluate(() => {
    const boxes = [...document.querySelectorAll('#host :is(button, .sm-order-chip, .sm-play-fact, .sm-play-ask)')]
      .map((el) => ({ el, box: el.getBoundingClientRect() }))
      .filter(({ box }) => box.width);
    return boxes.flatMap((a, i) => boxes.slice(i + 1)
      .filter((b) => a.box.left < b.box.right - 1 && b.box.left < a.box.right - 1 && a.box.top < b.box.bottom - 1 && b.box.top < a.box.bottom - 1)
      .map((b) => `${a.el.textContent} over ${b.el.textContent}`));
  });
  assert.deepEqual(overlaps, [], label);
  // nothing scrolls or is cut off inside the screen either
  const cut = await page.evaluate(() => [...document.querySelectorAll('.sm-play-tray, .sm-play-work, .sm-order-track')]
    .filter((el) => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)
    .map((el) => `${el.className} ${el.scrollWidth}x${el.scrollHeight} in ${el.clientWidth}x${el.clientHeight}`));
  assert.deepEqual(cut, [], label);
}

test('layout at both sizes and at the smallest box, and destroy leaves nothing', async () => {
  // 390x704 and 1032x684 give the host the smallest box a template must fit (358x620, 1000x600)
  const sizes = [...Object.values(SIZES), { width: 390, height: 704 }, { width: 1032, height: 684 }];
  for (const [f, c] of [['cache-aside', 'aside-read-hit'], ['cache-aside', LONG], ['order-seed', undefined]]) {
    await withDev({ f, c }, async (page) => {
      for (const size of sizes) {
        await page.setViewportSize(size);
        const at = `${f} ${c} ${size.width}x${size.height}`;
        const all = await page.evaluate(() => [...document.querySelectorAll('.sm-order-tray > button')].map((b) => b.dataset.tile));
        const key = await expectedAnswer(page);
        const answer = (ids) => ({ parts: key.parts.map(() => ids), flags: key.flags });
        await setAnswer(page, answer([]));
        await layoutIsClean(page, `${at} empty`);
        await setAnswer(page, answer(all));
        await layoutIsClean(page, `${at} full`);
      }
      await page.evaluate(() => window.__dev.handle.reveal(window.__dev.expected));
      await layoutIsClean(page, `${f} ${c} revealed`);
      assert.deepEqual(await leftovers(page), []);
    });
  }
});

test('reveal marks the wrong and the missed, by place or by membership', async () => {
  for (const size of Object.keys(SIZES)) {
    await withDev({ c: 'aside-read-miss', size }, async (page) => {
      await setAnswer(page, { parts: [['read-store', 'read-cache', 'return']], flags: { cachedAtEnd: false } });
      await submit(page);
      assert.equal((await readResult(page)).correct, false);
      assert.equal(await count(page, '.sm-order-wrong'), 3);
      assert.deepEqual(await page.locator('.sm-order-missed .sm-order-label').allTextContents(), ['Add to cache']);
      assert.equal(await count(page, '.sm-order-chip'), 4);
      assert.equal(await count(page, '.sm-play-flag .sm-play-mark[aria-label="Wrong"]'), 1);
      assert.equal(await count(page, '.sm-order-open'), 0);
      await layoutIsClean(page, `wrong reveal ${size}`);
    });
    await withDev({ c: 'through-update', size }, async (page) => {
      await setAnswer(page, { parts: [['write-cache', 'invalidate-cache']], flags: { cachedAtEnd: true } });
      await submit(page);
      assert.equal(await count(page, '.sm-order-right'), 1);
      assert.equal(await count(page, '.sm-order-wrong'), 1);
      assert.deepEqual(await page.locator('.sm-order-missed .sm-order-label').allTextContents(), ['Write store']);
    });
  }
});

test('verdicts land on the real part stops, and a used tile is no longer a source', async () => {
  for (const size of Object.keys(SIZES)) {
    await withDev({ c: LONG, size }, async (page) => {
      await page.click(tile('read-cache'));
      assert.equal(await count(page, '.sm-order-used.sm-play-source'), 0);
      const stops = () => page.locator('.sm-play-stop').evaluateAll((els) => els.map((el) => [el.querySelector('.sm-play-ring').textContent, el.querySelector('.sm-play-mark')?.getAttribute('aria-label'), el.getAttribute('aria-label').split(', ').at(-1)]));
      await page.evaluate(() => window.__dev.handle.reveal(undefined, { correct: false, parts: [true, false, true, false] }));
      assert.deepEqual(await stops(), [['1', 'Right', 'Right'], ['2', 'Wrong', 'Wrong'], ['3', 'Right', 'Right'], ['4', 'Wrong', 'Wrong']]);
      assert.equal(await count(page, '.sm-order-key-list'), 0);
      await smallTargets(page);
      assert.deepEqual(await pageScroll(page), []);
    });
    await withDev({ c: LONG, size }, async (page) => {
      await setAnswer(page, await expectedAnswer(page));
      await submit(page);
      assert.equal(await count(page, '.sm-play-stop .sm-play-mark[aria-label="Right"]'), 4);
      assert.match(await page.locator('.sm-play-stop >> nth=0').getAttribute('aria-label'), /Right$/);
    });
  }
});

test('right order: the place is ringed and apart from the tile, and a sign says when there is more', async () => {
  const dev = await openDev({ t: 'order', f: 'cache-aside' });
  try {
    await dev.page.setViewportSize({ width: 358, height: 620 });
    const url = new URL(dev.page.url());
    url.search = new URLSearchParams({ t: 'order', f: 'log-repair', real: '1' });
    await dev.page.goto(url.href);
    await dev.page.waitForFunction(() => window.__dev?.handle, null, { timeout: 5000 });
    // no card is cut in the tray; what is hidden is the board under it, and the sign on the tray's edge says so
    const cut = await dev.page.evaluate(() => { const t = document.querySelector('#host .sm-play-tray'); return t.scrollHeight - t.clientHeight; });
    assert.ok(cut <= 1 || await dev.page.locator('#host .sm-play-tray.has-more').count(), `${cut} px of cards hidden without a word`);
    assert.equal(await dev.page.locator('#host .sm-play-run.has-below').count(), 1);
    await dev.page.evaluate(() => {
      const key = window.__dev.expected;
      window.__dev.handle.setAnswer({ ...key, parts: key.parts.map((walk) => [...walk].reverse()) });
      window.__dev.handle.submit();
    });
    const rings = dev.page.locator('.sm-order-key-list b.sm-order-ring[aria-hidden="true"]');
    assert.equal(await rings.count(), await dev.page.locator('.sm-order-key-list li').count());
    assert.ok(await rings.count() > 1);
  } finally { await dev.close(); }
});
