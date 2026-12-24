// node tests/b/keyboard.check.mjs [family ...]: each template answered with the keyboard alone at two sizes, with what
// the live region says (a cause step also with a wrong answer); then reduced motion (nothing moves) and touch drag near the edge of a short phone.
// One line per fault, exit 1 if any. --log also prints every sentence announced.
import { chromium } from 'playwright';
import { startServer } from './server.mjs';

const ALL = [['mark', 'loss-stall'], ['mark', 'lru-evict-cause'], ['order', 'wrap-layers'], ['sort', 'transport-pick'],
  ['dial', 'repeat-effect'], ['connect', 'hash-route'], ['mark', 'load-cascade'], ['trace', 'dns-lookup'], ['place', 'cache-place'],
  ['dial', 'ttl-fresh-cause'], ['mark', 'evict-compare-cause'], ['dial', 'stampede-guard-cause']];
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const families = ALL.filter(([, f]) => !only.length || only.includes(f));
const log = process.argv.includes('--log');
const server = await startServer();
const browser = await chromium.launch();
const faults = [];

async function open(t, f, options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on('pageerror', (e) => faults.push(`${f}: ${e.message}`));
  await page.goto(`${server.url}/tests/b/page.html?${new URLSearchParams({ t, f, real: '1', replay: '1' })}`);
  await page.waitForFunction(() => window.__dev?.handle, null, { timeout: 30000 });
  await page.evaluate(() => {
    window.__said = [];
    const live = document.querySelector('.sm-play-live');
    new MutationObserver(() => { if (live.textContent) window.__said.push(live.textContent); }).observe(live, { childList: true, characterData: true, subtree: true });
  });
  return { context, page };
}

/** The focused control: its action name, spoken name, and what is wrong with how it shows. */
const focused = (page) => page.evaluate(() => {
  const el = document.activeElement;
  if (!el || el === document.body) return { lost: true };
  const box = el.getBoundingClientRect();
  const style = getComputedStyle(el);
  const faults = [];
  if (!document.getElementById('host').contains(el)) faults.push('focus left the play screen');
  const ring = (s) => s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
  if (!ring(style) && !(el.matches('input') && ring(getComputedStyle(el, '::-webkit-slider-thumb')))) faults.push('no focus ring');
  if (box.bottom > innerHeight + 1 || box.top < -1) faults.push('focus off screen');
  const run = document.querySelector('.sm-play-run');
  if (run && run !== el && run.getClientRects().length) {
    const r = run.getBoundingClientRect();
    if (Math.min(box.bottom, r.bottom) - Math.max(box.top, r.top) > 6 && Math.min(box.right, r.right) - Math.max(box.left, r.left) > 6) faults.push('focus under Run');
  }
  // every scroller's offset added back, so two stops compare as they lie on the unscrolled screen
  let y = box.top;
  for (let a = el.parentElement; a; a = a.parentElement) y += a.scrollTop;
  return {
    action: el.dataset.gaAction ?? '',
    name: (el.getAttribute('aria-label') || el.textContent).trim(),
    at: { y, bottom: y + box.height, left: box.left, right: box.right },
    tag: el.tagName,
    faults,
  };
});

/** Does the sentence hold a word of the control's name, or the name a long word of the sentence? */
const names = (name, heard) => name.split(/[\s,.:]+/).some((w) => w && !/^(More|Less|Add|one|to|of)$/i.test(w) && heard.toLowerCase().includes(w.toLowerCase()))
  || heard.split(/[\s,.:]+/).some((w) => w.length > 2 && name.includes(w));

