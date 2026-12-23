// The connect template in a real browser. `SHOTS=<dir>` also writes screenshots.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { judge, plain } from '../../systems-metro/game/src/play/answer.js';
import { SIZES, getAnswer, leftovers, openDev, pageScroll, readResult, setAnswer, smallTargets, submit } from './mount.mjs';

const VIEWS = ['connect-small', 'connect-nine'];
const load = async (f) => ({
  file: JSON.parse(await readFile(new URL(`./views/${f}.json`, import.meta.url), 'utf8')),
  module: await import(`./views/${f}.js`),
});

async function open(f, size) {
  const dev = await openDev({ t: 'connect', f, size });
  const { file, module } = await load(f);
  const key = plain(file.expected[0].links);
  return { ...dev, file, module, key };
}

const centre = async (page, id) => {
  // inside the board: the mover's hidden ghost carries the same data-id
  const box = await page.locator(`.sm-board .sm-board-node[data-id="${id}"]`).boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
};
const tap = async (page, id) => page.mouse.click(...await centre(page, id));
async function drag(page, a, b) {
  await page.mouse.move(...await centre(page, a));
  await page.mouse.down();
  await page.mouse.move(...await centre(page, b), { steps: 6 });
  await page.mouse.up();
}
const shot = async (page, name) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` });
};
const places = (page) => page.evaluate(() => [...document.querySelectorAll('.sm-board-node')].map((n) => `${n.style.left} ${n.style.top}`));
const hint = (page) => page.locator('.sm-connect-hint').textContent();

// interactive boxes that cover each other, as [a, b, pixels]
const overlaps = (page) => page.evaluate(() => {
  const all = [...document.querySelectorAll('#host button')].map((el) => ({ el, r: el.getBoundingClientRect() })).filter((x) => x.r.width);
  return all.flatMap((a, i) => all.slice(i + 1).flatMap((b) => {
    const depth = Math.min(Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top));
    const name = (x) => x.el.getAttribute('aria-label') || x.el.textContent;
    return depth > 0.5 ? [[name(a), name(b), Math.round(depth)]] : [];
  }));
});

// Finds the arrow presses that lead from the focused button to node `id`, then presses only those.
async function walkTo(page, id) {
  const active = () => page.evaluate(() => document.activeElement.dataset.key);
  const back = (key) => page.evaluate((k) => [...document.querySelectorAll('.sm-board button')].find((b) => b.dataset.key === k).focus(), key);
  const start = await active();
  const routes = new Map([[start, []]]);
  for (const [from, route] of routes) { // a Map also visits what is added while looping
    if (routes.has(id)) break;
    for (const arrow of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
      await back(from);
      await page.keyboard.press(arrow);
      const to = await active();
      if (!routes.has(to)) routes.set(to, [...route, arrow]);
    }
  }
  assert.ok(routes.has(id), `arrows reach only ${[...routes.keys()].join(' ')}, not ${id}`);
  await back(start);
  for (const arrow of routes.get(id)) await page.keyboard.press(arrow);
  assert.equal(await active(), id);
}
const tabTo = async (page, selector) => {
  for (let i = 0; i < 12; i++) {
    if (await page.evaluate((s) => document.activeElement.matches(s), selector)) return;
    await page.keyboard.press('Tab');
  }
  assert.fail(`Tab never reached ${selector}`);
};

for (const f of VIEWS) {
  for (const size of Object.keys(SIZES)) {
    test(`${f} ${size}: the key through setAnswer, layout, destroy`, async () => {
      const dev = await open(f, size);
      const { page, key } = dev;
      try {
        await shot(page, `${f}-${size}-start`);
        const before = await places(page);
        await setAnswer(page, key);
        assert.deepEqual(await getAnswer(page), key);
        assert.deepEqual(await places(page), before, 'nodes stay put');
        assert.deepEqual(await smallTargets(page), []);
        assert.deepEqual(await pageScroll(page), []);
        assert.deepEqual(await overlaps(page), []);
        await submit(page);
        await submit(page);
        const { submits, correct } = await readResult(page);
        assert.deepEqual(submits, [key]);
        assert.equal(correct, true);
        assert.equal(judge({ family: dev.file, module: dev.module, case: dev.file.cases[0], answer: submits[0] }).correct, true);
        assert.equal(await page.locator('.sm-connect-right').count(), key.length);
        assert.equal(await page.locator('.sm-connect-wrong, .sm-connect-missed, .sm-board-cut').count(), 0);
        assert.deepEqual(await leftovers(page), []);
        assert.deepEqual(dev.errors, []);
      } finally { await dev.close(); }
    });

    test(`${f} ${size}: pointer only, then keyboard only`, async () => {
      let dev = await open(f, size);
      try {
        const { page, key } = dev;
        const before = await places(page);
        for (const [i, [a, b]] of key.entries()) {
          if (i % 2) {
            await tap(page, a);
            await tap(page, b);
          } else await drag(page, a, b);
          if (i === 1) {
            await page.mouse.move(...await centre(page, key[0][0]));
            await shot(page, `${f}-${size}-half`);
          }
        }
        assert.deepEqual(await getAnswer(page), key);
        assert.deepEqual(await places(page), before, 'nodes stay put');
        await page.locator('.sm-play-run').click();
        assert.equal((await readResult(page)).correct, true);
        assert.deepEqual(dev.errors, []);
      } finally { await dev.close(); }

      dev = await open(f, size);
      try {
        const { page, key } = dev;
        await tabTo(page, '.sm-board-node');
        for (const [a, b] of key) {
          await walkTo(page, a);
          await page.keyboard.press('Enter');
          await walkTo(page, b);
          await page.keyboard.press(' ');
        }
        assert.deepEqual(await getAnswer(page), key);
        await tabTo(page, '.sm-play-run');
        await page.keyboard.press('Enter');
        assert.equal((await readResult(page)).correct, true);
        assert.deepEqual(dev.errors, []);
      } finally { await dev.close(); }
    });

    test(`${f} ${size}: reveal of a wrong answer`, async () => {
      const dev = await open(f, size);
      try {
        const { page, key } = dev;
        // one right, one reversed (wrong only when direction counts), one to a part that takes no link
        const wrong = [key[0], [key[1][1], key[1][0]], f === 'connect-nine' ? ['dns', 'service'] : ['client', 'database']];
        for (const [a, b] of wrong) await drag(page, a, b);
        await submit(page);
        const good = f === 'connect-nine' ? 2 : 1;
        assert.equal((await readResult(page)).correct, false);
        assert.equal(await page.locator('.sm-connect-right').count(), good);
        assert.equal(await page.locator('.sm-connect-wrong').count(), 3 - good);
        assert.equal(await page.locator('.sm-connect-missed').count(), key.length - good);
        assert.deepEqual(await pageScroll(page), []);
        await shot(page, `${f}-${size}-reveal`);
        assert.deepEqual(dev.errors, []);
      } finally { await dev.close(); }
    });
  }
}

for (const size of Object.keys(SIZES)) {
  test(`Remove buttons between three nodes side by side stay clear, ${size}`, async () => {
    const dev = await open('connect-nine', size);
    try {
      const { page } = dev;
      await setAnswer(page, [['client', 'cdn'], ['cdn', 'dns'], ['client', 'dns'], ['service', 'cache'], ['client', 'service'], ['gateway', 'cache']]);
      assert.equal(await page.locator('.sm-board-cut:not([hidden])').count(), 6);
      assert.deepEqual(await overlaps(page), []);
      assert.deepEqual(await smallTargets(page), []);
      await shot(page, `connect-nine-${size}-links`);
      assert.deepEqual(dev.errors, []);
    } finally { await dev.close(); }
  });
}

test('refusals and taking back', async () => {
  let dev = await open('connect-small', 'phone');
  try {
    const { page } = dev;
    await page.mouse.move(...await centre(page, 'client'));
    await page.mouse.down();
    await page.mouse.move(...await centre(page, 'cache'), { steps: 4 });
    assert.equal(await page.locator('.sm-connect-over > path[d^="M"]').count(), 2, 'a line follows the finger');
    await shot(page, 'connect-small-phone-dragging');
    await page.mouse.move(...await centre(page, 'client'), { steps: 4 });
    await page.mouse.up();
    assert.deepEqual(await getAnswer(page), []);
    await tap(page, 'client');
    await tap(page, 'client');
    assert.equal(await page.locator('.sm-play-picked').count(), 0, 'second tap cancels');
    await drag(page, 'client', 'service');
    await drag(page, 'client', 'service');
    assert.match(await hint(page), /already linked/);
    await drag(page, 'service', 'client');
    await drag(page, 'service', 'cache');
    await drag(page, 'service', 'database');
    await drag(page, 'client', 'database');
    assert.match(await hint(page), /No more links/);
    assert.equal((await getAnswer(page)).length, 4);
    await page.getByRole('button', { name: 'Remove link Service to Client' }).click();
    assert.equal((await getAnswer(page)).length, 3);
    assert.equal(await page.evaluate(() => document.activeElement.dataset.id), 'service');
    await page.keyboard.press('Backspace');
    assert.deepEqual(await getAnswer(page), [['client', 'service'], ['service', 'cache']]);
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.sm-play-picked').count(), 0);
    // dropped on nothing
    await page.mouse.move(...await centre(page, 'client'));
    await page.mouse.down();
    await page.mouse.move(5, 300, { steps: 4 });
    await page.mouse.up();
    assert.equal((await getAnswer(page)).length, 2);
    assert.equal(await page.locator('.sm-connect-over > path[d^="M"]').count(), 0);
    assert.deepEqual(dev.errors, []);
  } finally { await dev.close(); }

  dev = await open('connect-nine', 'phone');
  try {
    const { page } = dev;
    await drag(page, 'gateway', 'client');
    assert.match(await hint(page), /already linked/, 'a fixed link, the other way round');
    await drag(page, 'cdn', 'client');
    await drag(page, 'client', 'cdn');
    assert.deepEqual(await getAnswer(page), [['cdn', 'client']]);
    const heads = await page.evaluate(() => [...document.querySelectorAll('.sm-board-link.is-drawn')].filter((p) => p.getAttribute('d').lastIndexOf('M') > 0).length);
    assert.equal(heads, 0, 'no arrowhead without direction');
    await page.evaluate(() => window.__dev.handle.reveal(undefined, { correct: false }));
    assert.equal(await page.locator('.sm-play-verdict').textContent(), 'Wrong');
    assert.equal(await page.locator('.sm-board-cut, button.sm-board-node').count(), 0, 'locked');
  } finally { await dev.close(); }
});

// Real family: each remove button has only its own link under it, also with a link each way and a shared trunk.
test('a remove button belongs to one link by sight', async () => {
  const answers = [
    [['users', 'billing'], ['billing', 'users'], ['mail', 'users'], ['mail', 'billing'], ['users', 'mail']],
    [['mail', 'users-db'], ['mail', 'billing-db'], ['users', 'mail-db'], ['users', 'billing'], ['users', 'billing-db']],
  ];
  for (const viewport of [SIZES.phone, { width: 358, height: 620 }]) {
    const dev = await open('connect-nine', 'phone');
    try {
      const { page } = dev;
      await page.setViewportSize(viewport);
      await page.goto(new URL('page.html?real=1&t=connect&f=store-links&c=sl-07', page.url()).href);
      await page.waitForFunction(() => window.__dev?.handle);
      for (const answer of answers) {
        await setAnswer(page, answer);
        const faults = await page.evaluate(() => {
          const board = document.querySelector('#host .sm-board');
          const frame = board.getBoundingClientRect();
          const wires = [...board.querySelectorAll('path.sm-board-link.is-drawn')];
          const cuts = [...board.querySelectorAll('button.sm-board-cut')].map((el) => [el.dataset.key, el.getBoundingClientRect()]);
          return cuts.flatMap(([name, r], i) => {
            const x = r.x + r.width / 2 - frame.x;
            const y = r.y + r.height / 2 - frame.y;
            const under = wires.filter((path) => {
              for (let at = 0; at <= path.getTotalLength(); at += 2) {
                const p = path.getPointAtLength(at);
                if (Math.hypot(p.x - x, p.y - y) < 11) return true;
              }
              return false;
            });
            const out = under.length > 1 ? [`${name} over ${under.length} lines`] : [];
            if (cuts.slice(i + 1).some(([, s]) => r.left < s.right - 1 && r.right > s.left + 1 && r.top < s.bottom - 1 && r.bottom > s.top + 1)) out.push(`${name} on another button`);
            return out;
          });
        });
        assert.deepEqual(faults, [], `${viewport.width}`);
      }
    } finally { await dev.close(); }
  }
});
