"""Oracle for error-budget-cause, from K1009 and K1010.

K1009: the budget is 100 percent minus the objective, taken of all requests.
K1010: an objective is met while the good share is at or above it.
The dial runs from 98.00 to 99.99 percent in steps of 0.01. Each outage is judged
alone: the objective must be met after A's failures and missed after B's.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import re
import sys

BELIEF = "A budget that is used exactly up already breaks the objective."
DIAL = range(9800, 10000)  # hundredths of a percent


def text(value):
    return "%d.%02d" % divmod(value, 100)


def total(case):
    return case["perDay"] * case["days"] if case["daily"] else case["requests"]


def is_met(case, objective, failed):
    n = total(case)
    return (n - failed) * 10000 >= objective * n


def right(case, answer):
    value = answer.get("target") if isinstance(answer, dict) else None
    if not isinstance(value, str) or not re.fullmatch(r"\d\d\.\d\d", value):
        return False
    objective = int(value.replace(".", ""))
    return objective in DIAL and is_met(case, objective, case["mustFit"]) and not is_met(case, objective, case["mustBreak"])


def key_of(case):
    n = total(case)
    accepts = [{"target": text(t)} for t in DIAL if right(case, {"target": text(t)})]
    used_up = [t for t in DIAL if (n - case["mustBreak"]) * 10000 == t * n]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"target": text(used_up[0])}},
        "extremes": [{"target": "98.00"}, {"target": "99.99"}],
        "rules": ["K1009", "K1010"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "error-budget-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
