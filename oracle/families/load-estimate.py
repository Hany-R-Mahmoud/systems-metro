"""Oracle for a capacity estimate, from rules K1025, K1026, K1027 and K1028."""
import json
import sys
from fractions import Fraction


def solve(case):
    scaled = "accounts" in case  # accounts and an active share, storage asked in TB
    users = Fraction(case["accounts"] * case["activePct"], 100) if scaled else Fraction(case["users"])
    peak_rate = users * case["requests"] / 86400 * case["peak"]
    mbps = peak_rate * case["replyKB"] * 1000 * 8 / 1_000_000
    gb = users * case["writeKB"] * 1000 * case["days"] * case["copies"] / 1_000_000_000
    assert peak_rate.denominator == mbps.denominator == gb.denominator == 1
    storage = int(gb)
    if scaled:
        tenths = gb / 100
        assert tenths.denominator == 1
        storage = f"{int(tenths) // 10}.{int(tenths) % 10}"
    answer = {"peakRate": int(peak_rate), "mbps": int(mbps), "storage": storage}
    return {"id": case["id"], "answer": answer, "rules": ["K1025", "K1026", "K1027", "K1028"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "load-estimate", "answers": [solve(c) for c in cases]}))
