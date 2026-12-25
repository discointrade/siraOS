# siraOS 10 Kibo (`10.0.7 LTS`) — Architecture Provenance: Original vs. Inherited Components

> **Engineering Transparency Commitment:** Modern operating systems and web browsers combine original systems engineering with battle-tested open-source foundations. This document provides an unambiguous, inspectable architectural breakdown of **which components in `siraOS 10 Kibo` and `Sir A Browser` are originally authored by Sir A Studios / NT Network Solutions**, and **which components are inherited from upstream open-source projects** (Linux, Mozilla Gecko, Chromium/CEF, GTK4, OpenSSL, `llama.cpp`, ONNX Runtime, Btrfs, PipeWire, Mesa/Vulkan, and more).

---

## 1. Sir A Browser — Tri-Engine Hybrid Architecture (Original vs. Inherited)

A critical distinction must always be made between **`SiraEngine™ 2.0`** (our independently developed clean-room C++20 rendering & AI-DOM core) and **`Sir A Browser`** (the complete consumer web browser shipping in `siraOS 10 Kibo`):

- **`SiraEngine™ 2.0` (`engine/`, `/usr/bin/siraos-siraengine`) IS an independently authored clean-room C++20 rendering & AI-DOM engine** (~6,460 lines of original code, zero Chromium/Blink/V8/WebKit/Gecko linkage, verifiable with `ldd` and open-source in [`engine/`](../engine/)). It uses standard OS system libraries (`libcurl`, `OpenSSL`, `Cairo`, `Pango`, `GdkPixbuf/librsvg`, `X11`) and powers lightweight reading, tracker-free browsing, and sub-millisecond `SiraAI-DOM` extraction.
- **`Sir A Browser` as a complete desktop browser is NOT solely SiraEngine and is NOT presented as independent of all existing browser engines.** Instead, it is a **Tri-Engine Sovereign Hybrid Browser** whose **original C++20 UI shell & adaptive policy router** combines:
  1. **Original `SiraEngine™ 2.0`** (Sir A Studios) — lightweight/reader pages, zero-tracker rendering, `SiraAI-DOM` semantic extraction, and ongoing independent rendering engine R&D.
  2. **Inherited `CEF 158` (Chromium Embedded Framework — Blink + V8)** — full W3C web-platform parity for complex modern SPAs, WebGL/WebGPU, WebRTC, Widevine DRM, and Chrome Manifest V3 extensions, managed by our original `siraos-ai-governor` RAM-tier hibernator.
  3. **Inherited Mozilla `Gecko 162` (Permanently Locked Verified Financial Vault — `SIRAOS-BROWSER-VAULT-LOCK-V1`)** — embedded chromeless inside Sir A Browser's native tab viewport (`host_xid`) with XShape rounded `uiHoles` cutouts for PayPal, global banking, 3-D Secure (3DS) payments, strict WAF portals (`xfinity.com`, `verizon.com`, `nordaccount.com`), and Social Studio Hub Meta SSO — guaranteeing genuine consumer-browser TLS/anti-bot trust without script injection.

