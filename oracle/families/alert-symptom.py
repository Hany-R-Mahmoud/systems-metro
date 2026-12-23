"""Oracle for which findings page a person, from rules K1014 and K1015."""
import json
import sys


def solve(case):
    # K1015: users hurt now, or certain to be very soon, pages; everything else waits.
    answer = {i["id"]: "page" if i["harm"] in ("now", "soon") else "wait" for i in case["items"]}
    return {"id": case["id"], "answer": answer, "rule": "K1015"}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "alert-symptom", "answers": [solve(c) for c in cases]}))
