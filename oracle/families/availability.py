"""Oracle for availability of stages in series with redundant copies, rules K7 and K8."""
import json
import sys
from decimal import Decimal, Inexact, getcontext

# Exact arithmetic: fail loudly instead of rounding.
getcontext().prec = 1000
getcontext().traps[Inexact] = True


def plain(value):
    text = format(value, "f")
    return text.rstrip("0").rstrip(".") if "." in text else text


def solve(case):
    total = Decimal(1)
    for stage in case["stages"]:
        down = (1 - Decimal(stage["availability"])) ** stage["copies"]  # K8
        total *= 1 - down  # K7
    return {
        "id": case["id"],
        "availability": plain(total),
        "meetsTarget": total >= Decimal(case["target"]),
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "availability", "answers": [solve(c) for c in cases]}))
