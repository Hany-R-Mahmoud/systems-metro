"""Oracle for which calls a request waits for, from rules K1209 and K1210."""
import json
import sys


def solve(case):
    # The caller waits only for what it needs to finish its own reply.
    bins = {c["id"]: "wait" if c["gives"] in case["shows"] else "send" for c in case["calls"]}
    return {"id": case["id"], "answer": bins, "rules": ["K1209", "K1210"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "must-wait", "answers": [solve(c) for c in cases]}))
