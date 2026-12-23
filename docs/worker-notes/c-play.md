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
- `plus` or `minus` at its limit stays offered and does nothing (`aria-disabled`, not `disabled`).
- The "Open" line in `c-actions.md` about locked controls staying in `legalActions` is out of date.
