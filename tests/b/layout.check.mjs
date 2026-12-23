import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { along, layout, normalise } from '../../systems-metro/game/src/board/layout.js';
import { bindView } from '../../systems-metro/game/src/play/answer.js';

const n = (id, piece, label, extra) => ({ id, piece, label, ...extra });
const l = (from, to, label, extra) => ({ from, to, ...(label && { label }), ...extra });
const app = [n('c', 'client', 'Client'), n('lb', 'balancer', 'Load balancer'), n('app', 'service', 'App'),
  n('cache', 'cache', 'Cache'), n('db', 'database', 'Database'), n('q', 'queue', 'Queue'),
  n('w', 'worker', 'Worker'), n('rep', 'replica', 'Replica'), n('s', 'store', 'File store')];

export const DIAGRAMS = {
  chain3: { chain: true, nodes: app.slice(1, 4) },
  chain6: { chain: true, nodes: app.slice(0, 6) },
  star6: { nodes: app.slice(2, 8), links: ['cache', 'db', 'q', 'w', 'rep'].map((id) => l('app', id)) },
  cycle: {
    nodes: [app[2], app[5], app[6], app[4]],
    links: [l('app', 'q', 'send'), l('q', 'w', 'take', { dashed: true }), l('w', 'db', 'save'), l('db', 'app', 'read')],
    zones: [{ id: 'back', label: 'Back end', nodes: ['q', 'w'] }],
  },
  rows: {
    nodes: [n('c', 'client', 'Client', { at: [0, 0] }), n('app', 'service', 'App', { at: [1, 0] }),
      n('db', 'database', 'Database', { at: [2, 0] }), n('cache', 'cache', 'Cache', { at: [1, 1] }),
      n('rep', 'replica', 'Replica', { at: [2, 1], tag: '2 ms' })],
    links: [l('c', 'app'), l('app', 'db', 'write', { oneWay: true }), l('app', 'cache', 'read', { both: true }),
      l('db', 'rep', 'copy', { dashed: true }), l('c', 'rep'), l('app', 'db', 'read')],
  },
  nine: {
    nodes: app,
    links: [l('c', 'lb'), l('lb', 'app', 'route'), l('app', 'cache', 'read'), l('app', 'db'), l('app', 'q', 'send'),
      l('q', 'w'), l('db', 'rep', 'copy'), l('w', 's')],
    zones: [{ id: 'data', label: 'Data', nodes: ['db', 'rep'] }],
  },
};
export const SIZES = [[358, 360], [640, 480]];

const box = (c, w, h) => ({ x0: c.x - w / 2, y0: c.y - h / 2, x1: c.x + w / 2, y1: c.y + h / 2 });
const overlap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

function checkBox(diagram, width, height, extra) {
  const out = layout(diagram, { width, height, extra });
  assert.deepEqual(layout(diagram, { width, height, extra }), out, 'same input, same output');
  const inBox = (x, y, what) => assert.ok(x >= 0 && x <= width && y >= 0 && y <= height, `${what} outside the box: ${x},${y}`);
  const boxes = Object.entries(out.nodes).map(([id, c]) => [id, box(c, out.nodeSize, out.nodeHeight)]);
  assert.ok(out.nodeSize >= 56 && out.nodeSize <= 96, `node size ${out.nodeSize}`);
  boxes.forEach(([id, a], i) => {
    inBox(a.x0, a.y0, id);
    inBox(a.x1, a.y1, id);
    for (const [other, b] of boxes.slice(i + 1)) assert.ok(!overlap(a, b), `${id} overlaps ${other}`);
  });
  for (const link of out.links) {
    const name = `${link.from}>${link.to}`;
    link.points.forEach(([x, y]) => inBox(x, y, name));
    for (const [id, r] of boxes) {
      for (let i = 1; i < link.points.length; i++) {
        const [a, b] = [link.points[i - 1], link.points[i]];
        for (let t = 0; t <= 1; t += 0.02) {
          const [x, y] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
          assert.ok(!(x > r.x0 + 1 && x < r.x1 - 1 && y > r.y0 + 1 && y < r.y1 - 1), `${name} goes through ${id}`);
        }
      }
    }
    if (link.label) for (const [id, r] of boxes) assert.ok(!overlap(box(link.label, 20, 15), r), `label of ${name} on ${id}`);
  }
  for (const z of out.zones) { inBox(z.x, z.y, z.id); inBox(z.x + z.width, z.y + z.height, z.id); }
  normalise(diagram).links.forEach((link, i) => {
    if (link.label) assert.ok(out.links[i].label, `no room for the label of ${link.from}>${link.to}`);
  });
  return out;
}

