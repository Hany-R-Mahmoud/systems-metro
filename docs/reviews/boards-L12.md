# L12 boards: what a player could not read, reach or decide

## Coverage

- All 14 families. Every written case and level 1 seeds 1 and 2, at 390×844 and 1280×800: 286 screens.
- On each screen: start, the expected answer set, after Run, and after Run with a wrong answer. The expected answer was judged right every time. No page scroll, console error, small target or cut text was found.
- `store-links` was also played with real taps: every answer can be built.
- Looked at by eye: the plain and the fullest case of each family at both sizes, 8 wrong reveals on phone, and a few extra screens.
- Not checked: real finger dragging, a screen reader, level 0 seeds (except `data-owner`), and the second and third trace parts by eye.
- Extra check `tests/c/build-template.check.mjs`, all families, 4 sizes: 536 case screens, 12 played by name, 0 faults.

## Problems

Nothing blocks play. Fix files are in `content/families/<family>/` unless lead B is named.

| Family | Case | Size | What is wrong | How bad | Smallest fix |
|---|---|---|---|---|---|
| `data-owner` | level 1 seeds (29 of 30), level 0 seeds (15 of 30) | phone | 6 tables plus up to 12 read chips: the tray is cut and tables hide above Run. Swiping on a tile does not scroll (`touch-action: none`), so the player places the visible ones first | hard to read | `solve.js` `generate`: one reader per table. Tray cue and scrolling: lead B |
| `function-bill` | all with a bill | phone mostly | "Bill, cents" is 0 to 30000 in steps of 10 on a track about 220 px long: about 135 cents per pixel, so an exact value such as 880 takes dragging and then much holding of + or - | hard to read (hard to set) | Ask for dollars with `decimals: 2` (digit wheels): `family.json` view, `solve.js`, `expected.json` |
| `store-links` | `boundary-one-server`, `sl-07`, seed 1 | both | When two services link to each other, the two remove (×) buttons sit on each other (up to 77% covered), so a tap may remove the wrong link | hard to read | Board: lead B. Family workaround: no two-way needs in cases and `generate` |
| `must-wait` | all 8 written cases | both | Calls are listed "wait" first, then "send": the order gives the answer away | small (gives answer away) | Reorder `calls` in `cases.json` |
| `cqrs-route` | `plain-mix`, `words-mislead`, `vouchers`, `orders` | both | Items go write, read, write, read. In the phone's two-column tray one column is one model | small (gives answer away) | Reorder `items` in `cases.json` |
| `boundary-breaks` | `bb-01` | both | First two items keep the boundary, last three break it | small (gives answer away) | Reorder `uses` in `cases.json` |
| `warm-or-cold` | all | both | Fact "A copy done at 4 s is free at 4 s" stays at 4 s when runs last 3 s: looks like a fact about this run | small | `family.json`: label "A copy that ends", value "is free that second" |
| `name-to-instance` | all | phone mostly | The solid line from Service IP to Pod A runs along the dashed Caller line, arrowheads merge, and six lines cross | small | `solve.js` `board()`: move `at` positions so the two sets of lines do not share a path (not tried). Line routing: lead B |
| `event-fanout` | seed 2 (four instances) | phone | Nodes are 57 px: the tag "cancelled" fills past the border, "Points sub" takes three lines and its icon shrinks | small | `solve.js`: tag "cancel", drop "Points" from `NAMES` |
| `event-fanout` | any, after a wrong walk | both | Part stops keep their "✓" (meaning visited) after Run, so a wrong part looks right | small | Trace template: lead B |
| `replay-state` | any, after a wrong answer | phone | "Right order" shows "1 7", "2 5", "3 6": position and value read like one number. The ask says "count", the facts say "Free seats" | small | `family.json` or `solve.js`: tile label "7 free"; ask says "free seats". Spacing: lead B |
| `boundary-breaks` | all | both | "Shop: Bill.charge" is not explained to someone new | small | Ask: "Sort each use of another module. Shop: Bill.charge means Shop calls Bill." |
