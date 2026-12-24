# a-tab: Tab order and the shrinking ruling sheet

Checked in agent-browser, `?seed=1&hook=1`, long ruling L01-S01, short ruling L09-S02, wrong and right.
The wrong ruling was set through `__GA__.restore` with the case's own rules.

## Fix in `src/card/ruling.js`

Resizing across the short-phone query moved the text, not the button. Focus in the text or on a link
was lost and the text jumped back to the top (scrollTop 100 became 0). `arrange` now moves only the
button and puts focus back on it if it had it. After the fix, focus on button, text or link survives
360x640 to 390x844 and back, scrollTop stays, and the shade stays while there is more below.

## 1. Keyboard

Focus starts on the verdict. Enter on Retry and Next works at all three sizes.

| Size | Tab order from the verdict | Shift+Tab | Short ruling |
| --- | --- | --- | --- |
| 360x640 | Retry/Next, text, links | same way back | text does not scroll: button, link |
| 390x844 | text, links, Retry/Next | same way back | text scrolls: text, link, button |
| 1280x800 | text, links, Retry/Next | same way back | text does not scroll: link, button |

The verdict is not a Tab stop (tabindex -1), so Shift+Tab never returns to it.

## 2. `is-replay` set by script

Heights are the sheet before, during, after. No page scroll in any state.

| Size | Long | Short | During | After |
| --- | --- | --- | --- | --- |
| 360x640 | 287, 51, 287 | 247, 51, 247 | verdict line only | whole, shade and scrollTop back |
| 360x800 | 269, 65, 269 | 269, 65, 269 | verdict line only | whole, shade and scrollTop back |
| 390x844 | 286, 65, 286 | 286, 65, 286 | verdict line only | whole, shade and scrollTop back |
| 1280x800 | 652, 652, 652 | 375, 375, 375 | nothing changes | nothing changes |

- At 360x640 the shrunk sheet has 10px above the verdict and 18px below: the short-phone grid keeps its
  row gap for the empty second row. No empty box is drawn. Not fixable from `ruling.js`.
- Under 800px wide, focus on Retry/Next (or text, or a link) goes to `body` when the class comes and
  does not come back when it goes. At 1280x800 it stays.
- After the class goes, Retry/Next is reachable again: from the lost focus by Shift+Tab (or by Tab all
  the way round), and from the verdict by Tab. A plain Tab from the lost focus lands on the next thing
  after the button, not on the button.
- While `is-replay` is set by hand the board's diagram is blank in the screenshots. No real replay runs
  on this branch, so this was not judged.

## Checks

`node --check` passes. `node --test tests/a/*.test.mjs`: 60 pass, 0 fail.

## Open

- Lead B: when the replay button ends, say where focus should land. It is only lost if the replay is
  started while focus is inside the sheet.
- `python3 -m http.server` lets the browser cache modules: fetch with `cache: 'reload'` before retesting.
