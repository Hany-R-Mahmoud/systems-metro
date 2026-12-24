import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { bind, roundDecimal } from '../../systems-metro/game/src/play/bind.js';
import { bindView, expectedFor, judge, plain, rulesFor } from '../../systems-metro/game/src/play/answer.js';

const read = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const view = (f) => read(`./views/${f}.json`);
const solveFrom = (answers) => ({ solve: (c) => { const { id, ...rest } = answers.find((a) => a.id === c.id); return rest; } });
const FAMILIES = ['cache-aside', 'lru-evict', 'ttl-fresh', 'availability'];

test('binding forms', () => {
  const c = { id: 'x', n: 3, s: 'cache', yes: false, list: ['b', 'a', 'b'], ops: [{ k: 'r', steps: [1] }, { k: 'w', steps: [2] }] };
  const is = (value, want, solved) => assert.deepEqual(bind(value, { case: c, solved }), want);
  is('$.n', 3);
  is('$.ops.1.k', 'w');
  is('$solved.a', [1], { a: [1] });
  is('Room for {$.n} keys', 'Room for 3 keys');
  is('$$5', '$5');
  is('costs $$5 for {$.n}', 'costs $5 for 3');
  is({ a: '$.nope?', b: ['$.nope?', 1], t: 'x{$.nope?}' }, { b: [1], t: 'x' });
  is({ $each: '$.ops', item: { at: '$index', n: '$n', k: '$item.k', s: '$item.steps', id: 'op-{$n}' } },
    [{ at: 0, n: 1, k: 'r', s: [1], id: 'op-1' }, { at: 1, n: 2, k: 'w', s: [2], id: 'op-2' }]);
  is({ $each: '$.ops', as: 'op', item: { $each: '$op.steps', item: '{$op.k}{$item}' } }, [['r1'], ['w2']]);
  is({ $range: '$.n' }, [1, 2, 3]);
  is({ $pick: '$.yes', from: { true: 'Y', false: 'N' } }, 'N');
  is({ $pick: '$.s', from: { else: 'Other' } }, 'Other');
  is({ $unique: '$.list' }, ['b', 'a']);
  is({ $concat: ['$.list', [1]] }, ['b', 'a', 'b', 1]);
  is({ $round: '$solved.v', decimals: 4 }, '0.9999', { v: '0.9998980002009999' });
});

test('binding errors name the family, case and path', () => {
  const c = { id: 'x1', tag: 'fam' };
  const bad = (value, part) => assert.throws(() => bind(value, { case: c }), (e) => {
    assert.match(e.message, /family fam, case x1, at view/);
    assert.match(e.message, part);
    return true;
  });
  bad({ a: '$.nope' }, /view\.a: missing value \$\.nope/);
  bad('$solved.x', /only inside expect/);
  bad('$item', /unknown name/);
  bad('$.constructor', /missing value/);
  bad({ $each: '$.id', item: 1 }, /needs a list/);
  bad({ $range: -1 }, /whole number/);
  bad({ $pick: '$.id', from: { a: 1 } }, /no entry/);
  bad({ $round: 'abc', decimals: 2 }, /plain decimal/);
});

test('$round is half up on the text', () => {
  const cases = [['0.99', 4, '0.9900'], ['0.99995', 4, '1.0000'], ['0.12345', 4, '0.1235'], ['1.005', 2, '1.01'], ['2.5', 0, '3'],
    ['0.9989001', 4, '0.9989'], ['9.999', 2, '10.00'], ['-1.25', 1, '-1.3'], ['-0.00001', 2, '0.00'], [1e-7, 8, '0.00000010'],
    ['0.123456789012345675', 17, '0.12345678901234568']];
  for (const [v, d, want] of cases) assert.equal(roundDecimal(v, d), want, `${v} to ${d}`);
});

