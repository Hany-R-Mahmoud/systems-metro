// Template of game/sw.js. tools/build-sw.mjs fills the placeholders; never edit the generated file.
const VERSION = 'b75094c31c05ee4d';
const FILES = [
 "art/cast-conductor.webp",
 "art/index.json",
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
 "content/families/_model/model.js",
 "content/families/api-method-pick/cases.json",
 "content/families/api-method-pick/family.json",
 "content/families/api-method-pick/solve.js",
 "content/families/availability/cases.json",
 "content/families/availability/family.json",
 "content/families/availability/solve.js",
 "content/families/bucket-gate/cases.json",
 "content/families/bucket-gate/family.json",
 "content/families/bucket-gate/solve.js",
 "content/families/cache-aside/cases.json",
 "content/families/cache-aside/family.json",
 "content/families/cache-aside/solve.js",
 "content/families/cache-place/cases.json",
 "content/families/cache-place/family.json",
 "content/families/cache-place/solve.js",
 "content/families/cdn-path/cases.json",
 "content/families/cdn-path/family.json",
 "content/families/cdn-path/solve.js",
 "content/families/client-break/cases.json",
 "content/families/client-break/family.json",
 "content/families/client-break/solve.js",
 "content/families/dns-lookup/cases.json",
 "content/families/dns-lookup/family.json",
 "content/families/dns-lookup/solve.js",
 "content/families/edge-jobs/cases.json",
 "content/families/edge-jobs/family.json",
 "content/families/edge-jobs/solve.js",
 "content/families/event-arrival/cases.json",
 "content/families/event-arrival/family.json",
 "content/families/event-arrival/solve.js",
 "content/families/evict-compare/cases.json",
 "content/families/evict-compare/family.json",
 "content/families/evict-compare/solve.js",
 "content/families/graphql-fields/cases.json",
 "content/families/graphql-fields/family.json",
 "content/families/graphql-fields/solve.js",
 "content/families/grpc-shape/cases.json",
 "content/families/grpc-shape/family.json",
 "content/families/grpc-shape/solve.js",
 "content/families/hash-route/cases.json",
 "content/families/hash-route/family.json",
 "content/families/hash-route/solve.js",
 "content/families/health-route/cases.json",
 "content/families/health-route/family.json",
 "content/families/health-route/solve.js",
 "content/families/health-state/cases.json",
 "content/families/health-state/family.json",
 "content/families/health-state/solve.js",
 "content/families/http-message/cases.json",
 "content/families/http-message/family.json",
 "content/families/http-message/solve.js",
 "content/families/lb-layer/cases.json",
 "content/families/lb-layer/family.json",
 "content/families/lb-layer/solve.js",
 "content/families/least-conn/cases.json",
 "content/families/least-conn/family.json",
 "content/families/least-conn/solve.js",
 "content/families/load-cascade/cases.json",
 "content/families/load-cascade/family.json",
 "content/families/load-cascade/solve.js",
 "content/families/loss-stall/cases.json",
 "content/families/loss-stall/family.json",
 "content/families/loss-stall/solve.js",
 "content/families/lru-evict/cases.json",
 "content/families/lru-evict/family.json",
 "content/families/lru-evict/solve.js",
 "content/families/page-load/cases.json",
 "content/families/page-load/family.json",
 "content/families/page-load/solve.js",
 "content/families/page-next/cases.json",
 "content/families/page-next/family.json",
 "content/families/page-next/solve.js",
 "content/families/push-channel/cases.json",
 "content/families/push-channel/family.json",
 "content/families/push-channel/solve.js",
 "content/families/queue-backlog/cases.json",
 "content/families/queue-backlog/family.json",
 "content/families/queue-backlog/solve.js",
 "content/families/repeat-effect/cases.json",
 "content/families/repeat-effect/family.json",
 "content/families/repeat-effect/solve.js",
 "content/families/rr-turns/cases.json",
 "content/families/rr-turns/family.json",
 "content/families/rr-turns/solve.js",
 "content/families/rush-burst/cases.json",
 "content/families/rush-burst/family.json",
 "content/families/rush-burst/solve.js",
 "content/families/rush-chat/cases.json",
 "content/families/rush-chat/family.json",
 "content/families/rush-chat/solve.js",
 "content/families/rush-complete/cases.json",
 "content/families/rush-complete/family.json",
 "content/families/rush-complete/solve.js",
 "content/families/rush-feed/cases.json",
 "content/families/rush-feed/family.json",
 "content/families/rush-feed/solve.js",
 "content/families/rush-files/cases.json",
 "content/families/rush-files/family.json",
 "content/families/rush-files/solve.js",
 "content/families/rush-fleet/cases.json",
 "content/families/rush-fleet/family.json",
 "content/families/rush-fleet/solve.js",
 "content/families/rush-hour/cases.json",
 "content/families/rush-hour/family.json",
 "content/families/rush-hour/solve.js",
 "content/families/rush-limiter/cases.json",
 "content/families/rush-limiter/family.json",
 "content/families/rush-limiter/solve.js",
 "content/families/rush-notify/cases.json",
 "content/families/rush-notify/family.json",
 "content/families/rush-notify/solve.js",
 "content/families/rush-pool/cases.json",
 "content/families/rush-pool/family.json",
 "content/families/rush-pool/solve.js",
 "content/families/rush-shards/cases.json",
 "content/families/rush-shards/family.json",
 "content/families/rush-shards/solve.js",
 "content/families/rush-shortener/cases.json",
 "content/families/rush-shortener/family.json",
 "content/families/rush-shortener/solve.js",
 "content/families/rush-video/cases.json",
 "content/families/rush-video/family.json",
 "content/families/rush-video/solve.js",
 "content/families/rush-zones/cases.json",
 "content/families/rush-zones/family.json",
 "content/families/rush-zones/solve.js",
 "content/families/shared-cache-answer/cases.json",
 "content/families/shared-cache-answer/family.json",
 "content/families/shared-cache-answer/solve.js",
 "content/families/stampede-guard/cases.json",
 "content/families/stampede-guard/family.json",
 "content/families/stampede-guard/solve.js",
 "content/families/status-class/cases.json",
 "content/families/status-class/family.json",
 "content/families/status-class/solve.js",
 "content/families/sticky-cookie/cases.json",
 "content/families/sticky-cookie/family.json",
 "content/families/sticky-cookie/solve.js",
 "content/families/tcp-exchange/cases.json",
 "content/families/tcp-exchange/family.json",
 "content/families/tcp-exchange/solve.js",
 "content/families/tls-flight/cases.json",
 "content/families/tls-flight/family.json",
 "content/families/tls-flight/solve.js",
 "content/families/transport-pick/cases.json",
 "content/families/transport-pick/family.json",
 "content/families/transport-pick/solve.js",
 "content/families/ttl-fresh/cases.json",
 "content/families/ttl-fresh/family.json",
 "content/families/ttl-fresh/solve.js",
 "content/families/update-race/cases.json",
 "content/families/update-race/family.json",
 "content/families/update-race/solve.js",
 "content/families/webhook-retry/cases.json",
 "content/families/webhook-retry/family.json",
 "content/families/webhook-retry/solve.js",
 "content/families/weight-share/cases.json",
 "content/families/weight-share/family.json",
 "content/families/weight-share/solve.js",
 "content/families/wrap-layers/cases.json",
 "content/families/wrap-layers/family.json",
 "content/families/wrap-layers/solve.js",
 "content/families/write-outcome/cases.json",
 "content/families/write-outcome/family.json",
 "content/families/write-outcome/solve.js",
 "content/index.json",
 "content/knowledge/L01.json",
 "content/knowledge/L02.json",
 "content/knowledge/L03.json",
 "content/knowledge/L04.json",
 "content/knowledge/L13.json",
 "content/knowledge/gold.json",
 "content/lines/L01/L01-S01.json",
 "content/lines/L01/L01-S02.json",
 "content/lines/L01/L01-S03.json",
 "content/lines/L01/L01-S04.json",
 "content/lines/L01/L01-S05.json",
 "content/lines/L01/L01-S06.json",
 "content/lines/L01/L01-S07.json",
 "content/lines/L01/L01-S08.json",
 "content/lines/L01/L01-S09.json",
 "content/lines/L02/L02-S01.json",
 "content/lines/L02/L02-S02.json",
 "content/lines/L02/L02-S03.json",
 "content/lines/L02/L02-S04.json",
 "content/lines/L02/L02-S05.json",
 "content/lines/L02/L02-S06.json",
 "content/lines/L02/L02-S07.json",
 "content/lines/L02/L02-S08.json",
 "content/lines/L02/L02-S09.json",
 "content/lines/L03/L03-S01.json",
 "content/lines/L03/L03-S02.json",
 "content/lines/L03/L03-S03.json",
 "content/lines/L03/L03-S04.json",
 "content/lines/L03/L03-S05.json",
 "content/lines/L03/L03-S06.json",
 "content/lines/L03/L03-S07.json",
 "content/lines/L03/L03-S08.json",
 "content/lines/L03/L03-S09.json",
 "content/lines/L04/L04-S01.json",
 "content/lines/L04/L04-S02.json",
 "content/lines/L04/L04-S03.json",
 "content/lines/L04/L04-S04.json",
 "content/lines/L04/L04-S05.json",
 "content/lines/L04/L04-S06.json",
 "content/lines/L04/L04-S07.json",
 "content/lines/L04/L04-S08.json",
 "content/lines/L04/L04-S09.json",
 "content/lines/L05/L05-S09.json",
 "content/lines/L06/L06-S09.json",
 "content/lines/L07/L07-S09.json",
 "content/lines/L09/L09-S09.json",
 "content/lines/L13/L13-S01.json",
 "content/lines/L13/L13-S02.json",
 "content/lines/L13/L13-S03.json",
 "content/lines/L13/L13-S04.json",
 "content/lines/L13/L13-S05.json",
 "content/lines/L13/L13-S06.json",
 "content/lines/L13/L13-S07.json",
 "content/lines/L13/L13-S08.json",
 "fonts/OFL-atkinson-hyperlegible-next.txt",
 "fonts/atkinson-hyperlegible-next-latin-600.woff2",
 "i18n/en.json",
 "icons/apple-touch-icon.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon-maskable-512.png",
 "index.html",
 "licences/engine-MIT.txt",
 "licences/game-anything-MIT.txt",
 "manifest.webmanifest",
 "src/board/board.css",
 "src/board/board.js",
 "src/board/layout.js",
 "src/card/card.js",
 "src/card/ruling.js",
 "src/content.js",
 "src/ga-adapter.js",
 "src/game.js",
 "src/i18n.js",
 "src/icons/pieces.js",
 "src/main.js",
 "src/package.json",
 "src/play/answer.js",
 "src/play/bind.js",
 "src/play/build/build.css",
 "src/play/build/format.js",
 "src/play/build/index.js",
 "src/play/connect/connect.css",
 "src/play/connect/index.js",
 "src/play/dial/dial.css",
 "src/play/dial/index.js",
 "src/play/drag.js",
 "src/play/frame.js",
 "src/play/mark/index.js",
 "src/play/mark/mark.css",
 "src/play/order/index.js",
 "src/play/order/order.css",
 "src/play/place/index.js",
 "src/play/place/place.css",
 "src/play/play.css",
 "src/play/replay.css",
 "src/play/replay.js",
 "src/play/sort/index.js",
 "src/play/sort/sort.css",
 "src/play/strings.js",
 "src/play/trace/index.js",
 "src/play/trace/trace.css",
 "src/save.js",
 "src/seq/pick.js",
 "src/seq/station.js",
 "src/seq/transfer.js",
 "src/sim/model.js",
 "src/ui/credits.js",
 "src/ui/dom.js",
 "src/ui/frame.js",
 "src/ui/howto.js",
 "src/ui/notice.js",
 "src/ui/offline.js",
 "src/ui/play-host.js",
 "src/ui/progress.js",
 "src/ui/stub-play.js",
 "src/ui/topbar.js",
 "src/ui/update.js",
 "src/world/geometry.js",
 "src/world/line-end.js",
 "src/world/line.js",
 "src/world/map.js",
 "src/world/routes.js",
 "src/world/title.js",
 "styles/base.css",
 "styles/card.css",
 "styles/fonts.css",
 "styles/screens.css",
 "styles/tokens.css",
 "styles/ui.css",
 "styles/update.css",
 "styles/world.css"
];
// Pictures saved later: path -> short hash of its bytes.
const LATER = {};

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
