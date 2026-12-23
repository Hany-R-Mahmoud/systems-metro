# Gold family oracles

Done: `oracle/families/{cache-aside,ttl-fresh,lru-evict,availability}.py`, written from K1 to K8 and the cases before `data/expected/` was opened.

## Result against `data/expected/` (parsed JSON comparison per answer id)

| Family | Cases | Value differences, first reading | Differences now |
|---|---|---|---|
| cache-aside | 8 | 0 | 0 |
| ttl-fresh | 12 | 0 | 0 |
| lru-evict | 12 | 0 | 0 |
| availability | 9 | 0 | 0 |

Only output field names and shape changed after opening the keys. No rule logic changed, no key changed. Findings on values: none.

## Readings not tested by any gold case

- Write-through read on a key that is not cached: K1 to K4 state no miss path for write-through. The oracle uses the K2 steps and reports rule `K2`, whose wording says "cache-aside read". A generated case can reach this (strategy `write-through`, `cachedAtStart` false, first op `read`).
- Availability equal to the target counts as meeting it (`avail-one`, `avail-exact-target` agree).
- Availability uses exact `Decimal` and raises instead of rounding.
