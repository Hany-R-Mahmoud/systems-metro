# Line 11 boards: what a player could not read, reach or decide

## What was checked

- All 15 families, every case in `cases.json` plus level 1 seeds 1 and 2, at 390x844 and 1280x800, on the dev page (`tests/b/page.html`). 322 boards opened.
- Every board: the expected answer was set, submitted and judged right. No console errors, no page scroll, no target under 44 px.
- Looked at: each family's plain and fullest case at both sizes.
- Real taps: only `attack-stop` `as-inputs` (phone) and `code-flow` `cf-refresh-refused` (phone). Both ran and were judged right. Other families were answered through the page hooks. Touch swiping was not tried.
- Not checked: the station cards and the replay after Run (the dev page has neither).
- Nothing on screen gave an answer away before Run (item order, colour, preset values).

## Problems

| Family | Case | Size | What is wrong | How bad | Smallest fix |
|---|---|---|---|---|---|
| `grant-trim` | `gt-long-list` (10 grants) | phone | The tenth card, "all on payroll", sits below the tray edge: only a thin top line shows above Run. The answer needs it. Cards have `touch-action: none`, so a swipe on a card does not scroll; only the side margins can. Run is already enabled. | blocks play | Cut the case to 8 grants (drop "add reviews" and "read reviews" in `cases.json` and `expected.json`). `generate` never makes more than 8. The mark tray not fitting 10 cards is a template matter (lead B). |
| `attack-stop` | six-attack cases (`as-six`, `as-inputs`, level 1) | phone | Attacks E and F are not on screen at the start; the tray shows A to D and scrolls. They appear once others are placed, and all six can be placed. | hard to read | Template (lead B): give the tray its height before the empty bins take it. Family-only fallback: at most 5 attacks, with shorter texts (some 5-attack cases already scroll by 11 px). |
| `code-flow` | all | both | The browser-to-auth and app-to-auth lines cross and run 16 px apart into Auth server. The badge "2 3 8 9" lies over both, so it is unclear which line it counts. | hard to read | In `family.json` give the nodes `at`: browser [0,1], app [1,1], auth [1,0], api [2,1]. Tried on both sizes: no crossing, each badge on one line. |
| `key-reach` | every file with two keys | both | "Payroll 3: A+B" reads as "needs A and B", the opposite of the fact "locked by each key named". | hard to read | In `solve.js` line 59 join with `', '` instead of `'+'`, and the same in the hand-written `board.items` of `cases.json`. |
| `secret-reach` | some 6 and 7 part boards | both | Some arrows pass 5 to 9 px from a box they do not belong to (32 of 128 boards on phone, 22 of 128 on desktop, seeds 1 to 60 at both levels plus the hand cases). On `l1-1` phone, Web shop to Orders DB runs along the edge of Payroll DB. No arrow came closer than 4 px, so none goes through a box. Crossings can be followed. | small | Board routing (lead B). Nothing needed in the family. |
| `exposed-spots` | all | both | The screen never says that this balancer ends HTTPS. Only the station card does, and "Inside balancer" depends on it. | small | Change the value of "User to balancer" to "TLS, ends at the balancer" or "plain". |
| `code-flow` | long walks, level 1 most | phone | "Your walk" shows about three rows; the first hops scroll out of sight. The badges on the lines still number them, and all 12 hops could be tapped. | small | Template (lead B): a taller walk list. |
| `code-flow`, `id-token-walk` | all | both | Arrowheads point one way only, but the walk must also go back ("then answer the browser" goes against the arrow). | small | Add `"both": true` to the diagram links in `family.json`. |
| `id-token-walk` | all | both | The fact "It holds: user u42" does not say what "It" is. | small | Rename the label to "ID token holds". |
| `exposed-spots` | `ex-nothing`, all seven picked | phone | The seventh card is cut off at the bottom of "Your picks". | small | Template (lead B). |

## The three doubts

1. `attack-stop` with six attacks: the six texts are readable, but two of the six cards start out of sight (row 2).
2. `secret-reach` with seven parts: readable and followable; some arrows run close to a box (row 5).
3. `code-flow` 13-stop walk at level 1: it fits and can be walked by tapping. The weak points are the two auth lines (row 3) and the short walk list (row 7).
