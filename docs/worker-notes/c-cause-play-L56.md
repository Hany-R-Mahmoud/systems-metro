# c-cause-play L56

Played in the real game, `?seed=1&hook=1`, first steps passed with the hook. Sliders set by script; cards pressed by name. Cases: the seed case (named below) and one generated case after Retry. Console and page errors: none read.

## Can a new player tell (390x844, before reading expected.json)
| Step | Given | Asked | Controls |
| --- | --- | --- | --- |
| L05-S02 (index-cause-05) | yes | yes | mostly: cards are half hidden under Run, the fourth card is not in view |
| L06-S04 (shard-cause-03) | mostly: "S2", "S3" in the ask, "Shard 2", "Shard 3" in the drawing | yes | yes: two sliders and Run |
| L06-S05 (ring-cause-03) | mostly: the board does not say who owns a key; D is not drawn on the ring | yes | mostly: nothing shows where the chosen D lands |
| L06-S06 (quorum-cause-02) | mostly: "Waiting allowed 160 ms in all, with the worst copies down" takes two reads | yes | yes: two sliders and Run |

## Faults

### Lead A (shell, ruling sheet)
| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| All four | both | The verdict line ("Reads 437 of 480; write pages 2 of 2", "Query 3 to 20 asks S1", "A holds 4 of 4; 2 of 3 keys moved", "Waiting in all: 144 of 160 ms") is only in `.sm-play-live`, a 1x1 screen-reader region. A sighted player sees "Wrong" or "Right" and general rules, never the numbers this answer caused. | all four | confusing |
| L05-S02 | 390x844 | Before Run the board scrolls (837 px in 726) with no shade or cue: cards cut in half above Run, "mail, +1 a write" out of view. | index-cause-05 | confusing |

### Lead B (templates, board, replay drawing)
| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L05-S02 | 390x844 | With four searches (two rows of chips) the replay drawing is cut at the bottom: no "App / Index / Table" labels and no "reads N" or "+N a write" badges. The total that made the answer wrong is never visible. With three searches it fits. | index-cause-05 | confusing |
| L06-S05 | both | Node D is linked only to App, never placed on the ring. At "D sits at 21" the drawing puts D apart from A and B, and the replay shows no key moving to D's spot. The drawing also changes layout at the ruling (phone: C jumps top right, ring arrows cross). | ring-cause-03 | confusing |
| L06-S05 | 390x844 | The "2 keys" badge sits on the name "Node A" (all nodes). Text reads "1 keys". | ring-cause-03 | small |
| L06-S04 | 390x844 | Caption "Query 24 to 29 asks S2" while Shard 3 still has the heavy border and dot (seen once). | generated | small |
| L06-S06 | 390x844 | Start and ruling: "Coordinator" is cut to "Coordinat". | quorum-cause-02 | small |
| L06-S06 | both | Tick and cross marks on the copies have no key; a crossed-out (down) copy also carries a tick. | quorum-cause-02, generated | confusing |

### Lead D (words, cases, judge)
| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L06-S06 | both | For R 3, W 2 the last frame and the verdict are "Waiting in all: 104 of 160 ms", which passes. The real reason, "Read: 3 replies, 0 of them took the write", is only a frame in the middle. | quorum-cause-02 | confusing |
| L06-S04 | both | Ask and facts say "S1", "S2", "S3"; the drawing says "Shard 1", "Shard 2", "Shard 3". "S1" is not introduced on the step. | shard-cause-03 | confusing |
| L06-S04 | both | Sliders open at S2 1, S3 1 while the board says "S3 starts above S2". | shard-cause-03 | small |
| L06-S04 | both | For 13 and 27 the verdict names only "Query 3 to 20 asks S1 and S2"; S2 and S3 are also over their share ("4 of 3" in the replay). | shard-cause-03 | small |
| L05-S02 | both | "1 rows match". | index-cause-05 | small |

No step was blocked.

## Played
- All four at 390x844: tempting answer, replay, ruling, Retry, right answer, replay, ruling, Next.
  - L05-S02: the first Retry case was run by mistake with no picks (my click names did not match), so the right answer was played on the second Retry.
- All four at 1280x800: right answer, replay, ruling.
- Tempting answers: city + age; 13 and 27; D at 21; R 3 and W 2.

## Not played or not checked
- Run with the opening slider values on L06-S04.
- Touch drag of sliders and cards; 44 px targets were judged by eye, not measured.
- Replays were sampled in screenshots; only L06-S06 (wrong answer) had every caption recorded.
- Nothing rebuilt; `game/content/` untouched.