// board.check.mjs imports DIAGRAMS; the tests run only when this file is the one started.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, diagram] of Object.entries(DIAGRAMS)) {
    for (const [width, height] of SIZES) test(`${name} at ${width}x${height}`, () => { checkBox(diagram, width, height); });
  }

  test('wide goes left to right, tall turns', () => {
    const wide = layout(DIAGRAMS.chain3, { width: 640, height: 300 });
    assert.equal(wide.orientation, 'row');
    assert.ok(wide.nodes.lb.x < wide.nodes.app.x && wide.nodes.app.x < wide.nodes.cache.x);
    const tall = layout(DIAGRAMS.chain3, { width: 358, height: 600 });
    assert.equal(tall.orientation, 'column');
    assert.ok(tall.nodes.lb.y < tall.nodes.app.y && tall.nodes.app.y < tall.nodes.cache.y);
  });

  test('a zone frame holds only its own nodes', () => {
    for (const [width, height] of SIZES) {
      for (const name of ['cycle', 'nine']) {
        const out = layout(DIAGRAMS[name], { width, height });
        for (const z of out.zones) {
          const own = DIAGRAMS[name].zones.find((x) => x.id === z.id).nodes;
          for (const [id, c] of Object.entries(out.nodes)) {
            const within = c.x > z.x && c.x < z.x + z.width && c.y > z.y && c.y < z.y + z.height;
            assert.equal(within, own.includes(id), `${name} ${width}x${height}: ${id}`);
          }
        }
      }
    }
  });

  test('extra links are routed without moving nodes', () => {
    const out = checkBox(DIAGRAMS.nine, 358, 360, [['c', 's'], ['cache', 'rep']]);
    assert.deepEqual(out.nodes, layout(DIAGRAMS.nine, { width: 358, height: 360 }).nodes);
    assert.equal(out.links.filter((x) => x.drawn).length, 2);
  });

  test('nine unlinked nodes and a star of nine still fit', () => {
    checkBox({ nodes: DIAGRAMS.nine.nodes }, 358, 360);
    checkBox({ nodes: DIAGRAMS.nine.nodes, links: DIAGRAMS.nine.nodes.slice(1).map((x) => l('c', x.id)) }, 358, 360);
  });

  test('a link stays 10 px from a box that is not its own', () => {
    const json = (path) => JSON.parse(readFileSync(new URL(`../../content/families/${path}`, import.meta.url), 'utf8'));
    for (const f of ['saga-walk', 'outbox-reach', 'rush-complete', 'wait-time']) {
      const family = json(`${f}/family.json`);
      for (const c of json(`${f}/cases.json`).cases) {
        for (const [width, height] of [[390, 400], [358, 420], [650, 420]]) {
          const out = layout(bindView(family, c).diagram, { width, height });
          for (const link of out.links) {
            for (let t = 0; t <= 1; t += 0.005) {
              const p = along(link.points, t);
              for (const [id, node] of Object.entries(out.nodes)) {
                if (id === link.from || id === link.to) continue;
                const gap = Math.hypot(Math.max(0, Math.abs(p.x - node.x) - out.nodeSize / 2), Math.max(0, Math.abs(p.y - node.y) - out.nodeHeight / 2));
                assert.ok(gap >= 9.5, `${c.id} ${width}x${height}: ${link.from}>${link.to} passes ${gap.toFixed(1)} px from ${id}`);
              }
            }
          }
        }
      }
    }
  });

  test('an earlier arrangement is kept while it fits, and dropped when it does not', () => {
    const keep = layout(DIAGRAMS.nine, { width: 358, height: 600 });
    for (const [width, height] of [[358, 520], [390, 640], [600, 600]]) {
      assert.deepEqual(layout(DIAGRAMS.nine, { width, height, keep }).cells, keep.cells, `${width}x${height}`);
    }
    const low = { width: 640, height: 150 };
    assert.deepEqual(layout(DIAGRAMS.nine, { ...low, keep }), layout(DIAGRAMS.nine, low));
  });

  test('a link label stays off the ring of a selected node', () => {
    const out = layout(DIAGRAMS.rows, { width: 358, height: 360, ringed: ['app', 'db'] });
    for (const link of out.links.filter((x) => x.label)) {
      for (const id of ['app', 'db']) {
        assert.ok(!overlap(box(link.label, 20, 15), box(out.nodes[id], out.nodeSize + 14, out.nodeHeight + 14)), `${link.from}>${link.to} on the ring of ${id}`);
      }
    }
  });

  test('a bad diagram throws with the path', () => {
    assert.throws(() => normalise({ nodes: [] }), /nodes/);
    assert.throws(() => normalise({ nodes: [{ id: 'a' }, { id: 'a' }] }), /used twice/);
    assert.throws(() => normalise({ nodes: [{ id: 'a' }], links: [l('a', 'x')] }), /links\[0\]\.to/);
    assert.throws(() => normalise({ nodes: [{ id: 'a', at: [0, 0] }, { id: 'b' }] }), /every node/);
  });
}
