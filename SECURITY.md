# Security Policy — siraOS 10 Kibo (`10.0.7 LTS · Build r333`)

## Supported Releases

| Release | Status | Security & Cryptographic Support |
| :--- | :--- | :--- |
| **siraOS 10 Kibo (`10.0.7 LTS · Build r333`)** | **Active Flagship LTS** | Full UEFI Secure Boot, `184/184` Ed25519+SHA-256 OS integrity seal, `SQOV-1024` (OpenSSL 3.5.5 FIPS 203/204), `SIRAOS-BROWSER-VAULT-LOCK-V1` Gecko 162 Financial Isolation, Linux `7.0` LTS kernel patches, Zero-Leak atomic Cloud OTA (`siraos-updatectl`) |
| **siraOS 10.0.0 – 10.0.6 LTS** | Upgrade via Cloud OTA | Supported via atomic Btrfs OTA upgrade (`sudo siraos-updatectl upgrade`) to `10.0.7 LTS (r333)` |
| **siraOS 9.9.x LTS (Simien)** | Maintenance / Upgrade Path | Supported via migration & upgrade path to `10.0.7 LTS` |
| **< 9.9.0** | End of Life | Upgrade to `siraOS 10 Kibo (10.0.7 LTS)` |

## Security Threat Model & Audit Transparency

- `siraOS` assumes **global high-value targeting** (ransomware, credential theft, browser exploitation, and supply-chain attacks) and defends with signed system components, LUKS2 + TPM 2.0 full-disk encryption, AppArmor MAC, `nftables` default-drop inbound firewall, loopback-isolated local AI (`127.0.0.1`), and atomic Btrfs rollback snapshots.
- **Third-Party Audit Status:** While `184/184` internal Ed25519 integrity verification and `41/41` internal conformance checks are open and reproducible on every installation (`bash scripts/independent-auditor-verify.sh`), `siraOS` has **not yet completed an independent third-party penetration test, SOC 2 Type II audit, or external banking-regulator certification**. The complete external audit scope is published in [`audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md`](./audit/EXTERNAL_SECURITY_AUDIT_SCOPE.md).

## Reporting a Vulnerability (Coordinated Disclosure)

Please report security vulnerabilities responsibly and **do not** open public GitHub issues for unpatched exploits.

- **Security Contact:** `info@siraosstudio.com` · `nosa.telecom@msn.com`
- **Target Acknowledgement:** Within 24 hours
- **Target Critical Patch Window:** Rapid patch & signed Cloud OTA release (`siraos-updatectl`) with public credit in release notes upon coordinated disclosure.

## Verifying Official Downloads

Every official ISO and Cloud OTA bundle is accompanied by SHA-256 checksums and GPG/Ed25519 verification metadata in [GitHub Release `v10.0-lts`](https://github.com/discointrade/siraOS/releases/tag/v10.0-lts):

```bash
sha256sum -c siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso.sha256
gpg --verify siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso.sha256.asc
sudo siraos-integrity verify
```
