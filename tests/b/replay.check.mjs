// The replay after Run (docs/template-views.md section 8) on lru-02, played in mark. SHOTS=<folder> also takes screenshots.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkView } from './check-view.mjs';
import { checkFrames, endLine } from '../../systems-metro/game/src/play/replay.js';
import { openDev, pageScroll, SIZES, smallTargets } from './mount.mjs';

const folder = process.env.SHOTS;
if (folder) await mkdir(folder, { recursive: true });

test('check-view runs the family replay on the right and the empty answer', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'sm-replay-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await writeFile(join(dir, 'family.json'), await readFile(new URL('./views/lru-evict.json', import.meta.url)));
  await writeFile(join(dir, 'cases.json'), JSON.stringify({ cases: [{ id: 'x', capacity: 2, accesses: ['A', 'B', 'C'] }] }));
  await writeFile(join(dir, 'solve.js'), `export const solve = () => ({ evicted: ['A'] });
export const replay = (c, answer) => (answer.parts[0].length ? [{ holds: ['A'], note: 'ok' }] : [{ note: 'bad' }]);
`);
  assert.deepEqual(await checkView(dir), ['x: replay on an empty answer: lru-evict, frame 1: needs holds or board']);
});

test('board.links: pairs of known nodes', () => {
  const nodes = ['a', 'b', 'd'].map((id) => ({ id, piece: 'service', label: id.toUpperCase() }));
  const bound = { diagram: { nodes, links: [] } };
  const good = [{ board: { token: 'd', links: [['a', 'd'], ['d', 'b']], badges: { d: 'at 29' } }, note: 'D joins' }];
  assert.deepEqual(checkFrames(good, { bound })[0].board, good[0].board);
  const bad = (links) => () => checkFrames([{ board: { links }, note: 'x' }], { bound, name: 'ring' });
  assert.throws(bad([['a', 'z']]), /ring, frame 1: board names unknown node "z"/);
  for (const links of ['ad', ['a', 'd'], [['a']], [['a', 'b', 'd']], [['a', 2]]]) assert.throws(bad(links), /list of pairs/);
});

test('board.drop: only the diagram\'s own links', () => {
  const nodes = ['a', 'b', 'd'].map((id) => ({ id, piece: 'service', label: id.toUpperCase() }));
  const bound = { diagram: { nodes, links: [{ from: 'a', to: 'b' }] } };
  const board = { links: [['a', 'd'], ['d', 'b']], drop: [['a', 'b']] };
  assert.deepEqual(checkFrames([{ board, note: 'D joins' }], { bound })[0].board, board);
  const bad = (drop) => () => checkFrames([{ board: { drop }, note: 'x' }], { bound, name: 'ring' });
  assert.throws(bad([['a', 'b'], ['b', 'a']]), /ring, frame 1: board.drop: b to a is not a link of the diagram/);
  assert.throws(bad([['a', 'z']]), /a to z is not a link/);
  for (const drop of ['ab', ['a', 'b'], [['a']]]) assert.throws(bad(drop), /board.drop must be a list of pairs/);
});

test('room on the first frame, and the line that stays', () => {
  const bound = { replay: { room: 4, label: 'Buffer' }, items: [{ id: 'm1', label: 'M1' }] };
  const run = (frames) => checkFrames(frames, { bound });
  const two = run([{ room: 2, holds: ['m1', 'M2'], note: 'full' }, { holds: ['M2'], note: 'Idle: M9 waits' }]);
  assert.equal(endLine(two, bound), 'Buffer at the end: M2. Idle: M9 waits');
  assert.equal(endLine(run([{ holds: ['m1'], note: 'a' }, { holds: [], note: 'b' }]), bound), 'Buffer at the end: none. b');
  assert.equal(endLine([{ board: {}, note: 'only the note' }], bound), 'only the note');
  assert.throws(() => run([{ holds: ['A'], note: 'a' }, { room: 2, holds: ['A'], note: 'b' }]), /frame 2: room goes on the first frame only/);
  for (const room of [0, 5, 1.5, '2']) assert.throws(() => run([{ room, holds: [], note: 'a' }]), /frame 1: room .* is not a whole number/);
  assert.throws(() => run([{ room: 1, holds: ['A'], note: 'a' }, { holds: ['A', 'B'], note: 'b' }]), /frame 2: holds 2, room is 1/);
});

