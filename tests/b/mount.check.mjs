// The frame and the mover through the dummy template: drag, tap and keyboard at both sizes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openDev, expectedAnswer, setAnswer, getAnswer, submit, readResult, smallTargets, pageScroll, leftovers } from './mount.mjs';
import { startServer } from './server.mjs';

const item = (page, id) => page.locator(`[data-item="${id}"]`);
const bin = (page, id) => page.locator(`[data-bin="${id}"]`);
const bodyOf = (page, id) => page.locator('.sm-play-dummy-bin').filter({ has: bin(page, id) });

async function drag(page, id, to) {
  const a = await item(page, id).boundingBox();
  const b = await bodyOf(page, to).boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height - 20, { steps: 5 });
  await page.mouse.up();
}

const tap = async (page, id, to) => {
  await item(page, id).click();
  await bin(page, to).click();
};

async function keys(page, id, to) {
  await item(page, id).focus();
  await page.keyboard.press('Enter');
  await bin(page, 'safe').focus();
  if (to === 'unsafe') await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  const lost = await page.evaluate(() => document.activeElement === document.body);
  assert.equal(lost, false, 'focus is kept after a move');
}

for (const size of ['phone', 'desktop']) {
  test(`dummy template at ${size} size`, async () => {
    const dev = await openDev({ t: 'dummy', f: 'dummy', size });
    const { page } = dev;
    try {
      assert.deepEqual(await smallTargets(page), []);
      assert.deepEqual(await pageScroll(page), []);
      const run = page.locator('.sm-play-run');
      const stop = page.locator('.sm-play-stop');
      await stop.nth(1).click();
      await run.click({ force: true }); // aria-disabled, still pressable
      assert.equal((await readResult(page)).submits.length, 0, 'an unfinished answer does not submit');
      assert.equal(await stop.nth(0).getAttribute('aria-current'), 'step', 'Run goes to the unfinished part');
      assert.equal(await page.locator('.sm-play-note').isVisible(), true);

      for (const [part, move] of [[0, drag], [1, tap]]) {
        await stop.nth(part).click();
        await move(page, 'GET', 'safe');
        await move(page, 'PUT', 'safe');
        await move(page, 'POST', 'unsafe');
      }
      const key = await expectedAnswer(page);
      assert.deepEqual((await getAnswer(page)).parts, key.parts);

      // a drop outside puts the piece back where it was; the tray target removes it
      const box = await item(page, 'GET').boundingBox();
      await page.mouse.move(box.x + 10, box.y + 10);
      await page.mouse.down();
      await page.mouse.move(5, 5, { steps: 4 });
      await page.mouse.up();
      assert.equal((await getAnswer(page)).parts[1].GET, 'safe');
      await item(page, 'GET').click();
      await page.locator('.sm-play-dummy-home').click();
      assert.equal((await getAnswer(page)).parts[1].GET, undefined);
      await page.locator('.sm-play-undo').click();
      assert.equal((await getAnswer(page)).parts[1].GET, 'safe');

      await item(page, 'PUT').click();
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.sm-play-picked').count(), 0);

      // a tap on an external target reaches the mover once, through press()
      await item(page, 'GET').click();
      const body = await bodyOf(page, 'unsafe').boundingBox();
      await page.mouse.click(body.x + body.width / 2, body.y + body.height - 12);
      assert.equal((await getAnswer(page)).parts[1].GET, 'unsafe');

      await keys(page, 'GET', 'safe');
      await keys(page, 'GET', 'unsafe');
      await page.keyboard.press('Backspace');
      assert.equal((await getAnswer(page)).parts[1].GET, 'safe', 'Backspace takes the last move back');

      await page.locator('.sm-play-flag').focus();
      await page.keyboard.press('Space');
      assert.deepEqual(await smallTargets(page), []);
      assert.deepEqual(await pageScroll(page), []);
      await run.click();
      await run.click({ force: true });
      const result = await readResult(page);
      assert.deepEqual(result.submits, [key]);
      assert.equal(result.correct, true);
      assert.deepEqual(await leftovers(page), []);
      assert.deepEqual(dev.errors, []);
    } finally {
      await dev.close();
    }
  });
}

test('setAnswer, submit and getAnswer keep the answer unchanged', async () => {
  const dev = await openDev({ t: 'dummy', f: 'dummy' });
  try {
    const key = await expectedAnswer(dev.page);
    await setAnswer(dev.page, key);
    assert.deepEqual(await getAnswer(dev.page), key);
    await submit(dev.page);
    await submit(dev.page);
    assert.deepEqual((await readResult(dev.page)).submits, [key]);
  } finally {
    await dev.close();
  }
});

test('the server stays inside the root', async () => {
  const server = await startServer();
  try {
    const status = async (path) => (await fetch(server.url + path)).status;
    assert.equal(await status('/package.json'), 200);
    for (const path of ['/', '/data', '/data/', '/..%2f..%2fpackage.json', '/.git', '/node_modules/playwright/package.json']) {
      assert.equal(await status(path), 404, path);
    }
  } finally {
    await server.close();
  }
});
