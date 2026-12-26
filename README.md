[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25105582.svg)](https://doi.org/10.5281/zenodo.25105582)

![siraOS 10 Kibo (10.0.7 LTS · Build r333) Sovereign Ecosystem Banner](./assets/siraos-ecosystem-banner.png)

# siraOS 10 Kibo (`10.0.7 LTS · Build r333`)

**Linux 7.0-Based POSIX Workstation Operating System · Pure C++20/GTK4 Desktop Shell (`0%` Electron) · Tri-Engine Hybrid Sir A Browser (`SiraEngine™ 2.0` + Upstream `CEF 158` + Isolated Mozilla `Gecko 162` Financial Environment) · On-Device Local AI (`llama.cpp` / ONNX) · `106` Cataloged Applications**

**Created & Architected by [Nosakhare Alex Usiomoifo (Sir A)](https://siraosstudio.com/founder/)** — Founder of **Sir A Studios.** & **NT Network Solutions.** (Benin City heritage · Abuja, Nigeria · Global Operations)

[![CI Build & Verify](https://github.com/discointrade/siraOS/actions/workflows/release-audit.yml/badge.svg)](https://github.com/discointrade/siraOS/actions/workflows/release-audit.yml)
[![Official Website](https://img.shields.io/badge/Official_Website-siraosstudio.com-003087?style=for-the-badge)](https://siraosstudio.com/)
[![Latest Release](https://img.shields.io/badge/Release-siraOS_10_Kibo_(10.0.7_LTS_r333)-15803d?style=for-the-badge)](./docs/REPRODUCIBLE_RC_BUILD_GUIDE.md)
[![Technical Audit](https://img.shields.io/badge/Technical_Audit-10.0.7_r333-0f766e?style=for-the-badge)](./docs/TECHNICAL_AUDIT_10.0.7_r333.md)
[![SiraEngine 2.0](https://img.shields.io/badge/SiraEngine_2.0-40%2F40_Standards_%26_Fuzz_CI_%2B_ASan%2BUBSan-1d4ed8?style=for-the-badge)](./docs/SIRAENGINE_STANDARDS_AND_COMPATIBILITY.md)
[![Public Trial & Known Issues](https://img.shields.io/badge/Public_Trial-Known_Issues_%26_Raw_Benchmarks-b45309?style=for-the-badge)](./docs/PUBLIC_TRIAL_AND_KNOWN_ISSUES.md)
[![Internal Conformance](https://img.shields.io/badge/Internal_Self--Checks-41%2F41_PASS-059669?style=for-the-badge)](#independent-verification--reproducible-benchmarks)
[![Ed25519 Sealed](https://img.shields.io/badge/Ed25519_Integrity-184%2F184_Verified-0f766e?style=for-the-badge)](#independent-verification--reproducible-benchmarks)
[![Official Wiki](https://img.shields.io/badge/Official_Wiki-siraOS_%7C_Founder_%7C_NT_Network-2563eb?style=for-the-badge)](https://github.com/discointrade/siraOS/wiki)
[![Wikidata siraOS](https://img.shields.io/badge/Wikidata_siraOS-Q142464120-006699?style=for-the-badge)](https://www.wikidata.org/wiki/Q142464120)
[![Wikidata Founder](https://img.shields.io/badge/Wikidata_Founder-Q142464121-006699?style=for-the-badge)](https://www.wikidata.org/wiki/Q142464121)
[![Wikidata NT Network Solutions](https://img.shields.io/badge/Wikidata_NT_Network-Q142464122-006699?style=for-the-badge)](https://www.wikidata.org/wiki/Q142464122)
[![YouTube](https://img.shields.io/badge/YouTube-%40siraOS__official-FF0000?style=for-the-badge)](https://www.youtube.com/@siraOS_official)
[![Facebook](https://img.shields.io/badge/Facebook-NT_Network_Solutions-1877F2?style=for-the-badge)](https://www.facebook.com/profile.php?id=61575120080253)

---

## Three Distinct Engineering Tracks

To eliminate ambiguity between **shipping production components** and **long-term clean-room R&D**, this repository organizes siraOS into three explicitly separated tracks:

| Track | Project | Current Status (`10.0.7 LTS · r333`) | Core Architecture & Honest Boundary | Primary Roadmap / Audit |
| :---: | :--- | :--- | :--- | :--- |
| **Track 1** | **`siraOS 10 Kibo`** *(Production OS)* | **Shipping LTS (`10.0.7 · r333`)** | **Linux `7.0.0-44-generic` kernel** + pure C++20/GTK4 shell (`0%` Electron) + Tri-Engine Sir A Browser (`SiraEngine™ 2.0` + transitional `CEF 158` + policy-locked `Gecko 162`) + `106` cataloged apps (`4` compiled native binaries, `7` dedicated app surfaces, `12` enterprise suite apps, `80` integrated workspace modules, `3` external bridges) + offline `llama.cpp` AI + `184/184` Ed25519 seal | [`TECHNICAL_AUDIT_10.0.7_r333.md`](./docs/TECHNICAL_AUDIT_10.0.7_r333.md) |
| **Track 2** | **`SiraEngine™ 2.0`** *(Independent Browser Engine)* | **Active Standalone C++20 Engine (`40/40` WPT-Aligned, JS & Fuzz CI PASS — Release & ASan+UBSan)** | Clean-room C++20 HTML5/CSS3/Flexbox/Grid/JS/Cairo engine ([`engine/`](./engine/)). **`ldd` & `readelf -d` verified in public GitHub Actions CI: `0%` Chromium, CEF, Blink, V8, WebKit, or Gecko linkage.** Runs `40/40` HTML5/CSS3/Layout/JS/Security/Fuzzing tests on every commit. Transitional `CEF 158` & `Gecko 162` remain until full Web Platform Test & banking exit gates are met. | [`SIRAENGINE_INDEPENDENCE_ROADMAP.md`](./docs/SIRAENGINE_INDEPENDENCE_ROADMAP.md) |
| **Track 3** | **`SiraCore™`** *(Experimental C17 Microkernel)* | **Research Prototype (`-std=c17 -Werror` Release & ASan+UBSan PASS)** | Standalone capability-based C17 microkernel core ([`kernel/`](./kernel/), `avgIpcSchedNs: 130.1 ns` Release, `0` leaks/UB under ASan+UBSan). **Does NOT replace Linux 7.0 in production** until bare-metal HAL, SMP, NVMe, and POSIX compatibility milestones pass. | [`SIRACORE_PRODUCTION_ROADMAP.md`](./docs/SIRACORE_PRODUCTION_ROADMAP.md) |

---

## Complete 10-Deliverable Engineering & Due-Diligence Index (`10.0.7 LTS · r333`)

Every claim in this repository is backed by reproducible source code, machine-readable telemetry, and honest maturity classifications:

| # | Deliverable | Artifact Link | Scope & Evidence |
| :---: | :--- | :--- | :--- |
| **1** | **Complete Technical Audit** | [`docs/TECHNICAL_AUDIT_10.0.7_r333.md`](./docs/TECHNICAL_AUDIT_10.0.7_r333.md) | Strict 7-state audit (`IMPLEMENTED AND VERIFIED` through `BROKEN OR INCONSISTENT`) across kernel, browser, shell, AI, security, and apps |
| **2** | **Prioritized Implementation Backlog** | [`docs/IMPLEMENTATION_BACKLOG.md`](./docs/IMPLEMENTATION_BACKLOG.md) | P0–P3 engineering milestones with concrete acceptance tests and exit criteria |
| **3** | **SiraEngine™ Independence Roadmap** | [`docs/SIRAENGINE_INDEPENDENCE_ROADMAP.md`](./docs/SIRAENGINE_INDEPENDENCE_ROADMAP.md) | Dependency map, measurable `CEF 158` / `Gecko 162` removal milestones & WPT targets |
| **4** | **SiraCore™ Production Roadmap** | [`docs/SIRACORE_PRODUCTION_ROADMAP.md`](./docs/SIRACORE_PRODUCTION_ROADMAP.md) | Clear Linux 7.0 production vs. SiraCore C17 research boundary + ASan/UBSan test log |
| **5** | **Upgraded Source & Executed Tests** | [`engine/`](./engine/) · [`kernel/`](./kernel/) · [`evaluator-kit/`](./evaluator-kit/) | Real `sira_js.h` `AstKind::Return` bug fix, external CSS fetch, `8/8` Release & ASan+UBSan conformance logs, `SiraCore` ASan/UBSan proof |
| **6** | **Hardware Compatibility Matrix** | [`docs/HARDWARE_COMPATIBILITY_MATRIX.md`](./docs/HARDWARE_COMPATIBILITY_MATRIX.md) | Honest matrix separating live-verified ARM64 Parallels VM from x86-64/ARM64 bare-metal testing queue |
| **7** | **Reproducible Live Benchmarks** | [`benchmarks/siraos-10.0.7-r333-live-benchmarks.json`](./benchmarks/siraos-10.0.7-r333-live-benchmarks.json) | Raw unedited `r333` boot, RSS, OpenSSL 3.5.5, SQLite3 WAL, offline LLM, and `ldd` measurements (no self-assigned `9.9/10` comparative scores) |
| **8** | **Security & Third-Party Dependency Register + SBOM** | [`docs/SECURITY_AND_DEPENDENCY_REGISTER.md`](./docs/SECURITY_AND_DEPENDENCY_REGISTER.md) · [`audit/SBOM_siraOS_10.0.7_LTS.spdx.json`](./audit/SBOM_siraOS_10.0.7_LTS.spdx.json) | Full upstream dependency disclosure, SPDX 2.3 SBOM (`237` packages), and external audit scope |
| **9** | **Application-by-Application Readiness (`106` Apps)** | [`docs/APPLICATION_READINESS_REPORT_106.md`](./docs/APPLICATION_READINESS_REPORT_106.md) · [`evaluator-kit/app_readiness_106_audit.json`](./evaluator-kit/app_readiness_106_audit.json) | Honest architectural tiering of all `106` cataloged apps (`4` compiled native binaries, `7` dedicated app surfaces, `12` enterprise suite apps, `80` integrated suite modules, `3` wrappers/external) + `106/106` HTTP 200 smoke test |
| **10** | **Independent Evaluator & Verification Kit** | [`docs/INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md`](./docs/INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md) · [`scripts/independent-auditor-verify.sh`](./scripts/independent-auditor-verify.sh) | One-command independent verification & [`scripts/siraos-app-smoke-test.py`](./scripts/siraos-app-smoke-test.py) |

---

## Standalone `SiraEngine™ 2.0` Rendering Proof (`0%` Chromium / CEF / WebKit / Gecko)

Executed directly via `/usr/bin/siraos-siraengine` (compiled from [`engine/`](./engine/) — `ldd` and `readelf -d` linkage proof archived in [`evaluator-kit/siraengine_linkage_audit.txt`](./evaluator-kit/siraengine_linkage_audit.txt)):

| **`SiraEngine™ 2.0` Self-Test (`--selftest` · CSS Grid, Flexbox, Gradient & Live `SiraJS 2.0` DOM Mutation `42`)** | **Live HTTPS Website Rendered Standalone (`--url https://example.com/` · TLS 1.3 · `0.52 ms` Core Render)** |
| :---: | :---: |
| ![SiraEngine 2.0 standalone selftest PNG](./assets/siraengine-proof/siraengine-2.0-selftest.png) | ![SiraEngine 2.0 standalone live example.com PNG](./assets/siraengine-proof/siraengine-2.0-example-com.png) |

- **Conformance Suite (`--conformance-suite`):** **`8/8 PASS` (`ok: true`)** on **both Release (`-O2`)** ([`conformance_release.json`](./evaluator-kit/conformance_release.json)) and **AddressSanitizer + UndefinedBehaviorSanitizer (`-fsanitize=address,undefined`)** ([`conformance_asan_ubsan.json`](./evaluator-kit/conformance_asan_ubsan.json)) — verifying recursive JS (`fib(7)=13`), array accumulation (`sum=15`), CSS3 `--var` resolution (`#123456`), Flexbox geometry, 3-column CSS Grid geometry, live DOM mutation, ZeroTrack blocking, and Cairo non-blank paint (`332` color buckets).
- **`SiraCore™` C17 Microkernel (`kernel/`):** Compiles cleanly with `-std=c17 -Wall -Wextra -Werror` and passes all 7 capability/IPC/RT-preempt/quota invariants on **both Release (`130.1 ns` avg IPC/sched)** and **ASan+UBSan (`0` leaks, `0` UB)** ([`evaluator-kit/siracore_asan_and_release_test.txt`](./evaluator-kit/siracore_asan_and_release_test.txt)).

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
> - **`SiraEngine™ 2.0`** ([`engine/`](./engine/), clean-room Apache-2.0 C++20) is our independently authored rendering & `SiraAI-DOM` core. `ldd /usr/bin/siraos-siraengine` and `readelf -d` confirm **`SiraEngine™ 2.0` itself** links zero Chromium, Blink, V8, WebKit, or Gecko libraries (using standard POSIX/OS libraries: `libcurl`, `OpenSSL`, `Cairo`, `Pango`, `GdkPixbuf/librsvg`, `X11`).
> - **`Sir A Browser` as a complete shipping browser is NOT independent of Chromium or Gecko** — and is **not** a "dual-engine" browser. It is a **Tri-Engine Hybrid Browser** (`0%` Electron) uniting our original C++20 shell & `SiraEngine™ 2.0` with **upstream `CEF 158` (Chromium/Blink/V8)** as a transitional modern web compatibility engine (SPAs, WebGL, DRM, extensions), plus **upstream Mozilla `Gecko 162`** in an isolated, policy-locked profile (`SIRAOS-BROWSER-VAULT-LOCK-V1`) for banking portals, PayPal, 3-D Secure, and strict WAF sites.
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

    T1["Engine 1: SiraEngine™ 2.0 (Target Primary Engine)<br/>ORIGINAL · Clean-Room C++20 (engine/) · 8/8 ASan+UBSan PASS<br/>SiraNet · SiraDOM · SiraStyle · SiraLayout · SiraJS · SiraAI-DOM<br/>ldd/readelf verified: 0% Chromium/CEF/WebKit/Gecko linkage"]:::original
    T2["Engine 2: Chromium Embedded Framework (CEF 158)<br/>TRANSITIONAL UPSTREAM · Blink + V8 (158.0.8127.108)<br/>Modern SPAs · WebGL/WebGPU · WebRTC · DRM · MV3 Extensions"]:::inherited
    T3["Engine 3: Mozilla Gecko 162 Financial Isolation<br/>POLICY-LOCKED UPSTREAM · Mozilla Gecko (Chromeless Profile)<br/>Universal Default for PayPal, Banking, 3DS & Strict WAF<br/>Zero Script Injection · Ed25519 Binary-Integrity Verified Internally"]:::inherited

    SHELL --> ROUTER
    ROUTER -->|"Reader / Lightweight /<br/>AI-DOM Extraction"| T1
    ROUTER -->|"General Web / SPAs /<br/>Media / DRM / MV3"| T2
    ROUTER -->|"PayPal / Banking / 3DS /<br/>Strict WAF / Auto-Promoted"| T3
```

---

## Independent Verification & Reproducible Benchmarks

> **No Self-Published Comparative OS Scores:** We intentionally do **not** present internal QA pass percentages or weighted self-scores (e.g., `9.91/10` or `9.96/10`) as objective comparisons against macOS, Windows, or Linux distributions. Instead, we publish **raw unedited measurements**, **open-source reproduction scripts**, and an explicit boundary between **internally verified capabilities** and **items awaiting external third-party audit**.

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
| **`SiraEngine™ 2.0` Standalone Conformance** | **`8/8 PASS`** (Release & ASan+UBSan) · `example.com` HTTPS rendered in **`0.52 ms`** core time · **`0%` CEF/WebKit/Gecko** | `siraos-siraengine --conformance-suite` |
| **`SiraCore™` C17 Research Microkernel** | **`7/7` invariants PASS** (Release & ASan+UBSan) · **`130.1 ns`** avg IPC/sched · `0` leaks/UB | `siracore-selftest` |
| **Local AppServer & `106`-App Smoke Check** | **`8.55 ms` TTFB · `13/13` static chunks verified · `106/106` HTTP 200 smoke pass** (`4` native binaries, `7` dedicated surfaces, `12` enterprise apps, `80` suite modules, `3` wrappers) | `siraos-qa` Gate 41 · `siraos-app-smoke-test.py` |
| **Internal Integrity & Conformance** | **`184/184` Ed25519+SHA-256 verified** · **`41/41` internal self-checks PASS** · **`4/4` `SIRAOS-BROWSER-VAULT-LOCK-V1`** | `siraos-integrity verify` · `siraos-qa` |

### Run Independent Verification Yourself (1 Command)

Boot the signed UEFI Secure Boot ISO in QEMU, VirtualBox, Parallels, or bare metal (full guide in [`docs/INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md`](./docs/INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md)), upgrade to `r333` via `sudo siraos-updatectl upgrade`, and run:

```bash
bash scripts/independent-auditor-verify.sh
python3 scripts/siraos-app-smoke-test.py
```

---

## Official siraOS Version Naming Lineage — *Sovereign Landmarks & Great Summits Series*

| Gen | Release Name | Version / Era | Landmark Origin | Defining Milestone |
| :---: | :--- | :--- | :--- | :--- |
| 1–8 | **Benin → Olumo → Idanre → Obudu → Yankari → Aso → Zuma → Ruwenzori** | `1.0 – 8.9` | West & East African Monoliths & Highlands | Genesis POSIX base through C++20/GTK4 desktop rewrite & on-device AI daemon |
| 9 | **siraOS 9 Simien** | `9.0 – 9.9 LTS` | Simien Mountains — Roof of Africa | Ring-0 `siraos_platform.ko`, clean-room `SiraEngine™ 1.0`, `SiraCore™` C17 research core, `SQOV-1024` |
| **10** | **siraOS 10 Kibo** *(Current Flagship)* | **`10.0.7 LTS (Build r333)`** | **Kibo Summit (5,895 m) — Kilimanjaro** | **4-Stage Nyquist Liquid Glass, Tri-Engine Sir A Browser (`SiraEngine™ 2.0` + Transitional `CEF 158` + Policy-Locked `Gecko 162` Financial Isolation), Atomic Checksum-Verified App Engine, 12-App Enterprise Financial/Web Suite (`106` total cataloged apps), `184/184` Ed25519 Seal & `41/41` Internal Conformance** |
| 11–15 | **Atlas → Serengeti → Zambezi → Sahara → Victoria** | `11.0 – 15.0 LTS` (2027+) | Continental Summits, Rivers & Plains | Full `SiraEngine™` WPT/JS independence, `SiraCore™` hardware bring-up, Distributed Multi-Node Neural Mesh & Spatial Desktop |

---

## Official Portals & Contact

- **Official Website & OTA Feed:** https://siraosstudio.com/ · [Live OTA Feed JSON](https://siraosstudio.com/downloads/siraos-ota-feed.json) · [GitHub Release `v10.0-lts`](https://github.com/discointrade/siraOS/releases/tag/v10.0-lts)
- **Founder & Direct Audit / OEM Contact:** [Nosakhare Alex Usiomoifo (Sir A)](https://siraosstudio.com/founder/) · `info@siraosstudio.com` · `nosa.telecom@msn.com`

© 2026 Nosakhare Alex Usiomoifo (Sir A) · Sir A Studios. & NT Network Solutions. Public documentation, verification scripts, `SiraEngine™ 2.0` (`engine/`), and `SiraCore™` (`kernel/`) licensed under Apache-2.0 / CC-BY-4.0 / CC0 as noted per directory.
