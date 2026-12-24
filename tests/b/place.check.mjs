// The `place` template: judge, pointer, keyboard, layout and reveal at both sizes. SHOTS=<dir> writes screenshots.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { startServer } from './server.mjs';
import { openDev, expectedAnswer, setAnswer, getAnswer, submit, readResult, smallTargets, pageScroll, leftovers } from './mount.mjs';
import { judge } from '../../systems-metro/game/src/play/answer.js';

const tile = (page, id) => page.locator(`[data-tile="${id}"].sm-place-tile`);
const slot = (page, id) => page.locator(`.sm-board-node[data-id="${id}"]`);
const run = (page) => page.locator('.sm-play-run');

const centre = async (locator) => {
  const b = await locator.boundingBox();
  return [b.x + b.width / 2, b.y + b.height / 2];
};
async function drag(page, from, to) {
  const a = await centre(from);
  const b = await centre(to);
  await page.mouse.move(...a);
  await page.mouse.down();
  await page.mouse.move(...b, { steps: 5 });
  await page.mouse.up();
}
async function enter(page, locator) {
  await locator.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement === document.body), false, 'focus is kept');
}

/** Pairs of interactive elements and hints that cover each other. */
const overlaps = (page) => page.evaluate(() => {
  const list = [...document.querySelectorAll('#host button, #host .sm-place-hint')].filter((el) => el.getBoundingClientRect().width);
  const out = [];
  list.forEach((a, i) => list.slice(i + 1).forEach((b) => {
    const [p, q] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
    if (p.left < q.right - 1 && p.right > q.left + 1 && p.top < q.bottom - 1 && p.bottom > q.top + 1) out.push(`${a.textContent} / ${b.textContent}`);
  }));
  return out;
});
async function clean(page) {
  assert.deepEqual(await smallTargets(page), []);
  assert.deepEqual(await pageScroll(page), []);
  assert.deepEqual(await overlaps(page), []);
}
const shot = async (page, name) => {
  if (!process.env.SHOTS) return;
  await page.mouse.move(1, 1);
  await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` });
};

for (const f of ['place-edge', 'place-wide']) {
  test(`${f}: the tiny module judges the key`, async () => {
    const file = JSON.parse(await readFile(new URL(`./views/${f}.json`, import.meta.url)));
    const module = await import(`./views/${f}.solve.mjs`);
    const family = { family: f, template: file.template, view: file.view };
    const answer = file.expected[0].slots;
    assert.equal(judge({ family, module, case: file.cases[0], answer }).correct, true);
    assert.equal(judge({ family, module, case: file.cases[0], answer: {} }).correct, false);
  });

  for (const size of ['phone', 'desktop']) {
    test(`${f} at ${size}: set, pointer, keyboard, reveal`, async () => {
      for (const way of ['set', 'pointer', 'keyboard', 'wrong']) {
        const dev = await openDev({ t: 'place', f, size });
        const { page } = dev;
        try {
          const key = await expectedAnswer(page);
          const moves = Object.entries(key);
          await clean(page);
          if (way === 'set') {
            await setAnswer(page, key);
            assert.deepEqual(await getAnswer(page), key);
            await submit(page);
            await submit(page);
          } else if (way === 'pointer') {
            await run(page).click({ force: true });
            assert.equal((await readResult(page)).submits.length, 0);
            for (const [i, [s, t]] of moves.entries()) {
              if (i % 3 === 0) await drag(page, tile(page, t), slot(page, s));
              else if (i % 3 === 1) { await tile(page, t).click(); await slot(page, s).click(); }
              else { await slot(page, s).click(); await tile(page, t).click(); }
              assert.equal((await getAnswer(page))[s], t);
            }
            await run(page).click();
          } else if (way === 'keyboard') {
            for (const [i, [s, t]] of moves.entries()) {
              const order = [tile(page, t), slot(page, s)];
              if (i % 2) order.reverse();
              for (const step of order) await enter(page, step);
              assert.equal((await getAnswer(page))[s], t);
            }
            await enter(page, run(page));
          } else {
            await shot(page, `${f}-${size}-start`);
            const [a, b] = moves.map(([s]) => s);
            const names = await page.locator('.sm-place-tile').evaluateAll((els) => els.map((e) => e.dataset.tile));
            const [x, y, z] = names.filter((n) => n !== 'cache').concat('cache');
            // swap between platforms, replace from the tray, remove by drag and by tap, Backspace, Escape
            await drag(page, tile(page, x), slot(page, a));
            await drag(page, tile(page, y), slot(page, b));
            await page.mouse.move(...await centre(slot(page, a)));
            await page.mouse.down();
            await page.mouse.move(...await centre(slot(page, b)), { steps: 5 });
            if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${f}-${size}-drag.png` });
            await page.mouse.up();
            assert.deepEqual(await getAnswer(page), { [a]: y, [b]: x });
            await drag(page, tile(page, z), slot(page, b));
            assert.deepEqual(await getAnswer(page), { [a]: y, [b]: z });
            assert.equal(await tile(page, x).getAttribute('aria-disabled'), 'false', 'the old piece is back');
            assert.equal(await tile(page, y).getAttribute('aria-disabled'), 'true', 'none left is dimmed');
            await drag(page, slot(page, b), page.locator('.sm-place-tiles'));
            assert.deepEqual(await getAnswer(page), { [a]: y });
            await slot(page, a).click();
            await tile(page, y).click({ force: true }); // a dimmed piece still is the tray
            assert.deepEqual(await getAnswer(page), {});
            await tile(page, x).click();
            await tile(page, z).click(); // a second tray piece is picked instead
            await slot(page, a).click();
            assert.deepEqual(await getAnswer(page), { [a]: z });
            await page.keyboard.press('Backspace');
            assert.deepEqual(await getAnswer(page), {});
            await tile(page, x).click();
            await page.keyboard.press('Escape');
            assert.equal(await page.locator('.sm-play-picked').count(), 0);
            assert.equal(await page.locator('.sm-play-target').count(), 0);
            if (f === 'place-wide') {
              await drag(page, tile(page, 'cache'), slot(page, a));
              assert.match(await tile(page, 'cache').textContent(), /1 left/);
              await page.keyboard.press('Backspace');
            }

            // every platform wrong but the last
            const wrong = Object.fromEntries(moves.map(([s, t], i) => [s, i === moves.length - 1 ? t : names.find((n) => n !== t && n !== 'cache')]));
            await setAnswer(page, Object.fromEntries(Object.entries(wrong).slice(0, Math.ceil(moves.length / 2))));
            await shot(page, `${f}-${size}-half`);
            await setAnswer(page, wrong);
            await clean(page);
            await run(page).click();
            await shot(page, `${f}-${size}-reveal`);
            assert.equal(await page.locator('.sm-board-mark[data-mark="wrong"]').count(), moves.length - 1);
            assert.equal(await page.locator('.sm-board-mark[data-mark="right"]').count(), 1);
            assert.deepEqual(await page.locator('.sm-place-hint').evaluateAll((els) => els.map((e) => e.dataset.tile)), moves.slice(0, -1).map(([, t]) => t));
            await slot(page, a).click({ force: true });
            assert.deepEqual(await getAnswer(page), wrong, 'locked after Run');
          }
          const result = await readResult(page);
          assert.equal(result.submits.length, 1);
          if (way !== 'wrong') {
            assert.deepEqual(result.submits, [key]);
            assert.equal(result.correct, true);
            assert.equal(await page.locator('.sm-board-mark[data-mark="wrong"]').count(), 0);
          }
          await clean(page);
          assert.deepEqual(await leftovers(page), []);
          assert.deepEqual(dev.errors, []);
        } finally {
          await dev.close();
        }
      }
    });
  }
}