test('room, the out heading, the line after the replay and where the board rests', async (t) => {
  const dev = await openDev({ t: 'mark', f: 'lru-evict', c: 'lru-02', size: 'phone', replay: true });
  t.after(dev.close);
  const { page } = dev;
  const frames = [{ room: 1, holds: ['A'], note: 'A comes in' }, { holds: ['B'], note: 'B pushes A out' }];
  const start = () => page.evaluate((f) => { window.__run = window.__dev.handle.replay(f); }, frames);
  const fresh = async () => {
    await page.reload();
    await page.waitForFunction(() => window.__dev?.handle);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  };
  const line = page.locator('.sm-play-end');

  await fresh();
  await start();
  assert.equal(await page.locator('.sm-replay-slot').count(), 1);
  assert.equal(await page.locator('.sm-replay-caption').first().textContent(), 'Taken out');
  assert.equal(await page.locator('.sm-replay-shelfbox > :first-child').textContent(), 'Cache');
  await page.getByRole('button', { name: 'Skip' }).click();
  await page.evaluate(() => window.__run);
  assert.equal(await line.textContent(), 'Cache at the end: B. B pushes A out');
  assert.equal(await line.evaluate((el) => el.closest('.sm-play-head') !== null && !el.closest('[aria-live]')), true);
  assert.equal((await page.locator('.sm-play-live').textContent()).includes('at the end'), false);

  await fresh();
  await start();
  await page.evaluate(() => window.__dev.handle.destroy());
  await page.evaluate(() => window.__run);
  assert.equal(await line.count(), 0);

  // a ruling takes room from the board: it moves once, to the top or to the line, and not after a scroll
  for (const scrolled of [false, true]) {
    await fresh();
    await start();
    await page.getByRole('button', { name: 'Skip' }).click();
    await page.evaluate(() => window.__run);
    const at = await page.evaluate(async (byPlayer) => {
      const screen = document.querySelector('.sm-play');
      screen.scrollTop = 30;
      if (byPlayer) screen.dispatchEvent(new WheelEvent('wheel', { bubbles: true }));
      const was = screen.scrollTop;
      const shrink = (px) => {
        document.body.style.height = `${px}px`;
        document.getElementById('host').style.height = `${px - 56}px`;
        return new Promise((done) => setTimeout(done, 150));
      };
      await shrink(420);
      const first = screen.scrollTop;
      screen.scrollTop = 7;
      await shrink(400);
      const top = screen.getBoundingClientRect().top;
      return { was, first, second: screen.scrollTop, line: document.querySelector('.sm-play-end').getBoundingClientRect().top - top + 7 };
    }, scrolled);
    if (scrolled) assert.equal(at.first, at.was);
    else assert.ok(at.first === 0 || Math.abs(at.first - at.line) < 2, JSON.stringify(at));
    assert.equal(at.second, 7);
  }
  assert.deepEqual(dev.errors, []);
});

