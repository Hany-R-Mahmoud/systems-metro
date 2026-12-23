"""Oracle for a function's monthly bill, from rule K1229."""
import json
import sys
from fractions import Fraction


def solve(case):
    requests = case["millions"] * 1_000_000
    gb_seconds = requests * Fraction(case["ms"], 1000) * Fraction(case["memoryMb"], 1024)
    thousands = gb_seconds / 1000
    run = thousands * case["centsPerThousandGbS"]
    per_request = case["millions"] * case["centsPerMillion"]
    if thousands.denominator != 1:
        raise ValueError("GB-seconds are not whole thousands")
    cents = int(run + per_request)
    dollars = "%d.%02d" % divmod(cents, 100)
    return {"id": case["id"], "answer": {"gbThousands": int(thousands), "dollars": dollars},
            "rule": "K1229", "runCents": int(run), "requestCents": per_request}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "function-bill", "answers": [solve(c) for c in cases]}))
