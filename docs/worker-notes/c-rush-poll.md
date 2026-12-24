# rush-poll, station L02-S10

## Rule first sentences, read against the scenarios

| Rule | First sentence | True here? |
|---|---|---|
| K233 | A client that polls hears news at its next poll, so news waits up to one whole interval. | Yes: the model counts the whole interval as the wait. |
| K1321 | Nodes needed equals the load on that kind of node divided by what one node can take, rounded up. | Yes: API servers needed is requests per second over 100, rounded up. |
| K234 | A bigger page needs fewer requests but takes longer to answer. | Yes, with a limit: at 2 changes/s and 30 s, pages of 20, 40 and 60 need 3, 2 and 1 requests. Once one page holds a whole poll, a bigger page only takes longer (case `poll-page-too-big`: 140 and 100 items cost the same requests). Lead to judge the wording. |
| K1319 | A scenario passes only if every target it sets holds. | Yes. |

K233 and K234 were read from the drafts in `docs/briefs/c-sources-six.md`.

## Checks
- `check_families.mjs rush-poll`: 8 cases, 0 problems.
- `check_seeds.py rush-poll 200`, levels 0 and 1: 200 distinct, 0 failures.
- `check_stations.py`: only "unknown rule" for L02-S10 (K233, K234 not merged yet).
- Passing builds: quiet partners 4 servers, 30 s, 60 to 100 items; busy partners 3 servers, 10 s, 120 to 160 items.
- 200 seeds: 96 different answers (level 1: 56). Most repeated value at level 0: 60 items, 47 of 200; level 1: 8 servers, 73 of 200.
