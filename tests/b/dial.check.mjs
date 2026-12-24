// node --test tests/b/dial.check.mjs   (SHOTS=<dir> also writes screenshots)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { openDev, SIZES, expectedAnswer, setAnswer, getAnswer, submit, readResult, smallTargets, pageScroll, leftovers } from './mount.mjs';
import { startServer } from './server.mjs';
import { judge } from '../../systems-metro/game/src/play/answer.js';
import { solve } from './views/dial-six.solve.js';

const json = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const cases = (await json('../../data/cases/availability.json')).cases;
const six = await json('./views/dial-six.json');
const SHOTS = process.env.SHOTS;

async function withDev(options, run) {
  const dev = await openDev({ t: 'dial', ...options });
  try {
    await run(dev.page);
    assert.deepEqual(dev.errors, []);
  } finally {
    await dev.close();
  }
}

/** Interactive parts that lie on each other. */
const overlaps = (page) => page.evaluate(() => {
  const all = [...document.querySelectorAll('#host :is(button, input, [role="spinbutton"], .sm-board-node, .sm-dial-head)')]
    .map((el) => ({ name: `${el.className} ${el.getAttribute('aria-label') ?? ''}`, b: el.getBoundingClientRect() }))
    .filter(({ b }) => b.width && b.height);
  return all.flatMap((a, i) => all.slice(i + 1)
    .filter((z) => a.b.left < z.b.right - 1 && z.b.left < a.b.right - 1 && a.b.top < z.b.bottom - 1 && z.b.top < a.b.bottom - 1)
    .map((z) => `${a.name} / ${z.name}`));
});

const clean = async (page) => {
  assert.deepEqual(await smallTargets(page), []);
  assert.deepEqual(await pageScroll(page), []);
  assert.deepEqual(await overlaps(page), []);
};

const spin = (page, n) => page.locator('[role="spinbutton"]').nth(n);
const press = async (page, ...keys) => { for (const key of keys) await page.keyboard.press(key); };
const values = async (page) => (await getAnswer(page)).parts[0].availability;

async function tabTo(page, selector) {
  for (let i = 0; i < 40; i += 1) {
    if (await page.evaluate((s) => document.activeElement?.matches(s), selector)) return;
    await page.keyboard.press('Tab');
  }
  assert.fail(`Tab never reached ${selector}`);
}

