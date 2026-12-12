# siraOS 10.0.0 LTS ("Sovereign Living Quartz") — OEM Hardware & Factory Preload Datasheet

**Vendor:** Sir A Studios & NT Network Solutions  
**Architect & Founder:** Nosakhare Alex Usiomoifo (Sir A)  
**Release Tag:** `v10.0-lts` (`Build r280`) · **QA Certification:** `35/35 siraos-qa PASS (100/100 · 9.99/10)`

---

## 1. Target Hardware & Minimum Specifications

- **Supported Architectures:** Bare-metal 64-bit Intel Core Ultra / AMD Ryzen (`x86_64`) and ARM64 (`aarch64`) laptops, mini-PCs, and enterprise workstations with UEFI firmware.
- **Memory & Storage:**
  - **Minimum:** `4 GB` RAM (`siraos-ai-governor` automatic `tier-4gb-ultralight` CEF profile: `≤ 650 MB` browser budget, `15 s` background tab hibernation), `16 GB+` NVMe/eMMC formatted with atomic Btrfs subvolumes.
  - **Recommended Workstation:** `8 GB–16 GB+` RAM (`tier-8gb-balanced` / `tier-12gb-workstation`), `64 GB+` NVMe SSD.
  - **Core Desktop Overhead:** Pure native C++20/GTK4 compositor (`siraos-wm` **`4.7 MB`** RSS, **`0.22 ms`** avg frame) + shell (`~215 MB` combined WM + Shell, **0% Electron**).
- **Security Hardware:** UEFI Secure Boot (Shim → MOK → `sbsign` GRUB → `sbsign` Linux 7.0) + TPM 2.0 for full-disk LUKS2 key sealing (`PCR 0+7`), enforced AppArmor MAC (`flags=(enforce)`), and Ed25519 binary sealing (`138/138` files verified).

---

## 2. Universal 10-Class Driver Hub & 7-Runtime Application Ecosystem

| Layer | Verified Built-In Support (`siraos-driver-hub` & `siraos-appbridge v10.0`) |
| :--- | :--- |
| **10 Bare-Metal Driver Classes** | 1. GPU/Vulkan 1.4 (NVIDIA Open/Proprietary, AMD RADV, Intel Xe, ARM64) · 2. Wi-Fi 7 (`nl80211`/MLO) & Bluetooth 5.4 · 3. PipeWire 1.x + SoundBooster 6ch DSP (`2.67 ms`) · 4. `fwupd` LVFS Firmware + TPM 2.0 + MOK · 5. Driverless CUPS IPP/AirPrint + SANE AirScan · 6. Thunderbolt/USB4 (`bolt`) + 2× HiDPI · 7. `fprintd` Fingerprint + `libinput` + Gamepads · 8. Camera Portal + Hardware Video Codecs · 9. NVMe + 23 Atomic Btrfs Subvolumes + ACPI `s2idle`/S3 · 10. OEM Unattended Provisioning & Old-OS Migration |
| **7 Universal Software Runtimes** | 94 Built-In Native Apps + `.deb`/APT + Flathub/Flatpak OSTree + Rootless **Podman** OCI/Docker Containers + **Distrobox** (Fedora `.rpm` / Arch AUR / Ubuntu PPA) + Windows `.exe`/`.msi` (`Box64`/Wine/DXVK) + Android `.apk` (LXC/Waydroid) + AppImage/Bubblewrap |
| **100% Offline Living Intelligence** | Native C++20 `llama.cpp` GBNF SLM (`55+ tok/s` local, zero cloud) + ONNX Runtime 1.23 (`4.5 µs`) + `siraos-jit-host` (`3.37 MB` privRSS, AppArmor enforced) + `SQOV-Compute` ZKP + Self-Healing Immune Kernel + `SiraOrbit` RFC 9171 DTN Mesh |

---

## 3. Factory Imaging & Provisioning Workflow (3 Automated Steps)

1. **Step 1 — Unattended Preload:** Flash `siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso` via USB or PXE boot using [`oem/oem-autoinstall.yaml`](https://github.com/discointrade/siraOS/blob/main/oem/oem-autoinstall.yaml) to partition atomic Btrfs subvolumes, enroll Machine Owner Keys (`siraOS-MOK.der`), enforce AppArmor profiles, and seal TPM 2.0 LUKS2 keys with zero manual prompts.
2. **Step 2 — Hardware Calibration:** Run `/usr/local/sbin/siraos-hw-provision --apply` and `/usr/local/sbin/siraos-driver-hub --self-test` to calibrate HiDPI scaling, 6-channel PipeWire DSP, LVFS firmware, and Wi-Fi/Vulkan drivers.
3. **Step 3 — Automated Factory Line QA Gate:** Execute `/usr/local/sbin/siraos-integrity verify` and `/usr/local/sbin/siraos-qa` on the assembly line to cryptographically confirm **`35/35` PASS** and `0` tampered binaries before boxing.

---

## 4. OEM Licensing & Evaluation Contacts

- **Signed Public ISO, SBOM & Verification Harness (`v10.0-lts`):** https://github.com/discointrade/siraOS/releases/tag/v10.0-lts
- **Open-Source Core Repository:** https://github.com/discointrade/siraOS
- **OEM / Enterprise Inquiries:** Nosakhare Alex Usiomoifo (Sir A) — Sir A Studios / NT Network Solutions (`nosausiomoifo@gmail.com`)
