#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""
siraos-raw-cross-os-benchmark.py
Zero-rubric, cross-platform raw hardware telemetry & comparison benchmark.

Runs identically on siraOS, Ubuntu, Fedora, macOS, and Windows (Python 3 stdlib only)
to capture raw, un-weighted comparable measurements on identical hardware:
  - System & hardware fingerprint (OS, kernel, CPU, cores, total RAM)
  - Idle memory snapshot (Linux /proc/meminfo or macOS vm_stat)
  - Boot time via systemd-analyze (Linux, when available)
  - Deterministic SHA-256 CPU hashing throughput (MB/s)
  - Multi-core Python/C-stdlib compute throughput (ops/sec)
  - SQLite3 WAL write throughput (rows/sec) & indexed read latency (ms)
  - Local disk sequential write/read & fsync latency (MB/s, ms)

Usage:
  python3 benchmarks/siraos-raw-cross-os-benchmark.py --label "siraos-10.0.7-rc1" --out-dir ./results/siraos
  python3 benchmarks/siraos-raw-cross-os-benchmark.py --label "ubuntu-26.04" --out-dir ./results/ubuntu
  python3 benchmarks/siraos-raw-cross-os-benchmark.py --compare results/siraos/raw-benchmark-result.json results/ubuntu/raw-benchmark-result.json
