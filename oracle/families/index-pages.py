"""Oracle for pages read with and without an index, from rules K503 to K505."""
import json
import sys


def solve(case):
    # K503: without the index every table page is read; a part-filled page still counts.
    full, rest = divmod(case["rows"], case["rowsPerPage"])
    scan = full + (1 if rest else 0)
    # K504: one index page per level, then one table page per match.
    index = case["levels"] + case["matches"]
    # K505: the index pays only when it reads fewer pages.
    return {
        "id": case["id"],
        "answer": {"parts": [{"scan": scan, "index": index}], "flags": {"fewer": index < scan}},
        "rules": ["K503", "K504", "K505"],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "index-pages", "answers": [solve(c) for c in cases]}))
