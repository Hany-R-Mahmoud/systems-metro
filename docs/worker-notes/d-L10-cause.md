# d-L10-cause

## Done

- `error-budget-cause` (L10-S03), `alert-timer-cause` (L10-S05), `scale-count-cause` (L10-S07): oracle, 8 cases each, hand-worked keys, `solve.js` with `judge` notes and `replay`, view, hand-written answers, station step after both call steps.
- `check.mjs --line L10`: 0 failures. `check-view.mjs` is quiet for all three.
- Right settings per case: error 1 to 40 of 200, alert 5 to 11 of 180, scale 1 to 11 (at most a third).

## Choices to review

- Error budget: a fixed method solves every case (the highest objective that still covers outage A). Any "find a value between two ends" goal has this; it is the budget sum the line teaches.
- Error budget: the board says the objective is met "at it or above", which is where the tempting belief fails. The call step's board does not say it.
- Alert: the dials start at limit 20, wait 0, not the design's (1, 0), because limit 1 is part of a right answer in some cases.
- Alert: "limit just under the outage, wait as long as the spike" works in most cases. Cases 05 and some seeds break it.
- Scale: the lowest target within the machine limit, rounded up to the dial's step, solves every case that has an answer.
- Scale: the 10% allowance of K1022 is not on the board. Cases and seeds keep the jump far past it; the oracle still applies it.
- Scale: the last fact reads "Autoscaler may want at most N machines", so K1029's clamp does not make the limit automatic.
- Not checked: the boards and replays in a browser.
