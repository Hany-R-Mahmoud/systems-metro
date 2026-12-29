import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadContent } from '../../systems-metro/game/src/content.js';

const tool = fileURLToPath(new URL('../../systems-metro/tools/build-content.mjs', import.meta.url));
const fixtures = fileURLToPath(new URL('./fixtures/content', import.meta.url));
const data = fileURLToPath(new URL('../../data', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'sm-content-'));
after(() => rmSync(temp, { recursive: true, force: true }));

const build = (content, out, ...more) =>
  spawnSync(process.execPath, [tool, '--content', content, '--out', out, ...more], { encoding: 'utf8' });
const snapshot = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile())
  .map((e) => join(e.parentPath, e.name)).sort().map((p) => [p.slice(dir.length), readFileSync(p, 'utf8')]);
const edit = (file, change) => {
  const value = JSON.parse(readFileSync(file, 'utf8'));
  change(value);
  writeFileSync(file, JSON.stringify(value));
};
const readers = {
  fetchJson: async (url) => JSON.parse(readFileSync(url, 'utf8')),
  importModule: (url) => import(pathToFileURL(url).href),
};

test('builds the fixtures, same bytes twice, without keys or the transfer file', () => {
  const out = join(temp, 'out');
  const run = build(fixtures, out);
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /113 stations have no content yet/);
  const first = snapshot(out);
  assert.deepEqual(first.map(([p]) => p), ['/families/_shared/add.js', '/families/demo-sum/cases.json',
    '/families/demo-sum/family.json', '/families/demo-sum/solve.js', '/index.json', '/knowledge/L04.json',
    '/lines/L04/L04-S05.json']);
  assert.equal(build(fixtures, out).status, 0);
  assert.deepEqual(snapshot(out), first);
  const index = JSON.parse(readFileSync(join(out, 'index.json'), 'utf8'));
  assert.deepEqual(index.stations, { 'L04-S05': [{ family: 'demo-sum', tag: 'small', required: true }] });
  assert.deepEqual(index.families, { 'demo-sum': { template: 'dial', tags: ['big', 'small'] } });
  const station = index.curriculum.lines.flatMap((l) => l.stations).find((s) => s.id === 'L04-S05');
  assert.equal(station.title, 'Fixture title');
  assert.ok(station.goal);
  assert.match(index.version, /^[0-9a-f]{16}$/);
});

test('--strict, --check and a missing content folder', () => {
  const out = join(temp, 'none');
  assert.equal(build(fixtures, out, '--strict').status, 1);
  assert.equal(build(fixtures, out, '--check').status, 0);
  assert.equal(existsSync(out), false);
  assert.equal(build(join(temp, 'absent'), out).status, 0);
});

test('never deletes files it did not write', () => {
  const out = join(temp, 'foreign');
  mkdirSync(join(out, 'lines'), { recursive: true });
  writeFileSync(join(out, 'lines', 'keep.txt'), 'mine');
  assert.equal(build(fixtures, out).status, 1);
  assert.equal(readFileSync(join(out, 'lines', 'keep.txt'), 'utf8'), 'mine');
  assert.equal(build(fixtures, join(fixtures, 'out')).status, 1);
});

test('reports each problem as file: problem and writes nothing', () => {
  const bad = join(temp, 'bad');
  cpSync(fixtures, bad, { recursive: true });
  edit(join(bad, 'lines/L04/L04-S05.json'), (s) => {
    s.id = 'L04-S06';
    s.card.points = ['x'.repeat(161)];
    s.card.rules = ['K000'];
    s.card.diagram.links[0].to = 'nowhere';
    s.card.diagram.nodes[0].piece = 'rocket';
    s.steps = [{ family: 'demo-sum', tag: 'none' }, { family: 'ghost', tag: 'x' },
      { family: 'demo-sum', tag: 'small', first: 'sum-9' }, { family: 'demo-sum', tag: 'small', first: 'sum-2' }];
  });
  edit(join(bad, 'knowledge/L04.json'), (k) => { k.ruleSources[0].url = 'http://example.org'; });
  edit(join(bad, 'families/demo-sum/family.json'), (f) => { f.template = 'quiz'; });
  edit(join(bad, 'lines/L04/titles.json'), (t) => { t['L01-S01'] = { title: 'Elsewhere' }; });
  writeFileSync(join(bad, 'lines/L04/L04-S07.json'), '{ half written');
  const out = join(temp, 'bad-out');
  const run = build(bad, out);
  assert.equal(run.status, 1);
  assert.equal(existsSync(out), false);
  for (const text of ['"id" must be "L04-S05"', '3 to 6 points', '161 characters', 'unknown rule "K000"', '"nowhere"',
    'piece "rocket"', 'tag "none"', '"ghost" does not exist', 'no case "sum-9"', 'case "sum-2" does not have tag',
    'https://', 'template "quiz"', '"L01-S01" is not on line L04', 'L04-S07.json: not valid JSON']) {
    assert.ok(run.stderr.includes(text), `missing: ${text}\n${run.stderr}`);
  }
});

test('added.json puts stations after the last one of a line', () => {
  const content = join(temp, 'added');
  cpSync(fixtures, content, { recursive: true });
  mkdirSync(join(content, 'lines/L10'), { recursive: true });
  const added = join(content, 'lines/L10/added.json');
  const next = { id: 'L10-S09', title: 'One more', play: 'rush-hour', goal: 'Try it.' };
  writeFileSync(added, JSON.stringify([next]));
  const out = join(temp, 'added-out');
  const run = build(content, out);
  assert.equal(run.status, 0, run.stderr);
  const { curriculum } = JSON.parse(readFileSync(join(out, 'index.json'), 'utf8'));
  assert.deepEqual(curriculum.lines.find((l) => l.id === 'L10').stations.at(-1), next);
  assert.equal(curriculum.stationCount, 115);
  assert.equal(existsSync(join(out, 'lines/L10')), false);
  for (const [change, text] of [[{ id: 'L10-S10' }, 'must be "L10-S09"'], [{ title: '' }, 'needs a title'], [{ play: 'quiz' }, 'play "quiz"']]) {
    writeFileSync(added, JSON.stringify([{ ...next, ...change }]));
    const bad = build(content, join(temp, 'added-bad'));
    assert.equal(bad.status, 1);
    assert.ok(bad.stderr.includes(text), bad.stderr);
  }
});

