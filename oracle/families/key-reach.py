"""Oracle for envelope encryption, from rule K1126."""
import json
import sys


def solve(case):
    event = case["event"]

    def opens(file):
        if event["type"] == "data-key":  # a data key locks one file only
            return file["id"] == event["file"]
        keys = set(file["keys"])
        lost = set(event["keys"])
        if event["type"] == "deleted":
            return bool(keys - lost)  # any remaining wrapping key opens the data key
        return bool(keys & lost)

    answer = {f["id"]: "open" if opens(f) else "shut" for f in case["files"]}
    return {"id": case["id"], "answer": answer, "rule": "K1126"}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "key-reach", "answers": [solve(c) for c in cases]}))
