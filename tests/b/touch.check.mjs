// Real touch events on phones. Where a card's box or the screen scrolls, a swipe on a card scrolls and a hold
// carries; where nothing scrolls a touch drag starts at once. `SHOTS=<dir> node --test tests/b/touch.check.mjs`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { startServer } from './server.mjs';

const PHONES = [{ width: 358, height: 620 }, { width: 390, height: 844 }];
const CASES = [['sort', 'transport-pick'], ['sort', 'push-channel'], ['mark', 'offset-resume-cause'], ['order', 'wrap-layers']];
const CARD = '#host [data-ga-action^="item:"]';

let server;
let browser;
test.before(async () => {
  server = await startServer();
  browser = await chromium.launch();
});
test.after(async () => {
  await browser.close();
  await server.close();
});

async function phone(t, f, viewport, run) {
  const context = await browser.newContext({ viewport, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${server.url}/tests/b/page.html?${new URLSearchParams({ t, f, real: '1' })}`);
  await page.waitForFunction(() => window.__dev?.handle, null, { timeout: 30000 });
  const cdp = await context.newCDPSession(page);
  const send = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y }] });
  try {
    await run(page, send);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

const answer = (page) => page.evaluate(() => JSON.stringify(window.__dev.handle.getAnswer()));
const picked = (page) => page.locator('#host .sm-play-picked').count();
const centre = async (locator) => {
  const b = await locator.boundingBox();
  return [b.x + b.width / 2, b.y + b.height / 2];
};
/** How far down the boxes around a card stand, and how much more they have either way; null if nothing scrolls. */
const scroller = (card) => card.evaluate((el) => {
  let found = null;
  for (let a = el; a; a = a.parentElement) {
    if (a.scrollHeight <= a.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(a).overflowY)) continue;
    found ??= { top: 0, down: 0 };
    found.top += a.scrollTop;
    found.down += a.scrollHeight - a.clientHeight - a.scrollTop;
  }
  return found;
});

/** Where a card goes: a bin's sign, a tray, or for a list the last place. */
const targetOf = (page, t) => page.locator({ sort: '#host .sm-sort-bin', mark: '#host .sm-mark-tray', order: '#host .sm-order-track > li' }[t] ?? '#host .sm-play-target').first();

/** The finger, already down, goes to the target; near an edge it waits there for the screen to scroll. */
async function carry(page, send, target) {
  const { width, height } = page.viewportSize();
  for (let i = 0; i < 60; i += 1) {
    const [x, y] = await centre(target);
    if (y > 50 && y < height - 100) {
      await send('touchMove', x, y);
      return send('touchEnd');
    }
    await send('touchMove', Math.min(x, width - 2), y <= 50 ? 70 : height - 12);
    await page.waitForTimeout(60);
  }
  assert.fail('the target never came into sight');
}

async function holdAndMove(page, send, t, card) {
  const before = await answer(page);
  const [x, y] = await centre(card);
  const at = await scroller(card);
  await send('touchStart', x, y);
  await page.waitForTimeout(350);
  assert.equal(await page.locator('#host .sm-play-ghost').count(), 1, 'the hold picks the card up');
  assert.equal(await picked(page) > 0, true, 'and it looks held');
  assert.equal((await scroller(card))?.top, at?.top, 'a card held still scrolls nothing');
  assert.equal(await card.evaluate((el) => el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))), false, 'no menu');
  assert.equal(await page.evaluate(() => String(getSelection())), '');
  await send('touchMove', x + 12, y);
  if (process.env.SHOTS) {
    await mkdir(process.env.SHOTS, { recursive: true });
    await page.screenshot({ path: `${process.env.SHOTS}/held-${t}-${page.viewportSize().width}.png` });
  }
  await carry(page, send, targetOf(page, t));
  assert.notEqual(await answer(page), before, 'hold and move places the card');
  assert.equal(await page.locator('#host .sm-play-ghost').count(), 0);
}

async function swipe(page, send, card) {
  await card.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const at = await scroller(card);
  const by = at.down > at.top ? -150 : 150;
  const before = await answer(page);
  const [x, y] = await centre(card);
  await send('touchStart', x, y);
  for (let i = 1; i <= 8; i += 1) await send('touchMove', x, y + (by * i) / 8);
  await page.waitForTimeout(100);
  await send('touchMove', x, y + by); // the finger rests before it lifts: no fling
  await send('touchEnd');
  await page.waitForTimeout(250);
  const where = await card.evaluate((el) => JSON.stringify([...el.ownerDocument.querySelectorAll('.sm-play, .sm-play-tray')].map((x) => [x.className.slice(0, 20), x.scrollTop, x.scrollHeight - x.clientHeight, Math.round(x.getBoundingClientRect().top), Math.round(el.getBoundingClientRect().top)])));
  assert.notEqual((await scroller(card)).top, at.top, `the swipe scrolls: from ${JSON.stringify(at)} by ${by}, now ${where}`);
  assert.equal(await answer(page), before, 'the swipe places nothing');
  assert.equal(await picked(page), 0, 'the swipe picks nothing up');
  assert.equal(await page.locator('#host .sm-play-ghost').count(), 0);
}

for (const viewport of PHONES) {
  for (const [t, f] of CASES) {
    test(`${f} ${viewport.width}: swipe scrolls, hold carries, tap works`, () => phone(t, f, viewport, async (page, send) => {
      const cards = page.locator(CARD);
      const scrolls = await scroller(cards.first());
      if (viewport.width === 358) assert.ok(scrolls, 'this screen scrolls on the short phone');
      if (scrolls) {
        assert.equal(await cards.first().evaluate((el) => getComputedStyle(el).touchAction), 'pan-y');
        await swipe(page, send, cards.first());
        // a second swipe after the screen settled, from another card
        await swipe(page, send, cards.nth(1));
      }
      await cards.first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(800); // any glide left by the swipes is over
      if (scrolls) await holdAndMove(page, send, t, cards.first());

      const before = await answer(page);
      await cards.nth(1).tap();
      if (t === 'sort') await targetOf(page, t).locator('.sm-sort-sign').tap();
      assert.notEqual(await answer(page), before, 'a tap works');
    }));
  }

  test(`mark with two trays ${viewport.width}: a pick leaves the screen where it is`, () => phone('mark', 'offset-resume-cause', viewport, async (page) => {
    assert.equal(await page.locator('#host .sm-mark-tray').count() > 1, true);
    const tray = await page.locator('#host .sm-mark-tray').first().getAttribute('aria-label');
    const cards = page.locator(CARD);
    await cards.first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
    for (let i = 0; i < 4; i += 1) {
      const card = cards.nth(i);
      await card.evaluate((el) => el.scrollIntoView({ block: 'nearest' }));
      const was = await card.boundingBox();
      await card.tap();
      await page.waitForTimeout(150); // the press lift is over
      const now = await card.boundingBox();
      assert.ok(Math.abs(now.y - was.y) < 2, `card ${i + 1} moved from ${was.y} to ${now.y}`);
      assert.match(await page.locator('#host .sm-play-live').textContent(), new RegExp(tray));
      if (i < 2) assert.equal(await card.evaluate((el) => el.classList.contains('is-used')), true, `card ${i + 1} shows it is picked: ${await page.locator('#host .sm-play-live').textContent()}`);
    }
    if (process.env.SHOTS) {
      await mkdir(process.env.SHOTS, { recursive: true });
      await page.screenshot({ path: `${process.env.SHOTS}/picked-${viewport.width}.png` });
    }
  }));

  test(`hash-match, eight rows, ${viewport.width}: the last card is in sight or a line says there is more`, () => phone('mark', 'hash-match', viewport, async (page) => {
    const seen = await page.evaluate(async () => {
      const { generate } = await import('/content/families/hash-match/solve.js');
      const { mount } = await import('/systems-metro/game/src/play/mark/index.js');
      const file = await (await fetch('/content/families/hash-match/family.json')).json();
      window.__dev.handle.destroy();
      const host = document.getElementById('host');
      window.__dev.handle = mount(host, { family: { family: file.family, template: file.template, view: file.view }, view: file.view, case: generate(2, 'hash-match', 1), onSubmit() {} });
      await new Promise((done) => setTimeout(done, 200));
      const cards = host.querySelectorAll('[data-src]');
      const last = cards[cards.length - 1].getBoundingClientRect();
      const run = host.querySelector('.sm-play-run').getBoundingClientRect();
      return { n: cards.length, inSight: last.bottom <= run.top + 8, more: Boolean(host.querySelector('.has-more, .has-below')) };
    });
    assert.equal(seen.n, 8);
    assert.ok(seen.inSight || seen.more, JSON.stringify(seen));
  }));

  test(`a mouse never waits, ${viewport.width}`, () => phone('sort', 'transport-pick', viewport, async (page) => {
    await page.locator(CARD).first().scrollIntoViewIfNeeded();
    const [x, y] = await centre(page.locator(CARD).first());
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 20, y);
    assert.equal(await page.locator('#host .sm-play-ghost').count(), 1);
    await page.mouse.up();
  }));
}

test('a long press that is let go where it began leaves what was picked', () => phone('sort', 'transport-pick', PHONES[0], async (page, send) => {
  const card = page.locator(CARD).first();
  await card.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const before = await answer(page);
  const [x, y] = await centre(card);
  await send('touchStart', x, y);
  await page.waitForTimeout(300);
  await send('touchEnd');
  await page.waitForTimeout(100);
  assert.equal(await answer(page), before);
  assert.equal(await page.locator('#host .sm-play-ghost').count(), 0);
  assert.equal(await picked(page) <= 1, true);
}));

test('a screen that does not scroll drags at once', () => phone('sort', 'transport-pick', { width: 800, height: 1280 }, async (page, send) => {
  const card = page.locator(CARD).first();
  assert.equal(await scroller(card), null);
  assert.equal(await card.evaluate((el) => getComputedStyle(el).touchAction), 'none');
  const before = await answer(page);
  const [x, y] = await centre(card);
  await send('touchStart', x, y);
  await send('touchMove', x, y - 20);
  assert.equal(await page.locator('#host .sm-play-ghost').count(), 1, 'no hold');
  await carry(page, send, targetOf(page, 'sort'));
  assert.notEqual(await answer(page), before);
}));
