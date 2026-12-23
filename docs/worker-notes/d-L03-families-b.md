# Line 3 families, set b

Done: `hash-route` (9 cases), `lb-layer` (8), `health-state` (9), `health-route` (9), `edge-jobs` (8), `cdn-path` (9). Each has an oracle, cases, keys, `solve.js`, `family.json` and hand-written answers.

## Checks

- `node tests/d/check.mjs --family <family>`: 0 failures for all six, views included.
- Amendment 4: `generate(seed, tag, level)` and `levels` added. `node .logs/level1-l03b.mjs`: oracle equals `solve` on 100 level-1 seeds per family, repeatable, views bind and judge accepts the key.

## Changes to the design

- `edge-jobs`: "Can Sam see #7?" is now "Sam sees order 7?", so the label says it is about one order.
- `hash-route`: the server list is a strip and server ids are `A` to `D`, so no `board` values are needed.
- `health-route`: `checks` is a string such as "P F F F P", so the view shows it as it is. No `board` values.
- `cdn-path`: edge ids are `A` to `C`. Level 1 is always a public response, since a private one has no copy age to hit the boundary.

## Left for later

- `health-state` level 1 has fewer distinct cases than the others (68 over 100 seeds).
- Case `note` fields name the trap. The play code does not show them today; keep it that way.