/** What a right-answer chip covers, and how the answer is shown. Runs in the page. */
const chips = () => {
  const boxes = (sel) => [...document.querySelectorAll(sel)].map((el) => ({ el, box: el.getBoundingClientRect() })).filter(({ box }) => box.width);
  const hints = boxes('.sm-place-hint');
  const drawn = boxes('.sm-board-node, .sm-board-link-name, .sm-board-mark, .sm-place-hint');
  const hit = (p, q) => p.left < q.right - 1 && p.right > q.left + 1 && p.top < q.bottom - 1 && p.bottom > q.top + 1;
  return {
    hints: hints.length,
    rows: document.querySelectorAll('.sm-place-row').length,
    covered: hints.flatMap((h) => drawn.filter((d) => d.el !== h.el && !h.el.contains(d.el) && hit(h.box, d.box)).map((d) => `${h.el.textContent} over ${d.el.getAttribute('class')} ${d.el.textContent}`)),
    sideways: document.documentElement.scrollWidth > innerWidth,
    // each row's number stands on one platform, and that platform's name says it
    untied: [...document.querySelectorAll('.sm-place-row > .sm-place-no')].map((n) => n.textContent)
      .filter((n) => ![...document.querySelectorAll('.sm-board-node > .sm-place-no')].some((m) => m.textContent === n && m.parentElement.getAttribute('aria-label').startsWith(`Number ${n}, `))),
  };
};

