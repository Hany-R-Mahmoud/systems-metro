// Mount checks for the board. SHOTS=<dir outside the repo> also writes screenshots there.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { DIAGRAMS, SIZES } from './layout.check.mjs';
import { openDev } from './mount.mjs';
import { startServer } from './server.mjs';

const game = new URL('../../systems-metro/game/', import.meta.url);
const tokens = existsSync(new URL('styles/tokens.css', game))
  ? '<link rel="stylesheet" href="/styles/tokens.css">'
  : '<style>:root{--tile:#F7F5EF;--ink:#14213D;--concrete:#8D99AE;--pale:#E5E7EB}</style>';
const PAGE = `<!doctype html><meta charset="utf-8"><title>board check</title>${tokens}
<link rel="stylesheet" href="/src/board/board.css">
<style>body{margin:0;background:var(--concrete);font-family:sans-serif;--line:#0a9396;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start}</style>
<script type="module">import { mountBoard, setStrings } from '/src/board/board.js'; window.mountBoard = mountBoard; window.setStrings = setStrings;</script>`;
const TYPES = { js: 'text/javascript', css: 'text/css' };

let server;
let browser;
let base;

before(async () => {
  server = createServer((req, res) => {
    if (req.url === '/') return res.writeHead(200, { 'content-type': 'text/html' }).end(PAGE);
    const file = fileURLToPath(new URL(`.${req.url}`, game));
    if (!file.startsWith(fileURLToPath(game)) || !existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] ?? 'text/plain' }).end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server.close(); });

async function open(viewport = { width: 800, height: 700 }) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('favicon') && !m.text().includes('404')) errors.push(m.text()); });
  await page.goto(base);
  await page.waitForFunction(() => window.mountBoard);
  return { page, errors };
}

// Puts one board in a new box and keeps it on window.board.
const mount = (page, diagram, options = {}, size = [358, 360]) => page.evaluate(({ diagram, options, size }) => {
  const host = document.body.appendChild(document.createElement('div'));
  host.style.width = `${size[0]}px`;
  if (options.interactive || options.links) host.style.height = `${size[1]}px`;
  window.host = host;
  window.calls = [];
  window.board = window.mountBoard(host, {
    diagram,
    ...options,
    onNode: (id) => window.calls.push(id),
    onLink: options.links ? (link) => window.calls.push(link.join('>')) : undefined,
  });
}, { diagram, options, size });

test('a static board is an image with a description and sets its own height', async () => {
  const { page, errors } = await open();
  await mount(page, DIAGRAMS.nine);
  await mount(page, DIAGRAMS.chain3, { label: 'Read path' }, [640]);
  const boards = await page.locator('.sm-board').all();
  assert.equal(await boards[0].getAttribute('role'), 'img');
  assert.match(await boards[0].getAttribute('aria-label'), /App to Cache, read/);
  assert.match(await boards[1].getAttribute('aria-label'), /^Read path\. Parts: Load balancer, App, Cache\./);
  assert.equal(await page.locator('.sm-board button').count(), 0);
  const heights = await page.evaluate(() => [...document.querySelectorAll('.sm-board')].map((b) => {
    const outer = b.getBoundingClientRect();
    const inner = [...b.querySelectorAll('.sm-board-node')].map((n) => n.getBoundingClientRect());
    return { height: outer.height, host: b.parentElement.getBoundingClientRect().height, inside: inner.every((r) => r.top >= outer.top && r.bottom <= outer.bottom) };
  }));
  for (const h of heights) assert.ok(h.inside && h.height === h.host && h.height > 50, JSON.stringify(h));
  assert.ok(heights[1].height < 160, `one row should be short, got ${heights[1].height}`);
  assert.deepEqual(errors, []);
  await page.close();
});