test('the gold rules and gold cases build and load', async () => {
  const content = join(temp, 'gold');
  const out = join(temp, 'gold-out');
  mkdirSync(join(content, 'knowledge'), { recursive: true });
  cpSync(join(data, 'knowledge-rules.json'), join(content, 'knowledge', 'gold.json'));
  const names = readdirSync(join(data, 'cases')).map((file) => file.slice(0, -'.json'.length));
  for (const family of names) {
    const dir = join(content, 'families', family);
    mkdirSync(dir, { recursive: true });
    cpSync(join(data, 'cases', `${family}.json`), join(dir, 'cases.json'));
    writeFileSync(join(dir, 'family.json'), JSON.stringify({ family, template: 'mark', rules: ['K1'], replay: '-', view: {} }));
    writeFileSync(join(dir, 'solve.js'), 'export const solve = () => 0;\nexport const generate = () => ({});\n');
  }
  const run = build(content, out);
  assert.equal(run.status, 0, run.stderr);
  const loaded = await loadContent(out, readers);
  let cases = 0;
  for (const name of names) cases += (await loaded.family(name)).cases.length;
  assert.equal(cases, 50);
  const { ruleSources } = JSON.parse(readFileSync(join(data, 'knowledge-rules.json'), 'utf8'));
  assert.deepEqual((await loaded.sources()).map((s) => s.id), ruleSources.map((s) => s.id).sort());
});

test('loader: loads on demand and once, and can retry', async () => {
  const out = join(temp, 'load');
  assert.equal(build(fixtures, out).status, 0);
  const asked = [];
  let broken = true;
  const content = await loadContent(out, {
    ...readers,
    fetchJson: async (url) => {
      asked.push(url.slice(out.length + 1));
      if (broken && url.endsWith('L04-S05.json')) throw new Error('offline');
      return readers.fetchJson(url);
    },
  });
  assert.deepEqual(asked, ['index.json']);
  assert.equal(content.model.label, 'Simplified model');
  assert.deepEqual(Object.keys(content.stations), ['L04-S05']);
  await assert.rejects(content.station('L04-S05'), /Could not load .*L04-S05\.json: offline/);
  broken = false;
  assert.equal((await content.station('L04-S05')).id, 'L04-S05');
  await content.station('L04-S05');
  assert.equal(asked.length, 3);
  const family = await content.family('demo-sum');
  assert.equal(family.meta.template, 'dial');
  assert.deepEqual(family.solve(family.cases[0]), { total: 3 });
  assert.equal(family.generate(2, 'small').tag, 'small');
  assert.equal(family.accepts, undefined);
  assert.equal(family.judge, undefined);
  assert.equal((await content.rule('K499')).sourceId, 'fixture-source');
  assert.equal((await content.source('fixture-source')).url, 'https://example.org/adding');
  assert.equal((await content.sources()).length, 1);
  await assert.rejects(content.station('L01-S01'), /No content/);
  await assert.rejects(content.family('ghost'), /Unknown family/);
  await assert.rejects(content.family('_shared'), /Unknown family/);
  await assert.rejects(content.rule('K000'), /Unknown rule/);
});

test('loader: a retried import of solve.js gets a new query string', async () => {
  const out = join(temp, 'retry');
  assert.equal(build(fixtures, out).status, 0);
  const asked = [];
  const content = await loadContent(out, {
    ...readers,
    importModule: async (url) => {
      asked.push(url.slice(out.length + 1));
      if (asked.length < 3) throw new Error('offline');
      return { solve: () => 0, generate: () => ({}) };
    },
  });
  await assert.rejects(content.family('demo-sum'), /offline/);
  await assert.rejects(content.family('demo-sum'), /offline/);
  await content.family('demo-sum');
  await content.family('demo-sum');
  const path = 'families/demo-sum/solve.js';
  assert.deepEqual(asked, [path, `${path}?r=1`, `${path}?r=2`]);
});

test('warmups.json links backwards only and populates index curriculum', () => {
  const content = join(temp, 'warmups');
  cpSync(fixtures, content, { recursive: true });
  const curriculum = JSON.parse(readFileSync(join(data, 'curriculum.json'), 'utf8'));
  const ids = curriculum.lines.flatMap((l) => l.stations.map((s) => s.id));
  const map = Object.fromEntries(ids.map((id, i) => [id, i === 0 ? [] : [ids[0]]]));
  writeFileSync(join(content, 'warmups.json'), JSON.stringify(map));
  const out = join(temp, 'warmups-out');
  const run = build(content, out);
  assert.equal(run.status, 0, run.stderr);
  const index = JSON.parse(readFileSync(join(out, 'index.json'), 'utf8'));
  assert.deepEqual(index.curriculum.lines[0].stations[1].warmups, [ids[0]]);
  writeFileSync(join(content, 'warmups.json'), JSON.stringify({ ...map, [ids[0]]: [ids[1]], ghost: [] }));
  const bad = build(content, join(temp, 'warmups-bad'));
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /needs a list of earlier stations/);
  assert.match(bad.stderr, /unknown station ghost/);
});