for (const [size, { width, height }] of Object.entries(SIZES)) {
  test(`${size}: every availability case and dial-six take their answer`, async () => {
    for (const { f, c } of [...cases.map((x) => ({ f: 'availability', c: x.id })), { f: 'dial-six', c: 'six-one' }]) {
      await withDev({ f, c, size }, async (page) => {
        const key = await expectedAnswer(page);
        await setAnswer(page, key);
        assert.deepEqual(await getAnswer(page), key, c);
        await clean(page);
        await submit(page);
        await submit(page);
        const { submits, correct } = await readResult(page);
        assert.deepEqual(submits, [key], c);
        assert.equal(correct, true, c);
        assert.equal(await page.locator('#host .sm-play-mark[aria-label="Wrong"]').count(), 0, c);
        if (f === 'dial-six') {
          assert.equal(judge({ family: six, module: { solve }, case: six.cases[0], answer: submits[0] }).correct, true);
        }
        await clean(page);
        assert.deepEqual(await leftovers(page), []);
      });
    }
  });

  test(`${size}: a right answer with the pointer only`, async () => {
    // swipes and arrow buttons on the wheels, then the switch
    await withDev({ f: 'availability', c: 'avail-three-tier', size }, async (page) => {
      await page.getByRole('button', { name: 'Raise Availability, digit 1 of 5' }).click();
      assert.equal(await values(page), '1.0000');
      // no arrow borrows or carries into another digit
      assert.equal(await page.getByRole('button', { name: 'Lower Availability, digit 5 of 5' }).getAttribute('aria-disabled'), 'true');
      await page.getByRole('button', { name: 'Lower Availability, digit 1 of 5' }).click();
      for (const digit of [2, 3, 4, 5]) {
        for (let i = 0; i < 9; i += 1) await page.getByRole('button', { name: `Raise Availability, digit ${digit} of 5` }).click();
      }
      assert.equal(await values(page), '0.9999');
      const box = await spin(page, 4).boundingBox();
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y - 30, { steps: 3 }); // a 9 cannot turn up
      await page.mouse.up();
      assert.equal(await values(page), '0.9999');
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + 30, { steps: 3 });
      await page.mouse.up();
      assert.equal(await values(page), '0.9998');
      await page.getByRole('button', { name: 'Raise Availability, digit 5 of 5' }).click();
      await page.getByRole('switch', { name: 'Meets the target' }).click();
      await page.getByRole('button', { name: 'Run' }).click();
      assert.equal((await readResult(page)).correct, true);
    });
    await withDev({ f: 'availability', c: 'avail-exact-target', size }, async (page) => {
      for (const digit of [2, 3]) {
        for (let i = 0; i < 9; i += 1) await page.getByRole('button', { name: `Raise Availability, digit ${digit} of 5` }).click();
      }
      await page.getByRole('switch', { name: 'Meets the target' }).click();
      await page.getByRole('button', { name: 'Run' }).click();
      assert.equal((await readResult(page)).correct, true);
    });
    // buttons, the slider and holding on dial-six
    await withDev({ f: 'dial-six', size }, async (page) => {
      const click = async (name, times) => { for (let i = 0; i < times; i += 1) await page.getByRole('button', { name }).click(); };
      await click('Raise Request timeout', 5);
      await click('Raise Service copies', 2);
      await click('Raise Cache time to live', 6);
      await click('Raise Database pool', 3);
      await click('Raise Retries', 2);
      const slider = page.getByRole('slider', { name: 'Queue depth limit' });
      const box = await slider.boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      let now = (await getAnswer(page)).depth;
      await click(now < 5000 ? 'Raise Queue depth limit' : 'Lower Queue depth limit', Math.abs(5000 - now) / 100);
      await page.getByRole('button', { name: 'Run' }).click();
      assert.equal((await readResult(page)).correct, true);
    });
    await withDev({ f: 'dial-six', size }, async (page) => {
      const raise = await page.getByRole('button', { name: 'Raise Queue depth limit' }).boundingBox();
      await page.mouse.move(raise.x + 22, raise.y + 22);
      await page.mouse.down();
      await page.waitForTimeout(900);
      const early = (await getAnswer(page)).depth;
      await page.waitForTimeout(900);
      await page.mouse.up();
      const late = (await getAnswer(page)).depth;
      assert.ok(late - early > (early - 100) * 2, `faster after a second: ${early} then ${late}`);
      await page.waitForTimeout(200);
      assert.equal((await getAnswer(page)).depth, late, 'stops on release');
    });
  });

  test(`${size}: a right answer with the keyboard only`, async () => {
    await withDev({ f: 'availability', c: 'avail-three-tier', size }, async (page) => {
      await tabTo(page, '[role="spinbutton"]');
      await press(page, 'End');
      assert.equal(await values(page), '1.0000');
      await press(page, 'Home');
      assert.equal(await values(page), '0.0000');
      await press(page, '0', '9', '9', '9', '9'); // typing moves to the next digit
      assert.equal(await values(page), '0.9999');
      await press(page, 'ArrowUp');
      assert.equal(await values(page), '0.9999');
      await press(page, 'ArrowLeft', 'PageDown');
      assert.equal(await values(page), '0.9899');
      await press(page, 'PageUp', 'ArrowLeft', 'ArrowDown', 'ArrowUp');
      assert.equal(await values(page), '0.9999');
      await press(page, 'ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowUp');
      assert.equal(await values(page), '0.9999');
      assert.equal(await spin(page, 0).getAttribute('aria-valuemax'), '9');
      await tabTo(page, '[role="switch"]');
      await press(page, 'Space');
      await tabTo(page, '.sm-play-run');
      await press(page, 'Enter');
      assert.equal((await readResult(page)).correct, true);
    });
    await withDev({ f: 'availability', c: 'avail-exact-target', size }, async (page) => {
      await tabTo(page, '[role="spinbutton"]');
      await press(page, '0', '9', '9');
      await tabTo(page, '[role="switch"]');
      await press(page, 'Space');
      await tabTo(page, '.sm-play-run');
      await press(page, 'Enter');
      assert.equal((await readResult(page)).correct, true);
    });
    await withDev({ f: 'dial-six', size }, async (page) => {
      const next = async (name) => tabTo(page, `input[aria-label="${name}"]`);
      await next('Request timeout');
      await press(page, 'PageUp', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown');
      await next('Service copies');
      await press(page, 'End', 'Home', 'ArrowRight', 'ArrowUp');
      await next('Cache time to live');
      await press(page, 'PageUp', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown');
      await next('Database pool');
      await press(page, 'ArrowUp', 'ArrowUp', 'ArrowUp');
      await next('Retries');
      await press(page, 'ArrowUp', 'ArrowUp');
      await next('Queue depth limit');
      await press(page, 'PageUp', 'PageUp', 'PageUp', 'PageUp', 'PageUp', 'ArrowLeft');
      assert.equal(await page.getByRole('slider', { name: 'Request timeout' }).getAttribute('aria-valuetext'), '250 ms');
      await tabTo(page, '.sm-play-run');
      await press(page, 'Enter');
      assert.deepEqual((await readResult(page)).submits, [{ timeout: 250, copies: 3, ttl: 60, pool: 20, retries: 2, depth: 5000 }]);
    });
  });

  test(`${size}: reveal marks a wrong answer and shows the right value`, async () => {
    for (const { f, c } of [{ f: 'availability', c: 'avail-one' }, { f: 'availability', c: 'avail-three-tier' }, { f: 'dial-six', c: 'six-one' }]) {
      await withDev({ f, c, size }, async (page) => {
        const shot = async (name) => {
          if (!SHOTS) return;
          await mkdir(SHOTS, { recursive: true });
          await page.screenshot({ path: join(SHOTS, `${c}-${width}x${height}-${name}.png`) });
        };
        await clean(page);
        await shot('1-start');
        const key = await expectedAnswer(page);
        const half = f === 'dial-six' ? { ...key, copies: 7, ttl: 600, depth: 10000 } : { parts: [{ availability: '0.9000' }], flags: { meetsTarget: false } };
        await setAnswer(page, half);
        await shot('2-half');
        await submit(page);
        const marks = (label) => page.locator(`#host .sm-play-mark[aria-label="${label}"]`).count();
        assert.equal(await marks('Wrong'), f === 'dial-six' ? 3 : 2);
        assert.equal(await marks('Right'), f === 'dial-six' ? 3 : 0);
        const shown = await page.locator('.sm-dial-answer:not(:empty)').allTextContents();
        assert.deepEqual(shown, f === 'dial-six'
          ? ['Right: 3', 'Right: 60 s', 'Right: 5000 msg']
          : [`Right: ${key.parts[0].availability}`]);
        await clean(page);
        await shot('3-reveal');
        // locked: nothing moves
        const before = await getAnswer(page);
        if (f === 'dial-six') await page.getByRole('slider', { name: 'Retries' }).focus();
        else await spin(page, 0).focus();
        await press(page, 'End');
        assert.deepEqual(await getAnswer(page), before);
      });
    }
  });
}

test('phone: seven digits fit, and a bad view throws with its place', async () => {
  await withDev({ f: 'availability', c: 'avail-one', size: 'phone' }, async (page) => {
    const message = await page.evaluate(async () => {
      window.__dev.handle.destroy();
      const { mount } = await import('/systems-metro/game/src/play/dial/index.js');
      const host = document.getElementById('host');
      const view = (dial) => ({ ask: 'Set it.', dials: [{ id: 'x', label: 'Wide', ...dial }] });
      const open = (dial) => mount(host, { family: { family: 'wide', template: 'dial' }, view: view(dial), case: { id: 'w1' }, onSubmit() {} });
      let message = '';
      try { open({ min: 0, max: 1000000, decimals: 2 }); } catch (err) { message = err.message; }
      window.__dev.handle = open({ min: 0.5, max: 99999.99, decimals: 2, unit: 'ms' });
      return message;
    });
    assert.equal(message, 'family wide, case w1, view.dials[0]: over 7 digits');
    assert.equal(await page.locator('[role="spinbutton"]').count(), 7);
    assert.deepEqual(await getAnswer(page), { x: '0.50' });
    await clean(page);
  });
});

// The real shell: the ruling takes room from the screen, and the diagram must stay the same picture.
const WITH_DIAGRAM = ['ring-place-cause', 'quorum-pick-cause', 'stampede-guard-cause', 'shard-place-cause', 'bucket-gate-cause', 'weight-share-cause', 'quorum-size-cause'];

/** The board's box, and each node's column and row by rank. */
const picture = (page, holder = '.sm-dial-board') => page.evaluate((at) => {
  const board = document.querySelector(`${at} .sm-board`);
  const nodes = [...board.querySelectorAll('.sm-board-node')].map((n) => {
    const r = n.getBoundingClientRect();
    return { name: n.dataset.id, x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  const rank = (node, k) => new Set(nodes.filter((n) => n[k] < node[k] - 12).map((n) => Math.round(n[k] / 12))).size;
  const box = board.getBoundingClientRect();
  return { box: [Math.round(box.width), Math.round(box.height)], cells: nodes.map((n) => `${n.name} ${rank(n, 'x')},${rank(n, 'y')}`) };
}, holder);

test('real shell: a diagram keeps its cells from the start through the replay to the ruling', async () => {
  const { stations } = await json('../../systems-metro/game/content/index.json');
  const steps = Object.entries(stations).flatMap(([id, station]) => (station.steps ?? station)
    .flatMap((s, i) => (WITH_DIAGRAM.includes(s.family) ? [`${id}/${i + 1}`] : [])));
  assert.equal(steps.length, WITH_DIAGRAM.length);
  const server = await startServer();
  const browser = await chromium.launch();
  const replayed = []; // where the replay draws other cells
  try {
    for (const [width, height] of [[390, 844], [358, 620], [1280, 800]]) {
      for (const step of steps) {
        const at = `${step} ${width}x${height}`;
        const page = await browser.newPage({ viewport: { width, height } });
        await page.goto(`${server.url}/systems-metro/game/index.html?hook=1&seed=1#/${step}`);
        await page.locator('.sm-dial-board .sm-board-node').first().waitFor();
        await page.waitForTimeout(300);
        const start = await picture(page);
        await page.locator('.sm-play-run').click();
        await page.locator('.sm-replay-board .sm-board-node').first().waitFor();
        await page.waitForTimeout(300);
        const replay = await picture(page, '.sm-replay-board');
        // a box of 358x620 has no room for every arrangement
        if (height > 620 && `${replay.cells}` !== `${start.cells}`) replayed.push(`${at}: ${start.cells.join(' | ')} -> ${replay.cells.join(' | ')} in ${replay.box}`);
        await page.locator('[data-ga-action="skip"]').click();
        await page.locator('.sm-ui-play.is-ruled').waitFor();
        await page.waitForTimeout(500);
        const ruled = await picture(page);
        assert.deepEqual(ruled.cells, start.cells, at);
        if (width < 700) assert.deepEqual(ruled.box, start.box, at);
        const seen = await page.evaluate(() => {
          const view = document.querySelector('.sm-ui-play-board').getBoundingClientRect();
          const line = document.querySelector('.sm-play-end').getBoundingClientRect();
          return line.top >= view.top - 1 && line.bottom <= view.bottom + 1;
        });
        assert.ok(seen, `${at}: the kept line is out of sight`);
        await page.close();
      }
    }
    assert.deepEqual(replayed, []);
  } finally {
    await browser.close();
    await server.close();
  }
});

test('phone: a live sum against its limit, and a wheel arrow that cannot move its digit', async () => {
  await withDev({ f: 'availability', c: 'avail-one', size: 'phone' }, async (page) => {
    await page.evaluate(async () => {
      window.__dev.handle.destroy();
      const { mount } = await import('/systems-metro/game/src/play/dial/index.js');
      const open = (view) => mount(document.getElementById('host'), { family: { family: 'sum', template: 'dial' }, view: { ask: 'Set it.', ...view }, case: { id: 's1', limit: 4 }, onSubmit() {} });
      window.__dev.open = open;
      window.__dev.handle = open({ total: { limit: '$.limit' }, dials: [{ id: 'a', label: 'A', min: 0, max: 4 }, { id: 'b', label: 'B', min: 0, max: 4 }] });
    });
    const sum = page.locator('#host [role="status"].sm-dial-total');
    assert.equal(await sum.textContent(), '0 of 4 in all');
    await page.getByRole('slider', { name: 'A' }).press('End');
    await page.getByRole('button', { name: 'Raise B' }).click();
    assert.equal(await sum.textContent(), '5 of 4 in all: over the limit');
    await page.evaluate(() => {
      window.__dev.handle.destroy();
      window.__dev.handle = window.__dev.open({ dials: [{ id: 't', label: 'T', min: 98, max: 99.99, decimals: 2 }] });
    });
    const up = page.getByRole('button', { name: 'Raise T, digit 1 of 4' });
    assert.equal(await up.getAttribute('aria-disabled'), 'true');
    await up.dispatchEvent('click');
    await spin(page, 0).press('ArrowUp');
    assert.deepEqual(await getAnswer(page), { t: '98.00' });
  });
});

test('real shell: the last control is whole above Run on a phone, and the badges stay at the ruling', async () => {
  const server = await startServer();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    for (const step of ['L09-S07/2', 'L10-S05/3', 'L10-S03/3']) {
      await page.goto(`${server.url}/systems-metro/game/index.html?hook=1&seed=1#/${step}`);
      await page.reload();
      await page.locator('.sm-dial-board .sm-board-node').first().waitFor();
      await page.waitForTimeout(300);
      const over = await page.locator('.sm-ui-play-board').evaluate((el) => el.scrollHeight - el.clientHeight);
      assert.equal(over, 0, step);
    }
    await page.locator('.sm-play-run').click();
    await page.locator('[data-ga-action="skip"]').click();
    await page.locator('.sm-ui-play.is-ruled').waitFor();
    await page.waitForTimeout(300);
    assert.match(await page.locator('.sm-dial-board').innerText(), /budget \d+/); // the last picture's badge
    if (SHOTS) await page.screenshot({ path: join(SHOTS, 'ruled-badges.png') });
  } finally {
    await browser.close();
    await server.close();
  }
});
