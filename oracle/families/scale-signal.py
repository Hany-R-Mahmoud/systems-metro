"""Oracle for which readings an autoscaler can steer by, from rule K1021."""
import json
import sys
from fractions import Fraction


def solve(case):
    # twice the machines halves it, and twice the load doubles it
    answer = [
        s["id"] for s in case["signals"]
        if Fraction(s["moreMachines"], s["base"]) == Fraction(1, 2) and Fraction(s["moreLoad"], s["base"]) == 2
    ]
    return {"id": case["id"], "answer": answer, "rule": "K1021"}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "scale-signal", "answers": [solve(c) for c in cases]}))
