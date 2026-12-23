# Line 4 (Cache Line): family designs

Written with `content/knowledge/L04.json` and `content/lines/L04/`. L04-S09 is lead C's (amendment 2).

## Stations

| Station | Family | Template | New or gold |
|---|---|---|---|
| S01 | `cache-place` | `place` | new |
| S02 | `cache-aside` | `order` | gold, lead B's view |
| S03 | `write-outcome` | `sort` | new |
| S04 | `ttl-fresh` | `mark` | gold, lead B's view |
| S05 | `lru-evict` | `mark` | gold, lead B's view |
| S06 | `evict-compare` | `sort` | new |
| S07 | `update-race` | `order` | new |
| S08 | `stampede-guard` | `dial` | new |

Gold cases, keys and views stay as they are. S07 does not reuse `cache-aside`: it has one tag, so S07 would also be served read-only cases.

Common to the five new families: `tag` equals the family name; `solve` returns `{ answer, rule or rules, ...detail }` with `answer` in the template's shape, so `view.expect` is left out; `ask` is at most 110 characters.

## cache-place (S01)

Decides which copy goes where on the path. Rules K401, K402, K403, K404, K1.

**Inputs.** `items`: four of `{ id, name, note, kind, directive }`, one of each sort below, shuffled, ids `t1` to `t4`. `kind` is `reply` or `row`; `directive` is `private`, `public`, `no-store` or `""`. The oracle decides from `kind` and `directive`; `note` states the same property on screen.

| Sort | note | Pool of `name` |
|---|---|---|
| reply, private | one user's reply, marked private | Order list, Inbox page, Cart page, Profile page, Saved places |
| reply, public | same reply for everyone, public | Logo image, App script, Bus timetable, Product photo, Help article |
| row | database row the app builds pages from | Price row, Stock count, Tax rate table, Seller record, Feature settings |
| reply, no-store | reply marked no-store | Bank statement, One-time code, Medical result, Password form, Payment receipt |

**View.** `facts`: one per item (`name`: `note`). `diagram`: `user` (client), slot `device` "In the browser", slot `edge` "Near the user", `app` (service), slot `data` "Beside the app", `db` (database). Links user-device-edge-app-db and app-data. `tiles`: the items (piece `cache`, label `name`).

**Answer.** `device` takes the private reply, `edge` the public reply, `data` the row; the no-store reply is left out. It is unique because each tile is used once: private may not be at the edge (K402), no-store may be nowhere (K403), and a database row is not an HTTP reply.

**Worked example.** t1 "Logo image" (public), t2 "Price row" (row), t3 "Bank statement" (no-store), t4 "Cart page" (private). Ask: "Put each copy where it saves the most work. One of the four must not be cached anywhere." Answer `{"device":"t4","edge":"t1","data":"t2"}`.

**Seed varies** the item drawn from each pool (625 sets) and the tile order. Fixed set of facts.
**Boundary** (`cp-no-store`): a no-store name that sounds worth caching (payment receipt) stays out.
**Tempting mistake** (`cp-private-at-edge`): the private page at the edge and the public file in the browser.

## write-outcome (S03)

Decides where each key's newest write is at the end. Rules K4, K405, K406, K1, K2.

**Inputs.** `strategy`: `write-through`, `write-behind` or `write-around`. `events`: 3 to 12 of `{ do, key?, label }`, `do` is `write`, `read`, `flush` (write-behind only) or `wipe` (the cache loses everything). `keys`: the keys written, 3 to 5 of A to E. At start the cache is empty and the database holds an old value of every key.

**Model.** Write-through: newest value goes to database and cache. Write-behind: cache only, until a `flush` copies every uncopied key to the database. Write-around: database only. Read: a cached key stays as it is; a missing key is loaded from the database into the cache. Wipe: cache empty. At the end each written key is `both`, `db`, `cache` or `lost` (the newest value is in neither).

**View.** `facts`: Strategy; "At start": "cache empty, database has old values". `strips`: "What happens" from `events[].label` ("write A", "read B", "copy to database", "cache wiped"). `items`: one per key, "Key A". `bins`: `both` "Cache and database", `db` "Database only", `cache` "Cache only", `lost` "Lost".

