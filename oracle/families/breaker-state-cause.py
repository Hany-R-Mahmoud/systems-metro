"""Oracle for breaker-state-cause, from rules K911 and K912.

While closed, the breaker tallies failures, and each time window starts the tally at zero. The
failure that brings a window's tally to the limit opens it. The blip and the outage are two
separate runs.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and, when answers are asked, a verdict on each.
"""
import json
import sys
from collections import Counter

BELIEF = "The limit has to be higher than all the blip's failures put together."
DIAL = range(1, 11)


def opening_failure(case, times, limit):
    """Which failure of the run opens the breaker, counted from 1, or None."""
    tally = Counter()
    for number, at in enumerate(times, 1):
        tally[at // case["window"]] += 1
        if tally[at // case["window"]] == limit:
            return number
    return None


def meets(case, limit):
    outage = opening_failure(case, case["outage"], limit)
    return (opening_failure(case, case["blip"], limit) is None
            and outage is not None and outage <= case["goal"]["openBy"])


def right(case, answer):
    if not isinstance(answer, dict):
        return False
    limit = answer.get("limit")
    return type(limit) is int and limit in DIAL and meets(case, limit)


def key_of(case):
    good = [{"limit": n} for n in DIAL if meets(case, n)]
    return {
        "id": case["id"],
        "answer": good[0],
        "accepts": good,
        "belief": {"text": BELIEF, "answer": {"limit": len(case["blip"]) + 1}},
        "extremes": [{"limit": DIAL[0]}, {"limit": DIAL[-1]}],
        "rules": ["K911", "K912"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
out = {"family": "breaker-state-cause", "answers": [key_of(case) for case in cases]}
if "answers" in data:
    out["verdicts"] = [right(cases[a["case"]], a["answer"]) for a in data["answers"]]
print(json.dumps(out))
