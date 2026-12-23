Read `docs/briefs/b-template.md` and do it for the template `place`. Your id: w7. Your worktree: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/b-board-w7`.

Special to `place`:
- Pieces wait in the tray; empty slots on the board are open platforms. Drag a piece to a slot, or tap the piece then the slot, or tap the slot then the piece.
- A piece can move from slot to slot. Dropped on a filled slot, the two swap, or the old one goes back to the tray if the new one came from there. Dropped on the tray, it is removed.
- `count` shows how many are left. A piece with none left stays in the tray, dimmed.
- The answer maps slot id to tile id. Run is ready when every slot is filled.
- `reveal`: a tick or a cross on each slot, and the right piece shown small beside a wrong one.
- No gold family uses it. Make two views with cases in `tests/b/views/`: `place-edge` (4 nodes, 2 slots, 3 tiles, as in `docs/template-views.md`) and `place-wide` (9 nodes, 4 slots, 6 tiles, one with `count` 2, a zone). Give each a tiny module with `solve(c)` so `judge` runs. They are test data, never shipped.
