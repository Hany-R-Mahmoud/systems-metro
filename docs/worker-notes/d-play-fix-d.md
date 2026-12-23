# Play findings, lead D: line 9

Source: `c-cause-play.md`, table "Lead D, lines 9 and 10". Line 10 is done in another worktree.

| Station | Point | Status |
| --- | --- | --- |
| L09-S02 | Last replay frame drops "cut N" | fixed: "cut N" on the caller, "N waiting" on the server, a tick or cross on each |
| L09-S02 | Replay does not say the threads are the most allowed | fixed: "at most N may wait" |
| L09-S02 | "Counts" on the board, "is accepted" in the rule | fixed: K904 says "still counts" |
| L09-S03 | Wrong ruling leaves out when the service is back | fixed: note and last frame say too early, too late, or over the try limit |
| L09-S03 | Clock time under "Backoff" | fixed: the wait there, the clock time on the caller |
| L09-S03 | "Server" and "the service" | fixed: "Service" on the board and the card drawing |
| L09-S03 | "Good try" and "get through" | fixed: "gets through" |
| L09-S03 | Board never says the wait doubles | fixed: new fact "Backoff" |
| L09-S04 | "It never opens" with no reason | fixed: notes and last frame give the reset and the highest count |
| L09-S04 | "Asked by failure 5" reads two ways | fixed: "the goal is failure 5 at latest" |
| L09-S04 | Rules say trips, tallies, interval | fixed: K911, K912 and card point 2 use opens, count, resets |
| L09-S04 | "Blip" not explained | fixed: new fact "Blip" on the cause step |
| L09-S05 | "Big enough for its load" | already fixed: "normal load" |
| L09-S05 | "Slots used" | already fixed, and the note now says "slots given" |
| L09-S05 | "+0% spare" | already fixed |
| L09-S05, S07 | No replay | already fixed |
| L09-S07 | Cites gold K12, which names capacity and latency | fixed: new rule K928 (cost and budget), in the family, its cases, its oracle and the card |
| L09-S07 | Rules say parts, count, unit cost, build | fixed for K928 and K923; not fixed for K7 ("Parts") and K8, because gold rules do not change |

Also changed: the last frame of the breaker and backoff replays now carries the verdict.

The call family `breaker-state` was checked for the old words and not edited: "tripped" and "reset interval" appear only in a case note and in the `replay` description of `family.json`.

No answer key, accepted answer or `correct` changed. No ask changed.

## Checks

- `node tests/d/check.mjs --line L09`: 17 families, 0 failures.
- `node tests/b/check-view.mjs` on the five cause families and the S03 and S04 stations: no problems.
- `node .logs/l09-play-sweep.mjs`: written cases and 200 seeds at both levels, no throw, last frame agrees with `judge`.
- Not checked: the screens themselves.
