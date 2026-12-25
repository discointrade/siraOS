[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25105582.svg)](https://doi.org/10.5281/zenodo.25105582)

![siraOS 10 Kibo (10.0.7 LTS) Sovereign Ecosystem Banner](./assets/siraos-ecosystem-banner.png)

# siraOS 10 Kibo (`10.0.7 LTS · Build r325`)

**Linux 7.0-Based POSIX Workstation Operating System with Pure C++20/GTK4 Desktop (`0%` Electron), 4-Stage Nyquist Liquid Glass, Tri-Engine Sovereign Browser (`SiraEngine™ 2.0` + `CEF 158` + Mozilla `Gecko 162` Financial Vault), Post-Quantum `SQOV-1024`, Offline Local AI & Vulkan 1.4**

**Created, Owned & Architected by [Nosakhare Alex Usiomoifo (Sir A)](https://siraosstudio.com/founder/)** — Founder of **Sir A Studios.** & **NT Network Solutions.** (Benin City heritage · Abuja, Nigeria · Global Operations)

[![Official Website](https://img.shields.io/badge/Official_Website-siraosstudio.com-003087?style=for-the-badge)](https://siraosstudio.com/)
[![Latest Release](https://img.shields.io/badge/Release-siraOS_10_Kibo_(10.0.7_LTS)-15803d?style=for-the-badge)](https://github.com/discointrade/siraOS/releases/tag/v10.0-lts)
[![Architecture Provenance](https://img.shields.io/badge/Architecture-Original_vs_Inherited-0f766e?style=for-the-badge)](#architecture-provenance-original-vs-inherited-components)
[![QA Certified](https://img.shields.io/badge/siraos--qa-40%2F40_PASS_(99.9%2F100)-059669?style=for-the-badge)](#reproducible-verification--cryptographic-audit)
[![Ed25519 Sealed](https://img.shields.io/badge/Ed25519_Integrity-183%2F183_Verified-0f766e?style=for-the-badge)](#reproducible-verification--cryptographic-audit)
[![Wikidata siraOS](https://img.shields.io/badge/Wikidata_siraOS-Q142464120-006699?style=for-the-badge)](https://www.wikidata.org/wiki/Q142464120)
[![Wikidata Founder](https://img.shields.io/badge/Wikidata_Founder-Q142464121-006699?style=for-the-badge)](https://www.wikidata.org/wiki/Q142464121)

---

## Architecture Provenance: Original vs. Inherited Components

> **Full Engineering Transparency:** `siraOS 10 Kibo` and `Sir A Browser` combine **original systems engineering by Sir A Studios / NT Network Solutions** with **explicitly credited upstream open-source foundations** (Linux 7.0, Chromium/CEF 158, Mozilla Gecko 162, GTK4, Cairo/Pango, OpenSSL 3.5.5, `llama.cpp`, ONNX Runtime, Btrfs, AppArmor, PipeWire, Mesa/Vulkan).
>
> **Important Browser Clarification:**
> - **`SiraEngine™ 2.0`** ([`engine/`](./engine/), `6,460` lines of Apache-2.0 C++20) is our **independently developed clean-room lightweight rendering & AI-DOM core** verified via `ldd` to have **zero Chromium, Blink, V8, WebKit, or Mozilla Gecko linkage** (built atop standard OS libraries: `libcurl`, `OpenSSL`, `Cairo`, `Pango`, `GdkPixbuf/librsvg`, `X11`).
> - **`Sir A Browser`** (the complete consumer web browser shipping in `siraOS`) is **not** solely SiraEngine and is **not** independent of existing browser engines — it is a **Tri-Engine Hybrid Browser** uniting our **original C++20 UI shell & `SiraEngine™ 2.0`** with **inherited upstream Chromium `CEF 158` (Blink + V8)** for complex SPAs/WebGL/DRM/MV3 extensions and **inherited upstream Mozilla `Gecko 162`** for the permanently locked **Verified Financial Vault** (`SIRAOS-BROWSER-VAULT-LOCK-V1`: PayPal, banking, 3-D Secure, strict WAF portals).
>
> Full deep-dive & provenance matrix: **[`docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md`](./docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md)**

### Sir A Browser — Tri-Engine Hybrid Architecture (Original vs. Inherited)

```mermaid
flowchart TD
    classDef original fill:#003087,stroke:#0ea5e9,stroke-width:2px,color:#ffffff
    classDef inherited fill:#334155,stroke:#94a3b8,stroke-width:2px,color:#f8fafc
    classDef router fill:#0f766e,stroke:#34d399,stroke-width:2px,color:#ffffff

    SHELL["Sir A Browser Native Shell & UI<br/>ORIGINAL · C++20/X11 · Frameless Liquid Glass, Vertical Tabs,<br/>PDF Annotations, Zero-Reload Persistence & AI RAM Governor"]:::original
    ROUTER{"Adaptive Security & Policy Router<br/>ORIGINAL · SIRAOS-BROWSER-VAULT-LOCK-V1"}:::router

    T1["Tier 1: SiraEngine™ 2.0<br/>ORIGINAL · 6,460 LOC Clean-Room C++20 (engine/)<br/>SiraNet · SiraDOM · SiraStyle · SiraLayout (Flex/Grid)<br/>SiraJS AST VM · SiraPaint (Cairo/Pango) · SiraAI-DOM<br/>ldd Verified: 0% Chromium / Blink / WebKit / Gecko"]:::original
    T2["Tier 2: CEF 158 — Blink + V8<br/>INHERITED UPSTREAM · Chromium / CEF<br/>Heavy SPAs · WebGL/WebGPU · WebRTC<br/>Widevine DRM · Chrome MV3 Extensions · OOPIF Parity"]:::inherited
    T3["Tier 3: Mozilla Gecko 162 Financial Vault<br/>INHERITED UPSTREAM · Mozilla Gecko<br/>Permanently Locked Universal Default<br/>PayPal · Global Banking · 3DS · Strict WAF<br/>Zero Script Injection · Chromeless XShape Viewport"]:::inherited

    SHELL --> ROUTER
    ROUTER -->|"Reader / Lightweight /<br/>Tracker-Free / AI-DOM"| T1
    ROUTER -->|"General Web / SPAs /<br/>Media / DRM / MV3"| T2
    ROUTER -->|"PayPal / Banking / 3DS /<br/>Strict WAF / Auto-Promoted"| T3
```

### siraOS 10 Kibo — System Layer Provenance Summary

| System Layer | Original (Sir A Studios / NT Network Solutions) | Inherited Upstream Open-Source Foundations |
| :--- | :--- | :--- |
| **Kernel & Hardware** | Ring-0 PKCS#7-signed **`siraos_platform.ko`** module, 5 EEVDF/TCP BBR+fq patches, and **`SiraCore™` C17 microkernel research core** ([`kernel/`](./kernel/), standalone capability-IPC/RT verification runtime — does *not* replace Linux in production) | **Linux `7.0` (`7.0.0-44-generic` SMP `PREEMPT_DYNAMIC`)** production kernel + Debian/Ubuntu POSIX userland (`237` tracked packages in SPDX 2.3 SBOM) |
| **Graphics, Compositor & Shell** | Pure C++20 **`siraos-wm`** (4-Stage Nyquist Liquid Glass X11/XRender compositor), **`siraos-shell`** (`0%` Electron on native siraOS), and **106 first-party desktop apps** | **GTK4**, **Cairo**, **Pango**, **HarfBuzz**, **Xorg/XRender/XDamage**, **Mesa / Vulkan 1.4**, **PipeWire** |
| **Browser Subsystem** | **`SiraEngine™ 2.0`** ([`engine/`](./engine/), `6,460` LOC clean-room C++20 rendering & AI-DOM core), Sir A Browser native C++20 shell, policy router & AI RAM hibernator | **Chromium Embedded Framework (`CEF 158` / Blink + V8)** for general web/SPA/DRM/MV3; **Mozilla `Gecko 162`** for the locked **Verified Financial Vault** & Social Studio Hub |
| **Local AI & Orchestration** | **`SiraHyperCore™`**, **`SiraNeurald`**, **`siraos-jit-host`** (`0.088 ms` GTK4 UI compiler), **`SiraChronos`**, **`siraos-ai-governor`**, **Living Sentinel** | **`llama.cpp`**, **Ollama**, **ONNX Runtime `1.23`**, open-weight models (**Qwen**, **DeepSeek**) |
| **Security, Storage & Apps** | **`SQOV-1024`** vault layer, **`siraos-integrity`** (`183/183` Ed25519 seal), **`siraos-mdmctl`**, **`siraos-threatctl`**, **`siraos-appbridge`**, **`siraos-sdk v2.0`** | **OpenSSL `3.5.5`** (NIST FIPS 203 `ML-KEM-1024` / FIPS 204 `ML-DSA-87`), **Btrfs**, **LUKS2**, **TPM 2.0**, **AppArmor**, **nftables**, **Flatpak**, **Podman**, **Distrobox**, **Wine/Box64/Proton** |

---

## Official siraOS Version Naming Lineage — *Sovereign Landmarks & Great Summits Series*

Every major generation of **siraOS** carries a landmark name rooted in the Founder's Benin City heritage and ascending Africa's and the world's iconic monoliths, highlands, rivers, and summits:

| Gen | Release Name | Version / Era | Landmark Origin | Defining Milestone |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **siraOS 1 Benin** | `1.0 – 1.9` | Benin City, Edo State — Royal Bini Heritage Origin | Genesis POSIX workstation blueprint & architecture foundation. |
| 2 | **siraOS 2 Olumo** | `2.0 – 2.9` | Olumo Rock, Abeokuta — Ancient Granite Fortress | Immutable filesystem hardening, encrypted vaults & sandboxing. |
| 3 | **siraOS 3 Idanre** | `3.0 – 3.9` | Idanre Hills — The 660 Steps Above the Clouds | First unified native graphical shell, Dock & window compositing. |
| 4 | **siraOS 4 Obudu** | `4.0 – 4.9` | Obudu Mountain Plateau — High-Altitude Sanctuary | Native office productivity (`SiraWork`), media & studio roots. |
| 5 | **siraOS 5 Yankari** | `5.0 – 5.9` | Yankari Warm Springs — Perpetual Living Flow | Zero-trust Continuity, cloud relay mesh & cross-device sync. |
| 6 | **siraOS 6 Aso** | `6.0 – 6.9` | Aso Rock, Abuja — Sovereign Capital Monolith | Enterprise security enclave, LUKS2 + TPM 2.0 & OEM readiness. |
| 7 | **siraOS 7 Zuma** | `7.0 – 7.9` | Zuma Rock — The Great Monolith Gateway | Pure C++20/GTK4 native desktop rewrite (`0%` Electron) & 2× Retina. |
| 8 | **siraOS 8 Ruwenzori** | `8.0 – 8.9` | Ruwenzori Range — Mountains of the Moon | On-device `SiraNeurald` AI daemon, offline RAG & silicon governor. |
| 9 | **siraOS 9 Simien** | `9.0 – 9.9 LTS` | Simien Mountains — Roof of Africa | Ring-0 signed `siraos_platform.ko`, clean-room `SiraEngine™ 1.0`, `SiraCore™` C17 research core, `SQOV-1024` & Vulkan gaming. |
| **10** | **siraOS 10 Kibo** *(Current Flagship)* | **`10.0.7 LTS (Build r325)`** | **Kibo Summit (5,895 m) — Crown of Kilimanjaro** | **4-Stage Nyquist Liquid Glass compositor, Tri-Engine Sir A Browser (`SiraEngine™ 2.0` + `CEF 158` + Locked Mozilla `Gecko 162` Financial Vault), Zero-Reload Tab/Form Persistence, `siraOS Neural Continuum™`, Enterprise MDM/UEM, 106 Native Apps & `183/183` Ed25519 Seal.** |
| 11 | **siraOS 11 Atlas** | `11.0 LTS` (2027) | Atlas Mountains — The Titan Range | Distributed Multi-Node Neural Mesh, `SiraEngine™` WPT expansion & SiraOrbit DTN. |
| 12 | **siraOS 12 Serengeti** | `12.0 LTS` (2028) | Serengeti Plains — Endless Living Ecosystem | Autonomous Multi-Device Cognitive Fabric & Spatial Desktop. |
| 13 | **siraOS 13 Zambezi** | `13.0 LTS` (2029) | Zambezi River & Falls — Unstoppable Kinetic Force | Low-Latency Edge Interconnects & High-Compute Workstations. |
| 14 | **siraOS 14 Sahara** | `14.0 LTS` (2030) | The Sahara — Infinite Horizon | Zero-Trust Sovereign Compute Grid & Post-Quantum Mesh. |
| 15 | **siraOS 15 Victoria** | `15.0 LTS` (2031+) | Lake Victoria & Mosi-oa-Tunya — Sovereign Crown | Next-Decade Sovereign AI Operating Fabric. |

---

## Benchmarks & Engineering Evaluation Methodology

We separate **independently reproducible hardware measurements** from our **internal comparative rubric**:
1. **Reproducible Live Hardware Telemetry:** Run `python3 benchmarks/siraos-verify-benchmark.py` on any booted x86_64 or ARM64 machine to reproduce OpenSSL 3.5.5 AES-256-GCM (`5,999 MB/s`), SQLite3 WAL (`587,264 writes/s`), ONNX Runtime 1.23 (`222,385 inf/s`), offline `llama.cpp` (`55.6 tok/s`), `siraos-wm` frame pacing (`0.09–0.16 ms`), `ldd` linkage of `SiraEngine™ 2.0`, and `40/40` `siraos-qa` functional gates.
2. **10-Pillar Internal Weighted Rubric vs. Top 6 Operating Systems:** Our self-published engineering feature & telemetry comparison matrix ([`benchmarks/siraos-10-kibo-vs-top6-os-benchmark.json`](./benchmarks/siraos-10-kibo-vs-top6-os-benchmark.json) · [CSV](./benchmarks/siraos-10-kibo-vs-top6-os-benchmark.csv)) — openly published so external reviewers can inspect or re-weight every pillar independently.

| # | Evaluation Pillar (Internal Weighted Rubric) | `siraOS 10 Kibo (10.0.7 LTS · r325)` Evidence | **siraOS 10 Kibo** | macOS 26 Tahoe | Windows 11 25H2 | Ubuntu 26.04 | ChromeOS | Fedora 43 | FreeBSD 14 |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | **Compositor Speed, 60 FPS & 4-Stage Liquid Glass** | 4-Stage Nyquist Liquid Glass XRender pyramid · 0.09–0.16 ms WM avg · ~202 MB core WM+Shell RSS | **9.9** | 9.7 | 8.8 | 8.7 | 9.0 | 8.9 | 7.5 |
| 2 | **Visual Craft & Liquid Retina Desktop Polish** | 2× Liquid Retina XDR Sovereign Graphite · Pure C++20/GTK4 shell + Symmetrically Cushioned Dock | **9.9** | 9.8 | 8.9 | 8.7 | 8.5 | 8.8 | 6.8 |
| 3 | **Process Isolation, Living Sentinel & Persistence** | 6 cgroups v2 QoS slices · Living Sentinel GTK4 AI Self-Heal · Zero-Reload Tab & Form Persistence | **10.0** | 9.6 | 8.7 | 9.2 | 9.4 | 9.2 | 9.4 |
| 4 | **Kernel, Ring-0 Module & Research Microkernel** | Inherited Linux 7.0 PREEMPT_DYNAMIC + Original `siraos_platform.ko` + `SiraCore™` C17 research core (109.8 ns IPC) | **9.9** | 9.6 | 9.2 | 9.3 | 9.1 | 9.4 | 9.5 |
| 5 | **Security, Rapid Patching & 183/183 Ed25519 Seal** | `183/183` Ed25519+SHA-256 sealed · `SQOV-1024` (OpenSSL 3.5.5 ML-KEM-1024/ML-DSA-87) · LUKS2/TPM 2.0 · SIEM OCSF/CEF | **10.0** | 9.6 | 9.0 | 8.8 | 9.5 | 9.2 | 9.3 |
| 6 | **Tri-Engine Hybrid Browser & Financial Vault** | Original `SiraEngine™ 2.0` (`engine/`, 0% Chromium/Gecko) + Inherited `CEF 158` + Locked Mozilla `Gecko 162` Financial Vault | **10.0** | 9.5 | 8.9 | 8.6 | 9.3 | 8.6 | 7.8 |
| 7 | **AI-First OS Core, Offline Inference & Continuum™** | Original `SiraHyperCore™`/`SiraNeurald` + `0.088 ms` JIT UI over upstream `llama.cpp` & ONNX Runtime 1.23 | **10.0** | 9.0 | 8.6 | 6.9 | 8.2 | 6.7 | 5.5 |
| 8 | **Built-In First-Party Suite (106 Apps) & AppBridge** | 106 first-party native apps + 7-runtime AppBridge (`.deb`, Flatpak, Podman, Distrobox, Wine/Box64, Android LXC, AppImage) | **9.9** | 9.5 | 9.4 | 8.2 | 7.9 | 8.1 | 6.5 |
| 9 | **Enterprise MDM/UEM, Paid SLAs & Atomic Btrfs** | `siraos-mdmctl` (CIS/NIST/SOC2/ISO27001/HIPAA) · 21 atomic Btrfs subvolumes · Paid 99.9%–99.999% SLAs | **10.0** | 9.5 | 9.3 | 8.9 | 9.1 | 9.3 | 9.5 |
| 10 | **Developer SDK, SBOM & Incident Telemetry** | `siraos-sdk v2.0` + Ed25519 `.siraapp` signing + `237`-pkg SPDX 2.3 SBOM + SIEM OCSF/CEF + OEM Kit | **10.0** | 9.8 | 9.4 | 9.5 | 8.0 | 9.4 | 8.8 |
| **∑** | **Internal Weighted Rubric Score (`/10`)** | **`40/40` `siraos-qa` PASS · `183/183` Ed25519 Sealed · `4/4` Financial Vault Lock · `237`-pkg SPDX 2.3 SBOM** | **9.96** | **9.56** | **9.02** | **8.68** | **8.80** | **8.76** | **8.06** |

---

## Reproducible Verification & Cryptographic Audit

- **Architecture Provenance & Diagrams (Original vs. Inherited):** [`docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md`](./docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md)
- **Complete Clean-Room `SiraEngine™ 2.0` C++20 Source (`6,460` lines + `Makefile`):** [`engine/`](./engine/)
- **Signed Universal UEFI Secure Boot ISO (`233.6 MB`, auto-updates via Cloud OTA to `10.0.7 LTS Kibo`):** [GitHub Release `v10.0-lts`](https://github.com/discointrade/siraOS/releases/tag/v10.0-lts) · [Live OTA Feed JSON](https://siraosstudio.com/downloads/siraos-ota-feed.json)
- **Open-Source Apache-2.0 Benchmark Harness:** [`benchmarks/siraos-verify-benchmark.py`](./benchmarks/siraos-verify-benchmark.py)
- **SPDX 2.3 SBOM (`237` tracked components / `2,486` OS packages):** [`audit/SBOM_siraOS_10.0.6_LTS.spdx.json`](./audit/SBOM_siraOS_10.0.6_LTS.spdx.json)
- **Open-Source Core Code:** [`engine/`](./engine/) (`SiraEngine™ 2.0` C++20) · [`kernel/`](./kernel/) (`SiraCore™` C17 Research Core) · [`jit-ui/`](./jit-ui/) (`siraos-jit-host`) · [`scripts/`](./scripts/) · [`oem/oem-autoinstall.yaml`](./oem/oem-autoinstall.yaml)

---

## Authoritative Global Portals & Knowledge Graph

- **Official Website & Store:** https://siraosstudio.com/ · https://discointrade.github.io/siraOS/ · https://siraos.netlify.app/
- **Architecture & Provenance Spec:** https://siraosstudio.com/siraos/#architecture-provenance
- **Founder Dossier (`Nosakhare Alex Usiomoifo · Sir A`):** https://siraosstudio.com/founder/ · https://nosakhare-alex-usiomoifo.netlify.app/
- **Wikidata Q-IDs:** [siraOS (`Q142464120`)](https://www.wikidata.org/wiki/Q142464120) · [Founder (`Q142464121`)](https://www.wikidata.org/wiki/Q142464121) · [Sir A Studios (`Q142464119`)](https://www.wikidata.org/wiki/Q142464119) · [NT Network Solutions (`Q142464122`)](https://www.wikidata.org/wiki/Q142464122)
- **Archival DOI & Mirrors:** [Zenodo `10.5281/zenodo.25105582`](https://doi.org/10.5281/zenodo.25105582) · [SourceForge](https://sourceforge.net/projects/siraos/) · [YouTube `@siraOS_official`](https://www.youtube.com/@siraOS_official)
- **Direct Contact (OEM, Enterprise, Press & Technical Audit):** `info@siraosstudio.com` · `nosa.telecom@msn.com`

© 2026 Nosakhare Alex Usiomoifo (Sir A) · Sir A Studios. & NT Network Solutions. Public documentation, benchmark datasets, `SiraEngine™ 2.0` (`engine/`), and `SiraCore™` (`kernel/`) licensed under Apache-2.0 / CC-BY-4.0 / CC0 as noted per directory.
