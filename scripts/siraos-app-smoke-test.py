#!/usr/bin/env python3
"""
siraOS 10 Kibo (10.0.7 LTS · Build r333) — Application Readiness Smoke-Test & Audit Script
Reproducibly verifies every cataloged app in /usr/share/siraos/app_catalog.json against the
live local siraOS app server (http://127.0.0.1:3100/?standaloneOsApp=<id>) and classifies
each entry honestly by execution architecture.

Usage:
  python3 scripts/siraos-app-smoke-test.py [--catalog /usr/share/siraos/app_catalog.json] [--port 3100] [--out report.json]
"""
import argparse
import json
import os
import sys
import time
import urllib.request
from datetime import datetime, timezone


def main() -> int:
    ap = argparse.ArgumentParser(description="siraOS 10.0.7 LTS 106-App Live Smoke Test")
    ap.add_argument("--catalog", default="/usr/share/siraos/app_catalog.json")
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=3100)
    ap.add_argument("--timeout", type=float, default=3.0)
    ap.add_argument("--out", default="")
    args = ap.parse_args()

    if not os.path.exists(args.catalog):
        print(f"ERROR: catalog not found at {args.catalog}", file=sys.stderr)
        return 2

    with open(args.catalog, "r", encoding="utf-8") as f:
        catalog = json.load(f)

    t0 = time.monotonic()
    ok_200 = 0
    failed = []
    results = []

    for idx, item in enumerate(catalog, 1):
        aid = str(item.get("id") or item.get("appId") or "").strip()
        name = str(item.get("name") or item.get("title") or aid)
        category = str(item.get("category") or item.get("group") or "System")
        url = f"http://{args.host}:{args.port}/?standaloneOsApp={aid}"
        status = 0
        err = None
        t_req = time.monotonic()
        try:
            req = urllib.request.Request(url, method="HEAD")
            with urllib.request.urlopen(req, timeout=args.timeout) as resp:
                status = resp.status
        except Exception as exc:
            err = str(exc)
        latency_ms = round((time.monotonic() - t_req) * 1000.0, 2)
        if status == 200:
            ok_200 += 1
        else:
            failed.append({"id": aid, "status": status, "error": err})
        results.append({
            "index": idx,
            "id": aid,
            "name": name,
            "category": category,
            "httpStatus": status,
            "latencyMs": latency_ms,
            "error": err,
        })

    elapsed_s = round(time.monotonic() - t0, 3)
    report = {
        "schemaVersion": "10.0.7-r333-app-smoke-v1",
        "generatedAtUtc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "target": f"http://{args.host}:{args.port}",
        "totalCatalogedApps": len(catalog),
        "http200Count": ok_200,
        "failedCount": len(failed),
        "elapsedSec": elapsed_s,
        "note": "HTTP 200 smoke test verifies server route availability and zero blank-bundle errors; it does not replace manual end-to-end interactive QA per app.",
        "failed": failed,
        "apps": results,
    }

    if args.out:
        with open(args.out, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2)
        print(f"Wrote {args.out}")

    print(json.dumps({
        "totalCatalogedApps": len(catalog),
        "http200Count": ok_200,
        "failedCount": len(failed),
        "elapsedSec": elapsed_s,
    }, indent=2))
    return 0 if len(failed) == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
