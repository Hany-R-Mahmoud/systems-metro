"""Oracle for good events, from rule K1008: what makes a request good is stated in advance."""
import json
import sys


def solve(case):
    limits = {limit["name"]: limit["ms"] for limit in case["limits"]}
    good = []
    for item in case["items"]:
        limit = limits["Good " + item["route"]] if case["split"] else limits["Good means"]
        # Good: no server error (500 or 503), and the stated time or less.
        if item["status"] not in (500, 503) and item["ms"] <= limit:
            good.append(item["id"])
    return {"id": case["id"], "answer": good, "rules": ["K1008"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "good-events", "answers": [solve(c) for c in cases]}))
