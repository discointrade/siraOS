# Ready-to-Send Technical Press & Benchmarking Submission Brief
*(Updated for verified live Release `siraOS 10 Kibo · 10.0.7 LTS · Build r325` — `https://github.com/discointrade/siraOS/releases/tag/v10.0-lts`)*

**Target Outlets:** Phoronix (`michael@phoronix.com`), LWN.net (`lwn@lwn.net`), DistroWatch (`submissions@distrowatch.com`), ItsFOSS, OMG! Linux, 9to5Linux, Security & Systems Reviewers.

---

**Subject:** Release & Benchmark Submission: siraOS 10 Kibo (`10.0.7 LTS`) — Native C++20/GTK4 Linux 7.0 OS, Transparent Original-vs-Inherited Architecture, Open-Source `SiraEngine™ 2.0` Core & Signed Secure Boot ISO

**Body:**

Hello Editors,

I am writing to share **siraOS 10 Kibo (`10.0.7 LTS · Build r325`)**, a bare-metal Linux 7.0 desktop workstation distribution built around a pure native C++20/GTK4 interface stack (`0%` Electron on native siraOS), a Ring-0 PKCS#7-signed Linux kernel module (`siraos_platform.ko`) alongside an open-source C17 capability-IPC microkernel research core (`SiraCore™`), a 7-runtime universal app bridge (`siraos-appbridge`), and offline local intelligence & post-quantum security built over OpenSSL 3.5.5, `llama.cpp`, and ONNX Runtime 1.23.

To make evaluation completely transparent, we publish a full **Original vs. Inherited Architecture & Component Provenance Dossier** (`docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md`), the complete `6,460`-line Apache-2.0 source of **`SiraEngine™ 2.0`** (`engine/`), a **signed 233.6 MB UEFI Secure Boot Hybrid ISO (`siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso`, auto-updating via Cloud OTA to `10.0.7 LTS`, GPG `.asc` detached signature)**, a **237-component SPDX 2.3 SBOM**, and an **Apache-2.0 reproducible benchmark script (`benchmarks/siraos-verify-benchmark.py`)**:

- **GitHub Repository (Open-Source Core, Architecture Diagrams & Verification Suite):** https://github.com/discointrade/siraOS
- **Original vs. Inherited Architecture Provenance & Diagrams:** https://github.com/discointrade/siraOS/blob/main/docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md
- **Complete `SiraEngine™ 2.0` Clean-Room C++20 Source (`6,460` LOC):** https://github.com/discointrade/siraOS/tree/main/engine
- **Signed Public Edition ISO & Audit Bundle (`v10.0-lts`):** https://github.com/discointrade/siraOS/releases/tag/v10.0-lts
- **Reproducible Open-Source Benchmark Script:** https://github.com/discointrade/siraOS/blob/main/benchmarks/siraos-verify-benchmark.py
- **Official Architecture & Provenance Web Spec:** https://siraosstudio.com/siraos/#architecture-provenance
- **Zenodo Archival DOI:** https://doi.org/10.5281/zenodo.25105582 · **SourceForge:** https://sourceforge.net/projects/siraos/

### Key Highlights Available to Test & Audit Today
1. **Zero-Electron Native Desktop & 4-Stage Nyquist Liquid Glass Compositor:** Pure C++20/X11 compositor (`siraos-wm`, `~4.7 MB` RSS, `0.09–0.16 ms` avg frame time at `3024×1898` 2× Retina) and GTK4/Cairo shell (`siraos-shell`, `~202 MB` core WM+Shell RSS).
2. **Transparent Tri-Engine Hybrid Sovereign Browser (`Sir A Browser`):**
   - **Original Tier 1 (`SiraEngine™ 2.0`, `engine/`):** `6,460`-line clean-room C++20 rendering & AI-DOM engine (`ldd`-verified `0%` Chromium/Blink/V8/WebKit/Gecko linkage) powering lightweight reading, tracker-free rendering, and `0.072 ms` `SiraAI-DOM` extraction.
   - **Inherited Tier 2 (`CEF 158` — Chromium/Blink + V8):** Embedded standards engine for heavy SPAs, WebGL/WebGPU, Widevine DRM, WebRTC, and Chrome MV3 extensions, governed by our original `siraos-ai-governor` RAM hibernator.
   - **Inherited Tier 3 (Mozilla `Gecko 162` — Permanently Locked Verified Financial Vault):** Embedded chromeless viewport (`host_xid` + XShape `uiHoles`) permanently locked for PayPal, global banking, 3-D Secure payments, and strict WAF portals so real-world bank anti-bot verification works with zero script interference.
3. **Offline Local AI & Native JIT UI (`SiraNeurald` + `siraos-jit-host`):** Original orchestration and `0.088 ms` GTK4 UI synthesis (`3.37 MB` RSS under enforcing AppArmor) running atop upstream `llama.cpp` (`55.6 tok/s` CPU) and `ONNX Runtime 1.23` (`222,385 inf/s`) strictly on loopback (`127.0.0.1`), certified across **40/40 `siraos-qa` gates**.
4. **Post-Quantum & Boot-Chain Security:** UEFI Secure Boot, LUKS2 + TPM 2.0, `21` Btrfs atomic subvolumes, `183/183` Ed25519+SHA-256 artifact sealing, and `SQOV-1024` built over upstream OpenSSL `3.5.5` (`ML-KEM-1024` / `ML-DSA-87`).
5. **Reproducible Third-Party Standard Benchmarks:** `OpenSSL 3.5.5` AES-256-GCM **5,999 MB/s**, `sqlite3` WAL **587,264 writes/s**, `ONNX Runtime 1.23` **222,385 inf/s** (`4.5 µs`).

---

## Part 2: Concrete `siraos-hyperengine` (`CEF 158`) RAM-Tier Tuning Guidelines (4 GB / 8 GB / 12 GB+ Laptops)

Enforced automatically at runtime by `siraos-ai-governor` (`/run/siraos/cef_memory_profile.json`) and `siraos-hyperengine`, cutting live CEF RSS by **65%** (`2,121.1 MB` → **`733.5 MB`**):

| Laptop RAM Tier | Governor Profile | Renderer Cap | V8 Old-Space Cap | Disk Cache Cap | Background Tab Hibernation | Stale Tab Discard | Low-End Mode | RSS Budget |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **4 GB RAM** | `tier-4gb-ultralight` | `3` | `256 MB` | `128 MB` | `15 s` | `60 s` | Enabled | `≤ 650 MB` |
| **8 GB RAM** | `tier-8gb-balanced` | `4` | `384 MB` | `256 MB` | `30 s` | `120 s` | Enabled | `≤ 950 MB` |
| **12 GB+ RAM** | `tier-12gb-workstation` | `5` | `512 MB` | `320 MB` | `45 s` | `180 s` | Adaptive | `≤ 1,250 MB` |

We welcome independent benchmarking on Intel Core Ultra / AMD Ryzen bare-metal hardware or a security/provenance audit of our public ISO and open-source components.

Best regards,  
**Nosakhare Alex Usiomoifo (Sir A)**  
Founder & Lead Architect, Sir A Studios. / NT Network Solutions. · `info@siraosstudio.com`  
https://siraosstudio.com/ · https://github.com/discointrade/siraOS
