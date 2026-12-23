# Cause steps of L09-S02, L09-S03, L09-S04: played as a new player

Played 2026-12-23 in the real game, `?seed=1&hook=1`. Each cause step was opened with `__sm.jump`. Phone 390x844: the tempting belief's answer, ruling, Retry, a right answer, ruling, Next. Desktop 1280x800: a right answer. Looked and reported; nothing fixed.

**Result:** nothing blocks play, every verdict seen was right, no console or page error. The outcome sentences show on all three, whole and on screen without scrolling, at both sizes, and each was true for its answer. 3 confusing faults, all Lead D.

## Can a new player tell (written from the phone screen, before the answer key)

| Station | Given | Asked | Controls |
| --- | --- | --- | --- |
| L09-S02 (`timeout-cut-cause`) | yes: ten call times, calls that may be cut, threads, one call every 20 ms | yes | yes: one slider, Run |
| L09-S03 (`backoff-times-cause`) | mostly: the board never says the wait doubles (the card does) | yes | yes: two sliders, Run |
| L09-S04 (`breaker-state-cause`) | yes: reset window and both failure lists ("blip" is not introduced) | yes | yes: one slider, Run |

## The belief's answer: replay and ruling

| Station | Answer | Replay shows why | Outcome sentences |
| --- | --- | --- | --- |
| L09-S02 | 2400 ms | yes: "Hung: 120 calls wait at once, 30 threads" | "0 healthy calls cut off, 3 allowed." "Server hung: 120 calls wait at once, 30 threads to spare." |
| L09-S03 | 6 tries, 1 s | yes: "Try 6 at 19 s: the service is down" | "Up to 6 tries allowed by your setting, 6 allowed by the goal." "No good try: the last one is at 19 s, one was needed by 24 s." |
| L09-S04 | limit 6 | mostly: count goes "5 of 6" then "1 of 6", reset not named | "Blip: the breaker stays closed, as asked." "Outage: it never opens, asked to open by failure 5." |

## Lead D: words, cases, `judge`

3 confusing, 9 small.

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L09-S03 | both | Wrong ruling: "No good try: the last one is at 19 s, one was needed by 24 s." It does not say the service was back only from 20 s, which is the reason. 19 s is before 24 s, so it reads as in time. On the phone the "Service back" chip is scrolled away at the ruling. | `backoff-times-cause-03`, 6 and 1 | confusing |
| L09-S03 | both | Replay puts the clock time on the "Backoff" box: "7 s" under "Backoff" at try 4. It reads as a 7 s wait; the wait was 4 s. | `backoff-times-cause-03` | confusing |
| L09-S04 | both | Wrong ruling: "Outage: it never opens, asked to open by failure 5." No reason: the count reset at 120 s, and its highest was 5 of 6. The reset is only in the general rule below (on the phone, out of view until scrolled), and no replay caption names it. | `breaker-state-cause-07`, limit 6 | confusing |
| L09-S02 | both | The last replay frame drops the "cut N" badge and shows only "N waiting" and "hung", so for a short timeout the fault is gone from the drawing. | `timeout-cut-cause-05`, 350 ms (phone) | small |
| L09-S02 | both | Replay: "Hung: 18 calls wait at once, 30 threads". Ruling: "30 threads to spare". The replay line does not say 30 is the most allowed. | `timeout-cut-cause-05` | small |
| L09-S02 | both | Board: "Reply at the limit still counts". Ruling: "a reply arriving exactly at the limit is accepted". | any | small |
| L09-S03 | both | The box is "Server"; facts and captions say "the service". | any | small |
| L09-S03 | both | Ask and replay: "get through", "gets through". Facts and ruling: "a good try", "No good try". | any | small |
| L09-S03 | both | No line on the board says each wait doubles; the player needs it to set "First wait". | any | small |
| L09-S04 | both | "Outage: it opens on failure 5, asked by failure 5." "asked by failure 5" can be read two ways. | `breaker-state-cause-07`, limit 5 (also retry case, limit 4) | small |
| L09-S04 | both | Ruling says "trips", "interval", "tallies"; board says "Opens", "resets", "count". "trips" and "interval" are not explained on the station. | any | small |
| L09-S04 | both | "blip" is not in the card or the first step. | any | small |

## Lead B: templates, board, replay drawing

1 small.

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L09-S03 | phone | The drawing is a row at the start, turns into a column during the replay, and is a row again at the ruling. | `backoff-times-cause-03` | small |

## Lead A: shell, ruling sheet

2 small. The short ruling scroll box on the phone (124 px) is the one already listed in `c-cause-play.md`; the outcome sentences fit in it.

| Station | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L09-S02, L09-S03, L09-S04 | phone | At the ruling the board is scrolled down: the ask and most or all of the facts are gone. | all played | small |
| L09-S04 | both | 14 or 15 replay frames run in about 4.5 s, 0.2 to 0.4 s each; captions like "Blip 9 s: count 2 of 6" are too fast to read without "Step". | `breaker-state-cause-07` | small |

## Not played or not checked

- Wrong answers other than the belief's: tries above the goal, a limit that opens in the blip ("the breaker opens at N s; it had to stay closed" not seen on screen).
- Retry cases: right answer only. Level 1 cases. First steps (skipped by the hook).
- Desktop replays were read as screen text, not looked at. L09-S04 blip frames were not looked at as a picture.
- Real taps and drags, reduced motion, keyboard only, Safari, Firefox. Target sizes: no button or slider under 44 px was found by script.
