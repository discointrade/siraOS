# siraOS 10 Kibo (`10.0.7 LTS · Build r333`) — Security Controls & Third-Party Dependency Register

> **Full Supply-Chain Transparency:** Every major upstream third-party dependency shipping in `siraOS 10 Kibo` is listed below with its license, exact role, and security boundary. Machine-readable SPDX 2.3 SBOM: [`../audit/SBOM_siraOS_10.0.7_LTS.spdx.json`](../audit/SBOM_siraOS_10.0.7_LTS.spdx.json).

---

## 1. Upstream Third-Party Dependency & License Register

| Component | Version (Measured `r333`) | License | Role in `siraOS 10 Kibo` | Independence / Replacement Track |
| :--- | :--- | :--- | :--- | :--- |
| **Linux Kernel** | `7.0.0-44-generic` | GPL-2.0 | Production Ring-0 kernel, hardware drivers, scheduling, filesystems, networking | Production foundation; `SiraCore™` C17 tracked separately as experimental |
| **Debian / Ubuntu POSIX Userland** | `26.04` base (`237` SBOM core pkgs) | GPL / MIT / Apache / BSD | Core POSIX utilities, glibc, systemd, PAM, D-Bus | Upstream POSIX userland foundation |
| **Chromium Embedded Framework (`CEF`)** | `158.0.7` (`Chromium 158.0.8127.108`) | BSD-3-Clause | General modern web, SPA, WebGL, DRM, MV3 extensions in `siraos-hyperengine` | Transitional compatibility engine (`SIRAENGINE_INDEPENDENCE_ROADMAP.md`) |
| **Mozilla Gecko / Firefox** | `162` | MPL-2.0 | Isolated Financial Environment (`SIRAOS-BROWSER-VAULT-LOCK-V1`) for PayPal, banks, 3DS, strict WAF | Policy-locked transitional financial engine until `SiraEngine™ 4.0` passes external bank/WAF certification |
| **GTK4 / Libadwaita / Cairo / Pango / librsvg** | GTK `4.22.4` · Cairo `1.18.4` · Pango `1.57.0` | LGPL-2.1+ | Native widget rendering, 2× Retina vector/text rasterization | Standard Linux graphics libraries |
| **WebKitGTK 6.0** | `2.52.6` | LGPL-2.1 / BSD | Local webview host inside `siraos-apphost` for React-based desktop app surfaces | Used strictly for local `127.0.0.1:3100` app UIs (NOT Sir A Browser tabs) |
| **Node.js & Next.js / FastAPI** | Next.js `15.5.29` | MIT | Local loopback (`127.0.0.1:3100` / `:8790`) app engine & OS API layer | Strictly bound to `127.0.0.1` loopback |
| **OpenSSL** | `3.5.5` | Apache-2.0 | TLS 1.3, AES-256-GCM, SHA-256, Ed25519, NIST FIPS 203/204 PQC primitives | Audited upstream cryptography foundation |
| **`llama.cpp` / ONNX Runtime** | `llama.cpp` · ONNX `1.23` | MIT | On-device offline LLM (`127.0.0.1:11435`) & local ML inference | Local loopback-only inference runtimes |
| **libcurl / SQLite3** | `libcurl 8.18.0` · `SQLite 3.46.1` | MIT / Public Domain | HTTP/2 + TLS transport & WAL local storage (used by `SiraEngine™ 2.0` & OS services) | Standard POSIX networking & storage libraries |
| **Btrfs / LUKS2 / AppArmor / nftables / PipeWire / Mesa** | Current Linux 7.0 stack | GPL-2.0 / MIT | Atomic CoW snapshots, FDE, MAC sandboxing, firewall, pro-audio, GPU drivers | Standard Linux security & multimedia infrastructure |
| **Flatpak / Podman / Wine / Box64** | Upstream | LGPL / Apache / MIT | Optional external app compatibility via 7-runtime `siraos-appbridge` | Optional compatibility layer |

---

## 2. Security Controls Matrix (Verified Internally vs. External Audit Needed)

| Control | Implementation | Verification Status |
| :--- | :--- | :--- |
| **UEFI Secure Boot & Signed ISO** | Shim + MOK + `sbsign` GRUB + `sbsign` Linux 7.0 (`233.6 MB` ISO + SHA-256 + GPG `.asc`) | **Implemented & Internally Verified** (publicly verifiable) |
| **Artifact Integrity Seal** | `siraos-integrity` Ed25519 + SHA-256 over `184` critical binaries/configs | **Implemented & Verified (`184/184`, `tampered: []`)** |
| **Full-Disk Encryption** | LUKS2 AES-256-XTS + TPM 2.0 | **Implemented & Verified** on live VM |
| **Signed Cloud OTA & Rollback** | `siraos-updatectl` SHA-256 check + pre-upgrade Btrfs snapshot + Zero-Leak Public OTA audit | **Implemented & Verified** (`r333` bundles live) |
| **Network & Local AI Boundary** | `nftables` default-drop inbound; `:3100`, `:8790`, `:11434`, `:11435` loopback-only | **Implemented & Verified** |
| **Memory-Safety Sanitizers** | `SiraEngine™ 2.0` (`8/8`) & `SiraCore™` C17 tested under `-fsanitize=address,undefined` | **Implemented & Verified (`0` ASan/UBSan errors)** |
| **Independent Penetration Test / SOC 2 / Bank Certification** | Formal scope published in [`../audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md`](../audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md) | **Not Yet Completed — Third-Party Auditors Invited** |
