"""Oracle for revoke-window-cause, from rules K1110, K1113 and K1118.

A block stops renewals but not a token already handed out (K1110). The token is
refused from its end time plus the stated clock margin (K1113), and the app gets
a new one with its refresh token as each one ends (K1118).

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import sys

BELIEF = "Signing out ends the token at once, so a long lifetime does no harm."
SHORTEST, LONGEST = 1, 120  # minutes, the ends of the dial


def renewals(case, life):
    count, ends = 0, life
    while ends < case["hours"] * 60:  # one due at the last minute is not made
        count += 1
        ends += life
    return count


def right(case, answer):
    life = answer.get("lifetime") if isinstance(answer, dict) else None
    if type(life) is not int or not SHORTEST <= life <= LONGEST:
        return False
    # Worst case: blocked the moment a token is issued, so its whole life is left.
    return life + case["margin"] <= case["outWithin"] and renewals(case, life) <= case["maxRenewals"]


def key_of(case):
    accepts = [{"lifetime": n} for n in range(SHORTEST, LONGEST + 1) if right(case, {"lifetime": n})]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"lifetime": LONGEST}},
        "extremes": [{"lifetime": SHORTEST}, {"lifetime": LONGEST}],
        "rules": ["K1110", "K1113", "K1118"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "revoke-window-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
