# c-fam-4

Done: families `rush-files`, `rush-complete`, `rush-video` (8 cases each) and stations L13-S06, S07, S08.

Checks, 2026-12-23: `check_families.mjs` 0 problems for the three; `check_seeds.py <family> 200` 0 failures for each. `expected.json` is the oracle's output.

For the lead:
- `cost` is null on `copies` (files), `shards` and `copies` (autocomplete): their price is per stored TB and copy, or per node (shards x copies), so it is shown as a stat. The budget check still judges the total.
- Not checked: the screens (the build template is not in this branch).
