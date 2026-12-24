"""Oracle for alert-timer-cause, from K1014 to K1016.

K1016: the alert fires at a check once the reading has been above the limit at
every check for the whole wait, counted from the first such check; one check a
minute, so the check and the `wait` checks before it are all above the limit.
K1014 and K1015: the page is for what users suffer, here the outage the case
names. Right: the alert fires in the outage by the deadline and nowhere else.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import sys

BELIEF = "A higher limit is enough to keep a short spike from paging, so the page needs no wait."
RULES = ["K1016", "K1014", "K1015"]


def right(case, answer):
    if not isinstance(answer, dict):
        return False
    limit, wait = answer.get("limit"), answer.get("wait")
    if type(limit) is not int or type(wait) is not int or not (1 <= limit <= 20 and 0 <= wait <= 8):
        return False
    readings = case["readings"]
    first, last = case["outage"]
    fired = [check for check in range(wait + 1, len(readings) + 1)
             if min(readings[check - wait - 1:check]) > limit]
    return bool(fired) and fired[0] <= case["by"] and all(first <= check <= last for check in fired)


def key_of(case):
    accepts = [{"limit": limit, "wait": wait} for limit in range(1, 21) for wait in range(9)
               if right(case, {"limit": limit, "wait": wait})]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"limit": 10, "wait": 0}},
        "extremes": [{"limit": 1, "wait": 0}, {"limit": 20, "wait": 8}],
        "rules": RULES,
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "alert-timer-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
