// Browser check of the `build` template on every rush-* family.
// Serve the worktree root first: python3 -m http.server 4731 --bind 127.0.0.1
// Then: node tests/c/build-template.check.mjs [screenshot folder] [one width: 328, 358, 390 or 1280] [one family]
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const PAGE = 'http://127.0.0.1:4731/tests/c/build-page.html';
// 390x788 is what the joined game leaves the template on a 390x844 phone, under its 56 px header.
// 328x512 is what it leaves on a 360x640 phone: less the header, the station sign and the side padding.
const SIZES = [[328, 512], [358, 620], [390, 844], [390, 788], [1280, 800]];
const shots = process.argv[2];
if (shots) mkdirSync(shots, { recursive: true });

// Runs in the page. Returns what is wrong with the screen as it stands.
function layoutFaults() {
  const out = [];
  const root = document.querySelector('.bul-root');
  const doc = document.documentElement;
  if (doc.scrollHeight > innerHeight || doc.scrollWidth > innerWidth) out.push('page scrolls');
  if (root.scrollHeight > root.clientHeight + 1 || root.scrollWidth > root.clientWidth + 1) {
    out.push(`template scrolls by ${root.scrollHeight - root.clientHeight}x${root.scrollWidth - root.clientWidth}`);
  }
  const shown = (el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden], .bul-live, .sm-board-sr');
  const name = (el) => `${el.className || el.tagName} "${el.textContent.slice(0, 40)}"`;
  const cross = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
  const all = (selector) => [...root.querySelectorAll(selector)].filter(shown).map((el) => [el, el.getBoundingClientRect()]);

  for (const [el] of all('*')) {
    const clips = getComputedStyle(el).overflow === 'hidden';
    if (clips && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) && el.textContent) out.push(`clipped ${name(el)}`);
  }
  const area = root.querySelector('.bul-area').getBoundingClientRect();
  const words = all('.sm-board-label, .sm-board-tag, .sm-board-count, .sm-board-badge, .sm-board-link-name, .sm-board-zone-name, .bul-step, .bul-about, .bul-fact, .bul-ask, .bul-label, .bul-meter, .bul-run');
  words.forEach(([a, ra], i) => {
    if (a.closest('.bul-area') && (ra.left < area.left - 1 || ra.right > area.right + 1 || ra.top < area.top - 1 || ra.bottom > area.bottom + 1)) out.push(`outside the diagram: ${name(a)}`);
    for (const [b, rb] of words.slice(i + 1)) if (!a.contains(b) && !b.contains(a) && cross(ra, rb)) out.push(`overlap ${name(a)} / ${name(b)}`);
  });
  for (const [el] of all('.sm-board-label')) {
    for (const word of el.textContent.matchAll(/[^ -]+/g)) {
      const range = document.createRange();
      range.setStart(el.firstChild, word.index);
      range.setEnd(el.firstChild, word.index + word[0].length);
      if (range.getClientRects().length > 1) out.push(`word broken in "${el.textContent}"`);
    }
  }
  // nodes are drawn over link and zone names
  const nodes = all('.sm-board-node');
  nodes.forEach(([a, ra], i) => {
    for (const [b, rb] of nodes.slice(i + 1)) if (cross(ra, rb)) out.push(`nodes overlap ${name(a)} / ${name(b)}`);
    for (const [b, rb] of all('.sm-board-link-name, .sm-board-zone-name, .bul-step')) if (cross(ra, rb)) out.push(`node ${name(a)} covers or is covered by ${name(b)}`);
    for (const child of a.querySelectorAll('.sm-board-label')) {
      const r = child.getBoundingClientRect();
      if (r.bottom > ra.bottom + 1 || r.top < ra.top - 1) out.push(`name outside its node ${name(a)}`);
    }
  });
  // the control never covers what any node says, its own node included
  for (const [control, rc] of all('.bul-stepper')) {
    for (const [el, r] of all('.sm-board-label, .sm-board-tag, .sm-board-count, .sm-board-badge')) {
      if (!control.contains(el) && cross(rc, r)) out.push(`the control covers ${name(el)} of ${name(el.closest('.sm-board-node'))}`);
    }
  }
  for (const [el, r] of all('button')) if (r.width < 43.5 || r.height < 43.5) out.push(`small target ${name(el)} ${r.width}x${r.height}`);
  return out;
}

