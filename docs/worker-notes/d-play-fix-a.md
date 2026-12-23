# Play fixes, cause steps of lines 2, 3, 5 and 6

## Lead D points (`c-cause-play.md` on `lead/d-content`)

| Station | Point | Result |
| --- | --- | --- |
| L02-S08 | No replay | fixed: a diagram (the card's four nodes) and one frame for each burst and each second of the swamping caller, then the outcome |
| L02-S08 | Wrong ruling says nothing about the answer | fixed: `notes` (already there) and the replay's last frame |
| L02-S08 | "flood", "pass" / "get through", "4 at 0 s" | fixed: "requests", "pass", "429", "swamping caller" (from the card's "swamping") |
| L02-S04 | Ruling does not say where row 56 ended up | fixed: `notes` (already there) name the rows of page 2 |
| L02-S04 | "skips" means two things | fixed: "skips" stays with the offset method; the goal says "misses" |
| L03-S02, L03-S03 | No replay | fixed: a balancer and server diagram; requests go one at a time |
| L03-S02 | Wrong ruling says nothing about the answer | fixed: `notes` (already there) and the last frame |
| L03-S02 | "cycle" | fixed: gone from the board, the replay and K305 |
| L03-S02 | Three wordings of the total | fixed: "total weight" in ask, fact and notes; "total of all weights" in K305, as on the card |
| L03-S03 | Ruling says there are never ties | fixed: K306 now says the game never counts on a tie going one way (still `simplified`). `least-conn` has no ties and `health-route` has distinct counts |
| L03-S03 | Wrong ruling does not say where the request went | fixed: `notes` (already there) and the replay |
| L03-S03 | "Close in all" | fixed: "Closes you have: at most N, over all servers" |
| L06-S06 | Ruling ends on a passing line | fixed: the last frame and the last note give the reason |
| L06-S04 | "S1" and "Shard 1" | fixed: "Shard 1" everywhere |
| L06-S04 | Sliders open at an impossible setting | fixed: they open at 1 and 2. No accepted answer of any case or 200 seeds has Shard 3 start at 1 to 8; Shard 2 = 1 alone can be right |
| L06-S04 | Only one broken limit is named | fixed: the last frame names every shard over its share and the split query |

Also done: "1 keys" (L06-S05, badges and last frame), "1 rows match" (L05-S02, now "matching rows: N"),
marks replaced by copy badges on L06-S06. The new-node frame on L06-S05 is left out until the template changes.

## Not checked

- Nothing was looked at on a screen. L02-S08, L03-S02 and L03-S03 now have a diagram above two to four
  sliders, so the phone layout needs a look.
- Weighted turns: no rule gives an order inside one round. The replay takes turns in list order; above a
  total weight of 12 it shows one frame for each server.

## Checks

`tests/d/check.mjs --family` and `tests/b/check-view.mjs`: 0 failures for the eight cause families changed,
and for `weight-share`, `least-conn` and `health-route` (they use K305 or K306).
`.logs/play-fix-probe.mjs` ran every replay on accepted, tempting, extreme and empty answers of all cases
and 200 seeds at both levels: no throw, frame rules hold, last frame agrees with `judge`.
No `expected.json`, accepted answer or verdict changed. Changed case fields: `ask`, and `means` on L02-S04.
