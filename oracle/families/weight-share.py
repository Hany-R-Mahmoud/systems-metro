"""Oracle for weighted shares of requests, from rule K305."""
import json
import sys
from fractions import Fraction


def solve(case):
    total = sum(s["weight"] for s in case["servers"])
    answer = {}
    for server in case["servers"]:
        share = Fraction(server["weight"], total) * case["requests"]
        assert share.denominator == 1, "requests must be whole cycles"
        answer[server["id"]] = share.numerator
    return {"id": case["id"], "answer": answer, "rules": ["K305"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "weight-share", "answers": [solve(c) for c in cases]}))
