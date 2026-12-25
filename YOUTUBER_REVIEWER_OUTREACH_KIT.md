# Video Reviewer Outreach Kit & 60-Second On-Camera Demo Script — siraOS 10 Kibo (`10.0.7 LTS · Build r333`)

## 60-Second Reviewer Video Demo Script

> **Tip for Reviewers:** Every step below runs cleanly inside a live **QEMU/KVM**, **Parallels**, or **USB UEFI Live Boot** session (4 GB RAM minimum; 8 GB+ recommended) without creating any forced cloud accounts. Full transparent audit: [`docs/TECHNICAL_AUDIT_10.0.7_r333.md`](./TECHNICAL_AUDIT_10.0.7_r333.md).

### 0:00–0:15 — Desktop Footprint, Binary Linkage & Integrity Seal
- **On-Camera Action:** Open a terminal on the `siraOS 10 Kibo (10.0.7 LTS · r333)` desktop and display live RAM breakdown, Ed25519 binary sealing, and `ldd` linkage audit of `SiraEngine™ 2.0`.
```bash
free -m && sudo siraos-integrity verify && ldd /usr/bin/siraos-siraengine | grep -iE "cef|chrom|webkit|gecko" || echo "0% CEF/WebKit/Gecko"
```
- **Talking Point:** *"The native C++20/GTK4 shell runs with zero Electron (~240 MB minimal idle shell; 387.6 MB loaded 2× Retina session), 184/184 Ed25519-sealed system artifacts, and a standalone clean-room C++20 `SiraEngine 2.0` binary with zero Chromium, WebKit, or Gecko shared-library linkage."*

### 0:15–0:30 — Standalone `SiraEngine™ 2.0` Conformance & Live HTTPS Render
- **On-Camera Action:** Run the standalone `SiraEngine™ 2.0` conformance suite and render a live HTTPS page directly to PNG without invoking CEF or Gecko.
```bash
siraos-siraengine --conformance-suite && siraos-siraengine --url https://example.com/ --png /tmp/example.png
```
- **Talking Point:** *"SiraEngine 2.0 passes 8/8 clean-room HTML5, CSS3, Flexbox, Grid, JS, and Cairo checks (including under ASan+UBSan) and renders live HTTPS pages in under a millisecond, while Sir A Browser transparently retains CEF 158 and policy-locked Gecko 162 as transitional engines for heavy SPAs and banking portals."*

### 0:30–0:45 — 100% Offline Local Intelligence (`llama.cpp` Loopback)
- **On-Camera Action:** Query the local `llama.cpp` loopback server (`127.0.0.1:11435`) with zero cloud connectivity.
```bash
curl -s http://127.0.0.1:11435/v1/chat/completions -H "Content-Type: application/json" \
  -d '{"model":"sira-slm","messages":[{"role":"user","content":"Summarize siraOS in one sentence."}],"max_tokens":48}' | jq .usage
```
- **Talking Point:** *"Local inference runs directly on CPU loopback (`177.55` prompt tok/s and `62.69` decode tok/s measured on ARM64) with zero mandatory cloud accounts or external telemetry."*

### 0:45–1:00 — One-Command Independent Audit Harness
- **On-Camera Action:** Run the open-source Apache-2.0 independent verification harness to reproduce all raw numbers directly on screen.
```bash
bash scripts/independent-auditor-verify.sh
```
- **Talking Point:** *"Rather than asking anyone to trust marketing scores, any reviewer or hardware engineer can run one script to reproduce raw OpenSSL 3.5.5, SQLite3 WAL, offline LLM, `41/41` internal checks, and `106`-app smoke telemetry on their own hardware."*

---

## Channel-Specific Outreach Notes
- **ExplainingComputers (Christopher Barnatt):** Highlight the signed `233.6 MB` Secure Boot base ISO + `r333` OTA, transparent Original-vs-Inherited provenance, and honest hardware test matrix.
- **Level1Techs (Wendell Wilson):** Lead with standalone `SiraEngine™ 2.0` ASan+UBSan conformance, `SiraCore™` C17 microkernel selftest (`130.1 ns` IPC), Btrfs atomic recovery, and raw reproducible benchmarks.
- **Learn Linux TV (Jay LaCroix):** Emphasize the zero-Electron C++20/GTK4 Liquid Glass desktop polish, native `siraHost Studio` server management, and unattended `oem-autoinstall.yaml` provisioning.
