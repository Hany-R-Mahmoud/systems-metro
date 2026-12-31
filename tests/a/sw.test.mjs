import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import { buildSw, listFiles } from '../../systems-metro/tools/build-sw.mjs';

function sample(t, files) {
  const root = mkdtempSync(join(tmpdir(), 'sm-sw-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const file of files) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), file);
  }
  return root;
}

test('the walk keeps game files and drops dev, hidden and generated ones', (t) => {
  const root = sample(t, [
    'index.html', 'src/main.js', 'art/.gitkeep', '.DS_Store', 'sw.js', '_dev/map.html', 'src/_checks/a.js',
    'src/_draft.js', 'content/_x/a.json', 'content/families/_model/meta.json',
    'content/families/lru/_parts/a.json', 'content/families/lru/_notes.json', 'sub/sw.js',
  ]);
  assert.deepEqual(listFiles(root), [
    'content/families/_model/meta.json', 'content/families/lru/_parts/a.json', 'index.html', 'src/main.js', 'sub/sw.js',
  ]);
  assert.ok(!listFiles(root, join(root, 'src/main.js')).includes('src/main.js'), 'the output is never listed');
});

test('same input gives the same bytes; a changed byte or a new name changes the version', (t) => {
  const root = sample(t, ['index.html', 'src/a.js']);
  const read = () => readFileSync(join(root, 'sw.js'), 'utf8');
  const first = buildSw({ root });
  const bytes = read();
  assert.equal(buildSw({ root }).version, first.version);
  assert.equal(read(), bytes);
  assert.ok(!bytes.includes('__VERSION__') && !bytes.includes('__FILES__'));
  writeFileSync(join(root, 'src/a.js'), 'src/a.jt');
  const changed = buildSw({ root }).version;
  assert.notEqual(changed, first.version);
  writeFileSync(join(root, 'src/b.js'), '');
  assert.notEqual(buildSw({ root }).version, changed);
});

// Runs a built worker against fake caches, clients and network. Returns what the events did.
function worker(t, { files = ['index.html', 'src/a.js'], fail = '', base = 'https://x.test/play/', stores = new Map(), root = sample(t, files) } = {}) {
  const { version, later } = buildSw({ root });
  const log = { fetched: [], batches: [], claimed: 0, skipped: 0, offline: false, atOnce: 0, most: 0 };
  const caches = {
    open: async (name) => {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        match: async (url) => store.get(url),
        put: async (url, res) => { store.set(url, res); },
        keys: async () => [...store.keys()].map((url) => ({ url })),
        delete: async (request) => store.delete(request.url),
        addAll: async (requests) => {
          log.batches.push(requests.map((r) => [r.url, r.cache]));
          if (requests.some((r) => fail && r.url.endsWith(fail))) throw new TypeError('bad response');
          for (const r of requests) store.set(r.url, { from: 'cache', url: r.url, redirected: false });
        },
      };
    },
    keys: async () => [...stores.keys()],
    delete: async (name) => stores.delete(name),
  };
  const on = {};
  const self = {
    registration: { scope: base },
    location: new URL(base),
    clients: { claim: async () => { log.claimed += 1; } },
    skipWaiting: () => { log.skipped += 1; },
    addEventListener: (type, fn) => { on[type] = fn; },
  };
  const fetch = async (request) => {
    const url = request.url ?? request;
    log.fetched.push(url);
    log.most = Math.max(log.most, ++log.atOnce);
    await null;
    log.atOnce -= 1;
    if (log.offline) throw new TypeError('offline');
    const res = { from: 'network', url, ok: !(fail && url.endsWith(fail)), clone: () => res };
    return res;
  };
  vm.runInNewContext(readFileSync(join(root, 'sw.js'), 'utf8'), { self, caches, fetch, URL, Request, Response });
  const fire = async (type, extra = {}) => {
    let done;
    on[type]({ ...extra, waitUntil: (p) => { done = p; }, respondWith: (p) => { done = p; } });
    return done;
  };
  const get = (url, mode = 'cors', method = 'GET') => fire('fetch', { request: { url, mode, method } });
  return { fire, get, log, stores, later, root, name: `systems-metro:/play/|${version}` };
}

