# Cause steps played: L1112 (L11-S02, L11-S03, L12-S08)

Status: done. Looked and reported only; nothing fixed.

Note on the brief: in L11-S02 and L11-S03 the cause step is the **third** step, not the second. The third was played. L12-S08's cause step is the second.

## Can a new player tell (390x844, written before reading `expected.json`)
| Step | Given | Asked | What a press does | Verdict |
| --- | --- | --- | --- | --- |
| L11-S02 cause (`crack-cause-01`) | Yes: six facts and a four-box drawing | Yes: set repeats, two limits | Slider "Repeats, thousands", Run | yes |
| L11-S03 cause (`revoke-cause-01`) | Yes: five facts | Yes: set lifetime, two limits | Slider "Token lifetime" (min), Run | yes |
| L12-S08 cause (`warm-cause-07`) | Mostly: "A copy that ends is free that second, and stays" reads two ways | Yes | Slider "Kept started", Run | mostly |

## Ruling outcome sentences
Seen for a wrong and a right answer at both sizes on all three: shown whole without scrolling, readable, true against `solve.js`, same numbers and units as the board and replay.

| Step | Wrong | Right (new case after Retry) |
| --- | --- | --- |
| L11-S02 (answer 1, then 25) | "A login takes 10 ms, 300 ms allowed." "The thief needs 1 min, at least 20 min asked." | "A login takes 250 ms, 330 ms allowed." "The thief needs 9 min 22 s, at least 6 min asked." |
| L11-S03 (120, then 78) | "A blocked user is out in 120 min at worst, 20 min allowed." "3 renewals in 8 h, 40 allowed." | "A blocked user is out in 80 min at worst, 86 min allowed." "18 renewals in 24 h, 19 allowed." |
| L12-S08 (0, then 2) | "4 cold starts, 1 allowed." "Kept copies cost 0 cents, 12 allowed." | "0 cold starts, none allowed." "Kept copies cost 4 cents, 4 allowed." |

## Longest thief time (L11-S02, 390x844, replay)
- Shipped cases: `crack-cause-02`, 99 repeats, badge "247 min 30 s". Generated retry cases: `crack-cost-cause-seed-89`, 97 repeats, badge "3233 min 20 s".
- Both badges: whole, one line, overlap nothing (label "Thief's copy" ends 1 px above the badge).
- Opened on `tests/b/page.html?real=1&replay=1`; the seed case was added to `cases.json` by request interception.

## Lead D (words, cases, `judge`)
None (the brief puts faults in these three under Lead C).

## Lead B (templates, board, replay drawing)
None.

## Lead A (shell, ruling sheet)
None.

## Lead C
| Station | Size | What was seen | Case | Weight |
| --- | --- | --- | --- | --- |
| L11-S03 | both | Ruling rule: "With a refresh token the app can ask the authorization server for a new access token...". The card and board never explain refresh token, access token or authorization server; the board says "Token issuer" and "renewals". | `revoke-cause-01` and seed | confusing |
| L12-S08 | both | "A copy that ends \| is free that second, and stays". "Ends" means finishes a request here, but the card says "every running copy is shut down in the end", so it can read as shut down, then "stays". | `warm-cause-07` | confusing |
| L12-S08 | both | Ruling rules say "execution environment" and "provisioned concurrency"; card, ask, board and replay say "copy" and "kept started". Neither term is explained. | `warm-cause-07` | confusing |
| L11-S02 | both | Rule says "for the attacker and for each login"; ask, board, replay and outcome sentences say "thief". | `crack-cause-01` | small |
| L11-S02 | both | "try all words on all accounts" and "each account has its own" with "Accounts 1". | `crack-cause-01` | small |
| L11-S02 | 390 | At the longest time the replay line wraps with "min" alone: "The thief needs 3233 min 20 s: at least 66 / min". | seed 89 | small |
| L11-S03 | both | Replay limit has no unit: "Blocked user is out in 120 min: over 20", "within 86". The ruling says "20 min allowed". | `revoke-cause-01` and seed | small |
| L12-S08 | both | Zero cold starts is written three ways: "no cold start" (ask), "Cold starts at most 0" (fact), "none allowed" (ruling). | seed 3099400715 | small |
| L12-S08 | both | Last replay line "4 cold starts, 0 cents for kept copies" says neither over nor within, and no box gets a tick or cross. The L11 replays do both. | `warm-cause-07` | small |
| L12-S08 | both | Replay wording: badge "4 cold" (cold what); "At 8 s a free copy takes it" and "a new one starts cold" never name the request or copy they mean. | `warm-cause-07` | small |
| all three | both | Replay frames move on by themselves after about 0.5 to 0.8 s (L11 replays end in about 1.7 s). Hard to read at first sight; the ruling repeats the outcome. Shared replay behaviour, probably game-wide. | all | small |