async function play(t, f, size, wrong = false) {
  const tag = `${f} ${size.width}x${size.height}${wrong ? ' wrong' : ''}`;
  const { context, page } = await open(t, f, { viewport: size, reducedMotion: 'reduce' });
  const fault = (message) => faults.push(`${tag}: ${message}`);
  const see = async (where) => {
    const now = await focused(page);
    if (now.lost) fault(`focus lost ${where}`);
    for (const each of now.faults ?? []) fault(`${each} on ${now.action || now.name.slice(0, 30)} ${where}`);
    return now;
  };
  const said = async () => {
    await page.waitForTimeout(70);
    return page.evaluate(() => window.__said.splice(0).join(' | '));
  };

  // the Tab round: the order must follow the screen
  const stops = [];
  for (let i = 0; i < 40; i += 1) {
    await page.keyboard.press('Tab');
    const now = await focused(page);
    if (now.lost || stops.some((s) => s.action === now.action && s.name === now.name)) break;
    await see('by Tab');
    const last = stops.at(-1);
    if (last && now.at.bottom <= last.at.y && now.at.left < last.at.right) fault(`Tab goes back up from ${last.action || last.name} to ${now.action || now.name}`);
    stops.push(now);
  }
  if (!stops.some((s) => s.action === 'run')) fault('Tab never reaches Run');

  // the board's arrows go by where nodes stand, so wander in every direction (the same walk every time)
  async function wander(id) {
    let seed = 7;
    for (let i = 0; i < 60; i += 1) {
      seed = (seed * 75) % 65537;
      await page.keyboard.press(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'][seed % 4]);
      if ((await see('by arrow')).action === id) return true;
    }
    return false;
  }

  /** Tab to the control, or to its group and then arrows. */
  async function reach(id) {
    for (let i = 0; i < 40; i += 1) {
      let now = await focused(page);
      if (now.action === id) return see('reached') && true;
      if (/^(node|link):/.test(id) && /^(node|link):/.test(now.action)) {
        if (await wander(id)) return true;
      } else if (!/^(run|undo)$|^flag:/.test(id) && now.tag === 'BUTTON' && !/^(part|flag):|^(run|undo)$/.test(now.action)) {
        const seen = new Set();
        while (!seen.has(now.action + now.name)) {
          seen.add(now.action + now.name);
          await page.keyboard.press('ArrowRight');
          now = await see('by arrow');
          if (now.action === id) return true;
        }
      }
      await page.keyboard.press('Tab');
    }
    fault(`the keyboard never reaches ${id}`);
    return false;
  }
  const has = (id) => page.evaluate((n) => [...document.querySelectorAll('[data-ga-action]')].some((e) => e.dataset.gaAction === n && e.getClientRects().length), id);
  const answer = () => page.evaluate(() => JSON.stringify(window.__dev.handle.getAnswer()));
  // returns the name of the control pressed
  const press = async (id, key = 'Enter') => {
    if (!await reach(id)) return '';
    const { name } = await focused(page);
    await page.keyboard.press(key);
    await see(`after ${key} on ${id}`);
    return name;
  };

  const expected = await page.evaluate((w) => (w ? window.__dev.wrong : window.__dev.expected), wrong);
  const parts = expected.parts ?? [expected];
  let tried = false; // Undo and Escape once per screen
  for (const [n, part] of parts.entries()) {
    if (parts.length > 1) await press(await has(`part:${n}`) ? `part:${n}` : `place:${n}`);
    const moves = [];
    if (t === 'mark') for (const id of part) moves.push([await has(`item:${id}`) ? `item:${id}` : `node:${id}`]);
    if (t === 'order') for (const id of part) moves.push([`item:${id}`]);
    if (t === 'sort') for (const [id, bin] of Object.entries(part)) moves.push([`item:${id}`, `place:${bin}`]);
    if (t === 'place') for (const [slot, id] of Object.entries(part)) moves.push([`item:${id}`, `node:${slot}`]);
    if (t === 'connect') for (const [from, to] of part) moves.push([`node:${from}`, `node:${to}`]);
    if (t === 'trace') for (const id of part.slice(1)) moves.push([`node:${id}`]);
    // a stepper's buttons are no Tab stops: its slider or wheel takes the arrow keys
    if (t === 'dial') for (const id of Object.keys(part)) moves.push([await has(`set:${id}`) ? `set:${id}` : `digit:${id}:0`]);
    for (const [first, second] of moves) {
      const before = await answer();
      await said();
      const key = t === 'dial' ? 'ArrowUp' : 'Enter';
      let name = await press(first, key);
      let heard = await said();
      if (second) {
        if (!tried) {
          await page.keyboard.press('Escape');
          await see('after Escape');
          const back = await said();
          if (!back) fault(`Escape after ${first} says nothing`);
          else if (log) console.log(tag, 'escape:', back);
          if (await answer() !== before) fault('Escape changed the answer');
          await press(first);
          await said();
        }
        await press(second);
        heard = await said();
      }
      if (log) console.log(tag, first, second ?? '', '>', heard);
      // the thing changed is named: its own words, or for a dial the value
      if (!heard) fault(`${first} says nothing`);
      else if (t !== 'dial' && !names(name, heard)) fault(`${first} ("${name}") is not named in "${heard}"`);
      else if (heard.length > 140) fault(`${first} says ${heard.length} characters`);
      if (!tried && await has('undo')) {
        const made = await answer();
        await press('undo');
        const undone = await said();
        if (log) console.log(tag, 'undo >', undone);
        if (!undone) fault(`Undo after ${first} says nothing`);
        if (await answer() === made) fault('Undo changed nothing');
        await press(first, key);
        if (second) await press(second);
      }
      // every way there is to take the piece off again says its name (a dial has nothing to take off)
      const ways = tried ? [] : { mark: ['take:', 'Backspace'], order: ['Backspace'], sort: ['return', 'Backspace'], place: ['Backspace'], connect: ['link:', 'Backspace'], trace: ['Backspace'], dial: [] }[t];
      for (let way of ways) {
        // a diagram `mark` has no tray: pressing the marked node again unmarks it
        if (way === 'take:' && first.startsWith('node:')) way = 'again';
        const made = await answer();
        await said();
        if (way === 'Backspace') await page.keyboard.press(way);
        else if (way === 'again') await press(first);
        else if (way === 'return') {
          await press(first);
          await said();
          await press('return');
        } else {
          const id = await page.evaluate((p) => [...document.querySelectorAll('[data-ga-action]')]
            .find((e) => e.dataset.gaAction.startsWith(p) && e.getClientRects().length)?.dataset.gaAction, way);
          if (!id) { fault(`nothing to remove by ${way}`); continue; }
          await press(id);
        }
        await see(`after removing by ${way}`);
        const gone = await said();
        if (log) console.log(tag, 'remove by', way, '>', gone);
        if (await answer() === made) fault(`${way} removes nothing`);
        else if (!names(name, gone)) fault(`removing by ${way} does not name "${name}": "${gone}"`);
        else if (gone.length > 140) fault(`removing by ${way} says ${gone.length} characters`);
        await press(first, key);
        if (second) await press(second);
      }
      tried = true;
    }
    if (t === 'dial') {
      // the rest of each value by the arrow keys of its own stepper
      await page.evaluate((a) => window.__dev.handle.setAnswer(a), expected);
    }
  }
  for (const [id, on] of Object.entries(expected.flags ?? {})) {
    if (await page.locator(`[data-ga-action="flag:${id}"]`).getAttribute('aria-checked') !== String(on)) await press(`flag:${id}`, 'Space');
  }
  await said();
  await press('run');
  const ran = await said();
  if (log) console.log(tag, 'run >', ran);
  if (await page.locator('[data-ga-action="next"]').count()) {
    // reduced motion: the still table, nothing moving
    if (await page.evaluate(() => document.getAnimations().length)) fault('something moves in the still replay');
    if (!await page.locator('.sm-replay-table tbody tr').count()) fault('the still table is empty');
    if ((await focused(page)).action !== 'next') fault('the replay does not focus Next');
    await page.keyboard.press('Enter');
  }
  await page.waitForTimeout(120);
  const after = await said();
  if (!ran && !after) fault('Run says nothing');
  if (log) console.log(tag, 'after run >', after);
  await see('after reveal');
  if (await page.evaluate(() => window.__dev.verdict?.correct) !== !wrong) fault(`the keyboard answer is not ${wrong ? 'wrong' : 'right'}`);
  if (wrong) {
    if (!await page.locator('#host .sm-play-mark').count()) fault('no verdict on screen');
    const key = await page.locator('#host :is(.sm-mark-answer > *, .sm-mark-key, .sm-dial-answer:not(:empty), .sm-place-hint, .sm-order-key > *)').count();
    if (key && await page.evaluate(() => window.__dev.verdict.expected === undefined)) fault('a right answer is shown');
  }
  if (await page.evaluate(() => document.getAnimations().length)) fault('something moves after reveal');
  await context.close();
}

/** Next picture to the end, then Next, and Skip, with motion on; then See it again. */
async function replayKeys() {
  for (const button of ['step', 'skip']) {
    const { context, page } = await open('mark', 'lru-evict-cause', { viewport: { width: 390, height: 844 } });
    await page.evaluate(() => { window.__dev.handle.setAnswer(window.__dev.expected); window.__dev.handle.submit(); });
    await page.waitForSelector(`[data-ga-action="${button}"]`);
    if (button === 'skip') await page.keyboard.press('Tab');
    for (let i = 0; i < 16 && await page.locator(`[data-ga-action="${button}"]`).count(); i += 1) {
      const now = await focused(page);
      if (now.action !== button) faults.push(`replay: focus on ${now.action || 'nothing'}, not ${button}`);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(400); // sooner would count as a double press
    }
    if (button === 'step') {
      // the last frame waits: Next has the focus
      if ((await focused(page)).action !== 'next') faults.push('replay: Next has no focus on the last frame');
      await page.keyboard.press('Enter');
    }
    await page.waitForTimeout(150);
    if (await page.locator('.sm-replay').count()) faults.push(`replay ${button}: does not end`);
    const now = await focused(page);
    if (now.lost) faults.push(`replay ${button}: focus lost at the end`);
    const again = page.locator('[data-ga-action="replay"]');
    await again.focus();
    await page.keyboard.press('Enter');
    if ((await focused(page)).action !== 'step') faults.push('replay again: no focus on Next picture');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter'); // Skip
    await page.waitForTimeout(150);
    if ((await focused(page)).action !== 'replay') faults.push('replay again: focus not back on See it again');
    await context.close();
  }
}

/** Reduced motion: a move leaves no animation or transition running. */
async function still(t, f) {
  const { context, page } = await open(t, f, { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const first = page.locator('#host [data-ga-action^="item:"], #host [data-ga-action^="plus:"], #host [data-ga-action^="node:"]:not([disabled])').first();
  await first.click();
  if (await page.evaluate(() => document.getAnimations().length)) faults.push(`${f}: something moves after a move with reduced motion`);
  await context.close();
}

/** A carried card held near an edge of a short phone scrolls the scroller; tap, tap still picks and drops. */
async function drag() {
  const { context, page } = await open('sort', 'transport-pick', { viewport: { width: 358, height: 620 }, hasTouch: true, isMobile: true });
  const top = () => page.evaluate(() => document.querySelector('.sm-play').scrollTop);
  const card = page.locator('#host [data-ga-action^="item:"]').first();
  // from the foot of the screen, so that there is something to scroll up to
  await page.evaluate(() => { const s = document.querySelector('.sm-play'); s.scrollTop = s.scrollHeight; });
  await card.scrollIntoViewIfNeeded();
  const box = await card.boundingBox();
  const touch = await context.newCDPSession(page);
  const send = (type, x, y) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x, y }] });
  const x = box.x + box.width / 2;
  // one carry, up to the top edge and back down past where it began
  await card.scrollIntoViewIfNeeded();
  const from = await card.boundingBox();
  const start = from.y + from.height / 2;
  const begin = await top();
  await send('touchStart', x, start);
  await page.waitForTimeout(350); // this screen scrolls, so the card is held first
  await send('touchMove', x, start - 40);
  await send('touchMove', x, 70);
  await page.waitForTimeout(150);
  const up = await top();
  await send('touchMove', x, 612);
  await page.waitForTimeout(150);
  const down = await top();
  if (up >= begin) faults.push(`drag: the top edge does not scroll (${begin} to ${up})`);
  if (down <= up) faults.push(`drag: the bottom edge does not scroll (${up} to ${down})`);
  await send('touchCancel');
  await card.tap();
  await page.locator('#host [data-ga-action^="place:"]').first().tap();
  if (!await page.evaluate(() => JSON.stringify(window.__dev.handle.getAnswer()).includes(':'))) faults.push('drag: tap, then tap does not place');
  await context.close();
}

for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
  await Promise.all(families.map(([t, f]) => play(t, f, size).catch((e) => faults.push(`${f} ${size.width}: ${e.message.split('\n')[0]}`))));
  await Promise.all(families.filter(([, f]) => f.endsWith('-cause')).map(([t, f]) => play(t, f, size, true)
    .catch((e) => faults.push(`${f} ${size.width} wrong: ${e.message.split('\n')[0]}`))));
}
if (!only.length) {
  await Promise.all([replayKeys(), drag(), ...families.slice(0, 2).map(([t, f]) => still(t, f))]);
  await Promise.all(families.slice(2).map(([t, f]) => still(t, f)));
}
await browser.close();
await server.close();
console.log([...new Set(faults)].join('\n'));
console.log(`${families.length} families, ${new Set(faults).size} faults`);
process.exitCode = faults.length ? 1 : 0;
