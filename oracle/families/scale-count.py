"""Oracle for the machine count an autoscaler asks for, from rules K1022, K1023 and K1029."""
import json
import math
import sys
from fractions import Fraction


def solve(case):
    machines = case["machines"]
    proposals = []
    for s in case["signals"]:
        ratio = Fraction(s["now"], s["target"])
        proposals.append(machines if abs(ratio - 1) <= Fraction(1, 10) else math.ceil(machines * ratio))
    wanted = min(case["max"], max(case["min"], max(proposals)))
    return {"id": case["id"], "answer": {"wanted": wanted}, "proposals": proposals, "rules": ["K1022", "K1023", "K1029"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "scale-count", "answers": [solve(c) for c in cases]}))
