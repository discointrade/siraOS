#!/usr/bin/env bash
# SPDX-License-Identifier: Apache-2.0
# siraOS 10 Kibo (10.0.7 LTS · Build r333) — Independent Auditor & Evaluator Verification Script
# Run on any booted siraOS x86_64 or ARM64 machine/VM to independently verify claims with raw output.
set -u

echo "========================================================================"
echo "  siraOS Independent Technical & Integrity Verification (Build r333)"
echo "  Timestamp (UTC): $(date -u +%Y-%m-%dT%H:%M:%SZ)"
echo "========================================================================"

echo ""
echo "=== [1/7] OS Release Identity & Kernel ==="
cat /etc/os-release 2>/dev/null || echo "(no /etc/os-release)"
uname -a

echo ""
echo "=== [2/7] Binary Linkage Audit (Original SiraEngine vs Upstream CEF 158) ==="
for b in /usr/bin/siraos-siraengine /usr/bin/siraos-wm /usr/bin/siraos-shell /usr/bin/siraos-siracore /usr/bin/siraos-hyperengine; do
  if [ -x "$b" ]; then
    sz=$(stat -c%s "$b" 2>/dev/null || stat -f%z "$b" 2>/dev/null || echo "?")
    libs=$(ldd "$b" 2>/dev/null || true)
    cef=$(printf '%s' "$libs" | grep -qi 'libcef' && echo "YES (upstream CEF 158)" || echo "no")
    wk=$(printf '%s' "$libs" | grep -qi 'webkit' && echo "YES" || echo "no")
    gk=$(printf '%s' "$libs" | grep -qi 'libxul' && echo "YES" || echo "no")
    el=$(printf '%s' "$libs" | grep -qi 'electron' && echo "YES" || echo "no")
    printf "  %-28s %9s B | CEF=%-22s WebKit=%-3s Gecko=%-3s Electron=%s\n" "$(basename "$b")" "$sz" "$cef" "$wk" "$gk" "$el"
  fi
done

echo ""
echo "=== [3/7] Ed25519 Cryptographic Integrity & Financial Isolation Lock ==="
[ -x /usr/local/sbin/siraos-integrity ] && /usr/local/sbin/siraos-integrity verify || echo "siraos-integrity not installed"
[ -x /usr/local/sbin/siraos-enforce-browser-vault ] && /usr/local/sbin/siraos-enforce-browser-vault --check || echo "siraos-enforce-browser-vault not installed"

echo ""
echo "=== [4/7] Boot Timing & Honest Memory Breakdown (Core Shell vs Active Workload) ==="
systemd-analyze 2>/dev/null || true
free -m
python3 - <<'PY' 2>/dev/null || true
import subprocess
out = subprocess.check_output(["ps", "-eo", "pid,rss,comm,args", "--no-headers"], text=True)
buckets = {
    "Core Desktop Shell + WM + Xorg": 0.0,
    "Native OS Daemons": 0.0,
    "Local App Engine (Next.js + FastAPI)": 0.0,
    "AppHost + WebKitGTK UI Processes": 0.0,
    "SiraHyperCore CEF 158 Browser": 0.0,
    "Gecko 162 Financial Isolation": 0.0,
    "On-Device Local LLM (llama.cpp)": 0.0,
}
for ln in out.splitlines():
    p = ln.strip().split(None, 3)
    if len(p) < 4: continue
    mb = int(p[1]) / 1024.0
    c, a = p[2], p[3]
    if c in ("siraos-shell", "siraos-wm", "Xorg", "siraos-wallpape", "xinit") or "siraos-propellerd" in a:
        buckets["Core Desktop Shell + WM + Xorg"] += mb
    elif "siraos-llm-server" in a:
        buckets["On-Device Local LLM (llama.cpp)"] += mb
    elif "siraos-hyperengine" in a:
        buckets["SiraHyperCore CEF 158 Browser"] += mb
    elif "sira_gecko_vault" in a or "/bin/firefox" in a:
        buckets["Gecko 162 Financial Isolation"] += mb
    elif "siraos-apphost" in a or "WebKit" in c:
        buckets["AppHost + WebKitGTK UI Processes"] += mb
    elif "next-server" in a or "uvicorn" in a or ":8790" in a:
        buckets["Local App Engine (Next.js + FastAPI)"] += mb
    elif any(k in a for k in ("siraos-hypercore","siraos-sentinel","siraos-ai-governor","siraos-speedboost","siraos-neurald","siraos-ttsd","siraos-capability","siraos-oom-guard")):
        buckets["Native OS Daemons"] += mb
for k, v in buckets.items():
    print(f"  {v:7.1f} MB | {k}")
PY

echo ""
echo "=== [5/7] OpenSSL Cryptography Spot Check (1s per algorithm) ==="
openssl version 2>/dev/null || true
openssl speed -seconds 1 -evp aes-256-gcm 2>/dev/null | tail -n 2 || true
openssl speed -seconds 1 ed25519 2>/dev/null | tail -n 2 || true

echo ""
echo "=== [6/7] Offline Local LLM Loopback Check (127.0.0.1:11435) ==="
python3 - <<'PY' 2>/dev/null || true
import json, time, urllib.request
t0 = time.perf_counter()
body = json.dumps({"model":"sira-slm-local","messages":[{"role":"user","content":"Reply with OK and 1 sentence."}],"max_tokens":32,"temperature":0.1}).encode()
req = urllib.request.Request("http://127.0.0.1:11435/v1/chat/completions", data=body, headers={"Content-Type":"application/json"})
try:
    with urllib.request.urlopen(req, timeout=15) as r:
        d = json.loads(r.read().decode())
    tm = d.get("timings", {})
    print(f"  OK wall={time.perf_counter()-t0:.2f}s | prompt={tm.get('prompt_per_second',0):.1f} tok/s | decode={tm.get('predicted_per_second',0):.1f} tok/s")
except Exception as e:
    print("  Offline LLM endpoint unavailable:", e)
PY

echo ""
echo "=== [7/7] Internal System Conformance Suite (siraos-qa) & App Catalog ==="
if [ -x /usr/local/sbin/siraos-qa ]; then
  /usr/local/sbin/siraos-qa | python3 -c 'import json,sys; q=json.load(sys.stdin); print(f"  Internal self-checks: {q[\"passedCount\"]}/{q[\"totalCount\"]} PASS (ok={q[\"ok\"]})"); [print("   FAIL:", c["id"], c["detail"]) for c in q["checks"] if not c["passed"]]'
fi
[ -f /usr/share/siraos/app_catalog.json ] && python3 -c 'import json; print("  Cataloged apps:", len(json.load(open("/usr/share/siraos/app_catalog.json"))))'
echo ""
echo "Verification complete."