```mermaid
flowchart TD
    classDef original fill:#003087,stroke:#0ea5e9,stroke-width:2px,color:#ffffff
    classDef inherited fill:#334155,stroke:#94a3b8,stroke-width:2px,color:#f8fafc
    classDef router fill:#0f766e,stroke:#34d399,stroke-width:2px,color:#ffffff

    SHELL["Sir A Browser Native Shell & UI<br/>(ORIGINAL · C++20/X11 · Frameless Liquid Glass, Vertical Tabs,<br/>PDF Annotations, Zero-Reload Persistence, RAM Governor)"]:::original
    ROUTER{"Adaptive Policy & Security Router<br/>(ORIGINAL · SIRAOS-BROWSER-VAULT-LOCK-V1)"}:::router

    T1["Tier 1: SiraEngine™ 2.0<br/>(ORIGINAL · 6,460 LOC Clean-Room C++20)<br/>SiraNet · SiraDOM · SiraStyle · SiraLayout<br/>SiraJS AST VM · SiraPaint · SiraAI-DOM<br/>0% Chromium / Blink / WebKit / Gecko linkage"]:::original
    T2["Tier 2: CEF 158 — Blink + V8<br/>(INHERITED UPSTREAM · Chromium / CEF)<br/>Complex SPAs · WebGL/WebGPU · WebRTC<br/>Widevine DRM · Chrome MV3 Extensions<br/>OOPIF Client Hints Parity · AI RAM Hibernation"]:::inherited
    T3["Tier 3: Mozilla Gecko 162 Financial Vault<br/>(INHERITED UPSTREAM · Mozilla Gecko)<br/>Permanently Locked Universal Default<br/>PayPal · Global Banks · 3DS · Strict WAF<br/>Zero Script Injection · Chromeless XShape Viewport"]:::inherited

    OSLIBS["Standard POSIX / Linux System Libraries<br/>(INHERITED UPSTREAM: libcurl, OpenSSL 3.5.5, Cairo, Pango, X11)"]:::inherited

    SHELL --> ROUTER
    ROUTER -->|"Lightweight / Reader /<br/>Tracker-Free / AI-DOM"| T1
    ROUTER -->|"General Web / SPAs /<br/>Media / DRM / MV3"| T2
    ROUTER -->|"PayPal / Banking / 3DS /<br/>Strict WAF / Auto-Promoted"| T3
    T1 --> OSLIBS
```

---

## 2. Full siraOS 10 Kibo (`10.0.7 LTS`) — System Architecture (Original vs. Inherited)

Just as `Sir A Browser` clearly separates original engineering from upstream web engines, `siraOS 10 Kibo` clearly documents its **inherited POSIX/Linux foundation** versus its **original Sir A Studios / NT Network Solutions subsystems**:

```mermaid
flowchart TB
    classDef original fill:#003087,stroke:#38bdf8,stroke-width:2px,color:#ffffff
    classDef inherited fill:#334155,stroke:#94a3b8,stroke-width:2px,color:#f8fafc
    classDef research fill:#1e3a8a,stroke:#a78bfa,stroke-width:2px,color:#ffffff

    subgraph L4["Layer 4 · Desktop Experience, Browser & Applications"]
        WM["siraos-wm Compositor<br/>(ORIGINAL · C++20 X11/XRender<br/>4-Stage Nyquist Liquid Glass)"]:::original
        SH["siraos-shell & 106 First-Party Apps<br/>(ORIGINAL · C++20/GTK4 · 0% Electron<br/>SiraWork, PulseStudio, SoundBooster, etc.)"]:::original
        BR["Sir A Browser Tri-Engine Hybrid<br/>(ORIGINAL Shell + SiraEngine™ 2.0<br/>+ INHERITED CEF 158 & Gecko 162)"]:::original
        AB["7-Runtime AppBridge Compatibility<br/>(INHERITED: Flatpak, Podman, Distrobox,<br/>Wine 10/Box64/Proton, Android LXC, AppImage)"]:::inherited
    end

    subgraph L3["Layer 3 · Intelligence, Orchestration & Enterprise Control"]
        HC["SiraHyperCore™ & SiraNeurald Orchestrator<br/>(ORIGINAL · Predictive Scheduler, Semantic Memory,<br/>siraos-jit-host, SiraChronos, AI Silicon Governor)"]:::original
        AI_UP["Local AI Inference Runtimes & Open Weights<br/>(INHERITED UPSTREAM: llama.cpp, Ollama,<br/>ONNX Runtime 1.23, Qwen / DeepSeek Models)"]:::inherited
        ENT["Enterprise Fleet, Threat & PQC Layer<br/>(ORIGINAL: SQOV-1024 Vault, siraos-integrity Ed25519,<br/>siraos-mdmctl, siraos-threatctl, siraos-sentinel-guard)"]:::original
    end

    subgraph L2["Layer 2 · Core Userland, Graphics, Audio & Cryptography"]
        UL["POSIX/Linux Base Userland & Libraries<br/>(INHERITED UPSTREAM: Debian/Ubuntu Base · 237 SBOM Pkgs,<br/>GTK4, Cairo, Pango, Xorg, PipeWire, Mesa/Vulkan 1.4,<br/>OpenSSL 3.5.5 FIPS 203/204, Btrfs, LUKS2, AppArmor, nftables)"]:::inherited
    end

    subgraph L1["Layer 1 · Kernel & Hardware Layer"]
        LIN["Linux 7.0 Production Kernel<br/>(INHERITED UPSTREAM · 7.0.0-44-generic SMP PREEMPT_DYNAMIC<br/>+ 5 Sir A EEVDF/BBR+fq Tuning Patches)"]:::inherited
        KMOD["siraos_platform.ko Ring-0 Module<br/>(ORIGINAL · PKCS#7 SHA-512 Signed Linux Kmod<br/>/proc/siraos telemetry & protected PIDs)"]:::original
        SC["SiraCore™ C17 Microkernel Prototype<br/>(ORIGINAL RESEARCH CORE · kernel/sira_microkernel.c<br/>Zero-Dep Capability-IPC & RT-Scheduler Verification Runtime)"]:::research
    end

    L4 --> L3
    L3 --> L2
    L2 --> L1
    KMOD --- LIN
```

