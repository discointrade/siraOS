# siraOS 10 Kibo (`10.0.7 LTS · Build r325`) — Independent Evaluator & Hardware OEM Tryout Kit

This directory contains **live, reproducible verification telemetry** and linkage proofs for independent reviewers, enterprise CISOs, and hardware OEMs evaluating `siraOS 10 Kibo (10.0.7 LTS · 40/40 siraos-qa PASS · 183/183 Ed25519+SHA-256 sealed)`.

> **Architecture Provenance Transparency:** Before auditing, review [`../docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md`](../docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md) for the full Mermaid diagrams distinguishing **Original Sir A Studios components** (`SiraEngine™ 2.0`, `siraos-wm`, `siraos-shell`, `siraos_platform.ko`, `SiraCore™` C17 research core, `SQOV-1024`, `106` native apps) from **Inherited Upstream Open-Source foundations** (Linux 7.0, Chromium `CEF 158`, Mozilla `Gecko 162` Financial Vault, GTK4, OpenSSL 3.5.5, `llama.cpp`, ONNX Runtime).

## Included Reproducible Verification Artifacts

1. [`../engine/`](../engine/) — Complete `6,460`-line Apache-2.0 clean-room C++20 source + `Makefile` for **`SiraEngine™ 2.0`** (`/usr/bin/siraos-siraengine`). Run `make verify-linkage` to confirm **0% Chromium, Blink, V8, WebKit, or Mozilla Gecko linkage** inside `SiraEngine™` itself.
2. [`siraengine-1.0-cleanroom-audit.txt`](./siraengine-1.0-cleanroom-audit.txt) — Historical `v1.0` `ldd` dynamic linkage proof and `--self-test` output from `/usr/bin/siraos-siraengine`.
3. [`siracore-and-ring0-audit.txt`](./siracore-and-ring0-audit.txt) — Live C17 `SiraCore™` research microkernel selftest (`109.8–151 ns` CapIPC round-trip) and PKCS#7/SHA-512 signed Ring-0 `siraos_platform.ko` module metadata on Linux `7.0.0-44-generic`.
4. [`siraos-qa-live-30of30.json`](./siraos-qa-live-30of30.json) — Archived live automated `siraos-qa` baseline JSON (expanded to `40/40` gates in `10.0.7 LTS`).
5. [`integrity-and-os-release.txt`](./integrity-and-os-release.txt) — `/etc/os-release` identity and Ed25519 + SHA-256 cryptographic OS integrity seal verification (`tampered: []`, expanded to `183/183` artifacts in `10.0.7 LTS`).
6. [`oem-autoinstall.example.yaml`](./oem-autoinstall.example.yaml) — Reference unattended factory provisioning manifest for bare-metal `x86_64` and `ARM64` hardware OEM/ODM assembly lines.

## Request a Bare-Metal Evaluation Image (`x86_64` or `ARM64` UEFI)

Independent tech journalists, OS benchmark labs (Phoronix, DistroWatch, Ars Technica, OSNews, LWN), security auditors, and hardware OEM/ODM engineering teams can evaluate the signed Public Edition ISO directly or request enterprise/OEM kits:

- **Direct Contact:** `info@siraosstudio.com` · `nosa.telecom@msn.com`
- **Official Website & Architecture Spec:** https://siraosstudio.com/siraos/#architecture-provenance
- **Official Founder Profile:** https://siraosstudio.com/founder/
- **106-App Ecosystem Directory:** https://siraosstudio.com/apps/
