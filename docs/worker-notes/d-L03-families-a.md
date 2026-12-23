# L03 families, set a (S01 to S04)

Done: `queue-backlog` (9 cases), `load-cascade` (9), `rr-turns` (8), `weight-share` (8), `least-conn` (8), `sticky-cookie` (8). `node tests/d/check.mjs --family <name>` passes for each, views included, 200 seeds.

Keys were worked out by hand from the rule, then compared with the oracles; no differences.

Small changes to the design:
- `queue-backlog`: a fourth fact, "Line at start: Empty", because K301 assumes it.
- `weight-share`: both dials and fact values come from the case; weights show as a strip. Every dial starts at the request count (`board.start`), the one value that is never an answer, weight 0 included.
- `load-cascade`: diagram nodes, links and pickable ids are in `board`, since tags differ per case.
- `least-conn`, `sticky-cookie`: strip and item labels are derived values in `board`.

Amendment 4 (level 1): all six take `generate(seed, tag, level)` and `family.json` has `levels`. `.logs/level1-l03a.mjs` passes on seeds 0 to 99 (oracle equals solve, repeatable, view binds, judge accepts).
- `queue-backlog` adds a calm period (`quiet`) before the busy one; its two facts now read from `board`. This applies K301 period by period.
- `sticky-cookie` can have a fourth server, so its bins now come from `board`.

Not done: no screen was looked at in a browser.
