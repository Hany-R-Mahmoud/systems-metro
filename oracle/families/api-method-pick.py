"""Oracle for picking the method of a resource-style request, from rules K201 to K204."""
import json
import sys

# what the situation asks for -> (method, rule)
BY_KIND = {
    "read": ("get", "K201"),
    "remove": ("delete", "K201"),
    "create-server": ("post", "K202"),  # the server picks the address
    "create-named": ("put", "K203"),  # the caller names the address
    "replace": ("put", "K203"),  # whole new state
    "change": ("patch", "K204"),  # only the changes are sent
}


def solve(case):
    picked = [BY_KIND[s["kind"]] for s in case["situations"]]
    return {
        "id": case["id"],
        "answer": {"parts": [[method] for method, _ in picked]},
        "rules": sorted({rule for _, rule in picked}),
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "api-method-pick", "answers": [solve(c) for c in cases]}))
