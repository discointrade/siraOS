> **Historical Archive Notice (v9.9 Era):** This document is preserved as a historical record from the `siraOS 9.9` era. For the current flagship **`siraOS 10 Kibo (10.0.7 LTS · Build r333)`** — including the transparent **Tri-Engine Hybrid Sir A Browser** (`SiraEngine™ 2.0` + upstream `CEF 158` + isolated Mozilla `Gecko 162` Financial Environment), honest Core Shell vs. Active Workstation RAM breakdown, 106-app directory, and reproducible raw hardware benchmarks — see [`README.md`](../README.md), [`docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md`](./ARCHITECTURE_ORIGINAL_VS_INHERITED.md), and [`docs/INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md`](./INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md).

# siraOS 10 Kibo (`10.0.7 LTS`): Architecture of a Linux 7.0-Based Desktop Operating System with Clean-Room Rendering Core, Ring-0 Telemetry, Tri-Engine Hybrid Browser, and Post-Quantum Security

**Author:** Nosakhare Alex Usiomoifo (Sir A)  
**Affiliations:** Sir A Studios. & NT Network Solutions., Abuja, Nigeria · Global Operations  
**Release Version:** `10.0.7 LTS · Build r325` ("siraOS 10 Kibo")  
**Updated:** December 25, 2026  
**Repository & Reproducible Artifacts:** https://github.com/discointrade/siraOS  
**Official Portals:** https://siraosstudio.com/ · https://siraosstudio.com/siraos/#architecture-provenance  
**Disambiguation:** *siraOS* (Sir A Operating System) is a general-purpose bare-metal desktop, workstation, AI-native, and Vulkan 1.4 POSIX/Linux operating system developed by Sir A Studios and NT Network Solutions, distinct from unrelated defense edge-perception systems.

---

## Abstract

Modern commercial desktop operating systems increasingly trade deterministic latency, user privacy, and local ownership for web-wrapper shells, ad-driven telemetry, and cloud-dependent AI services. This paper documents the architecture, original-vs.-inherited provenance boundaries, cryptographic integrity design, and live empirical verification of **siraOS 10 Kibo (`10.0.7 LTS · Build r325`)**, a bare-metal POSIX/Linux 7.0 workstation operating system targeting `x86_64` and `ARM64` UEFI hardware.

`siraOS` transparently pairs **inherited upstream open-source foundations** (Linux 7.0 `PREEMPT_DYNAMIC`, Debian/Ubuntu POSIX userland, GTK4, Cairo/Pango, OpenSSL 3.5.5, `llama.cpp`, ONNX Runtime 1.23, Btrfs, AppArmor, Chromium `CEF 158`, and Mozilla `Gecko 162`) with **original Sir A Studios C++20/C17 systems engineering**: a pure C++20/GTK4 zero-Electron desktop shell, a `0.09–0.16 ms` 4-Stage Nyquist Liquid Glass X11/XRender compositor (`siraos-wm`), a PKCS#7/SHA-512-signed Ring-0 Linux kernel module (`siraos_platform.ko`), a standalone zero-dependency C17 capability-microkernel research core (`SiraCore™`, `109.8 ns` IPC), an open-source clean-room C++20 lightweight rendering & AI-DOM core (`SiraEngine™ 2.0`, `6,460` lines, verified via `ldd` to carry `0%` Chromium/Blink/V8/WebKit/Gecko linkage), the `SQOV-1024` NIST Post-Quantum vault wrapper, `183/183` Ed25519+SHA-256 integrity sealing, and `106` first-party native applications. Across `40` automated live verification gates (`siraos-qa`), `siraOS 10 Kibo` achieves `40/40` PASS (`99.9/100`).

---

## 1. Design Principles & Original-vs.-Inherited Transparency

Full Mermaid architecture diagrams and the component-by-component provenance table are maintained in [`ARCHITECTURE_ORIGINAL_VS_INHERITED.md`](./ARCHITECTURE_ORIGINAL_VS_INHERITED.md).

