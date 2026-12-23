blocks play: no, nowhere.

# a-looks: seven changed stations on a phone

Played 2026-12-24 in the real game at 390x844 and 360x640, `?seed=1`, empty save. All 18 steps of L06-S06, L09-S03, L09-S04, L09-S07, L10-S03, L10-S05, L10-S07: wrong answer, Retry, right answer, at both sizes. Every verdict matched the one worked out by hand beforehand. Nothing was fixed. L03-S03, L02-S04, L07-S05, L08-S06 not opened.

How the answers went in: the controls' own events from a script (click on tiles, chips, Run, Retry, Next; `input` on sliders; digit keys on the wheels), not the hook and not finger taps. Real touch swipes and real key presses were used only for reach (below).

## Lead D (wording, truth)

No false sentence found.

| Station and step | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L09-S03 1, 2; L09-S04 1; L09-S07 1; L06-S06 1; L10-S03 1, 2; L10-S05 1, 2; L10-S07 1, 2 (the non-cause steps) | both | A wrong ruling has rules only, no sentence about this answer. Right and wrong rulings read the same. | all first and retry cases | small |
| L10-S03 3 | both | Wrong: "Outage B uses exactly the budget, 11000 requests: objective met." True, but it does not say it had to be missed; only the missing "as asked" shows it. | `error-cause-07`, 99.56 | small |
| L09-S07 2 | both | The K928 rule is sourced "Systems Metro, the Build Under Load model", plain text, nothing to open. The name points at a model this step never mentions. | `availability-cause-04` and retry | small |
| L10-S05 3 | both | With "The alert never fired", the first rule under it is about symptoms and causes, not about why the wait ran out. | `alert-cause-05`, 5 % and 3 min | small |

## Lead B (templates)

| Station and step | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L09-S04 1 | 360x640 | The board is 410 px too tall. The state chips and the box being filled are never on screen together, so a tap on "Closed" lands out of sight. The shade shows. | `breaker-state-tempting` | confusing |
| L09-S04 2 | 360x640 | Keyboard: focus starts on the Fail limit slider, 103 px below the visible board. ArrowRight changes it (1 to 2) and the board does not scroll, so the change is unseen. Tab goes to Run and only then scrolls. | `breaker-state-cause-07` | confusing |
| L09-S03 2 | 360x640 | After the board is at its bottom, a swipe up that starts on a card drags it into "Send again" instead of doing nothing. Undo/return is there. | `retry-call-08` | small |
| L09-S03 3, L09-S04 2, L09-S07, L06-S06 2, L10-S03 3, L10-S05 3, L10-S07 3 | 360x640 | Some or all sliders or wheels are below the fold at the start. The shade shows, swipe reaches them, Run stays put. | all | small |
| L10-S07 2 | both | At the start 3 of 5 signals (390) and all 5 (360) are below the fold, shade shown. The board grows as signals are tapped. | `sig-02-tempting` | small |
| L06-S06 2 | 390x844 | "Coordinator" is still cut to "Coordinat". | `quorum-cause-02` | small |

## Lead A (shell)

| Station and step | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| Every ruling on all seven stations | 360x640 | The ruling text box is 46 px high: about two lines, the second under the shade, of 160 to 735 px of text. Often only "Simplified model" and half a sentence show; on L09-S03 the answer's sentences cannot be read without scrolling a tiny box. Swipe inside it works, PageDown moves 40 px a press. | all played | confusing (worst finding) |
| Every ruling | 390x844 | 124 px box: the outcome sentences fit, the rules need scrolling. Line and shade show. | all played | small |

## What was right

- Facts, controls and Run on L09-S03 and L09-S04 at 390x844: all reachable, nothing cut; only S04 step 1 scrolls (125 px), with the shade.
- At 360x640 on L09-S03 and L09-S04: the shade shows whenever something is below and goes at the end; touch swipe reaches the bottom; Run is always uncovered; Tab reaches Run.
- Rulings: line and shade at both sizes while there is more; Retry and Next always on screen.
- Sources: every link is https and opens in a new tab by its attributes. One was opened (AWS retry page, by Enter at 360) and loaded.
- Earlier points that are now fixed: L09-S03 says why ("back only from 20 s"); L09-S04 says the count restarted; L06-S06 says R + W is 5; L09-S07 no longer cites the capacity and latency rule; L10-S07 sentences have units and say "machines".

