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

## Second look

blocks play: no, nowhere. No replay mark contradicts its caption, its ruling or the answer worked out by hand.

Played 2026-12-24 on `a/core` 9acd868 (with `main` f7d2c64 in it) at 390x844 and 360x640, `?seed=1`. 12 steps: L02-S04 2, L03-S03 2, L04-S04 2, L04-S06 2, L04-S08 2, L07-S05 3, L08-S03 3, L08-S06 2, L09-S02 2, L09-S05 3, L10-S03 3, L10-S05 3. Each answered wrong (usual wrong belief) then right (retry case) at both sizes. Wrong replays ran by themselves to the end, right ones with Step. Extra wrong answers, 390x844 only: two goals failed (L04-S06), pools over the total, 4 nodes and 2 nodes with 2 votes (L08-S06). Answers went in through the template controls' own events from a script; steps were reached with a prepared save through `__GA__`, not by tapping through the map.

### Point 4 (fixed)

On `(max-width: 799px) and (max-height: 700px)`: sheet up to 56%, no picture, smaller verdict, Retry or Next beside the verdict, tighter padding. Files: `styles/card.css`, `styles/ui.css`.

| Size | Ruling text box | Sheet | Board above |
| --- | --- | --- | --- |
| 360x640, before (first round) | 46 px | | |
| 360x640, after, the 12 steps | 210 to 213 px; outcome sentences whole on all 12 | 284 to 287 px | 219 to 221 px, the answer partly in view |
| 360x640, shortest ruling (L11-S09 1) | 150 px, nothing to scroll | 224 px | 284 px |
| 390x844 | 124 px, as before (rules do not apply there) | 286 px | 426 px |

Long ones (L04-S01, L06-S08, L09-S09 build, up to 788 px of text) scroll in 213 px. L12-S07 sort/order: 160 px, nothing to scroll. These five were opened by forcing the ruling state on an unanswered board, so a build's failed-check sentences were not looked at.

### Lead D (wording, truth)

No false mark or number.

| Station and step | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L04-S06 2 | both | The last replay note says what left, never that the ask was missed: "LFU: C leaves, fewest uses (2). LRU dropped A". With both goals failed, "LFU: C leaves, fewest uses (1). LRU dropped B" reads the same as a pass. The ruling lines do say it ("LFU drops C, not B."). | `ecc-01`, add C; add A, A | confusing |
| L03-S03 2 | both | "Wrong: Server C is not sure to get request 1" when C has 3 open and A has 2: C never gets it. Right wording only for a tie. | `least-conn-cause-07`, close 1 on C | small |
| L04-S04 2, L04-S08 2, L09-S02 2 | both | The last note gives both counts against their limits but no word for which one failed. L10-S03 and L10-S05 say it plainly. | first cases | small |
| L07-S05 3 | both | Pay safety shows only as "Or a crash just after pay N: a new consumer starts at N+1". No line says the pay message runs once after a crash during it. | retry case (pay 16); first case read from data | small |

### Lead B (template)

| Station and step | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| All 12 replays | 360x640 | The drawing is below the facts and cut: caption, Step and Skip show, much or all of the picture and its marks does not. Cut from the stage, px: L04-S06 281, L07-S05 220, L02-S04 217, L09-S02 170 (no drawing at all), L04-S08 168, L10-S05 160, L08-S03 122, L03-S03 80, L04-S04 76, L09-S05 63, L10-S03 41, L08-S06 36. | first cases | confusing (worst) |
| L08-S03 3 | 390x844 | The new vector badges sit on the old vectors inside the event boxes; Pier t6's is cut in half above the caption. | `vector-order-cause-04`, Mill t4 to Pier t5 | confusing |
| L04-S06 2 | 390x844 | The replay stage is 53 px too short for its content. | `ecc-01` | small |

### Lead A (shell)

| Station and step | Size | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L09-S05 3 | 390x844 | The outcome sentences do not fit the 124 px box (two long lines). Left as is: 390x844 had to stay the same. | `pool-size-cause-03` | small |
| every ruling | 360x640 | Retry or Next is drawn above the text but comes after it in Tab order. | | small |

### What was right

- L08-S06: with too few nodes "Still up" gets a cross, "2: too few"; with too many, "4: too many"; only the fewest is ticked. Rules and captions say "nodes".
- L08-S03: Dam t2 is marked only after both comparisons; ticks and crosses match the vectors.
- L09-S05: over the total (8 + 6 of 12) no pool is marked in any frame; the last line is "14 slots given, only 12 to share".
- L10-S03, L10-S05: the last note names the failed goal, and both when both failed ("Outage never paged; outside: 2").
- L03-S03: caption and badge count at the same moment in every frame.
- L02-S04: says where row 56 ended up (below page 2, or on page 1 already read).
- Every replay caption seen in the browser was in the frames from the game's `replay`; badges and marks matched them. No console read.

### Claims worked out by hand

| Case | Wrong | Right |
| --- | --- | --- |
| L04-S04 | 10 s: 5 trips of 2. 60 s: 1 trip, old data at 30 and 40 s | 21 s: trips at 0, 30; retry 8 s gives 6 trips, 24 s gives 2 |
| L04-S06 | add C: LFU counts 4, 3, 2, C leaves; A, A: LRU drops B | C, C: tie 3 and 3, B older, leaves |
| L04-S08 | 400: callers at 50 and 150 answered after 500 ms; retry 460: caller at 200 after 570 | 300: all within 400; retry 190: 3 reads |
| L09-S02 | 2400 / 20 = 120 waiting; retry 1910 / 70, 28 waiting of 27 | 520: 3 cut, 26 waiting; retry 1780: 1 cut, 26 |
| L10-S03 | 99.56% of 2,500,000 = 11000, B met | 99.57%: 10750; retry 99.70% of 800,000 = 2400 |
| L10-S05 | limit 10 wait 0: pages 9:04, 9:05, outage never | 2, 3: first at 9:07; retry 1, 3: first at 9:11 |
| L08-S06 | 2 nodes, 1 vote: two leaders; 2 votes: none after a loss; 4 nodes, 3 votes: works, 3 would do | 3, 2; retry 7, 4 |
| L08-S03 | Mill t4 to Pier t5: Pier t6 [2,4,3], after Dam t2 | Mill t2 to Pier t5: [0,2,3]; retry Pier t2 to Mill t3: [0,3,2] |
| L09-S05 | 12 + 0: Search needs 6; 8 + 6 = 14 of 12 | 6 + 6; retry 6 + 4 (Search needs 3.75) |
| L03-S03 | C at 3, A at 2; retry A at 1 ties C on request 2 | C at 1; retry A at 0 takes both |
| L02-S04 | two new rows: page 2 is 60, 58, 57 | delete 61, 60: page 2 is 54, 53; retry two new rows: 87, 86, 85 |
| L07-S05 | commit before 2: offset 3, record 2 lost | after 2, 5: worst rerun 2; retry after 13, 14, 16, 17 |

Not done: real taps, keyboard-only play, reduced motion, landscape, Safari, Firefox, console. Only some screenshots were opened; all are deleted.