// Runs in the page. Run is whole in what shows of the template and the screen.
function runInView() {
  const root = document.querySelector('.bul-root');
  const run = root.querySelector('.bul-run').getBoundingClientRect();
  const top = root.getBoundingClientRect().top + root.clientTop;
  const cut = Math.max(run.bottom - Math.min(innerHeight, top + root.clientHeight), top - run.top);
  return cut > 0.5 ? [`Run is cut off before Run by ${Math.round(cut)}px`] : [];
}

// Runs in the page. Names of the visible controls, and what is wrong with them.
function naming() {
  const faults = [];
  const names = [];
  for (const el of document.querySelectorAll('.bul-root button')) {
    if (!el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') continue;
    const name = el.dataset.gaAction;
    if (el.closest('.bul-locked')) { // after Run nothing here may be offered
      if (name) faults.push(`locked control still named: ${name}`);
      continue;
    }
    const atLimit = el.matches('.bul-step') && el.getAttribute('aria-disabled') === 'true';
    if (!name) {
      if (!atLimit) faults.push(`control with no name: ${el.className}`);
      continue;
    }
    if (atLimit) faults.push(`step button at its limit still named: ${name}`);
    if (names.includes(name)) faults.push(`name used twice: ${name}`);
    names.push(name);
  }
  return { faults, names: names.sort() };
}

// Plays the open case to `target` with nothing but action names and the adapter's click. Node names are
// read from the page; which part a node is shows only in what plus and minus then change.
function playByName(target) {
  const faults = [];
  const step = (id) => window.__GA__.step(id);
  const answer = () => window.game.getAnswer();
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const listed = () => window.__GA__.legalActions().map((a) => a.id);
  const nodes = listed().filter((id) => id.startsWith('node:'));
  const played = new Set();
  for (const node of nodes) {
    const before = answer();
    step(node);
    if (!same(before, answer())) faults.push(`${node}: picking it changed the build`);
    const picked = [...document.querySelectorAll('.sm-board-node.is-selected')].map((el) => el.dataset.gaAction);
    if (!same(picked, [node])) faults.push(`${node}: not selected, got ${picked}`);
    const ways = listed().filter((id) => id === 'plus' || id === 'minus');
    let field;
    for (const way of ways) {
      step(way);
      const changed = Object.keys(target).find((k) => answer()[k] !== before[k]);
      if (!changed) faults.push(`${node}: ${way} is offered and changes nothing`);
      field ??= changed;
      window.game.setAnswer(before); // each is tried from the same build
    }
    if (!field) {
      faults.push(`${node}: no plus or minus that changes the build`);
      continue;
    }
    played.add(field);
    for (let i = 0; i < 100 && Number(answer()[field]) !== Number(target[field]); i++) {
      step(Number(answer()[field]) < Number(target[field]) ? 'plus' : 'minus');
    }
  }
  for (const [field, value] of Object.entries(target)) {
    if (answer()[field] !== value) faults.push(`${field} is ${answer()[field]}, wanted ${value} (${played.has(field) ? 'played' : 'no node'})`);
  }
  const controls = [...document.querySelectorAll('.bul-root [data-ga-action]')];
  step('run');
  if (window.submitted.length !== 1 || !window.dev.judge(window.submitted[0])) faults.push('the played build did not pass');
  const sent = answer();
  const offered = listed().filter((id) => nodes.includes(id) || ['run', 'plus', 'minus'].includes(id));
  if (offered.length) faults.push(`still offered after Run: ${offered}`);
  for (const el of controls) el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  if (!same(sent, answer()) || window.submitted.length !== 1) faults.push('a locked control changed the build or sent again');
  return { faults, nodes };
}

// Runs in the page: a hidden limit shows only after Run, and a check whose part is absent reads "Not used".
function meterFaults(revealed) {
  const out = [];
  const build = window.game.getAnswer();
  for (const [id, meta] of Object.entries(window.dev.meta())) {
    const row = document.querySelector(`[data-check="${id}"]`);
    const text = row.textContent;
    const unused = Boolean(meta.needs) && !Number(build[meta.needs]);
    if (unused !== text.includes('Not used')) out.push(`${id}: "Not used" is wrong: ${text}`);
    if (meta.hideLimit && /at (least|most)/.test(text) !== revealed) out.push(`${id}: limit ${revealed ? 'missing after' : 'shown before'} Run`);
  }
  if (/at (least|most)/.test(document.querySelector('.bul-live').textContent)) out.push('the live region says a limit');
  return out;
}

const browser = await chromium.launch();
const faults = new Map(); // fault → where it was first seen, and how often
let checked = 0;
let played = 0;
const namesUsed = new Set();
const note = (text, where) => {
  const seen = faults.get(text) ?? faults.set(text, { where, times: 0 }).get(text);
  seen.times++;
};

for (const [width, height] of SIZES.filter(([w]) => !process.argv[3] || w === Number(process.argv[3]))) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 800 });
  let where = `${width}x${height}`;
  page.setDefaultTimeout(3000);
  page.on('console', (m) => m.type() === 'error' && note(`console: ${m.text()}`, where));
  page.on('pageerror', (e) => note(`page error: ${e.message}`, where));
  await page.goto(PAGE);
  await page.waitForFunction(() => window.ready);
  // as ui.css does in the joined game: no padding, and no Run once ruled
  if (width === 328) await page.addStyleTag({ content: '#play .bul-root { padding: 0; } #play .bul-revealed .bul-run { display: none; }' });
  const names = await page.evaluate(() => window.dev.names);
  if (names.length < 1) note('no families found', where);

  for (const family of names.filter((n) => !process.argv[4] || n === process.argv[4])) {
    const ids = [...await page.evaluate((n) => window.dev.cases(n), family), 'seed-1', 'seed-2'];
    console.log(`.. ${width} ${family} (faults so far: ${faults.size})`);
    let shot = false;
    for (const id of ids) {
      where = `${width}x${height} ${family} ${id}`;
      const open = () => page.evaluate(([n, c]) => window.dev.open(n, c), [family, id]);
      const look = async (state) => {
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
        const { faults: unnamed, names: used } = await page.evaluate(naming);
        for (const used1 of used) namesUsed.add(used1);
        if (state === 'at start') for (const fault of await page.evaluate(runInView)) note(`${family}: ${fault}`, `${where} ${state}`);
        const found = [...unnamed, ...await page.evaluate(layoutFaults), ...await page.evaluate(meterFaults, state === 'after Run')];
        for (const fault of found) note(`${family}: ${fault}`, `${where} ${state}`);
      };
      const run = async () => {
        await page.locator('.bul-run').click();
        return page.evaluate(() => [window.submitted.length, window.dev.judge(window.submitted[0])]);
      };
      try {
        await open();
        await page.waitForSelector('.sm-board-node');
        await look('at start');
        const parts = await page.locator('button.sm-board-node').count();
        for (let i = 0; i < parts; i++) {
          await page.locator('button.sm-board-node').nth(i).click();
          await look(`part ${i} selected`);
          if (shots && !shot && i === parts - 1) {
            await page.screenshot({ path: `${shots}/${width}-${family}.png` });
            shot = true;
          }
        }
        const good = await page.evaluate(() => window.dev.accepted());
        if (!good) note(`${family}: no accepted build`, where);
        else {
          await page.evaluate((a) => window.game.setAnswer(a), good);
          await look('accepted build');
          const [sent, right] = await run();
          if (sent !== 1 || !right) note(`${family}: accepted build judged wrong (${sent} submits)`, where);
            await page.locator('.bul-run').dispatchEvent('click'); // also when Run is hidden
          if (await page.evaluate(() => window.submitted.length) !== 1) note(`${family}: second submit`, where);
        }
        await open();
        const passes = await page.evaluate(() => window.dev.judge(window.dev.starting()));
        const [sent, right] = await run();
        if (sent !== 1 || right !== passes) note(`${family}: starting build judged ${right}`, where);
        if (id.startsWith('seed-') && right) note(`${family}: a seed's starting build is correct`, where);
        await look('after Run');
        checked++;
      } catch (error) {
        note(`${family}: ${error.message.split('\n')[0]}`, where);
      }
    }
  }

  // As the joined game opens a station: mounted, first node focused, then the play area scales up.
  // Placement runs again while it is scaled, and nothing runs after it ends.
  where = `${width}x${height} scaling mount`;
  await page.evaluate(async () => {
    await window.dev.open('rush-pool', (await window.dev.cases('rush-pool'))[0]);
    document.querySelector('button.sm-board-node').focus({ preventScroll: true });
    await document.getElementById('play').animate(
      [{ transformOrigin: '0 0', transform: 'translate(16px, 300px) scale(0.92, 0.8)' }, { transformOrigin: '0 0', transform: 'none' }],
      { duration: 260, easing: 'ease' },
    ).finished;
  });
  for (const fault of await page.evaluate(layoutFaults)) note(`rush-pool: ${fault}`, where);

  // By action name only: two counted families and one whose pass needs a toggle switched.
  for (const family of ['rush-hour', 'rush-pool', 'rush-shortener'].filter((n) => !process.argv[4] || n === process.argv[4])) {
    where = `${width}x${height} ${family} by name`;
    const target = await page.evaluate(async (name) => {
      for (const id of await window.dev.cases(name)) {
        await window.dev.open(name, id);
        const good = window.dev.accepted(); // the engine's findPass
        const flips = good && Object.entries(window.dev.starting()).some(([k, v]) => typeof v === 'boolean' && good[k] !== v);
        if (good && (name !== 'rush-shortener' || flips)) return { id, good };
      }
      return null;
    }, family);
    if (!target) {
      note(`${family}: no case to play by name`, where);
      continue;
    }
    const names = async () => {
      await page.evaluate(([n, c]) => window.dev.open(n, c), [family, target.id]);
      await page.waitForSelector('.sm-board-node');
      await page.locator('button.sm-board-node').first().focus();
      return (await page.evaluate(naming)).names;
    };
    const first = await names();
    const second = await names();
    if (first.join() !== second.join()) note(`${family}: names changed between mounts: ${first} / ${second}`, where);
    const { faults: wrong, nodes } = await page.evaluate(playByName, target.good);
    for (const fault of wrong) note(`${family}: ${fault}`, where);
    console.log(`.. ${width} ${family} ${target.id} played by name: ${nodes.join(' ')} (${wrong.length} faults)`);
    played++;
  }

  // Keyboard on the first family: up and down change the focused part, Enter switches a toggle.
  where = `${width}x${height} keyboard`;
  await page.evaluate(() => window.dev.open('rush-hour', 'rush-no-cache-under'));
  await page.locator('[data-id="app"]').focus();
  await page.keyboard.press('ArrowUp');
  await page.locator('[data-id="cache"]').focus();
  await page.keyboard.press('Enter');
  const answer = await page.evaluate(() => window.game.getAnswer());
  if (answer.appServers !== 5 || answer.cache !== true) note(`keyboard: got ${JSON.stringify(answer)}`, where);
  if (await page.locator('button.sm-board-node[tabindex="0"]').count() !== 3) note('keyboard: not every part is in the tab order', where);
  await page.close();
}
await browser.close();

console.log(`names seen: ${[...namesUsed].sort().join(' ')}`);
console.log(`${checked} case screens checked, ${played} played by name, ${faults.size} distinct faults`);
for (const [text, { where, times }] of faults) console.log(`${text}  [${times}x, first ${where}]`);
process.exit(faults.size ? 1 : 0);
