# Line 10 families, worker b

Done: `alert-symptom`, `alert-timer`, `rolling-batches`, `traffic-shift`, `scale-count`, `scale-signal`, `load-estimate`, `capacity-fit`. No `replay` exports, no cause steps. The check tool passes for each with `--family`.

## Design changes

- `alert-symptom`: the pool has 24 findings (the design's 16 plus 8). "Disk 70%, weeks on" is "Disk full in 6 wks", "Memory 80%, level" is "Memory 80%, steady", "Queue up, no delay" is "Queue 40, no delay".
- `alert-timer`: the facts are "Limit", "Wait", "Checks"; the rule wording ("above", "after the first bad check") is left to the card. The ask is "If the alert fires, tap the first check where it does. If it never does, tap nothing."
- `alert-timer`, level 1: the equal reading follows a run of exactly 4, so it sits inside what looks like one long high stretch. With 12 readings the alert can then only fire at 9:10 to 9:12, or never (about 1 in 4).
- `traffic-shift`: a case holds `releases` (one, or two at level 1), each with `service`, `strategy`, `fails`, `share`. The answer is always `parts`.
- `scale-count`: no "No change within" fact, since the card states it and it decides the boundary case. A dial starts at 1.
- `scale-count`, level 1: the maximum cannot cut a result that stays at the current count, so each case has a reading exactly a tenth off, or a cut, and not always both. This keeps the answer from always being the maximum.
- `scale-signal`: "Jobs waiting each" and "Bytes sent each" are too long for a tile, so "Queued each" and "MB sent each". Pool of 14 (added "Links each", "Writes each", "All errors", "Hit rate").
- Station files have no `first`; the plain case is at the top of each `cases.json`.

## Open

- `rolling-batches`, level 1: facts vary (23 different cases in seeds 0 to 99) but there are only 2 answers, one per limit type, because the design fixes the undo after 2 batches.
- `traffic-shift`: a canary has a "Test it privately" tile it must leave unused. The card's canary point has no private test.
