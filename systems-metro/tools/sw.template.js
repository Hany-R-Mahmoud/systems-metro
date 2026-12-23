// Template of game/sw.js. tools/build-sw.mjs fills the placeholders; never edit the generated file.
const VERSION = '__VERSION__';
const FILES = __FILES__;
// Pictures saved later: path -> short hash of its bytes.
const LATER = __LATER__;

const scope = self.registration.scope;
// The scope path is in the name, so two copies of the game on one origin leave each other's caches alone.
const PREFIX = `systems-metro:${new URL(scope).pathname}|`;
const CACHE = PREFIX + VERSION;
const BATCH = 24;
const FEW = 4;
const urlOf = (path) => new URL(path, scope).href;
const LISTED = new Set(FILES.map(urlOf));
// The later pictures have a cache that outlives a version, keyed by hash: unchanged is kept, changed is fetched again.
const LATER_CACHE = `${PREFIX}later`;
const LATER_KEYS = new Map(Object.entries(LATER).map(([path, hash]) => [urlOf(path), `${urlOf(path)}?v=${hash}`]));

// The saved picture, else the network's, which is then saved. With neither, an empty answer:
// the picture stays out and the page logs nothing.
async function later(url) {
  const cache = await caches.open(LATER_CACHE);
  const hit = await cache.match(LATER_KEYS.get(url));
  if (hit) return hit;
  let res;
  try {
    res = await fetch(url, { cache: 'reload' });
  } catch {
    return new Response(null, { status: 204 });
  }
  if (res.ok) await cache.put(LATER_KEYS.get(url), res.clone()).catch(() => {}); // a full disk still shows it
  return res;
}

async function saveLine(id) {
  const nn = /^L(\d\d)$/.exec(id)?.[1];
  if (!nn) return;
  const mine = new RegExp(`^art/(station-L${nn}-|line-banner-${nn}\\.|line-end-${nn}\\.)`);
  const urls = Object.keys(LATER).filter((path) => mine.test(path)).map(urlOf);
  for (let i = 0; i < urls.length; i += FEW) {
    // A failure is silent: the picture is asked for again when it is shown.
    await Promise.all(urls.slice(i, i + FEW).map((url) => later(url).catch(() => {})));
  }
}

async function dropUnlisted() {
  const cache = await caches.open(LATER_CACHE);
  const wanted = new Set(LATER_KEYS.values());
  const saved = await cache.keys();
  await Promise.all(saved.filter((request) => !wanted.has(request.url)).map((request) => cache.delete(request)));
}

self.addEventListener('install', (e) => {
  // No skipWaiting here: a new worker waits until the player taps Update.
  e.waitUntil(caches.open(CACHE).then(async (cache) => {
    for (let i = 0; i < FILES.length; i += BATCH) {
      // addAll rejects on any failed file, which fails the whole install.
      await cache.addAll(FILES.slice(i, i + BATCH).map((f) => new Request(urlOf(f), { cache: 'reload' })));
    }
  }));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys
      .filter((k) => k.startsWith(PREFIX) && k !== CACHE && k !== LATER_CACHE).map((k) => caches.delete(k))))
    .then(() => dropUnlisted().catch(() => {}))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', (e) => {
  if (e.data?.type === 'skip') self.skipWaiting();
  if (e.data?.type === 'line') e.waitUntil(saveLine(e.data.id));
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.origin + url.pathname; // the query string is ignored
  if (LATER_KEYS.has(path)) {
    e.respondWith(later(path));
    return;
  }
  const key = request.mode === 'navigate' && !LISTED.has(path) ? urlOf('index.html') : path;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(key);
    if (!hit) return fetch(request);
    // A page request refuses a response that was redirected on the way into the cache (clean-URL hosts).
    return hit.redirected ? new Response(hit.body, hit) : hit;
  }));
});
