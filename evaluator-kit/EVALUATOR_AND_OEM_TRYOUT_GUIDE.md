# siraOS 10 Kibo (`10.0.7 LTS · Build r333`) — Independent Evaluator & Hardware OEM Tryout Kit

This directory contains **raw, reproducible verification telemetry**, linkage proofs, and provisioning templates for independent reviewers, enterprise CISOs, journalists, and hardware OEMs evaluating **`siraOS 10 Kibo (10.0.7 LTS · Build r333)`** (`41/41` internal conformance self-checks PASS · `184/184` Ed25519+SHA-256 sealed · `106` cataloged native apps).

> **Architecture Provenance Transparency:** Before auditing, review [`../docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md`](../docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md) for the complete distinction between **Original Sir A Studios components** (`SiraEngine™ 2.0`, `siraos-wm`, `siraos-shell`, `siraos-apphost`, `siraos_platform.ko`, `SiraCore™` C17 research core, `SQOV-1024`, `106` cataloged apps) and **Inherited Upstream Open-Source foundations** (Linux `7.0`, Chromium `CEF 158`, Mozilla `Gecko 162` Isolated Financial Environment, GTK4, WebKitGTK 6.0, OpenSSL `3.5.5`, `llama.cpp`, ONNX Runtime).

## Step-by-Step Independent Reproduction

Follow [`../docs/INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md`](../docs/INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md) to boot the signed `233.6 MB` UEFI Secure Boot ISO on QEMU/VirtualBox/Parallels or bare metal, apply the Zero-Leak `r333` OTA patch (`sudo siraos-updatectl upgrade`), and run:

```bash
bash scripts/independent-auditor-verify.sh
```

## Included Verification Artifacts

1. [`siraos-qa-live-41of41.json`](./siraos-qa-live-41of41.json) — Live unedited **`41/41` internal conformance check output** from `siraOS 10 Kibo (10.0.7 LTS · Build r333)` (including Gate 41 HTTP static JS/CSS MIME verification). *(Legacy [`siraos-qa-live-30of30.json`](./siraos-qa-live-30of30.json) retained for historical comparison.)*
2. [`../benchmarks/siraos-10.0.7-r333-live-benchmarks.json`](../benchmarks/siraos-10.0.7-r333-live-benchmarks.json) — Raw unedited live hardware measurements (`OpenSSL 3.5.5`, `SQLite3 WAL`, offline `llama.cpp` tok/s, `systemd-analyze`, Core Shell vs. Active Workstation memory breakdown, and `ldd` linkage audit).
3. [`../engine/`](../engine/) — Complete `6,460`-line Apache-2.0 clean-room C++20 source + `Makefile` for **`SiraEngine™ 2.0`** (`/usr/bin/siraos-siraengine`). Run `make verify-linkage` to confirm `SiraEngine™ 2.0` itself links zero Chromium/Blink/WebKit/Gecko libraries.
4. [`siraengine-1.0-cleanroom-audit.txt`](./siraengine-1.0-cleanroom-audit.txt) — Archived `v1.0` `ldd` dynamic linkage proof and `--self-test` output.
5. [`siracore-and-ring0-audit.txt`](./siracore-and-ring0-audit.txt) — Live C17 `SiraCore™` research microkernel selftest and PKCS#7/SHA-512 signed Ring-0 `siraos_platform.ko` module metadata.
6. [`integrity-and-os-release.txt`](./integrity-and-os-release.txt) — `/etc/os-release` identity and Ed25519 + SHA-256 verification example (expanded to `184/184` verified artifacts in `10.0.7 LTS · Build r333`).
7. [`oem-autoinstall.example.yaml`](./oem-autoinstall.example.yaml) — Reference unattended factory provisioning manifest for x86_64 and ARM64 OEM hardware partners.
