# Bare-Metal x86_64 Hardware Evaluation Checklist — siraOS 10 Kibo (10.0.7 LTS)

Run this step-by-step protocol when booting **siraOS 10 Kibo (10.0.7 LTS · Build r325)** on a physical Intel Core Ultra or AMD Ryzen laptop/workstation to produce a reproducible third-party x86_64 benchmark dataset.

## Phase A: Pre-Boot & UEFI Secure Boot Verification
1. **Verify ISO Checksum & GPG Signature** before flashing your USB drive:
   ```bash
   sha256sum -c siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso.sha256
   gpg --verify siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso.sha256.asc
   ```
   - Expected SHA-256: `37053f0198424ca2fb2ba270753be2fd2a109bb6184fe0227bcb8d3df3c65633` (`231.5 MB`)
2. **Confirm Secure Boot Chain:** Enable UEFI Secure Boot in BIOS/UEFI firmware, boot the USB media, enroll `siraOS-MOK.der` if prompted, and verify:
   ```bash
   mokutil --sb-state
   ```
   Confirm it reports `SecureBoot enabled` and pure silent siraOS logo bootup transitions cleanly to the Sovereign Quartz desktop.

## Phase B: Core Hardware & Driver Stress Tests
1. **GPU & Vulkan Latency:** Confirm hardware acceleration on Intel Xe, AMD RADV, or NVIDIA GPUs:
   ```bash
   vulkaninfo --summary && vkcube --c 600
   ```
2. **Wi-Fi 7 & Network Throughput:** Check wireless link negotiation and measure sustained LAN throughput:
   ```bash
   iw dev && iperf3 -c <local-server> -P 4
   ```
3. **ACPI Suspend & Resume:** Test deep sleep stability and confirm clean wake logs:
   ```bash
   sudo rtcwake -m mem -s 15
   journalctl -b -k | grep -iE "PM: suspend|ACPI"
   ```
4. **Peripherals, Audio, Printing & Biometrics:** Verify all 10 bare-metal hardware classes (PipeWire audio latency, CUPS/AirScan driverless printing, Thunderbolt docking, `fprintd` fingerprint sensors):
   ```bash
   /usr/local/sbin/siraos-driver-hub --self-test
   ```

## Phase C: Automated Benchmark Capture & Community Publication
1. **Run Reproducible Harness:** Capture live x86_64 OpenSSL AVX2/AES-NI speeds, `llama.cpp` AVX2/AVX-512 tokens/sec, SQLite WAL throughput, and `/proc` RSS metrics:
   ```bash
   python3 /usr/share/siraos/benchmarks/siraos-verify-benchmark.py --out-dir ~/siraos-x86_64-audit
   ```
2. **Publish Community Dataset:** Open a PR or commit the resulting JSON report to `benchmarks/community/<cpu-model>-verified-benchmarks.json` in [`discointrade/siraOS`](https://github.com/discointrade/siraOS) to publish side-by-side ARM64 and x86_64 bare-metal numbers.
