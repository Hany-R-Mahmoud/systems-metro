"""Oracle for comparing two vector clocks, from rules K808 and K809."""
import json
import sys


def before(a, b):
    return all(x <= y for x, y in zip(a, b)) and any(x < y for x, y in zip(a, b))


def order(a, b):
    if before(a, b):
        return "a-first"
    if before(b, a):
        return "b-first"
    return "concurrent"


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "vector-order", "answers": [
    {"id": c["id"], "answer": {p["id"]: order(p["a"], p["b"]) for p in c["pairs"]}, "rules": ["K808", "K809"]} for c in cases
]}))
