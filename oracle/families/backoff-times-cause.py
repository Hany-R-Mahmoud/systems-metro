"""Oracle for backoff-times-cause, from rules K907 and K910.

The first try is at 0 s. A try fails at once while the service is down, and the wait before the
next one doubles each time, up to the cap. The caller stops at its first good try or when its
tries are used up.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and, when answers are asked, a verdict on each.
"""
import json
import sys

BELIEF = "A short first wait with every allowed try is always the safest choice."
TRIES = range(1, 9)
WAITS = range(0, 11)


def good_try(case, tries, first):
    now, wait = 0, first
    for _ in range(tries):
        if now >= case["outage"]:
            return now
        now += min(wait, case["cap"])
        wait *= 2
    return None


def meets(case, tries, first):
    at = good_try(case, tries, first)
    return tries <= case["goal"]["maxTries"] and at is not None and at <= case["goal"]["deadline"]


def right(case, answer):
    if not isinstance(answer, dict):
        return False
    tries, first = answer.get("tries"), answer.get("firstWait")
    if type(tries) is not int or type(first) is not int or tries not in TRIES or first not in WAITS:
        return False
    return meets(case, tries, first)


def key_of(case):
    good = [{"tries": n, "firstWait": w} for w in WAITS for n in TRIES if meets(case, n, w)]
    return {
        "id": case["id"],
        "answer": good[0],
        "accepts": good,
        "belief": {"text": BELIEF, "answer": {"tries": case["goal"]["maxTries"], "firstWait": 1}},
        "extremes": [{"tries": 1, "firstWait": 0}, {"tries": 8, "firstWait": 10}],
        "rules": ["K907", "K910"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
out = {"family": "backoff-times-cause", "answers": [key_of(case) for case in cases]}
if "answers" in data:
    out["verdicts"] = [right(cases[a["case"]], a["answer"]) for a in data["answers"]]
print(json.dumps(out))
