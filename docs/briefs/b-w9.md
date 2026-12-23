Read `docs/briefs/b-template.md` and do it for the template `sort`. Your id: w9. Your worktree: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/b-board-w9`.

Special to `sort`:
- Bins are platforms and items are what arrives. Items wait in the tray; drag one to a bin, or tap the item then the bin. A sorted item can move to another bin or back to the tray.
- 2 to 5 bins and 3 to 8 items, labels up to 24 and 18 characters. All bins are visible at once on a phone, with all 8 items in one bin still readable; a bin may scroll inside itself only as a last resort.
- Don't show how many items a bin should get. Items keep the case's order in the tray and are not grouped in a way that hints.
- The answer maps item id to bin id. Run is ready when every item is in a bin.
- `parts`: the same bins, sorted once per part, each part with its own items if given.
- `reveal`: a tick or a cross on each item, and the right bin's name on a wrong one.
- No gold family uses it. Make two views with cases in `tests/b/views/`: `sort-two` (2 bins, 4 items) and `sort-five` (5 bins, 8 items, 2 parts, longest labels allowed). Give each a tiny module with `solve(c)` so `judge` runs. They are test data, never shipped.
