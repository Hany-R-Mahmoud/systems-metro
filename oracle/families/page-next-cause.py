"""Oracle for page-next-cause, from rule K212: offset paging skips rows of the list as it is now.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and, when answers are asked, a verdict on each.
"""
import json
import sys
from itertools import combinations

BELIEF = "A new row on top makes page 2 skip a row, and a deleted row makes it repeat one."


def tiles(case):
    return ["new1", "new2"] + ["r%d" % row for row in case["list"]]


def right(case, marks):
    if not isinstance(marks, list) or len(marks) > case["changes"]:
        return False
    if not all(isinstance(m, str) and m in tiles(case) for m in marks) or len(set(marks)) != len(marks):
        return False
    size, row = case["pageSize"], case["goal"]["row"]
    now = [m for m in marks if m.startswith("new")] + [r for r in case["list"] if "r%d" % r not in marks]
    if row not in now:
        return False
    if case["goal"]["kind"] == "repeat":  # seen on page 1, and on page 2 again
        return row in case["list"][:size] and row in now[size:2 * size]
    return row not in case["list"][:size] and now.index(row) < size  # page 2 starts below it


def key_of(case):
    items = tiles(case)
    accepts = [list(m) for n in range(case["changes"] + 1) for m in combinations(items, n) if right(case, list(m))]
    at, size, row = case["list"].index(case["goal"]["row"]), case["pageSize"], case["goal"]["row"]
    if case["goal"]["kind"] == "repeat":
        belief = ["r%d" % r for r in case["list"] if r != row][: size - at]
    else:
        belief = items[: at - size + 1]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": belief},
        "extremes": [[], items[: case["changes"]]],
        "rule": "K212",
    }


data = json.load(sys.stdin)
cases = data["cases"]
out = {"family": "page-next-cause", "answers": [key_of(case) for case in cases]}
if "answers" in data:
    out["verdicts"] = [right(cases[a["case"]], a["answer"]) for a in data["answers"]]
print(json.dumps(out))