test('defaults', () => {
  const b = bindView({ template: 'place', view: { diagram: { nodes: [] }, tiles: [{ piece: 'cdn', label: 'CDN' }] } }, { id: 'x', ask: 'Ask?' });
  assert.deepEqual([b.ask, b.facts, b.flags, b.tiles[0].id, b.tiles[0].count, b.directed, b.repeat], ['Ask?', [], [], 'cdn', 1, true, false]);
  assert.equal(expectedFor({ view: {} }, { id: 'x' }, { answer: 7 }), 7);
});

const one = { id: 'x', ask: '' };
const ok = (template, v, answer, key) => judge({ family: { template, view: v }, module: { solve: () => ({ answer: key }) }, case: one, answer }).correct;

test('numbers, links, maps and lists without order', () => {
  assert.ok(ok('dial', { dials: [] }, { a: '0.5000000001' }, { a: '0.5' }));
  assert.ok(!ok('dial', { dials: [] }, { a: '0.500001' }, { a: '0.5' }));
  assert.ok(!ok('dial', { dials: [] }, { a: 4 }, { a: 5 }));
  assert.ok(!ok('dial', { dials: [] }, { a: '' }, { a: 0 }));
  assert.ok(ok('connect', { directed: false }, [['b', 'a']], [['a', 'b']]));
  assert.ok(!ok('connect', {}, [['b', 'a']], [['a', 'b']]));
  assert.ok(!ok('connect', {}, [['a', 'b'], ['a', 'b']], [['a', 'b']]));
  assert.ok(ok('mark', {}, ['b', 'a', 'a'], ['a', 'b', 'a']));
  assert.ok(!ok('mark', {}, ['b', 'a', 'b'], ['a', 'b', 'a']));
  assert.ok(ok('sort', { bins: [] }, { b: 'y', a: 'x' }, { a: 'x', b: 'y' }));
  assert.ok(!ok('place', {}, { a: 'x' }, { a: 'x', b: 'y' }));
});

test('judge: a template is required', () => {
  assert.throws(() => judge({ family: { view: {} }, module: { solve: () => ({}) }, case: one, answer: [] }), /template is required/);
});

test('judge: a module with its own judge wins', () => {
  const own = { correct: true, expected: 'own', parts: [true], flags: {} };
  const module = { judge: (c, answer) => ({ ...own, seen: [c.id, answer] }), solve: () => { throw new Error('not called'); } };
  assert.deepEqual(judge({ family: { template: 'mark', view: {} }, module, case: one, answer: 5 }), { ...own, seen: ['x', 5] });
});

test('judge: accepts entries are also right, and become expected', () => {
  const family = { template: 'order', view: { flags: [{ id: 'f', label: 'F' }] } };
  const key = { parts: [['a', 'b']], flags: { f: false } };
  const other = { parts: [{ list: ['c', 'd'], orderMatters: false }], flags: { f: true } };
  const module = { solve: () => ({ answer: key }), accepts: () => [other] };
  const run = (answer) => judge({ family, module, case: one, answer });
  assert.deepEqual([run(key).correct, run(key).expected], [true, key]);
  const second = run({ parts: [['d', 'c']], flags: { f: true } });
  assert.deepEqual([second.correct, second.expected], [true, other]);
  const wrong = run({ parts: [['d', 'c']], flags: { f: false } });
  assert.deepEqual([wrong.correct, wrong.expected], [false, key]);
  assert.equal(run({ parts: [['a', 'b']], flags: {} }).correct, false, 'a flag must be there');
});

const swap = (list) => {
  const i = list.findIndex((x, k) => k && x !== list[0]);
  if (i < 0) return null;
  const out = [...list];
  [out[0], out[i]] = [out[i], out[0]];
  return out;
};

