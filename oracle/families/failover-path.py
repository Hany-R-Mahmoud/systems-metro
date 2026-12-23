"""Oracle for where a request ends up in active-passive failover, from rules K919 and K920."""
import json
import sys


def walk(size, down, marked):
    healthy_as_seen = size - marked
    target = "main" if healthy_as_seen > 0 else "stby"
    alive = down < size if target == "main" else True
    path = ["client", "router", target]
    return path + ["router", "client"] if alive else path


def solve(case):
    parts = [walk(case["size"], r["down"], r["marked"]) for r in case["requests"]]
    return {"id": case["id"], "answer": {"parts": parts}, "rules": ["K919", "K920"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "failover-path", "answers": [solve(c) for c in cases]}))
