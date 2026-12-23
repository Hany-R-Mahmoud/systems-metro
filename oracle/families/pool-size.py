"""Oracle for the smallest pool per kind of call, from rule K915."""
import json
import sys
from fractions import Fraction
from math import ceil


def solve(case):
    spare = 1 + Fraction(case["spare"], 100)
    answer = {k["id"]: ceil(k["rate"] * Fraction(k["ms"], 1000) * spare) for k in case["kinds"]}
    return {"id": case["id"], "answer": answer, "rules": ["K915"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "pool-size", "answers": [solve(c) for c in cases]}))
