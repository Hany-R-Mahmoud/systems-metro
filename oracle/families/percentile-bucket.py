"""Oracle for the time band that holds a percentile, from rules K1005 and K1007."""
import json
import math
import sys
from fractions import Fraction


def solve(case):
    total = sum(band["count"] for band in case["bands"])
    assert total == case["total"], "the total on the screen must match the bands"
    rank = math.ceil(Fraction(case["percent"]) / 100 * total)
    running, answer = [], None
    for band in case["bands"]:
        running.append((running[-1] if running else 0) + band["count"])
        if answer is None and running[-1] >= rank:
            answer = band["id"]
    return {"id": case["id"], "answer": [answer], "rules": ["K1005", "K1007"], "rank": rank, "running": running}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "percentile-bucket", "answers": [solve(c) for c in cases]}))
