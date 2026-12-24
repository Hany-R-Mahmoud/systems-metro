# c-play notes

Play check of the build boards after lead B's action names and the target-places readouts.
No template or check change was needed: board names are `node:<id>`, the same as the template's.

## Checked
- `build-template.check.mjs`: 536 case screens (all families, four sizes), 12 played by name, 0 faults.
- 368 builds (every case failing and passing at 390x844; the five families below also at 1280x800),
  3028 readouts: none has more places than its target, each agrees with Met or Not met, before Run
  shows the same number as after, and nothing but the adapter's `wait` is offered after Run.
  All 363 offered nodes change with plus or minus.
- By eye: `rush-hour`, `rush-files`, `rush-complete`, `rush-limiter`, `rush-shards` at both sizes.
- Real game, `L04-S09` at 390x844: a failing build (4 missed) then a passing one; the ruling names each
  missed target with the board's numbers. After Run nothing in the template is offered.

## Open (not in this brief's files)
- Real game at 390x844: the ruling sheet covers the Cost row (and Run) of the board.

## Follow-up: step buttons at a limit
- `plus` or `minus` at its part's limit now has no `data-ga-action` and gets it back when it can act.
  `aria-disabled`, clicks and keys are unchanged.
- The check now wants every offered `plus` or `minus` to change the build, and allows an unnamed
  step button only when it is `aria-disabled`. With the old behaviour it reported 3 faults.
- Full check again: 536 case screens, 12 played by name, 0 faults. `L04-S09` by name at 390x844:
  failing then passing build, no press did nothing, no console errors.

## Rerun after lead B's `frame.js` and `play.css` update
- `build-template.check.mjs`: 536 case screens (all families, four sizes), 12 played by name, 0 faults.
  The build template imports neither file.
- By eye: the five boards at 390x844 and 1280x800, before Run and after a failing and a passing one.
- Real game, `L04-S09` at 390x844, `?hook=1&seed=1`: failing build, Retry, then a passing one, by
  action names. When the ruling opens, the sheet still covers the Cost row (`budget`); one swipe
  (15 px) shows all of it. Run is not covered: `ui.css` hides it once ruled.
- Real game, `L11-S02`, `L11-S03`, `L12-S08` at 390x844: cause step right once and wrong once; verdicts
  right, replay shown and ended, no console errors. Earlier steps were skipped with `__sm.finish()`.

## Minor (not in this brief's files)
- `build.css`: `.bul-revealed .bul-meter` sets `padding-block: 0`, so at 1280x800 the readout rows drop
  from about 27 px to 18 px on Run. Older than lead B's update.
- After a ruling on a phone, the smaller `L04-S09` diagram has no "request" link name.

## Run in view on a 360x640 phone
- The joined game leaves the template 328x512 there (56 px header, then the station sign and padding).
- 14 stations have a `build` step. Run was cut off on two (`L05-S09` 16 px, `L13-S04` 26 px),
  first case and seeds 1 and 2 alike. After the change all 14 have the whole Run and 5 px under it.
- `build.css`: a `(max-width: 350px) and (max-height: 560px)` container query tightens gaps and
  paddings, takes Run from 48 to 44 px and the diagram's minimum from 170 to 160 px.
- The check has 328x512 (no template padding, Run hidden once ruled, as `ui.css` does) and wants
  Run whole in view before Run. On the old CSS that size gave 33 distinct faults.
- Now: 328, 358, 390 and 1280 each 0 faults. Boxes at 390x844 and 1280x800 are identical for five
  families, before and after Run.
- After a ruling at 360x640 the board area scrolls (about 230 to 250 px), as before by design;
  ruling, Retry and Next are whole in view.

## Test page repaired for the current adapter
- `build-page.html`: `#play` has class `sm-ui-view`. The adapter counts a screen as drawn when `.sm-ui-view`
  has children; only then does it offer the controls on the page instead of asking `game`, which the page
  has none of. The check calls `legalActions` and `step` only, so no `game`, `store` or `redraw` stub.
- The check is unchanged. A scratch copy that keeps `run` named after Run gave 2 distinct faults
  (`locked control still named`, `still offered after Run`; 390, `rush-hour`).
- Full check after the repair: 358, 1280 and 328 134 case screens and 3 played by name each, 390 (two
  heights) 268 and 6; 0 faults at every width.

## First rule sentences of the rush-hour stations (final review, `L13-S01`)

The review found a ruling that began with "database nodes carry the database read load" in a station where writes make up most of the database load. The sentence is gold rule K10, written for the rush hour of line 4, where the database only serves reads. The engine and seven `rush-*` families named K10 for any "enough nodes" check.

- New rule K1321 in `content/knowledge/L13.json` says the same sum for any kind of node. It replaces K10 in `rush-fleet`, `rush-pool`, `rush-burst`, `rush-shortener`, `rush-limiter`, `rush-feed` and `rush-notify` (stations L03-S09, L05-S09, L07-S09, L13-S01, S02, S03, S05). K10 and `gold.json` are unchanged, and K10 stays in L04-S09.
- `rush-shortener` now lists K1304 first: every database copy applies every write, and reads are split between copies.
- `rush-complete` (L13-S07) listed K11 first, which speaks of database time although the station has an index and no database. K11 now comes after the index rules. It still shows there, and alone when only the answer time fails.
- The first sentence of the other stations was read against its scenario and is true: L04-S09, L06-S09, L09-S09, L13-S04, L13-S06, L13-S08.
- No number, case input, expected result or accepted answer changed; only rule lists and the rule id on a check.
