# SourceForge Project Summary & Description (Canonical `v10.0.7-rc1` Copy)

Use this exact copy on SourceForge so external listings match GitHub and `https://siraosstudio.com/` with zero contradictions:

---

### Short Summary (One-Line)
Private, local-first AI desktop OS on Linux 7.0 with a pure C++20/GTK4 shell (0% Electron), atomic Btrfs rollback & Tri-Engine browser isolation.

### Full Project Description
**siraOS 10 Kibo (`10.0.7 LTS · Build r333 · v10.0.7-rc1`)** is a Linux-based, local-first AI desktop operating system developed by Sir A Studios & NT Network Solutions (founded by Nosakhare Alex Usiomoifo).

Rather than wrapping a browser shell in Electron or hiding upstream dependencies, siraOS focuses on a lightweight native desktop environment paired with offline-capable local AI, Btrfs atomic rollback, and explicit component provenance:

- **Production Kernel & Userland (Inherited + Extended):** Built on upstream **Linux 7.0 (`7.0.0-44-generic` SMP `PREEMPT_DYNAMIC`)** and Debian/Ubuntu POSIX userland (`237` tracked packages in SPDX 2.3 SBOM), extended with our original PKCS#7-signed Ring-0 module (`siraos_platform.ko`). Our standalone C17 microkernel (`SiraCore™`, `kernel/sira_microkernel.c`) is an open-source research and capability-IPC verification core and does *not* replace Linux 7.0 in production.
- **Native Desktop Shell (Original C++20/GTK4):** Pure C++20/XRender compositor (`siraos-wm`) and GTK4 desktop shell (`siraos-shell`, `0%` Electron) plus `106` first-party native utilities and 7-runtime compatibility (`.deb`, Flatpak, Podman, Distrobox, Wine/Box64, Android LXC, AppImage).
- **Tri-Engine Hybrid Browser (`Sir A Browser`):** Explicitly combines three clearly documented engines:
  1. **Original `SiraEngine™ 2.0`** (`engine/`, `6,460` LOC Apache-2.0 C++20 — `ldd`-verified 0% Chromium/Blink/V8/WebKit/Gecko linkage, 23/23 CI standards tests passing) for lightweight/reader/AI-DOM browsing.
  2. **Inherited Chromium `CEF 158` (Blink + V8)** for complex SPAs, WebGL/WebGPU, WebRTC, Widevine DRM, and Chrome MV3 extensions.
  3. **Inherited Mozilla `Gecko 162` Verified Financial Vault** (`SIRAOS-BROWSER-VAULT-LOCK-V1`) for PayPal, banking, 3-D Secure payments, and strict WAF portals.
- **Privacy, Cryptography & Honest Audit Status:** Loopback-only local AI (`llama.cpp` / ONNX Runtime 1.23 / Ollama), LUKS2 + TPM 2.0, AppArmor `flags=(enforce)`, Ed25519 binary sealing, and OpenSSL 3.5.5 FIPS 203/204 primitives (`SQOV-1024`). Independent third-party security audit is scoped and pending (`audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md`).
- **Reproducible Open-Source Verification:** Public GitHub Actions CI logs, original vs. inherited architecture diagrams, zero-rubric raw cross-OS benchmark script, hardware compatibility matrix, and public known-issues log are all hosted at https://github.com/discointrade/siraOS and https://siraosstudio.com/siraos/#architecture-provenance.
