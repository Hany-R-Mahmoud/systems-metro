# d-L05-L06-cause

## Done

- `index-pages-cause` (L05-S02, `mark`), `shard-place-cause` (L06-S04, two dials), `ring-place-cause` (L06-S05, one dial), `quorum-pick-cause` (L06-S06, two dials): oracle, 6 cases each, keys checked by hand, `solve.js` with `replay`, view, hand-written answers, station step.

## Choices to review

- Index: no rule says how many pages an index adds to a write. Each case gives that number per index as data on the tile ("city, +2 a write"), with a limit on the total per write. The read limit is for all searches together, with a run count per search; a per-search limit on one table would be solved by "index everything too slow".
- Index: the board states that each search takes the way with fewer pages (K505).
- Shard: keys are 0 to 39, so the check tool can try every pair. A shard's start is its first key and S3 starts above S2. The second condition is one query span on one shard (K613).
- Ring: one formula does solve it: count keys clockwise from the start of the full node's stretch and put D just past the ones that must leave. A one-node join allows nothing else. The belief is "just past the full node".
- Quorum: which copies are down may change between operations, so overlap needs R + W > N (K620). Waiting is for all reads and writes one after another, with the worst copies down. This makes "both counts as high as they go" too slow in every generated case and in 5 of the 6 written ones; in `quorum-cause-03` (two copies down) that pair, 3 and 3, is the only safe one.
- Not checked: the boards and replays in a browser.
