# siraOS 10 Kibo (`10.0.7 LTS · Build r333`) — Architecture Provenance: Original vs. Inherited Components

> **Engineering Transparency Commitment:** Modern operating systems and web browsers combine original systems engineering with battle-tested open-source foundations. This document provides an unambiguous, inspectable breakdown of **which components in `siraOS 10 Kibo` and `Sir A Browser` are originally authored by Sir A Studios / NT Network Solutions**, and **which components are inherited from upstream open-source projects** (Linux 7.0, Chromium Embedded Framework `CEF 158`, Mozilla `Gecko 162`, GTK4, WebKitGTK 6.0, OpenSSL 3.5.5, `llama.cpp`, ONNX Runtime, Btrfs, PipeWire, Mesa/Vulkan, and more).

---

## 1. Sir A Browser — Tri-Engine Hybrid Architecture (Original vs. Inherited)

A clear engineering distinction must always be drawn between **`SiraEngine™ 2.0`** and **`Sir A Browser`**:

- **`SiraEngine™ 2.0` (`engine/`, `/usr/bin/siraos-siraengine`)** is our independently authored clean-room C++20 lightweight rendering and `SiraAI-DOM` core (`6,460` lines, Apache-2.0 in [`engine/`](../engine/)). Running `ldd /usr/bin/siraos-siraengine` verifies that **`SiraEngine™ 2.0` itself** links zero Chromium, Blink, V8, WebKit, or Mozilla Gecko libraries (building atop standard OS libraries: `libcurl`, `OpenSSL`, `Cairo`, `Pango`, `GdkPixbuf/librsvg`, `X11`).
- **`Sir A Browser`** (the complete desktop browser shipping in `siraOS 10 Kibo`) is **not** solely SiraEngine, is **not** independent of Chromium or Gecko, and is **not** a "dual-engine" browser. It is a **Tri-Engine Hybrid Browser** (`0%` Electron) whose original C++20 UI shell and adaptive policy router coordinate three distinct engines:
  1. **Engine 1 — Original `SiraEngine™ 2.0` (Sir A Studios):** Lightweight reader rendering, zero-tracker extraction, `SiraAI-DOM` semantic parsing, and ongoing independent engine R&D.
  2. **Engine 2 — Inherited `CEF 158` (Chromium Embedded Framework — Blink + V8, `158.0.8127.108`):** Full web-platform compatibility for complex modern SPAs, WebGL/WebGPU, WebRTC, Widevine DRM, and Chrome Manifest V3 extensions (`siraos-hyperengine` explicitly links `libcef`).
  3. **Engine 3 — Inherited Mozilla `Gecko 162` Isolated Financial Environment (`SIRAOS-BROWSER-VAULT-LOCK-V1`):** Chromeless upstream Mozilla Gecko 162 embedded inside Sir A Browser's native tab viewport (`host_xid`) with XShape rounded cutouts and zero script injection for PayPal, global banking, 3-D Secure, and strict WAF portals.
     - *Audit Clarification:* The policy lock (`SIRAOS-BROWSER-VAULT-LOCK-V1`) is **Ed25519 binary-integrity verified internally** (`siraos-enforce-browser-vault --check`). It is an engineering isolation environment and **does not represent independent banking-regulator, PCI-DSS, or SOC 2 certification** (external security audit scope is published in [`../audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md`](../audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md)).

