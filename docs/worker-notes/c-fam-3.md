# c-fam-3 notes

Done: `rush-feed` (L13-S03), `rush-chat` (L13-S04), `rush-notify` (L13-S05).

- `check_families.mjs`: 0 problems for all three. `check_seeds.py <family> 200`: 0 failures, 200 distinct each.
- Every check fails alone in at least one case. Slowest `accepts`: feed 7 ms, chat 141 ms, notify 2 ms.
- `first` sits inside the step (amendment on first case of a step).
- Not checked: the views and card diagrams on screen, and `tests/b/check-view.mjs`.
