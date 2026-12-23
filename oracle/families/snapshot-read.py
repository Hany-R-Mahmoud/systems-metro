"""Oracle for what A's reads return in PostgreSQL, from rule K513."""
import json
import sys


def solve(case):
    committed = case["start"]
    pending = {}
    snapshot = None
    reads = []
    for event in case["events"]:
        who, do = event["who"], event["do"]
        if do == "write":
            pending[who] = event["value"]
        elif do == "commit":
            committed = pending.pop(who)
        elif do == "rollback":
            pending.pop(who)
        elif do == "read":
            # K513: repeatable read keeps what was committed before the first query.
            if snapshot is None:
                snapshot = committed
            reads.append(snapshot if case["level"] == "repeatable-read" else committed)
    answer = {f"r{n}": value for n, value in enumerate(reads, 1)}
    return {"id": case["id"], "answer": answer, "rules": ["K513"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "snapshot-read", "answers": [solve(c) for c in cases]}))
