"""Oracle for the steps of a rolling update and its undo, from rules K1017 and K1018."""
import json
import sys


def roll(total, extra, missing, toward, away):
    """Run `total` copies across, one batch at a time, never past either limit."""
    steps, moved = [], 0
    while moved < total:
        if extra:  # no copy may be missing: start, wait, then stop
            n = min(extra, total - moved)
            steps += [f"add-{toward}", "ready", f"drop-{away}"]
        else:  # no extra copy may run: stop, start, wait
            n = min(missing, total - moved)
            steps += [f"drop-{away}", f"add-{toward}", "ready"]
        moved += n
    return steps


def solve(case):
    copies, extra, missing, bad = case["copies"], case["extra"], case["missing"], case["badAfter"]
    size = extra or missing
    if bad is None:
        return {"id": case["id"], "answer": roll(copies, extra, missing, "new", "old"), "rule": "K1017"}
    done = bad * size
    assert done < copies
    answer = roll(done, extra, missing, "new", "old") + roll(done, extra, missing, "old", "new")
    assert len(answer) <= 12, "at most 12 steps, so no undo after a third batch"
    return {"id": case["id"], "answer": answer, "rules": ["K1017", "K1018"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "rolling-batches", "answers": [solve(c) for c in cases]}))
