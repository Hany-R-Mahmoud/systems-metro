# Reworded rules and label seen at 390x844

Status: done. Looked only; nothing fixed.

Real game, `index.html?seed=1&hook=1`, Playwright Chromium, own static server inside the script. Arrived with `__sm.jump`; answers set on the real controls and Run pressed. Each rule was compared by script with the `statement` in `content/knowledge/L11.json` or `L12.json`.

| # | Step, wrong answer | Seen | Result |
| --- | --- | --- | --- |
| 1 | L12-S08 `warm-or-cold-cause` (`warm-cause-07`, 0) | "After a request" on one line with "its copy is free that second, and stays", one reading. K1227 and K1232 shown | fine |
| 2 | L11-S02 `crack-cost-cause` (`crack-cause-01`, 1) | K1107 says "for the thief and for each login" | fine |
| 3 | L11-S03 `revoke-window-cause` (`revoke-cause-01`, 120) | K1118 says "the token issuer (the authorization server)" | fine |
| 4 | L12-S08 `warm-or-cold` (case `steady`, all six on Throttled) | K1227 shown | fine |

All rules: exact words, whole after scrolling, words match the board. No console or page errors.

- The ruling's scroll window is 124 px high (rules run to about 90 px), and the fade covers the bottom line until scrolled a little further. All text can be reached.
- K1118's "refresh token" and "access token" are not board words (the board says "renewals"); the card was not opened this time.

Not looked at: other sizes, right answers, the replay, the cards, keyboard use.
