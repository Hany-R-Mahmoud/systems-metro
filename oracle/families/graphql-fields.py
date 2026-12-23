"""Oracle for the fields a GraphQL query names, from rules K223 and K224."""
import json
import sys

SCHEMAS = {
    "order": "id total status buyer buyer.name buyer.email items items.title items.price",
    "book": "title year pages author author.name author.city reviews reviews.stars reviews.text",
    "trip": "date fare distance driver driver.name driver.rating stops stops.city stops.time",
}


def solve(case):
    root = case["schema"]
    paths = [root] + [f"{root}.{field}" for field in SCHEMAS[root].split()]
    # A value is named, and so is every object on the way to it; nothing else is asked for.
    named = [p for p in paths if any(w == p or w.startswith(p + ".") for w in case["wanted"])]
    return {"id": case["id"], "answer": [p.replace(".", "-") for p in named], "rules": ["K223", "K224"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "graphql-fields", "answers": [solve(c) for c in cases]}))
