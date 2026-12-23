# a-gate notes, second round

Status: done. 28 stills in `systems-metro/production/evidence/style/`, all retaken, all at exact size, each opened. `target-set.json` unchanged (already as the brief asks). No game code changed. `ga checkpoint` not run. Uncommitted on `a/core` (at 8c8f19f, merged `main` included). Slightly over the 60-call step cap.

## How the stills were taken
- `tools/build.mjs` run first; `game/content/`, `game/sw.js`, `game/art/index.json` restored at the end.
- Port 4315, `?seed=1`, device scale 1. `?hook=1` only for `line-end`.
- `play` is L04-S05 with A placed. `replay` is 2 s after Run with that wrong answer. `ruling-right` is the case after Retry.
- `cause` is L04-S04 step 2, lifetime moved to 12 s. `rush-*` is L13-S01. No `place` station used.

## Console errors
None. No 4xx or 5xx from the server.

## What the owner would see, worst first
Paths are under `systems-metro/game/`. Causes marked "likely" were not tested.

1. Phone, after a build ruling: the sheet covers the lower target rows. On L04-S09 fail the Cost row is fully hidden and Uptime is half hidden; it takes a scroll of the board to see them. Seen live on L04-S09 and L13-S01 at 390 (no still). Likely `src/ui/ui.css`, `.sm-ui-play-board` and the ruling sheet height.
2. Phone, after a build ruling: the diagram shrinks and arrow labels vanish ("request" on L04-S09; "short link", "look up" on L13-S01). Live only, no still. Likely `src/board/layout.js` or `board.js`.
3. Build ruling is a wall of textbook rules, with "Systems Metro, the Build Under Load model" repeated after each (up to 5 times); on a phone only about 6 lines show. A passing ruling says nothing about this build. Live only. Likely `src/card/ruling.js` and the rules listed by the build families.
4. L13-S01 card and board name the same parts differently: "Redirect servers / Popular links / All links" against "App servers / Cache / Database copies". `rush-card-1280`, `rush-play-*`. Likely content (lead D): station card diagram against the family view.
5. Phone cause step: the chip label "A trip" breaks into "A" / "trip". `cause-390`. Likely the facts list style in `src/play/play.css`.
6. Rush card picture has a red line (line 9's colour) on the white line 13. On the phone it replaces the diagram and leaves a wide gap after "More". `rush-card-*`. `art/rush-hour.webp`.
7. Line-end picture: the yellow line has a step near its left end and stops in mid air. `line-end-*`. `art/line-end.webp`. The line-04 picture strip also ends bluntly (`line-04-1280`).
8. Replay: the cache has no top edge and sits after a wide empty gap, so it reads as a cut-off box. The open top is deliberate (`src/play/replay.css:10`). `replay-*`.
9. Phone ruling: the source link is below the inner fold; the fold shade looks like a stray rule. `ruling-wrong-390`, `ruling-right-390`.
10. Play layout is uneven: at 1280 the "Leaves" box is full width while keys, Undo and Run sit in a narrow left column with an empty bottom quarter; at 390 a large gap between "Leaves" and the keys. `play-*`. `src/play/play.css`.
11. Empty place "2" although only one key leaves in this case; it suggests two answers. `play-*`. Likely the order template.
12. Targets: "Not met" wraps to its own line, so rows differ in height; "at most 900 cost" reads badly; uptime is a bare fraction. `rush-play-*`.
13. Card picture is very small with empty space under the points (`card-1280`); small too on `line-04-390`.
14. Small: how to play has no pictures (`howto-*`); two rings touch where line 4 meets the interchange (`map-1280`); the bar under "Progress" is line 1's blue (`progress-*`).

Fixed since round one: replay exists, play screen has the line band and station name and has side padding, ruling and Run no longer touch the edges, line-end rings are ticked, the title button says "Progress".

No cut or overlapping text apart from the items above. Start, Run, Retry and Next are visible on every phone screen checked; page size stayed 390x844 where measured (ruling screens).

## Numbers on the build screens (1280 and 390)
All values are whole, or uptime at 3 or 5 decimals. Board, meters and ruling agreed everywhere. Units: req/s and ms (stated once, in the limit), cost has none ("cost"), uptime has none.

| Station, build | Size | Given | Meters: value (limit) | Ruling |
| --- | --- | --- | --- | --- |
| S09 first case, cache removed | 1280 | 2000 req/s | app 2000 (>=2000), db 400 (>=2000), latency 70 (<=40 ms), uptime 0.989 (>=0.999), cost 280 (<=520) | "takes 400 ... 2000 reach it", 70 ms / 40 ms, 0.989 / 0.999: same |
| S09 retry, App 15 | 1280 | 6000 | 6000 (>=6000), 2400 (>=1800), 45 (<=46), 0.99999 (>=0.99999), 1180 (<=1180) | holds |
| S09 retry, cache absent | 390 | 6000 | 6400 (>=6000), 1600 (>=6000), 65 (<=44), 0.99989 (>=0.99999) | same numbers |
| S09 first case, App 5, DB 2 | 390 | 2000 | 2500 (>=2000), 800 (>=400), 32 (<=40), 0.999 (>=0.999), 500 (<=520) | holds |
| L13 first case, cache removed | both | 4000 + 800 | app 5000 (>=4800), per copy 4800 (<=1000), redirect 25 (<=12), cost 500 (<=900) | 4800 / 1000, 25 ms / 12 ms: same |
| L13 retry, App 17 | 1280 | 8000 + 100 | 8500 (>=8100), 900 (<=1000), 22 (<=22), 730 (<=730) | holds |
| L13 first case, DB 2 | 390 | 4000 + 800 | 5000 (>=4800), 1000 (<=1000), 9 (<=12), 750 (<=900) | holds |

## Remaining
Nothing in this brief.
