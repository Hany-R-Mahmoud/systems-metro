# Card points that come too late for step 1

A newcomer's round showed that the rule for the first puzzle of `L01-S01` sat on the fifth card point, behind "More".

## How it was counted

All 114 stations. For each one: the rules listed on every written case that can open step 1, and the first card point that states each rule. A station is listed when at least one of these rules is first stated after the third point. A word-overlap script picked candidates; the final call is by reading, because the script was wrong in both directions. A rule whose first half is in the first three points is not counted (`L08-S02`: the number a receive gets is on point 4). Another reader could move a few borderline stations.

## Result

71 of 114 before the fix: 8 on line 1 and 63 on lines 2 to 13. Line 1 is fixed. The 63 below are known and not changed.

| Line | Number | Stations |
|---|---|---|
| L02 | 4 | S01, S02, S03, S05 |
| L03 | 6 | S01, S03, S05, S07, S08, S09 |
| L04 | 6 | S01, S02, S03, S06, S08, S09 |
| L05 | 6 | S03, S04, S06, S07, S08, S09 |
| L06 | 4 | S01, S02, S06, S08 |
| L07 | 6 | S01, S02, S03, S04, S08, S09 |
| L08 | 4 | S04, S05, S08, S09 |
| L09 | 5 | S01, S04, S05, S08, S09 |
| L10 | 4 | S01, S02, S07, S08 |
| L11 | 5 | S03, S04, S05, S06, S08 |
| L12 | 5 | S03, S04, S05, S07, S08 |
| L13 | 8 | S01, S02, S03, S04, S05, S06, S07, S08 |

In `L03-S09`, `L07-S09`, `L09-S09` and `L13-S02` the late rule is only the pass line or the cost (K1319).

## Line 1

Eight stations had a late rule: S01, S02, S03, S04, S05, S07, S08, S09. `L01-S06` had a different fault: the HTTP/3 rule (K120) was on no point, because an earlier edit (`db6b423`) replaced it with a second copy of the HTTP/2 point. All nine now state every step 1 rule within the first three points.

Points shown before "More", measured in the running game on all nine cards:

| Size | Three or more | Two |
|---|---|---|
| 390×844 | all nine | none |
| 360×640 | S01, S02, S03 | S04 to S09 (S04 to S09 also showed two before this change) |
