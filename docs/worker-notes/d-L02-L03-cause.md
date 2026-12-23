# d-L02-L03-cause

## Done

| Family | Step in | Template | Cases | Belief | Extremes |
|---|---|---|---|---|---|
| `page-next-cause` (K212) | L02-S04 | mark | 8 | A new row on top makes page 2 skip, a delete makes it repeat | no change, every change used |
| `bucket-gate-cause` (K225, K226) | L02-S08 | dial | 6 | Refill a second must be as big as the burst | size 1 refill 1, size 10 refill 8 |
| `weight-share-cause` (K305) | L03-S02 | dial | 7 | A weight is the bottom number of the share | all 0, all at the limit |
| `least-conn-cause` (K306) | L03-S03 | dial | 7 | The next request goes to the server that closed last | close nothing, close everything |

Highest share of right answers over 200 seeds, levels 0 and 1: page-next 1/3, the others under 0.07.

## Choices

- `page-next-cause` uses offset paging only: with a cursor no change above the mark can repeat or skip a row.
- "Skip" is defined on the board: the row stays listed, above where page 2 starts.
- `bucket-gate-cause`: two bursts, so a small refill is not enough; the flood is a run of its own.
- `least-conn-cause`: one or two requests to one server. Two different servers in a row is impossible without ties. Only closes on the asked server help; the others spend the limit.
- Only `page-next-cause` has a replay (a shelf of page 2).

## Checks

- `check.mjs --line L02`, `--line L03` and `check-view.mjs` per family: only the known `systems-metro-model` source failure.
- Not looked at in a browser.
