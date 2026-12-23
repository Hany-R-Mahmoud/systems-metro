"""Oracle for round robin turns, from rules K304 and K307."""
import itertools
import json
import sys


def solve(case):
    servers = case["servers"]
    turns = itertools.cycle(servers)
    for _ in range(servers.index(case["next"])):
        next(turns)
    # K307: how long a request takes has no say in whose turn it is.
    return {
        "id": case["id"],
        "answer": {r["id"]: next(turns) for r in case["requests"]},
        "rules": ["K304", "K307"],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "rr-turns", "answers": [solve(c) for c in cases]}))
