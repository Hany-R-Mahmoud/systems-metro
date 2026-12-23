"""Oracle for least-conn-cause, from rule K306: a new request goes to the server with the fewest open
connections; closing lowers a count. The cases have no ties, so a request that would meet one fails.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and, when answers are asked, a verdict on each.
"""
import json
import sys
from itertools import product

BELIEF = "The next request goes to the server that closed a connection last."


def right(case, answer):
    if not isinstance(answer, dict):
        return False
    open_now = {}
    closed = 0
    for server in case["servers"]:
        count = answer.get(server["id"])
        if type(count) is not int or not 0 <= count <= server["open"]:
            return False
        closed += count
        open_now[server["id"]] = server["open"] - count
    if closed > case["budget"]:
        return False
    target = case["target"]
    for _ in range(case["requests"]):
        if any(open_now[other] <= open_now[target] for other in open_now if other != target):
            return False
        open_now[target] += 1
    return True


def key_of(case):
    ids = [server["id"] for server in case["servers"]]
    ranges = [range(server["open"] + 1) for server in case["servers"]]
    accepts = [dict(zip(ids, c)) for c in product(*ranges) if right(case, dict(zip(ids, c)))]
    nothing = dict.fromkeys(ids, 0)
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {**nothing, case["target"]: 1}},
        "extremes": [nothing, {server["id"]: server["open"] for server in case["servers"]}],
        "rule": "K306",
    }


data = json.load(sys.stdin)
cases = data["cases"]
out = {"family": "least-conn-cause", "answers": [key_of(case) for case in cases]}
if "answers" in data:
    out["verdicts"] = [right(cases[a["case"]], a["answer"]) for a in data["answers"]]
print(json.dumps(out))
