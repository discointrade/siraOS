[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25105582.svg)](https://doi.org/10.5281/zenodo.25105582)

![siraOS 10 Kibo (10.0.7 LTS · Build r333) Sovereign Ecosystem Banner](./assets/siraos-ecosystem-banner.png)

# siraOS 10 Kibo (`10.0.7 LTS · Build r333`)

**Linux 7.0-Based POSIX Workstation Operating System · Pure C++20/GTK4 Desktop Shell (`0%` Electron) · Tri-Engine Hybrid Sir A Browser (`SiraEngine™ 2.0` + Upstream `CEF 158` + Isolated Mozilla `Gecko 162` Financial Environment) · On-Device Local AI (`llama.cpp` / ONNX) · `106` Cataloged Applications**

**Created & Architected by [Nosakhare Alex Usiomoifo (Sir A)](https://siraosstudio.com/founder/)** — Founder of **Sir A Studios.** & **NT Network Solutions.** (Benin City heritage · Abuja, Nigeria · Global Operations)

[![Official Website](https://img.shields.io/badge/Official_Website-siraosstudio.com-003087?style=for-the-badge)](https://siraosstudio.com/)
[![Latest Release](https://img.shields.io/badge/Release-siraOS_10_Kibo_(10.0.7_LTS_r333)-15803d?style=for-the-badge)](https://github.com/discointrade/siraOS/releases/tag/v10.0-lts)
[![Architecture Provenance](https://img.shields.io/badge/Architecture-Original_vs_Inherited-0f766e?style=for-the-badge)](#architecture-provenance-original-vs-inherited-components)
[![Internal Conformance](https://img.shields.io/badge/Internal_Self--Checks-41%2F41_PASS-059669?style=for-the-badge)](#independent-verification--reproducible-benchmarks)
[![Ed25519 Sealed](https://img.shields.io/badge/Ed25519_Integrity-184%2F184_Verified-0f766e?style=for-the-badge)](#independent-verification--reproducible-benchmarks)
[![Independent Audit Guide](https://img.shields.io/badge/Verify_Independently-Evaluator_Kit-1e3a8a?style=for-the-badge)](./docs/INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md)

---

## Live Workstation Evidence (`siraOS 10 Kibo · 10.0.7 LTS · Build r333`)

Unedited 2× Retina captures taken directly from a live booted `siraOS 10 Kibo (10.0.7 LTS · Build r333)` ARM64 workstation:

| **Sir A Browser (Tri-Engine · SiraHyperCore CEF 158 + Isolated Gecko 162)** | **AppPool Store (`106` Cataloged Apps + Universal App Bridge)** |
| :---: | :---: |
| ![Sir A Browser live on siraOS 10.0.7 LTS](./assets/live-proof/siraos-10.0.7-browser-live.jpg) | ![AppPool Store 106 apps on siraOS 10.0.7 LTS](./assets/live-proof/siraos-10.0.7-apppool-106.jpg) |
| **siraHost Studio (Native SiraWHM Server & Domain Control)** | **System Settings & AI System Diagnostics (`10.0.7 LTS`)** |
| ![siraHost Studio on siraOS 10.0.7 LTS](./assets/live-proof/siraos-10.0.7-sirahost-whm.jpg) | ![System Settings on siraOS 10.0.7 LTS](./assets/live-proof/siraos-10.0.7-settings-diagnostics.jpg) |

---

## Architecture Provenance: Original vs. Inherited Components

> **Full Engineering Transparency Statement:** `siraOS 10 Kibo` and `Sir A Browser` combine **original systems engineering by Sir A Studios / NT Network Solutions** with **explicitly credited upstream open-source foundations** (Linux 7.0 LTS kernel, Chromium Embedded Framework `CEF 158`, Mozilla `Gecko 162`, GTK4, WebKitGTK 6.0 for native app host surfaces, Cairo/Pango, OpenSSL 3.5.5, `llama.cpp`, ONNX Runtime, Btrfs, LUKS2, AppArmor, PipeWire, and Mesa/Vulkan).
>
> **Explicit Browser Architecture Disclosure (Tri-Engine Hybrid):**
> - **`SiraEngine™ 2.0`** ([`engine/`](./engine/), `6,460` lines of Apache-2.0 C++20) is our independently authored lightweight rendering & `SiraAI-DOM` core. `ldd /usr/bin/siraos-siraengine` confirms **`SiraEngine™ 2.0` itself** links zero Chromium, Blink, V8, WebKit, or Gecko libraries (using standard POSIX/OS libraries: `libcurl`, `OpenSSL`, `Cairo`, `Pango`, `GdkPixbuf/librsvg`, `X11`).
> - **`Sir A Browser` as a complete shipping browser is NOT independent of Chromium or Gecko** — and is **not** a "dual-engine" browser. It is a **Tri-Engine Hybrid Browser** (`0%` Electron) uniting our original C++20 shell & `SiraEngine™ 2.0` with **upstream `CEF 158` (Chromium/Blink/V8)** for modern SPAs, WebGL, DRM, and extensions, plus **upstream Mozilla `Gecko 162`** in an isolated, policy-locked profile (`SIRAOS-BROWSER-VAULT-LOCK-V1`) for banking portals, PayPal, 3-D Secure, and strict WAF sites.
> - **Financial Isolation Clarification:** Our Gecko 162 Financial Isolation Environment (`SIRAOS-BROWSER-VAULT-LOCK-V1`) is **Ed25519 binary-integrity verified internally** (`siraos-enforce-browser-vault --check`, zero script injection, isolated profile). It is an engineering isolation architecture and is **not** yet certified by an external banking regulator, PCI-DSS auditor, or SOC 2 assessor (see [`audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md`](./audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md)).
>
> Full architectural provenance & diagrams: **[`docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md`](./docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md)**

### Sir A Browser — Tri-Engine Hybrid Architecture

```mermaid
flowchart TD
    classDef original fill:#003087,stroke:#0ea5e9,stroke-width:2px,color:#ffffff
    classDef inherited fill:#334155,stroke:#94a3b8,stroke-width:2px,color:#f8fafc
    classDef router fill:#0f766e,stroke:#34d399,stroke-width:2px,color:#ffffff

    SHELL["Sir A Browser Native Shell & UI<br/>ORIGINAL · C++20/X11 (0% Electron) · Frameless Liquid Glass,<br/>Vertical Tabs, Zero-Reload Persistence & AI RAM Governor"]:::original
    ROUTER{"Adaptive Security & Policy Router<br/>ORIGINAL · SIRAOS-BROWSER-VAULT-LOCK-V1"}:::router

    T1["Engine 1: SiraEngine™ 2.0<br/>ORIGINAL · 6,460 LOC Clean-Room C++20 (engine/)<br/>SiraNet · SiraDOM · SiraStyle · SiraLayout · SiraJS · SiraAI-DOM<br/>ldd verified: SiraEngine binary has 0% Chromium/WebKit/Gecko linkage"]:::original
    T2["Engine 2: Chromium Embedded Framework (CEF 158)<br/>INHERITED UPSTREAM · Blink + V8 (158.0.8127.108)<br/>Modern SPAs · WebGL/WebGPU · WebRTC · DRM · MV3 Extensions"]:::inherited
    T3["Engine 3: Mozilla Gecko 162 Financial Isolation<br/>INHERITED UPSTREAM · Mozilla Gecko (Chromeless Profile)<br/>Policy-Locked Universal Default for PayPal, Banking, 3DS & Strict WAF<br/>Zero Script Injection · Ed25519 Binary-Integrity Verified Internally"]:::inherited

    SHELL --> ROUTER
    ROUTER -->|"Reader / Lightweight /<br/>AI-DOM Extraction"| T1
    ROUTER -->|"General Web / SPAs /<br/>Media / DRM / MV3"| T2
    ROUTER -->|"PayPal / Banking / 3DS /<br/>Strict WAF / Auto-Promoted"| T3
```

### System Layer Provenance Summary

| System Layer | Original Engineering (Sir A Studios / NT Network Solutions) | Inherited Upstream Open-Source Foundations |
| :--- | :--- | :--- |
| **Kernel & Hardware** | DKMS Ring-0 PKCS#7-signed **`siraos_platform.ko`**, 5 EEVDF/TCP BBR+fq patches, and standalone **`SiraCore™` C17 microkernel research core** ([`kernel/`](./kernel/) — does *not* replace Linux in production) | **Linux `7.0` (`7.0.0-44-generic` SMP `PREEMPT_DYNAMIC`)** production kernel + Debian/Ubuntu POSIX userland (`237` tracked packages in SPDX 2.3 SBOM) |
| **Desktop Compositor & Shell** | Pure C++20 **`siraos-wm`** (`198 KB`, 4-Stage Nyquist Liquid Glass XRender compositor), **`siraos-shell`** (`2.2 MB`, `0%` Electron), **`siraos-apphost`** (`1.8 MB`) | **GTK4**, **WebKitGTK 6.0** (app host webview runtime), **Cairo**, **Pango**, **Xorg/XRender/XDamage**, **Mesa/Vulkan 1.4**, **PipeWire** |
| **Tri-Engine Browser** | **`SiraEngine™ 2.0`** ([`engine/`](./engine/), `6,460` LOC C++20), Sir A Browser native C++20 shell, policy router & AI RAM governor | **Chromium `CEF 158`** (`siraos-hyperengine` links `libcef`) + **Mozilla `Gecko 162`** (isolated financial profile) |
| **Local AI & Automation** | **`SiraHyperCore™`**, **`SiraNeurald`**, **`siraos-jit-host`**, **`SiraChronos`**, **`siraos-ai-governor`**, **Living Sentinel** | **`llama.cpp`** (loopback `127.0.0.1:11435`), **Ollama**, **ONNX Runtime 1.23**, open-weight models (**Qwen 2.5**, **DeepSeek**) |
| **Security, Storage & Enterprise** | **`SQOV-1024`** vault layer, **`siraos-integrity`** (`184/184` Ed25519 seal), **`siraos-mdmctl`**, **`siraos-threatctl`**, **`siraos-hostctl`**, **`siraos-appbridge`** | **OpenSSL `3.5.5`** (NIST FIPS 203 `ML-KEM-1024` / FIPS 204 `ML-DSA-87`), **Btrfs**, **LUKS2**, **TPM 2.0**, **AppArmor**, **nftables**, **Flatpak**, **Podman**, **Wine/Box64** |

---

## Independent Verification & Reproducible Benchmarks

> **No Self-Published Comparative OS Scores:** We intentionally do **not** present internal QA pass percentages or weighted self-scores (e.g., `9.9/10`) as objective comparisons against macOS, Windows, or Linux distributions. Instead, we publish **raw unedited measurements**, **open-source reproduction scripts**, and an explicit boundary between **internally verified capabilities** and **items awaiting external third-party audit**.

### Raw Live Measurements (`siraOS 10 Kibo · 10.0.7 LTS · Build r333`)

Collected directly on a booted `siraOS 10 Kibo (10.0.7 LTS · r333)` ARM64 workstation (`Parallels VM on Apple Silicon, 6 vCPU, 12 GB RAM, LUKS2 AES-256-XTS + Btrfs`) — raw JSON in [`benchmarks/siraos-10.0.7-r333-live-benchmarks.json`](./benchmarks/siraos-10.0.7-r333-live-benchmarks.json):

| Subsystem / Measurement | Raw Measured Result (`r333`) | Verification Command / Tool |
| :--- | :--- | :--- |
| **Cold Boot (LUKS2 + Graphical Target)** | `9.79s` kernel + `14.85s` userspace = **`24.64s`** (`graphical.target` at `14.61s` userspace) | `systemd-analyze` |
| **Core Desktop Shell + WM + Xorg RSS** | **`387.6 MB`** loaded 2× Retina session *(~240 MB minimal idle shell baseline)* | `ps -eo rss,comm,args` |
| **Full Active Multi-App + AI + Browser RAM** | **`7,056 MB` used / `4,864 MB` available** on 12 GB RAM (`10 MB` swap) — includes Local LLM (`730.8 MB`), CEF 158 (`1,407.7 MB`), AppHost/WebKitGTK (`2,239.9 MB`), Local App Engine (`630.4 MB`), Native Daemons (`336.3 MB`) | `free -m` + per-subsystem RSS audit |
| **OpenSSL 3.5.5 AES-256-GCM (16 KB)** | **`6,013.24 MB/s`** | `openssl speed -seconds 1 -evp aes-256-gcm` |
| **OpenSSL 3.5.5 SHA-256 (16 KB)** | **`1,993.31 MB/s`** | `openssl speed -seconds 1 -evp sha256` |
| **OpenSSL 3.5.5 Ed25519** | **`25,784.8` signs/s · `11,055.0` verifies/s** | `openssl speed -seconds 1 ed25519` |
| **SQLite3 WAL Bulk Write + Scan** | **`788,227` rows/s** (`100,000` inserts in `0.1269s`, `4.12 ms` indexed scan) | `sqlite3` WAL (`synchronous=NORMAL`) |
| **On-Device Offline LLM (`127.0.0.1:11435`)** | **`177.55` prompt tok/s · `62.69` decode tok/s** (`sira-slm-qwen2.5-0.5b-q4_k_m.gguf` via `llama.cpp`, `0` internet calls) | `POST http://127.0.0.1:11435/v1/chat/completions` |
| **Local AppServer & Static Chunk MIME** | **`8.55 ms` TTFB · `13/13` static JS/CSS chunks verified · `0` `nosniff` errors** | `siraos-qa` Gate 41 |
| **Binary Linkage Audit (`ldd`)** | `siraos-siraengine`, `siraos-wm`, `siraos-shell`, `siraos-siracore`: **0% CEF/WebKit/Gecko/Electron** · `siraos-hyperengine`: links `libcef` (`0%` Electron) | `ldd /usr/bin/siraos-*` |
| **Internal Integrity & Conformance** | **`184/184` Ed25519+SHA-256 verified** · **`41/41` internal self-checks PASS** · **`4/4` `SIRAOS-BROWSER-VAULT-LOCK-V1`** | `siraos-integrity verify` · `siraos-qa` |

### Transparent Verification & Maturity Status

| Capability Domain | Verified Internally & Reproducible Today | Still Requires External Third-Party Validation |
| :--- | :--- | :--- |
| **Bootable OS, ISO & Cloud OTA** | Signed `233.6 MB` UEFI Secure Boot base ISO (`SHA-256` + GPG) + Zero-Leak `r333` Cloud OTA bundles (`arm64` & `all`) | Independent bare-metal installs across diverse third-party x86_64/ARM64 laptops & desktops |
| **Tri-Engine Browser & Financial Isolation** | Live `CEF 158` + isolated `Gecko 162` running on booted VM; `ldd` audit of `SiraEngine™ 2.0`; `SIRAOS-BROWSER-VAULT-LOCK-V1` enforced | Independent Speedometer 3.0 / JetStream 2 / Web Platform Tests lab runs & external bank/PCI-DSS security audit |
| **Security & Cryptography** | `184/184` Ed25519 artifact seal, OpenSSL 3.5.5 FIPS 203/204, LUKS2/TPM 2.0, AppArmor, `nftables`, SPDX 2.3 SBOM | Independent third-party penetration test, formal SOC 2 Type II / ISO 27001 certification, public CVE history |
| **106-App Ecosystem & Commercial Adoption** | Live 106-app catalog ([`docs/APPS_DIRECTORY_106.md`](./docs/APPS_DIRECTORY_106.md)), live screenshots, native `siraHost Studio` & enterprise suite | Public independent user reviews, multi-seat enterprise customer deployments & OEM factory preload agreements |

### Run Independent Verification Yourself (1 Command)

Boot the signed UEFI Secure Boot ISO in QEMU, VirtualBox, Parallels, or bare metal (full guide in [`docs/INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md`](./docs/INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md)), upgrade to `r333` via `sudo siraos-updatectl upgrade`, and run:

```bash
bash scripts/independent-auditor-verify.sh
```

---

## Official siraOS Version Naming Lineage — *Sovereign Landmarks & Great Summits Series*

| Gen | Release Name | Version / Era | Landmark Origin | Defining Milestone |
| :---: | :--- | :--- | :--- | :--- |
| 1–8 | **Benin → Olumo → Idanre → Obudu → Yankari → Aso → Zuma → Ruwenzori** | `1.0 – 8.9` | West & East African Monoliths & Highlands | Genesis POSIX base through C++20/GTK4 desktop rewrite & on-device AI daemon |
| 9 | **siraOS 9 Simien** | `9.0 – 9.9 LTS` | Simien Mountains — Roof of Africa | Ring-0 `siraos_platform.ko`, clean-room `SiraEngine™ 1.0`, `SiraCore™` C17 research core, `SQOV-1024` |
| **10** | **siraOS 10 Kibo** *(Current Flagship)* | **`10.0.7 LTS (Build r333)`** | **Kibo Summit (5,895 m) — Kilimanjaro** | **4-Stage Nyquist Liquid Glass, Tri-Engine Sir A Browser (`SiraEngine™ 2.0` + `CEF 158` + Isolated `Gecko 162` Financial Environment), Atomic Checksum-Verified App Engine, 12-App Enterprise Financial/Web Suite (`106` total cataloged apps), `184/184` Ed25519 Seal & `41/41` Internal Conformance** |
| 11–15 | **Atlas → Serengeti → Zambezi → Sahara → Victoria** | `11.0 – 15.0 LTS` (2027+) | Continental Summits, Rivers & Plains | Distributed Multi-Node Neural Mesh, WPT expansion, Spatial Desktop & Sovereign Compute Grid |

---

## Key Repository Artifacts & Portals

- **Architecture Provenance (Original vs. Inherited):** [`docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md`](./docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md)
- **Independent Verification & Benchmarks Guide:** [`docs/INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md`](./docs/INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md) · [`scripts/independent-auditor-verify.sh`](./scripts/independent-auditor-verify.sh)
- **Raw `r333` Live Benchmark JSON:** [`benchmarks/siraos-10.0.7-r333-live-benchmarks.json`](./benchmarks/siraos-10.0.7-r333-live-benchmarks.json) · [`benchmarks/siraos-verify-benchmark.py`](./benchmarks/siraos-verify-benchmark.py)
- **Complete `106`-App Catalog Directory:** [`docs/APPS_DIRECTORY_106.md`](./docs/APPS_DIRECTORY_106.md)
- **Cryptographic & Security Audit Pack (`10.0.7 LTS`):** [`audit/CRYPTOGRAPHIC_SECURITY_AUDIT_10.0.7.md`](./audit/CRYPTOGRAPHIC_SECURITY_AUDIT_10.0.7.md) · [`audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md`](./audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md) · [`SECURITY.md`](./SECURITY.md)
- **Evaluator & OEM Kit (`41/41` Live Output):** [`evaluator-kit/EVALUATOR_AND_OEM_TRYOUT_GUIDE.md`](./evaluator-kit/EVALUATOR_AND_OEM_TRYOUT_GUIDE.md) · [`evaluator-kit/siraos-qa-live-41of41.json`](./evaluator-kit/siraos-qa-live-41of41.json)
- **Open-Source Core Code:** [`engine/`](./engine/) (`SiraEngine™ 2.0` C++20) · [`kernel/`](./kernel/) (`SiraCore™` C17 Research Core) · [`jit-ui/`](./jit-ui/) (`siraos-jit-host`) · [`scripts/`](./scripts/) · [`oem/oem-autoinstall.yaml`](./oem/oem-autoinstall.yaml)
- **Official Website & OTA Feed:** https://siraosstudio.com/ · [Live OTA Feed JSON](https://siraosstudio.com/downloads/siraos-ota-feed.json) · [GitHub Release `v10.0-lts`](https://github.com/discointrade/siraOS/releases/tag/v10.0-lts)
- **Founder & Direct Audit / OEM Contact:** [Nosakhare Alex Usiomoifo (Sir A)](https://siraosstudio.com/founder/) · `info@siraosstudio.com` · `nosa.telecom@msn.com`

© 2026 Nosakhare Alex Usiomoifo (Sir A) · Sir A Studios. & NT Network Solutions. Public documentation, verification scripts, `SiraEngine™ 2.0` (`engine/`), and `SiraCore™` (`kernel/`) licensed under Apache-2.0 / CC-BY-4.0 / CC0 as noted per directory.
