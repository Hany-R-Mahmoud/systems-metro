# L03 review fixes

Applied: all fact findings (K318, four card points, health-route start state, load-cascade ask, two station goals, the 21 listed case notes) and all 10 originality flags. None rejected.

Choices:
- K318 now cites the Azure API gateway page (`azure-api-gateway`, "What is an API gateway?"). The fact review names that section and says it states "reverse proxy". This worker did not open it (no web). The second sentence (move or split services) was verified by the reviewer on the routing page, which stays in `ruleSources`.
- K313 and S05 point 3 word cookies as a header. K314 and the `lb-layer` items agree without changes.
- health-route: the starting state went into the ask ("All three start in rotation."), because the view already has the maximum of 6 facts.
- S08 point 2 says "normally", as K321 does.
- Case ids still name the boundary or mistake. Per the fact review, never render `note` or descriptive ids to the player.

Checks:
- `node tests/d/check.mjs --line L03`: 12 families, 102 cases, 2400 seeds, 8 stations, 0 failures.
- Level 1, seeds 0 to 99, all 12 families (`.logs/level1-l03a.mjs`, `.logs/level1-l03b.mjs`): 0 failures.
- No board was run in a browser.