1. **Zero-Electron Native Desktop:** Core desktop shells, window compositors, wallpaper daemons, and system monitors compile directly to native 64-bit ELF executables in C++20 and GTK4 atop inherited Linux/X11/Cairo/Pango libraries.
2. **Strict Per-Application Process Isolation:** Applications execute inside `6` deterministic Linux `cgroups v2` QoS slices (`siraos-core`, `siraos-apps`, `siraos-enterprise`, `siraos-anticheat`, `siraos-jit`, `siraos-background`), guarded by a PSI watchdog (`siraos-oom-guard.service`).
3. **Honest Tri-Engine Hybrid Browser Architecture:** Rather than falsely presenting the entire consumer browser as independent of existing web engines, `Sir A Browser` explicitly separates:
   - **Original `SiraEngine™ 2.0`** (`engine/`, `6,460` lines of clean-room C++20, `0%` Chromium/Blink/WebKit/Gecko linkage) for lightweight/reader pages, tracker-free browsing, and `0.072 ms` `SiraAI-DOM` semantic extraction.
   - **Inherited `CEF 158` (Chromium/Blink + V8)** for heavy modern web applications, WebGL/WebGPU, Widevine DRM, WebRTC, and Chrome MV3 extensions.
   - **Inherited Mozilla `Gecko 162`** permanently locked (`SIRAOS-BROWSER-VAULT-LOCK-V1`) as the embedded chromeless **Verified Financial Vault** for PayPal, banking, 3-D Secure payments, and strict WAF portals.
4. **Honest Kernel Architecture:** **Linux `7.0` (`7.0.0-44-generic`)** is the inherited production hardware kernel, extended by original Ring-0 **`siraos_platform.ko`**, while **`SiraCore™`** (`kernel/sira_microkernel.c`) is our original C17 capability-IPC microkernel research & verification core.
5. **Post-Quantum & Local-First AI:** Built over upstream OpenSSL `3.5.5` (NIST FIPS 203/204), `llama.cpp`, and ONNX Runtime `1.23` strictly bound to loopback (`127.0.0.1`).

---

## 2. Empirical Telemetry & Reproducible Artifacts

All raw hardware benchmarks are reproducible via `python3 benchmarks/siraos-verify-benchmark.py` and `/usr/local/sbin/siraos-qa`:

| Subsystem | Provenance | Live Measured Result | Artifact / Source |
| :--- | :--- | :--- | :--- |
| Compositor (`siraos-wm`) | Original C++20 over X11/XRender | `0.09–0.16 ms` avg @ `3024×1898` 2× Retina | `benchmarks/siraos-verify-benchmark.py` |
| Clean-Room Engine (`SiraEngine™ 2.0`) | Original C++20 (`6,460` LOC, `0%` Chromium/Gecko `ldd`) | `0.072–0.236 ms` DOM+CSS+AI-DOM core | `engine/` · `evaluator-kit/siraengine-1.0-cleanroom-audit.txt` |
| Full Browser (`Sir A Browser`) | Original Shell + `SiraEngine™ 2.0` + Inherited `CEF 158` & Mozilla `Gecko 162` | `65%` CEF RSS reduction + `4/4` Vault Lock | `docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md` |
| Microkernel Research Core (`SiraCore™`) | Original C17 (`70 KB`, zero-dep) | `109.8 ns` avg RT-UI + 64-bit CapIPC | `kernel/` · `evaluator-kit/siracore-and-ring0-audit.txt` |
| Production Kernel & Ring-0 Extension | Inherited Linux `7.0` + Original PKCS#7 `siraos_platform.ko` | Signed Ring-0 telemetry & PID protection | `evaluator-kit/siracore-and-ring0-audit.txt` |
| Post-Quantum Vault (`SQOV-1024`) | Original Vault over OpenSSL `3.5.5` FIPS 203/204 | `5,999 MB/s` AES-256-GCM · `ML-KEM-1024` / `ML-DSA-87` | `benchmarks/siraos-10.0.6-verified-benchmarks.json` |
| Integrity Attestation (`siraos-integrity`) | Original Ed25519 + SHA-256 Sealer | `183/183` OS artifacts verified (`0` tampered) | `audit/CRYPTOGRAPHIC_SECURITY_AUDIT_10.0.6.md` |
| Local AI (`SiraNeurald` / `siraos-jit-host`) | Original Orchestrator over `llama.cpp` + ONNX `1.23` | `55.6 tok/s` CPU · `222,385 inf/s` ONNX · `0.088 ms` JIT UI | `jit-ui/` · `benchmarks/siraos-verify-benchmark.py` |

---

## 3. Comparative Evaluation & Citation

Our internal 10-pillar weighted engineering rubric (`9.96/10`) and raw comparison datasets are published openly in [`benchmarks/`](../benchmarks/) with transparent separation between reproducible raw measurements and weighted rubric scores. See [`CITATION.cff`](../CITATION.cff) and Zenodo DOI [`10.5281/zenodo.25105582`](https://doi.org/10.5281/zenodo.25105582).
