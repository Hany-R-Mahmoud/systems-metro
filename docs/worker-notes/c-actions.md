# c-actions notes

## Done
- Names in `play/build/`: `run`, `minus`, `plus`, and `node:<node id>` on each node with a part
  (`??=`, so a name the board gives wins).
- A scripted click (the adapter's) only selects a node, toggles included; `plus` and `minus` then
  change it. A real Enter or Space still switches a toggle (`event.isTrusted`).
- `build-template.check.mjs` checks that every visible control has its own name, and plays `rush-hour`,
  `rush-pool` and `rush-shortener` (toggle) by name through the real `window.__GA__`
  (`build-page.html` installs the adapter). Targets come from each family's `accepts` (engine `findPass`).

## Checked
- All 14 families at 358x620, 390x844, 390x788 and 1280x800: no faults.
- Real game, `L04-S09` at 390x844, played with `window.__GA__.step`: ruling ok, the control covered no
  text in any state before Run, it is hidden after Run, and pressing the controls then changed nothing.

## Open
- After Run the locked `run` and `node:*` controls stay in `legalActions` (they are `aria-disabled`,
  not `disabled`, so focus stays reachable). Pressing them does nothing.
- Names lead B gives board nodes were not tested: `board.js` has none on this branch.
