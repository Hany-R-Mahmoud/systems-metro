# L05 families, set b

| Family | Cases | Template |
|---|---|---|
| `column-home` | 9 | `sort` |
| `join-rows` | 9 | `dial` |
| `engine-read` | 10 | `mark` |
| `engine-write` | 9 | `dial` |
| `store-match` | 8 | `sort` |
| `wal-commit` | 10 | `order` |

Hand answers were compared with the oracles before the keys were saved. Level 1, seeds 0 to 99: `solve` equals the oracle and each "Level 1" condition holds (`.logs/build-L05b.mjs`, gitignored).

## Design changes

- `column-home`: the ask now says each new table already has its own id. Without it `teacher id`, `customer id` and `aircraft id` also fit the table they are the key of.
- `engine-read` level 1 (LSM): stricter than the design. The file that says maybe without holding the key is one the lookup really reads.
- `engine-write` level 1: the memory table holds 4 to 10, and there are at least two full tables.
- `engine-read`, `column-home`: cases carry a `board` object (facts, items or bins); `solve.js` exports `boardOf`, used by `generate`.

## Open

- `check.mjs` prints one failure outside these files for every family: source `systems-metro-model` differs between `content/knowledge/gold.json` and `L13.json`. Exit code is 1 for that reason only.
