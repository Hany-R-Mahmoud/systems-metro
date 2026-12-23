import assert from 'node:assert/strict';
import test from 'node:test';
import { KEY, blankSave, createStore } from '../../systems-metro/game/src/save.js';

const fake = (initial = null) => {
  const data = new Map(initial === null ? [] : [[KEY, initial]]);
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
  };
};
const addDone = (id) => (s) => ({ ...s, done: [...s.done, id] });
const boom = () => {
  throw new Error('denied');
};

test('a write is stored and read back', () => {
  const storage = fake();
  const store = createStore(storage);
  assert.deepEqual(store.read(), blankSave());
  assert.equal(store.write((s) => ({ ...s, done: ['L04-S05#0'], best: { 'lru-evict': 12 }, seen: ['L04-S05'] })), true);
  assert.deepEqual(createStore(storage).read(), { v: 1, done: ['L04-S05#0'], best: { 'lru-evict': 9 }, seen: ['L04-S05'] });
  assert.equal(store.isSaved(), true);
});

test('two tabs keep each other\'s progress', () => {
  const storage = fake();
  const a = createStore(storage);
  const b = createStore(storage);
  const stale = a.read();
  b.write((s) => ({ ...addDone('L01-S01#0')(s), seen: ['L01-S01'], best: { 'ttl-fresh': 4 } }));
  a.write(() => ({ ...stale, done: ['L02-S03#0'], best: { 'ttl-fresh': 2 } }));
  assert.deepEqual(b.read(), { v: 1, done: ['L01-S01#0', 'L02-S03#0'], best: { 'ttl-fresh': 4 }, seen: ['L01-S01'] });
});

test('only fields of the wrong type are dropped', () => {
  const raw = JSON.stringify({ v: 1, done: 'x', best: { 'lru-evict': 2, bad: '3' }, seen: ['L04-S05', 7] });
  const store = createStore(fake(raw));
  assert.deepEqual(store.read(), { v: 1, done: [], best: { 'lru-evict': 2 }, seen: ['L04-S05'] });
  assert.equal(store.issue(), null);
});

test('storage that throws keeps the session in memory', () => {
  for (const storage of [{ getItem: boom, setItem: boom }, { getItem: () => null, setItem: boom }]) {
    const store = createStore(storage);
    assert.equal(store.write(addDone('L01-S01#0')), false);
    assert.equal(store.write(addDone('L01-S02#0')), false);
    assert.deepEqual(store.read().done, ['L01-S01#0', 'L01-S02#0']);
    assert.equal(store.isSaved(), false);
  }
  // no localStorage at all
  assert.equal(createStore().write(addDone('L01-S01#0')), false);
});

test('a save that could not be read is not overwritten', () => {
  let wrote = false;
  const store = createStore({ getItem: boom, setItem: () => { wrote = true; } });
  store.write(addDone('L01-S01#0'));
  assert.equal(wrote, false);
});

test('a corrupt save is reported and replaced only on request', () => {
  for (const raw of ['{oops', '[]', '{"done":[]}']) {
    const storage = fake(raw);
    const store = createStore(storage);
    assert.equal(store.issue(), 'corrupt');
    assert.equal(store.write(addDone('L01-S01#0')), false);
    assert.equal(storage.getItem(KEY), raw);
    assert.equal(store.isSaved(), false);
    assert.equal(store.write(addDone('L01-S02#0'), { replaceCorrupt: true }), true);
    assert.equal(store.issue(), null);
    assert.deepEqual(store.read().done, ['L01-S01#0', 'L01-S02#0']);
  }
});

test('a newer save is never overwritten', () => {
  const raw = '{"v":2,"extra":true}';
  const storage = fake(raw);
  const store = createStore(storage);
  assert.equal(store.issue(), 'future');
  assert.equal(store.write(addDone('L01-S01#0'), { replaceCorrupt: true }), false);
  assert.equal(storage.getItem(KEY), raw);
});

test('scratch mode never touches storage', () => {
  const store = createStore({ getItem: boom, setItem: boom });
  store.scratch(true, { v: 1, done: ['L01-S01#0'] });
  assert.equal(store.write(addDone('L01-S02#0')), true);
  assert.deepEqual(store.read().done, ['L01-S01#0', 'L01-S02#0']);
  assert.equal(store.isSaved(), true);
});

test('onChange reports another tab and stops', (t) => {
  let handler = null;
  globalThis.window = {
    addEventListener: (_, h) => { handler = h; },
    removeEventListener: () => { handler = null; },
  };
  t.after(() => { delete globalThis.window; });
  const storage = fake();
  const calls = [];
  const stop = createStore(storage).onChange((s) => calls.push(s.done));
  createStore(storage).write(addDone('L01-S01#0'));
  handler({ key: KEY });
  handler({ key: 'other' });
  assert.deepEqual(calls, [['L01-S01#0']]);
  stop();
  assert.equal(handler, null);
});
