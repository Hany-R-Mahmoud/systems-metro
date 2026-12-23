#!/usr/bin/env python3
"""Writes content/transfer-code.json: the samples and keys that game/src/seq/transfer.js must reproduce."""
import base64
import json
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def canon(payload):
    return json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")


def wrap(data, prefix="SM1-"):
    body = base64.urlsafe_b64encode(data).decode("ascii").rstrip("=")
    return f"{prefix}{body}-{zlib.crc32(data):08x}"


def encode(payload):
    return wrap(canon(payload))


def progress(done=(), best=None, seen=()):
    return {"v": 1, "done": sorted(set(done)), "best": dict(best or {}), "seen": sorted(set(seen))}


def merge(a, b):
    best = dict(a["best"])
    for family, n in b["best"].items():
        best[family] = max(best.get(family, 0), n)
    return progress(a["done"] + b["done"], best, a["seen"] + b["seen"])


def build():
    empty = progress()
    one_step = progress(["L01-S01#0"], seen=["L01-S01"])
    lines = progress(
        ["L01-S01#0", "L04-S05#0", "L04-S05#1", "L13-S08#0"],
        seen=["L01-S01", "L04-S05", "L04-S06", "L13-S08"],
    )
    scored = progress(
        ["L04-S05#0", "L07-S02#0"],
        {"lru-evict": 3, "cache-aside": 9, "rush-hour": 1},
        ["L04-S05", "L07-S02", "L09-S03"],
    )
    other = progress(
        ["L02-S03#0", "L04-S05#0"],
        {"lru-evict": 5, "cache-aside": 2, "ttl-fresh": 4},
        ["L02-S03", "L04-S05"],
    )
    samples = [empty, one_step, lines, scored, other]

    curriculum = json.loads((ROOT / "data/curriculum.json").read_text(encoding="utf-8"))
    stations = {s["id"] for line in curriculum["lines"] for s in line["stations"]}
    used = {i.split("#")[0] for p in samples for i in p["done"] + p["seen"]}
    assert used <= stations, f"unknown station ids: {sorted(used - stations)}"

    good = encode(scored)
    checksum = good[-8:]
    bad_checksum = good[:-8] + ("00000000" if checksum != "00000000" else "11111111")
    rejects = [
        ("wrong checksum", bad_checksum, "checksum", "the checksum does not match the bytes"),
        ("wrong prefix", "SMX-" + good[4:], "prefix", "the code does not start with SM1-"),
        ("another game", wrap(canon({"v": 1, "done": ["S001"], "best": {}, "answers": {}}), "AB1-"), "prefix",
         "a code of a different game"),
        ("empty", "", "prefix", "there is nothing to read"),
        ("truncated", good[:-5], "encoding", "the end is missing, so the checksum is not 8 hex digits"),
        ("wrong shape", encode({"v": 1, "done": "L01-S01#0", "best": {}, "seen": []}), "shape",
         "done is not a list, although the checksum is valid"),
        ("best out of range", encode(progress(best={"lru-evict": 10})), "shape", "best holds integers 1 to 9"),
        ("__proto__ key", wrap(b'{"__proto__":{"done":[]},"best":{},"done":[],"seen":[],"v":1}'), "shape",
         "the payload has a key that is not part of the format"),
        ("__proto__ in best", wrap(b'{"best":{"__proto__":2},"done":[],"seen":[],"v":1}'), "shape",
         "__proto__ is not a family name"),
        ("newer version", encode({"v": 2, "done": [], "best": {}, "seen": []}), "future",
         "made by a newer version of the game"),
    ]

    merged = merge(scored, other)
    return {
        "format": "SM1-<base64url of canonical JSON, no padding>-<crc32 of the JSON bytes, 8 lowercase hex>",
        "canonicalJson": "sorted keys, no spaces, UTF-8",
        "samples": [{"progress": p, "code": encode(p)} for p in samples],
        "mergeRule": "union of done steps and of seen stations; highest best per family",
        "merged": merged,
        "mergedFrom": [samples.index(scored), samples.index(other)],
        "mergedCode": encode(merged),
        "rejects": [{"name": n, "code": c, "error": e, "reason": r} for n, c, e, r in rejects],
    }


if __name__ == "__main__":
    out = ROOT / "content/transfer-code.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(build(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(out)