**Worked example.** write-behind; write A, write B, flush, write A, write C, read B, wipe, write D. A: database has only the first value, cache wiped: lost. B: copied by the flush, then wiped: db. C: never copied: lost. D: written after the wipe: cache. Answer `{"A":"lost","B":"db","C":"lost","D":"cache"}`.

**Seed varies** strategy, events and keys. Keep only cases with at least two different bins (write-through needs a wipe between writes for that). Under write-around never write a key that is in the cache at that moment: no rule here says what happens to the old copy.
**Boundary** (`wo-flush-just-before-wipe`): write-behind, flush then wipe at once: nothing written before the flush is lost.
**Tempting mistake** (`wo-written-again-after-flush`): in the example, putting A in `db` because it was copied once.

## evict-compare (S06)

Decides which key each policy drops after the same history. Rules K6, K409, K410.

**Inputs.** `capacity`: 3 or 4. `accesses`: first `capacity` different keys (they fill the cache), then 2 to 7 reads of those keys, then one new key. `keys`: the first `capacity` keys. There is exactly one eviction, so all three policies hold the same keys just before it.

**Model.** FIFO drops `accesses[0]`. LRU drops the key whose last use is oldest. LFU drops the key with the fewest uses (the first load counts as one); on a tie, the oldest last use.

**View.** `facts`: "Room for": "{capacity} keys"; "LFU tie": "the key used longest ago leaves". `strips`: "Uses, first to last" from `accesses` (at most 12). `items`: `lru` "LRU drops", `lfu` "LFU drops", `fifo` "FIFO drops". `bins`: the keys, "Key A".

**Worked example.** Capacity 3, accesses A B C B B C A D. Uses: A 2, B 3, C 2. Last use positions: A 7, B 5, C 6. LRU drops B; LFU ties A and C and drops C (used longer ago); FIFO drops A. Answer `{"lru":"B","lfu":"C","fifo":"A"}`.

**Seed varies** capacity, the order keys first arrive and the reads. Keep only cases where at least two policies differ.
**Boundary** (`ec-lfu-tie`): two keys share the lowest count.
**Tempting mistake** (`ec-fifo-just-read`): FIFO drops the key read just before the new one; in the example, answering B for FIFO because A was just read.

## update-race (S07)

Decides what really happens when one reader overlaps an update, and what the next read gets. Rules K3, K411, K412.

**Inputs.** `writerOrder`: `save-then-delete` or `delete-then-save`. `cachedAtStart`. `writer`: `{ saveMs, deleteMs }`, starts at 0, steps back to back. `reader`: `{ startMs, checkMs, loadMs, fillMs }`. `board.writerSteps`: the writer's two steps in order, for the strip.

**Model** (simplified, say so in the ruling). A step takes effect when it ends. Reader check: a cached value is a hit and the reader stops; otherwise the load takes the database value at that moment and the fill puts that value in the cache. Delete removes the cached value. The next read, after everything, gets the cached value if there is one, else the new database value. All step end times differ.

**View.** `facts`: "Cached at start"; "A step takes effect": "when it ends". `strips`: "Writer, from 0 ms" (`board.writerSteps`, `sub` its duration); "Reader, from {startMs} ms" (check, "load if miss", "fill if miss", `sub` durations). `tiles` (piece): `save` "Writer saves DB" (database), `drop` "Writer drops key" (cache), `check` "Reader checks" (cache), `load` "Reader loads DB" (database), `fill` "Reader fills cache" (cache), `next-old` "Then: reads old", `next-new` "Then: reads new" (client). Unused tiles stay out.

**Answer.** The steps that happen, by end time, then one `next-` tile.
Ask: "Put what really happens in time order, then add what the next read gets."

**Worked examples.**
1. save-then-delete, not cached, save 20, delete 5; reader from 5: check 2, load 5, fill 30. Ends: check 7, load 12 (old), save 20, delete 25, fill 42. Answer `["check","load","save","drop","fill","next-old"]`.
2. delete-then-save, cached, delete 4, save 30; reader from 6: check 2, load 10, fill 3. Ends: delete 4, check 8 (miss), load 18 (old), fill 21, save 34. Answer `["drop","check","load","fill","save","next-old"]`.
3. save-then-delete, cached, save 30, delete 5; reader from 10, check 2: a hit at 12. Answer `["check","save","drop","next-new"]`.

