# Originality check: line L04

Checked: 156 sentences (61 rule, 52 card, 35 family ask/note/item text, 8 source summaries). Labels under four words were read by eye. L04-S09 was not checked.
Sources opened: all 11 used by L04 and by gold rules K1 to K6.
Method: word-run match against the fetched text, then a read of the nearest source passage.
Result: 13 flags (7 in `content/knowledge/L04.json`, 2 in cards, 4 in gold rules that stay unchanged).

## Fix in L04

| Where | Our text | Too close to | Replacement |
|---|---|---|---|
| K401 statement | A private cache serves a single user, usually inside that user's browser. A shared cache stores a response and reuses it for more than one user. | RFC 9111 §1, both cache definitions: "stores responses for reuse by more than one user" | Some caches belong to one person, such as the one inside a browser, and are called private. A shared cache instead hands the same saved response to many people. |
| K402 statement | A response marked private is meant for one user: a shared cache must not store it, but a private cache may. | RFC 9111 §5.2.2.7: "a shared cache MUST NOT store the response (i.e., the response is intended" | Marking a response private says it is for one person only, so that person's browser may save it while caches serving many people may not. |
| K406 statement | Write-around: a write goes straight to the database and is not put in the cache. The item enters the cache only when it is later read. | FlashCache guide, Writearound: "writes are not written to ssd but directly to disk. Disk blocks" | With write-around, new data bypasses the cache and is saved only in the database. A copy appears in the cache the first time somebody asks for that item. |
| K408 statement | A cache that cannot use a stale stored response can ask the origin with a conditional request. The origin either confirms the stored copy or sends a new one. | RFC 9111 §4.3: "cannot serve any of them ... it can use the conditional request mechanism" | A stale copy can still be useful: with a conditional request the cache asks the origin whether it changed. If not, the copy stays in use; if so, the new version comes back. |
| K411 statement | If an update deletes the cached item before writing the database, a read in between misses, loads the old value and puts it back in the cache. | Azure Cache-Aside, note on step order: "If you remove the cached item first, there's a small window" | Deleting the cached item too early backfires: a reader arriving before the database write finds nothing, picks up the value about to be replaced, and caches it once more. |
| K414 statement | Cache lock: only one request at a time loads a missing item. Other requests for the same item wait for it to appear in the cache. | nginx `proxy_cache_lock`: "only one request at a time will be allowed to populate" | Cache lock: the first request to miss fetches the item, and later ones for it hold back until that copy lands. |
| K415 statement | A lock wait can have a time limit. When it runs out, the waiting request goes to the origin itself, and its answer is not stored in the cache. | nginx `proxy_cache_lock_timeout`: "the request will be passed to the proxied server, however, the response" | Waiting need not be endless: past a set limit, a request goes to the origin on its own, and that reply is passed on without being saved. |
| L04-S02 point 4 | Not found, a miss: the app reads the database, puts the item in the cache, then returns it. | Azure Cache-Aside, read steps 2 and 3: "adds the item to the cache and then returns it" | Not found, a miss: the app fetches from the database and saves a copy in the cache before it replies. |
| L04-S08 point 3 | With a lock, one request loads the item and the others wait for it to appear. | nginx `proxy_cache_lock`: "will either wait for a response to appear in the cache" | With a lock, one caller fetches while the rest hold back until the new copy is ready. |

## Gold rules (report only, not to be changed by this line)

| Where | Our text | Too close to | Replacement |
|---|---|---|---|
| K2 statement | Cache-aside read, miss: read the cache, find nothing, read the data store, add the item to the cache, then return it. | Azure Cache-Aside, read steps: "adds the item to the cache and then returns it" | Cache-aside miss: no copy is cached, so the application asks the data store and saves the result in the cache before replying. |
| K3 statement | Cache-aside update: write the change to the data store, then invalidate the item in the cache. | Azure Cache-Aside, Solution: "writes the change to the data store and then invalidates" (seven words) | Cache-aside update: save the new value in the data store first and only then remove the cached copy. The next read is a miss. |
| K4 statement | Write-through update: whenever data is written to the database, the cache is written too. | ElastiCache, Write-through: "in the cache whenever data is written to the database" (seven words) | Write-through update: each time the database takes a write, the cache takes it as well. The next read is a hit. |
| K6 statement | This game models exact LRU; Redis approximates it by sampling. | Product name in a rule that is not about that product (Redis) | This game models exact LRU; some real caches only estimate it from a sample of keys. |

## Looked at and not flagged

- K403, K405, K407, K409, K410, K412, K413, K416 and K1: shared words are terms of art or the wording differs. K416 is the closest of these to its source (RFC 5861 §3).
- K5 and the RFC 9111 summary restate a formula.
- L04-S07 diagram (1. save, 2. delete) has the same two steps as the write path in Figure 1 of the Memcache paper. It is the plain form of the procedure and also shows the reader, so it was left.
- No name or logo of a course, publisher or transit system appears in the cards or families. "Bus timetable" is generic.

## Not checked

- Source figures that are images (Azure, CloudFront, Coherence, Memcache paper) were not viewed. Diagrams were compared with captions and the surrounding text only.
