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
function worker(t, { files = ['index.html', 'src/a.js'], fail = '', base = 'https://x.test/play/' } = {}) {
  const root = sample(t, files);
  const { version } = buildSw({ root });
  const stores = new Map();
  const log = { fetched: [], batches: [], claimed: 0, skipped: 0 };
  const caches = {
    open: async (name) => {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        match: async (url) => store.get(url),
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
  const fetch = async (request) => { log.fetched.push(request.url); return { from: 'network' }; };
  vm.runInNewContext(readFileSync(join(root, 'sw.js'), 'utf8'), { self, caches, fetch, URL, Request, Response });
  const fire = async (type, extra = {}) => {
    let done;
    on[type]({ ...extra, waitUntil: (p) => { done = p; }, respondWith: (p) => { done = p; } });
    return done;
  };
  const get = (url, mode = 'cors', method = 'GET') => fire('fetch', { request: { url, mode, method } });
  return { fire, get, log, stores, name: `systems-metro:/play/|${version}` };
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
  assert.deepEqual([...sw.stores.keys()].sort(), ['another-app', 'systems-metro:/other/|old', sw.name]);
  assert.equal(sw.log.claimed, 1);
  await sw.fire('message', { data: { type: 'else' } });
  assert.equal(sw.log.skipped, 0);
  await sw.fire('message', { data: { type: 'skip' } });
  assert.equal(sw.log.skipped, 1);
});
