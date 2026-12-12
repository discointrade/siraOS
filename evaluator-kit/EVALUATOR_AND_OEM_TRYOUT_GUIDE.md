# siraOS 10.0.0 LTS ("Sovereign Living Quartz") — Independent Evaluator & Hardware OEM Tryout Kit

This directory contains **live, reproducible verification telemetry** captured directly from a running `siraOS 10.0.0 LTS` bare-metal/UEFI instance (`30/30` live `siraos-qa` gates PASS · `100/100` score · `124/124` Ed25519+SHA-256 integrity seal verified).

## Included Reproducible Verification Artifacts

1. [`siraos-qa-live-30of30.json`](./siraos-qa-live-30of30.json) — Complete 30-gate live automated certification output (`100/100`), covering compositor latency (`0.09–0.13 ms` @ `3024×1898`), process isolation (`0` orphan renderers, cgroups v2), `SQOV-1024` NIST Post-Quantum Cryptography (`ML-KEM-1024 + X25519`, `ML-DSA-87 + SLH-DSA`, Shamir 3-of-5), `SiraChronos` (3,000-branch simulator), `SiraCore`, `SiraEngine 1.0`, `siraos-ai-governor`, and Zero-Trust Continuity.
2. [`siraengine-1.0-cleanroom-audit.txt`](./siraengine-1.0-cleanroom-audit.txt) — `ldd` dynamic linkage proof confirming **0% Chromium, Blink, WebKit, or Gecko** linkage in `/usr/bin/siraos-siraengine` (`150 KB` native C++20) plus live `--self-test` timing.
3. [`siracore-and-ring0-audit.txt`](./siracore-and-ring0-audit.txt) — Live C17 `SiraCore` microkernel selftest (`~102–131 ns` IPC+sched round-trip) and PKCS#7/SHA-512 signed Ring-0 `siraos_platform.ko v10.0.0` module metadata.
4. [`integrity-and-os-release.txt`](./integrity-and-os-release.txt) — `/etc/os-release` identity and live `124/124` Ed25519 + SHA-256 cryptographic OS integrity seal verification (`tampered: []`).
5. [`oem-autoinstall.example.yaml`](./oem-autoinstall.example.yaml) — Reference unattended factory provisioning manifest for bare-metal `x86_64` and `ARM64` hardware OEM/ODM assembly lines (UEFI Secure Boot + TPM 2.0 + LUKS2 + atomic Btrfs subvolumes + acoustic DSP calibration).

## Request a Bare-Metal Evaluation Image (`x86_64` or `ARM64` UEFI)

Independent tech journalists, OS benchmark labs (Phoronix, DistroWatch, Ars Technica, OSNews, LWN), security auditors, and hardware OEM/ODM engineering teams can request direct bare-metal UEFI evaluation images and custom chassis driver / `SoundBooster 6ch` speaker DSP tuning:

- **Direct Contact:** `nosausiomoifo@gmail.com` · `nosausiomoifo@gmail.com`
- **Official Flagship OS Portal:** https://siraos.netlify.app/
- **Official Founder Profile:** https://nosakhare-alex-usiomoifo.netlify.app/
- **94-App Ecosystem Directory:** https://sirastudios.netlify.app/apps
