# Part L10: cause steps played as a new player

Played 2026-12-23 in the real game, `?seed=1&hook=1`, phone 390x844 and desktop 1280x800. Cause steps: L10-S05 step 3 (`alert-timer-cause`) and L10-S07 step 3 (`scale-count-cause`). Look and report only.

**Result:** nothing blocks play, both wrong verdicts and both right verdicts were correct, no console errors. The sample of four earlier steps was **not played** (step cap).

## Can a new player tell (from the phone screen, before the answer key)

| Station | Given | Asked | Controls |
| --- | --- | --- | --- |
| L10-S05 | yes (outage, deadline, what fires, 12 readings) | yes; "after the first" takes two reads | yes: two sliders and Run |
| L10-S07 | yes | mostly: "Autoscaler may want at most 26 machines" does not say when, and "may want" reads two ways | yes: one slider and Run |

## Outcome sentences in the ruling

All are whole on the phone without scrolling, and true for the answer played.

| Station | Answer | Sentences | Plain why |
| --- | --- | --- | --- |
| L10-S05 wrong (10, 0) | `alert-cause-05` | "Paged outside the outage, first at 9:04." "The outage itself never paged." | yes |
| L10-S05 right, phone (3, 1) | `alert-timer-cause-seed-1094826041` | "No page outside the outage." "Outage first paged at 9:09, asked by 9:11." | yes |
| L10-S05 right, desktop (3, 3) | `alert-cause-05` | "No page outside the outage." "Outage first paged at 9:07, asked by 9:10." | yes |
| L10-S07 wrong (90) | `scale-cause-03` | "9 machines running serve up to 900; the jump brings 1200." "The autoscaler then wants 14 machines; at most 26 allowed." | yes, but no unit |
| L10-S07 right, phone (30) | `scale-count-cause-seed-2989028439` | "12 machines running serve up to 600; the jump brings 560." "The autoscaler then wants 19 machines; at most 28 allowed." | yes |
| L10-S07 right, desktop (70) | `scale-cause-03` | "12 machines running serve up to 1200; the jump brings 1200." "The autoscaler then wants 18 machines; at most 26 allowed." | yes |

## Lead D: words, cases, `judge`, replay frames

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L10-S07 | both | Each replay frame drops the earlier badges, and the last frame is "Autoscaler wants 14, at most 26 allowed", which is the part that passed. The reason it was wrong ("Jump to 1200: they serve up to 900") is only the middle frame. | `scale-cause-03`, target 90 | confusing |
| L10-S07 | both | No unit: "serve up to 900; the jump brings 1200", "they serve up to 900". The board says "requests/s". | all | confusing |
| L10-S07 | both | Rules in the ruling say "Nodes", "one node's capacity", "database nodes" and "current copies"; the step says "machines" and has no database. | all | confusing |
| L10-S07 | both | Slider unit is "req/s", the facts say "requests/s". | all | small |
| L10-S07 | both | "Autoscaler may want / at most 26 machines" (see the table above). | `scale-cause-03` | small |
| L10-S07 | both | "they serve up to 600": the caption names nothing for "they". | retry case | small |
| L10-S05 | both | "Alert fires when bad for the whole wait after the first": "the first" has no noun. | all | small |
| L10-S05 | both | Ask and fact say "Page by"; the ruling says "asked by 9:11". | all | small |

## Lead B: templates, board, replay drawing

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L10-S07 | phone | In the replay the badges sit on the node names: "800/s" on "Users", "9 running" on "App", "target 90" and "wants 19" on "Autoscaler". | `scale-cause-03`, retry case | small |
| L10-S05 | phone | The replay redraws the four nodes in other places (On call moves to top right, App to bottom left), then back at the ruling. The arrowhead into "On call" is under the "pages 0" badge. | `alert-cause-05` | small |
| L10-S05 | phone | The replay runs about 0.3 s a check, so each false page (9:04, 9:05) flashes by unless Step is used. | `alert-cause-05` | small |

## Lead A: shell, ruling sheet

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L10-S05 | phone | Before Run the board is 8 px too tall: the Wait "-" and "+" are cut at the bottom above Run. | `alert-cause-05` | small |
| L10-S05 | phone | After the ruling the board is scrolled down: the ask and the readings are gone while the ruling says "first at 9:04". Same kind as earlier parts. | `alert-cause-05` | small |

## Not played

- **The sample:** L02-S08, L03-S03, L06-S06 and L07-S05 (phone, tempting belief only). A fresh worker should play these.
- L10-S07: "Next" after the right answer (on L10-S05 it went to the line page).
- L10-S05 on desktop: replay frames not looked at, ruling only.
- First and second steps were skipped with `__sm.jump(station, 2)`. Sliders were set by script, not dragged; Run, Retry and Next were button clicks.
- Real taps, keyboard only, reduced motion, Safari, Firefox.
