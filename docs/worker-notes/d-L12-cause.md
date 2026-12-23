# L12 cause step: `warm-or-cold-cause` (L12-S08)

Done: family, oracle, 8 cases with hand-worked keys, samples, step in the station after `warm-or-cold`.

- Goal: set the copies kept started (dial 0 to 10): at most N cold starts and at most B cents for kept copies.
- Rules: K1227 and K1232. K1229 is not used: request and run-time charges are not part of this goal, and the board limits the money to kept copies. K1228 is not used: no concurrency limit on this board.
- Game simplifications, shown on the board: a cold request keeps its copy busy as long as a warm one, idle copies stay for the run, a copy that ends is free that second, one price per kept copy for the run.
- Belief: a free copy is always there, so none has to be kept (answer 0). Wrong in every case and seed.
- Extremes: 0 and 10. Both wrong in every case.
- Right settings: 1 to 3 of 11 per case. Level 1: exactly one, and a request arrives as a copy ends so that the count changes.
- Check: `node tests/d/check.mjs --family warm-or-cold-cause` 0 failures (seeds 0 to 199, level 1 seeds 0 to 99). `--line L12` 0 failures.
- Looked at: board and replay at 390x844 and 1280x800, reduced motion on the phone. Screenshots deleted.

Open:

- The reduced-motion replay table heads its first column "Read" (shared `play` strings, not owned here); for requests that word is wrong. Other cause steps with a request strip share it.
- `systems-metro/game/content/` does not list the new family yet; it is not edited here.

Later (lead C): `judge` returns `notes`, two outcome sentences for the ruling, as lead D's brief asks.
