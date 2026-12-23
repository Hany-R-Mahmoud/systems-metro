# d-L09-cause-b

## Done

- `pool-size-cause` (L09-S05, after `pool-size`): oracle, 7 cases, hand keys, `solve.js`, view, 8 samples, station step.
- `availability-cause` (L09-S07, after `availability`): the same set. The gold family and gold rules are unchanged.
- Both: `judge` also returns `notes` (lead's addition): one or two outcome sentences, at most 90 characters. A malformed or out-of-range answer gets no notes.
- No `replay` and no view field for one: neither board shows anything worth replaying.
- `check.mjs --family` for both and `--line L09`: 0 failures.

## Choices to review

- Pool size: one formula always works (each pool at its own need). The goal cannot avoid it: the line has no rule that would limit a pool from above.
- Pool size: the notes say "big enough" or "too small" per pool, not the slots needed, since that number is the answer.
- Pool size: "Pay when slow" only feeds the belief; a right answer never uses it.
- Availability: dials start at 0 (design said 1), so no right answer holds a start value. Extremes are all 0 and all 4.
- Availability: the notes cut the value after 7 places (with "..."), never rounding; targets have at most 7 places.
- Not checked: the boards in a browser.
