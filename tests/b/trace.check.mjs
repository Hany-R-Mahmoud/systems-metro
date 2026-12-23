// Mount check of the `trace` template. `SHOTS=<dir> node --test tests/b/trace.check.mjs` also writes screenshots.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { openDev, SIZES, expectedAnswer, setAnswer, getAnswer, submit, readResult, smallTargets, pageScroll, leftovers } from './mount.mjs';
import { solve as solveRead } from './views/trace-cache-read.solve.js';
import { solve as solveLookup } from './views/trace-lookup.solve.js';

const CASES = [
  { f: 'trace-cache-read', c: 'read-hit', wrong: ['app', 'store'], want: (s) => s.path, solve: solveRead, input: { cached: true } },
  { f: 'trace-cache-read', c: 'read-miss', wrong: ['app', 'cache', 'app', 'cache', 'app'], want: (s) => s.path, solve: solveRead, input: { cached: false } },
  { f: 'trace-lookup', c: 'new-name', wrong: { parts: [['browser', 'resolver', 'tld', 'resolver', 'browser', 'site'], ['browser', 'site']] }, want: (s) => ({ parts: s.paths }), solve: solveLookup, input: {} },
];
const walksOf = (answer) => answer.parts ?? [answer];

async function withPage({ f, c }, size, run) {
  const dev = await openDev({ t: 'trace', f, c, size });
  try {
    await run(dev.page);
    assert.deepEqual(dev.errors, []);
  } finally {
    await dev.close();
  }
}

const node = (page, id) => page.locator(`#host .sm-board-node[data-id="${id}"]`);
const stop = (page, i) => page.locator('#host .sm-play-stop').nth(i);
const crosses = (page) => page.locator('#host .sm-trace-walks .sm-play-mark[aria-label="Wrong"]').count();
const said = (page, pattern) => page.waitForFunction((p) => new RegExp(p).test(document.querySelector('.sm-play-live').textContent), pattern);

/** Buttons that cover each other, and the walk rows running into the board. */
const overlaps = (page) => page.evaluate(() => {
  const boxes = [...document.querySelectorAll('#host button, #host .sm-play-walks, #host .sm-trace-walks, #host .sm-play-work')]
    .filter((el) => el.checkVisibility({ visibilityProperty: true }))
    .map((el) => ({ el, r: el.getBoundingClientRect() }));
  const out = [];
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
    if (a.el.contains(b.el) || b.el.contains(a.el)) return;
    if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1) out.push(`${a.el.className} / ${b.el.className}`);
  }));
  return out;
});

async function tabTo(page, selector) {
  for (let i = 0; i < 30; i++) {
    if (await page.evaluate((s) => document.activeElement.matches(s), selector)) return;
    await page.keyboard.press('Tab');
  }
  assert.fail(`Tab never reached ${selector}`);
}

// the board's arrows are spatial: head for the target, and don't try the same key twice from one node
async function arrowTo(page, id) {
  const tried = new Set();
  for (let i = 0; i < 30; i++) {
    const { at, keys } = await page.evaluate((to) => {
      const from = document.activeElement;
      const centre = (el) => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
      const [ax, ay] = centre(from);
      const [bx, by] = centre(document.querySelector(`.sm-board-node[data-id="${to}"]`));
      const x = bx > ax ? ['ArrowRight', 'ArrowLeft'] : ['ArrowLeft', 'ArrowRight'];
      const y = by > ay ? ['ArrowDown', 'ArrowUp'] : ['ArrowUp', 'ArrowDown'];
      const [first, second] = Math.abs(bx - ax) > Math.abs(by - ay) ? [x, y] : [y, x];
      return { at: from.dataset.id, keys: [first[0], second[0], second[1], first[1]] };
    }, id);
    if (at === id) return;
    const key = keys.find((k) => !tried.has(`${at} ${k}`)) ?? keys[i % 4];
    tried.add(`${at} ${key}`);
    await page.keyboard.press(key);
  }
  assert.fail(`arrows never reached ${id}`);
}

