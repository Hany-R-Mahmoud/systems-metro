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