## Replay and ruling answers
- L11-S02, L11-S03: the replay shows the failing number with a cross on the box that failed, and a tick on the one that held.
- L12-S08: the replay shows 4 cold starts building up, without a verdict mark (see table).
- Next worked: L11 goes to the line screen, L12 to the next step.

## How it was run
- `index.html?seed=1&hook=1`, Playwright Chromium, own static server on a free port (closed by each script). Arrived with `__sm.jump`; the ask screens were also reached by passing earlier steps with `__sm.finish()` and Next.
- Answers set on the board's slider (value filled by script), Run, Retry and Next pressed as buttons.
- No console or page errors. No page scroll, clipped or covered text, or target under 44 px seen.
- Scripts are in `.logs/`.

## Not played
- The second steps of L11-S02 and L11-S03 (`crack-cost`, `revoke-window`): ask screen only, not cause steps.
- Keyboard only, reduced motion in the real game, the "Step" and "Skip" buttons, sizes other than the two.
- At 1280x800 the ask screen was not judged separately from the replay and ruling screens.

## After the fixes (merge `0ee1c1f`)
Seen on `tests/b/page.html?real=1` at 390x844 and 1280x800: `warm-cause-07` (0, then 3), `warm-cause-06` (no cold start allowed; 10, then 2), `revoke-cause-01` (120, then 12), `warm-or-cold` case `plain` (board only). The card was seen in the real game with the source `L11-S03.json` served in place of the built one.

| # | Point | Now |
| --- | --- | --- |
| 1 | L11-S03 refresh token never explained | fixed: the new card point reads well and fits at both sizes (at 390 it is on the second page, behind "More"). Rule K1118 read in source only |
| 2 | L12-S08 "A copy that ends" | fixed |
| 3 | L12-S08 "execution environment", "provisioned concurrency" | fixed, read in source only; K1232 keeps "(provisioned concurrency)" after the plain words |
| 4 | L11-S02 "attacker" and "thief" | fixed, K1107 read in source only |
| 5 | L11-S02 "all accounts" with "Accounts 1" | left |
| 6 | L11-S02 "min" alone on the longest replay line | left (not looked at again) |
| 7 | L11-S03 replay limit without unit | fixed: "over 20 min", "within 20 min" |
| 8 | L12-S08 zero cold starts written several ways | better: fact and ruling note say "none allowed"; the ask says "no cold start", the replay "0 cold starts: within 0" |
| 9 | L12-S08 last replay line has no verdict | fixed: over or within for both, tick or cross on Platform and Copies |
| 10 | L12-S08 replay wording | better: the request is named; the badge still says "4 cold" |
| 11 | Replay frames move fast | left |

Replay lines were whole, and no tick or cross overlapped a badge, a count or a name. No page errors.

New, both small:
- Lead C, L12-S08 cause, 390: the fact label "A copy that finishes" wraps into a narrow column beside its two-line value. Whole, but awkward. The call step's shorter fact fits on one line.
- Lead B, L11-S03 card diagram (not looked at before, so it may not come from the fixes): no link names at 1280; at 390 "ID or token" and "look up ID" show, "issues token" does not.

Not seen: the ruling sheet with the new rule texts (needs built content).
