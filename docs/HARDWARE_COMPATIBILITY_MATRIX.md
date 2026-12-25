# siraOS 10 Kibo (`10.0.7 LTS · Build r333`) — Honest Hardware Compatibility Matrix

> **Verification Standard:** Hardware platforms are listed as **`VERIFIED`** *only* when we have directly booted `siraOS 10 Kibo`, executed our test suite, and retained raw logs. All other x86_64 and ARM64 platforms are explicitly marked **`SUPPORTED ARCHITECTURE TARGET — INDEPENDENT BARE-METAL TESTING PENDING`** until real-machine test reports are submitted and published.

| Platform / Hardware Tier | Architecture | Current Verification Status | Graphics / Storage / Boot Notes | Retained Evidence |
| :--- | :---: | :---: | :--- | :--- |
| **Apple Silicon ARM64 VM (Parallels Desktop, 6 vCPU, 12 GB RAM)** | `aarch64` | **`VERIFIED LIVE (r333)`** | Virtio-GPU (`virgl` OpenGL 4.0 / Vulkan 1.4), LUKS2 AES-256-XTS + Btrfs, `24.64s` boot, `387.6 MB` core shell RSS, `6,013 MB/s` AES-256-GCM, `62.7 tok/s` local LLM, `41/41` internal checks | [`benchmarks/siraos-10.0.7-r333-live-benchmarks.json`](../benchmarks/siraos-10.0.7-r333-live-benchmarks.json) + 4 Retina captures |
| **QEMU / KVM UEFI VM (x86_64 & ARM64)** | `x86_64` / `aarch64` | **`SUPPORTED TARGET — INDEPENDENT VERIFICATION INVITED`** | Uses signed `233.6 MB` UEFI Secure Boot ISO (`siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso`) + VirtIO GPU/Net/Blk | Boot instructions in [`INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md`](./INDEPENDENT_VERIFICATION_AND_BENCHMARKS.md) |
| **Intel Core / Core Ultra Laptops (x86_64 UEFI, iGPU)** | `x86_64` | **`PENDING INDEPENDENT BARE-METAL REPORT`** | Inherits upstream Linux `7.0` `i915`/`xe` KMS/Vulkan + Mesa + Intel Wi-Fi drivers; bare-metal suspend/resume & battery logs needed | Test protocol in [`X86_64_BARE_METAL_EVALUATION_CHECKLIST.md`](./X86_64_BARE_METAL_EVALUATION_CHECKLIST.md) |
| **AMD Ryzen Laptops / Desktops (x86_64 UEFI, Radeon iGPU/dGPU)** | `x86_64` | **`PENDING INDEPENDENT BARE-METAL REPORT`** | Inherits upstream Linux `7.0` `amdgpu` + RADV Vulkan; independent bare-metal verification needed | Test protocol in [`benchmarks/X86_64_HARDWARE_TEST_PROTOCOL.md`](../benchmarks/X86_64_HARDWARE_TEST_PROTOCOL.md) |
| **NVIDIA Discrete GPUs (RTX 30/40/50 Series)** | `x86_64` | **`PENDING INDEPENDENT BARE-METAL REPORT`** | Requires proprietary or open-kernel NVIDIA driver module + MOK enrollment under Secure Boot | External test submission welcome |
| **Bare-Metal ARM64 Laptops / Workstations (Snapdragon X / SystemReady)** | `aarch64` | **`PENDING INDEPENDENT BARE-METAL REPORT`** | Dependent on upstream Linux `7.0` DeviceTree/ACPI & Qualcomm/ARM GPU firmware maturity | External test submission welcome |

## Minimum & Recommended Hardware Requirements

- **Minimum (Core Desktop + Lightweight Browsing):** 64-bit x86_64 or ARM64 UEFI CPU (2+ cores), **4 GB RAM** (core desktop shell uses `~240–388 MB` RSS), 32 GB SSD/NVMe.
- **Recommended (Multi-Tab CEF 158 + Gecko 162 Financial Isolation + Offline Local AI):** 4–8+ CPU cores, **8–16 GB RAM** (active multi-app + browser + `llama.cpp` workload uses `~4.1–7.1 GB`), 64+ GB NVMe, TPM 2.0 & UEFI Secure Boot.
