# siraOS 10 Kibo (`10.0.7 LTS · Build r333`) — OEM Hardware & Factory Preload Datasheet

**Vendor:** Sir A Studios. & NT Network Solutions.  
**Architect & Founder:** Nosakhare Alex Usiomoifo (Sir A)  
**Official Portal:** https://siraosstudio.com/  
**Release Tag:** `v10.0-lts` (`10.0.7 LTS · Build r333`) · **Internal Conformance:** `41/41 siraos-qa PASS` · **`184/184` Ed25519+SHA-256 Sealed**

---

## 1. Target Hardware, Verified Baseline & Minimum Specifications

> **Hardware Transparency Notice:** Current live end-to-end benchmarks (`benchmarks/siraos-10.0.7-r333-live-benchmarks.json`) were captured on an **Apple Silicon ARM64 Parallels VM (6 vCPU, 12 GB RAM, LUKS2 + Btrfs)**. Independent bare-metal verification across third-party Intel/AMD `x86_64` and `ARM64` OEM laptops is tracked explicitly in [`docs/HARDWARE_COMPATIBILITY_MATRIX.md`](./docs/HARDWARE_COMPATIBILITY_MATRIX.md).

- **Target Architectures:** 64-bit `x86_64` (Intel / AMD) and `ARM64` (`aarch64`) UEFI systems.
- **Memory & Storage:**
  - **Minimum:** `4 GB` RAM (`siraos-ai-governor` automatic `tier-4gb-ultralight` browser budget), `32 GB+` NVMe/eMMC formatted with atomic Btrfs subvolumes.
  - **Recommended Workstation:** `8 GB–16 GB+` RAM (`tier-8gb-balanced` / `tier-12gb-workstation`), `64 GB+` NVMe SSD.
  - **Measured Workstation Overhead (`r333`):** `387.6 MB` loaded 2× Retina core desktop (`siraos-wm` + `siraos-shell` + `Xorg`, **0% Electron**; ~240 MB minimal idle shell baseline); full multi-app + local LLM + Tri-Engine browser active workload measured at `7,056 MB` used / `4,864 MB` available on `12 GB` RAM.
- **Security Stack:** Linux `7.0.0-44-generic` kernel + UEFI Secure Boot signed `233.6 MB` base ISO (`SHA-256` + GPG) + LUKS2 AES-256-XTS + TPM 2.0 support + OpenSSL `3.5.5` (FIPS 203 `ML-KEM-1024` / FIPS 204 `ML-DSA-87`) + AppArmor + **`184/184` Ed25519** artifact seal.

---

## 2. Driver Hub, Tri-Engine Browser & Application Ecosystem

| Layer | Implemented Support (`siraOS 10.0.7 LTS · Build r333`) |
| :--- | :--- |
| **Linux 7.0 Hardware & Driver Hub** | `siraos-driver-hub` integrating Vulkan 1.4/Mesa, Wi-Fi/Bluetooth (`nl80211`), PipeWire 6ch DSP (`SoundBooster`), `fwupd` LVFS, driverless CUPS/AirScan, `bolt` Thunderbolt, `fprintd` biometrics, NVMe + Btrfs subvolumes, and OEM unattended provisioning |
| **Tri-Engine Hybrid Sir A Browser (`0%` Electron)** | Clean-room C++20 **`SiraEngine™ 2.0`** (`8/8` Release & ASan+UBSan PASS, `0%` Chromium/WebKit/Gecko) + transitional upstream **`CEF 158`** (general SPAs/DRM/extensions) + policy-locked **Mozilla `Gecko 162`** (`SIRAOS-BROWSER-VAULT-LOCK-V1`) for banking/PayPal/3DS isolation |
| **`106` Cataloged Apps & 7-Runtime Bridge** | `4` dedicated native compiled binaries + `7` dedicated first-party app surfaces + `12` enterprise financial & hosting suite apps (`siraHost Studio` + `siraos-hostctl`) + `80` integrated suite modules + `3` wrappers ([`docs/APPLICATION_READINESS_REPORT_106.md`](./docs/APPLICATION_READINESS_REPORT_106.md)), plus `.deb`/APT, Flatpak, Podman, Distrobox, Wine/Box64, Android LXC, and AppImage |
| **Offline Local AI** | Loopback-only `llama.cpp` (`127.0.0.1:11435`, measured `177.55` prompt tok/s & `62.69` decode tok/s) + ONNX Runtime `1.23` (`0` cloud calls required) |

---

## 3. Factory Imaging & Provisioning Workflow

1. **Step 1 — Unattended Base Preload:** Flash the signed `siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso` via USB/PXE using [`oem/oem-autoinstall.yaml`](https://github.com/discointrade/siraOS/blob/main/oem/oem-autoinstall.yaml) to configure atomic Btrfs subvolumes, MOK enrollment, AppArmor profiles, and LUKS2 encryption.
2. **Step 2 — Atomic OTA Sync to `10.0.7 LTS (r333)`:** Run `sudo siraos-updatectl upgrade` to pull the Zero-Leak signed `r333` Cloud OTA payload (`siraos-ota-feed.json`) and verify checksum-gated app assets.
3. **Step 3 — Automated Factory Line Self-Check:** Execute `/usr/local/sbin/siraos-integrity verify` (`184/184`), `/usr/local/sbin/siraos-qa` (`41/41 PASS`), and `bash scripts/independent-auditor-verify.sh` before boxing.

---

## 4. OEM Licensing & Evaluation Contacts

- **Official Website:** https://siraosstudio.com/
- **Signed Public ISO, SPDX 2.3 SBOM (`10.0.7 LTS`) & Open Repo:** https://github.com/discointrade/siraOS/releases/tag/v10.0-lts
- **OEM / Enterprise Inquiries:** Nosakhare Alex Usiomoifo (Sir A) — Sir A Studios. / NT Network Solutions. (`info@siraosstudio.com` · `nosa.telecom@msn.com`)
