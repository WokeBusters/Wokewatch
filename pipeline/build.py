"""Merge curated + auto-fetched sources, validate them, and export the site's data.

Inputs  (pipeline/sources/)
  metrics.csv           curated figures, one row per metric/geo/period, each with a source URL
  auto_*.csv            optional extra rows; they replace curated rows with the same metric/geo/period
  state_policies.csv    state-by-state policy status
  academia.json         campus figures for the Campus page
  regions.json          regions for the region picker (US, Canada, Australia, NZ, EU) and dated policy items

Hand-edited input (data/)
  memoriam.json         In Memoriam entries, one per person. Read here, never written by this script.

Outputs (data/)
  wokewatch-data.js      what the pages load (works when pages are opened straight from disk)
  json/*.json           same data as JSON
  csv/*.csv             same data as CSV
  wokewatch.xlsx         one workbook, a sheet per table (needs openpyxl; skipped if missing)
  wokewatch.sqlite       every table in one SQLite database
"""
import csv
import datetime as dt
import glob
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "sources")
OUT = os.path.normpath(os.path.join(HERE, "..", "data"))
MEMORIAM = os.path.join(OUT, "memoriam.json")  # hand-edited; this script only reads it
# memoriam.json key -> key used in the exported memorial table
MEMORIAM_KEYS = {"id": "id", "name": "name", "age": "age", "date": "date_of_death", "city": "city", "state": "state",
                 "country": "country", "line": "summary", "status": "case_status", "offender_status": "offender_status",
                 "outcome": "outcome", "policy": "policy_link", "group": "case_group", "photo": "photo",
                 "photo_permission": "photo_permission", "family_contacted": "family_contacted",
                 "last_verified": "last_verified", "kind": "loss_type", "note": "note"}
REQUIRED = ["metric_id", "geo", "period", "value", "unit", "label", "source_name", "source_url", "retrieved"]


def read_csv(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def load_metrics():
    rows, errors = {}, []
    files = [os.path.join(SRC, "metrics.csv")] + sorted(glob.glob(os.path.join(SRC, "auto_*.csv")))
    for path in files:
        for i, r in enumerate(read_csv(path), start=2):
            missing = [k for k in REQUIRED if not (r.get(k) or "").strip()]
            if missing:
                errors.append(f"{os.path.basename(path)} line {i}: missing {', '.join(missing)}")
                continue
            if not r["source_url"].startswith("http"):
                errors.append(f"{os.path.basename(path)} line {i}: source_url must be a link")
                continue
            try:
                r["value"] = float(r["value"])
                if r["value"].is_integer() and r["unit"] == "count":
                    r["value"] = int(r["value"])
            except ValueError:
                errors.append(f"{os.path.basename(path)} line {i}: value is not a number")
                continue
            rows[(r["metric_id"], r["geo"], r["period"])] = r  # later files (auto) win
    return sorted(rows.values(), key=lambda r: (r["metric_id"], r["geo"], r["period"])), errors


def latest_index(metrics):
    """{metric_id: {geo: row}} using the greatest period string per metric/geo."""
    idx = {}
    for r in metrics:
        cur = idx.setdefault(r["metric_id"], {}).get(r["geo"])
        if cur is None or r["period"] > cur["period"]:
            idx[r["metric_id"]][r["geo"]] = r
    return idx


def write_csv(path, rows, cols):
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)


def flatten_case(c):
    out = {k: v for k, v in c.items() if not isinstance(v, (list, dict))}
    out["sources"] = " | ".join(c.get("sources", []))
    return out


def load_memoriam():
    """Read data/memoriam.json and return it in the shape of the exported memorial table."""
    with open(MEMORIAM, encoding="utf-8") as f:
        m = json.load(f)
    cases = []
    for e in m.get("entries", []):
        c = {MEMORIAM_KEYS[k]: v for k, v in e.items() if k in MEMORIAM_KEYS}
        c["sources"] = [u for u in [e.get("source")] + list(e.get("more_sources") or []) if u]
        cases.append(c)
    return {"schema_version": 1, "inclusion_rules": m.get("inclusion_rules", []), "cases": cases,
            "statement": m.get("statement", "")}


def write_xlsx(path, tables):
    try:
        from openpyxl import Workbook
        from openpyxl.styles import Font, PatternFill
    except ImportError:
        print("openpyxl not installed; skipping wokewatch.xlsx (pip install openpyxl)")
        return
    wb = Workbook()
    wb.remove(wb.active)
    for name, (rows, cols) in tables.items():
        ws = wb.create_sheet(name[:31])
        ws.append(cols)
        for c in ws[1]:
            c.font = Font(bold=True, color="FFFFFF")
            c.fill = PatternFill("solid", fgColor="112E51")
        for r in rows:
            ws.append([r.get(c, "") for c in cols])
        ws.freeze_panes = "A2"
        for col in ws.columns:
            width = max(len(str(c.value or "")) for c in col[:200])
            ws.column_dimensions[col[0].column_letter].width = min(60, max(10, width + 2))
    wb.save(path)


