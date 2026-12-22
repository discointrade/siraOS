# Security Policy — siraOS 10 Kibo (10.0.6 LTS) (Sovereign Quartz)

## Supported Releases

| Release | Status | Security & Cryptographic Support |
| :--- | :--- | :--- |
| **siraOS 10 Kibo (10.0.6 LTS)** | Active LTS | Full UEFI Secure Boot, Ed25519 OS integrity seal, SQOV-1024 post-quantum updates, Linux 7.0 LTS kernel patches |
| **siraOS 10.0.0 / 10.0.0 LTS** | Active LTS | Supported via atomic Btrfs OTA updates (`siraos-updatectl`) |

## Verifying Official Release Artifacts

Every official `siraOS` Public Edition ISO and binary bundle is signed with multiple independent verification layers:

1. **ISO SHA-256 & Detached GPG Signature:**
   ```bash
   sha256sum -c siraOS-9.9.1-LTS-Public-Universal-SecureBoot.iso.sha256
   gpg --verify siraOS-9.9.1-LTS-Public-Universal-SecureBoot.iso.sha256.asc
   ```
2. **UEFI Secure Boot Chain (`Shim -> MOK -> sbsign GRUB -> sbsign Linux 7.0`):**
   Verified via `sbverify` against the published `siraOS-SB.crt` certificate (`SHA-256: C9:2C:33:42:A9:CC:44:50:90:42:96:30:6C:55:6F:1E:64:A3:38:3C:0D:FF:D7:6D:81:48:3E:79:8D:DD:38:A5`).
3. **Runtime Ed25519 + SHA-256 OS Binary Integrity Seal:**
   ```bash
   /usr/local/sbin/siraos-integrity verify
   ```
4. **Reproducible Benchmark & Security Self-Audit:**
   ```bash
   python3 benchmarks/siraos-verify-benchmark.py --out-dir /tmp/siraos-audit
   ```

## Reporting a Vulnerability

Security researchers, cryptographers, and independent audit firms can report vulnerabilities responsibly to:
- **Security Contact:** `security@siraos.org` / `discointrade@gmail.com` (Sir A Studios & NT Network Solutions)
- **Scope:** `SiraCore™` microkernel (`kernel/`), `SiraEngine™ 1.0` (`engine/`), `SQOV-1024` post-quantum vault, `siraos-wm`, `siraos-shell`, `siraos-apphost`, `siraos-neurald`, `siraos-llm-server`, `siraos-os-migrate`, and UEFI Secure Boot / LUKS2+TPM2 provisioning scripts.
- **Response SLA:** Acknowledgment within 24 hours; critical cryptographic or privilege-escalation fixes prioritized with atomic Btrfs OTA delivery.
