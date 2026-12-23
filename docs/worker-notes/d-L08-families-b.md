# Line 8 families, writer b (S05 to S09)

Done: `log-commit`, `log-repair`, `quorum-size`, `split-sides`, `lease-handover`, `fence-check`, `commit-paths`, `saga-walk`. `replay` blocks are left out.

## Design changes
- `quorum-size`: both dials start at the member count. The design's "start at 1 when the answer is 0" would tell the player the answer is 0.
- `quorum-size`: the ask and `more` mean "lose and still work".
- `split-sides` level 1: "even half split" is read as one side holding exactly half of an even cluster, with a member stopped. Two equal halves would leave nobody stopped.
- `saga-walk`: a step after the pivot is "refused N times, then works" instead of "times out". "Then works" is needed so the walk ends. Before the pivot it is just "refused".
- `saga-walk` level 0 never fails the first step (nothing would happen).

## Game simplifications shown as facts
- `log-commit`: one entry back per refusal. `log-repair`: one slot back per try.
- `fence-check`: an equal number is not old.
- `commit-paths`: no talk between participants; one that is free to abort alone does.
- `saga-walk`: undoing runs newest first. This states part of K828 on the board; a reviewer may prefer to leave it to the card.

## Open
- `saga-walk` level 1 has only 16 different boards (five fixed steps).
- `saga-walk`: the wording "then works" hints that the step is after the pivot.
- `check.mjs` still fails on `systems-metro-model` (gold.json against L13.json), not from these files.
