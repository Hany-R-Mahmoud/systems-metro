# New replay drawings on a phone, part R2

Played 2026-12-23 at 390x844 in the real game (`?seed=1&hook=1`). Replay stations L03-S03 (`least-conn-cause-07`, retry `seed-234456976`) and L07-S05 (`offset-resume-cause-06`, retry `seed-2946267165`). Words station L08-S03 (`vector-order-cause-04`). No console error, no wrong verdict.

Answers: L03-S03 wrong = close 1 on C; right = close 2 on A. L07-S05 wrong = commit before work: 2, 5; right = commit after work: 14, 16, 18. L08-S03 wrong = Mill t4 to Pier t5.

## 1. Before Run: all reachable?

| Station | Answer | Seen |
| --- | --- | --- |
| L03-S03 | both | Yes. Drawing above the sliders. The board scrolls (780 in 726) with a fade at the bottom; "Close on C" is reached by scrolling. Run is always in view. Nothing cut or covered. |
| L07-S05 | both | Yes. Before Run the drawing is the message strip; the two groups and the cards are under it. The board scrolls (934 in 726) with a fade. All reachable, Run always in view. |

## 2. During the replay and at its end

| Station | Answer | Seen |
| --- | --- | --- |
| L03-S03 | wrong | The frame seen (request 1) is whole: three "open" badges and the caption are clear. |
| L03-S03 | right | Whole drawing in view, names, badges and token clear of each other, captions read well with Step. But one frame shows three counts for Server A (see new faults). |
| L07-S05 | wrong | Whole. Messages, Consumer, Offsets, badges, cross mark and captions are clear; card 2 is lit in the strip. |
| L07-S05 | right | Whole. Crashed consumer, "reruns 13", tick mark clear. Last caption wraps with a lone "1" on line two. |

## 3. Does the drawing show the reason?

| Station | Answer | Verdict | Why, and numbers |
| --- | --- | --- | --- |
| L03-S03 | wrong | yes | "Request 1 goes to Server A: 2 open, C has 3". Same numbers as the ruling ("Server A has 2 open, Server C has 3"). |
| L03-S03 | right | yes | A drops to 0, gets both requests, "2 of 3 closes used". Agrees with "2 connections closed, at most 3 allowed". The badge shows the count after the request, the caption the count before. |
| L07-S05 | wrong | yes | "A new consumer starts at 3: 2 is never done", then "A crash during 2 loses it". Agrees with "A crash during message 2 loses it". The ruling's second line (reruns 2) is not drawn. |
| L07-S05 | right | partly | It shows one crash (during 14, 13 runs again, rerun count 1). Agrees with "Worst crash reruns 1 done message". It does not show why pay message 16 is safe or why the commits hold elsewhere. |

## 4. After the ruling: anything covered?

| Station | Answer | Seen |
| --- | --- | --- |
| L03-S03 | both | Board is scrolled to the controls: ask, facts and "Open now" are out of view, and the replay badges are gone. The outcome lines repeat the needed numbers. Rule text is a small scroll box. |
| L07-S05 | both | Ask and facts scrolled away, "Messages, oldest first" cut through. The picks stay in view. Outcome lines whole; rules in the small scroll box. |

## Old confusing Lead D points

| Station | Old point | Now | Words on the screen |
| --- | --- | --- | --- |
| L03-S03 | "the game's cases never have a tie" | fixed | "Real balancers take turns between servers that are level; to keep it simple, the game never counts on a tie going one way." |
| L03-S03 | no replay | fixed | "Request 1 goes to Server A: 2 open, C has 3" and the verdict frame. |
| L03-S03 | wrong ruling only general | fixed | "1 connection closed, at most 3 allowed." "Next request: Server A has 2 open, Server C has 3." |
| L07-S05 | no replay | fixed | "A new consumer starts at 3: 2 is never done" |
| L07-S05 | wrong ruling same as right | fixed | Wrong: "A crash during message 2 loses it." Right: "No crash loses a message or reruns a pay message." |
| L07-S05 | "Pay records 5" reads as a count | fixed | "Pay messages number 5" |
| L07-S05 | "at most 2 saves" against "0 of 2" on two groups | better | "Commits 2 in all, both groups. Tap a group, then a card". Each group still says "0 of 2". The line for 3 or 4 commits ("N commits chosen, at most 2 in all.") was read in code, not played. |
| L07-S05 | board and ruling use different words | better | Board and outcome lines: "commit", "message", "consumer", "lose". Rule paragraphs still say "marks a message as handled", "confirms", "no job is lost". |
| L08-S03 | no replay | fixed | "Mill t4 sends [2,4,0] to Pier t5" ... "Dam t2 is no longer concurrent with both" |
| L08-S03 | wrong ruling same as right | fixed | "Mill t1 and Pier t6 are linked." "Dam t2 is linked to Pier t6." |

## New faults

| Owner | Station | Seen | Case | Weight |
| --- | --- | --- | --- | --- |
| Lead D | L03-S03 | Caption "Request 2 goes to Server A: 1 open, the fewest" while the badge under A says "2 open" (same as C's "2 open", so it looks like a tie) and the "Open now" chip for A says "2 open". The caption gives the count before the request, the badge after. Request 1 shows 0, 1 and 2 for A on one screen. | `seed-234456976`, close 2 on A | confusing |
| Lead D | L03-S03 | End caption "Wrong: Server C is not sure to get request 1" although the line before says it goes to A. "not sure" reads as if C might get it. | `least-conn-cause-07` | small |
| Lead B | L03-S03 | "Open now" chips keep the start counts in the replay ("Server C 4 open" against the badge "3 open"). | both cases | small |
| Lead B | L08-S03 | At the ruling the drawing goes back to the old vectors (Pier t6 "[0,0,3]", which looks concurrent with Dam t2) while the ruling says "Dam t2 is linked to Pier t6." | `vector-order-cause-04` | small |
| Lead D | L07-S05 | "Nothing lost, no pay rerun, done ones rerun: 1" is stiff and wraps with a lone "1". | `seed-2946267165` | small |

Still there, small, seen in passing: the unlabelled "1 2 3 ..." row under the message numbers in L07-S05 (Lead B).

## Not seen

- L03-S03 wrong answer: the first two replay frames and the verdict frame as pictures (their captions come from the code and the screen text).
- L07-S05: the first frame of each replay ("Offset 3 committed, then a crash during 2"; "Done: 13. No commit: offset stays 13") as a picture.
- L08-S03 replay as pictures (words station; captions read as text).
- Real taps and drags, reduced motion, keyboard only, Safari, Firefox, 1280x800.
