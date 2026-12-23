# Line 12, writer a: S01 to S04

Done: `boundary-breaks`, `release-unit`, `data-owner`, `store-links`, `must-wait`, `wait-time`, `name-to-instance`. 8 cases each. `node tests/d/check.mjs --family <family>` passes for all seven (200 seeds, views included). Level 1, seeds 0 to 99: `solve` equals the oracle on every seed, every case meets the level line, `check-view` is clean.

The first case of each family is a plain one, so no station needs `first`.

Small changes to the design:
- `name-to-instance`: the ask says a DNS reply goes back to the Caller. Without it a headless walk with no listed pod could end at DNS or at the Caller. The drawing is unchanged (the trace template can visit Caller twice).
- `store-links`: the ask says which way to draw a link, from whoever asks to whoever is asked.
- `wait-time`: links carry the label "wait" or "message", so which calls are waited for does not rest on the dashed line alone.
- `release-unit`: `trap-one-module` is a single app holding four modules (K1201's own point); generated cases never ship every module. Nodes have `at` so app frames don't overlap.
- `boundary-breaks`: `trap-shared-db` adds the fact "All modules: one app, one db".

Not checked: how the diagrams look in a browser.