test('every real place family, every platform wrong: no chip covers anything, at 358, 390, 650 and desktop', async () => {
  const root = new URL('../../content/families/', import.meta.url);
  const server = await startServer();
  const browser = await chromium.launch();
  try {
    for (const f of await readdir(root)) {
      if (f === '_model') continue;
      const family = JSON.parse(await readFile(new URL(`${f}/family.json`, root)));
      if (family.template !== 'place') continue;
      const { cases } = JSON.parse(await readFile(new URL(`${f}/cases.json`, root)));
      for (const viewport of [{ width: 358, height: 620 }, { width: 390, height: 844 }, { width: 650, height: 844 }, { width: 1280, height: 800 }]) {
        for (const c of cases) {
          const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
          const where = `${f} ${c.id} at ${viewport.width}`;
          await page.goto(`${server.url}/tests/b/page.html?${new URLSearchParams({ t: 'place', f, real: '1', c: c.id })}`);
          await page.waitForFunction(() => window.__dev?.handle);
          const wrong = await page.evaluate(() => {
            const left = [...document.querySelectorAll('.sm-place-tile')].map((t) => ({ id: t.dataset.tile, n: Number.parseInt(t.querySelector('.sm-place-left').textContent, 10) }));
            const slots = Object.entries(window.__dev.expected);
            const fill = (i) => {
              if (i === slots.length) return {};
              const [slot, right] = slots[i];
              for (const tile of left) {
                if (!tile.n || tile.id === right) continue;
                tile.n -= 1;
                const rest = fill(i + 1);
                tile.n += 1;
                if (rest) return { [slot]: tile.id, ...rest };
              }
              return null;
            };
            return fill(0);
          });
          assert.ok(wrong, `${where}: a wrong piece for every platform`);
          await page.evaluate((answer) => { window.__dev.handle.setAnswer(answer); window.__dev.handle.submit(); }, wrong);
          await page.waitForTimeout(150);
          const seen = await page.evaluate(chips);
          const n = Object.keys(wrong).length;
          assert.deepEqual(seen.covered, [], where);
          assert.deepEqual(seen.untied, [], where);
          assert.equal(seen.hints, n, where);
          assert.ok(seen.rows === 0 || seen.rows === n, `${where}: all chips or all rows, got ${seen.rows}`);
          assert.equal(seen.sideways, false, where);
          if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${f}-${c.id}-${viewport.width}.png`, fullPage: true });
          console.log(`${where}: ${seen.rows ? 'list' : 'chips'}`);
          await page.close();
        }
      }
    }
  } finally {
    await browser.close();
    await server.close();
  }
});

// ui.css once held these rules: place.css alone must give the same ruled screen, whichever file loads last.
test('real shell: the ruled place screen needs no .sm-place rule from ui.css', async () => {
  const css = await readFile(new URL('../../systems-metro/game/styles/ui.css', import.meta.url), 'utf8');
  const cut = css.replace('.sm-place .sm-play-tray, ', '').replace(/^\s*\.sm-ui-play\.is-ruled [^\n{]*\.sm-place[^\n{]*\{[^\n]*\n/gm, '');
  assert.ok(!cut.includes('.sm-place'));
  const server = await startServer();
  const browser = await chromium.launch();
  const ruled = async (size, body, move) => {
    const page = await browser.newPage({ viewport: size });
    if (body) await page.route('**/styles/ui.css', (route) => route.fulfill({ contentType: 'text/css', body }));
    await page.goto(`${server.url}/systems-metro/game/index.html?hook=1&seed=1#/L04-S01/1`);
    await page.locator('.sm-place-tile').first().waitFor();
    while (await page.locator('.sm-place .sm-board-node.is-empty').count()) {
      await page.locator('.sm-place-tile:not(.is-used)').first().click();
      await page.locator('.sm-place .sm-board-node.is-empty').first().click();
    }
    await page.locator('.sm-play-run').click();
    const skip = page.locator('[data-ga-action="skip"]');
    await skip.or(page.locator('.sm-ui-play.is-ruled')).first().waitFor();
    if (await skip.isVisible()) await skip.click();
    await page.locator('.sm-ui-play.is-ruled').waitFor();
    if (move) {
      assert.equal(await page.evaluate((how) => {
        const link = document.querySelector('link[href$="place/place.css"]');
        if (link) document.head[how](link);
        return Boolean(link);
      }, move), true, 'place.css is a link of the page');
    }
    await page.waitForTimeout(500);
    const seen = await page.evaluate(() => [...document.querySelectorAll('.sm-play-head, .sm-play-facts, .sm-play-work, .sm-play-tray, .sm-place-key, .sm-place-key .sm-place-hint')].map((el) => {
      const style = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      return `${el.className} ${style.display} ${style.gridRowStart} ${style.minHeight} ${style.flexDirection} ${style.padding} ${[box.x, box.y, box.width, box.height].map(Math.round)}`;
    }));
    await page.close();
    return seen;
  };
  try {
    for (const size of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 800, height: 900 }]) {
      const before = await ruled(size);
      assert.ok(before.some((line) => line.startsWith('sm-play-facts none')), 'the rules are at work');
      for (const move of [null, 'prepend', 'append']) assert.deepEqual(await ruled(size, cut, move), before, `${size.width} ${move}`);
    }
  } finally {
    await browser.close();
    await server.close();
  }
});
