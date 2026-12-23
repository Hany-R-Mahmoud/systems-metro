"""Oracle for how many messages each subscribing group handles, from rules K704 and K705."""
import json
import sys


def solve(case):
    answer = {}
    for service in case["services"]:
        # one copy per group whatever its size, and only what is published after it subscribed
        answer[service["id"]] = sum(1 for n in range(1, case["published"] + 1) if n > service["after"])
    if any(d["id"] == "total" for d in case["dials"]):
        answer["total"] = sum(answer.values())
    return {"id": case["id"], "answer": answer, "rules": ["K704", "K705"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "fanout-count", "answers": [solve(c) for c in cases]}))
