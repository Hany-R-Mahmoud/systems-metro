// Template of game/sw.js. tools/build-sw.mjs fills the two placeholders; never edit the generated file.
const VERSION = 'baef6ae71beade7c';
const FILES = [
 "art/cast-conductor.webp",
 "art/line-01.webp",
 "art/line-02.webp",
 "art/line-03.webp",
 "art/line-04.webp",
 "art/line-05.webp",
 "art/line-06.webp",
 "art/line-07.webp",
 "art/line-08.webp",
 "art/line-09.webp",
 "art/line-10.webp",
 "art/line-11.webp",
 "art/line-12.webp",
 "art/line-13.webp",
 "art/line-end.webp",
 "art/rush-hour.webp",
 "art/title.webp",
 "assets/manifest.json",
 "assets/style-flat-vector/CC0.txt",
 "assets/style-flat-vector/OFL.txt",
 "assets/style-flat-vector/art-cc0.txt",
 "assets/style-flat-vector/contact.ogg",
 "assets/style-flat-vector/display.woff2",
 "assets/style-flat-vector/house.png",
 "assets/style-flat-vector/marker.png",
 "assets/style-flat-vector/pines.png",
 "assets/style-flat-vector/tower.png",
 "assets/style-flat-vector/village.png",
 "content/families/_model/model.js",
 "content/families/availability/cases.json",
 "content/families/availability/family.json",
 "content/families/availability/solve.js",
 "content/families/cache-aside/cases.json",
 "content/families/cache-aside/family.json",
 "content/families/cache-aside/solve.js",
 "content/families/lru-evict/cases.json",
 "content/families/lru-evict/family.json",
 "content/families/lru-evict/solve.js",
 "content/families/rush-hour/cases.json",
 "content/families/rush-hour/family.json",
 "content/families/rush-hour/solve.js",
 "content/families/ttl-fresh/cases.json",
 "content/families/ttl-fresh/family.json",
 "content/families/ttl-fresh/solve.js",
 "content/index.json",
 "content/knowledge/L13.json",
 "content/knowledge/gold.json",
 "data/rules.json",
 "fonts/OFL-atkinson-hyperlegible-next.txt",
 "fonts/atkinson-hyperlegible-next-latin-600.woff2",
 "ga-kernel.js",
 "i18n/en.json",
 "i18n/zh-CN.json",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon-maskable-512.png",
 "index.html",
 "manifest.webmanifest",
 "presentation.js",
 "rules.js",
 "scene.css",
 "scene.js",
 "shell.css",
 "shell.js",
 "sound.js",
 "src/board/board.css",
 "src/board/board.js",
 "src/board/layout.js",
 "src/card/card.js",
 "src/card/ruling.js",
 "src/content.js",
 "src/icons/pieces.js",
 "src/package.json",
 "src/play/answer.js",
 "src/play/bind.js",
 "src/play/build/build.css",
 "src/play/build/diagram.js",
 "src/play/build/format.js",
 "src/play/build/index.js",
 "src/play/drag.js",
 "src/play/frame.js",
 "src/play/play.css",
 "src/play/strings.js",
 "src/save.js",
 "src/seq/pick.js",
 "src/seq/transfer.js",
 "src/sim/model.js",
 "src/ui/credits.js",
 "src/ui/progress.js",
 "src/ui/update.js",
 "src/world/geometry.js",
 "src/world/line-end.js",
 "src/world/line.js",
 "src/world/map.js",
 "src/world/routes.js",
 "src/world/title.js",
 "style-pack/engines.mjs",
 "style-pack/entry.css",
 "style-pack/kit.css",
 "style-pack/pack.json",
 "style-pack/recipes.mjs",
 "style-pack/theme.css",
 "style-pack/tokens.css",
 "style-pack/tokens.mjs",
 "styles/card.css",
 "styles/fonts.css",
 "styles/screens.css",
 "styles/tokens.css",
 "styles/update.css",
 "styles/world.css",
 "tutorial.css",
 "tutorial.mjs"
];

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