test('setState then getState gives the same state for every key', async () => {
  const { page, errors } = await open();
  await mount(page, DIAGRAMS.rows, { interactive: true });
  const next = {
    diagram: DIAGRAMS.cycle, slots: { app: { id: 't', piece: 'cache', label: 'Cache' }, q: null }, links: [['app', 'w']],
    selected: ['q'], token: 'w', path: ['app', 'q', 'w'], marks: { app: 'right', q: 'wrong', w: 'missed' },
    badges: { db: '40 ms' }, load: { db: 1.5 }, off: ['back'], lost: { app: 1 }, interactive: ['app', 'db', 'w'], counts: { app: 3, w: 600 }, settings: ['w'],
    names: { db: 'Platform 1' }, locked: false, drop: [['q', 'w']],
  };
  const got = await page.evaluate((s) => { window.board.setState(s); return window.board.getState(); }, next);
  assert.deepEqual(got, next);
  for (const [key, value] of Object.entries(next)) {
    const one = await page.evaluate((s) => { window.board.setState(s); return window.board.getState(); }, { [key]: value });
    assert.deepEqual(one[key], value, key);
  }
  assert.equal(await page.locator('button.sm-board-node').count(), 3);
  assert.equal(await page.locator('.sm-board-node.is-off').count(), 2, 'an off zone takes its nodes with it');
  assert.equal(await page.evaluate(() => window.board.nodeEl('app').getAttribute('aria-label')), 'App, 3 copies, 1 down, right');
  assert.match(await page.evaluate(() => window.board.nodeEl('w').getAttribute('aria-label')), /set to 600/, 'a setting is not read as copies');
  assert.equal(await page.evaluate(() => window.board.nodeEl('w').querySelector('.sm-board-count').textContent), '600');
  assert.deepEqual(errors, []);
  await page.close();
});

test('press and keyboard reach onNode and onLink once each', async () => {
  const { page, errors } = await open();
  await mount(page, DIAGRAMS.chain3, { interactive: true, links: true });
  await page.evaluate(() => window.board.setState({ links: [['lb', 'cache']] }));
  const calls = () => page.evaluate(() => window.calls.splice(0));
  const focused = () => page.evaluate(() => document.activeElement.dataset.id);
  await page.click('[data-id="app"]');
  assert.deepEqual(await calls(), ['app']);
  await page.keyboard.press('ArrowUp');
  assert.equal(await focused(), 'lb');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  assert.equal(await focused(), 'cache');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  assert.deepEqual(await calls(), ['cache', 'cache']);
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  assert.deepEqual(await calls(), ['cache'], 'a held key is one press');
  assert.equal(await page.locator('.sm-board button[tabindex="0"]').count(), 1);

  const cut = page.getByRole('button', { name: 'Remove link Load balancer to Cache' });
  const box = await cut.boundingBox();
  assert.ok(box.width >= 44 && box.height >= 44);
  await cut.click();
  assert.deepEqual(await calls(), ['lb>cache']);

  const under = await page.evaluate(() => {
    const r = window.board.nodeEl('app').getBoundingClientRect();
    return [window.board.pointToNode(r.x + r.width / 2, r.y + r.height / 2), window.board.pointToNode(2000, 2000)];
  });
  assert.deepEqual(under, ['app', null]);
  assert.deepEqual(errors, []);
  await page.close();
});

