# siraOS 10 Kibo (`10.0.7 LTS · Build r333`) — Cryptographic Integrity & Reproducible Systems Report

- **Release:** `siraOS 10 Kibo (10.0.7 LTS · Build r333)`
- **Collected (UTC):** `2026-12-25T19:20:59Z`
- **Kernel & Hardware:** `Linux 7.0.0-44-generic` (`aarch64`, 6 vCPU, 12 GB RAM, LUKS2 AES-256-XTS + Btrfs)
- **Ed25519 + SHA-256 OS Integrity Seal (`siraos-integrity verify`):** **`184/184`** verified (`signatureValid: true`, `tampered: []`, `missing: []`)
- **Browser Financial Isolation Policy Lock (`SIRAOS-BROWSER-VAULT-LOCK-V1`):** **`4/4`** policy/config files locked (`healedCount: 0`)
- **Internal Automated Conformance Suite (`siraos-qa`):** **`41/41 PASS`** (including Gate 41 `appserver-static-js-mime-integrity`)
- **Public Edition Parity (`siraos-public-edition-build --verify-parity`):** **`8/8 PASS`** (Owner Admin + personal data strictly isolated from Public OTA)

---

## 1. Internal Verification vs. External Third-Party Audit Boundary

> **Important Disclosure:** Every check below was executed and verified **internally** on a booted `siraOS 10 Kibo (10.0.7 LTS · Build r333)` workstation using open-source verification scripts published in this repository. These results are **not** a substitute for independent third-party penetration testing, SOC 2 Type II / ISO 27001 attestation, or external bank-partner certification.

| Security / Assurance Domain | Current Verified State (`r333`) | External Third-Party Audit Status |
| :--- | :--- | :--- |
| **UEFI Secure Boot & ISO Integrity** | Signed Shim + MOK + `sbsign` GRUB + `sbsign` Linux 7.0 kernel (`233.6 MB` ISO, SHA-256 + detached GPG signature published in `v10.0-lts`) | Reproducible by any third party via `sha256sum -c` & `gpg --verify` |
| **OS Artifact Integrity (`siraos-integrity`)** | `184/184` binaries, daemons & configs Ed25519+SHA-256 sealed | Open to independent inspection via `siraos-integrity verify` |
| **Tri-Engine Browser & Financial Isolation** | `SiraEngine™ 2.0` (`ldd` 0% CEF/WebKit/Gecko) + upstream `CEF 158` + isolated Mozilla `Gecko 162` profile (`SIRAOS-BROWSER-VAULT-LOCK-V1`, zero script injection) | **Pending independent third-party security & financial-partner audit** |
| **Post-Quantum & Symmetric Primitives** | Upstream OpenSSL `3.5.5` (`ML-KEM-1024`, `ML-DSA-87`, `AES-256-GCM`, `Ed25519`), LUKS2 AES-256-XTS, TPM 2.0 | **Pending formal third-party cryptographic review of `SQOV-1024` wrapper** |
| **Enterprise Compliance (`siraos-mdmctl`, `siraos-threatctl`)** | Automated local policy checks, AppArmor MAC, `nftables` default-drop firewall, ransomware canaries, OCSF/CEF SIEM export | **Pending external SOC 2 Type II / ISO 27001 / penetration test certification** |

---

## 2. Raw Reproducible Hardware Cryptography & System Measurements

Raw JSON source: [`../benchmarks/siraos-10.0.7-r333-live-benchmarks.json`](../benchmarks/siraos-10.0.7-r333-live-benchmarks.json)

| Benchmark | Measured Result (`r333`) | Command / Tool |
| :--- | :--- | :--- |
| **AES-256-GCM (16 KB blocks)** | **`6,013.24 MB/s`** | `openssl speed -seconds 1 -evp aes-256-gcm` (`OpenSSL 3.5.5`) |
| **SHA-256 (16 KB blocks)** | **`1,993.31 MB/s`** | `openssl speed -seconds 1 -evp sha256` (`OpenSSL 3.5.5`) |
| **Ed25519 Sign / Verify** | **`25,784.8` sign/s · `11,055.0` verify/s** | `openssl speed -seconds 1 ed25519` (`OpenSSL 3.5.5`) |
| **SQLite3 WAL Bulk Insert** | **`788,227` rows/s** (`100,000` rows in `0.1269s`) | `sqlite3` WAL (`synchronous=NORMAL`) |
| **Offline Local LLM (`127.0.0.1:11435`)** | **`177.55` prompt tok/s · `62.69` decode tok/s** | `llama.cpp` (`sira-slm-qwen2.5-0.5b-q4_k_m.gguf`) |
| **Cold Boot (LUKS2 + Graphical)** | **`24.64s`** (`9.79s` kernel + `14.85s` userspace) | `systemd-analyze` |
| **Core Shell + WM + Xorg RSS** | **`387.6 MB`** loaded 2× Retina *(~240 MB minimal idle)* | `ps -eo rss,comm,args` |
| **Full Active AI + Browser Workstation** | **`7,056 MB` used / `4,864 MB` available** (12 GB RAM, `10 MB` swap) | `free -m` |

---

## 3. Binary Linkage Audit (`ldd`)

| Binary | Size | Links `libcef` | Links WebKit | Links Gecko | Links Electron | Provenance |
| :--- | ---: | :---: | :---: | :---: | :---: | :--- |
| `/usr/bin/siraos-siraengine` | `664,672 B` | No | No | No | No | Original clean-room C++20 (`engine/`) |
| `/usr/bin/siraos-wm` | `198,776 B` | No | No | No | No | Original C++20 XRender compositor |
| `/usr/bin/siraos-shell` | `2,298,504 B` | No | No | No | No | Original C++20/GTK4 desktop shell |
| `/usr/bin/siraos-siracore` | `71,568 B` | No | No | No | No | Original C17 research microkernel (`kernel/`) |
| `/usr/bin/siraos-hyperengine` | `2,100,376 B` | **Yes** | No | No | No | Original C++20 host linking upstream `CEF 158` |

Reproduce every number above on any booted siraOS system via:
```bash
bash scripts/independent-auditor-verify.sh
```