**Seed varies** order, cached or not, and all durations and the start. Mix both outcomes and both hit and miss.
**Boundary** (`ur-right-order-still-stale`): example 1, K412.
**Tempting mistake** (`ur-delete-first`): example 2, ending with `next-new`.

## stampede-guard (S08)

Decides how many reads, waits and old answers one burst on one expired key causes. Rules K413, K414, K415, K416.

**Inputs.** `guard`: `none`, `lock` or `serve-stale`. `loadMs` D. `waitLimitMs` T (lock only). `arrivalsMs`: 3 to 10 different times, ascending, the first 0, the moment the item expires. `board.guardNote`: the one-line extra fact for the guard.

**Model** (simplified). The load started at 0 fills the cache at D. A caller at or after D gets the new value: it counts nowhere. For callers before D:
- `none`: each reads the database and waits.
- `lock`: the caller at 0 reads; every one of them waits; a follower with D minus its arrival greater than T also reads the database (its answer is not cached, so D does not move). Exactly T gets the item.
- `serve-stale`: each gets the old value at once, the one at 0 included; one refresh reads the database once; nobody waits. The old copy is allowed until the refresh ends.

**View.** `facts`: Guard; "Load takes": "{D} ms"; "Item": "expires at 0 ms"; "Also": `board.guardNote` ("No guard", "A caller waits at most {T} ms", "The old copy may be served until the refresh ends"). `strips`: "Callers arrive" from `arrivalsMs`. `dials`: `reads` "Database reads", `waits` "Callers that wait", `old` "Old answers"; each min 0, max 12, step 1, start 12 (no answer exceeds 10).

**Answer** `{"reads":n,"waits":n,"old":n}`. Ask: "Set the database reads, the callers that wait and the old answers for this burst."

**Worked example.** lock, D 200, T 100, arrivals 0 30 90 100 150 200 260. Before 200: five callers. Followers at 30 and 90 wait more than 100, so reads = 1 + 2 = 3; the one at 100 waits exactly 100. Answer `{"reads":3,"waits":5,"old":0}`. Same burst with `none`: 5, 5, 0. With `serve-stale`: 1, 0, 5.

**Seed varies** guard, D, T and arrivals. At least two callers before D, at least one at or after D.
**Boundary** (`sg-arrives-at-refill`, `sg-wait-equals-limit`): arrival at exactly D; wait of exactly T.
**Tempting mistake** (`sg-lock-still-many-reads`): answering 1 read for any lock case; example above.

## Evidence

Pointers only; the wording of the rules and cards is ours. `rfc9111` and `azure-cache-aside` are the gold source ids, reopened for this line.

| Rule | Source, section | What to look for |
|---|---|---|
| K401 | rfc9111, 1. Introduction | definitions of shared and private cache |
| K402 | rfc9111, 5.2.2.7 | shared cache must not store; private may |
| K403 | rfc9111, 5.2.2.5 | applies to both kinds of cache |
| K404 | cloudfront-delivery, How CloudFront delivers content to your users | edge lookup, origin on a miss, then cached |
| K405 | coherence-caching, Write-Behind Caching | store updated asynchronously after a delay. Loss on a wipe is our one-copy simplification |
| K406 | flashcache-guide, Choice of Caching Modes | writearound: cached only after a read |
| K407 | rfc9111, 4.2.1 | order of s-maxage, max-age, Expires |
| K408 | rfc9111, 4.3 | conditional request to revalidate |
| K409 | fast24-kosmo, 2.1 | LFU, tie by last access time. Counting only while cached is ours |
| K410 | fast24-kosmo, 2.1 | FIFO by entry order |
| K411 | azure-cache-aside, Example (note on step order) | removing first opens a window |
| K412 | nsdi13-memcache, 3.2.1 Leases | stale set: an outdated value written into the cache. The load-before-write sequence is our case of it |
| K413 | nsdi13-memcache, 3.2.1 Leases | thundering herd: many reads fall to the database |
| K414 | nginx-proxy-cache, proxy_cache_lock | one request populates, others wait |
| K415 | nginx-proxy-cache, proxy_cache_lock_timeout | on expiry passed to origin, not cached |
| K416 | rfc5861, 3 | serve stale while revalidating, for a window |
