Read `docs/briefs/b-template.md` and do it for the template `mark`. Your id: w5. Your worktree: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/b-board-w5`.

Special to `mark`:
- Two faces: tiles (`items`, with one or more trays from `parts`) and diagram (tap nodes of the board; `pickable`, `max`).
- Tiles: with several parts, all trays are visible at once and a tap sends the item to the active tray; drag puts it in any tray. An `ordered` tray numbers what is in it and lets the player reorder; a `repeat` tray takes the same item again, so the source tile stays. A tray without `repeat` dims an item already in it. Tap an item in a tray to take it out.
- Diagram: chosen nodes get the board's ring. With `max: 1` a new tap moves the mark.
- An empty tray is a valid answer and Run is always ready.
- `lru-evict` is the first challenge the owner will ever play (the greybox gate, on a phone). Make its screen the best one: the read sequence is easy to follow from first to last, the room in the cache is clear, and moving a key to "Leaves" or "Stays" feels like handling real cards.
- Gold families: `lru-evict` and `ttl-fresh`, all 24 cases in check 1. In check 2 play `lru-06` (a key leaves twice), `lru-10` (nothing leaves) and one fresh and one stale case.