// every way of spoiling a right answer that applies to it
function changed(family, key, expected, bound) {
  const out = [];
  const edit = (kind, fn) => {
    const copy = structuredClone(key);
    if (fn(copy) !== false) out.push([kind, copy]);
  };
  if (family === 'ttl-fresh') {
    edit('other node', (a) => { a[0] = a[0] === 'cache' ? 'origin' : 'cache'; });
    edit('missing', (a) => { a.pop(); });
    edit('extra', (a) => { a.push(a[0] === 'cache' ? 'origin' : 'cache'); });
    return out;
  }
  key.parts.forEach((part, i) => {
    if (family === 'availability') {
      edit('last digit', (a) => {
        const v = a.parts[i].availability;
        a.parts[i].availability = v.slice(0, -1) + ((Number(v.at(-1)) + 1) % 10);
      });
      edit('missing', (a) => { delete a.parts[i].availability; });
      return;
    }
    const ordered = family === 'cache-aside' ? expected.parts[i].orderMatters !== false : bound.parts[i].ordered === true;
    edit('swapped', (a) => {
      const s = ordered && swap(a.parts[i]);
      if (!s) return false;
      a.parts[i] = s;
    });
    edit('missing', (a) => (a.parts[i].length ? void a.parts[i].pop() : false));
    edit('extra', (a) => { a.parts[i].push(a.parts[i][0] ?? 'A'); });
    edit('two extra', (a) => { a.parts[i].push('A', 'C'); }); // also spoils an empty key, such as lru-10
  });
  for (const id of Object.keys(key.flags ?? {})) edit('flag', (a) => { a.flags[id] = !a.flags[id]; });
  return out;
}

test('the 41 gold cases: the key is right and changed answers are wrong', async () => {
  let total = 0;
  for (const name of FAMILIES) {
    const family = await view(name);
    const { cases } = await read(`../../data/cases/${name}.json`);
    const module = solveFrom((await read(`../../data/expected/${name}.json`)).answers);
    const kinds = new Set();
    for (const c of cases) {
      total += 1;
      const expected = expectedFor(family, c, module.solve(c));
      const key = plain(expected);
      const verdict = (answer) => judge({ family, module, case: c, answer }).correct;
      assert.equal(verdict(key), true, `${c.id} key`);
      const spoiled = changed(name, key, expected, bindView(family, c));
      assert.ok(spoiled.length >= 2, `${c.id} has changed answers`);
      for (const [kind, answer] of spoiled) {
        kinds.add(kind);
        assert.equal(verdict(answer), false, `${c.id} ${kind} ${JSON.stringify(answer)}`);
      }
    }
    assert.ok(kinds.size >= 3, `${name}: ${[...kinds]}`);
  }
  assert.equal(total, 41);
});

test('a wrong dial brings its own rule to the front', () => {
  const dials = [{ id: 'p50', rule: 'K2' }, { id: 'p95', rule: 'K2' }, { id: 'mean', rule: 'K3' }].map((d) => ({ ...d, label: d.id, min: 0, max: 9 }));
  const family = (list) => ({ family: 'x', template: 'dial', rules: ['K1', 'K3', 'K2'], view: { dials: list } });
  const expected = { p50: 1, p95: 2, mean: 3 };
  const shown = (list, answer, correct = false) => rulesFor(family(list), { id: 'c', ask: '?' }, answer, { correct, expected });
  assert.deepEqual(shown(dials, { ...expected, p50: 5 }), ['K2', 'K1', 'K3']);
  assert.deepEqual(shown(dials, { ...expected, mean: 5 }), ['K3', 'K1', 'K2']);
  assert.deepEqual(shown(dials, { p50: 5, p95: 5, mean: 5 }), ['K2', 'K3', 'K1'], 'in dial order, each once');
  assert.deepEqual(shown(dials, expected, true), ['K1', 'K3', 'K2'], 'a right answer keeps the order');
  assert.deepEqual(shown(dials.map(({ rule, ...d }) => d), { ...expected, p50: 5 }), ['K1', 'K3', 'K2'], 'no rule named');
  assert.deepEqual(rulesFor(family(dials), { id: 'c', ask: '?', rules: ['K3', 'K2'] }, { ...expected, p50: 5 }, { correct: false, expected }), ['K2', 'K3'], 'the case names its rules');
});
