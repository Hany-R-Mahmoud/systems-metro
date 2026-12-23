"""Oracle for warm-or-cold-cause, from rules K1227 and K1232.

A free copy is reused, else a new one starts (cold). Copies kept started wait for no
start and are paid for while kept, busy or idle. Idle copies stay for the run, so a
copy is started cold only when more requests overlap than there are copies.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import sys

BELIEF = "A free copy is always there, so none has to be kept started."
MOST = 10  # the dial's end


def peak(case):
    # Requests still running when each one arrives, itself included; one that ends at t is done.
    seen = case["arrivals"]
    return max(sum(1 for a in seen[: i + 1] if a + case["durationS"] > t) for i, t in enumerate(seen))


def fits(case, kept):
    cold = max(0, peak(case) - kept)
    return cold <= case["maxCold"] and kept * case["centsEach"] <= case["budgetCents"]


def right(case, answer):
    kept = answer.get("kept") if isinstance(answer, dict) else None
    return type(kept) is int and 0 <= kept <= MOST and fits(case, kept)


def key_of(case):
    accepts = [{"kept": k} for k in range(MOST + 1) if fits(case, k)]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"kept": 0}},
        "extremes": [{"kept": 0}, {"kept": MOST}],
        "rules": ["K1227", "K1232"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "warm-or-cold-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
