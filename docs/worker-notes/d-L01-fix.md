# L01 fix round

Applied: every finding in `docs/reviews/facts-L01.md` and `originality-L01.md`.

Choices:
- K121 / S06 point 4: "over UDP" dropped, RFC 9000 not added. The fact review asserts that section 1 says it but
  records no quote or fetch of RFC 9000. To restore it, a reviewer has to open the section and quote it.
  No case or label relied on it.
- K125 is now `simplified` (server accepts early data, EndOfEarlyData left out).
- K129 unchanged: still marked as our interpretation.
- Optional section additions for K102 and K103 not made (both verdicts were OK).
- tls-flight: fact label "resume, saved key" is now "resume, no early data", needed once level 1 offers the early tile.
- transport-pick: case names redrawn from two pools; ids, `lost`, `receivers` and keys are unchanged.

Level 1 (amendment 4): `levels` in each `family.json`. Check: `node .logs/level1.mjs`, then
`node .logs/check-l1.mjs --line L01 --seeds 100`.