```mermaid
flowchart TD
    classDef original fill:#003087,stroke:#0ea5e9,stroke-width:2px,color:#ffffff
    classDef inherited fill:#334155,stroke:#94a3b8,stroke-width:2px,color:#f8fafc
    classDef router fill:#0f766e,stroke:#34d399,stroke-width:2px,color:#ffffff

    SHELL["Sir A Browser Native Shell & UI<br/>(ORIGINAL · C++20/X11 · 0% Electron · Frameless Liquid Glass,<br/>Vertical Tabs, Zero-Reload Persistence, AI RAM Governor)"]:::original
    ROUTER{"Adaptive Policy & Security Router<br/>(ORIGINAL · SIRAOS-BROWSER-VAULT-LOCK-V1)"}:::router

    T1["Engine 1: SiraEngine™ 2.0<br/>(ORIGINAL · 6,460 LOC Clean-Room C++20)<br/>SiraNet · SiraDOM · SiraStyle · SiraLayout · SiraJS · SiraAI-DOM<br/>ldd verified: SiraEngine binary has 0% Chromium/WebKit/Gecko linkage"]:::original
    T2["Engine 2: CEF 158 — Blink + V8<br/>(INHERITED UPSTREAM · Chromium / CEF 158.0.8127.108)<br/>Complex SPAs · WebGL/WebGPU · WebRTC · DRM · MV3 Extensions"]:::inherited
    T3["Engine 3: Mozilla Gecko 162 Financial Isolation<br/>(INHERITED UPSTREAM · Mozilla Gecko · Chromeless Profile)<br/>Policy-Locked Default for PayPal, Global Banks, 3DS & Strict WAF<br/>Zero Script Injection · Ed25519 Binary-Integrity Verified Internally"]:::inherited

    OSLIBS["Standard POSIX / Linux System Libraries<br/>(INHERITED UPSTREAM: libcurl, OpenSSL 3.5.5, Cairo, Pango, X11)"]:::inherited

    SHELL --> ROUTER
    ROUTER -->|"Lightweight / Reader /<br/>AI-DOM Extraction"| T1
    ROUTER -->|"General Web / SPAs /<br/>Media / DRM / MV3"| T2
    ROUTER -->|"PayPal / Banking / 3DS /<br/>Strict WAF / Auto-Promoted"| T3
    T1 --> OSLIBS
```

---

## 2. Memory Footprint Honesty: Core Desktop Shell vs. Full Active Workstation

We explicitly distinguish **idle core desktop shell memory** from **total active system memory** under real multi-app, browser, and local AI workloads (measured live on `siraOS 10 Kibo · 10.0.7 LTS · Build r333`, 6 vCPU ARM64, 12 GB RAM):

| Memory Tier | Measured RAM (`r333`) | What Is Running |
| :--- | :---: | :--- |
| **Core Desktop Shell + WM + Xorg** | **`~240–388 MB` RSS** (`387.6 MB` live 2× Retina session) | `siraos-shell`, `siraos-wm`, `Xorg`, `siraos-wallpaperd`, `siraos-propellerd` |
| **Native OS System Daemons** | **`336.3 MB` RSS** | `siraos-hypercore`, `siraos-sentinel-guard`, `siraos-ai-governor`, `siraos-speedboost`, `siraos-neurald`, `siraos-ttsd`, `siraos-capability-broker`, `siraos-oom-guard` |
| **Local App Engine (`127.0.0.1`)** | **`630.4 MB` RSS** | `siraos-appserver` (Next.js loopback UI engine) + `siraos-backend` (FastAPI) |
| **On-Device Local LLM Server** | **`730.8 MB` RSS** | `siraos-llm-server` (`llama.cpp` serving `sira-slm-qwen2.5-0.5b-q4_k_m.gguf` on `127.0.0.1:11435`) |
| **Active Multi-App & Browser Session** | **`~3.6–4.9 GB` RSS** (`7,056 MB` total `free -m` used / `4,864 MB` available on 12 GB) | Active `siraos-apphost` + WebKitGTK app windows (`2,239.9 MB`), `SiraHyperCore CEF 158` browser tabs (`1,407.7 MB`), PipeWire & system services |

---

## 3. Complete Component Provenance Matrix

