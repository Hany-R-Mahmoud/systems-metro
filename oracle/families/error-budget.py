"""Oracle for the error budget, from rules K1009 (budget) and K1010 (met at the objective or above)."""
import json
import sys
from fractions import Fraction


def solve(case):
    requests = case["perDay"] * case["days"] if case["daily"] else case["requests"]
    budget = (100 - Fraction(case["target"])) / 100 * requests
    assert budget.denominator == 1, "the budget must be whole requests"
    budget = budget.numerator
    failed = case["failed"]
    # Using the budget exactly still meets the objective; one more misses it.
    core = {"budget": budget, "more": max(0, budget - failed)}
    return {
        "id": case["id"],
        "answer": {"parts": [core], "flags": {"missed": failed > budget}},
        "rules": ["K1009", "K1010"],
        "requests": requests,
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "error-budget", "answers": [solve(c) for c in cases]}))
