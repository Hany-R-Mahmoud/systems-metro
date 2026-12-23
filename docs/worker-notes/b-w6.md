# w6: `trace` template

## Done
- `systems-metro/game/src/play/trace/index.js`, `trace.css`.
- `tests/b/trace.check.mjs` (26 pass; `SHOTS=<dir>` writes screenshots).
- Test data: `tests/b/views/trace-cache-read.{json,solve.js}`, `trace-lookup.{json,solve.js}`.
- Screenshots looked at, at both sizes, then deleted.

## Behaviour to know
- A tap on a node is one step; there is no pick-up-then-tap, a tap on a linked node already moves.
- The mover is used for the drag only, without `announce`, so the step message is what is read.
- After reveal on phone the walk list is capped at 196px and scrolls; the longest walk hides its last stop until scrolled.

## For the lead (shared modules, not changed)
- The board picks row or column from its box shape, so a tray that grows can rearrange the diagram. An option to keep
  the orientation fixed after mount would remove the 196px cap.
- `board.css` has no look for a locked (`aria-disabled`) node button; the cursor stays a pointer.
- On a one-way link the walk line partly covers the arrow heads.