---

## 3. Complete Component Provenance Matrix

| Subsystem | Component | Provenance | Concrete Role & Verification Path |
| :--- | :--- | :--- | :--- |
| **Browser (Tier 1)** | **`SiraEngine™ 2.0`** (`/usr/bin/siraos-siraengine`) | **Original (Sir A Studios)** | 6,460-line clean-room C++20 HTML5/CSS3/Flexbox/Grid/SiraJS/Cairo-Pango/AI-DOM engine (`0%` Chromium/Blink/WebKit/Gecko linkage). Open source in [`engine/`](../engine/). |
| **Browser (Shell)** | **Sir A Browser Native Shell & Router** | **Original (Sir A Studios)** | C++20 X11 host viewport, Liquid Glass frameless chrome, Vertical Tabs, PDF Annotations, Zero-Reload Tab/Form Persistence, `siraos-ai-governor` RAM tiering, and Financial Vault enforcer. |
| **Browser (Tier 2)** | **Chromium Embedded Framework (`CEF 158`)** | **Inherited (Upstream Chromium/CEF)** | Blink + V8 standards engine embedded for heavy SPAs, WebGL/WebGPU, Widevine DRM, WebRTC, and Chrome MV3 extensions. |
| **Browser (Tier 3)** | **Mozilla `Gecko 162` Financial Vault** | **Inherited (Upstream Mozilla Gecko)** | Permanently locked (`SIRAOS-BROWSER-VAULT-LOCK-V1`) chromeless viewport for PayPal, banking, 3-D Secure, strict WAF portals, and Social Studio Hub Meta SSO. |
| **Kernel (Production)** | **Linux `7.0` (`7.0.0-44-generic`)** | **Inherited (Upstream Linux Kernel)** | Production bare-metal hardware driver, filesystem, networking, and POSIX syscall kernel (tuned with 5 custom EEVDF/TCP BBR+fq patches). |
| **Kernel (Ring-0)** | **`siraos_platform.ko`** | **Original (Sir A Studios)** | DKMS-built, PKCS#7 SHA-512 signed Ring-0 Linux kernel module exposing `/proc/siraos/kernel_telemetry`, protected PIDs, and `/dev/siraos_core`. |
| **Kernel (Research)** | **`SiraCore™` C17 Microkernel Core** | **Original (Sir A Studios — Research Core)** | Zero-dependency C17 capability-IPC, RT-UI preemption, and memory-quota verification microkernel ([`kernel/sira_microkernel.c`](../kernel/sira_microkernel.c)). Runs as a standalone research/selftest core (`109.8 ns` IPC); does **not** claim to replace the Linux 7.0 driver kernel in production. |
| **Compositor & Shell** | **`siraos-wm` & `siraos-shell`** | **Original (Sir A Studios)** | Pure C++20 X11/XRender/XDamage 4-Stage Nyquist Liquid Glass compositor (`~4.7 MB` RSS) and GTK4/Cairo desktop shell (`0%` Electron on native siraOS). |
| **Graphics / UI Base** | **GTK4, Cairo, Pango, Xorg, Mesa/Vulkan 1.4, PipeWire** | **Inherited (Upstream Open Source)** | Native Linux graphics, vector drawing, font shaping, Vulkan GPU drivers, and pro-audio routing stack. |
| **AI Orchestration** | **`SiraHyperCore™`, `SiraNeurald`, `siraos-jit-host`, `SiraChronos`** | **Original (Sir A Studios)** | Predictive resource orchestration, semantic workspace memory, intent-synthesized native GTK4 UI (`0.088 ms`), Monte-Carlo simulation, and self-healing `Living Sentinel`. |
| **AI Inference & Models** | **`llama.cpp`, Ollama, ONNX Runtime 1.23, Qwen / DeepSeek** | **Inherited (Upstream Open Source)** | Underlying local LLM/ONNX inference engines and open-weight models executed offline on loopback (`127.0.0.1`). |
| **Security & PQC** | **`SQOV-1024`, `siraos-integrity`, `siraos-mdmctl`, `siraos-threatctl`** | **Original (Sir A Studios) over Inherited Primitives** | Original vault architecture, Ed25519 `183/183` artifact sealing, MDM/UEM CLI, and threat controller built atop upstream **OpenSSL 3.5.5** (NIST FIPS 203 `ML-KEM-1024` / FIPS 204 `ML-DSA-87`), **AppArmor**, **LUKS2**, **TPM 2.0**, **nftables**, and **Btrfs**. |
| **First-Party Apps** | **106 Cataloged Native Applications** | **Original (Sir A Studios)** | Native workstation, studio, communication, finance, hosting, and developer applications compiled for `siraOS 10 Kibo`. |
| **Cross-OS Compatibility** | **7-Runtime AppBridge** | **Original Bridge over Inherited Runtimes** | Orchestration layer over upstream `.deb`/APT, Flathub/Flatpak, rootless Podman OCI, Distrobox, Wine 10/Box64/Proton, Android LXC, and AppImage. |

---

## 4. Benchmark Methodology Transparency

To ensure complete integrity for journalists, enterprise evaluators, and open-source reviewers, `siraOS` distinguishes clearly between two categories of evaluation metrics:

1. **Independently Reproducible Raw Hardware Benchmarks:** Measured directly on booted hardware using the open-source Apache-2.0 script [`benchmarks/siraos-verify-benchmark.py`](../benchmarks/siraos-verify-benchmark.py) (`OpenSSL 3.5.5` AES-256-GCM/SHA-256/Ed25519, `SQLite3` WAL throughput, `ONNX Runtime 1.23` latency, `llama.cpp` tokens/sec, `siraos-wm` frame latency, `/proc` RSS footprints, `ldd` shared-library audits, and `40/40` `siraos-qa` functional gates).
2. **Comparative 10-Pillar Top-6 OS Rubric (`9.96/10`):** An **internal weighted engineering evaluation** created by Sir A Studios to compare feature coverage and measured subsystem performance across `siraOS 10 Kibo` and 6 mainstream operating systems. All raw inputs and weights are published openly in [`benchmarks/`](../benchmarks/) so third parties can inspect, dispute, or re-weight every pillar independently.
