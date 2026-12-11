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
3. **100% Offline Native C++ On-Device Intelligence (`SiraNeurald` + `llama.cpp` + ONNX Runtime 1.23):** Native C++20 `siraos-llm-server` running quantized open-weights `Qwen2.5-0.5B-Instruct Q4_K_M` strictly on loopback (`127.0.0.1:11435`), paired with `onnxruntime 1.23`, SQLite3 WAL 384-dim semantic file search, autonomous OS tool-calling, and our Phase 1 native C++20/GTK4 Intent-Synthesized UI prototype (`siraos-jit-host`, `<15 MB` RSS, `<150 ms`).
4. **Post-Quantum & Boot Chain Security:** UEFI Secure Boot (`Shim -> MOK -> sbsign GRUB -> sbsign Linux 7.0`), LUKS2 + TPM 2.0, Btrfs atomic snapshots, Ed25519 binary sealing, `SQOV-1024` (NIST FIPS 203 `ML-KEM-1024`, FIPS 204 `ML-DSA-87`, FIPS 205 `SLH-DSA`), and automatic Old-OS AES-256 pre-install backup & migration (`siraos-os-migrate`).
5. **Reproducible Third-Party Standard Benchmarks (ARM64 8-Core baseline; x86_64 community protocol included):** `OpenSSL 3.5.5` AES-256-GCM **5,966 MB/s**, SHA-256 **2,415 MB/s**, Ed25519 **32,036 sign/s**; `sqlite3` WAL **808k writes/s** & **438k reads/s** (`p95 = 2.54 µs`).

We would welcome independent benchmarking on Intel Core Ultra / AMD Ryzen bare-metal hardware or a security review of our public ISO and open-source components. Please let me know if you need any additional technical documentation or hardware evaluation support.

Best regards,  
**Nosakhare Alex Usiomoifo (Sir A)**  
Architect & Founder, siraOS · Sir A Studios & NT Network Solutions  
https://github.com/discointrade/siraOS · https://discointrade.github.io/siraOS/
