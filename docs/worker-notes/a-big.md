# a-big notes

Large monitor: **pass**. Nothing failed, so `tokens.css` is unchanged.

Chrome through Playwright, `?hook=1&seed=7`, mouse at the large sizes, touch at 844x390. Automatic check (cut, side scroll, text over text, text out of its box, names on tracks, badges, rings and each other) plus every picture looked at.

## 1. Large sizes

| Screen | 1920x1080 | 1600x900 |
| --- | --- | --- |
| Title | pass | pass |
| How to play | pass | pass |
| Map | pass | pass |
| Line 4 | pass | pass |
| Card L09-S07 | pass | pass |
| Card More (L11-S08) | no card of 114 shows More | pass (second page) |
| Card Sources dialog | pass | pass |
| L04-S05 before Run | pass | pass |
| L04-S05 wrong ruling | pass | pass |
| Build L03-S09 | pass | pass |
| Progress | pass | pass |
| Credits (scrolls inside its box) | pass | pass |
| Line 4 complete | pass | pass |
| Menu open | pass | pass |

The brief's "its More dialog" was read as the More button and, since it opens no dialog, the Sources dialog too.

The check also flagged these; none is a fault on the picture: the hidden live region (`.sm-play-live`), the number and count badges that sit on a tile's corner by design, and Credits links below the fold of their own scroll box.

### Shell texts still under 18px (both sizes)

| Text | Size | File |
| --- | --- | --- |
| Line view, kind under a station title ("Workshop", "Journey", "Under load") | 12px | `styles/world.css` |
| Ruling, "Simplified model" tag | 12px | `styles/card.css` |

### Play screen and diagram texts under 18px (not the shell; lead B's and the board's files)

| Text | Size |
| --- | --- |
| Board node names, link names, count badge | 13, 12, 12px |
| Question line, Run | 17px |
| Facts, "Leaves", "Right answer", end line, "See it again" | 15px |
| Strip label, empty-tray hint, pick number | 13px |
| Build: tag 12, ask 14, facts 13, meters 13 and 12, part line 12px | |

## 2. Old sizes

| Size | Title body | Card body | Card Start |
| --- | --- | --- | --- |
| 1599x899 | 16px | 16px | 19px |
| 1280x800 | 16px | 16px | 19px |

Only the title and a card were read at these sizes.

## 3. Turned phone, 844x390

- All 13 names: a tap on the middle opens that line.
- Lines 3, 5, 11: a tap 25px above and below the middle also opened that line.
- No tap opened a neighbour.
- Limit: the press box itself ends 22px above and below the middle (`half = 32` in `src/world/map.js`, drawn at scale 0.69, so 44px tall). At 25px there is nothing under the point; the hit comes from Chrome moving a near-miss touch onto the closest target. Emulated only; another browser may not do that. A `half` of 37 would reach 25px (not tried, `map.js` is not this worker's file).

## Checks

- No JavaScript or CSS changed, so no `node --check`. This worker has no test files, so no `node --test`.
- No console or page errors in the final runs.
- Not checked: other line views, cards and stations; a real monitor or phone; a browser window on a 1600x900 screen is shorter than 900px and keeps the old sizes (the rule asks for `min-height: 900px`).
- Stills `226` to `231`. Scripts: `/private/tmp/claude-502/s/987697445908/scratchpad/a-big/`. Port 4315 was served from inside each script and is closed; `agent-browser` was not used beyond loading its guide.
