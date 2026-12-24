# Checks that cannot pass honestly

Decision of 2026-12-24: these limits are accepted. `spec`, `i18n`, `world`, `art` and `ux` were added after the first run and accepted by the dispatcher; the owner has not seen these five yet and can still turn them down at the feedback gate. No motion, control, value or loss is added to please a check.

Read from the code, not from a run. Check files are under `node_modules/game-anything/harness/cli/lib/`.

| Suite | Why it cannot pass | Code line |
|---|---|---|
| `outcome` | It needs a way to lose. A wrong Run gives a ruling and Retry, so nothing is lost. | `suites.mjs:457-460` |
| `difficulty` | It needs a loss rate that rises with planned difficulty, and there are no losses. `phase()` also returns screen names (`map`, `line`, `card`) outside play, and no beat in `design/levels.json` is true of those screens. | `suites.mjs:944-958`; `game/src/ga-adapter.js:39-44` |
| `coreLoop` | A win means all 120 stations inside the tool's step limit (120 in `ga.json`, 600 by default). | `suites.mjs:442`; `game/src/ga-adapter.js:22` |
| `groundTruth` | The notes on K3, K4 and K6 to K12 are in place, but the adapter tags no action with a rule and the check's player does not win, so it cannot show the needed lead over a player with the wrong idea. | `suites.mjs:525-546`; `game/src/ga-adapter.js:37` |
| `render` | The opening screen is still. | `suites.mjs:155` |
| `input` | The adapter offers `wait` (doing nothing), and no control on screen does that. | `suites.mjs:171-175,247`; `game/src/ga-adapter.js:25` |
| `anim` | Each case needs motion on the screen while the player does nothing, as well as after an action. The game moves only after an action (tile settle, replay), so no `anim.cases` are declared. | `anim.mjs:300,315` |
| `life` | `ga.json` declares `cast: scene`, which needs idle motion in at least half the samples. There is none. `window.__GA_LIFE__` is not read in this mode, so none is published. | `life.mjs:160-168` |
| `spec` | R8, R9, R10 and R21 are about the team, the parallel work and token use. No picture of the game shows them, so an honest reviewer marks them not assessed, and the suite needs every line built. The other 20 requirements are judged, and one that is not built is a fault, not a limit. | `suites.mjs:663-673` |
| `i18n` | It replays a game played to its end, and no automatic player finishes 120 stations. | `i18n.mjs:407` |
| `world` | One of its four shots is always the title, where the picture fills 17% of a desktop and 31% of a phone; every shot needs 45%. The others are whatever screens the automatic player reaches, and cards are text by the owner's exception R13. Passing would mean redoing the title the owner approved. | `art.mjs:488-505,530` |
| `art` | It wants a name from its own list of looks (ink-wash, pixel, clay and so on). Ours is flat vector and isn't on it. It also fails plain page around cards and lists (A2) and signs and trays with much empty room (A9), which is the look the owner approved, and it looks for painted figures (A15, A17); there are none. | `art.mjs:666`; `artchecks.mjs:605,611` |
| `ux` | U8 wants every control on the screen without scrolling; Credits lists every source and Progress is longer than a desktop window. U7 measures the box around each drawn line of the map, and these boxes overlap because the lines run at an angle to one ring; lines 1 to 12 don't meet, each only joins the ring. The report keeps the first 25 of each; a run that kept all (f112842: 1022 and 80) held only links in Credits, two controls on Progress and these map lines. U8 also calls a map line covered, because it presses the empty middle of the box around it. U28 passes; the other five don't apply. | `ux.mjs:521,535` |

`dominance` may pass only because nobody wins; a pass there says nothing about balance.

`playtest` in `ga.json` asks the tool to look 4 moves ahead with 1 try instead of 24 with 4, and to stop after 120 moves. With 114 stations to finish, no setting lets the automatic player win, so no result depends on it; with the defaults one suite would take hours.
