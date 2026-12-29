import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashSeed, pickCase } from '../../systems-metro/game/src/seq/pick.js';

const cases = [{ id: 'a', tag: 't' }, { id: 'b', tag: 't' }, { id: 'c', tag: 'u' }];
const family = { cases, generate: (seed, tag) => ({ id: `g${seed}`, tag: seed % 7 === 0 ? tag : 'other' }) };

test('hashSeed is stable, unsigned and separates its parts', () => {
  assert.equal(hashSeed('L04-S05', 0, 1, 9), hashSeed('L04-S05', 0, 1, 9));
  assert.notEqual(hashSeed('a', 'bc'), hashSeed('ab', 'c'));
  assert.ok(Number.isInteger(hashSeed('x')) && hashSeed('x') >= 0 && hashSeed('x') < 2 ** 32);
});

test('first attempt takes the named case, else a written case with the tag', () => {
  assert.equal(pickCase(family, 't', 0, 0).id, 'a');
  assert.equal(pickCase(family, 't', 1, 0).id, 'b');
  assert.equal(pickCase(family, 't', 0, 0, 'b').id, 'b');
  assert.equal(pickCase(family, 't', 0, 0, 'gone').id, 'a');
  assert.equal(pickCase(family, 'u', 5, 0).id, 'c');
  assert.throws(() => pickCase(family, 'none', 0, 0), /No case/);
});

test('later attempts generate with the tag, try the next seed, then fall back', () => {
  assert.equal(pickCase(family, 't', 8, 1, 'a').id, 'g14');
  let calls = 0;
  const never = { cases, generate: () => { calls += 1; return { tag: 'other' }; } };
  assert.equal(pickCase(never, 'u', 3, 2).id, 'c');
  assert.equal(calls, 200);
});

test('the level reaches generate, 0 unless given', () => {
  const seen = [];
  const spy = { cases, generate: (seed, tag, level) => { seen.push(level); return { tag }; } };
  pickCase(spy, 't', 1, 1);
  pickCase(spy, 't', 1, 2, undefined, 1);
  assert.deepEqual(seen, [0, 1]);
});

test('generateFirst generates on attempt 0 at the given level and retries from attempt 0', () => {
  const seen = [];
  const gen = {
    meta: { family: 't', template: 'trace', view: { diagram: { nodes: [{ id: 'a', label: 'A', piece: 'client' }], links: [] }, start: 'a' } },
    cases: [{ id: 'static', tag: 't', ask: 'Go.' }],
    solve: (c) => ({ answer: Array.from({ length: c.size + 1 }, () => 'a') }),
    generate: (seed, tag, level) => {
      seen.push([seed, level]);
      return { id: `g${seed}`, tag, ask: 'Go.', size: seed % 3 };
    },
  };
  const first = pickCase(gen, 't', 42, 0, undefined, 1, null, { generateFirst: true });
  assert.equal(first.id, 'g42');
  assert.deepEqual(seen, [[42, 1]]);
  const seedOf = (n) => 100 + n;
  const retry = pickCase(gen, 't', seedOf(1), 1, undefined, 1, seedOf, { generateFirst: true });
  assert.notEqual(retry.id, 'g100');
  assert.ok(retry.id.startsWith('g'));
});
