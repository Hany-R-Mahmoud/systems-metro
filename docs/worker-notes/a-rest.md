# a-rest notes

Points 1 to 5 done. **Points 6 and 7 not done** (step cap, the brief's order for leaving out). Stills 140 to 165 (164 unused) are in `systems-metro/production/evidence/greybox/`.

## Answers

| Point | Answer | Stills |
| --- | --- | --- |
| 1 Labels | Pass, no change. Title subtitle: same text, same line count (2 at 390, 1 at 1280), same height, no element moved compared with one plain text node; 140 matches 01. "Got it" on screen without scrolling at 390x844 (729 to 773) and 1280x800 (695 to 739). Title, How to play, map, L04-S01 card and board: no page errors. | 140 to 149 |
| 2 Turned phone | Ruling and Retry on screen in all four cases (L04-S05 step 1 and L04-S01, 667x375 and 740x360). Fixed one thing: the short-phone height caps came later in `ui.css` and squeezed the sheet to 124 px (116 px at 740); it now runs to the foot. See the tray problem below. | 150 to 154 |
| 3 Focus | Pass, no change. L04-S05, 390x844. After "See it again" + Enter focus is on "Next picture" (sheet is its title, 65 px); at the end, by pictures or by Skip, it returns to "See it again". Never on the body. | 155 to 158 |
| 4 L09-S07 card | Pass. 360x640 has 3 pages, 390x844 has 2; no point cut, last page's button reads "Less", Start on screen. | 159 to 163 |
| 5 L06-S05 replay | Agrees, for the one gap seen (D at 15): "between C and A", and the links run C to D to A with C to A gone. D has a fixed spot on the drawing, so in other gaps only the links, not its place, would show "between" (not looked at). | 165 |
| 6 "Lead A" rows | Not done. | |
| 7 L09-S05 step 3 ruling | Not done. | |

## Found, not fixed

| Problem | Where | Whose file |
| --- | --- | --- |
| L04-S01 at 740x360, before Run: the piece tiles lie under the board's wire layer (`svg.sm-board-wires`), so a click on a tile lands on the board. The player may not be able to place any piece by tapping. 667x375 works. Likely cause (read, not proven): the template's scrolling short layout applies only up to 700 px wide. | 153 | `game/src/play/play.css` or `play/place/place.css` |

## Changed

`systems-metro/game/styles/ui.css`: the turned-phone block (600 to 899 wide, at most 500 high) moved below the short-phone block, with a stronger selector for `max-height: none`.

## Check

`node --test tests/a/*.test.mjs` from the worktree root: 60 pass, 0 fail. No JavaScript changed, so no `node --check`.

## Left to do

1. Point 6: one script over the rows of the two "Lead A" tables in `c-cause-play.md`.
2. Point 7.
3. Stills not opened by eye: 142, 145, 148, 152, 156 to 160, 162, 163 (their checks above were measured in the page).

Scripts (helpers `lib.mjs`, `wrong.mjs`): `/private/tmp/claude-502/s/987697445908/scratchpad/a-rest/`. Server on 4315 stopped, browser session closed.
