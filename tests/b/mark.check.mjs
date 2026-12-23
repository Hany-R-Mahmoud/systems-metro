// Mount check of the mark template. SHOTS=<dir> also writes screenshots.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { SIZES, expectedAnswer, getAnswer, leftovers, openDev, pageScroll, readResult, setAnswer, smallTargets, submit } from './mount.mjs';

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const ids = (f) => read(`../../content/families/${f}/cases.json`).cases.map((x) => x.id);
const SHOTS = process.env.SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

async function open(dev, f, c) {
  const url = new URL(dev.page.url());
  url.search = new URLSearchParams({ t: 'mark', f, c });
  await dev.page.goto(url.href);
  await dev.page.waitForFunction(() => window.__dev?.handle, null, { timeout: 5000 });
}

// buttons that cover each other, after clipping by the boxes that scroll
const overlaps = (page) => page.evaluate(() => {
  const seen = [...document.querySelectorAll('#host button')].map((el) => {
    let { left, top, right, bottom } = el.getBoundingClientRect();
    for (let up = el.parentElement; up.id !== 'host'; up = up.parentElement) {
      if (getComputedStyle(up).overflow === 'visible') continue;
      const box = up.getBoundingClientRect();
      [left, top, right, bottom] = [Math.max(left, box.left), Math.max(top, box.top), Math.min(right, box.right), Math.min(bottom, box.bottom)];
    }
    return { el, left, top, right, bottom };
  }).filter((b) => b.right - b.left > 1 && b.bottom - b.top > 1);
  return seen.flatMap((a, i) => seen.slice(i + 1)
    .filter((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)
    .map((b) => `${a.el.textContent} over ${b.el.textContent}`));
});

// `scrolls`: six trays may run on inside their own box; the page itself still may not scroll
async function clean(page, where, scrolls = false) {
  const stray = await pageScroll(page);
  assert.deepEqual(scrolls ? stray.filter((line) => !/sm-mark-/.test(line)) : stray, [], where);
  assert.deepEqual(await smallTargets(page), [], where);
  assert.deepEqual(await overlaps(page), [], where);
}

const src = (id) => `.sm-mark-card[data-src="${id}"]`;
const head = (p) => `.sm-mark-head[data-part="${p}"]`;
const node = (id) => `.sm-board-node[data-id="${id}"]`;

async function pointerPlay(page, key) {
  if (!key.parts) { for (const id of key) await page.click(node(id)); return; }
  for (const [p, list] of key.parts.entries()) {
    await page.click(head(p));
    for (const id of list) await page.click(src(id));
  }
}

async function tabTo(page, selector) {
  for (let i = 0; i < 60; i++) {
    if (await page.evaluate((s) => document.activeElement.matches(s), selector)) return;
    await page.keyboard.press('Tab');
  }
  assert.fail(`Tab never reached ${selector}`);
}

async function keyboardPlay(page, key) {
  if (!key.parts) {
    for (const id of key) {
      await tabTo(page, '.sm-board-node');
      for (let i = 0; i < 6 && !(await page.evaluate((s) => document.activeElement.matches(s), node(id))); i++) {
        await page.keyboard.press(i < 3 ? 'ArrowDown' : 'ArrowRight');
      }
      await tabTo(page, node(id));
      await page.keyboard.press('Enter');
    }
  } else {
    for (const [p, list] of key.parts.entries()) {
      if (key.parts.length > 1) {
        await tabTo(page, head(p));
        await page.keyboard.press('Enter');
      }
      for (const id of list) {
        await tabTo(page, '.sm-mark-card[data-src]');
        await page.keyboard.press('Home');
        for (let i = 0; i < 12 && !(await page.evaluate((s) => document.activeElement.matches(s), src(id))); i++) await page.keyboard.press('ArrowRight');
        await page.keyboard.press(p % 2 ? 'Space' : 'Enter');
      }
    }
  }
  await tabTo(page, '.sm-play-run');
  await page.keyboard.press('Enter');
}

async function judged(page, key, where) {
  const { submits, correct } = await readResult(page);
  assert.equal(submits.length, 1, where);
  assert.deepEqual(submits[0], key, where);
  assert.equal(correct, true, where);
  assert.equal(await page.locator('#host .sm-play-mark[aria-label="Wrong"], #host [data-mark="wrong"], #host [data-mark="missed"], .sm-mark-answer:visible').count(), 0, where);
}

for (const size of Object.keys(SIZES)) {
  for (const f of ['lru-evict', 'ttl-fresh']) {
    test(`${f}: every gold case judges right, ${size}`, async () => {
      const dev = await openDev({ t: 'mark', f, size });
      try {
        for (const c of ids(f)) {
          await open(dev, f, c);
          const key = await expectedAnswer(dev.page);
          await setAnswer(dev.page, key);
          assert.deepEqual(await getAnswer(dev.page), key, c);
          await clean(dev.page, c);
          await submit(dev.page);
          await submit(dev.page);
          await judged(dev.page, key, c);
          await clean(dev.page, c);
        }
        assert.deepEqual(await leftovers(dev.page), []);
        assert.deepEqual(dev.errors, []);
      } finally { await dev.close(); }
    });
  }

  test(`pointer and keyboard play, ${size}`, async () => {
    const dev = await openDev({ t: 'mark', f: 'lru-evict', size });
    try {
      for (const [f, c] of [['lru-evict', 'lru-02'], ['lru-evict', 'lru-06'], ['lru-evict', 'lru-10'], ['lru-two-trays', 'lru-06'], ['lru-two-trays', 'lru-10'], ['ttl-fresh', 'fresh-02'], ['ttl-fresh', 'fresh-04'], ['mark-big', 'big-1']]) {
        for (const [name, play] of [['pointer', pointerPlay], ['keyboard', keyboardPlay]]) {
          await open(dev, f, c);
          const key = await expectedAnswer(dev.page);
          await play(dev.page, key);
          if (key.flags?.safe) {
            if (name === 'pointer') await dev.page.click('[data-flag="safe"]');
            else { await setAnswer(dev.page, key); }
          }
          if (name === 'pointer') await dev.page.click('.sm-play-run');
          if (f === 'mark-big' && name === 'keyboard') continue; // the switch is the frame's own
          await judged(dev.page, key, `${c} ${name}`);
        }
      }
      assert.deepEqual(dev.errors, []);
    } finally { await dev.close(); }
  });

  test(`sequence slots, ${size}`, async () => {
    const dev = await openDev({ t: 'mark', f: 'lru-evict', c: 'lru-02', size });
    const slots = () => dev.page.locator('.sm-mark-slot').allTextContents();
    try {
      assert.deepEqual(await slots(), ['1'], 'one open place, however many keys leave');
      await dev.page.click(src('B'));
      assert.deepEqual(await slots(), ['2']);
      await open(dev, 'mark-big', 'big-1');
      const two = dev.page.locator('.sm-mark-tray:nth-child(4) .sm-mark-slot');
      assert.deepEqual(await two.allTextContents(), ['1', '2'], 'max draws numbered places');
    } finally { await dev.close(); }
  });

  test(`tray moves, ${size}`, async () => {
    const dev = await openDev({ t: 'mark', f: 'mark-big', size });
    const { page } = dev;
    const drag = async (from, to) => {
      const a = await page.locator(from).boundingBox();
      const b = await page.locator(to).boundingBox();
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await page.mouse.down();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 5 });
      await page.mouse.up();
    };
    const parts = async () => (await getAnswer(page)).parts;
    const tray = (p) => `.sm-mark-tray:nth-child(${p + 1})`;
    try {
      await clean(page, 'start');
      await drag(src('i1'), tray(1));
      await drag(src('i1'), tray(1));
      assert.deepEqual((await parts())[1], ['i1', 'i1'], 'repeat tray takes it twice, by drag');
      for (const id of ['i1', 'i2', 'i3']) await page.click(src(id));
      await page.click(src('i1'));
      assert.deepEqual((await parts())[0], ['i1', 'i2', 'i3'], 'no repeat');
      assert.equal(await page.locator(`${src('i1')}.is-used`).count(), 1);
      await drag('[data-in="0:2"]', '[data-in="0:0"]');
      assert.deepEqual((await parts())[0], ['i3', 'i1', 'i2'], 'reorder by drag');
      await page.focus('[data-in="0:0"]');
      await page.keyboard.press('Shift+ArrowRight');
      assert.deepEqual((await parts())[0], ['i1', 'i3', 'i2'], 'reorder by keyboard');
      await page.keyboard.press('Enter');
      assert.deepEqual((await parts())[0], ['i1', 'i2'], 'press takes out');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.in), '0:1', 'focus stays in the tray');
      await page.keyboard.press('Backspace');
      assert.deepEqual((await parts())[0], ['i1']);
      await page.click('.sm-play-undo');
      assert.deepEqual((await parts())[0], ['i1', 'i2']);
      await drag('[data-in="0:0"]', '.sm-mark-sources');
      assert.deepEqual((await parts())[0], ['i2'], 'drag back to the cards takes out');
      await page.click(head(2));
      await page.click(src('i4'));
      await page.click(src('i5'));
      assert.deepEqual((await parts())[2], ['i5'], 'max 1 moves the mark');
      await page.click(head(3));
      for (const id of ['i4', 'i5', 'i6']) await page.click(src(id));
      assert.deepEqual((await parts())[3], ['i4', 'i5'], 'full tray refuses');
      await clean(page, 'half played');
    } finally { await dev.close(); }
  });

  test(`reveal of a wrong answer, ${size}`, async () => {
    const dev = await openDev({ t: 'mark', f: 'lru-evict', size });
    const { page } = dev;
    const shot = (name) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}-${size}.png` });
    const wrong = () => page.locator('#host .sm-play-mark[aria-label="Wrong"], #host [data-mark="wrong"]').count();
    try {
      for (const [f, c, half, bad] of [
        ['lru-evict', 'lru-02', { parts: [['B']] }, { parts: [['A', 'B']] }],
        ['lru-evict', 'lru-06', { parts: [['A', 'B', 'C']] }, { parts: [['A', 'C', 'B', 'D', 'A', 'B', 'C']] }],
        ['lru-two-trays', 'lru-06', { parts: [['A', 'B', 'C'], ['B']] }, { parts: [['A', 'C', 'B'], ['A', 'B', 'D']] }],
        ['mark-room', 'room-2', { parts: [['B'], ['A']] }, { parts: [['A'], ['B', 'C']] }],
        ['mark-big', 'big-1', { parts: [['i2', 'i1'], ['i5'], ['i7'], [], ['i4'], []], flags: { safe: false } }, { parts: [['i1', 'i2', 'i3', 'i11'], ['i5', 'i5', 'i4'], ['i12'], ['i9'], ['i3', 'i4'], []], flags: { safe: false } }],
        ['ttl-fresh', 'fresh-04', ['cache'], ['cache']],
      ]) {
        await open(dev, f, c);
        await shot(`${c}-1-start`);
        await setAnswer(page, half);
        await clean(page, `${c} half`);
        await shot(`${c}-2-half`);
        await setAnswer(page, bad);
        await submit(page);
        assert.equal((await readResult(page)).correct, false, c);
        assert.ok(await wrong(), `${c} shows a cross`);
        assert.ok(await page.locator('#host [data-mark="missed"], .sm-mark-answer:visible').count(), `${c} shows what was missed`);
        await clean(page, `${c} reveal`, c === 'big-1');
        await shot(`${c}-3-reveal`);
      }
      assert.deepEqual(await leftovers(page), []);
      assert.deepEqual(dev.errors, []);
    } finally { await dev.close(); }
  });
}
