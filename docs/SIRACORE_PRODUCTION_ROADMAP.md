# SiraCore™ — Independent Microkernel Roadmap & Three-Product Architecture

> **Clear Product Separation:** `siraOS` is explicitly organized into **three distinct engineering tracks** so experimental kernel and browser-engine sovereignty work **never destabilizes the shipping workstation operating system**:
> 1. **`siraOS 10 Kibo` — Stable Production Workstation OS:** Hardened **Linux `7.0` LTS** kernel + C++20/GTK4 desktop + Tri-Engine Sir A Browser + 106-app ecosystem + signed Cloud OTA.
> 2. **`SiraEngine™` — Independent Browser Engine:** Standalone Apache-2.0 C++20 engine (`engine/`, `0%` Chromium/CEF/WebKit/Gecko) advancing through measurable WPT milestones ([`SIRAENGINE_INDEPENDENCE_ROADMAP.md`](./SIRAENGINE_INDEPENDENCE_ROADMAP.md)).
> 3. **`SiraCore™` — Experimental Independent Microkernel:** Standalone zero-dependency C17 capability-IPC, RT-scheduler, and memory-quota kernel research core (`kernel/sira_microkernel.c`). **Never claimed as the production kernel while Linux 7.0 handles hardware, drivers, filesystems, and POSIX execution.**

---

## 1. Current Verified `SiraCore™` C17 Evidence (2026-12-25)

Full raw output: [`../evaluator-kit/siracore_asan_and_release_test.txt`](../evaluator-kit/siracore_asan_and_release_test.txt)

| Build Mode | Compiler Flags | Test Result | Measured IPC + Sched Round-Trip | Memory / UB Safety |
| :--- | :--- | :---: | :---: | :--- |
| **Release** | `cc -std=c17 -Wall -Wextra -Werror -O2` | **`ok: true`** (all 7 invariants PASS) | **`130.1 ns`** (`1.44 ms` total) | Zero warnings under `-Werror` |
| **Sanitizer** | `cc -std=c17 -Wall -Wextra -Werror -O1 -g -fsanitize=address,undefined` | **`ok: true`** (all 7 invariants PASS) | **`399.3 ns`** (`4.07 ms` total) | **0 ASan leaks/OOB · 0 UBSan errors** |

Verified invariants executed in `kernel/kernel_selftest.c`:
- `schedRtPreemptOk: true` (real-time priority preemption)
- `capIpcOk: true` (capability-gated synchronous IPC channel)
- `capForgeDenied: true` (`capDenialsRecorded: 2` — forged capabilities rejected)
- `memQuotaEnforced: true` (per-domain allocation quota enforcement)
- `crossDomainFreeDenied: true` (cross-domain double/foreign free blocked)
- `sqovBlindComputeOk: true` (`sqovVerifications: 1`)
- `immuneBoundsGuardOk: true` (`immuneBoundsBlocks: 1`)

---

## 2. Multi-Stage Production-Readiness Roadmap (Experimental Track)

| Stage | Target | Required Bare-Metal / Kernel Engineering | Exit Criterion |
| :---: | :--- | :--- | :--- |
| **Stage 0 (Done)** | Userspace Verification Core | Portable zero-dep C17 capability-IPC, RT scheduler & memory-quota core verified under `-Werror` + ASan/UBSan | `kernel_selftest` 100% PASS under Release & ASan/UBSan |
| **Stage 1** | Freestanding QEMU UEFI Boot | Freestanding `aarch64` + `x86_64` UEFI boot stub, interrupt descriptor/exception vectors, serial UART console, physical frame allocator & 4-level virtual MMU paging | Boots natively inside `qemu-system-aarch64` and `qemu-system-x86_64` with zero Linux host kernel |
| **Stage 2** | Userspace Isolation & Drivers | Ring-3/EL0 process execution, real syscall trap handler, VirtIO-Blk / NVMe block driver, VirtIO-Net / basic NIC driver, read/write filesystem server in userspace | Runs isolated Ring-3 shell & reads/writes persistent virtual disk in QEMU |
| **Stage 3** | POSIX Compatibility & Graphics | POSIX libc shim (`musl`), framebuffer/VirtIO-GPU compositor server, TCP/IP stack (`smoltcp` or native), SMP multi-core scheduling & power management | Runs standalone `SiraEngine™` + native `siraos-wm` on `SiraCore™` in QEMU |
| **Stage 4** | Hardware Evaluation | Bare-metal x86_64/ARM64 hardware bring-up, 72-hour fault-injection & security audit | Only after Stage 4 achieves measurable reliability & driver parity could `SiraCore™` be offered as an optional bootable kernel alongside Linux LTS |