for (const size of Object.keys(SIZES)) {
  for (const spec of CASES) {
    const label = `${spec.f} ${spec.c} ${size}`;

    test(`${label}: set and submit`, () => withPage(spec, size, async (page) => {
      const want = await expectedAnswer(page);
      assert.deepEqual(want, spec.want(spec.solve(spec.input)), 'view file and solve module agree');
      await setAnswer(page, want);
      assert.deepEqual(await getAnswer(page), want);
      await submit(page);
      await submit(page);
      const { submits, correct } = await readResult(page);
      assert.deepEqual(submits, [want]);
      assert.equal(correct, true);
      assert.equal(await crosses(page), 0);
      assert.deepEqual(await pageScroll(page), []);
    }));

    test(`${label}: pointer only, tap and drag`, () => withPage(spec, size, async (page) => {
      const want = await expectedAnswer(page);
      for (const [i, walk] of walksOf(want).entries()) {
        if (i) await stop(page, i).click();
        const from = await node(page, walk[0]).boundingBox();
        const to = await node(page, walk[1]).boundingBox();
        await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
        await page.mouse.down();
        await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 });
        if (process.env.SHOTS && !i) await page.screenshot({ path: `${process.env.SHOTS}/${spec.c}-${size}-drag.png` });
        await page.mouse.up();
        for (const id of walk.slice(2)) await node(page, id).click();
      }
      await page.locator('#host .sm-play-run').click();
      const { submits, correct } = await readResult(page);
      assert.deepEqual(submits, [want]);
      assert.equal(correct, true);
    }));

    test(`${label}: keyboard only`, () => withPage(spec, size, async (page) => {
      const want = await expectedAnswer(page);
      for (const [i, walk] of walksOf(want).entries()) {
        if (i) {
          await tabTo(page, '.sm-play-stop');
          await page.keyboard.press('ArrowRight');
        }
        await tabTo(page, '.sm-board-node');
        for (const id of walk.slice(1)) {
          await arrowTo(page, id);
          await page.keyboard.press('Enter');
        }
      }
      await tabTo(page, '.sm-play-run');
      await page.keyboard.press('Enter');
      const { submits, correct } = await readResult(page);
      assert.deepEqual(submits, [want]);
      assert.equal(correct, true);
    }));

    test(`${label}: layout, wrong answer and reveal`, () => withPage(spec, size, async (page) => {
      const want = await expectedAnswer(page);
      const dir = process.env.SHOTS;
      const shot = async (when) => {
        if (!dir) return;
        await mkdir(dir, { recursive: true });
        await page.screenshot({ path: `${dir}/${spec.c}-${size}-${when}.png` });
      };
      const clean = async () => {
        assert.deepEqual(await pageScroll(page), []);
        assert.deepEqual(await smallTargets(page), []);
        assert.deepEqual(await overlaps(page), []);
      };
      await clean();
      await shot('1-start');
      await setAnswer(page, spec.wrong);
      await clean();
      await shot('2-walked');
      await submit(page);
      assert.equal((await readResult(page)).correct, false);
      assert.equal(await crosses(page), 1);
      assert.ok(await page.locator('#host .sm-trace-stop.is-missed').count() > 0);
      assert.ok(await page.locator('#host .sm-board-node .sm-board-mark[data-mark="wrong"]').count() > 0);
      await clean();
      await shot('3-reveal');
      assert.deepEqual(await leftovers(page), []);
    }));
  }

  test(`a long walk, then reveal without expected ${size}`, () => withPage(CASES[2], size, async (page) => {
    const walk = ['browser', 'resolver', 'root', 'resolver', 'tld', 'resolver', 'auth', 'resolver', 'browser', 'site'];
    await setAnswer(page, { parts: [walk, ['browser', 'resolver']] });
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/trace-lookup-long-${size}.png` });
    assert.deepEqual(await pageScroll(page), []);
    await page.evaluate(() => window.__dev.handle.reveal(undefined, { correct: false }));
    assert.equal(await page.locator('.sm-play-verdict').textContent(), 'Wrong');
    assert.equal(await page.locator('.sm-board-node[aria-disabled="true"].is-locked').count(), 6);
  }));

  test(`moves that are refused, undo and Backspace ${size}`, () => withPage(CASES[2], size, async (page) => {
    const walk = async () => (await getAnswer(page)).parts[0];
    await page.locator('#host .sm-play-run').click({ force: true }); // aria-disabled, but it still answers
    await said(page, 'Part 1 is still empty');
    await node(page, 'root').click();
    await said(page, "can't go from Browser to Root server");
    assert.deepEqual(await walk(), ['browser']);
    await node(page, 'site').click();
    await node(page, 'browser').click();
    await said(page, "can't go from Website to Browser");
    assert.deepEqual(await walk(), ['browser', 'site']);
    await page.locator('#host .sm-play-undo').click();
    assert.deepEqual(await walk(), ['browser']);
    await node(page, 'resolver').click();
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Backspace');
    assert.deepEqual(await walk(), ['browser']);
  }));
}

// Real family: every badge is inside the board, on no other badge, and only one line runs under it.
test('badges on real walks are whole and each belongs to one line', async () => {
  for (const viewport of [SIZES.phone, { width: 358, height: 620 }]) {
    const dev = await openDev({ t: 'trace', f: 'trace-cache-read' });
    try {
      const { page } = dev;
      await page.setViewportSize(viewport);
      for (const [f, c] of [['code-flow', 'cf-code-used'], ['code-flow', 'cf-refresh-refused'], ['webhook-retry', 'webhook-retry-lost-then-down']]) {
        await page.goto(new URL(`page.html?real=1&t=trace&f=${f}&c=${c}`, page.url()).href);
        await page.waitForFunction(() => window.__dev?.handle);
        const faults = await page.evaluate(() => {
          window.__dev.handle.setAnswer(window.__dev.expected);
          const board = document.querySelector('#host .sm-board');
          const frame = board.getBoundingClientRect();
          const wires = [...board.querySelectorAll('path.sm-board-link')];
          const pills = [...board.querySelectorAll('.sm-board-step')].map((el) => [el.textContent, el.getBoundingClientRect()]);
          return pills.flatMap(([name, r], i) => {
            const out = [];
            if (r.left < frame.left - 0.5 || r.right > frame.right + 0.5 || r.top < frame.top - 0.5 || r.bottom > frame.bottom + 0.5) out.push(`${name} cut off`);
            if (pills.slice(i + 1).some(([, s]) => r.left < s.right && r.right > s.left && r.top < s.bottom && r.bottom > s.top)) out.push(`${name} on another badge`);
            const under = wires.filter((path) => {
              for (let at = 0; at <= path.getTotalLength(); at += 2) {
                const p = path.getPointAtLength(at);
                if (p.x > r.left - frame.left && p.x < r.right - frame.left && p.y > r.top - frame.top && p.y < r.bottom - frame.top) return true;
              }
              return false;
            });
            if (under.length > 1) out.push(`${name} over ${under.length} lines`);
            return out;
          });
        });
        assert.deepEqual(faults, [], `${c} ${viewport.width}`);
      }
    } finally { await dev.close(); }
  }
});
