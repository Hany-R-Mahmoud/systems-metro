# c-fam-2

Done: `rush-burst` (L07-S09), `rush-zones` (L09-S09), `rush-shortener` (L13-S01), `rush-limiter` (L13-S02). `check_families.mjs` and `check_seeds.py … 200` pass for all four.

- `first` sits in the station's step, as `docs/contract-amendments.md` says.
- `keepsUp` (burst) never fails alone: falling behind also means the backlog never drains (accepted in plan-c).
- Cases, `family.json` and station files were written by a throwaway script; edit the JSON directly from now on.
- Not checked: how the four screens look in the build template (no browser in this brief).
