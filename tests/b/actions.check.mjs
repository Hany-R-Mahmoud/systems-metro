// node tests/b/actions.check.mjs: each template played to a right answer by data-ga-action and clicks alone,
// board names unbroken, link segments at 45 degree steps, and the newest replay pair in sight.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { openDev } from './mount.mjs';
import { layout } from '../../systems-metro/game/src/board/layout.js';

// ---- routes
const shortener = {
  nodes: [['v', 'Visitors', 0, 0], ['a', 'App servers', 1, 0], ['c', 'Cache', 2, 0], ['d', 'Database copies', 2, 1]]
    .map(([id, label, x, y]) => ({ id, label, at: [x, y], count: id === 'a' ? 9 : 1 })),
  links: [{ from: 'v', to: 'a' }, { from: 'a', to: 'c' }, { from: 'a', to: 'd', label: 'miss, save' }, { from: 'd', to: 'a' }],
};
const views = ['connect-small', 'connect-nine', 'place-wide', 'place-edge', 'trace-lookup', 'trace-cache-read'];
const diagrams = [shortener];
for (const f of views) {
  const { diagram } = JSON.parse(await readFile(new URL(`./views/${f}.json`, import.meta.url))).view;
  if (diagram && !JSON.stringify(diagram).includes('"$')) diagrams.push(diagram);
}
for (const diagram of diagrams) {
  for (let width = 326; width <= 1040; width += 17) {
    for (let height = 240; height <= 520; height += 35) {
      const r = layout(diagram, { width, height });
      for (const l of r.links) {
        l.points.slice(1).forEach(([x, y], i) => {
          const [dx, dy] = [Math.abs(x - l.points[i][0]), Math.abs(y - l.points[i][1])];
          assert.ok(Math.min(dx, dy, Math.abs(dx - dy)) <= 1.5, `${l.from}-${l.to} at ${width}x${height}: segment ${dx}x${dy}`);
        });
        if (diagram === shortener && l.to === 'a') {
          const [[x, y], a] = [l.points.at(-1), r.nodes.a];
          assert.ok(x <= a.x - r.nodeSize / 2 || x >= a.x + r.nodeSize / 2 + 3 || y <= a.y - r.nodeHeight / 2 - 3 || y >= a.y + r.nodeHeight / 2,
            `link into the stack ends under its outline at ${width}x${height}`);
        }
      }
    }
  }
}
console.log('routes ok');

// ---- play by action names
const unnamed = (page) => page.evaluate(() => {
  const shown = (el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
  const controls = [...document.querySelectorAll('#host :is(button, input, [role="spinbutton"])')].filter(shown);
  const names = controls.filter((el) => !el.disabled).map((el) => el.dataset.gaAction);
  return {
    missing: controls.filter((el) => !el.dataset.gaAction).map((el) => el.getAttribute('class')),
    twice: names.filter((n, i) => n && names.indexOf(n) !== i),
    names: names.join(' '),
  };
});
const named = async (page, where) => {
  const { missing, twice, names } = await unnamed(page);
  assert.deepEqual({ missing, twice }, { missing: [], twice: [] }, where);
  return names;
};
// the same click the game adapter sends
const act = async (page, id) => {
  const hit = await page.evaluate((name) => {
    const el = [...document.querySelectorAll('[data-ga-action]')].find((e) => e.dataset.gaAction === name && !e.disabled && e.getClientRects().length);
    el?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return Boolean(el);
  }, id);
  assert.ok(hit, `no control "${id}"`);
};

async function play(t, f, replay) {
  const where = `${t} ${f}`;
  let dev = await openDev({ t, f, replay });
  const first = await named(dev.page, where);
  await dev.close();
  dev = await openDev({ t, f, replay });
  const { page } = dev;
  try {
    assert.equal(await named(page, where), first, `${where}: names differ between two mounts`);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const expected = await page.evaluate(() => window.__dev.expected);
    const parts = expected.parts ?? [expected];
    for (const [i, part] of parts.entries()) {
      if (parts.length > 1) await act(page, await page.locator(`[data-ga-action="part:${i}"]`).count() ? `part:${i}` : `place:${i}`);
      if (t === 'mark') for (const id of part) await act(page, await page.locator(`[data-ga-action="item:${id}"]`).count() ? `item:${id}` : `node:${id}`);
      if (t === 'order') for (const id of part) await act(page, `item:${id}`);
      if (t === 'sort') for (const [id, bin] of Object.entries(part)) { await act(page, `item:${id}`); await act(page, `place:${bin}`); }
      if (t === 'place') for (const [slot, id] of Object.entries(part)) { await act(page, `item:${id}`); await act(page, `node:${slot}`); }
      if (t === 'connect') for (const [from, to] of part) { await act(page, `node:${from}`); await act(page, `node:${to}`); }
      if (t === 'trace') for (const id of part.slice(1)) await act(page, `node:${id}`);
      if (t === 'dial') {
        for (const [id, value] of Object.entries(part)) {
          const now = () => page.evaluate((k) => { const a = window.__dev.handle.getAnswer(); return Number((a.parts?.[0] ?? a)[k]); }, id);
          const places = await page.locator(`[data-ga-action^="digit:${id}:"]`).count();
          if (!places) {
            for (let n = 0; n < 500 && await now() !== Number(value); n += 1) await act(page, `${await now() < value ? 'plus' : 'minus'}:${id}`);
            continue;
          }
          const decimals = await page.evaluate((k) => {
            const box = document.querySelector(`[data-dial="${k}"] .sm-dial-wheels`);
            return [...box.children].slice([...box.children].findIndex((c) => c.classList.contains('sm-dial-point'))).length - 1;
          }, id);
          for (let i2 = 0; i2 < places; i2 += 1) {
            const step = 10 ** (places - 1 - i2) / 10 ** decimals;
            for (let n = 0; n < 10 && Math.abs(value - await now()) >= step - 1e-9; n += 1) await act(page, `${await now() < value ? 'plus' : 'minus'}:${id}:${i2}`);
          }
        }
      }
    }
    for (const [id, on] of Object.entries(expected.flags ?? {})) {
      if (await page.locator(`[data-ga-action="flag:${id}"]`).getAttribute('aria-checked') !== String(on)) await act(page, `flag:${id}`);
    }
    await named(page, where);
    await act(page, 'run');
    if (replay) { await named(page, `${where} replay`); await act(page, 'skip'); }
    if (replay) {
      await page.waitForSelector('[data-ga-action="replay"]');
      await act(page, 'replay');
      await named(page, `${where} replay again`);
      await act(page, 'skip');
    }
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => window.__dev.verdict?.correct), true, `${where}: not right`);
    await named(page, `${where} after reveal`);
    assert.deepEqual(dev.errors, [], where);
    console.log(`played ${where}`);
  } finally {
    await dev.close();
  }
}
for (const [t, f, replay] of [['mark', 'lru-evict', true], ['order', 'cache-aside'], ['sort', 'sort-two'], ['place', 'place-wide'],
  ['connect', 'connect-small'], ['trace', 'trace-cache-read', true], ['dial', 'availability']]) await play(t, f, replay);

