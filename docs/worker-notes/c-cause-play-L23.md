# c-cause-play L23

Status: partial. L02-S04 and L02-S08 played. L03-S02 and L03-S03 not played: the step cap was passed.

## Can a new player tell (390x844, written before `expected.json`)
| Station | Given | Asked | Controls |
| --- | --- | --- | --- |
| L02-S04 step 2 (`page-next-cause`) | yes | mostly: "skips" means two things on one screen ("page 2 skips 3 rows", "page 2 skips row 56") | yes: tray press adds a pick, Run |
| L02-S08 step 2 (`bucket-gate-cause`) | yes (the burst numbers have no noun: "4 at 0 s") | yes | yes: two sliders and Run |

## Faults

### Lead D (words, cases, judge)
| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| S08 | 390x844 (1280x800 right answer looks the same) | No replay. After Run the ruling comes at once; nothing shows how many of the bursts or the flood passed. The family's `solve.js` has no `replay` export. | `bucket-gate-cause-02` (4 and 4), `-seed-3256129858` (6 and 6) | confusing |
| S08 | 390x844 | Wrong ruling gives only the general rules ("Picture a token bucket with a ceiling..."). It does not say what this answer caused (bursts refused, or how many of the flood passed). | same | confusing |
| S04 | 390x844 | Wrong ruling gives only the general rule. It does not say where row 56 ended up. | `page-next-cause-04`, two new rows | confusing |
| S04 | 390x844 | Goal says "Skips"; method chip says "page 2 skips 3 rows" (normal offset); ruling says "repeat or be missed". | `page-next-cause-04` | confusing |
| S08 | 390x844 | "flood" and "burst" are not on the station's first step. Ask says "pass" and "get through"; the rule says "throttled"; the first step said "429". "4 at 0 s" names no unit. | `bucket-gate-cause-02` | small |

### Lead B (templates, board, replay drawing)
| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| S04 | 390x844 | The wrong replay ends with rows 54 and 56 both under "Left", so 56 looks skipped, which was the goal. Nothing shows it is only on the next page. Final frame read as screen text, not as a picture. | `page-next-cause-04` | confusing |
| S04 | 390x844 | After the replay the page 2 drawing is replaced by the tray, so the result is not on screen while reading the ruling. | `page-next-cause-04` | confusing |
| S04 | both | "Left" as a box title can be read as a direction or as "remaining". | any | small |

### Lead A (shell, ruling sheet)
| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| S04, S08 | 390x844 | After the ruling the board is scrolled down: the ask is gone (S08) or cut through the middle of a line (S04: "row 56, which stays in the list." half shown). | `page-next-cause-04`, `bucket-gate-cause-02` | small |

## Seen once, not confirmed
- S04 at 1280x800, mid-replay: the page 2 box has no top edge. It may be the incoming-row animation.

## How it was run
- `?seed=1&hook=1`, own server on port 8623 (stopped), agent-browser session `owf-L23` (closed). First steps passed with `__sm.finish()` or `jump(station, 1)`; second steps played with the tray, the + buttons and Run (one slider set with the End key).
- L02-S04 phone: belief answer, replay, ruling, Retry, right answer, replay, ruling, Next. Desktop: right answer, replay, ruling.
- L02-S08 phone: belief answer on two cases, Retry, right answer, ruling, Next. Desktop: right answer, ruling.
- Page errors and console: nothing printed, read once at the end of the session.
- No files built or changed in `game/content/`. Screenshots deleted.

## Not played
- L03-S02 step 2 (`weight-share-cause`) and L03-S03 step 2 (`least-conn-cause`): both sizes, everything.
- `.logs/run.js` presses Run and records each change of screen text; reuse it with `agent-browser eval --stdin`.
