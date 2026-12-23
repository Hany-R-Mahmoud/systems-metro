import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PIECES, pieceSvg } from '../../systems-metro/game/src/icons/pieces.js';

globalThis.document = {
  createElementNS: (ns, tag) => ({
    ns, tag, attrs: {}, children: [],
    setAttribute(k, v) { this.attrs[k] = String(v); },
    appendChild(c) { this.children.push(c); return c; },
  }),
};

const NAMES = ['client', 'dns', 'cdn', 'balancer', 'gateway', 'service', 'cache', 'database', 'replica',
  'queue', 'worker', 'store', 'search', 'lock', 'clock', 'monitor', 'zone'];

test('17 names in contract order', () => {
  assert.deepEqual([...PIECES], NAMES);
});

test('every piece is a hidden 48 grid SVG with its own drawing', () => {
  const drawings = new Set();
  for (const name of NAMES) {
    const svg = pieceSvg(name);
    assert.equal(svg.ns, 'http://www.w3.org/2000/svg', name);
    assert.equal(svg.tag, 'svg', name);
    assert.equal(svg.attrs.viewBox, '0 0 48 48', name);
    assert.equal(svg.attrs['aria-hidden'], 'true', name);
    assert.ok(svg.children.length, name);
    for (const p of svg.children) assert.match(p.attrs.d, /^M[-MmLlHhVvAaCcSsZz\d. ]+$/, name);
    drawings.add(svg.children.map((p) => p.attrs.d).join());
  }
  assert.equal(drawings.size, NAMES.length);
});

test('unknown names throw', () => {
  for (const name of ['router', 'toString', '', undefined]) {
    assert.throws(() => pieceSvg(name), /Unknown piece/);
  }
});
