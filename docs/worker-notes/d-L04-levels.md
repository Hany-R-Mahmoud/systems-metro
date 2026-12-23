# Line 4: harder repeat visits and eviction replay

## Done

- `generate(seed, tag, level)` in all nine families. Level 0 gives the same cases as before (seeds 0 to 199 against `HEAD`).
- `levels` line in each `family.json`. `cache-place` is `"same"`: every case already has all four sorts of item, and a fifth item would need a new key shape.
- `lru-evict`: one tray and `replay`, as in `docs/template-views.md` section 5. Its sample answers have one part now.
- `evict-compare`: `replay` with one shelf. The cache fills, then the same keys line up once by arrival, once by last use and once by number of uses; the front key is the one that policy drops.

## Open

- `tests/b/check-view.mjs` (lead B) rejects `view.replay` on every branch looked at: `view.replay is not a field of mark` and `... of sort`. So `check.mjs --line L04` fails on `lru-evict` and `evict-compare` for this reason alone. Fix: add `'replay'` to `COMMON` in that file. A copy with that one change passes both families.
- `ttl-fresh` level 1 has few distinct cases (23 over seeds 0 to 99): an age within one second of one of eight lifetimes.
- The replay has not been seen on screen: the template does not draw it yet.

## Checks

- `node tests/d/check.mjs --family availability`: 0 failures.
- `node tests/d/check.mjs --line L04`: fails only as above.
- `node .logs/levels-check.mjs` (gitignored): nine families, 0 failures. On a copy of `lru-evict` with the replay order reversed it reported "last frame differs from the oracle".
