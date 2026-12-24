import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkView } from './check-view.mjs';

const read = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const view = (f) => read(`./views/${f}.json`);
const FAMILIES = ['cache-aside', 'lru-evict', 'ttl-fresh', 'availability'];

test('gold views pass, broken views and station cards are reported', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sm-view-'));
  const put = (name, data) => writeFile(join(dir, name), JSON.stringify(data));
  try {
    for (const name of FAMILIES) {
      await put('family.json', await view(name));
      await put('cases.json', await read(`../../data/cases/${name}.json`));
      await put('expected.json', await read(`../../data/expected/${name}.json`));
      assert.deepEqual(await checkView(dir), [], name);
    }
    const file = await view('availability');
    file.view.dials[0].label = 'x'.repeat(25);
    file.view.expect.parts[0].availability = '$solved.availability';
    file.view.bins = [];
    await put('family.json', file);
    const problems = (await checkView(dir)).join('\n');
    assert.match(problems, /view\.bins is not a field of dial/);
    assert.match(problems, /over 24 characters/);
    assert.match(problems, /a string with 4 decimals/);

    const nodes = Array.from({ length: 7 }, (_, i) => ({ id: `n${i}`, piece: 'service', label: i ? 'App' : 'A long node name' }));
    await put('station.json', { id: 'L01-S01', card: { diagram: { nodes, links: [{ from: 'n0', to: 'gone' }] } } });
    const card = (await checkView(join(dir, 'station.json'))).join('\n');
    assert.match(card, /over 12 characters/);
    assert.match(card, /unknown node "gone"/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('replay.out is text of at most 24 characters', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sm-view-out-'));
  try {
    const file = await view('lru-evict');
    await writeFile(join(dir, 'cases.json'), JSON.stringify({ cases: [{ id: 'x', capacity: 2, accesses: ['A', 'B', 'C'] }] }));
    await writeFile(join(dir, 'solve.js'), "export const solve = () => ({ evicted: ['A'] });\n");
    for (const [out, ok] of [['Not on page 2', true], ['x'.repeat(24), true], ['x'.repeat(25), false], [7, false], ['', false]]) {
      file.view.replay = { room: 2, out };
      await writeFile(join(dir, 'family.json'), JSON.stringify(file));
      assert.deepEqual(await checkView(dir), ok ? [] : ['x: replay.out must be text of at most 24 characters'], String(out));
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('a family with replay() needs view.replay', async () => {
  for (const [name, withField] of [['without', false], ['with', true]]) {
    // a folder each, because a module is imported once
    const dir = await mkdtemp(join(tmpdir(), `sm-view-${name}-`));
    try {
      const file = await view('lru-evict');
      if (!withField) delete file.view.replay;
      await writeFile(join(dir, 'family.json'), JSON.stringify(file));
      await writeFile(join(dir, 'cases.json'), JSON.stringify({ cases: [{ id: 'x', capacity: 2, accesses: ['A', 'B', 'C'] }] }));
      await writeFile(join(dir, 'solve.js'), `export const solve = () => ({ evicted: ['A'] });
export const replay = () => [{ ${withField ? "holds: ['A'], " : 'board: {}, '}note: 'ok' }];
`);
      const problems = await checkView(dir);
      if (withField) assert.deepEqual(problems, []);
      else assert.ok(problems.some((p) => /^lru-evict: .*add view\.replay as in section 8 of docs\/template-views\.md$/.test(p)), problems.join('\n'));
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }
});

test('total: a whole number that holds the key, with two trays or more', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sm-view-total-'));
  try {
    const items = ['a', 'b', 'c'].map((id) => ({ id, label: id }));
    const trays = [{ label: 'First' }, { label: 'Second' }];
    await writeFile(join(dir, 'cases.json'), JSON.stringify({ cases: [{ id: 'x', limits: { saves: 2 } }] }));
    await writeFile(join(dir, 'solve.js'), "export const solve = () => ({ answer: { parts: [['a'], ['b']] } });\n");
    for (const [total, parts, problem] of [
      [2, trays],
      ['$.limits.saves', trays],
      [1, trays, /x: expect has 2 marks in all, total is 1/],
      [0, trays, /total must be a whole number of 1 or more/],
      [2.5, trays, /total must be a whole number of 1 or more/],
      ['2', trays, /total must be a whole number of 1 or more/],
      [2, [trays[0]], /total is for two trays or more; use max for one/],
      [2, undefined, /total is for two trays or more; use max for one/],
    ]) {
      const view = { ask: 'Mark.', items, total, ...(parts ? { parts } : {}) };
      await writeFile(join(dir, 'family.json'), JSON.stringify({ family: 'made', template: 'mark', view }));
      const problems = (await checkView(dir)).join('\n');
      if (problem) assert.match(problems, problem, `${total}`);
      else assert.equal(problems, '', `${total}`);
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('dial: total needs a limit and whole numbers; a wheel answer needs a way by single digits', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'sm-view-dial-'));
  try {
    await writeFile(join(dir, 'solve.js'), 'export const solve = (c) => ({ answer: c.key });\n'); // loaded once: the key comes from the case
    const whole = [{ id: 'a', label: 'A', min: 0, max: 4 }, { id: 'b', label: 'B', min: 0, max: 4 }];
    const wheel = (min, max, start) => [{ id: 'a', label: 'A', min, max, start, decimals: 2 }];
    for (const [dials, answer, total, problem] of [
      [whole, { a: 1, b: 2 }, { limit: '$.budget' }],
      [whole, { a: 1, b: 2 }, {}, /total needs a whole number `limit`/],
      [wheel(98, 99.99, 98), { a: '99.57' }, { limit: 3 }, /total is for whole-number dials only/],
      [wheel(98, 99.99, 98), { a: '99.57' }],
      [wheel(0.95, 1, 0.95), { a: '1.00' }, undefined, /1\.00 can't be reached by turning one digit at a time from 0\.95/],
    ]) {
      await writeFile(join(dir, 'cases.json'), JSON.stringify({ cases: [{ id: 'x', budget: 3, key: answer }] }));
      await writeFile(join(dir, 'family.json'), JSON.stringify({ family: 'made', template: 'dial', view: { ask: 'Set.', dials, ...(total ? { total } : {}) } }));
      const problems = (await checkView(dir)).join('\n');
      if (problem) assert.match(problems, problem);
      else assert.equal(problems, '');
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