test('options: no heads, kept orientation, given names, locked look, replaced words', async () => {
  const { page, errors } = await open();
  await page.evaluate(() => window.setStrings({ 'board.remove': 'Cut {from} {to}', 'board.parts': 'Pieces: {list}.' }));
  await mount(page, DIAGRAMS.chain3, { interactive: true, links: true, arrows: false, keepOrientation: true }, [358, 600]);
  const got = await page.evaluate(async () => {
    const { board, host } = window;
    const $ = (s) => host.querySelector(s);
    board.setState({ links: [['lb', 'cache']], names: { app: 'Platform 1' } });
    const before = $('.sm-board').dataset.orientation;
    const out = {
      heads: $('.sm-board-link.is-drawn').getAttribute('d').lastIndexOf('M'),
      cut: $('.sm-board-cut').getAttribute('aria-label'),
      words: $('.sm-board-sr').textContent.startsWith('Pieces: '),
      name: board.nodeEl('app').getAttribute('aria-label'),
    };
    host.style.height = '240px';
    host.style.width = '700px';
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    out.kept = [before, $('.sm-board').dataset.orientation];
    board.setState({ locked: true });
    out.locked = [board.nodeEl('app').getAttribute('aria-disabled'), getComputedStyle(board.nodeEl('app')).cursor];
    board.setState({ interactive: false });
    out.cuts = host.querySelectorAll('.sm-board-cut').length;
    return out;
  });
  assert.deepEqual(got, { heads: 0, cut: 'Cut Load balancer Cache', words: true, name: 'Platform 1', kept: ['column', 'column'], locked: ['true', 'default'], cuts: 0 });
  assert.deepEqual(errors, []);
  await page.close();
});

test('the walk line stops before a one-way arrowhead', async () => {
  const { page, errors } = await open();
  await mount(page, { nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }], links: [{ from: 'a', to: 'b', oneWay: true }] }, {}, [640]);
  const gap = await page.evaluate(() => {
    window.board.setState({ path: ['a', 'b'] });
    const end = (s) => { const p = window.host.querySelector(s); return p.getPointAtLength(p.getTotalLength()).x; };
    return end('.sm-board-link') - end('.sm-board-walk');
  });
  assert.ok(gap >= 18, `walk ends ${gap} px before the tip`);
  assert.deepEqual(errors, []);
  await page.close();
});

// docs/template-views.md section 10: the area is scaled while `mount` runs
const TEMPLATES = { connect: 'connect-nine', trace: 'trace-lookup', place: 'place-wide', mark: 'lru-evict', order: 'order-seed', sort: 'sort-five', dial: 'dial-six' };