test('install precaches every file with reload, in batches, and fails as a whole', async (t) => {
  const files = ['index.html', ...Array.from({ length: 60 }, (_, i) => `src/${i}.js`)];
  const ok = worker(t, { files });
  await ok.fire('install');
  assert.equal(ok.stores.get(ok.name).size, 61);
  assert.ok(ok.log.batches.length > 1 && ok.log.batches.every((b) => b.length <= 24));
  assert.ok(ok.log.batches.flat().every(([url, mode]) => url.startsWith('https://x.test/play/') && mode === 'reload'));
  assert.equal(ok.log.skipped, 0);
  await assert.rejects(worker(t, { files, fail: 'src/40.js' }).fire('install'), /bad response/);
});

test('fetch answers from this version only, ignores the query and falls back to the network', async (t) => {
  const sw = worker(t);
  await sw.fire('install');
  sw.stores.set('systems-metro:/play/|old', new Map([['https://x.test/play/new.js', { from: 'old' }]]));
  assert.equal((await sw.get('https://x.test/play/src/a.js?v=2')).url, 'https://x.test/play/src/a.js');
  assert.equal((await sw.get('https://x.test/play/?seed=3', 'navigate')).url, 'https://x.test/play/index.html');
  assert.equal((await sw.get('https://x.test/play/anything', 'navigate')).url, 'https://x.test/play/index.html');
  assert.equal((await sw.get('https://x.test/play/src/a.js', 'navigate')).url, 'https://x.test/play/src/a.js');
  assert.equal((await sw.get('https://x.test/play/new.js')).from, 'network');
  assert.equal(await sw.get('https://other.test/play/src/a.js'), undefined);
  assert.equal(await sw.get('https://x.test/play/src/a.js', 'cors', 'POST'), undefined);
});

test('activate drops only this game\'s older caches; skipWaiting needs the page\'s message', async (t) => {
  const sw = worker(t);
  await sw.fire('install');
  for (const name of ['systems-metro:/play/|old', 'systems-metro:/other/|old', 'another-app']) sw.stores.set(name, new Map());
  await sw.fire('activate');
  assert.deepEqual([...sw.stores.keys()].sort(), ['another-app', 'systems-metro:/other/|old', sw.name, 'systems-metro:/play/|later']);
  assert.equal(sw.log.claimed, 1);
  await sw.fire('message', { data: { type: 'else' } });
  assert.equal(sw.log.skipped, 0);
  await sw.fire('message', { data: { type: 'skip' } });
  assert.equal(sw.log.skipped, 1);
});

const NOW = ['index.html', 'art/line-01.webp', 'art/line-end.webp', 'art/offline.webp', 'art/conductor-rest.webp', 'art/howto-1.webp'];
const LINE = ['art/line-banner-04.webp', 'art/line-end-04.webp',
  ...Array.from({ length: 9 }, (_, i) => `art/station-L04-S0${i + 1}.webp`)];
const OTHER = ['art/station-L05-S01.webp', 'art/line-banner-05.webp', 'art/line-end-05.webp'];
const url = (path) => `https://x.test/play/${path}`;

test('two lists: line pictures are saved later, keyed by a hash of their bytes', (t) => {
  const root = sample(t, [...NOW, ...LINE, ...OTHER]);
  const { files, later, version } = buildSw({ root });
  assert.deepEqual(files, [...NOW].sort());
  assert.deepEqual(Object.keys(later), [...LINE, ...OTHER].sort());
  assert.ok(Object.values(later).every((hash) => /^[0-9a-f]{12}$/.test(hash)));
  const bytes = readFileSync(join(root, 'sw.js'), 'utf8');
  buildSw({ root });
  assert.equal(readFileSync(join(root, 'sw.js'), 'utf8'), bytes);
  writeFileSync(join(root, LINE[0]), 'new picture');
  const changed = buildSw({ root });
  assert.notEqual(changed.version, version);
  assert.notEqual(changed.later[LINE[0]], later[LINE[0]]);
  assert.equal(changed.later[LINE[1]], later[LINE[1]]);
});

test('install leaves later pictures out; opening a line saves only its own, a few at a time', async (t) => {
  const sw = worker(t, { files: [...NOW, ...LINE, ...OTHER] });
  await sw.fire('install');
  assert.equal(sw.stores.get(sw.name).size, NOW.length);
  await sw.fire('message', { data: { type: 'line', id: '../x' } });
  assert.equal(sw.log.fetched.length, 0);
  await sw.fire('message', { data: { type: 'line', id: 'L04' } });
  assert.deepEqual(sw.log.fetched.sort(), LINE.map(url).sort());
  assert.ok(sw.log.most <= 4);
  sw.log.offline = true;
  assert.equal((await sw.get(url(LINE[0]))).url, url(LINE[0]), 'saved: answered offline');
  const missing = await sw.get(url(OTHER[0]));
  assert.equal(missing.status, 204, 'not saved and offline: an empty answer, no failed request');
  await sw.fire('message', { data: { type: 'line', id: 'L05' } }); // a failure is silent
});

