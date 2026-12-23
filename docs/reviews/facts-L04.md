# Facts check: L04 (L04-S09 skipped)

Sources opened on 2026-12-23. All named headings exist.
Verdicts: 15 OK, 1 WRONG, 0 UNSUPPORTED, 0 SECTION.

## Rules

| id | verdict | evidence | fix |
|----|---------|----------|-----|
| K401 | OK | RFC 9111 §1: private means one user, shared means reuse for more than one. | none |
| K402 | OK | §5.2.2.7: shared cache must not store, private cache may. | none |
| K403 | OK | §5.2.2.5: no store by either kind of cache. | none |
| K404 | WRONG | The named section covers only "there" and "not there". An edge can hold an expired copy and then does ask the origin (CloudFront "Manage how long content stays in the cache", Expiration.html; also K408). Boundary says `exact`. | Statement: "... If a copy that is still fresh is there, the origin is not asked. ..." |
| K405 | OK | Write-Behind Caching: database is updated after a delay, cache is the record until then. Loss on wipe is not spelled out by the source; it follows from the one-copy game model the rule declares (`simplified`). | none |
| K406 | OK | Choice of Caching Modes: writearound writes to disk only, cached after a read. It says nothing about an already cached copy; cases and generator avoid that. | none |
| K407 | OK | §4.2.1, first match: s-maxage (shared), max-age, Expires minus Date. Order correct. | none |
| K408 | OK | §4.3: stored response that cannot be used is validated by a conditional request; 304 or full reply. | none |
| K409 | OK | Kosmo §2.1 gives fewest uses, oldest access on a tie. §2.2 says practical LFU drops the counter of an evicted key, which backs "counts only while cached". No evict-compare case or seed brings an evicted key back, so that clause is never tested. | optional: section "2.1 Eviction policies; 2.2 Inclusion property" |
| K410 | OK | §2.1: eviction follows order of first entry. | none |
| K411 | OK | Example: removing the cached item first leaves a window before the store is updated. | none |
| K412 | OK | §3.2.1: a lease lets the cache refuse a fill when a delete arrived after that reader's miss. The stated sequence is that stale set (inferred from the mechanism; the text words it as reordered concurrent updates). | none |
| K413 | OK | §3.2.1: thundering herd, many reads fall to the database. | none |
| K414 | OK | proxy_cache_lock: one request fills, others wait. | none |
| K415 | OK | proxy_cache_lock_timeout: waiter is passed to the origin, reply not cached. | none |
| K416 | OK | RFC 5861 §3: serve stale up to N seconds while revalidating without blocking. It does not limit the refresh to one. | see S08 point 5 |

K1 to K6 (gold) were used for card backing and cases, not re-sourced.

## Card points with a problem

| point | problem | fix |
|-------|---------|-----|
| S01 #3 | "only when it has no copy" is false for a stale copy. | "...asks your servers only when it has no fresh copy." |
| S02 card | Lists K1, K2 only; its cases also test updates (K3) and write-through (K4), before S03 and S07 teach them. | Add points and `card.rules` for K3 and K4 (6-point limit: merge two existing points). |
| S03 #3 | "Fast" is not in K405; "briefly the only copy" is too strong (the source allows delays of days or longer). | "Write-behind: the write lands in the cache and reaches the database later. Until then the cache has the only copy." |
| S05 #3 | "Adding a key ... count[s] as a use": K6 only says a read counts. Minor. | Add "Adding a key counts as a use" to K6, or cut it from the point. |
| S08 #5 | "one refresh runs" is backed by no rule on the card. | K416: add "In this game only one refresh runs at a time." and set boundary `simplified` (nginx `proxy_cache_use_stale updating` also supports it). |

## Cases with a problem

- cache-aside `aside-update`, `aside-update-then-read`, `aside-read-update-read-read`, `through-update`, `through-update-then-read`: not taught by the S02 card (see above). Keys are correct.
- stampede-guard `sg-serve-stale-same-burst`, `sg-serve-stale-at-refill` and serve-stale seeds: `reads = 1` rests on the unbacked one-refresh claim (see S08 #5). The case note states it on screen.

Hand answers for 8 families (22 cases) were written before opening `expected.json`; all match. All 20 cache-place pool items are right.
Pairs and numbers: writer step order and ms, lock wait notes and event labels checked by script against case values; rules, points and labels read by eye. No swap found.

## Station titles and goals (`data/curriculum.json`; override in `content/lines/L04/titles.json`)

- S02: "Cache-aside read path" / "read on a hit and on a miss" leaves out updates and write-through. Suggest "Cache-aside and write-through" / "Order the steps of reads and updates."
- S07: the player does not order an update to limit old data; they order a race. Suggest "Order a writer's and a reader's steps and say what the next read gets."
- S08 (minor): the player stops nothing; they count. Suggest "Count database reads, waits and old answers under each guard."

## Data note

`ruleSources[].scope` in `content/knowledge/L04.json` is copied from gold: `rfc9111` says "K5" (should be K401, K402, K403, K407, K408) and `azure-cache-aside` says "K1, K2, K3" (should be K411).
