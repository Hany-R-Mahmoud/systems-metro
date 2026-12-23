"""Oracle for how long a stolen credential outlives a block, from rules K1109, K1110 and K1118."""
import json
import sys


def minutes_left(case):
    if case["kind"] != "token":  # a server record or a block list is checked on every call
        return 0
    # Walk the renewals; one that falls on the block minute is refused.
    ends = case.get("first", 0) + case["life"]
    while ends < case["blockedAt"]:
        ends += case["life"]
    return ends - case["blockedAt"]


def solve(case):
    return {"id": case["id"], "answer": {"minutes": minutes_left(case)}, "rules": ["K1109", "K1110", "K1118"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "revoke-window", "answers": [solve(c) for c in cases]}))
