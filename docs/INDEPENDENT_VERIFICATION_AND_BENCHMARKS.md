# siraOS 10 Kibo (`10.0.7 LTS · Build r333`) — Independent Verification & Benchmarks Guide

This guide enables any **independent engineer, security auditor, hardware OEM, journalist, or investor** to boot `siraOS 10 Kibo`, verify cryptographic authenticity, inspect original vs. upstream binary linkage, reproduce raw hardware/AI benchmarks, and test real-world browser & financial workflows on ordinary hardware or a standard VM.

---

## 1. Download & Cryptographically Verify the Bootable ISO

1. Download the signed Universal UEFI Secure Boot Base ISO (`233.6 MB`), checksum, and detached GPG signature from [GitHub Release `v10.0-lts`](https://github.com/discointrade/siraOS/releases/tag/v10.0-lts):
   ```bash
   curl -LO https://github.com/discointrade/siraOS/releases/download/v10.0-lts/siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso
   curl -LO https://github.com/discointrade/siraOS/releases/download/v10.0-lts/siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso.sha256
   curl -LO https://github.com/discointrade/siraOS/releases/download/v10.0-lts/siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso.sha256.asc
   ```
2. Verify exact SHA-256 hash (`54ed1365819f29364d7f3cce6a09f067ef2b6bfabe15e3ae543c069d66bcc601`):
   ```bash
   sha256sum -c siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso.sha256
   gpg --verify siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso.sha256.asc
   ```

---

## 2. Boot on Ordinary Hardware or Standard VM

- **QEMU / KVM (x86_64 or ARM64 UEFI):**
  ```bash
  qemu-system-x86_64 -enable-kvm -m 8192 -smp 4 -bios /usr/share/OVMF/OVMF_CODE.fd \
    -cdrom siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso -vga virtio -display gtk
  ```
- **VirtualBox / VMware / Parallels:** Create a UEFI 64-bit Linux VM (`>= 4 vCPU`, `>= 8 GB RAM`, `>= 32 GB` disk) and attach the verified ISO.
- **Bare Metal USB:** Flash with `dd` / BalenaEtcher / Rufus (`GPT + UEFI`), boot, and optionally upgrade an installed system to **`10.0.7 LTS · Build r333`** via Zero-Leak signed Cloud OTA:
  ```bash
  sudo siraos-updatectl upgrade --pretty
  ```

---

## 3. One-Command Independent Auditor Script

Once booted, run our zero-dependency open-source audit script to independently verify every technical claim directly from the live OS:

```bash
bash scripts/independent-auditor-verify.sh
```

It independently prints and verifies:
1. `/etc/os-release` identity & Linux `7.0` kernel (`uname -a`).
2. `ldd` dynamic linkage on `/usr/bin/siraos-siraengine`, `/usr/bin/siraos-wm`, `/usr/bin/siraos-shell`, `/usr/bin/siraos-siracore`, and `/usr/bin/siraos-hyperengine` (confirming `SiraEngine™ 2.0` has 0% Chromium/WebKit/Gecko linkage while `siraos-hyperengine` transparently links upstream `libcef`).
3. Cryptographic integrity verification (`siraos-integrity verify` — `184/184` Ed25519+SHA-256 sealed files).
4. Financial isolation policy lock (`siraos-enforce-browser-vault --check` — `SIRAOS-BROWSER-VAULT-LOCK-V1`).
5. Raw `systemd-analyze` boot time and exact per-subsystem memory RSS breakdown (`free -m` + Core Shell vs. Active Browser/AI Workstation).
6. Live OpenSSL 3.5.5 cryptography (`AES-256-GCM`, `SHA-256`, `Ed25519`), SQLite3 WAL throughput, and offline local LLM (`127.0.0.1:11435`) tokens/sec.
7. Internal 41-check system conformance suite (`siraos-qa`) including Gate 41 HTTP JS/CSS MIME verification.

---

## 4. Standard Third-Party Browser & Real-World Workflow Checklist

Independent reviewers should also test Sir A Browser directly against public industry benchmarks and real production web applications:

1. **Public Browser Standards Benchmarks (run inside Sir A Browser):**
   - **Speedometer 3.0:** `https://browserbench.org/Speedometer3.0/`
   - **JetStream 2.2:** `https://browserbench.org/JetStream/`
   - **MotionMark 1.3:** `https://browserbench.org/MotionMark1.3/`
   - **WebGL / HTML5 / TLS / Passkeys:** `https://webglsamples.org/`, `https://www.howsmyssl.com/`, `https://webauthn.io/`
2. **Real-World Financial & Authentication Workflows (Gecko 162 Financial Isolation):**
   - Navigate to `https://www.paypal.com/signin`, banking portals, and strict WAF sites to verify clean rendering without bot-block loops and zero script injection.
   - Verify isolated Gecko 162 process separation (`ps -ef | grep sira_gecko_vault`).
3. **Offline Local AI Verification:**
   - Disconnect the VM/machine network interface and confirm `curl -s http://127.0.0.1:11435/v1/models` and local chat completions execute with zero external network calls.
4. **Native Productivity & Enterprise Workflows:**
   - Launch **AppPool Store** (`106` cataloged apps), **System Settings**, **siraHost Studio** (test creating a local site + TLS cert), and **SiraWork Office**.

---

## 5. Reference Raw Measurements (`Build r333` — 2026-12-25)

Full unedited JSON: [`../benchmarks/siraos-10.0.7-r333-live-benchmarks.json`](../benchmarks/siraos-10.0.7-r333-live-benchmarks.json)

- **Host:** Parallels ARM64 VM on Apple Silicon (`6 vCPU`, `12 GB RAM`, `LUKS2 AES-256-XTS + Btrfs`, Linux `7.0.0-44-generic`)
- **Boot (`systemd-analyze`):** `9.790s` kernel + `14.849s` userspace = `24.639s` (`graphical.target` at `14.607s`)
- **Memory Breakdown:** Core Shell+WM+Xorg `387.6 MB` · Native Daemons `336.3 MB` · Local App Engine `630.4 MB` · Local LLM `730.8 MB` · Active Multi-App/Browser Session total `7,056 MB` used (`4,864 MB` available, `10 MB` swap)
- **OpenSSL 3.5.5:** AES-256-GCM `6,013.24 MB/s` · SHA-256 `1,993.31 MB/s` · Ed25519 `25,784.8` sign/s & `11,055.0` verify/s
- **SQLite3 WAL:** `788,227` bulk inserts/s (`100k` rows in `0.1269s`) · `4.12 ms` indexed scan
- **Offline Local LLM (`127.0.0.1:11435`):** `177.55` prompt tok/s · `62.69` decode tok/s (`1.828s` wall time, `0` cloud requests)
- **Integrity & Conformance:** `184/184` Ed25519 verified · `41/41` internal self-checks PASS · `4/4` `SIRAOS-BROWSER-VAULT-LOCK-V1` locked intact

> **Submit Independent Test Reports:** Independent evaluators, hardware reviewers, and security researchers are encouraged to open a GitHub Issue or email `info@siraosstudio.com` / `nosa.telecom@msn.com` with their raw output from `scripts/independent-auditor-verify.sh` so third-party hardware results can be published alongside our reference run.
