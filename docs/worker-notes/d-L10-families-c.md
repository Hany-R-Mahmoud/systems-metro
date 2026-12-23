# Line 10 families, set c

Done: `slow-span` (8 cases) and `rolling-batches` at level 1. `node tests/d/check.mjs --line L10`: 0 failures. `tests/b/check-view.mjs` passes on both. Cause steps left out, as asked.

## slow-span

- The eight hand cases from set a were checked again from K1011 and K1013; all answers held. Its case 7 is now the opener (`slow-span-01`).
- The "Own time" fact is dropped (the card states it). The key holds `own` (node to ms).
- Level 1, seeds 0 to 99: 100 different cases, 50 different right answers.

## rolling-batches

- Level 1 now undoes after one batch or two, not always two.
- Three is not possible: three batches and their undo take 18 steps, over the design's limit of 12.
- The oracle already took any undo point; it now also asserts the 12-step limit. Keys are unchanged.
- Level 1, seeds 0 to 99: 40 different cases, 4 different right answers.
