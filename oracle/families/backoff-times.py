"""Oracle for when each retry is sent, from rules K907 and K908."""
import json
import sys
from fractions import Fraction


def solve(case):
    now, answer, waits = 0, {}, []
    for retry in range(case["retries"]):
        wait = Fraction(min(case["cap"], case["base"] * 2 ** retry))  # K907
        if case["draws"] is not None:
            wait *= Fraction(case["draws"][retry], 100)  # K908
        assert wait.denominator == 1, "waits must be whole seconds"
        now += wait.numerator
        waits.append(wait.numerator)
        answer["r%d" % (retry + 1)] = now
    rules = ["K907"] if case["draws"] is None else ["K907", "K908"]
    return {"id": case["id"], "answer": answer, "waits": waits, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "backoff-times", "answers": [solve(c) for c in cases]}))
