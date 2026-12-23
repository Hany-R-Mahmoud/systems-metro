# For lead D: points held by the dispatcher

Collected on 2026-12-23 while lead D's session was waiting on the owner. They come from lead C's play of the cause steps on a screen, and from leads A and B. Lead C's full list with screen sizes and cases is in `docs/worker-notes/c-cause-play.md` once its merge is on `main`. Fix these in the small merge after the final content merge, and say in the note which ones you did not fix and why.

## Replays

1. Six cause steps on `main` have no replay, so the player never sees what their answer caused: `L07-S05`, `L08-S03`, `L08-S06`, `L02-S08`, `L03-S02`, `L03-S03`. Add `replay(c, answer)` and the `replay` view field to each, or say why a step cannot have one.
2. `L06-S06` (`quorum-pick-cause`), can be done now, values from lead B:
   - All frames: no `marks`.
   - Write frame: `badges` with `'written'` on each copy that took the write.
   - Read frame: each copy that is read shows `'reads new'` if it took the write, else `'reads old'`. Copies that took the write but are not read keep `'written'`.
   - Last frame: the same copy badges, plus `app` with the total, because a new `badges` map replaces the old one.
3. `L06-S05` (`ring-place-cause`), only after lead B's next merge, which adds `links` to replay frames. Then add one frame at the start that shows the new node between its two neighbours going clockwise, with a badge for its position and a note such as 'D joins at 29, between A and B'. Leave the frame out if the node sits on a node or a key. Wait for lead B's note with that merge; it confirms the exact shape.

## What the ruling says

4. Lead A's ruling shows the replay's last line after a cause step, and shows only `notes` when the family's `judge` returns them. Put your outcome sentences in `notes`. In these five families the replay's last line is only the last event, not the result, so they need `notes` most: `page-next-cause`, `prefetch-window-cause`, `shard-place-cause`, `stampede-guard-cause`, `ttl-fresh-cause`.
5. `L06-S06`: after a wrong answer the ruling ends on a line about waiting time that passes; the real reason shows only in the middle. End on the reason.

## Words

6. The board and the ruling use different words for one thing: `L07-S05` ('record' and 'member' on the board, 'message' and 'consumer' in the ruling), `L08-S03`, `L08-S06`. Use one word for one thing.
7. `L07-S05`: 'Pay records 5' means record number 5 but reads as five records. The task allows 2 saves in all, while the board offers 2 places in each of two groups; say which.
8. `L06-S04`: the task says 'S1', the drawing says 'Shard 1'.
9. `L08-S06`: after a wrong answer, Retry jumps from losing 1 machine to losing a whole rack and 4 more. Make the retry case a step harder, not a different problem.

## From earlier notes

10. Gold rule K7 is exact only when parts fail independently: a card or ruling that uses it says so.
11. Lead A's wording and `judge` points from its play of line 4 are in `docs/worker-notes/a-cause.md`.
