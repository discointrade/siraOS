# x86_64 Bare-Metal Hardware Verification Protocol & Low-RAM CEF Tuning Guide

## 1. x86_64 Bare-Metal Hardware Benchmarking Protocol
To extend the verified ARM64 (`aarch64`) dataset in `benchmarks/siraos-9.9.1-verified-benchmarks.json` across mainstream Intel Core Ultra and AMD Ryzen x86_64 PCs:

1. **Flash the Signed Public ISO** (`v9.9.1-lts` from `https://github.com/discointrade/siraOS/releases/tag/v9.9.1-lts`):
   ```bash
   sha256sum -c siraOS-9.9.1-LTS-Public-Universal-SecureBoot.iso.sha256
   sudo /usr/local/sbin/siraos-baremetal-install --flash-usb /dev/sdX --confirm-erase
   ```
2. **Run the Open-Source Reproducible Benchmark & Audit Harness:**
   ```bash
   python3 benchmarks/siraos-verify-benchmark.py --out-dir ~/siraos-x86_64-audit
   ```
3. **Additional x86_64 Bare-Metal Hardware Checks to Record:**
   - **Wi-Fi 7 MLO & Throughput:** `iw dev && iperf3 -c <lan-host> -P 4`
   - **NVIDIA / AMD / Intel Vulkan Latency:** `vulkaninfo --summary && vkcube --c 600`
   - **ACPI Suspend / Resume Reliability:** `sudo rtcwake -m mem -s 15 && journalctl -b -k | grep -iE "PM: suspend|ACPI"`
   - **Local Native C++ SLM (`llama.cpp` AVX2/AVX-512):** `curl -sS http://127.0.0.1:11434/api/benchmark`
   - **Submit Community Results:** Open a PR adding `benchmarks/community/<cpu-model>-verified-benchmarks.json` to `https://github.com/discointrade/siraOS`.

## 2. RAM-Tier Adaptive CEF 158 Memory Governance (4 GB / 8 GB / 12 GB+ Laptops)
`siraos-hyperengine` (`apps/siraos_hyperengine_cef.cpp`) automatically reads `/proc/meminfo` at launch and applies hardware-scaled memory ceilings so multi-tab web workloads stay lean even on 4 GB and 8 GB laptops:

| Host RAM Tier | Max Renderer Processes | V8 Heap Cap (`--js-flags`) | Disk Cache Cap | Background Tab Hibernation | Idle Tab Auto-Discard | Low-End Device Mode |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **4 GB Laptop (`<= 5120 MB`)** | `3` | `256 MB` | `128 MB` | `15 s` | `60 s` (max 2 bg tabs) | Enabled |
| **8 GB Laptop (`<= 9216 MB`)** | `4` | `384 MB` | `256 MB` | `30 s` | `120 s` (max 4 bg tabs) | Enabled |
| **12 GB+ Workstation (`> 9216 MB`)** | `5` | `512 MB` | `320 MB` | `45 s` | `180 s` (max 6 bg tabs) | Disabled (full cache) |

Active, media, mail, and financial/banking tabs are automatically exempted from premature discard while still respecting strict process isolation and `siraos-oom-guard` PSI protection.
