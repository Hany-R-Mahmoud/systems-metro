# Cause steps played: L09-S05, L09-S07, L10-S03

Part `L09b`. Looked and reported; nothing fixed. Phone 390x844: tempting belief's answer, Retry, right answer, Next. Desktop 1280x800: right answer. Verdicts and the numbers in every outcome sentence were right. No page or console error seen. Nothing blocks play.

## Can a new player tell

Written from the phone screen before `expected.json` was opened.

| Station | Given | Asked | Controls |
| --- | --- | --- | --- |
| L09-S05 step 3 (`pool-size-cause`) | yes | yes | yes: two sliders with -/+, Run |
| L09-S07 step 2 (`availability-cause`) | yes (the stages have no names, only numbers) | yes | yes: one slider with -/+ per stage, Run; the third one is cut at Run |
| L10-S03 step 3 (`error-budget-cause`) | yes | yes | yes: up/down per digit, Run; the range (98.00 to 99.99) is not shown |

## The ruling's sentences

| Station | Wrong | Right |
| --- | --- | --- |
| L09-S05 (Pay 12, Search 0) | "Pay pool: big enough for its load. Search pool: too small for its load." "12 slots used, 12 to share." | 6 and 4 (retry case), 6 and 6 (desktop): both "big enough", "10 slots used" / "12 slots used". True. |
| L09-S07 (1, 4, 1) | "Availability 0.9750024..., 0.999 or better asked." "Cost 21, 40 allowed." | "0.9999740..., 0.9999 or better asked." "Cost 18, 22 allowed." Desktop "0.9994750..." "Cost 34, 40 allowed." True. |
| L10-S03 (99.56) | "Outage A, 10100 failed: objective met. Asked: met." "Outage B, 11000 failed: objective met. Asked: missed." | 99.80 (retry case) and 99.57 (desktop): A met, B missed. True. |

All are whole on the screen (on the phone they are the first lines of the ruling's scroll box) and make a wrong answer plain without a hint.

## Lead D: words, cases, `judge`

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L09-S07 | both | A rule in the ruling: "A build passes only if capacity, latency, availability and budget all hold", sourced "Systems Metro, the Build Under Load model". This step has no capacity and no latency. The station card says "A design passes only if it meets the target within budget." | `availability-cause-04` and retry | confusing |
| L09-S07 | both | Board: "stage", "copies", "price". Rules in the ruling: "parts", "count", "unit cost", "build". | any | small |
| L09-S05 | both | "big enough for its load": the ask says "normal load" and the facts give a slow load too. Pay 12 is not big enough for the slow one, so "its load" can be read two ways. | `pool-size-cause-03`, Pay 12 and Search 0 | small |
| L09-S05 | both | "12 slots used": "used" can be read as busy. These are slots given to the pools. | any | small |
| L09-S05 | both | Fact "A pool needs busy slots +0% spare, round up": "+0% spare" reads oddly. | `pool-size-cause-03` | small |
| L09-S05, L09-S07 | both | No replay (no `replay` export). The ruling comes at once; nothing shows calls refused or a stage down. The outcome sentences now carry the result. | all played | small |
| L10-S03 | both | Task and board: "requests", "failures", "%". Ruling rules: "events", "bad ones", "percent", and "lower bound", which the card never uses. "40,000" has a comma; the task's "2500000" has none. | `error-cause-07` | small |
| L10-S03 | both | The budget in requests ("up to 11000 requests may fail") is only in the replay. The wrong ruling says B is "met" but not that the budget is 11000, used exactly. | `error-cause-07`, 99.56 | small |

## Lead B: templates, board, replay drawing

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L10-S03 | both | The up arrow over the first digit (already 9) is enabled; one press turns 98.00 into 99.99, changing all four digits. | `error-cause-07` | small |
| L10-S03 | phone | Each replay line stays about 0.8 s (2.5 s in all, measured on a right answer). The last one, outage B, the deciding line, is replaced by the ruling after 0.8 s. The ruling repeats it. | retry case (640 and 2480) | small |
| L10-S03 | phone | The drawing turns from a row into a column for the replay and back for the ruling, and the badges are gone at the ruling. | `error-cause-07` | small |
| L09-S07 | both | The icon in each stage box and beside each slider looks like a play button (as in L03). | any | small |
| L09-S05 | desktop | No drawing: the controls fill the left half and the right half is empty until the ruling. | `pool-size-cause-03` | small |

## Lead A: shell, ruling sheet

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L09-S07 | phone | Before Run the board scrolls 15 px with no shade or cue: the third slider's -/+ buttons are cut at the Run bar. | `availability-cause-04` | small |
| L09-S05, L09-S07, L10-S03 | phone | After the ruling the board is scrolled down (the ask is gone) and the ruling text is a small scroll box showing about three lines, the next one cut. Same as earlier parts. | all played | small |

## Not played or not checked

- First steps: the hash opened the cause step directly; they were not played.
- L10-S03 wrong answer: the outage B replay frame was not seen as a picture (frames 1 and 2 were).
- L09-S05 and L09-S07 have no replay to watch.
- Real taps, drags, keyboard only, reduced motion, Safari, Firefox. Sliders were set with their -/+ buttons.
