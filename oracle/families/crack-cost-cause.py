"""Oracle for crack-cost-cause, from rules K1105, K1106 and K1107.

Every repeat is one hash, for a login and for each guess (K1107). The thief goes
through the word list once per separate salt (K1105, K1106).

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import sys
from fractions import Fraction

BELIEF = "A hash that cannot be reversed is safe however fast it is, so the lowest count will do."
LOWEST, TOP = 1, 100  # thousands of repeats, the ends of the dial


def passes(case):
    if case["salts"] == "each":
        return case["accounts"]
    if case["salts"] == "mixed":
        return case["own"] + 1
    return 1


def right(case, answer):
    value = answer.get("repeats") if isinstance(answer, dict) else None
    if type(value) is not int or not LOWEST <= value <= TOP:
        return False
    repeats = value * 1000
    login_ms = Fraction(repeats, case["serverK"] * 1000) * 1000
    thief_s = Fraction(case["wordsK"] * 1000 * passes(case) * repeats, case["thiefM"] * 1_000_000)
    return login_ms <= case["maxMs"] and thief_s >= case["minMinutes"] * 60


def key_of(case):
    accepts = [{"repeats": n} for n in range(LOWEST, TOP + 1) if right(case, {"repeats": n})]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"repeats": LOWEST}},
        "extremes": [{"repeats": LOWEST}, {"repeats": TOP}],
        "rules": ["K1105", "K1106", "K1107"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "crack-cost-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
