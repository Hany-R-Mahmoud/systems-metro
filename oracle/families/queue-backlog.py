"""Oracle for a growing request line, from rules K301 and K302."""
import json
import sys
from fractions import Fraction


def number(value):
    return value.numerator if value.denominator == 1 else str(value)


def solve(case):
    # K301: the line starts empty and grows by arrivals minus capacity each second.
    # A calm period, when there is one, comes first and leaves the line empty.
    backlog = 0
    for period in (case.get("quiet"), case):
        if period:
            backlog += max(0, period["arrivals"] - case["capacity"]) * period["seconds"]
    # K302: a newcomer waits for the whole line, served at the capacity.
    wait = Fraction(backlog, case["capacity"])
    return {
        "id": case["id"],
        "answer": {"backlog": backlog, "waitSeconds": number(wait)},
        "rules": ["K301", "K302"],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "queue-backlog", "answers": [solve(c) for c in cases]}))