for (const size of ['phone', 'desktop']) {
  test(`replay, ${size}`, async (t) => {
    const dev = await openDev({ t: 'mark', f: 'lru-evict', c: 'lru-02', size, replay: true });
    t.after(dev.close);
    const { page } = dev;
    const shot = async (name) => folder && page.screenshot({ path: join(folder, `${name}-${SIZES[size].width}x${SIZES[size].height}.png`) });
    const fresh = async (motion = 'no-preference') => {
      await page.reload();
      await page.waitForFunction(() => window.__dev?.handle);
      await page.emulateMedia({ reducedMotion: motion });
    };
    const start = () => page.evaluate(() => { window.__run = window.__dev.handle.replay(window.__dev.frames); });
    const result = () => page.evaluate(() => window.__run);
    const note = () => page.locator('.sm-replay-note').textContent();

    const mainButton = () => page.locator('.sm-replay-button.is-main');
    const count = () => page.locator('.sm-replay-count').textContent();
    const focusOnMain = () => mainButton().evaluate((el) => el === document.activeElement);
    // longer than the time in which a second press counts as a double press
    const apart = () => page.waitForTimeout(450);

    await t.test('only a press moves on, a double press passes nothing, Next ends', async () => {
      await fresh();
      await start();
      assert.equal(await note(), 'A is new: it is loaded');
      assert.equal(await count(), '1 of 4');
      const step = page.getByRole('button', { name: 'Next picture' });
      assert.equal(await step.getAttribute('data-ga-action'), 'step');
      assert.equal(await focusOnMain(), true);
      await page.waitForTimeout(1500);
      assert.equal(await count(), '1 of 4');
      // Enter right after the replay began: still the first picture
      await fresh();
      await start();
      await page.keyboard.press('Enter');
      assert.equal(await count(), '1 of 4');
      await apart();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      assert.equal(await count(), '2 of 4');
      await apart();
      await step.dblclick();
      assert.equal(await count(), '3 of 4');
      assert.equal(await focusOnMain(), true);
      // the same button, in the same place and size, now says Next and has the focus; Skip is gone
      await apart();
      const was = await mainButton().boundingBox();
      await step.click();
      // the full shelf holds before the push: a second press only brings the picture
      await step.click().catch(() => {});
      assert.equal(await count(), '4 of 4');
      assert.equal(await note(), 'C is new: B leaves');
      assert.equal(await page.locator('.sm-replay-shelf.is-full').count(), 0);
      assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
      const next = page.getByRole('button', { name: 'Next', exact: true });
      assert.deepEqual(await next.boundingBox(), was);
      assert.equal(await next.getAttribute('data-ga-action'), 'next');
      assert.equal(await focusOnMain(), true);
      assert.equal(await page.getByRole('button', { name: 'Skip' }).count(), 0);
      assert.equal(await page.locator('[data-ga-action="skip"], [data-ga-action="step"]').count(), 0);
      await apart();
      await next.click();
      assert.deepEqual(await result(), { ended: true, skipped: false });
    });

    await t.test('See it again: the same pictures, the marked view back, nothing told to the shell', async () => {
      await fresh();
      await page.locator('[data-src="B"]').click();
      await page.getByRole('button', { name: 'Run', exact: true }).click();
      await page.getByRole('button', { name: 'Skip' }).click();
      const again = page.getByRole('button', { name: 'See it again' });
      await again.waitFor();
      assert.equal(await again.getAttribute('data-ga-action'), 'replay');
      assert.ok((await again.boundingBox()).height >= 44);
      const seen = () => page.evaluate(() => ({
        html: document.querySelector('.sm-play').innerHTML.replace(/<div class="sm-play-live"[^]*/, ''),
        scroll: document.querySelector('.sm-play').scrollTop,
        ended: window.__dev.ended,
        verdict: JSON.stringify(window.__dev.verdict),
      }));
      const before = await seen();
      for (const leave of ['skip', 'back', 'skip']) {
        await again.click();
        assert.equal(await count(), '1 of 4');
        assert.equal(await page.locator('.sm-play-end').isVisible(), false);
        assert.equal(await focusOnMain(), true);
        if (leave === 'back') {
          for (let i = 0; i < 3; i += 1) {
            await apart();
            await mainButton().click();
          }
          await page.waitForTimeout(1600); // the push holds before its line shows
          // under the ruling: another word and action than the ruling's own Next
          assert.equal(await page.locator('.sm-replay [data-ga-action="back"]').textContent(), 'Back to the answer');
          assert.equal(await page.locator('.sm-replay [data-ga-action="next"]').count(), 0);
        }
        await page.locator(`[data-ga-action="${leave}"]`).click();
        assert.equal(await page.locator('.sm-replay').count(), 0);
        assert.equal(await again.evaluate((el) => el === document.activeElement), true);
        assert.deepEqual(await seen(), before);
      }
      await again.click();
      await page.evaluate(() => window.__dev.handle.destroy());
      assert.equal(await page.locator('#host > *').count(), 0);
    });

    await t.test('a replay of one frame starts with Next; destroy on it shows no ruling', async () => {
      await fresh();
      await page.evaluate(() => { window.__run = window.__dev.handle.replay([{ holds: ['A'], note: 'A comes in' }]); });
      assert.equal(await page.locator('[data-ga-action="next"]').count(), 1);
      assert.equal(await page.locator('[data-ga-action="skip"], [data-ga-action="step"]').count(), 0);
      await page.evaluate(() => window.__dev.handle.destroy());
      assert.deepEqual(await result(), { ended: false, skipped: false });
    });

    await t.test('Skip', async () => {
      await fresh();
      await start();
      await page.getByRole('button', { name: 'Skip' }).click();
      assert.deepEqual(await result(), { ended: true, skipped: true });
    });

    await t.test('destroy half way', async () => {
      await fresh();
      await start();
      await page.waitForTimeout(900);
      await page.evaluate(() => window.__dev.handle.destroy());
      assert.deepEqual(await result(), { ended: false, skipped: false });
      assert.equal(await page.locator('#host > *').count(), 0);
    });

    await t.test('still table under reduced motion', async () => {
      await fresh('reduce');
      await page.evaluate(() => window.__dev.handle.setAnswer({ parts: [['B']] }));
      await start();
      assert.equal(await page.locator('.sm-replay-table tbody tr').count(), 4);
      assert.equal(await page.locator('.sm-replay-table th').first().textContent(), 'At');
      assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
      assert.deepEqual(await smallTargets(page), []);
      assert.deepEqual(await pageScroll(page), []);
      await shot('still-table');
      await page.getByRole('button', { name: 'Next' }).click();
      assert.deepEqual(await result(), { ended: true, skipped: false });
      await page.getByRole('button', { name: 'See it again' }).click();
      assert.equal(await page.locator('.sm-replay-table tbody tr').count(), 4);
      assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
      assert.equal(await page.locator('.sm-replay [data-ga-action="next"]').count(), 0);
      const back = page.getByRole('button', { name: 'Back to the answer' });
      assert.equal(await back.getAttribute('data-ga-action'), 'back');
      await back.click();
      assert.equal(await page.locator('.sm-replay').count(), 0);
    });

    await t.test('still table without a place in the strip has no At column', async () => {
      await fresh('reduce');
      await page.evaluate(() => { window.__run = window.__dev.handle.replay([{ holds: ['A'], note: 'A comes in' }]); });
      assert.deepEqual(await page.locator('.sm-replay-table th').allTextContents(), ['Cache', 'What happened']);
      assert.equal(await page.locator('.sm-replay-table tbody td').count(), 2);
      await page.getByRole('button', { name: 'Next' }).click();
      await result();
    });

    await t.test('no frames, a bad frame, and a result without expected', async () => {
      await fresh();
      for (const frames of ['undefined', '[]']) {
        assert.deepEqual(await page.evaluate((f) => window.__dev.handle.replay(f === '[]' ? [] : undefined), frames), { ended: true, skipped: false });
      }
      assert.equal(await page.locator('.sm-replay, [data-ga-action="replay"]').count(), 0);
      await assert.rejects(
        page.evaluate(() => window.__dev.handle.replay([{ at: 9, holds: ['A'], note: 'x' }])),
        /lru-evict, case lru-02, frame 1: at 9/,
      );
      await page.evaluate(() => window.__dev.handle.reveal(undefined, { correct: false }));
      assert.equal(await page.locator('.sm-play-verdict').textContent(), 'Wrong');
    });

    // last, because the fake clock stays on the page
    await t.test('no picture moves by itself, and each is said once with its count', async () => {
      await page.clock.install();
      await fresh();
      await page.clock.pauseAt(Date.now() + 60_000);
      const ended = () => page.evaluate(() => window.__dev.ended);
      const live = () => page.locator('.sm-play-live').textContent();
      const press = async () => {
        await mainButton().click();
        await page.clock.runFor(900);
        // the clock is fake but the tile animations are not: let them land
        await new Promise((done) => setTimeout(done, 700));
      };
      await page.locator('[data-src="B"]').click();
      await page.getByRole('button', { name: 'Run', exact: true }).click();
      await page.clock.runFor(900);
      assert.equal(await note(), 'A is new: it is loaded');
      await press();
      assert.equal(await note(), 'B is new: it is loaded');
      assert.equal(await page.locator('.sm-play-strip-item.is-lit').textContent(), 'B');
      assert.equal(await live(), '2 of 4. B is new: it is loaded');
      await shot('replay-middle');
      assert.deepEqual(await smallTargets(page), []);
      assert.deepEqual(await pageScroll(page), []);
      await press();
      await press();
      assert.equal(await note(), 'C is new: B leaves');
      // the key that left stands beside the player's call
      assert.equal((await page.locator('.sm-replay-pair.is-landed .sm-replay-tile').allTextContents()).join(' '), 'B B');
      await shot('replay-leaves');
      assert.deepEqual(await pageScroll(page), []);
      await page.evaluate(() => {
        window.__said = [];
        new MutationObserver(() => window.__said.push(document.querySelector('.sm-play-live').textContent))
          .observe(document.querySelector('.sm-play-live'), { childList: true, characterData: true, subtree: true });
      });
      await page.clock.runFor(30_000);
      assert.equal(await ended(), null);
      assert.deepEqual(await page.evaluate(() => window.__said), []);
      await page.getByRole('button', { name: 'Next' }).click();
      assert.deepEqual(await ended(), { ended: true, skipped: false });
      assert.equal(await page.locator('.sm-replay').count(), 0);
      assert.equal(await page.locator('.sm-play-strip-item.is-lit').count(), 0);
      assert.equal(await page.locator('.sm-mark-tray .sm-play-mark').count(), 1);
      await shot('after-reveal');
    });

    assert.deepEqual(dev.errors, []);
  });
}

