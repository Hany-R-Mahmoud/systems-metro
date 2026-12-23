"""Oracle for what a lookup reads, from rules K504 (B-tree), K520 and K521 (LSM)."""
import json
import sys


def btree(case):
    key = case["key"]
    read = []
    for level in ("root", "in", "lf"):
        hit = [p for p in case["pages"] if p["tile"].startswith(level) and p["lo"] <= key <= p["hi"]]
        assert len(hit) == 1, "one page per level holds the key"
        read.append(hit[0]["tile"])
    return read, ["K504"]


def lsm(case):
    key = case["key"]
    read = ["mem"]
    if key not in case["memtable"]:
        for f in case["files"]:  # newest first
            if f["filter"] == "no":
                assert key not in f["keys"] + f["deleted"], "a filter never denies a key it has"
                continue
            read.append(f["tile"])
            if key in f["keys"] or key in f["deleted"]:
                break
    return read, ["K520", "K521"]


def solve(case):
    read, rules = btree(case) if case["engine"] == "btree" else lsm(case)
    return {"id": case["id"], "answer": {"parts": [read]}, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "engine-read", "answers": [solve(c) for c in cases]}))