| Subsystem | Component | Provenance | Concrete Role & Verification Path |
| :--- | :--- | :--- | :--- |
| **Browser (Engine 1)** | **`SiraEngine™ 2.0`** (`/usr/bin/siraos-siraengine`) | **Original (Sir A Studios)** | `6,460`-line clean-room C++20 rendering & `SiraAI-DOM` core (`ldd` confirms `0%` Chromium/WebKit/Gecko inside this binary). Open-source in [`engine/`](../engine/). |
| **Browser (Shell)** | **Sir A Browser Native Shell & Router** | **Original (Sir A Studios)** | C++20/X11 host viewport (`0%` Electron), Liquid Glass chrome, Vertical Tabs, Zero-Reload Persistence, RAM governor, and Financial Isolation enforcer. |
| **Browser (Engine 2)** | **Chromium Embedded Framework (`CEF 158`)** | **Inherited (Upstream Chromium/CEF)** | Blink + V8 standards engine embedded in `/usr/bin/siraos-hyperengine` for modern SPAs, WebGL, DRM, WebRTC, and Chrome MV3 extensions. |
| **Browser (Engine 3)** | **Mozilla `Gecko 162` Financial Isolation** | **Inherited (Upstream Mozilla Gecko)** | Policy-locked (`SIRAOS-BROWSER-VAULT-LOCK-V1`) chromeless profile for PayPal, global banking, 3-D Secure, and strict WAF portals. |
| **Kernel (Production)** | **Linux `7.0` (`7.0.0-44-generic`)** | **Inherited (Upstream Linux Kernel)** | Production bare-metal hardware driver, filesystem, networking, and POSIX syscall kernel (with 5 Sir A EEVDF/TCP BBR+fq patches). |
| **Kernel (Ring-0)** | **`siraos_platform.ko`** | **Original (Sir A Studios)** | DKMS-built, PKCS#7 SHA-512 signed Linux kernel module exposing `/proc/siraos` telemetry & protected PIDs. |
| **Kernel (Research)** | **`SiraCore™` C17 Microkernel Core** | **Original (Sir A Studios — Research Core)** | Zero-dependency C17 capability-IPC & RT-scheduler verification runtime ([`kernel/sira_microkernel.c`](../kernel/sira_microkernel.c)). Does **not** replace Linux 7.0 in production. |
| **Compositor & Shell** | **`siraos-wm`, `siraos-shell`, `siraos-apphost`** | **Original (Sir A Studios)** | Pure C++20 X11/XRender 4-Stage Nyquist Liquid Glass compositor (`198 KB`), desktop shell (`2.2 MB`, `0%` Electron), and native app host (`1.8 MB`). |
| **Graphics / UI Base** | **GTK4, WebKitGTK 6.0, Cairo, Pango, Xorg, Mesa/Vulkan 1.4, PipeWire** | **Inherited (Upstream Open Source)** | Native Linux UI toolkit, webview app host rendering, vector drawing, GPU drivers, and audio routing. |
| **AI Orchestration** | **`SiraHyperCore™`, `SiraNeurald`, `siraos-jit-host`, `SiraChronos`** | **Original (Sir A Studios)** | Predictive resource orchestration, semantic memory, JIT native UI synthesis, and `Living Sentinel` self-healing. |
| **AI Inference & Models** | **`llama.cpp`, Ollama, ONNX Runtime 1.23, Qwen 2.5 / DeepSeek** | **Inherited (Upstream Open Source)** | Local LLM/ONNX inference engines and open-weight models executed offline on loopback (`127.0.0.1`). |
| **Security & PQC** | **`SQOV-1024`, `siraos-integrity`, `siraos-mdmctl`, `siraos-threatctl`** | **Original (Sir A Studios) over Inherited Primitives** | Ed25519 `184/184` artifact seal, MDM/UEM CLI, threat defense & vault layer over upstream **OpenSSL 3.5.5** (`ML-KEM-1024` / `ML-DSA-87`), **AppArmor**, **LUKS2**, **TPM 2.0**, **nftables**, and **Btrfs**. |
| **First-Party Apps** | **106 Cataloged Applications** | **Original (Sir A Studios)** | Native desktop, studio, communications, banking/accounting, `siraHost Studio`, and developer suites ([`APPS_DIRECTORY_106.md`](./APPS_DIRECTORY_106.md)). |
| **Cross-OS Compatibility** | **7-Runtime AppBridge** | **Original Bridge over Inherited Runtimes** | Orchestration over `.deb`/APT, Flathub/Flatpak, rootless Podman OCI, Distrobox, Wine/Box64/Proton, Android LXC, and AppImage. |

---

## 4. Verification & Benchmark Policy

We separate **independently reproducible raw system benchmarks** from **internal self-checks**:
1. **Raw Hardware & Subsystem Telemetry:** Run `bash scripts/independent-auditor-verify.sh` or `python3 benchmarks/siraos-verify-benchmark.py` on any booted x86_64 or ARM64 machine to reproduce OpenSSL 3.5.5, SQLite3 WAL, offline `llama.cpp` tok/s, `systemd-analyze`, exact `/proc` RSS tiers, `ldd` binary audits, and `184/184` Ed25519 verification.
2. **Internal Conformance Suite (`41/41` `siraos-qa`):** Automated self-verification checks ensuring every installed daemon, policy file, and static asset MIME type is healthy. These are **internal engineering checks** and are not presented as third-party certifications or comparative rankings against macOS, Windows, or Linux distributions.
