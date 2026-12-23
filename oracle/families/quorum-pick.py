"""Oracle for read and write counts, from rules K619, K620 and K621."""
import json
import sys


def solve(case):
    times = case["copies"]
    n = len(times)

    def in_time(count, limit):
        # the operation ends with its count-th fastest reply
        up = sorted(t for t in times if t is not None)
        return count <= len(up) and (limit is None or up[count - 1] <= limit)

    pairs = [
        (r, w)
        for r in range(1, n + 1)
        for w in range(1, n + 1)
        if r + w > n and in_time(r, case["readLimit"]) and in_time(w, case["writeLimit"])
    ]
    assert pairs, "no pair works"
    busy = 0 if case["busy"] == "reads" else 1
    r, w = min(pairs, key=lambda p: (p[busy], p[1 - busy]))
    assert r > 1 and w > 1, "a count of 1 sits on the dial start"
    return {"id": case["id"], "answer": {"r": r, "w": w}, "rules": ["K619", "K620", "K621"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "quorum-pick", "answers": [solve(c) for c in cases]}))