// ---- names on the board never break inside a word
{
  const dev = await openDev({ t: 'place', f: 'place-wide' });
  const { page } = dev;
  try {
    for (const width of [358, 390]) {
      await page.setViewportSize({ width, height: 844 });
      const bad = await page.evaluate(async (diagram) => {
        const { mountBoard } = await import('/systems-metro/game/src/board/board.js');
        const out = [];
        const check = () => {
          for (const label of document.querySelectorAll('.sm-board-label')) {
            const text = label.firstChild;
            for (const m of (text?.data ?? '').matchAll(/\S+/g)) {
              const range = document.createRange();
              range.setStart(text, m.index);
              range.setEnd(text, m.index + m[0].length);
              if (range.getClientRects().length > 1) out.push(`${m[0]} broken`);
            }
            if (label.scrollWidth > label.parentElement.clientWidth) out.push(`${label.textContent} wider than its node`);
            if (parseFloat(getComputedStyle(label).fontSize) < 12) out.push(`${label.textContent} under 12px`);
          }
        };
        check(); // the template's own diagram
        const box = Object.assign(document.createElement('div'), { style: `position:fixed;left:12px;top:0;width:${innerWidth - 24}px;height:300px` });
        document.body.append(box);
        const board = mountBoard(box, { diagram, interactive: true });
        check();
        board.destroy();
        box.remove();
        return out;
      }, shortener);
      assert.deepEqual(bad, [], `names at ${width}`);
    }
    console.log('names ok');
  } finally {
    await dev.close();
  }
}

// ---- five keys leaving on a phone: the newest pair stays in sight
{
  const dev = await openDev({ t: 'order', f: 'cache-aside' });
  const { page } = dev;
  try {
    const bad = await page.evaluate(async () => {
      window.__dev.handle.destroy();
      const { mountFrame } = await import('/systems-metro/game/src/play/frame.js');
      const ids = 'ABCDEFG'.split('');
      const bound = {
        ask: 'Which keys leave?', items: ids.map((id) => ({ id, label: id })), replay: { room: 2 },
        facts: [{ label: 'Room', value: '2' }], strips: [{ label: 'Reads', items: ids.map((label) => ({ label })) }],
      };
      const frames = ids.map((id, i) => ({ at: i, holds: ids.slice(Math.max(0, i - 1), i + 1), note: `Read ${id}` }));
      const frame = mountFrame(document.getElementById('host'), { bound });
      frame.replay(frames, { called: ids.slice(0, 5) });
      const out = [];
      for (let n = 0; n < 20; n += 1) {
        const step = document.querySelector('[data-ga-action="step"]');
        if (!step) break;
        await new Promise((done) => setTimeout(done, 400)); // or it counts as a double press
        step.click();
        await new Promise((done) => setTimeout(done, 700));
        const newest = [...document.querySelectorAll('.sm-replay-pair.is-landed')].at(-1);
        const stage = document.querySelector('.sm-replay-stage')?.getBoundingClientRect();
        if (!newest || !stage) continue;
        const r = newest.getBoundingClientRect();
        if (r.bottom > stage.bottom + 1 || r.top < stage.top - 1) out.push(`step ${n}: pair ${Math.round(r.top)}-${Math.round(r.bottom)}, stage ends ${Math.round(stage.bottom)}`);
      }
      return out;
    });
    assert.deepEqual(bad, [], 'newest pair');
    console.log('newest pair ok');
  } finally {
    await dev.close();
  }
}
