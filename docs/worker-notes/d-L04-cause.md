# d-L04-cause

## Done

- `ttl-fresh-cause` (L04-S04), `evict-compare-cause` (L04-S06), `stampede-guard-cause` (L04-S08): oracle, 6 cases each, keys, `solve.js` with `replay`, view, hand-written answers, station step.
- `check.mjs --family` for each and `--line L04`: only the known `systems-metro-model` source failure.

## Choices to review

- TTL: "too old" means old data given more than N s after the item changed, not the copy's age. With a limit on age, "allowed + 1" would be right in every case.
- Stampede: the first read is slow (`fetchMs`), a caller's own read takes `readMs`; both are on the board. The time limit is for callers after the first.
- Stampede: "time allowed minus own read" is right in every case, so the read limit only narrows the range from below.
- Not checked: the boards and replays in a browser.
