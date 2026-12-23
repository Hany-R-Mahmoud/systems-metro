Goal: one fix round for line 11, from three reviews. Read `docs/briefs/c-lines.md` and `docs/briefs/d-fix.md` first and follow them; this file adds the lead's decisions, which win.
Files you own, as well as those in `d-fix.md`: `tests/d/answers/` of the families of this line.
Reviews: `docs/reviews/facts-L11.md`, `docs/reviews/originality-L11.md`, `docs/reviews/boards-L11.md`.
Lead's decisions:
1. Apply every finding of the fact review as written there, the new source for K1108 included; the reviewer opened it.
2. Apply all 8 originality flags. Where a sentence is also in the fact review, the new sentence must satisfy both.
3. K1121 and S06 point 4 must agree with `id-carried` and `id-both-carried`: a detail already in the ID token needs no UserInfo call.
4. K1128 and S08 point 3: check that no text in the `attack-stop` pool relies on a place that ordinary escaping does not cover. Reword one that does.
5. K1130: `csrf-lands` already shows `Secure` with None. Keep it.
6. Board findings: apply those whose fix is in the family's own files. For a cause in a template or the board, change nothing and list it in your notes under "For lead B".
7. `grant-trim`: at most 8 grants in every written and generated case, at both levels, so every card is in sight on the phone.
8. `attack-stop`: at most five attacks in written cases and at level 1, for the same reason; every bin still has at least one. `levels` says what level 1 still tightens.
9. `key-reach`: join the keys with ", " and use the fact wording of the fact review.
10. Item order: no written case and no generated case lists its items grouped or alternating by answer. Check it over seeds 0 to 199 for every `sort` and `mark` family of the line.
Also run seeds 0 to 99 at level 1 against the oracle for each family you changed.
Step cap about 100 tool calls.
