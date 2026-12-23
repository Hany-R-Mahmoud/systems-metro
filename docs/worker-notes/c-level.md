# c-level: harder cases on a revisit

Done, for all 14 build families, plus the lead's two later engine changes (`chat` active workers; base capacity checks compare loads).

## What changed
- `model.js`: `cheapestPass` and `harden`, sharing one search (`walk`) with `findPass`. `loads(list, level)` gives the upper half of a load list at level 1. `num` parses each number once (this took `chat` from about 200 ms to under 60 ms).
- Each `generate(seed, tag, level)`: level 1 draws from its own random stream (`~seed`), so it is not the level 0 case with a new budget.
- `rush-fleet` level 1 also adds 0 to 300 to the load: without it only 163 of 200 cases differed.
- `rush-chat`: the "more workers than partitions" broken build now has too few partitions, so `delivery` fails.
- `check_engine.mjs`: `--seeds <family> <n> [level]` and `--slack <family> <case id>`. `check_seeds.py`: `--level 1`.

## Results
- Level 0 output of seeds 1 to 50 is unchanged for 13 families (`rush-chat` left out on purpose).
- `check_seeds.py`, 200 seeds, levels 0 and 1: 0 failures in all 14.
- `check_engine.mjs` 106 cases, `check_handover.mjs` 176 cases, `check_families.mjs`, `check_random.py 200`: clean.
- Slowest `generate(seed, tag, 1)` over 50 seeds: `chat` 44 to 54 ms, `limiter` 24 to 26 ms, all others 35 ms or less. Measured in Node on this machine, not in a browser.
- Seeds 51 to 1000 at level 1: every family gives a case with an accepted build.

## Remaining
Nothing. Scripts used for the comparison and timing are in `.logs/c-level-*.mjs`.
