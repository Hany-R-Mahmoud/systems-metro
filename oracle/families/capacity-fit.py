"""Oracle for which planned parts are too small, from rules K10 and K1025 to K1028."""
import json
import math
import sys
from fractions import Fraction


def solve(case):
    peak_rate = Fraction(case["users"] * case["requests"], 86400) * case["peak"]
    need = {
        "servers": math.ceil(peak_rate / case["perServer"]),
        "link": peak_rate * case["replyKB"] * 1000 * 8 / 1_000_000,
        "disk": Fraction(case["users"] * case["writeKB"] * 1000 * case["days"] * case["copies"], 10**12),
    }
    plan = case["plan"]
    planned = {"servers": plan["servers"], "link": plan["linkMbps"], "disk": Fraction(plan["diskTB"])}
    answer = [part for part in ("servers", "link", "disk") if planned[part] < need[part]]
    needs = {"servers": need["servers"], "linkMbps": int(need["link"]), "diskGB": int(need["disk"] * 1000)}
    return {"id": case["id"], "answer": answer, "need": needs, "rules": ["K10", "K1025", "K1026", "K1027", "K1028"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "capacity-fit", "answers": [solve(c) for c in cases]}))