def main():
    metrics, errors = load_metrics()
    policies = read_csv(os.path.join(SRC, "state_policies.csv"))
    memorial = load_memoriam()
    with open(os.path.join(SRC, "academia.json"), encoding="utf-8") as f:
        academia = json.load(f)
    with open(os.path.join(SRC, "regions.json"), encoding="utf-8") as f:
        regions = json.load(f)
    codes = {r["code"] for r in regions["regions"]} | {c["code"] for c in regions["eu_countries"]}
    for i, it in enumerate(regions["items"]):
        if not str(it.get("source_url", "")).startswith("http"):
            errors.append(f"regions item {i}: no source link")
        if it.get("region") not in codes:
            errors.append(f"regions item {i}: unknown region {it.get('region')}")
    for c in memorial["cases"]:
        for k in ("name", "date_of_death", "summary"):
            if not str(c.get(k) or "").strip():
                errors.append(f"memoriam {c.get('name') or c.get('id')}: missing {k}")
        if not all(str(u).startswith("http") for u in c.get("sources", [])):
            errors.append(f"memoriam {c.get('name')}: source must be a link")
        if not c.get("sources"):
            errors.append(f"memorial {c.get('id')}: no sources")
        if c.get("photo") and not c.get("photo_permission"):
            errors.append(f"memorial {c.get('id')}: photo without family permission")
    if errors:
        print("Validation errors:\n  " + "\n  ".join(errors), file=sys.stderr)
        sys.exit(1)

    built = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    manifest = {
        "built": built,
        "metric_rows": len(metrics),
        "metrics": sorted({r["metric_id"] for r in metrics}),
        "state_policies": len(policies),
        "memorial_cases": len(memorial["cases"]),
        "region_items": len(regions["items"]),
        "sources": sorted({r["source_url"] for r in metrics}),
    }
    bundle = {"manifest": manifest, "metrics": metrics, "latest": latest_index(metrics),
              "state_policies": {p["state_code"]: p for p in policies}, "memorial": memorial,
              "academia": academia, "regions": regions}

    os.makedirs(os.path.join(OUT, "json"), exist_ok=True)
    os.makedirs(os.path.join(OUT, "csv"), exist_ok=True)
    for name, obj in [("metrics", metrics), ("state_policies", policies), ("memorial", memorial), ("academia", academia), ("regions", regions), ("manifest", manifest)]:
        with open(os.path.join(OUT, "json", f"{name}.json"), "w", encoding="utf-8") as f:
            json.dump(obj, f, indent=1, ensure_ascii=False)
    mcols = ["metric_id", "geo", "period", "value", "unit", "label", "source_name", "source_url", "retrieved", "notes"]
    pcols = list(policies[0].keys())
    cases = [flatten_case(c) for c in memorial["cases"]]
    ccols = sorted({k for c in cases for k in c}, key=lambda k: (k != "id", k != "name", k))
    write_csv(os.path.join(OUT, "csv", "metrics.csv"), metrics, mcols)
    write_csv(os.path.join(OUT, "csv", "state_policies.csv"), policies, pcols)
    write_csv(os.path.join(OUT, "csv", "memorial.csv"), cases, ccols)
    write_xlsx(os.path.join(OUT, "wokewatch.xlsx"), {
        "metrics": (metrics, mcols), "state_policies": (policies, pcols), "memorial": (cases, ccols)})
    # SQLite copy of everything, for querying
    import sqlite3
    dbp = os.path.join(OUT, "wokewatch.sqlite")
    if os.path.exists(dbp):
        os.remove(dbp)
    con = sqlite3.connect(dbp)
    con.execute("create table metrics (" + ",".join(c + " text" for c in mcols) + ")")
    con.executemany("insert into metrics values (" + ",".join("?" * len(mcols)) + ")", [[str(r.get(c, "")) for c in mcols] for r in metrics])
    con.execute("create table state_policies (" + ",".join(c + " text" for c in pcols) + ")")
    con.executemany("insert into state_policies values (" + ",".join("?" * len(pcols)) + ")", [[r.get(c, "") for c in pcols] for r in policies])
    con.execute("create table documents (name text, json text)")
    con.executemany("insert into documents values (?,?)", [(n, json.dumps(o, ensure_ascii=False)) for n, o in
                    [("memorial", memorial), ("academia", academia), ("regions", regions)]])
    con.commit(); con.close()
    with open(os.path.join(OUT, "wokewatch-data.js"), "w", encoding="utf-8") as f:
        f.write("/* Generated by pipeline/build.py on " + built + ". Do not edit by hand. */\n")
        f.write("window.WOKEWATCH_DATA = " + json.dumps(bundle, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(f"Built {len(metrics)} metric rows, {len(policies)} states, {len(memorial['cases'])} memorial cases, "
          f"academia, {len(regions['items'])} region items -> {OUT}")


if __name__ == "__main__":
    main()
