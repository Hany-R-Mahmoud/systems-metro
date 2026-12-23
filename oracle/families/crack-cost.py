"""Oracle for the cost of guessing a word list, from rules K1106 and K1107."""
import json
import sys
from fractions import Fraction


def whole(value):
    assert value.denominator == 1, "not a whole number"
    return value.numerator


def solve(case):
    # One pass over the list per separate salt; a shared salt or none needs a single pass.
    if case["salts"] == "each":
        passes = case["accounts"]
    elif case["salts"] == "mixed":
        passes = case["own"] + 1
    else:
        passes = 1
    hashes = case["words"] * passes
    answer = {
        "thousands": whole(Fraction(hashes, 1000)),
        "minutes": whole(Fraction(hashes, case["rate"] * 60)),
    }
    return {"id": case["id"], "answer": answer, "rules": ["K1106", "K1107"], "hashes": hashes}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "crack-cost", "answers": [solve(c) for c in cases]}))