for (const size of ['phone', 'desktop']) {
  test(`replay with board frames on trace, ${size}`, async (t) => {
    const dev = await openDev({ t: 'trace', f: 'trace-cache-read', size, replay: true });
    t.after(dev.close);
    const { page } = dev;
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => { window.__run = window.__dev.handle.replay(window.__dev.frames); });
    const step = page.getByRole('button', { name: 'Next picture' });
    await page.waitForTimeout(450);
    await step.click(); // frame 2
    const board = page.locator('.sm-replay-board');
    const at = () => page.evaluate(() => {
      const root = document.querySelector('.sm-replay-board');
      const token = root.querySelector('.sm-board-token').getBoundingClientRect();
      const under = [...root.querySelectorAll('.sm-board-node')].find((n) => {
        const r = n.getBoundingClientRect();
        return Math.hypot(r.x - token.x - 9, r.y - token.y - 9) < 12;
      });
      return { token: under?.dataset.id, pills: [...root.querySelectorAll('.sm-board-step')].map((n) => n.textContent) };
    });
    await page.waitForTimeout(300);
    assert.deepEqual(await at(), { token: 'cache', pills: ['1'] });
    assert.equal(await board.locator('[data-id="cache"].is-off').count(), 1);
    await page.waitForTimeout(150);
    await step.click();
    await page.waitForTimeout(300);
    assert.deepEqual(await at(), { token: 'app', pills: ['1 2'] });
    if (folder) await page.screenshot({ path: join(folder, `board-replay-half-${size}.png`) });
    assert.deepEqual(await smallTargets(page), []);
    assert.deepEqual(await pageScroll(page), []);
    await page.waitForTimeout(150);
    await step.click();
    await page.waitForTimeout(300);
    assert.equal(await board.locator('[data-id="store"] .sm-board-badge').textContent(), '40 ms');
    assert.equal(await board.locator('.sm-board-node.is-off').count(), 0);
    assert.equal((await at()).token, 'store');
    await page.waitForTimeout(150);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    assert.deepEqual(await page.evaluate(() => window.__run), { ended: true, skipped: false });
    assert.equal(await board.count(), 0);
    assert.deepEqual(dev.errors, []);
  });
}

test('a token the last frame does not name goes away; a named one stays', async (t) => {
  const dev = await openDev({ t: 'trace', f: 'trace-cache-read', size: 'phone', replay: true });
  t.after(dev.close);
  const { page } = dev;
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const [last, stays] of [[{ badges: { store: '40 ms' } }, false], [{}, false], [{ token: 'app' }, true]]) {
    await page.evaluate((board) => { window.__run = window.__dev.handle.replay([{ board: { token: 'cache' }, note: 'Asks the cache' }, { board, note: 'Done' }]); }, last);
    await page.waitForTimeout(450);
    const node = page.locator('.sm-replay-board .sm-board-node.is-token');
    assert.equal(await node.getAttribute('data-id'), 'cache');
    await page.getByRole('button', { name: 'Next picture' }).click();
    await page.waitForTimeout(450);
    assert.equal(await node.count(), stays ? 1 : 0);
    assert.equal(await page.locator('.sm-replay-board .sm-board-token').isVisible(), stays);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.evaluate(() => window.__run);
  }
  assert.deepEqual(dev.errors, []);
});
