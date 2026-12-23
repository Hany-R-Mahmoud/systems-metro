"""Oracle for index-pages-cause, from K503, K504 and K505.

K503: without an index every row is checked (all table pages); an index costs
writes. K504: through an index, one page per level, then one page per matching
row. K505: compare the pages each way reads. The case states that each search
takes the way with fewer pages and how many pages each index adds to a write.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import sys
from itertools import combinations

BELIEF = "The searches that run most often are the ones to index."
RULES = ["K503", "K504", "K505"]


def right(case, answer):
    cols = [s["col"] for s in case["searches"]]
    if not isinstance(answer, list) or any(a not in cols for a in answer) or len(set(answer)) != len(answer):
        return False
    scan = -(-case["rows"] // case["perPage"])
    reads = writes = 0
    for s in case["searches"]:
        pages = scan
        if s["col"] in answer:
            pages = min(scan, case["levels"] + s["matches"])
            writes += s["writes"]
        reads += s["runs"] * pages
    return reads <= case["maxReads"] and writes <= case["maxWrites"]


def key_of(case):
    cols = [s["col"] for s in case["searches"]]
    accepts = [list(p) for n in range(len(cols) + 1) for p in combinations(cols, n) if right(case, list(p))]
    taken, room = [], case["maxWrites"]
    for s in sorted(case["searches"], key=lambda s: -s["runs"]):
        if s["writes"] <= room:
            taken.append(s["col"])
            room -= s["writes"]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": [c for c in cols if c in taken]},
        "extremes": [[], cols],
        "rules": RULES,
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "index-pages-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
