# Line 10: fixes from the played cause steps

Source: table "Lead D, lines 9 and 10" in `c-cause-play.md`, rows for line 10, plus one point on L06-S06.

## L10-S07 `scale-count-cause`

- Earlier badges dropped in replay: fixed. Every frame now names Users, App and Autoscaler.
- Last frame showed the part that passed: fixed. A fourth frame and the last judge note give the reason it failed, or that both goals are met.
- No unit on "serve up to 900": fixed. "requests/s" in notes, frame notes and on the slider. Badges use the short form "/s" ("800/s", "target 90/s"), because longer badges already sit on node names on a phone.
- "they serve up to 600": fixed. The captions name the machines.
- "Autoscaler may want": fixed. The fact is now "Once the jump is in: autoscaler must ask for N machines at most".
- Slider "req/s": fixed.
- Rules say "nodes" and "current copies": fixed. K1022 and K1024 already hold what the step needs (the running count is a fact on the board), so the family no longer cites K10. K10 is unchanged. K1022 and K1023 now say "machines"; K1024 already did. `scale-count` names K1022 and K1023 and already says "machines".

## L10-S03 `error-budget-cause`

- Words and number format: fixed. K1009, K1010, the ask and the captions say "requests", "failed requests" and "%". "lower bound" is dropped, and "40,000" is now "40000". K1008 and the card still say "events": not in this point.
- Budget in requests on a wrong answer: fixed. The last note gives the budget and says when an outage uses exactly the budget.

## L10-S05 `alert-timer-cause`

- "after the first": fixed, "after the first bad check".
- Deadline wording: fixed. Ask, fact and note all say "page by".

## L06-S06 `quorum-pick-cause`

- "A read can miss a write" had no reason: fixed. The note and the last frame give R + W against the number of copies.

## Not changed

- Keys, accepted answers, `correct`, gold rules, station files.
- `expected.json` of `scale-count-cause`: only the `rules` lists, to drop K10.
- Generated content under `systems-metro/` was not rebuilt.

## Checks

- `tests/d/check.mjs --line L10`: 18 families, 0 failures.
- `tests/d/check.mjs --family quorum-pick-cause`: 0 failures.
- `tests/b/check-view.mjs` on the four changed families: no problems reported.
- `.logs/fix-e-replay.mjs` (written cases and 200 seeds, levels 0 and 1): 0 problems.
- Not looked at on a screen.