test('no template and no board code calls getBoundingClientRect while mount runs', async (t) => {
  const dev = await openDev({ t: 'connect', f: 'connect-small' });
  t.after(dev.close);
  const calls = (template, family) => dev.page.evaluate(async ({ template, family }) => {
    window.__dev.handle.destroy();
    const json = async (url) => (await fetch(url)).json();
    let view;
    let c;
    if (template === 'build') {
      const dir = `/systems-metro/game/content/families/${family}`;
      view = (await json(`${dir}/family.json`)).view;
      c = (await json(`${dir}/cases.json`)).cases[0];
    } else {
      const file = await json(`/tests/b/views/${family}.json`);
      view = file.view;
      c = (file.cases ?? (await json(`/data/cases/${family}.json`)).cases)[0];
    }
    const { mount } = await import(`/systems-metro/game/src/play/${template}/index.js`);
    const host = document.body.appendChild(document.createElement('div'));
    host.style.cssText = 'position:fixed;inset:0';
    const real = Element.prototype.getBoundingClientRect;
    const found = [];
    Element.prototype.getBoundingClientRect = function spy() {
      found.push(new Error().stack.split('\n').slice(2).find((l) => /\/src\/(play|board|icons)\//.test(l))?.trim());
      return real.call(this);
    };
    let handle;
    try {
      handle = mount(host, { family: { family, template, view }, view, case: c, onSubmit() {} });
    } finally {
      Element.prototype.getBoundingClientRect = real;
    }
    handle.destroy();
    host.remove();
    return [...new Set(found.filter(Boolean).map((l) => l.replace(/https?:\/\/[^/]+/, '')))];
  }, { template, family });

  for (const [template, family] of Object.entries(TEMPLATES)) assert.deepEqual(await calls(template, family), [], template);
  const build = await calls('build', 'rush-hour');
  t.diagnostic(`play/build/ (report only): ${build.length ? build.join(' | ') : 'no calls'}`);
});

test('focus stays through a new diagram and a resize, destroy empties the box', async () => {
  const { page, errors } = await open();
  await mount(page, DIAGRAMS.chain3, { interactive: true });
  await page.focus('[data-id="app"]');
  const kept = await page.evaluate(async (diagram) => {
    const el = window.board.nodeEl('app');
    window.board.setState({ diagram });
    window.host.style.width = '640px';
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    return el === window.board.nodeEl('app') && document.activeElement === el && el.getBoundingClientRect().right <= 640;
  }, DIAGRAMS.chain6);
  assert.ok(kept);
  await page.evaluate(() => window.board.setState({ diagram: { nodes: [{ id: 'db', piece: 'database', label: 'Database' }, { id: 'c', piece: 'client', label: 'Client' }] } }));
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'BUTTON', 'focus moves to a node that stayed');
  assert.equal(await page.evaluate(() => { window.board.destroy(); return window.host.childNodes.length; }), 0);
  assert.deepEqual(errors, []);
  await page.close();
});

test('screenshots', { skip: !process.env.SHOTS }, async () => {
  for (const [width, height] of SIZES) {
    const { page, errors } = await open({ width: width < 400 ? 1094 : 1290, height: 700 });
    for (const [name, diagram] of Object.entries(DIAGRAMS)) {
      await mount(page, diagram, { interactive: true, links: true, label: name }, [width, height]);
      await page.evaluate(() => {
        const { diagram } = window.board.getState();
        const ids = diagram.nodes.map((n) => n.id);
        const links = diagram.links ?? ids.slice(1).map((to, i) => ({ from: ids[i], to }));
        const second = links.find((l) => l.from === links[0].to);
        const path = [links[0].from, links[0].to, ...(second ? [second.to] : [])];
        const last = ids.at(-1);
        window.board.setState({
          path,
          token: path.at(-1),
          links: [[ids[0], last]],
          marks: { [ids[0]]: 'right', [ids[1]]: 'wrong', [ids[2]]: 'missed' },
          badges: { [ids[1]]: '40 ms' },
          load: { [ids[0]]: 0.5, [ids[2]]: 1.4 },
          counts: { [ids[1]]: 3 },
          lost: { [ids[1]]: 1 },
          selected: ids[3] ? [ids[3]] : [],
          off: ids.length > 4 ? [last] : (diagram.zones ?? []).map((z) => z.id),
        });
      });
    }
    await page.screenshot({ path: `${process.env.SHOTS}/states-${width}x${height}.png`, fullPage: true });
    assert.deepEqual(errors, []);
    await page.close();

    const card = await open({ width: width < 400 ? 1094 : 1290, height: 700 });
    for (const diagram of Object.values(DIAGRAMS)) await mount(card.page, diagram, {}, [width]);
    await card.page.screenshot({ path: `${process.env.SHOTS}/cards-${width}.png`, fullPage: true });
    await card.page.close();
  }
});

// A hub with copies (the diagram of quorum-pick-cause) and chains: every name is drawn whole, at any count.
test('a name of up to 12 characters is whole in its node, with 3 to 7 nodes', async () => {
  const fixture = JSON.parse(readFileSync(new URL('./views/quorum-copies.diagram.json', import.meta.url), 'utf8'));
  const [hub, ...copies] = fixture.nodes;
  const star = (n, name, copyName) => {
    const nodes = [{ ...hub, label: name }, ...Array.from({ length: n - 1 }, (_, i) => ({
      id: `c${i + 1}`, piece: 'replica', label: copyName ?? copies[i % copies.length].label,
    }))];
    return { nodes, links: nodes.slice(1).map((x) => ({ from: hub.id, to: x.id })) };
  };
  const chain = (n, name) => ({ chain: true, nodes: Array.from({ length: n }, (_, i) => ({ id: `n${i}`, piece: 'service', label: name })) });
  const { page, errors } = await open({ width: 1280, height: 800 });
  const faults = [];
  // the board areas these screens give at 358, 390 and 1280 px
  for (const size of [[326, 180], [326, 300], [358, 256], [358, 360], [390, 420], [1248, 374]]) {
    for (let n = 3; n <= 7; n++) {
      for (const [what, diagram] of [['hub', star(n, hub.label)], ['wide hub', star(n, 'Recommenders')], ['all long', star(n, 'Notification', 'Notification')], ['chain', chain(n, 'Coordinator')]]) {
        await mount(page, diagram, { interactive: true }, size);
        const found = await page.evaluate(() => {
          const nodes = [...window.host.querySelectorAll('.sm-board-node')].map((el) => [el, el.getBoundingClientRect()]);
          const out = [];
          nodes.forEach(([el, r], i) => {
            const label = el.querySelector('.sm-board-label');
            const l = label.getBoundingClientRect();
            if (label.scrollWidth > label.clientWidth || label.scrollHeight > label.clientHeight + 1 || l.left < r.left || l.right > r.right) out.push(`"${label.textContent}" is cut`);
            if (parseFloat(getComputedStyle(label).fontSize) < 12) out.push('text under 12 px');
            if (nodes.slice(i + 1).some(([, s]) => r.left < s.right && r.right > s.left && r.top < s.bottom && r.bottom > s.top)) out.push('two nodes overlap');
          });
          // no link runs through a node
          const frame = window.host.querySelector('.sm-board').getBoundingClientRect();
          for (const path of window.host.querySelectorAll('path.sm-board-link')) {
            for (let at = 0; at <= path.getTotalLength(); at += 2) {
              const p = path.getPointAtLength(at);
              if (nodes.some(([, r]) => p.x > r.left - frame.left + 3 && p.x < r.right - frame.left - 3 && p.y > r.top - frame.top + 3 && p.y < r.bottom - frame.top - 3)) {
                out.push('a link goes through a node');
                break;
              }
            }
          }
          window.board.destroy();
          window.host.remove();
          return [...new Set(out)];
        });
        if (found.length) faults.push(`${size.join('x')} ${n} ${what}: ${found.join(', ')}`);
      }
    }
  }
  assert.deepEqual(faults, []);
  assert.deepEqual(errors, []);
  await page.close();
});

const hub = () => JSON.parse(readFileSync(new URL('./views/quorum-copies.diagram.json', import.meta.url), 'utf8'));
// node ids in reading order, by the rows and columns they stand in
const picture = (page) => page.evaluate(() => {
  const nodes = [...window.host.querySelectorAll('.sm-board-node')].map((n) => [n.dataset.id, parseFloat(n.style.left), parseFloat(n.style.top)]);
  const rank = (i) => { const all = [...new Set(nodes.map((n) => Math.round(n[i])))].sort((a, b) => a - b); return (v) => all.indexOf(Math.round(v)); };
  const [col, row] = [rank(1), rank(2)];
  return nodes.map(([id, x, y]) => `${id}:${col(x)},${row(y)}`).sort().join(' ');
});
const resize = (page, width, height) => page.evaluate(async ([width, height]) => {
  window.host.style.width = `${width}px`;
  window.host.style.height = `${height}px`;
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
}, [width, height]);

test('a mounted board keeps its arrangement while it fits, and picks another when it does not', async () => {
  const { page, errors } = await open({ width: 800, height: 700 });
  await mount(page, hub(), { interactive: true }, [358, 360]);
  const first = await picture(page);
  for (const [width, height] of [[358, 340], [358, 420], [390, 400], [358, 360]]) {
    await resize(page, width, height);
    assert.equal(await picture(page), first, `${width}x${height}`);
  }
  await resize(page, 640, 150);
  assert.notEqual(await picture(page), first, 'too low for the rows it had');
  // another diagram is arranged afresh
  await resize(page, 358, 420);
  await page.evaluate((d) => window.board.setState({ diagram: d }), DIAGRAMS.chain3);
  assert.equal(await picture(page), 'app:0,1 cache:0,2 lb:0,0');
  assert.deepEqual(errors, []);
  await page.close();
});

test('a link name stays, a selection ring covers no name, a walk badge stays off the nodes', async () => {
  const { page, errors } = await open();
  // the board of line 4 on a small phone
  const rush = {
    nodes: [{ id: 'client', piece: 'client', label: 'Users' }, { id: 'app', piece: 'service', label: 'App servers' },
      { id: 'cache', piece: 'cache', label: 'Cache' }, { id: 'db', piece: 'database', label: 'Database' }],
    links: [{ from: 'client', to: 'app', label: 'request' }, { from: 'app', to: 'cache', label: 'read' }, { from: 'app', to: 'db', label: 'miss' }],
  };
  // boxes of `what` that lie over a node, or over the ring of a selected one
  const covered = (what) => page.evaluate((what) => {
    const nodes = [...window.host.querySelectorAll('.sm-board-node')];
    return [...window.host.querySelectorAll(what)].flatMap((el) => {
      const a = el.getBoundingClientRect();
      return nodes.filter((n) => {
        const r = n.getBoundingClientRect();
        const ring = n.classList.contains('is-selected') ? 7 : 0;
        return a.right > r.left - ring + 0.5 && a.left < r.right + ring - 0.5 && a.bottom > r.top - ring + 0.5 && a.top < r.bottom + ring - 0.5;
      }).map((n) => `${el.textContent} on ${n.dataset.id}`);
    });
  }, what);
  // build/ lets its board be lower than 220 px
  await page.addStyleTag({ content: '.sm-board { min-height: 0 }' });
  await mount(page, rush, { interactive: true }, [310, 181]);
  assert.deepEqual(await page.locator('.sm-board-link-name').allTextContents(), ['request', 'read', 'miss']);
  assert.deepEqual(await covered('.sm-board-link-name'), []);
  await page.evaluate(() => window.board.destroy());

  const zoned = {
    nodes: ['shop', 'bill', 'stock', 'search'].map((id) => ({ id, piece: 'service', label: id })),
    zones: [{ id: 'one', label: 'App 1', nodes: ['shop', 'bill', 'stock'] }, { id: 'two', label: 'App 2', nodes: ['search'] }],
  };
  for (const size of [[358, 616], [326, 392]]) {
    await mount(page, zoned, { interactive: true }, size);
    await page.evaluate(() => window.board.setState({ selected: ['shop', 'search'] }));
    assert.deepEqual(await covered('.sm-board-zone-name'), [], size.join('x'));
    await page.evaluate(() => { window.board.destroy(); window.host.remove(); });
  }

  const json = (path) => JSON.parse(readFileSync(new URL(`../../content/families/${path}`, import.meta.url), 'utf8'));
  const { bindView } = await import('../../systems-metro/game/src/play/answer.js');
  const fan = bindView(json('event-fanout/family.json'), json('event-fanout/cases.json').cases[0]).diagram;
  await mount(page, fan, { interactive: true }, [326, 340]);
  await page.evaluate(() => window.board.setState({ path: ['pub', 'topic', 'q-mail', 'mail'] }));
  assert.equal(await page.locator('.sm-board-step').count(), 3);
  assert.deepEqual(await covered('.sm-board-step'), []);
  assert.deepEqual(errors, []);
  await page.close();
});

test('dropped links are not drawn, the nodes stay, and an empty list brings them back', async () => {
  const { page, errors } = await open();
  const diagram = { nodes: ['a', 'b', 'c'].map((id) => ({ id, label: id })), links: [{ from: 'a', to: 'b', label: 'old' }, { from: 'b', to: 'c' }] };
  await mount(page, diagram);
  const look = (state) => page.evaluate((state) => {
    window.board.setState(state);
    const all = (s) => [...window.host.querySelectorAll(s)];
    return {
      lines: all('.sm-board-link').length,
      names: all('.sm-board-link-name').map((x) => x.textContent),
      nodes: all('.sm-board-node').map((x) => x.style.transform || `${x.style.left} ${x.style.top}`),
      said: window.host.querySelector('.sm-board-sr').textContent,
    };
  }, state);
  const before = await look({});
  // written the other way round: not a match
  assert.equal((await look({ drop: [['b', 'a']] })).lines, 2);
  const dropped = await look({ drop: [['a', 'b']] });
  assert.deepEqual([dropped.lines, dropped.names, dropped.nodes], [1, [], before.nodes]);
  assert.notEqual(dropped.said, before.said);
  assert.equal((await look({ links: [['a', 'b']] })).lines, 2, 'the drop is kept, and never takes a drawn link');
  assert.deepEqual(await look({ drop: [], links: [] }), before);
  assert.deepEqual(errors, []);
  await page.close();
});

// Boxes against what a player reads: a node's name and second line, and the arrow heads. Over 1 px each way is a fault.
// Runs in the page.
function covered() {
  const out = [];
  for (const board of document.querySelectorAll('.sm-board')) {
    const at = board.getBoundingClientRect();
    if (!at.width) continue;
    const lies = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
    const who = (el) => `${el.classList[0].slice(9)} ${el.closest('.sm-board-node')?.dataset.id ?? `"${el.textContent}"`}`;
    const texts = [...board.querySelectorAll('.sm-board-label, .sm-board-tag')].flatMap((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return [...range.getClientRects()].map((r) => [el, r]);
    });
    const heads = [...board.querySelectorAll('.sm-board-head, .sm-board-link.is-drawn')].flatMap((path) => path.getAttribute('d')
      .split('M').filter(Boolean).slice(path.matches('.is-drawn') ? 1 : 0).map((part) => {
        const n = part.split(/[L ]/).map(Number);
        const xs = n.filter((_, i) => i % 2 === 0).map((x) => x + at.left);
        const ys = n.filter((_, i) => i % 2).map((y) => y + at.top);
        return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
      }));
    for (const mark of board.querySelectorAll('.sm-board-badge, .sm-board-count, .sm-board-mark, .sm-board-warn, .sm-board-tag, .sm-board-token, .sm-board-step, .sm-board-link-name, .sm-board-zone-name')) {
      const m = mark.getBoundingClientRect();
      if (!m.width) continue;
      for (const [text, r] of texts) if (text !== mark && lies(m, r)) out.push(`${who(mark)} on the ${who(text)}`);
      const under = heads.find((h) => lies(m, h));
      if (under) out.push(`${who(mark)} on an arrow head at ${Math.round(under.left - at.left)},${Math.round(under.top - at.top)}`);
    }
    // and a badge keeps 2 px from the border of every node but its own
    for (const badge of board.querySelectorAll('.sm-board-badge')) {
      const m = badge.getBoundingClientRect();
      if (!m.width) continue;
      for (const node of board.querySelectorAll('.sm-board-node')) {
        if (node.contains(badge)) continue;
        const r = node.getBoundingClientRect();
        const gap = Math.max(r.left - m.right, m.left - r.right, r.top - m.bottom, m.top - r.bottom);
        if (gap < 1.9) out.push(`${who(badge)} ${gap < 0 ? 'on' : 'touches'} the border of ${node.dataset.id}`);
      }
    }
  }
  return [...new Set(out)];
}

// Every frame of every replay of the families with a board, in the board boxes the game gives at three screen sizes.
// ONLY=<family,...> plays some families only.
test('no badge, mark, token or tag covers a node text or an arrow head, no badge touches a neighbour, in any replay frame', async () => {
  const content = new URL('../../content/families/', import.meta.url);
  const json = (path) => JSON.parse(readFileSync(new URL(path, content), 'utf8'));
  const families = readdirSync(content).sort().flatMap((f) => {
    if (f === '_model' || (process.env.ONLY && !process.env.ONLY.split(',').includes(f))) return [];
    const { template, view } = json(`${f}/family.json`);
    return view?.diagram && view.replay && ['connect', 'place', 'trace', 'dial'].includes(template) && existsSync(new URL(`${f}/solve.js`, content))
      ? [{ f, template, ids: json(`${f}/cases.json`).cases.map((c) => c.id) }] : [];
  });
  // [screen, board box]
  const sizes = [[{ width: 360, height: 640 }, [328, 250]], [{ width: 390, height: 844 }, [358, 328]], [{ width: 1280, height: 800 }, [1040, 352]]];
  const site = await startServer();
  const jobs = families.flatMap((family) => sizes.map(([viewport, box]) => ({ ...family, viewport, box })));
  const faults = [];
  let frames = 0;
  const play = async ({ f, template, ids, viewport, box }) => {
    const page = await browser.newPage({ viewport, reducedMotion: 'no-preference' });
    try {
      await page.goto(`${site.url}/tests/b/page.html?${new URLSearchParams({ t: template, f, real: '1' })}`);
      await page.waitForFunction(() => window.__dev?.handle, null, { timeout: 30000 });
      await page.addStyleTag({ content: `.sm-replay-board, #host .sm-board { flex: none !important; width: ${box[0]}px !important; height: ${box[1]}px !important; min-height: 0 !important; }` });
      await page.addScriptTag({ content: `window.__covered = ${covered}` });
      const found = await page.evaluate(async ([f, template, ids]) => {
        const { expectedFor, plain } = await import('/systems-metro/game/src/play/answer.js');
        const { mount } = await import(`/systems-metro/game/src/play/${template}/index.js`);
        const get = async (name) => (await fetch(`/content/families/${f}/${name}`)).json();
        const solver = await import(`/content/families/${f}/solve.js`);
        const file = await get('family.json');
        const { cases } = await get('cases.json');
        const family = { family: f, template, view: file.view };
        const host = document.getElementById('host');
        window.__dev.handle.destroy();
        // each look at the clock is a second on, so that no press counts as a double press
        let clock = performance.now();
        performance.now = () => (clock += 1000);
        const out = new Map(); // fault → the first place it showed
        let seen = 0;
        for (const id of ids) {
          const c = cases.find((x) => x.id === id);
          const handle = mount(host, { family, view: file.view, case: c, async onSubmit() {} });
          const solved = solver.solve(c);
          const right = solver.judge ? solver.accepts(c)[0] : plain(expectedFor(family, c, solved));
          const answers = [right, solved.belief?.answer, ...(solved.extremes ?? [])].filter(Boolean);
          for (const answer of new Map(answers.map((x) => [JSON.stringify(x), x])).values()) {
            handle.setAnswer(answer);
            handle.replay(solver.replay(c, answer));
            for (let frame = 1; frame <= 40; frame += 1) {
              for (const a of document.getAnimations()) a.finish();
              seen += 1;
              for (const fault of window.__covered()) if (!out.has(fault)) out.set(fault, `${id} frame ${frame}`);
              const step = host.querySelector('[data-ga-action="step"]');
              if (!step) break;
              step.click();
            }
            host.querySelector('[data-ga-action="next"]')?.click();
          }
          handle.destroy();
        }
        return { seen, out: [...out].map(([fault, where]) => `${where}: ${fault}`) };
      }, [f, template, ids]);
      frames += found.seen;
      // the first few of a family say enough
      faults.push(...found.out.slice(0, 4).map((x) => `${box.join('x')} ${x}`));
      if (found.out.length > 4) faults.push(`${box.join('x')} ${f}: and ${found.out.length - 4} more`);
    } catch (error) {
      faults.push(`${box.join('x')} ${f}: ${error.message.split('\n')[0]}`);
    }
    await page.close();
  };
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await play(job);
  }));
  await site.close();
  assert.deepEqual(faults.sort(), [], `${faults.length} faults in ${families.length} families, ${frames} frames`);
  assert.ok(frames > families.length * 3, `${frames} frames`);
});
