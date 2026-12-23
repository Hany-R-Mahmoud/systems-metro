"""Oracle for a commit cut off by a crash, from rules K526 to K529."""
import json
import sys

REPLY_MS = 2


def solve(case):
    change, flush_due, page, crash = (case[k] for k in ("changeMs", "flushMs", "pageMs", "crashMs"))
    flush = min(flush_due, page)  # K526: the log reaches disk no later than the data page
    success = flush if case["mode"] == "sync" else change  # K527, K529
    # The second number orders steps due at the same time: the flush comes before the page.
    planned = [(change, 0, "change"), (flush, 1, "flush"), (page, 2, "page"), (success + REPLY_MS, 3, "ok")]
    times = [t for t, _, _ in planned]
    assert crash not in times and success + REPLY_MS not in (flush, page), "order of steps would be unclear"
    done = [step for t, _, step in sorted(planned) if t < crash]
    answer = done + ["crash", "redo", "new" if "flush" in done else "old"]  # K528
    rules = ["K527" if case["mode"] == "sync" else "K529", "K528"]
    if page < flush_due:
        rules.append("K526")
    return {"id": case["id"], "answer": answer, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "wal-commit", "answers": [solve(c) for c in cases]}))
