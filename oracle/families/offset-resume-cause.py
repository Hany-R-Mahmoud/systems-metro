"""Oracle for offset-resume-cause, from rules K706, K707 and K715.

A save before a record's work stores the offset past it; so does a save after it. A consumer that
dies during a record is replaced by one that starts at the saved offset. Work cut off is not done.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and, when answers are asked, a verdict on each.
"""
import json
import sys
from itertools import combinations

BELIEF = "Saving before a record is worked on is the safe way to keep it from running twice."


def right(case, answer):
    if not isinstance(answer, dict) or not isinstance(answer.get("parts"), list) or len(answer["parts"]) != 2:
        return False
    numbers = [r["n"] for r in case["records"]]
    pay = {r["n"] for r in case["records"] if r["kind"] == "pay"}
    trays = []
    for tray in answer["parts"]:
        if not isinstance(tray, list) or len(set(map(str, tray))) != len(tray):
            return False
        if any(item not in [f"r{n}" for n in numbers] for item in tray):
            return False
        trays.append({int(item[1:]) for item in tray})
    before, after = trays
    if len(before) + len(after) > case["limits"]["saves"]:
        return False
    for dies_on in numbers:
        saved = case["saved"]
        done = []
        for n in numbers:
            if n in before:
                saved = max(saved, n + 1)
            if n == dies_on:
                break
            done.append(n)
            if n in after:
                saved = max(saved, n + 1)
        second_life = {n for n in numbers if n >= saved}
        if any(n not in done and n not in second_life for n in numbers):
            return False
        twice = [n for n in done if n in second_life]
        if len(twice) > case["goal"]["redo"] or pay & set(twice):
            return False
    return True


def key_of(case):
    ids = [f"r{r['n']}" for r in case["records"]]
    limit = case["limits"]["saves"]
    spots = [(tray, i) for tray in (0, 1) for i in ids]
    accepts = []
    for size in range(limit + 1):
        for pick in combinations(spots, size):
            answer = {"parts": [[i for t, i in pick if t == 0], [i for t, i in pick if t == 1]]}
            if right(case, answer):
                accepts.append(answer)
    accepts.sort(key=lambda a: [[int(i[1:]) for i in tray] for tray in a["parts"]])
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"parts": [accepts[0]["parts"][1], []]}},
        "extremes": [{"parts": [[], []]}, {"parts": [[], ids[:limit]]}],
        "rule": "K715",
    }


data = json.load(sys.stdin)
cases = data["cases"]
out = {"family": "offset-resume-cause", "answers": [key_of(case) for case in cases]}
if "answers" in data:
    out["verdicts"] = [right(cases[a["case"]], a["answer"]) for a in data["answers"]]
print(json.dumps(out))