## Claims worked out by hand

| Case | Answer | Sentence | My result |
| --- | --- | --- | --- |
| `backoff-times-cause-03` | 4 tries, first wait 3 | "Last try at 15 s is too early: the service is back only from 20 s." | waits 3, 6, 6 (cap 6): tries at 0, 3, 9, 15. True |
| `backoff-times-cause-seed-1557679169` | 4 tries, 5 s | "Up to 4 tries allowed by your setting, 5 allowed by the goal. It gets through at 27 s, needed by 33 s." | 0, 5, 15, 27 (waits 5, 10, 12); back from 25. True |
| `breaker-state-cause-07` | limit 6 | "Blip stays closed. Outage: never opens. The count restarted at 120 s; its highest was 5 of 6." | blip 2 and 3 per window; outage 5 before 120 s, 4 after. True |
| `breaker-state-cause-seed-2114661855` | limit 4 | "it opens on failure 4; the goal is failure 5 at latest" | 106, 108, 111, 114 in one window; blip 3 and 3. True |
| `availability-cause-04` | copies 2, 3, 2 | "System availability 0.9985754..., target 0.999 or better. Cost 32, budget 40 at most." | 0.9996 x 0.999 x 0.999975 = 0.998575; 10+6+16 = 32. True |
| `availability-cause-seed-651533574` | copies 2, 3 | "0.9999740..., target 0.9999 or better. Cost 18, budget 22 at most." | 0.999975 x 0.999999 = 0.999974; 6+12 = 18. True |
| `quorum-cause-02` | R 3, W 2 | "Waiting: 104 ms in all, 160 ms allowed. A read can miss a write: R + W is 5, not more than the 5 copies." | one fast copy down: 2 x 12 + 10 x 8 = 104. True |
| `quorum-pick-cause-seed-226090020` | R 4, W 2 | "Waiting: 303 ms in all, 306 ms allowed. All goals met" | 3 x 57 + 3 x 44 = 303; 6 > 5; one copy down leaves 4. True |
| `error-cause-07` | 99.56 % | "Outage A, 10100: met, as asked. Outage B uses exactly the budget, 11000 requests: objective met." | 0.44 % of 2,500,000 = 11000. True |
| `error-budget-cause-seed-1547480555` | 99.92 % | "A 640: met, as asked. B 2480: missed, as asked." | budget 640. True |
| `alert-cause-05` | limit 5 %, wait 3 | "The alert never fired: no page at all." | bad 9:08 to 9:10 only; 9:11 is 5 %, not above. True |
| `alert-timer-cause-seed-1094826041` | limit 3 %, wait 2 | "No page outside the outage. Outage first paged at 9:10; the ask was page by 9:11." | single spike 9:05; bad from 9:08, fires 9:10 to 9:12. True |
| `scale-cause-03` | target 90 | "asks for 14 machines; 26 at most. 9 machines running serve up to 900 requests/s; the jump is 1200" | ceil(800/90) = 9; ceil(1200/90) = 14. True |
| `scale-count-cause-seed-2989028439` | target 30 | "12 machines running serve up to 600 requests/s; the jump is 560. asks for 19 machines, 28 at most: both goals met." | ceil(350/30) = 12; ceil(560/30) = 19. True |

The other steps' cases had no outcome sentence; their answers were checked against the game's `solve` and the verdict.

## Not done

- Keyboard-only answering end to end, and the keyboard and touch reach checks at 390x844 (only 360x640; at 390 the two cause steps do not scroll).
- Replay frames and the console were not looked at.
- Only part of the screenshots was opened (24 screens); the rest was read from the page text and box measures. Screenshots are deleted.
- Over the step cap (about 80 tool calls).
