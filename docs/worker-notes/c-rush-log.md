# c-rush-log (station L08-S10)

## First sentence of each shown rule, read against both scenarios

K831 and K832 are the drafts in `docs/briefs/c-sources-six.md`; read them again once the wording is final.

| Rule | First sentence | True here? |
|---|---|---|
| K831 | The leader sends every batch to each follower, so its messages per second are writes divided by batch size, times the followers. | Yes. The model sends each full batch once to each of the other nodes; with 1 node that is 0. |
| K817 | A cluster of n nodes needs n divided by 2, rounded down, plus 1 of them to agree. | Yes, for every n from 1 to 9. |
| K832 | The first write in a batch waits for the batch to fill. | Yes. The smallest batch is 10, writes arrive steadily, and the wait is (batch - 1) / writes per second. |
| K1319 | A scenario passes only if every target it sets holds. | Yes. All four checks must hold. |

## Choices

- Batch runs from 10 to 120 in steps of 10 (11 presses), so a batch of 1 is not offered.
- Two scenarios: A (2,000 writes/s, survive 2, commit 30 ms) passes with 5 nodes and batch 20 to 40. B (20,000 writes/s, survive 1, commit 15 ms) passes with 3 nodes and batch 80 to 120.
- `log-four-nodes` with `log-three-nodes` shows the even cluster surviving no more than the odd one below; `log-six-nodes` is the budget-only case.
- Budgets have 50 spare, so the first case still has slack at level 1.
- `check_stations.py`: the only line for L08-S10 is the unknown rule (K831 and K832 are not merged yet).
