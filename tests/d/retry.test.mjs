// Amendment 9: a retry stays near the size of the first try. Run: node --test tests/d/retry.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashSeed, pickCase } from '../../systems-metro/game/src/seq/pick.js';

// A case is a list to copy: n entries on the screen and n in the answer.
const letters = (seed, n) => Array.from({ length: n }, (_, i) => String.fromCharCode(97 + ((seed >>> (i % 16)) + i) % 26));
const make = (over = {}) => ({
  meta: { family: 'copy', template: 'order', view: { ask: 'Copy the list.', items: { $each: '$.list', item: { id: '$item', label: '$item' } }, expect: '$solved' } },
  cases: [{ id: 'w', tag: 't', list: ['a', 'b', 'c', 'd'] }],
  solve: (c) => c.list,
  generate: (seed, tag, level = 0) => ({ id: `g${seed}`, tag, list: [...new Set(letters(hashSeed(seed), (level ? 12 : 2) + (hashSeed(seed, 'n') % 9)))] }),
  ...over,
});
const seedsFor = (base) => (n) => hashSeed(base, 'S', 0, n);
const deal = (family, base, attempt, level = 0) => pickCase(family, 't', seedsFor(base)(attempt), attempt, undefined, level, seedsFor(base));
const face = (c) => c.list.join();
const bases = Array.from({ length: 200 }, (_, i) => i);

test('of 12 draws, a retry is the new case nearest in size to the first try', () => {
  const family = make();
  for (const base of bases) {
    const start = deal(family, base, 0);
    const got = deal(family, base, 1);
    const seed = seedsFor(base)(1);
    const gaps = Array.from({ length: 12 }, (_, i) => family.generate((seed + i * 1000003) >>> 0, 't', 0))
      .filter((c) => face(c) !== face(start)).map((c) => Math.abs(c.list.length - start.list.length));
    assert.equal(Math.abs(got.list.length - start.list.length), Math.min(...gaps), `base ${base}`);
  }
});

test('the first try is the one the game gave before, and the same seeds give the same cases', () => {
  const family = make();
  for (const base of bases) {
    assert.deepEqual(deal(family, base, 0), pickCase(family, 't', seedsFor(base)(0), 0));
    assert.deepEqual(deal(family, base, 1, 1), pickCase(family, 't', seedsFor(base)(1), 1, undefined, 1));
    for (const attempt of [1, 2, 5]) assert.deepEqual(deal(family, base, attempt), deal(make(), base, attempt));
  }
});

test('a replayed station: retries stay harder and are measured against its own first try', () => {
  const family = make();
  let near = 0;
  for (const base of bases) {
    const [start, again] = [deal(family, base, 1, 1), deal(family, base, 2, 1)];
    assert.ok(again.list.length > 6, 'a retry fell back to the easy level');
    near += Math.abs(again.list.length - start.list.length) <= 1;
  }
  assert.ok(near > bases.length * 0.9, `${near} of ${bases.length} near the first try`);
});

test('a build step has no answer to count: it keeps the plain pick', () => {
  const family = make({ meta: { family: 'copy', template: 'build', view: {} }, solve: () => ({}) });
  for (const base of bases) assert.deepEqual(deal(family, base, 1), pickCase(family, 't', seedsFor(base)(1), 1));
});

test('no case comes twice while a new one is drawn; two cases take turns; one case is all there is', () => {
  const family = make();
  for (const base of bases) {
    const seen = [0, 1, 2, 3, 4].map((n) => face(deal(family, base, n)));
    assert.equal(new Set(seen).size, 5, `base ${base}: ${seen.join(' | ')}`);
  }
  const two = make({ generate: (seed, tag) => ({ id: `g${seed}`, tag, list: hashSeed(seed) % 2 ? ['a', 'b', 'c', 'd'] : ['z'] }) });
  const one = make({ generate: (seed, tag) => ({ id: `g${seed}`, tag, list: ['a', 'b', 'c', 'd'] }) });
  for (const base of bases) {
    const seen = [0, 1, 2, 3].map((n) => face(deal(two, base, n)));
    assert.ok(seen.every((x, i) => !i || x !== seen[i - 1]), `base ${base}: the same case again: ${seen.join(' | ')}`);
    assert.equal(face(deal(one, base, 2)), 'a,b,c,d');
  }
});
