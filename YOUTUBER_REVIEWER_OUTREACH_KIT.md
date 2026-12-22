# Video Reviewer Outreach Kit & 60-Second On-Camera Demo Script — siraOS 10 Kibo (10.0.6 LTS)

## 60-Second Reviewer Video Demo Script

> **Tip for Reviewers:** Every step below runs cleanly inside a live **QEMU/KVM** or **USB UEFI Live Boot** session (4 GB RAM minimum) without formatting a disk or creating any user accounts.

### 0:00–0:15 — Desktop Footprint & Kernel Security Check
- **On-Camera Action:** Open a terminal on the Sovereign Quartz desktop and display live RAM usage, UEFI Secure Boot status, and kernel-enforced AppArmor sandboxing.
```bash
free -h && mokutil --sb-state && sudo aa-status | grep siraos
```
- **Talking Point:** *"The entire native C++20 and GTK4 desktop boots from a 231.5 MB Secure Boot ISO and sits under 250 MB of RAM, with AppArmor actively enforcing sandbox rules at the kernel level."*

### 0:15–0:30 — Ephemeral JIT Intent-Synthesized Native UI
- **On-Camera Action:** Synthesize and launch a native GTK4/Cairo workspace on the fly from a single natural-language goal without launching a browser or Electron container.
```bash
siraos-jit-host --intent "Reconcile Q4 USD/NGN cashflow and simulate FX risk"
```
- **Talking Point:** *"Instead of launching a heavy static app, siraOS uses a local grammar-constrained model to compile a single-purpose native GTK4 dashboard in under a millisecond using just 3.37 MB of private RAM."*

### 0:30–0:45 — 100% Offline Local Intelligence & Zero-Knowledge Blind Compute
- **On-Camera Action:** Query the local `SiraNeurald` / `llama.cpp` loopback service (`127.0.0.1:11434`) to verify an additive homomorphic Pedersen commitment sum with zero cloud connectivity.
```bash
curl -s -X POST http://127.0.0.1:11434/api/sqov-blind-compute \
  -H "Content-Type: application/json" \
  -d '{"partyValues":[125000,340000,215000]}' | jq
```
- **Talking Point:** *"All inference and cryptographic verification happen locally on standard CPU cores with zero cloud accounts, zero telemetry, and no 40-TOPS NPU gatekeeping."*

### 0:45–1:00 — Reproducible Hardware & QA Benchmark Proof
- **On-Camera Action:** Execute the open-source Apache-2.0 verification harness to print live OpenSSL, SQLite WAL, and local LLM metrics directly on screen.
```bash
python3 /usr/share/siraos/benchmarks/siraos-verify-benchmark.py
```
- **Talking Point:** *"Any reviewer or hardware OEM can run this single open-source script on bare metal or in a VM to independently verify every cryptographic, database, and inference metric in real time."*

---

## Channel-Specific Outreach Notes
- **ExplainingComputers (Christopher Barnatt):** Highlight the `231.5 MB` Secure Boot ISO, 4 GB RAM viability on single-board computers and budget laptops, and the 7-runtime universal app bridge.
- **Level1Techs (Wendell Wilson):** Lead with kernel-enforced AppArmor (`flags=(enforce)`), C17 capability microkernel co-scheduling, 21 atomic Btrfs subvolumes, and the reproducible Python benchmark harness.
- **Learn Linux TV (Jay LaCroix):** Emphasize the zero-Electron C++20/GTK4 Sovereign Quartz desktop polish, unattended `oem-autoinstall.yaml` enterprise deployment, and live QEMU/USB testing.
