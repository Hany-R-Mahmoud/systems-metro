// The walk of the trace template: readable at 13 stops on a phone, and part stops judged after reveal.
import assert from 'node:assert/strict';
import test from 'node:test';
import { openDev } from './mount.mjs';

// `real` reads content/families, else a test view of tests/b/views
async function open(f, viewport, real = true) {
  const dev = await openDev({ t: 'trace', f: 'trace-lookup' });
  await dev.page.setViewportSize(viewport);
  const url = new URL(dev.page.url());
  url.search = new URLSearchParams({ t: 'trace', f, ...(real ? { real: '1' } : {}) });
  await dev.page.goto(url.href);
  await dev.page.waitForFunction(() => window.__dev?.handle, null, { timeout: 5000 });
  return dev;
}

for (const viewport of [{ width: 390, height: 844 }, { width: 358, height: 620 }]) {
  test(`a walk of 13 stops is readable, ${viewport.width}`, async () => {
    const dev = await open('dns-lookup', viewport);
    try {
      for (let i = 0; i < 12; i++) {
        await dev.page.evaluate((from) => {
          const nodes = [...document.querySelectorAll('#host .sm-board-node')];
          const count = () => document.querySelectorAll('.sm-trace-stop').length;
          const was = count();
          for (let k = 0; k < nodes.length && count() === was; k++) nodes[(k + from) % nodes.length].click();
        }, i);
      }
      const seen = await dev.page.evaluate(() => {
        const screen = document.querySelector('.sm-play');
        screen.scrollTop = screen.scrollHeight;
        const box = document.querySelector('.sm-trace-walks').getBoundingClientRect();
        const run = document.querySelector('.sm-play-run').getBoundingClientRect();
        const stops = [...document.querySelectorAll('.sm-trace-stop')];
        const inSight = (el) => {
          const r = el.getBoundingClientRect();
          return r.top >= box.top - 1 && r.bottom <= Math.min(box.bottom, run.top) + 1 && r.top >= screen.getBoundingClientRect().top;
        };
        return { all: stops.length, rows: new Set(stops.filter(inSight).map((s) => s.offsetTop)).size, newest: inSight(stops.at(-1)) };
      });
      assert.equal(seen.all, 13);
      assert.ok(seen.rows > 3, `${seen.rows} rows in sight`);
      assert.ok(seen.newest, 'the newest stop is in sight');
      assert.deepEqual(dev.errors, []);
    } finally { await dev.close(); }
  });
}

test('part stops show right or wrong after reveal, never done', async () => {
  const dev = await open('trace-lookup', { width: 390, height: 844 }, false);
  try {
    await dev.page.evaluate(() => {
      const key = window.__dev.expected;
      // the first part right, the others cut short
      window.__dev.handle.setAnswer({ ...key, parts: key.parts.map((walk, i) => (i ? walk.slice(0, 2) : walk)) });
      window.__dev.handle.submit();
    });
    const stops = await dev.page.locator('.sm-play-stop').evaluateAll((els) => els.map((el) => [
      el.querySelector('.sm-play-ring').textContent, el.querySelector('.sm-play-mark')?.getAttribute('aria-label')]));
    assert.ok(stops.length > 1, 'the family has parts');
    assert.deepEqual(stops, stops.map((_, i) => [String(i + 1), i ? 'Wrong' : 'Right']));
    assert.deepEqual(dev.errors, []);
  } finally { await dev.close(); }
});

for (const viewport of [{ width: 390, height: 844 }, { width: 358, height: 620 }]) {
  test(`after a wrong Run both walks can be read in full, ${viewport.width}`, async () => {
    for (const [f, c] of [['id-token-walk'], ['code-flow', 'cf-code-used'], ['code-flow', 'cf-code-late'], ['code-flow', 'cf-refresh-refused']]) {
      const dev = await open(f, viewport);
      try {
        if (c) {
          const url = new URL(dev.page.url());
          url.searchParams.set('c', c);
          await dev.page.goto(url.href);
          await dev.page.waitForFunction(() => window.__dev?.handle, null, { timeout: 5000 });
        }
        const cut = await dev.page.evaluate(() => {
          const key = window.__dev.expected;
          const short = (walk) => walk.slice(0, 2);
          window.__dev.handle.setAnswer(key.parts ? { ...key, parts: key.parts.map(short) } : short(key));
          window.__dev.handle.submit();
          const screen = document.querySelector('.sm-play');
          screen.scrollTop = screen.scrollHeight;
          const walks = document.querySelector('.sm-trace-walks');
          const run = document.querySelector('.sm-play-run').getBoundingClientRect();
          return { inside: walks.scrollHeight - walks.clientHeight, under: Math.round(walks.getBoundingClientRect().bottom - run.top), rows: walks.children.length };
        });
        assert.equal(cut.rows, 2, `${f} ${c}: yours and the right one`);
        assert.ok(cut.inside <= 1 && cut.under <= 1, `${f} ${c}: ${JSON.stringify(cut)}`);
        assert.deepEqual(dev.errors, []);
      } finally { await dev.close(); }
    }
  });
}
