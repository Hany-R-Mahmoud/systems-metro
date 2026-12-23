"""Oracle for timeout-cut-cause, from rules K904, K905 and K906.

A call is cut off when its wait, network included, goes past the timeout. While the server
hangs, every call holds a thread until the timeout; this counts the waiting calls moment by
moment, with a call that gives up gone before the next one starts.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and, when answers are asked, a verdict on each.
"""
import json
import sys
from collections import deque

BELIEF = "A longer timeout is always safer, because fewer healthy calls get cut off."
DIAL = range(50, 3001, 10)


def most_waiting(timeout, gap):
    held, most = deque(), 0
    for now in range(0, timeout + 2 * gap, gap):
        while held and held[0] + timeout <= now:
            held.popleft()
        held.append(now)
        most = max(most, len(held))
    return most


def meets(case, timeout):
    cut = sum(1 for wait in case["times"] if wait > timeout)
    return cut <= case["goal"]["maxCut"] and most_waiting(timeout, case["gap"]) <= case["goal"]["maxWaiting"]


def right(case, answer):
    if not isinstance(answer, dict):
        return False
    timeout = answer.get("timeout")
    return type(timeout) is int and timeout in DIAL and meets(case, timeout)


def key_of(case):
    good = [{"timeout": t} for t in DIAL if meets(case, t)]
    accepts = good if len(good) <= 50 else [good[0], good[len(good) // 2], good[-1]]
    return {
        "id": case["id"],
        "answer": good[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"timeout": max(case["times"])}},
        "extremes": [{"timeout": DIAL[0]}, {"timeout": DIAL[-1]}],
        "rules": ["K904", "K905", "K906"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
out = {"family": "timeout-cut-cause", "answers": [key_of(case) for case in cases]}
if "answers" in data:
    out["verdicts"] = [right(cases[a["case"]], a["answer"]) for a in data["answers"]]
print(json.dumps(out))
