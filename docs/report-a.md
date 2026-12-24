# Lead A, for `REPORT.md` (2026-12-24, build `frozen-2`)

Digest `sha256:c13833ff9bfb5a3d7d1aea00afae4a215235a5bff593088e73d16ece55c2443b`. Progress: `docs/progress-a.md`.

Older than `REPORT.md`, which holds the state after the build-completion round. The feedback gate is deferred by the owner to a later testing cycle, not answered.

## Built
A0 to A3: the metro map, line views, station cards, rulings, retry, progress, transfer code, offline use, Credits. 13 lines, 120 stations.

## Checks
| Check | Build | Result |
|---|---|---|
| Unit tests `tests/a` | fix round tree | 63 of 63 |
| Lead B's check files | fix round tree | 15 of 16; `labels` fails on one card (known 1) |
| Journeys | fix round tree | 11 of 11 |
| The one look | `frozen-2` | nothing stops play (`docs/worker-notes/a-last-look.md`) |
| Dispatcher's final pass | `frozen-2` | 8 pass (`launch`, `restart`, `feel` p95 17.3 ms over 756 trials, `onboarding`, `readability`, `copy`, `assets`, `dominance`), 5 off, 13 fail as accepted limits, no new failure; `firstlook`, `blind`, `spec` hold results for `frozen-1` only |
| Journeys, dispatcher | `frozen-2` | 11 of 11 |
| Every line ends with Build Under Load (R3), dispatcher | `frozen-2` | 13 of 13 lines |
| Finger drag on a phone | `frozen-2` | the owner: "اشتغلت" (it worked); phone model not given |
| Newcomer playtest `blind` | `frozen-1` | pass |
| First look `firstlook` | `frozen-1` | fail: 2 of 5 answers, compared word by word |
| Contract review `review` | `frozen-1` | fail: R3 only; 16 built, 7 not judged |
| Art review `art-review` | `frozen-1` | fail: 1.9 of 5 |

The four reviewers were agents, not people. They were not run again, on the owner's instruction. After `frozen-1` changed: six faults in the shell and boards, the rulings of eight builds, the order and wording of points on 68 cards, six new stations (R3).
Accepted limits of the tool: `docs/verify-limits.md` (13). Five of them, `i18n`, `world`, `art`, `ux`, `spec`, are still open to the owner.

## Known, none stops play
1. `L01-S09`, card on a phone: the label "address?" lies over a box, another label or a line.
2. `L01-S08` at 390x844: the third bin's lower edge is 6 to 10 px under the card tray, with no sign; a short scroll shows it.
3. "More" on the card: at 390x844, 13 cards show two points before it (list in `docs/progress-a.md`; the six new cards were not measured). At 360x640, before lead D's 59 cards, 75 of 114 did.
4. On a phone the ruling covers the Cost row on five new stations, and on `L10-S09` the row that failed; the board above scrolls to them.
5. `L10-S02`: with only p50 wrong, the first rule shown is about the average. `L13-S07`: the second sentence names what failed, not the first.
6. A setting is read out as a number of copies ("Password hash, 600 copies"), on older stations too.
7. 15 of 35 task families with several dials, and `L10-S07` right: on a small or turned phone some numbers need a swipe after Run.
8. The title never says the systems are software.
9. Pictures, the owner's own: drawing faults in `line-13`, `line-end`, `rush-hour`, `line-banner-09`, `-11`, `-13`; small drawings in `station-L13-S01`, `station-L07-S02`, `station-L07-S03`, `station-L09-S01`, `play-journey`, `empty`; `play-workshop` and `play-journey` have blue or green rails on lines of other colours.

## Deferred blocker
D-1, batch 3: no pictures for the six new stations. Evidence: no such file in `assets/owner/`. Meanwhile the card shows the shared `rush-hour` picture and the row in the line has none. Unlock: six pictures from the owner, `station-<id>`.

## Nobody checked
A real phone beyond the owner's one drag; Safari and Firefox; a screen reader; motion on video; the install prompt; a human newcomer.

## Prompt findings
The four in `docs/progress-a.md`, and: D3 and U4 end every line with Build Under Load, while C3 and `data/curriculum.json` do so on 7 of 13 lines. The owner settled it (amendment 12).
