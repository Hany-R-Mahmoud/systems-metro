# Checks that cannot pass honestly

Decision of 2026-12-24: these limits are accepted. No motion, control, value or loss is added to please a check.

Read from the code, not from a run. Check files are under `node_modules/game-anything/harness/cli/lib/`.

| Suite | Why it cannot pass | Code line |
|---|---|---|
| `outcome` | It needs a way to lose. A wrong Run gives a ruling and Retry, so nothing is lost. | `suites.mjs:457-460` |
| `difficulty` | It needs a loss rate that rises with planned difficulty, and there are no losses. `phase()` also returns screen names (`map`, `line`, `card`) outside play, and no beat in `design/levels.json` is true of those screens. | `suites.mjs:944-958`; `game/src/ga-adapter.js:39-44` |
| `coreLoop` | A win means all 114 stations inside 600 steps. | `suites.mjs:442`; `game/src/ga-adapter.js:22` |
| `groundTruth` | The notes on K6 and K8 to K12 are in place, but the adapter tags no action with a rule and the check's player does not win, so it cannot show the needed lead over a player with the wrong idea. | `suites.mjs:525-546`; `game/src/ga-adapter.js:37` |
| `render` | The opening screen is still. | `suites.mjs:155` |
| `input` | The adapter offers `wait` (doing nothing), and no control on screen does that. | `suites.mjs:171-175,247`; `game/src/ga-adapter.js:25` |
| `anim` | Each case needs motion on the screen while the player does nothing, as well as after an action. The game moves only after an action (tile settle, replay), so no `anim.cases` are declared. | `anim.mjs:300,315` |
| `life` | `ga.json` declares `cast: scene`, which needs idle motion in at least half the samples. There is none. `window.__GA_LIFE__` is not read in this mode, so none is published. | `life.mjs:160-168` |
| `spec` | R8, R9, R10 and R21 are about the team, the parallel work and token use. No picture of the game shows them, so an honest reviewer marks them not assessed, and the suite needs every line built. Added after the decision; not yet accepted. | `suites.mjs:663-673` |

`dominance` may pass only because nobody wins; a pass there says nothing about balance.
