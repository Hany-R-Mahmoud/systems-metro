"""Oracle for percentiles and the average, from rules K1004 (average) and K1005 (nearest rank)."""
import json
import math
import sys
from fractions import Fraction


def solve(case):
    ordered = sorted(case["times"])
    answer = {}
    for n in case["percents"]:
        position = math.ceil(Fraction(n, 100) * len(ordered))
        answer[f"p{n}"] = ordered[position - 1]
    mean = Fraction(sum(ordered), len(ordered))
    assert mean.denominator == 1 and mean.numerator % 10 == 0, "average must sit on a dial step"
    answer["mean"] = mean.numerator
    return {"id": case["id"], "answer": answer, "rules": ["K1004", "K1005", "K1006"], "sorted": ordered}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "percentile-read", "answers": [solve(c) for c in cases]}))
