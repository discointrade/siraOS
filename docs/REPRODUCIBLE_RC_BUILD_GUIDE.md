# Reproducible Release Candidate Build & Verification Guide (`v10.0.7-rc1`)

This document freezes **one canonical release candidate** — **siraOS 10 Kibo (`10.0.7 LTS · Build r333 / v10.0.7-rc1`)** — and lists the exact commands any independent reviewer can run to build, verify, and reproduce its open-source core components and signed installation image.

---

## 1. Frozen Release Candidate Manifest (`v10.0.7-rc1`)

| Artifact | Canonical Identifier / Verification |
|---|---|
| **Release Candidate Version** | `siraOS 10 Kibo` (`10.0.7 LTS · Build r333`, tag `v10.0.7-rc1`) |
| **Base Bootable Installer ISO** | `siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso` (`233.6 MB`, UEFI Secure Boot, auto-updates via signed OTA feed to `10.0.7 LTS Build r333`) |
| **Base ISO SHA-256** | `54ed1365819f29364d7f3cce6a09f067ef2b6bfabe15e3ae543c069d66bcc601` (verified in [`audit/siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso.sha256`](../audit/siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso.sha256) + `.asc` GPG detached signature) |
| **Production Kernel** | Inherited upstream Linux `7.0` (`7.0.0-44-generic` SMP `PREEMPT_DYNAMIC`) + PKCS#7-signed `siraos_platform.ko` |
| **Public Independent CI** | [`.github/workflows/release-audit.yml`](../.github/workflows/release-audit.yml) (runs automatically on clean GitHub-hosted `ubuntu-24.04` runners) |
| **Architecture Provenance** | [`docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md`](./ARCHITECTURE_ORIGINAL_VS_INHERITED.md) |
| **SiraEngine 2.0 Standards Spec** | [`docs/SIRAENGINE_STANDARDS_AND_COMPATIBILITY.md`](./SIRAENGINE_STANDARDS_AND_COMPATIBILITY.md) |

---

## 2. Reproduce Open-Source Core Builds on Clean Ubuntu 24.04 / 26.04

```bash
git clone https://github.com/discointrade/siraOS.git
cd siraOS

sudo apt-get update
sudo apt-get install -y --no-install-recommends \
  build-essential pkg-config \
  libgtk-4-dev libcairo2-dev libpango1.0-dev \
  libgdk-pixbuf-2.0-dev librsvg2-dev \
  libcurl4-openssl-dev libsqlite3-dev \
  nlohmann-json3-dev openssl python3
```

### A. Build & Verify `SiraEngine™ 2.0` (`engine/`, Clean-Room C++20)
```bash
make -C engine all
make -C engine verify-linkage     # Confirms 0% Chromium/Blink/V8/WebKit/Gecko via ldd
make -C engine selftest           # Emits JSON + /tmp/siraengine-selftest.png
make -C engine standards-test     # Runs 23-test HTML5/CSS3/Layout/Paint/JS/Net/Routing suite
```

### B. Build & Verify `SiraCore™` C17 Research Microkernel (`kernel/`)
```bash
gcc -std=c17 -O3 -Wall -Wextra -fstack-protector-strong \
  kernel/sira_microkernel.c kernel/kernel_selftest.c \
  -Ikernel -o /tmp/siraos-siracore
/tmp/siraos-siracore
```
*(Reminder: `SiraCore™` C17 is our standalone capability-IPC research & verification core; it does **not** replace the upstream Linux 7.0 kernel in production.)*

### C. Build & Verify `siraos-jit-host` (`jit-ui/`, Pure C++20/GTK4/Cairo)
```bash
g++ -std=c++20 -O2 -Wall -Wextra \
  jit-ui/siraos_jit_host.cpp -Ijit-ui \
  $(pkg-config --cflags --libs gtk4 cairo libcurl) \
  -o /tmp/siraos-jit-host
/tmp/siraos-jit-host --self-test
ldd /tmp/siraos-jit-host | grep -iE 'webkit|chromium|blink|electron' || echo "PASS: Zero Electron/WebKit"
```

---

## 3. Verify the Bootable Installer ISO

```bash
sha256sum -c audit/siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso.sha256
gpg --verify audit/siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso.sha256.asc \
             audit/siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso.sha256
```

---

## 4. Run Raw Head-to-Head Hardware Benchmarks (No Weighted Rubric)

Run the identical script on **siraOS**, **stock Ubuntu**, **Fedora**, **macOS**, or **Windows** on the **same physical machine** and compare raw measurements directly:

```bash
python3 benchmarks/siraos-raw-cross-os-benchmark.py --label "siraos-10.0.7-rc1" --out-dir /tmp/bench-siraos
# Reboot same machine into stock Ubuntu / Fedora and run:
python3 benchmarks/siraos-raw-cross-os-benchmark.py --label "ubuntu-26.04" --out-dir /tmp/bench-ubuntu
# Generate side-by-side raw Markdown table:
python3 benchmarks/siraos-raw-cross-os-benchmark.py \
  --compare /tmp/bench-siraos/raw-benchmark-result.json /tmp/bench-ubuntu/raw-benchmark-result.json
```
