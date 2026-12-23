# Line 11 families, writer a (S01 to S04)

Done. Each family passes `node tests/d/check.mjs --family <family>` (200 seeds, views included).

| Family | Template | Cases |
|---|---|---|
| `access-verdict` | sort | 8 |
| `role-grants` | mark | 8 |
| `hash-match` | mark | 8 |
| `crack-cost` | dial | 9 |
| `logout-effect` | sort | 8 |
| `revoke-window` | dial | 9 |
| `token-verdict` | mark | 10 |

Level 1, seeds 0 to 99: `solve` equals the oracle on all seven, the view binds and `judge` accepts the answer.

## Design changes, all small

- `logout-effect`: added the fact "Sessions: end only when deleted", and "no slack" to the token check.
- `revoke-window`: "no slack" added to the token check. Level 1 always uses a plain token. `board.start` is 60, which is never an answer.
- `crack-cost`: `board.start` is 0 and 0, which is never an answer.
- `access-verdict` level 1: the admin role is always in play, so "most powerful role" is not ambiguous.
- `hash-match`: the named ask is stored in each case, so the view uses the default `$.ask`.

## Not checked

The boards were not opened in a browser.
