# L12 fix round (2026-12-23)

Sources: `facts-L12.md`, `originality-L12.md`, `boards-L12.md`, `docs/briefs/c-fix-L12.md`.

## Done

- Originality: 27 of 27 applied (17 rules, 9 card points, lockers instead of seats in `read-lag` and `replay-state`).
- Facts: K1227 cut back, K1231 and source `aws-lambda-intro` added (on S08), K1215 and S04 point 5 say "listed instances", S01, S02, S05, S07 first points, `read-lag` fact label, `replay-state` notes.
- S05 point 1 is worded to satisfy both reviews: neither suggested sentence did alone.
- Boards: function bill in dollars on digit wheels, `warm-or-cold` fact label, `name-to-instance` node places, `event-fanout` tag "cancel" and no "Points", "7 free" tiles, `boundary-breaks` ask.
- Item order: no written or generated list is grouped or alternating by answer (all five `sort` families, seeds 0 to 199, both levels).
- `data-owner` generates one reader per table. `store-links` has no two services that need each other.

## Changes a reviewer should know

- `must-wait`: "Tax: record" replaces "Bank: transfer". `mw-07` already had a Tax call, so there the bank call is now "Ship: date". The generator takes one call per service and per result.
- `warm-or-cold`: items are listed in time order, so four written cases got new arrival times (`plain`, `trap-all-cold`, `steady`, `three-copies`), with keys and samples.
- `store-links`: `boundary-one-server` and `sl-07` lost one need each.
- `data-owner` and `boundary-breaks`: written cases were reordered; the answers did not change.

## Rejected

- The extra `must-wait` board fact (lead's decision 3) and the longer `boundary-breaks` label (decision 8).

## For lead B

- Trace template: part stops keep their tick after a wrong Run (`event-fanout`).
- Sort tray: no scroll cue and no swipe scrolling when the tray is cut (`data-owner`).
- Board: the two remove buttons of a two-way link sit on each other (`store-links`).
- Order template: in "Right order" the position and the value need more space between them.

## Checks

- `node tests/d/check.mjs --line L12`: 14 families, 115 cases, 4200 seeds (level 1: seeds 0 to 99), 0 failures.
- Phone screenshots (390x788) of `name-to-instance`, `function-bill`, `replay-state`, `data-owner`, `event-fanout`, `read-lag`: no page errors. Not played through, desktop not looked at.
