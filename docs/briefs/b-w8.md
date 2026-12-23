Read `docs/briefs/b-template.md` and do it for the template `connect`. Your id: w8. Your worktree: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/b-board-w8`.

Special to `connect`:
- The player lays track between stations. Drag from one node to another, with a line following the finger, or tap the first node then the second, or do the same by keyboard. A second tap on the first node cancels.
- Links already in the diagram are fixed and drawn in ink. The player's links are in the line colour, with an arrowhead unless `directed` is false, and each has the board's "Remove link" button. The same link can't be drawn twice; with `directed: false` the reverse counts as the same.
- `max` reached: a new link does nothing but say so. Don't show `max` unless the ask says it.
- Moving nodes while a link is being drawn would be confusing: the layout stays still when links are added (`layout()` takes `extra` for this).
- The answer is the list of `[from, to]` the player drew. Run is always ready.
- `reveal`: right links ticked, wrong ones crossed, missed ones dashed.
- No gold family uses it. Make two views with cases in `tests/b/views/`: `connect-small` (4 nodes, no links, directed) and `connect-nine` (9 nodes, 3 fixed links, `directed: false`, 4 links to draw). Give each a tiny module with `solve(c)` so `judge` runs. They are test data, never shipped.
