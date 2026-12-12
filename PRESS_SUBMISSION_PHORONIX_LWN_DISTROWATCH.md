# Ready-to-Send Technical Press & Benchmarking Submission Brief
*(Corrected with verified live GitHub repository `https://github.com/discointrade/siraOS` and Release `v9.9.1-lts`)*

**Target Outlets:** Phoronix (`michael@phoronix.com`), LWN.net (`lwn@lwn.net`), DistroWatch (`submissions@distrowatch.com`), ItsFOSS, OMG! Linux, 9to5Linux, Security & Systems Reviewers.

---

**Subject:** Release & Reproducible Audit: siraOS 9.9.2 LTS ("Sovereign Quartz") — 208 MB Secure Boot ISO, Native C++ Local SLM (`llama.cpp`), SPDX 2.3 SBOM & Open-Source Benchmark Suite

**Body:**

Hello Editorial & Benchmarking Team,

I am writing to share **siraOS 9.9.2 LTS ("Sovereign Quartz")**, a bare-metal POSIX/Linux desktop operating system engineered around a pure native C++20/GTK4 desktop stack (`168.9 MB` core WM + Shell RSS, zero Electron), post-quantum local cryptography, native C++ on-device transformer intelligence, and cryptographically reproducible system telemetry.

Rather than asking reviewers to rely on self-reported claims, we have published the **signed bootable Public Edition UEFI Secure Boot Hybrid ISO (208.38 MB)**, **SPDX 2.3 SBOM**, **open-source core components (`SiraCore™`, `SiraEngine™ 1.0`, `siraos-jit-host`, `siraos-neurald`, `siraos-os-migrate`)**, and an **Apache-2.0 reproducible verification harness** directly on GitHub so your team can boot and benchmark it on your own x86_64 or ARM64 test hardware:

- **GitHub Repository (Open-Source Core & Verification Suite):** https://github.com/discointrade/siraOS
- **Signed Public Edition ISO Release (`v9.9.1-lts` — 208.38 MB + SHA-256 + GPG `.asc` + SPDX 2.3 SBOM):** https://github.com/discointrade/siraOS/releases/tag/v9.9.1-lts
- **Reproducible Open-Source Benchmark Script:** https://github.com/discointrade/siraOS/blob/main/benchmarks/siraos-verify-benchmark.py
- **Live Cryptographic & Benchmark Audit Report:** https://github.com/discointrade/siraOS/blob/main/audit/CRYPTOGRAPHIC_SECURITY_AUDIT_9.9.1.md
- **SPDX 2.3 SBOM (225 tracked core components / 2,460 OS packages):** https://github.com/discointrade/siraOS/blob/main/audit/SBOM_siraOS_9.9.1_LTS.spdx.json
- **Security Policy & External Audit Scope:** https://github.com/discointrade/siraOS/blob/main/audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md
- **Zenodo Archival DOI:** https://doi.org/10.5281/zenodo.25105582
- **SourceForge Project Mirror:** https://sourceforge.net/projects/siraos/

### Key Highlights Available to Test Today
1. **Zero-Bloat Native Desktop & Compositor:** Pure C++20/X11 compositor (`siraos-wm`, `4.7 MB` RSS, `0.39 ms` avg frame time at `3024×1898` 2× Retina) and GTK4/Cairo shell (`siraos-shell`), booting to `graphical.target` in `7.525s` (`14.010s` total cold boot).
2. **Dual-Engine Sovereign Browser:** Pairs `SiraEngine™ 1.0` (`153 KB` clean-room C++20 binary, `ldd` verified 0% Chromium/WebKit linkage, `0.07 ms` DOM+CSS+Tracker-Shield) with an isolated multi-process `SiraHyperCore` (CEF 158) standards engine with RAM-tier adaptive tab hibernation for 4 GB / 8 GB / 12 GB+ laptops.
3. **100% Offline Native C++ On-Device Intelligence (`SiraNeurald` v10.0 + `llama.cpp` GBNF + ONNX Runtime 1.23):** Native C++20 `siraos-llm-server` running quantized open-weights `Qwen2.5-0.5B-Instruct Q4_K_M` strictly on loopback (`127.0.0.1:11435`), paired with `onnxruntime 1.23`, SQLite3 WAL 384-dim semantic file search, autonomous OS tool-calling, GBNF grammar-constrained native C++20/GTK4 Intent-Synthesized UI (`siraos-jit-host`, `3.37 MB` private RSS, `<0.1 ms` validation), standalone Unix-socket `siraos-capability-broker`, `siraos-immune-daemon` (C17 sandbox bounds-check verification + Ed25519 signing), `siraos-orbit-dtn` (RFC 9171 BPv7 mesh), `siraos-evolution-engine`, and all 14 Living Intelligence 10.x engines (verified across **34/34 `siraos-qa` gates**).
4. **Post-Quantum & Boot Chain Security:** UEFI Secure Boot (`Shim -> MOK -> sbsign GRUB -> sbsign Linux 7.0`), LUKS2 + TPM 2.0, 23 Btrfs atomic subvolumes, Ed25519 binary sealing, `SQOV-1024` + native C17/256-bit `SQOV-Compute` Pedersen ZKP blind compute, and automatic Old-OS AES-256 pre-install backup & migration (`siraos-os-migrate`).
5. **Reproducible Third-Party Standard Benchmarks (ARM64 8-Core baseline; x86_64 community protocol included):** `OpenSSL 3.5.5` AES-256-GCM **4,555+ MB/s**, SHA-256 **2,202+ MB/s**, Ed25519 **29,955+ sign/s**; `sqlite3` WAL **671k+ writes/s** & **299k+ reads/s** (`p95 = 6.25 µs`).

---

## Part 2: Concrete `siraos-hypereng` (CEF 158) RAM-Tier Tuning Guidelines (4 GB / 8 GB / 12 GB+ Laptops)

Enforced automatically at runtime by `siraos-ai-governor` (`/run/siraos/cef_memory_profile.json`) and `siraos-hyperengine`, cutting live CEF RSS by **65%** (`2,121.1 MB` → **`733.5 MB`**):

| Laptop RAM Tier | Governor Profile | Renderer Cap | V8 Old-Space Cap | Disk Cache Cap | Background Tab Hibernation | Stale Tab Discard | Low-End Mode | RSS Budget |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **4 GB RAM** | `tier-4gb-ultralight` | `3` | `256 MB` | `128 MB` | `15 s` | `60 s` | Enabled | `≤ 650 MB` |
| **8 GB RAM** | `tier-8gb-balanced` | `4` | `384 MB` | `256 MB` | `30 s` | `120 s` | Enabled | `≤ 950 MB` |
| **12 GB+ RAM** | `tier-12gb-workstation` | `5` | `512 MB` | `320 MB` | `45 s` | `180 s` | Adaptive | `≤ 1,250 MB` |

We would welcome independent benchmarking on Intel Core Ultra / AMD Ryzen bare-metal hardware or a security review of our public ISO and open-source components. Please let me know if you need any additional technical documentation or hardware evaluation support.

Best regards,  
**Nosakhare Alex Usiomoifo (Sir A)**  
Architect & Founder, siraOS · Sir A Studios & NT Network Solutions  
https://github.com/discointrade/siraOS · https://discointrade.github.io/siraOS/
