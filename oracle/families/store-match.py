"""Oracle for the store family that fits an access pattern, from rules K522 to K525."""
import json
import sys

RULE = {"kv": "K522", "doc": "K523", "col": "K524", "graph": "K525"}
BIN = {
    # Whole value, reached only by a known key (K522).
    "Each session is read and saved whole, found only by its session id.": "kv",
    "One value per switch name. Nothing is ever searched inside a value.": "kv",
    "A cart is fetched and saved whole by its cart id, never queried inside.": "kv",
    "A short code is looked up to get its one web address.": "kv",
    # Nested or differing fields, searched by those fields (K523).
    "Products have differing nested fields, and shoppers search by several.": "doc",
    "Each page holds its tags and notes; pages are found by author or tag.": "doc",
    "Forms differ in shape and are searched by fields inside them.": "doc",
    "Nested hours and branches, filtered by city and by category.": "doc",
    # Large, wide, sparse data read a group of columns at a time (K524).
    "Huge sparse rows; a read takes one group of columns for many readings.": "col",
    "Very wide rows per user; a query reads just one group of columns.": "col",
    "Billions of rows with mostly empty columns, scanned one column group at a time.": "col",
    # Relationships followed for a varying number of steps (K525).
    "Follow shared cards and phones between accounts, any number of steps out.": "graph",
    "Walk from a person to friends of friends and further.": "graph",
    "Find every product that depends, directly or not, on one supplier.": "graph",
}


def solve(case):
    answer = {item["id"]: BIN[item["text"]] for item in case["items"]}
    return {"id": case["id"], "answer": answer, "rules": sorted({RULE[b] for b in answer.values()})}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "store-match", "answers": [solve(c) for c in cases]}))
