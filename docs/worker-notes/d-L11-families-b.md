# Line 11 families, writer b (S05 to S09)

## Done

| Family | Template | Cases |
|---|---|---|
| `code-flow` | trace | 10 |
| `id-token-walk` | trace | 9 |
| `exposed-spots` | mark | 9 |
| `key-reach` | sort | 9 |
| `attack-stop` | sort | 9 |
| `csrf-lands` | mark | 9 |
| `secret-reach` | mark (design said sort) | 8 |
| `grant-trim` | mark | 8 |

`check.mjs --family` passes for all eight. Level 1, seeds 0 to 99: solve equals the oracle, the view binds, and each case keeps its `levels` line (`exposed-spots` is `same`).

## Design changes

- `secret-reach`: `sort` never draws a diagram, so the arrows were not on the screen. It is now `mark` on the diagram; the answer is the list of parts reached (may be empty). A second fact says the thief can use every secret held in a part they get into.
- `secret-reach` generate: only services, workers and the config store hold secrets; databases, backups and the queue are ends.
- `grant-trim`: strip tiles are too narrow for "reads products" (the words overlapped at 390 px). The calls are one fact, from `board.does`.
- `code-flow`: a sixth fact says sign-in and choice are one visit to the auth server, so a login page adds no hops. The refresh fact says "good" or "now refused".
- `id-token-walk`: the ask also says "then answer the browser"; the Provider fact says "no slack".
- `csrf-lands`: the ask says the link is clicked; a fact says the background POST asks to send the cookie.

## Level 1 `code-flow` at 390 px

The 13-stop walk fits: the walk row scrolls inside its tray and the diagram keeps its size. Seen on the lead B dev page.

## Open

- `attack-stop` with six attacks at 390 px: the facts are long and the tray shows four tiles; the last two need a scroll inside the tray.
- `secret-reach` with seven parts: some arrows cross or run side by side. Readable in the one case looked at; other seeds were not looked at.
- Only one case per family was looked at on a phone size, none on desktop.
