# Line 7 families, writer b

Done: group-share (9 cases), offset-resume (9), demand-credit (10), prefetch-window (9), dead-letter (9), retry-order (8), outbox-order (9), outbox-reach (9). Each has oracle, cases, keys, solve.js, family.json and answers.

## Changes to the design

- demand-credit: the design's example has no ask made while demand is unfilled, so the first case is `asks 3, gets 1, asks 2, gets 5, gets 4, asks 1` (same totals). Level 1 also asks for "asked, not yet sent" in the `ask`.
- group-share: facts add "Sharing: as even as can be" (K713's game rule). Dials start at 0 (busiest) and at the group's member count (with none).
- prefetch-window: facts add "New ones are sent: at once, oldest first" (K718's game rule).
- retry-order: facts add "Worker takes: first sent in view" and "All queued at: second 0".
- offset-resume: the case holds `offsets` so the view can label records from 0.
- outbox-order: relay-stop facts say what was left behind ("sent, row still there").
- outbox-reach: facts add "The trace shows: only what is kept". Fault texts are "app dies after step 1", "database says no", "broker refuses 1st".
- dead-letter: a message that never works has `fails: 99`.

## Level 1

Seeds 0 to 99 match the oracle and bind to the view for all eight (`.logs/level1.mjs`). Level 1 has few distinct cases by design in dead-letter (18) and outbox-order (19, fixed set).