test('a shown picture is saved; a missing one is not', async (t) => {
  const sw = worker(t, { files: [...NOW, ...OTHER], fail: OTHER[1] });
  await sw.get(url(OTHER[0]));
  await sw.get(url(OTHER[1]));
  const saved = [...sw.stores.get('systems-metro:/play/|later').keys()];
  assert.deepEqual(saved, [`${url(OTHER[0])}?v=${sw.later[OTHER[0]]}`]);
});

test('an update keeps unchanged pictures, fetches changed ones again and drops unlisted ones', async (t) => {
  const old = worker(t, { files: [...NOW, ...LINE] });
  await old.fire('message', { data: { type: 'line', id: 'L04' } });
  writeFileSync(join(old.root, LINE[0]), 'new picture');
  rmSync(join(old.root, LINE[1]));
  const next = worker(t, { root: old.root, stores: old.stores });
  await next.fire('install');
  await next.fire('activate');
  const saved = next.stores.get('systems-metro:/play/|later');
  assert.equal(saved.size, LINE.length - 2);
  next.log.fetched.length = 0;
  await next.fire('message', { data: { type: 'line', id: 'L04' } });
  assert.deepEqual(next.log.fetched, [url(LINE[0])]);
});

test('landing previews are saved when opened; unreferenced build/font files do not block first install', async (t) => {
  const previews = ['previews/sign.webp', 'previews/build.webp', 'previews/result.webp'];
  const unused = ['fonts/inter.woff2', 'assets/manifest.json', 'src/package.json'];
  const core = ['index.html', 'fonts/dm-sans.woff2', 'content/lines/L01/L01-S01.json',
    'content/families/dns/cases.json', 'content/families/dns/family.json', 'content/families/dns/solve.js'];
  const sw = worker(t, { files: [...core, ...previews, ...unused], fail: previews[1] });
  await sw.fire('install');
  assert.equal(sw.stores.get(sw.name).size, core.length);
  assert.deepEqual(Object.keys(sw.later).sort(), previews.slice().sort());
  for (const path of unused) assert.ok(!sw.stores.get(sw.name).has(url(path)));
  sw.log.offline = true;
  assert.equal((await sw.get(url(previews[0]))).status, 204, 'not downloaded: explicit empty result');
  assert.equal((await sw.get(url(core[2]))).from, 'cache', 'station still available');
  sw.log.offline = false;
  assert.equal((await sw.get(url(previews[0]))).ok, true);
  assert.equal((await sw.get(url(previews[1]))).ok, false, 'a failed preview was not cached');
  sw.log.offline = true;
  assert.equal((await sw.get(`${url(previews[0])}?retry=1`)).from, 'network', 'saved preview body reused by canonical key');
  assert.equal((await sw.get(url(previews[1]))).status, 204);
});

test('generated precache preserves every station, family and rule/source data file', (t) => {
  const root = new URL('../../systems-metro/game/', import.meta.url);
  const index = JSON.parse(readFileSync(new URL('content/index.json', root), 'utf8'));
  const built = readFileSync(new URL('sw.js', root), 'utf8');
  const saved = new Set(JSON.parse(built.match(/const FILES = (\[[\s\S]*?\]);/)[1]));
  assert.equal(Object.keys(index.stations).length, 120);
  assert.equal(Object.keys(index.families).length, 196);
  for (const id of Object.keys(index.stations)) assert.ok(saved.has(`content/lines/${id.split('-')[0]}/${id}.json`), id);
  for (const family of Object.keys(index.families)) {
    for (const file of ['cases.json', 'family.json', 'solve.js']) assert.ok(saved.has(`content/families/${family}/${file}`), `${family}/${file}`);
  }
  for (const path of [...Object.values(index.rules), ...Object.values(index.sources)]) assert.ok(saved.has(`content/${path}`), path);
  for (const file of ['content/index.json', 'src/entry.js', 'src/sim/model.js', 'content/families/_model/model.js', 'fonts/dm-sans.woff2', 'fonts/atkinson-hyperlegible-next-latin-600.woff2']) assert.ok(saved.has(file), file);
});
