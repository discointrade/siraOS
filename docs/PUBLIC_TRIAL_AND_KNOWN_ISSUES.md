# Public Daily-Use Trial Log & Known Issues — siraOS 10 Kibo (`v10.0.7-rc1`)

> **Why this file exists:** Credible operating systems document what breaks as openly as what works. This log records real engineering bugs caught during daily use and automated testing, fixes applied, and honest open limitations that are **not** yet resolved.

---

## 1. Open Limitations & Honest Known Issues (Not Yet Solved)

| ID | Area | Current Reality / Limitation | Target Milestone |
|---|---|---|---|
| **KI-01** | **Independent Third-Party Security Audit** | Cryptography (`SQOV-1024` / OpenSSL 3.5.5 FIPS 203/204), LUKS2/TPM2 sealing, AppArmor enforcement, and Ed25519 binary attestation are implemented and self-verified, **but have not yet undergone a paid independent external penetration test or cryptographic audit**. We have removed uncertified `"bank-grade"` claims across public docs until an external audit report is published (see [`audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md`](../audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md)). | Post-RC1 External Audit |
| **KI-02** | **Cross-OS Raw Bare-Metal Benchmarks** | The repo previously relied on an internal weighted 10-pillar engineering rubric (`9.96/10`). A zero-rubric raw benchmark runner (`benchmarks/siraos-raw-cross-os-benchmark.py`) is now live, **but multi-OS bare-metal runs comparing siraOS vs. Ubuntu 26.04, Fedora 43, Windows 11, and macOS on identical physical hardware are still being collected**. | RC1 Community & Hardware Lab |
| **KI-03** | **Multi-Vendor x86_64 Bare-Metal Matrix** | Daily-driver validation has centered on ARM64 UEFI VM hardware (Apple Silicon host) plus x86_64 GitHub CI builds. Broader bare-metal logs across Intel/AMD/NVIDIA GPUs, diverse Wi-Fi chips, and laptop S0ix suspend/resume are still pending (tracked in [`docs/HARDWARE_COMPATIBILITY_MATRIX.md`](./HARDWARE_COMPATIBILITY_MATRIX.md)). | RC1 → RC2 |
| **KI-04** | **`SiraEngine™ 2.0` W3C Scope** | `SiraEngine™ 2.0` passes 23/23 core HTML5/CSS3/Flexbox/Grid/Table/JS/ZeroTrack conformance tests in CI, **but does not implement WebGL/WebGPU, Widevine DRM, WebRTC, Service Workers, WebAssembly, or full ES2024 `Proxy`/`Intl`**. Complex SPAs and DRM sites intentionally route to inherited `Chromium CEF 158`; financial/WAF sites route to inherited `Mozilla Gecko 162`. | Ongoing R&D |
| **KI-05** | **`SiraCore™` C17 Microkernel Role** | `kernel/sira_microkernel.c` is an independently compiled, CI-verified capability-IPC microkernel research core (`~97–110 ns` IPC). **It does not replace the upstream Linux `7.0` kernel in production bare-metal boot.** | Research Track |

---

## 2. Real Failures Found & Fixed During Daily-Use Trials (Dec 2026)

| Date | Subsystem | Real Failure Observed | Root Cause & Fix Shipped |
|---|---|---|---|
| **2026-12-25** | `SiraEngine™ 2.0` (`sira_js.h`) | Writing our new standards suite caught that `return <expr>;` inside `SiraJS` functions returned `undefined`. | `AstKind::Return` set `fl.ret = true` *before* evaluating `exec(n->a, env, fl)`, causing `exec()`'s early-exit guard to return `undefined`. Fixed evaluation order in `engine/sira_js.h`; verified `JS-01` returns `55` in CI. |
| **2026-12-25** | `SiraEngine™ 2.0` (`sira_style.h`) | `@media (min-width: 1024px)` evaluated as `true` even on a `390px` viewport. | `eval_media_query()` passed trailing `")"` into `parse_css_length()`, yielding `0` and skipping the width check. Fixed substring slicing in `engine/sira_style.h`; verified `CSS-03` in CI. |
| **2026-12-25** | Documentation & Provenance | Public pages contained contradictory `0% Chromium Core` wording next to `CEF 158 + Gecko 162` and uncertified `"bank-grade"` phrasing. | Published complete `6,460`-LOC `SiraEngine™ 2.0` source, Original vs. Inherited Mermaid & web diagrams, and unified Tri-Engine Hybrid / Linux 7.0 provenance across repo and `siraosstudio.com`. |
| **2026-12-24** | `siraos-wm` / Dock & Settings | Rapid maximize/restore transitions caused temporary Settings freeze; Dock glass opacity looked over-thick on light wallpapers. | Fixed per-app window geometry isolation and tuned Dock geometry/translucency to crisp macOS-class responsiveness. |
| **2026-12-19** | `Btrfs` Boot Recovery | Observed `BTRFS error: parent transid verify failed` on ungraceful VM power loss. | Hardened atomic snapshot mount options and recovery scripts; added non-destructive rollback validation. |
| **2026-12-18** | Sir A Browser Video & Scroll | Heavy sites (`siraosstudio.com` hero video, Facebook Reels) flickered/stuttered under software compositing. | Eliminated forced dark CSS overrides on external sites, removed frame-throttling software blits, and tuned GPU/XRender compositing. |

---

## 3. How to Participate in the Public Daily-Use Trial

Install `v10.0.7-rc1` in a UEFI VM or spare test machine using [`docs/REPRODUCIBLE_RC_BUILD_GUIDE.md`](./REPRODUCIBLE_RC_BUILD_GUIDE.md) and file any crashes, broken websites, driver failures, or benchmark discrepancies directly in [GitHub Issues](https://github.com/discointrade/siraOS/issues). Every verified bug is logged here openly until resolved.
