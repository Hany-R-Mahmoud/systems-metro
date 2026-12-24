// Mount check of the mark template. SHOTS=<dir> also writes screenshots.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { checkView } from './check-view.mjs';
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
  // the tray that sticks at the foot lies over what scrolls under it, as Run does
  const stuck = (el) => { const tray = el.closest('.sm-play-tray'); return Boolean(tray) && getComputedStyle(tray).position === 'sticky'; };
  return seen.flatMap((a, i) => seen.slice(i + 1)
    .filter((b) => stuck(a.el) === stuck(b.el) && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)
    .map((b) => `${a.el.textContent} over ${b.el.textContent}`));
});

// `scrolls`: six trays run past the fold (the play screen scrolls on a phone); the page itself still may not scroll
async function clean(page, where, scrolls = false) {
  const stray = await pageScroll(page);
  assert.deepEqual(scrolls ? stray.filter((line) => !/sm-mark-|sm-play-flag/.test(line)) : stray, [], where);
  assert.deepEqual(await smallTargets(page), [], where);
  assert.deepEqual((await overlaps(page)).filter((line) => !scrolls || !/ over (Run|Undo)$/.test(line)), [], where); // Run and Undo are sticky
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

// a phone with touch, on a real family
async function phone(f, viewport = { width: 358, height: 620 }) {
  const dev = await openDev({ t: 'mark', f: 'lru-evict' });
  const context = await dev.page.context().browser().newContext({ viewport, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const url = new URL(dev.page.url());
  url.search = new URLSearchParams({ t: 'mark', f, real: '1' });
  await page.goto(url.href);
  await page.waitForFunction(() => window.__dev?.handle, null, { timeout: 5000 });
  return { page, close: dev.close };
}

for (const viewport of [{ width: 390, height: 844 }, { width: 358, height: 620 }]) {
  test(`the box of cards takes its height, the screen scrolls and says there is more, ${viewport.width}`, async () => {
    const { page, close } = await phone('graphql-fields', viewport);
    try {
      const seen = await page.evaluate(() => {
        const tray = document.querySelector('.sm-play-tray');
        const page = document.querySelector('.sm-play');
        return {
          whole: tray.scrollHeight <= tray.clientHeight + 1,
          // the cards stick above Run: what may be missed is the page under them
          below: page.scrollTop + page.clientHeight < page.scrollHeight - 16,
          more: Boolean(document.querySelector('.sm-play-run.has-below')),
        };
      });
      assert.ok(seen.whole, 'no card is cut inside its box');
      assert.equal(seen.more, seen.below, JSON.stringify(seen));
    } finally { await close(); }
  });

  test(`the tapped card stays where it was, ${viewport.width}`, async () => {
    const { page, close } = await phone('graphql-fields', viewport);
    try {
      for (let i = 0; i < 7; i++) {
        const card = page.locator('#host [data-src]').nth(i);
        await card.scrollIntoViewIfNeeded();
        const was = await card.evaluate((el) => el.getBoundingClientRect().top);
        await card.tap();
        await page.waitForTimeout(150); // the press lift is over
        assert.ok(Math.abs(await card.evaluate((el) => el.getBoundingClientRect().top) - was) < 4, `card ${i + 1}`);
      }
    } finally { await close(); }
  });
}

for (const viewport of [{ width: 390, height: 844 }, { width: 358, height: 620 }]) {
  test(`no pick is cut in a tray, wrong answer and reveal included, ${viewport.width}`, async () => {
    for (const [f, c] of [['exposed-spots', 'ex-nothing'], ['csrf-lands', 'cl-wide-open']]) {
      const { page, close } = await phone(f, viewport);
      try {
        const url = new URL(page.url());
        url.searchParams.set('c', c);
        await page.goto(url.href);
        await page.waitForFunction(() => window.__dev?.handle, null, { timeout: 5000 });
        const whole = () => page.locator('.sm-mark-trays').evaluate((el) => el.scrollHeight <= el.clientHeight + 1);
        const cards = await page.locator('#host [data-src]').count();
        for (let i = 0; i < cards; i++) await page.locator('#host [data-src]').nth(i).tap();
        assert.ok(await whole(), `${c} every card picked`);
        await page.locator('#host .sm-play-run').tap();
        assert.ok(await whole(), `${c} after Run`);
      } finally { await close(); }
    }
  });
}

test('places that fill a strip carry the strip numbers', async () => {
  const { page, close } = await phone('lru-evict-cause', { width: 390, height: 844 });
  try {
    const open = () => page.evaluate(() => [...document.querySelectorAll('.sm-play-strip-item')].flatMap((el, i) => (el.classList.contains('is-open') ? [String(i + 1)] : [])));
    const places = await open();
    assert.ok(places.length > 1);
    assert.deepEqual(await page.locator('.sm-mark-slot').allTextContents(), places);
    await page.locator('#host [data-src]').first().tap();
    assert.deepEqual(await page.locator('.sm-mark-row .sm-mark-no, .sm-mark-slot').allTextContents(), places);
    assert.match(await page.locator('[data-in="0:0"]').getAttribute('aria-label'), new RegExp(`place ${places[0]}$`));
  } finally { await close(); }
});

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
      assert.deepEqual(await slots(), [''], 'one open place without a number, however many keys leave');
      await dev.page.click(src('B'));
      assert.deepEqual(await slots(), ['']);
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
      await clean(page, 'start', true);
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
      await clean(page, 'half played', true);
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
        await clean(page, `${c} half`, c === 'big-1');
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

// ---- cause steps (docs/template-views.md section 9) and what only a real play shows

// page.html judges with `solve` alone: mount again with the fixture's own judge, accepts and replay
const playCause = (page, id) => page.evaluate(async (caseId) => {
  const src = '/systems-metro/game/src/play';
  const [{ mount }, { judge }, module, file] = await Promise.all([
    import(`${src}/mark/index.js`), import(`${src}/answer.js`),
    import('/tests/b/views/lru-evict-cause.solve.js'), fetch('/tests/b/views/lru-evict-cause.json').then((r) => r.json()),
  ]);
  const c = file.cases.find((x) => x.id === caseId);
  const family = { family: file.family, template: file.template, view: file.view };
  const dev = window.__dev;
  dev.handle.destroy();
  dev.verdict = null;
  dev.ended = null;
  dev.handle = mount(document.getElementById('host'), {
    family,
    view: file.view,
    case: c,
    async onSubmit(answer) {
      dev.verdict = judge({ family, module, case: c, answer });
      dev.ended = await dev.handle.replay(module.replay(c, answer));
      if (dev.ended.ended) dev.handle.reveal(dev.verdict.expected, dev.verdict);
    },
  });
}, id);

test('check-view takes the cause family without expect, and reports an entry judge calls wrong', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'sm-cause-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = JSON.parse(await readFile(new URL('./views/lru-evict-cause.json', import.meta.url), 'utf8'));
  const solve = await readFile(new URL('./views/lru-evict-cause.solve.js', import.meta.url), 'utf8');
  await writeFile(join(dir, 'family.json'), JSON.stringify(file));
  await writeFile(join(dir, 'cases.json'), JSON.stringify({ cases: file.cases }));
  await writeFile(join(dir, 'solve.js'), solve);
  assert.deepEqual(await checkView(dir), []);
  // a second folder, because a module is imported once
  const bad = join(dir, 'bad');
  await mkdir(bad);
  await writeFile(join(bad, 'family.json'), JSON.stringify(file));
  await writeFile(join(bad, 'cases.json'), JSON.stringify({ cases: [file.cases[0]] }));
  await writeFile(join(bad, 'solve.js'), solve.replace('export function accepts(c) {', "export function accepts() { return [{ parts: [['B']] }, { parts: [['Q']] }]; }\nfunction unused(c) {"));
  const problems = (await checkView(bad)).join('\n');
  assert.match(problems, /accepts 1: judge calls it wrong/);
  assert.match(problems, /accepts 2.*unknown item "Q"/);
});

// the replay is stepped on a paused clock, so a busy machine can't end it before it is read
const holdClock = async (page) => {
  await page.clock.install();
  await page.reload();
  await page.waitForFunction(() => window.__dev?.handle);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
};
const stepUntilLeft = async (page, n) => {
  // a second of the paused clock: a hold ends, and the next press is not the second of a double press
  for (await page.clock.runFor(1000); (await page.locator('.sm-replay-pair.is-landed').count()) < n; await page.clock.runFor(1000)) await page.locator('#host [data-ga-action="step"]').click();
  // real time, for the drop to finish
  await new Promise((done) => setTimeout(done, 600));
};

for (const size of Object.keys(SIZES)) {
  test(`cause step by pointer and keyboard, ${size}`, async () => {
    const dev = await openDev({ t: 'mark', f: 'lru-evict-cause', size });
    const { page } = dev;
    const places = () => page.locator('#host .sm-play-strip-item').allTextContents();
    const shot = (name) => SHOTS && page.screenshot({ path: `${SHOTS}/cause-${name}-${size}.png` });
    const finish = async () => {
      await page.getByRole('button', { name: 'Next' }).click();
      await page.waitForFunction(() => window.__dev.ended);
      return page.evaluate(() => window.__dev.verdict.correct);
    };
    try {
      for (const [keys, right] of [[['A'], true], [['A', 'A'], true], [['A', 'C'], true], [['C', 'A'], true], [[], false], [['B'], false]]) {
        await playCause(page, 'cause-01');
        for (const id of keys) await page.click(`#host [data-src="${id}"]`);
        await page.click('#host .sm-play-run');
        assert.equal(await finish(), right, `pointer ${keys}`);
        assert.equal(await page.locator('.sm-play-verdict').textContent(), right ? 'Right' : 'Wrong');

        await playCause(page, 'cause-01');
        for (const id of keys) {
          await page.focus('#host [data-src][tabindex="0"]');
          await page.keyboard.press('Home');
          for (let i = 0; i < 'ABC'.indexOf(id); i += 1) await page.keyboard.press('ArrowRight');
          await page.keyboard.press('Enter');
        }
        await page.focus('#host .sm-play-run');
        await page.keyboard.press('Enter');
        assert.equal(await finish(), right, `keyboard ${keys}`);
      }

      // open places fill live, and the replay names the key that had to leave
      await holdClock(page);
      await playCause(page, 'cause-01');
      await page.clock.pauseAt(Date.now() + 60_000);
      assert.deepEqual(await places(), ['A', 'B', 'C', 'open place', 'open place', 'D']);
      await shot('1-start');
      await page.click('#host [data-src="C"]');
      assert.deepEqual(await places(), ['A', 'B', 'C', 'C', 'open place', 'D']);
      await page.click('#host [data-src="A"]');
      assert.deepEqual(await places(), ['A', 'B', 'C', 'C', 'A', 'D']);
      assert.equal(await page.locator('#host .sm-play-strip-item.is-open').count(), 0);
      await shot('2-two');
      await page.click('#host .sm-play-run');
      await stepUntilLeft(page, 1);
      await shot('3-leaves');
      assert.deepEqual(await page.locator('.sm-replay-pair.is-landed .sm-replay-tile').allTextContents(), ['B', 'B']);
      assert.equal(await page.locator('#host .sm-play-strip-item.is-lit').textContent(), 'D');
      assert.deepEqual(await pageScroll(page), []);
      for (const step = page.locator('#host [data-ga-action="step"]'); await step.count(); await page.clock.runFor(1000)) await step.click();
      await page.clock.runFor(2000);
      assert.equal(await page.locator('.sm-replay').count(), 1); // the last picture waits for Next
      await page.locator('#host [data-ga-action="next"]').click();
      await page.clock.runFor(100);
      assert.equal(await page.locator('.sm-replay').count(), 0);
      await shot('4-reveal');
      assert.deepEqual(await smallTargets(page), []);
      assert.deepEqual(await pageScroll(page), []);
      assert.deepEqual(dev.errors, []);
    } finally { await dev.close(); }
  });

  test(`a card dragged out of a tray leaves focus on a button, ${size}`, async () => {
    const dev = await openDev({ t: 'mark', f: 'lru-evict', c: 'lru-02', size });
    const { page } = dev;
    try {
      await page.click('#host [data-src="B"]');
      const centre = async (selector) => {
        const box = await page.locator(selector).boundingBox();
        return [box.x + box.width / 2, box.y + box.height / 2];
      };
      const from = await centre('#host [data-in="0:0"]');
      const sources = await page.locator('#host .sm-mark-sources').boundingBox();
      await page.mouse.move(...from);
      await page.mouse.down();
      await page.mouse.move(sources.x + 4, sources.y + 4, { steps: 8 });
      await page.mouse.up();
      assert.equal(await page.locator('#host [data-in]').count(), 0);
      assert.equal(await page.evaluate(() => document.activeElement.matches('#host button')), true);
      assert.equal(await page.locator('#host .sm-play-target').count(), 0);
      assert.deepEqual(dev.errors, []);
    } finally { await dev.close(); }
  });

  test(`replay with several keys leaving (lru-06), ${size}`, async () => {
    const dev = await openDev({ t: 'mark', f: 'lru-evict', c: 'lru-06', size, replay: true });
    const { page } = dev;
    try {
      await holdClock(page);
      await page.clock.pauseAt(Date.now() + 60_000);
      await setAnswer(page, { parts: [['A', 'B']] });
      await submit(page);
      await stepUntilLeft(page, 5);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/lru06-leaves-${size}.png` });
      const pairs = await page.locator('.sm-replay-pair').evaluateAll((els) => els.map((el) => [...el.querySelectorAll('.sm-replay-tile')].map((x) => x.textContent).join(' ')));
      assert.deepEqual(pairs, ['A A', 'B B', 'C none', 'D none', 'A none']);
      assert.deepEqual(await pageScroll(page), []);
      assert.deepEqual(dev.errors, []);
    } finally { await dev.close(); }
  });
}

// ---- `total`: one limit for all trays

// page.html mounts a family as written: mount again with a view and case the test hands in
const mountView = (page, family, view, c) => page.evaluate(async (a) => {
  const src = '/systems-metro/game/src/play';
  const [{ mount }, { judge }] = await Promise.all([import(`${src}/mark/index.js`), import(`${src}/answer.js`)]);
  const module = a.family === 'made' ? null : await import(`/content/families/${a.family}/solve.js`);
  const dev = window.__dev;
  dev.handle.destroy();
  dev.submits = [];
  dev.verdict = null;
  dev.handle = mount(document.getElementById('host'), {
    family: { family: a.family, template: 'mark', view: a.view },
    view: a.view,
    case: a.c,
    onSubmit(answer) {
      dev.submits.push(answer);
      if (module) dev.verdict = judge({ family: { family: a.family, template: 'mark', view: a.view }, module, case: a.c, answer });
    },
  });
}, { family, view, c });

const shared = (more = {}) => ({
  ask: 'Mark at most two.',
  items: ['a', 'b', 'c', 'd'].map((id) => ({ id, label: id.toUpperCase() })),
  total: '$.limits.saves',
  parts: [{ label: 'First' }, { label: 'Second' }],
  ...more,
});
const TWO = { id: 'made-1', limits: { saves: 2 } };

const centre = async (page, selector) => {
  const box = await page.locator(selector).boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
};
const dragTo = async (page, from, to) => {
  await page.locator(to).scrollIntoViewIfNeeded();
  const a = await centre(page, from);
  const b = await centre(page, to);
  await page.mouse.move(...a);
  await page.mouse.down();
  await page.mouse.move(...b, { steps: 5 });
  await page.mouse.up();
};

const counts = (page) => page.locator('#host .sm-mark-count').allTextContents();
const free = (page) => page.locator('#host .sm-mark-tray').evaluateAll((els) => els.map((el) => el.querySelectorAll('.sm-mark-slot:not(.is-spare)').length));
const lists = async (page) => (await getAnswer(page)).parts;
const said = (page, words) => page.waitForFunction((w) => [...document.querySelectorAll('#host [aria-live]')].some((el) => el.textContent.includes(w)), words, { timeout: 2000 });
const bin = (p) => `#host .sm-mark-tray:nth-child(${p + 1})`;

for (const size of Object.keys(SIZES)) {
  test(`total: one limit for all trays by tap, drag and keyboard, ${size}`, async () => {
    const dev = await openDev({ t: 'mark', f: 'lru-evict', size });
    const { page } = dev;
    const full = async (p, where) => {
      assert.deepEqual(await counts(page), ['2 of 2 in all', '2 of 2 in all'], where);
      assert.deepEqual(await free(page), [0, 0], where);
      await said(page, `${p} is full.`);
    };
    const toCard = async (id) => {
      await page.focus('#host [data-src][tabindex="0"]');
      await page.keyboard.press('Home');
      for (let i = 0; i < 'abcd'.indexOf(id); i += 1) await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
    };
    try {
      // tap
      await mountView(page, 'made', shared(), TWO);
      assert.deepEqual(await counts(page), ['0 of 2 in all', '0 of 2 in all']);
      assert.deepEqual(await free(page), [2, 2]);
      await page.click(src('a'));
      assert.deepEqual(await counts(page), ['1 of 2 in all', '1 of 2 in all']);
      assert.deepEqual(await free(page), [1, 1]);
      await page.click(head(1));
      await page.click(src('b'));
      await page.click(src('c'));
      assert.deepEqual(await lists(page), [['a'], ['b']], 'a tray with one card refuses, it does not swap');
      await full('Second', 'tap');
      assert.equal(await page.locator(`${bin(1)}.is-refused`).count(), 1);
      await clean(page, 'full', true);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/total-full-${size}.png` });
      await page.click('[data-in="0:0"]');
      assert.deepEqual(await counts(page), ['1 of 2 in all', '1 of 2 in all']);
      assert.deepEqual(await free(page), [1, 1], 'taking one out frees both');
      await page.click(src('c'));
      assert.deepEqual(await lists(page), [[], ['b', 'c']]);
      await page.click(head(0));
      assert.equal(await page.locator(`${bin(0)} .sm-mark-empty`).textContent(), 'Nothing here', 'no offer to put a card in a full tray');

      // drag
      await mountView(page, 'made', shared(), TWO);
      await dragTo(page, src('a'), bin(0));
      await dragTo(page, src('b'), bin(1));
      await dragTo(page, src('c'), bin(1));
      assert.deepEqual(await lists(page), [['a'], ['b']]);
      await full('Second', 'drag');
      await dragTo(page, '[data-in="0:0"]', bin(1));
      assert.deepEqual(await lists(page), [[], ['b', 'a']], 'a move at the limit works');
      await dragTo(page, '[data-in="1:1"]', '.sm-mark-sources');
      assert.deepEqual(await counts(page), ['1 of 2 in all', '1 of 2 in all']);

      // keyboard
      await mountView(page, 'made', shared(), TWO);
      await toCard('a');
      await page.focus(head(1));
      await page.keyboard.press('Enter');
      await toCard('b');
      await toCard('c');
      assert.deepEqual(await lists(page), [['a'], ['b']]);
      await full('Second', 'keyboard');
      await page.focus('[data-in="0:0"]');
      await page.keyboard.press('Enter');
      assert.deepEqual(await free(page), [1, 1]);
      await toCard('c');
      assert.deepEqual(await lists(page), [[], ['b', 'c']]);

      // a part's own max still counts, and the tighter limit wins
      await mountView(page, 'made', shared({ parts: [{ label: 'First', max: 1 }, { label: 'Second', max: 3 }] }), TWO);
      assert.deepEqual(await counts(page), ['0 of 1', '0 of 2 in all']);
      assert.deepEqual(await free(page), [1, 2]);
      await page.click(src('a'));
      await page.click(src('b'));
      assert.deepEqual(await lists(page), [['b'], []], 'max 1 moves the mark');
      await page.click(head(1));
      await page.click(src('c'));
      await page.click(src('d'));
      assert.deepEqual(await lists(page), [['b'], ['c']]);
      await said(page, 'Second is full.');

      // one mark in all: it swaps in its own tray and the other tray refuses
      await mountView(page, 'made', shared(), { id: 'made-2', limits: { saves: 1 } });
      await page.click(src('a'));
      await page.click(src('b'));
      assert.deepEqual(await lists(page), [['b'], []]);
      await page.click(head(1));
      await page.click(src('c'));
      assert.deepEqual(await lists(page), [['b'], []]);
      await said(page, 'Second is full.');
      await dragTo(page, '[data-in="0:0"]', bin(1));
      assert.deepEqual(await lists(page), [[], ['b']]);
      assert.deepEqual(dev.errors, []);
    } finally { await dev.close(); }
  });

  test(`total on offset-resume-cause, ${size}`, async () => {
    const dev = await openDev({ t: 'mark', f: 'lru-evict', size });
    const { page } = dev;
    const file = read('../../content/families/offset-resume-cause/family.json');
    const c = read('../../content/families/offset-resume-cause/cases.json').cases[0];
    const view = { ...file.view, total: '$.limits.saves', parts: file.view.parts.map(({ label }) => ({ label })) };
    const { accepts } = await import('../../content/families/offset-resume-cause/solve.js');
    const right = accepts(c).find((a) => a.parts[1].length === 2);
    try {
      await mountView(page, 'offset-resume-cause', view, c);
      assert.deepEqual(await counts(page), ['0 of 2 in all', '0 of 2 in all']);
      await clean(page, 'start', true);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/offset-start-${size}.png` });
      await page.click(head(1));
      for (const id of right.parts[1]) await page.click(src(id));
      assert.deepEqual(await counts(page), ['2 of 2 in all', '2 of 2 in all']);
      await page.click(head(0));
      await page.click(src(c.records.map((r) => `r${r.n}`).find((id) => !right.parts[1].includes(id))));
      assert.deepEqual(await lists(page), right.parts, 'the third commit is refused');
      await clean(page, 'full', true);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/offset-full-${size}.png` });
      await page.click('.sm-play-run');
      assert.equal((await readResult(page)).correct, true);
      assert.deepEqual(dev.errors, []);
    } finally { await dev.close(); }
  });
}
