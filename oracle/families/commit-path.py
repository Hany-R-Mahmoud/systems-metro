"""Oracle for the walk of a write until OK, from rules K605, K606 and K607."""
import json
import sys


def solve(case):
    if case["mode"] == "async":
        walk, waited, rules = ["client", "leader", "client"], None, ["K605"]
    else:
        connected = [f for f in case["priority"] if f not in case["down"]]
        waited = connected[0]  # K607: the highest listed one that is connected
        walk = ["client", "leader", waited, "leader", "client"]
        rules = ["K606", "K607"]
    return {"id": case["id"], "answer": walk, "rules": rules, "follower": waited}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "commit-path", "answers": [solve(c) for c in cases]}))
