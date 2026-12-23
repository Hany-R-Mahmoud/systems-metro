"""python3 tests/c/check_seeds.py <family> <n>: the engine's seeded cases against the oracle."""
import itertools
import json
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "oracle/sim"))
import model  # noqa: E402


def same(left, right):
    """Field by field, and True is not 1."""
    return json.dumps(left, sort_keys=True) == json.dumps(right, sort_keys=True)


def choices(part):
    if part["kind"] == "toggle":
        return [False, True]
    return range(part["min"], part["max"] + 1, part["step"])


def main(family, count):
    view = json.loads((ROOT / "content/families" / family / "family.json").read_text())["view"]
    parts = view["parts"]
    ids = [part["id"] for part in parts]
    run = subprocess.run(
        ["node", str(HERE / "check_engine.mjs"), "--seeds", family, str(count)],
        capture_output=True, text=True, check=True, timeout=300,
    )
    rows = json.loads(run.stdout, parse_float=Fraction)
    failures = [] if len(rows) == count else [f"got {len(rows)} seeds, wanted {count}"]
    for row in rows:
        seed, case = row["seed"], row["case"]
        expected = model.rush(case)
        if not same(row["answer"], expected):
            failures.append(f"seed {seed}: engine {row['answer']} oracle {expected}")
        if expected["pass"]:
            failures.append(f"seed {seed}: the starting build passes")
        if any(case["build"][part["id"]] not in choices(part) for part in parts):
            failures.append(f"seed {seed}: starting build outside the ranges {case['build']}")
        builds = (dict(zip(ids, values)) for values in itertools.product(*map(choices, parts)))
        if not any(model.rush({**case, "build": build})["pass"] for build in builds):
            failures.append(f"seed {seed}: no passing build inside the ranges")
    distinct = len({json.dumps({**row["case"], "id": None}, sort_keys=True, default=str) for row in rows})
    if distinct < 0.9 * count:
        failures.append(f"only {distinct} of {count} cases differ")
    for line in failures[:10]:
        print(line)
    print(f"{family}: {len(rows)} seeds, {distinct} distinct, {len(failures)} failures")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], int(sys.argv[2])))
