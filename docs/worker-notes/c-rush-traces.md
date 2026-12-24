# rush-traces (L10-S09)

## Checks

- `check_families.mjs rush-traces`: 8 cases, 0 problems.
- `check_seeds.py rush-traces 200`: 200 distinct, 0 failures. With `--level 1`: the same.
- `check_stations.py`: the only line for L10-S09 is the unknown rule K1030 (draft, not merged yet). The other lines are other stations not present here.
- Not run: any browser view of the card or the play screen.

## Rulings: first sentence of each rule

| Rule | First sentence | True here? |
|---|---|---|
| K1030 (draft) | Sampling that decides without looking at the outcome keeps about the same share of every kind of trace, rare slow ones included. | Yes. Keep or drop is decided as the request starts (card point 1), and the model keeps the same share of rare traces. |
| K1321 | Nodes needed equals the load on that kind of node divided by what one node can take, rounded up. | Yes. Collectors: kept traces a second over one collector's rate, split evenly. |
| K1026 | Storage needed is items added per day times the size of each, times the days kept, times the number of copies. | Yes. The items are the traces kept that day, with one copy. |
| K1319 | A scenario passes only if every target it sets holds. | Yes. |

The lead should recheck K1030 if its wording changes.

## Numbers

- First case `traces-share-low` (10%, 3 collectors, 3 store nodes) fails `rare` only: 20 kept, goal 30.
- Passing build, busy scenario (A): 15%, 3 collectors, 4 store nodes, cost 250 of 260.
- Passing build, quiet scenario (B): 35%, 3 collectors, 4 store nodes, cost 330 of 340.
- 200 seeds, level 0: 117 different answers; the most repeated control is collectors = 2 (73 of 200).
- 200 seeds, level 1: 126 different answers; the most repeated control is storeNodes = 2 (63 of 200).
