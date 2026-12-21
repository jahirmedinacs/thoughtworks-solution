"""Traceability gate (check:trace). Input: `playwright test --list --reporter=json`.

Checks, against every case file in specs/*/cases:
- an active case has at least one test carrying its ID tag;
- a pending case has no test requirement but must state a reason;
- a retired case has no tests left;
- every TC- tag on a test names an existing case (no orphans);
- every test carrying a case ID also carries that case's assumption tags.
"""
import glob
import json
import sys

import yaml

REQUIRED = {"id", "story", "rules", "assumptions", "priority", "status", "traced_by", "tags"}

cases, problems = {}, []
for path in sorted(glob.glob("specs/*/cases/*.md")):
    header = yaml.safe_load(open(path, encoding="utf-8").read().split("---")[1])
    missing = REQUIRED - header.keys()
    if missing:
        problems.append(f"{path}: header lacks {sorted(missing)}")
        continue
    if header["status"] == "pending" and not header.get("reason"):
        problems.append(f"{header['id']}: pending without a reason")
    cases[header["id"]] = {
        "status": header["status"],
        "assumptions": {f"assumption-{a}" for a in header["assumptions"] or []},
    }

tests = []
def walk(suite):
    tests.extend((spec["title"], set(spec.get("tags", []))) for spec in suite.get("specs", []))
    for child in suite.get("suites", []):
        walk(child)
for suite in json.load(open(sys.argv[1], encoding="utf-8"))["suites"]:
    walk(suite)

tagged = lambda case_id: [tags for _, tags in tests if case_id in tags]
for case_id, case in cases.items():
    if case["status"] == "active" and not tagged(case_id):
        problems.append(f"{case_id}: active but no test carries its tag")
    if case["status"] == "retired" and tagged(case_id):
        problems.append(f"{case_id}: retired but tests still carry its tag")
    if any(not case["assumptions"] <= tags for tags in tagged(case_id)):
        problems.append(f"{case_id}: a test lacks its assumption tags {sorted(case['assumptions'])}")
for tag in sorted({t for _, tags in tests for t in tags if t.startswith("TC-") and t not in cases}):
    problems.append(f"{tag}: tag on a test but no such case")

counts = {s: sum(1 for c in cases.values() if c["status"] == s) for s in ("active", "pending", "retired")}
print(f"{len(tests)} tests | cases: {counts['active']} active, {counts['pending']} pending, {counts['retired']} retired")
if problems:
    print("traceability gate failed:\n- " + "\n- ".join(problems))
    sys.exit(1)
print("traceability gate passed")
