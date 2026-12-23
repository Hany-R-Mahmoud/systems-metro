# Line 5 families, set a

Done: `insert-check` (8 cases), `index-pages` (9), `acid-guard` (8), `anomaly-level` (8), `snapshot-read` (9). Hand-worked keys matched the oracle and `solve`. Level 1 checked on seeds 0 to 99 (`.logs/build-a.mjs`).

## Design changes

- `snapshot-read` level 1: the design asks for two writers, one rolled back, and two commits, which cannot all hold. Level 1 uses a third writer D.
- `ic-empty-customer` has one more row (15, cust 2), so that at least two rows are accepted.

## Open

- `tests/d/check.mjs` reports one failure outside these families: source `systems-metro-model` in `content/knowledge/gold.json` differs from its entry in another knowledge file.
