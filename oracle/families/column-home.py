"""Oracle for splitting a wide table, from rule K514: a column goes to the table keyed by what its fact is about."""
import json
import sys

# What each column is a fact about.
ABOUT = {
    "mark": "student course", "start date": "student course", "course title": "course",
    "teacher id": "course", "student name": "student", "student phone": "student",
    "teacher office": "teacher",
    "quantity": "order product", "line discount": "order product", "order date": "order",
    "customer id": "order", "product name": "product", "list price": "product",
    "customer name": "customer", "customer city": "customer",
    "seat number": "flight passenger", "meal choice": "flight passenger", "flight date": "flight",
    "aircraft id": "flight", "passenger name": "passenger", "passport number": "passenger",
    "aircraft model": "aircraft", "seat count": "aircraft",
}
# The key of each table offered, per domain.
TABLES = {
    "school": {"pair": "student course", "one": "course", "two": "student", "three": "teacher"},
    "shop": {"pair": "order product", "one": "order", "two": "product", "three": "customer"},
    "flights": {"pair": "flight passenger", "one": "flight", "two": "passenger", "three": "aircraft"},
}


def solve(case):
    home = {key: table for table, key in TABLES[case["domain"]].items()}
    answer = {item["id"]: home[ABOUT[item["label"]]] for item in case["items"]}
    return {"id": case["id"], "answer": answer, "rules": ["K514"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "column-home", "answers": [solve(c) for c in cases]}))
