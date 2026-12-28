#!/usr/bin/env python3
"""Build the blog webapp's own slice of the central catalogue.

Scans the blog's own source files for cited catalogue IDs (EV-####),
pulls those records in full from the centre, and writes slice.json with
a fingerprint per record. The union of every webapp's slice rebuilds
the centre, so records are stored whole, never field-trimmed.

Centre source order (first that loads wins):
  1. --centre FILE   a local copy of the catalogue mirror JSON
  2. the catalogue github.io mirror (agents' interface, no apex quota)
  3. the apex catalogue API (fallback only)

Usage:
  build_slice.py --scan worker/data.js public/index.html posts/manual \
      --out public/data/slice.json [--centre mirror.json] [--check]
"""
import argparse, hashlib, json, re, sys, urllib.request
from pathlib import Path

MIRROR = "https://unclehowell.github.io/cedwyn-catalogue/mirror/mirror.json"
APEX = "https://bucklerfamily.estate/api/catalogue/"
ID_RE = re.compile(r"\bEV-\d{4}\b")


def cited_ids(paths):
    ids = set()
    for p in paths:
        p = Path(p)
        files = [p] if p.is_file() else sorted(p.rglob("*"))
        for f in files:
            if f.is_file() and f.suffix.lower() in {".js", ".html", ".json", ".md"}:
                ids.update(ID_RE.findall(f.read_text(encoding="utf-8", errors="ignore")))
    return sorted(ids)


def load_centre(local):
    sources = []
    if local:
        sources.append(("file:" + local, lambda: Path(local).read_text(encoding="utf-8")))
    for url in (MIRROR, APEX):
        sources.append((url, lambda u=url: urllib.request.urlopen(u, timeout=30).read().decode("utf-8")))
    errors = []
    for name, fetch in sources:
        try:
            doc = json.loads(fetch())
            items = doc if isinstance(doc, list) else doc.get("items") or doc.get("records") or []
            if isinstance(items, dict):
                items = list(items.values())
            by_id = {r["id"]: r for r in items if isinstance(r, dict) and r.get("id")}
            if by_id:
                return name, by_id
            errors.append(name + ": no records")
        except Exception as e:  # keep trying the next source
            errors.append(f"{name}: {e}")
    raise SystemExit("centre unreachable: " + "; ".join(errors))


def fingerprint(record):
    blob = json.dumps(record, sort_keys=True, ensure_ascii=False).encode("utf-8")
    return hashlib.sha256(blob).hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--scan", nargs="+", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--centre")
    ap.add_argument("--check", action="store_true",
                    help="verify an existing slice: fingerprints match, no ID names two records")
    a = ap.parse_args()

    if a.check:
        doc = json.loads(Path(a.out).read_text(encoding="utf-8"))
        seen = {}
        for rid, entry in doc["records"].items():
            if fingerprint(entry["record"]) != entry["sha256"]:
                raise SystemExit(f"fingerprint mismatch: {rid}")
            if rid in seen and seen[rid] != entry["sha256"]:
                raise SystemExit(f"one ID, two records: {rid}")
            seen[rid] = entry["sha256"]
        print(f"check ok: {len(seen)} records, {len(doc.get('missing', []))} missing named")
        return

    ids = cited_ids(a.scan)
    source, centre = load_centre(a.centre)
    records, missing = {}, []
    for rid in ids:
        if rid in centre:
            records[rid] = {"sha256": fingerprint(centre[rid]), "record": centre[rid]}
        else:
            missing.append(rid)
    doc = {
        "webapp": "blog",
        "centre_source": source,
        "note": "Full central-catalogue records cited by the blog. "
                "Union of all webapp slices rebuilds the centre. "
                "Regenerate with tools/build_slice.py; never edit by hand.",
        "cited": len(ids),
        "held": len(records),
        "missing": missing,
        "records": records,
    }
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"written {out}: cited {len(ids)}, held {len(records)}, missing {missing}")


if __name__ == "__main__":
    main()