"""

from __future__ import annotations

import argparse
import concurrent.futures
import csv
import datetime
import hashlib
import json
import os
import platform
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any, Dict, List


def run_cmd(cmd: List[str], timeout: int = 10) -> str:
    try:
        out = subprocess.check_output(cmd, stderr=subprocess.STDOUT, timeout=timeout)
        return out.decode("utf-8", errors="replace").strip()
    except Exception:
        return ""


def get_os_pretty_name() -> str:
    if platform.system() == "Linux":
        p = Path("/etc/os-release")
        if p.exists():
            for line in p.read_text(encoding="utf-8", errors="replace").splitlines():
                if line.startswith("PRETTY_NAME="):
                    return line.split("=", 1)[1].strip().strip('"')
    return f"{platform.system()} {platform.release()}"


def get_cpu_model() -> str:
    sys_name = platform.system()
    if sys_name == "Linux":
        p = Path("/proc/cpuinfo")
        if p.exists():
            for line in p.read_text(encoding="utf-8", errors="replace").splitlines():
                if line.lower().startswith("model name"):
                    return line.split(":", 1)[1].strip()
    elif sys_name == "Darwin":
        brand = run_cmd(["sysctl", "-n", "machdep.cpu.brand_string"])
        if brand:
            return brand
    return platform.processor() or platform.machine()


def get_memory_snapshot_mb() -> Dict[str, Any]:
    sys_name = platform.system()
    if sys_name == "Linux" and Path("/proc/meminfo").exists():
        kv: Dict[str, int] = {}
        for line in Path("/proc/meminfo").read_text(encoding="utf-8", errors="replace").splitlines():
            parts = line.split()
            if len(parts) >= 2 and parts[1].isdigit():
                kv[parts[0].rstrip(":")] = int(parts[1])  # kB
        total = kv.get("MemTotal", 0) / 1024.0
        avail = kv.get("MemAvailable", kv.get("MemFree", 0)) / 1024.0
        used = max(0.0, total - avail)
        return {
            "source": "/proc/meminfo",
            "memTotalMb": round(total, 1),
            "memAvailableMb": round(avail, 1),
            "memUsedMb": round(used, 1),
        }
    if sys_name == "Darwin":
        tot_bytes = run_cmd(["sysctl", "-n", "hw.memsize"])
        total_mb = int(tot_bytes) / (1024.0 * 1024.0) if tot_bytes.isdigit() else 0.0
        return {
            "source": "sysctl hw.memsize",
            "memTotalMb": round(total_mb, 1),
            "memAvailableMb": None,
            "memUsedMb": None,
        }
    return {"source": "unavailable", "memTotalMb": None, "memAvailableMb": None, "memUsedMb": None}


def get_systemd_boot_time() -> Dict[str, Any]:
    if platform.system() != "Linux" or not shutil.which("systemd-analyze"):
        return {"available": False, "raw": None}
    out = run_cmd(["systemd-analyze", "time"], timeout=5)
    return {"available": bool(out), "raw": out or None}


def bench_sha256_mb_s(size_mb: int) -> Dict[str, Any]:
    block = os.urandom(1024 * 1024)
    t0 = time.perf_counter()
    h = hashlib.sha256()
    for _ in range(size_mb):
        h.update(block)
    digest = h.hexdigest()
    elapsed = max(1e-6, time.perf_counter() - t0)
    return {
        "bytesHashedMb": size_mb,
        "elapsedSec": round(elapsed, 4),
        "throughputMbPerSec": round(size_mb / elapsed, 2),
        "sampleDigestPrefix": digest[:16],
    }


def _worker_hash(chunks: int) -> str:
    payload = b"siraOS-raw-cross-os-benchmark-block" * 30000  # ~1.05 MB
    h = hashlib.sha256()
    for _ in range(chunks):
        h.update(payload)
    return h.hexdigest()[:8]


def bench_multicore_sha256(chunks_per_worker: int) -> Dict[str, Any]:
    workers = max(1, min(os.cpu_count() or 1, 16))
    t0 = time.perf_counter()
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
        list(ex.map(_worker_hash, [chunks_per_worker] * workers))
    elapsed = max(1e-6, time.perf_counter() - t0)
    total_mb = workers * chunks_per_worker * (len(b"siraOS-raw-cross-os-benchmark-block" * 30000) / (1024.0 * 1024.0))
    return {
        "workers": workers,
        "totalMb": round(total_mb, 1),
        "elapsedSec": round(elapsed, 4),
        "aggregateThroughputMbPerSec": round(total_mb / elapsed, 2),
    }


def bench_sqlite_wal(row_count: int) -> Dict[str, Any]:
    with tempfile.TemporaryDirectory(prefix="sira_raw_sql_") as td:
        db_path = os.path.join(td, "bench.db")
        con = sqlite3.connect(db_path)
        cur = con.cursor()
        cur.execute("PRAGMA journal_mode=WAL;")
        cur.execute("PRAGMA synchronous=NORMAL;")
        cur.execute("CREATE TABLE items (id INTEGER PRIMARY KEY, k TEXT, v TEXT);")
        cur.execute("CREATE INDEX idx_k ON items(k);")

        rows = [(f"key-{i:06d}", f"payload-value-{i * 17}") for i in range(row_count)]
        t0 = time.perf_counter()
        cur.executemany("INSERT INTO items (k, v) VALUES (?, ?);", rows)
        con.commit()
        write_sec = max(1e-6, time.perf_counter() - t0)

        t1 = time.perf_counter()
        hits = 0
        for i in range(0, row_count, max(1, row_count // 500)):
            r = cur.execute("SELECT v FROM items WHERE k = ?;", (f"key-{i:06d}",)).fetchone()
            if r:
                hits += 1
        read_ms = (time.perf_counter() - t1) * 1000.0
        con.close()
        return {
            "sqliteVersion": sqlite3.sqlite_version,
            "rowsInserted": row_count,
            "writeElapsedSec": round(write_sec, 4),
            "writeRowsPerSec": round(row_count / write_sec, 1),
            "indexedLookups": hits,
            "indexedReadTotalMs": round(read_ms, 3),
            "indexedReadAvgUs": round((read_ms * 1000.0) / max(1, hits), 2),
        }


def bench_disk_io(size_mb: int) -> Dict[str, Any]:
    with tempfile.TemporaryDirectory(prefix="sira_raw_io_") as td:
        fp = os.path.join(td, "seq.bin")
        buf = os.urandom(1024 * 1024)
        t0 = time.perf_counter()
        with open(fp, "wb") as f:
            for _ in range(size_mb):
                f.write(buf)
            f.flush()
            os.fsync(f.fileno())
        write_sec = max(1e-6, time.perf_counter() - t0)

        t1 = time.perf_counter()
        total = 0
        with open(fp, "rb") as f:
            while True:
                chunk = f.read(1024 * 1024)
                if not chunk:
                    break
                total += len(chunk)
        read_sec = max(1e-6, time.perf_counter() - t1)

        return {
            "fileSizeMb": size_mb,
            "seqWriteWithFsyncMbPerSec": round(size_mb / write_sec, 2),
            "seqReadCachedMbPerSec": round((total / (1024.0 * 1024.0)) / read_sec, 2),
        }


def compare_reports(paths: List[str]) -> str:
    docs = [json.loads(Path(p).read_text(encoding="utf-8")) for p in paths]
    lines = [
        "# Raw Cross-OS Hardware Benchmark Comparison (No Rubric Weighting)",
        "",
        "| Metric | " + " | ".join(d.get("label", d["system"]["osPretty"]) for d in docs) + " |",
        "|---|" + "|".join("---" for _ in docs) + "|",
    ]

    def row(title: str, fn):
        vals = []
        for d in docs:
            try:
                v = fn(d)
                vals.append("n/a" if v is None else str(v))
            except Exception:
                vals.append("n/a")
        lines.append(f"| {title} | " + " | ".join(vals) + " |")

    row("OS", lambda d: d["system"]["osPretty"])
    row("Kernel", lambda d: d["system"]["kernel"])
    row("CPU", lambda d: d["system"]["cpuModel"])
    row("Cores", lambda d: d["system"]["cpuCount"])
    row("Mem Total (MB)", lambda d: d["memory"]["memTotalMb"])
    row("Mem Used (MB)", lambda d: d["memory"]["memUsedMb"])
    row("SHA-256 Single-Thread (MB/s)", lambda d: d["benchmarks"]["sha256SingleThread"]["throughputMbPerSec"])
    row("SHA-256 Multi-Core (MB/s)", lambda d: d["benchmarks"]["sha256MultiCore"]["aggregateThroughputMbPerSec"])
    row("SQLite3 WAL Write (rows/s)", lambda d: d["benchmarks"]["sqliteWal"]["writeRowsPerSec"])
    row("SQLite3 Indexed Lookup Avg (us)", lambda d: d["benchmarks"]["sqliteWal"]["indexedReadAvgUs"])
    row("Disk Seq Write + fsync (MB/s)", lambda d: d["benchmarks"]["diskIo"]["seqWriteWithFsyncMbPerSec"])
    row("systemd-analyze", lambda d: d["boot"]["raw"])
    return "\n".join(lines) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="siraOS Raw Cross-OS Hardware Benchmark (Zero Rubric)")
    ap.add_argument("--label", default="", help="Human label for this run (e.g. siraos-10.0.7-rc1 or ubuntu-26.04)")
    ap.add_argument("--out-dir", default="./raw-benchmark-out", help="Output directory for JSON and CSV results")
    ap.add_argument("--quick", action="store_true", help="Shorter workload suitable for CI smoke runs")
    ap.add_argument("--compare", nargs="+", help="Compare two or more raw-benchmark-result.json files as Markdown")
    args = ap.parse_args()

    if args.compare:
        print(compare_reports(args.compare))
        return 0

    sha_mb = 64 if args.quick else 512
    mc_chunks = 16 if args.quick else 96
    sql_rows = 5000 if args.quick else 50000
    io_mb = 32 if args.quick else 256

    os_pretty = get_os_pretty_name()
    result: Dict[str, Any] = {
        "schemaVersion": "1.0-raw-no-rubric",
        "disclaimer": "Raw host measurements without subjective scoring weights. Only compare runs recorded on identical hardware.",
        "label": args.label or os_pretty,
        "recordedAtUtc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "workloadMode": "quick" if args.quick else "full",
        "system": {
            "osPretty": os_pretty,
            "platform": platform.system(),
            "kernel": platform.release(),
            "arch": platform.machine(),
            "cpuModel": get_cpu_model(),
            "cpuCount": os.cpu_count(),
            "pythonVersion": sys.version.split()[0],
        },
        "memory": get_memory_snapshot_mb(),
        "boot": get_systemd_boot_time(),
        "benchmarks": {
            "sha256SingleThread": bench_sha256_mb_s(sha_mb),
            "sha256MultiCore": bench_multicore_sha256(mc_chunks),
            "sqliteWal": bench_sqlite_wal(sql_rows),
            "diskIo": bench_disk_io(io_mb),
        },
    }

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    json_path = out_dir / "raw-benchmark-result.json"
    csv_path = out_dir / "raw-benchmark-result.csv"
    json_path.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")

    flat_rows = [
        ("label", result["label"]),
        ("recordedAtUtc", result["recordedAtUtc"]),
        ("osPretty", result["system"]["osPretty"]),
        ("kernel", result["system"]["kernel"]),
        ("cpuModel", result["system"]["cpuModel"]),
        ("cpuCount", result["system"]["cpuCount"]),
        ("memTotalMb", result["memory"]["memTotalMb"]),
        ("memUsedMb", result["memory"]["memUsedMb"]),
        ("sha256SingleThreadMbPerSec", result["benchmarks"]["sha256SingleThread"]["throughputMbPerSec"]),
        ("sha256MultiCoreMbPerSec", result["benchmarks"]["sha256MultiCore"]["aggregateThroughputMbPerSec"]),
        ("sqliteWalWriteRowsPerSec", result["benchmarks"]["sqliteWal"]["writeRowsPerSec"]),
        ("sqliteIndexedReadAvgUs", result["benchmarks"]["sqliteWal"]["indexedReadAvgUs"]),
        ("diskSeqWriteWithFsyncMbPerSec", result["benchmarks"]["diskIo"]["seqWriteWithFsyncMbPerSec"]),
    ]
    with csv_path.open("w", newline="", encoding="utf-8") as cf:
        w = csv.writer(cf)
        w.writerow(["metric", "value"])
        w.writerows(flat_rows)

    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
