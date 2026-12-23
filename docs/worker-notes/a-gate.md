# a-gate notes

Status: done. 24 stills in `systems-metro/production/evidence/style/`, all at exact size, each opened. `production/evidence/target-set.json` written. No game code changed. `ga checkpoint` not run. Uncommitted on `a/core`.

## How the stills were taken
- Committed content, port 4315, scale 1. `?hook=1` only for `line-end`.
- `play` is L04-S05 with A placed and place 2 empty.
- `ruling-right` is the new case after Retry, so desktop and phone show different reads.
- `howto-390`, `line-04`, `card-390`, `play-390` and `line-end` were retaken with pointer clicks, to drop hover and focus rings caused by scripted driving.

## Console errors
None in any run.

## Scroll and controls at 390x844
Start, Run, Retry and Next are visible in every still. No clipped or overlapping text seen. No raw colours in CSS outside `tokens.css` (search of `styles/` and `src/`). Page size was measured on the play screen only (390x844, no scroll).

## What the owner would see, worst first
Paths are under `systems-metro/game/`. Causes marked "likely" were not tested.

1. No replay after Run; the ruling appears at once (concept section 4). `ruling-wrong`, `ruling-right`. `content/families/lru-evict/solve.js` and `evict-compare/solve.js` export `replay`, but nothing in `src/play/` implements `handle.replay` (`src/ui/play-host.js:83`).
2. Play screen has no line band, station name or cache slots; it does not read as part of the metro. `play`, `ruling-*`. Likely `src/ui/play-host.js` draws no sign; the order template draws only a "Leaves" box.
3. Play screen touches the edges: at 390 the question, read strip, Undo and Run start at x=0, Run ends at x=390 and y=844; at 1280 Run touches the bottom. The question sits tight under the top bar. `play`, `ruling-*`. `.sm-play` in `src/play/play.css` has no padding.
4. Play layout at 1280 is uneven: question at x=200, Undo at x=320, large empty bands above and below the box, and the question moves to x=60 when the ruling opens. `play-1280`, `ruling-*-1280`. `src/play/play.css`.
5. A dead dashed "Run" button stays next to the ruling; looks unfinished. `ruling-*`. Likely the play frame only disables it.
6. Rush play: the arrowhead into "App servers" is hidden under the stack outline; "miss, save" runs at an odd angle, not straight or 45 degrees. `rush-play`. Likely `src/board/layout.js`.
7. Station card picture is the line picture shrunk very small, with a large empty area under the points at 1280. `card`. No `station-*` or `play-*` names in `art/index.json`.
8. Rush card: the picture has a red line (line 9's colour) on the white line 13 (`art/rush-hour.webp`). On the phone the picture replaces the diagram, and a wide gap follows "More". `rush-card`.
9. Line-end picture: the yellow line has a visible step near its left end and stops in mid air. `line-end`. It is in `art/line-end.webp`. The line-04 picture's strip also ends bluntly (`line-04-1280`).
10. Line-end shows nine plain yellow dots with no tick; plan section 4 says a done station is a filled ring with a tick. `line-end`. Likely `src/world/line-end.js`.
11. Play shows an empty place "2" although only one key leaves in this case; it suggests two answers. `play`. Likely the order template.
12. Ruling panel: flush against the top bar and right edge, source link wraps mid-title, "Simplified model" has no space above; the "Right answer" chip is very small. `ruling-*`.
13. Rush play targets: one row wraps "Not met" so row heights differ (1280); "at most 900 cost" reads badly; rows are cramped on the phone. `rush-play`.
14. How to play has no pictures (`howto-*` and the wave are not in `art/index.json`; no grey box either). `howto`.
15. The title button says "Backup" and opens a screen headed "Progress". `title`, `progress`.
16. Small: interchange rings sit off-centre on the double outline. `map`.

## Not visual, found on the way
- No file in `src/play/` sets `data-ga-action`, so keys, plus, minus, Undo and Run are missing from `__GA__.legalActions()` (plan sections 4 and 6). a-pics reported this for `mark` only; it affects the order and build screens too.

## Remaining
Nothing in this brief.
