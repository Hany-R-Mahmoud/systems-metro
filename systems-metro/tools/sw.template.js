// Template of game/sw.js. tools/build-sw.mjs fills the two placeholders; never edit the generated file.
const VERSION = '__VERSION__';
const FILES = __FILES__;

const scope = self.registration.scope;
// The scope path is in the name, so two copies of the game on one origin leave each other's caches alone.
const PREFIX = `systems-metro:${new URL(scope).pathname}|`;
const CACHE = PREFIX + VERSION;
const BATCH = 24;
const urlOf = (path) => new URL(path, scope).href;
const LISTED = new Set(FILES.map(urlOf));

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
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', (e) => {
  if (e.data?.type === 'skip') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.origin + url.pathname; // the query string is ignored
  const key = request.mode === 'navigate' && !LISTED.has(path) ? urlOf('index.html') : path;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(key);
    if (!hit) return fetch(request);
    // A page request refuses a response that was redirected on the way into the cache (clean-URL hosts).
    return hit.redirected ? new Response(hit.body, hit) : hit;
  }));
});
