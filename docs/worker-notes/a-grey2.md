# a-grey2 notes

Status: stopped at the tool-call cap. Points 1 and 2 done. Point 5 done at 360x640 only. Points 3, 4 and 6 not started. Uncommitted on `a/core`.

Newcomer check, station 5 (title to done and back on the line, 390x664 and 360x640, empty save): pass. Nothing stopped or misled. This is for that path only; L04-S01 and L05-S02 were not played.

## Changed

| File | What |
| --- | --- |
| `game/src/card/card.js` | short phones (700px high or less): the station's own picture moves into the line's sign; More moves between Sources and Start. All sizes: points are paged whole (as many as fit) instead of in two halves. Before, a half that did not fit was cut mid-line and More skipped past it |
| `game/styles/card.css` | 52px picture in the sign; smaller action buttons; 4px gaps in the ruling text, so its sentences show unscrolled on 390x664 |
| `game/src/ui/play-host.js` | after a ruling, marked cards left under the sheet are scrolled up from the replay's end line |
| `game/styles/ui.css` | short phones: "Right answer" on one line; 16px room so that scroll leaves no sliver |

`sw.js` was not rebuilt (build nothing): run the build before the gate, or an installed copy keeps the old files.
`node --check` passes on both JavaScript files; `node --test tests/a/*.test.mjs`: 60 pass. No console errors on the last run.

## Seen

1. Cards at 360x640: L04-S05, L04-S02, L04-S09, L13-S01, L05-S07 and L04-S06 (longest title): at least 5 lines of the rule on the first page, no cut page, diagram whole, Start on screen, sign height unchanged. 390x664: same, at least 6 lines. 390x844 and 1280x800: L02-S03, L08-S05, L11-S05, L11-S07, L01-S09 no cut page (measured by script, not looked at). The other stations were not rechecked.
2. Both phones: both steps wrong and right, station done, line. Replay pictures whole where looked at (360: 1, 4, 7, 8 of 8 and 6 of 6; 664: the first one; the rest were skipped). Ruling sentences readable; the source link can need a scroll.
5. 360x640: See it again shrinks the sheet to its title, drawing whole, "Back to the answer" ends it, sheet back whole, focus on See it again, Tab reaches Retry. Keyboard only through one whole step (cards, Run, pictures, ruling). After Run, focus is on Next picture; after a ruling, on the verdict.

Stills: 19 retaken; 40 to 54 in `production/evidence/greybox/` (48 is from before the gap change; 43 is the final ruling).
Not looked at: the `play-host.js` scroll at 390x844 and 1280x800 (it does nothing when the cards already fit), and on a right ruling after the last change.

## Faults left, worst first

| What | Size | Whose file |
| --- | --- | --- |
| Retry gives a different case with no word saying so (2 keys became 1; 3 became 4) | all | `content/families/lru-evict*`, lead D; `game.js` by design |
| "Room for 1 keys" | all | `content/families/lru-evict/family.json`, lead D |
| At 390x664 the board did not scroll by itself to the right answer (`marked && ... >= 120` returns early). Covered by `play-host.js` | 390x664 | `src/play/frame.js` about line 245 |
| Step 2 wrong: "Your reads" sits mostly under the sheet (the reads are still shown in the strip) | 390x664 before the last change; 360 | check after the last change |
| Top bar Back during See it again leaves to the card | phones | design; "Back to the answer" shows only on the last picture, `src/play/replay.js` |

## Remaining for a fresh worker

1. Point 3: L04-S01 wrong once on both phones: right answers in view; can the player still tell what was asked with the question head hidden?
2. Point 4: L05-S02 cue before Run, by touch and keyboard, drag from the bottom row.
3. Point 5 rest: See it again at 390x844; turn 360x640 to 390x844 with a ruling open.
4. Point 6: reduced motion once (still table, `next`, ruling); Escape in a replay.

Testing note: close the `agent-browser` session after an edit, or old CSS and JS are served.
