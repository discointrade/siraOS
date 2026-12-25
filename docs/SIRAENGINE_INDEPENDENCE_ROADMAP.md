# SiraEngine™ — Independent Browser Engine Roadmap & CEF/Gecko Removal Plan

> **Strategic Positioning (Product 2 of 3):** `SiraEngine™` is developed as a **standalone, independently buildable and verifiable C++20 browser engine** (`engine/`, `6,460+` LOC, Apache-2.0) with **zero Chromium, CEF, Blink, V8, WebKit, Gecko, or Electron dependencies**. Upstream `CEF 158` and Mozilla `Gecko 162` (`SIRAOS-BROWSER-VAULT-LOCK-V1`) remain **explicitly documented transitional compatibility engines** inside `Sir A Browser` until `SiraEngine™` passes every measurable phase gate below without compatibility regressions.

---

## 1. Current Verified Proof (`SiraEngine™ 2.0` · Build `r333` — 2026-12-25)

### A. Zero Third-Party Browser Engine Linkage (`ldd` & `readelf -d`)
Full raw log: [`../evaluator-kit/siraengine_linkage_audit.txt`](../evaluator-kit/siraengine_linkage_audit.txt)
- `readelf -d /usr/bin/siraos-siraengine | grep NEEDED` links **only** standard POSIX/OS libraries: `libcurl`, `libpangocairo-1.0`, `libpango-1.0`, `librsvg-2`, `libcairo`, `libgdk_pixbuf-2.0`, `libgobject-2.0`, `libglib-2.0`, `libsqlite3`, `libstdc++`, `libm`, `libgcc_s`, `libc`.
- **0 matches** for `libcef`, `chromium`, `blink`, `v8`, `webkit`, `libxul`, `gecko`, or `electron`.

### B. Real Code Fixes & `8/8` Release + ASan/UBSan Conformance Pass
During the `r333` engineering audit, writing a real non-mocked `--conformance-suite` immediately uncovered and fixed two real engine defects:
1. **Fixed `SiraJS™ 2.0` `AstKind::Return` bug (`engine/sira_js.h`):** `fl.ret = true` was set before evaluating `exec(n->a, env, fl)`, causing all value-returning JS functions to return `undefined`. Fixed and verified with recursive Fibonacci (`fib(7) === 13`).
2. **Added External `<link rel="stylesheet">` Fetching (`engine/sira_engine_core.cpp`) & Bounded Image Fetch Budget (`engine/sira_layout.h`, `max_sync_images = 6`):** Prevents multi-minute CLI stalls on image-heavy modern websites over constrained networks.

| Conformance Test (`--conformance-suite`) | Engine Layer | Release Build | ASan + UBSan (`-fsanitize=address,undefined`) | Raw Verified Result |
| :--- | :--- | :---: | :---: | :--- |
| `html5-parse-entities` | `SiraDOM 2.0` | **PASS** | **PASS** | `nodes=11 title="A & B <2>"` |
| `css3-specificity-vars` | `SiraStyle 2.0` | **PASS** | **PASS** | `rgb=(18,52,86)` (`#123456` via `--brand`) |
| `css-flexbox-geometry` | `SiraLayout 2.0` | **PASS** | **PASS** | `a.x=0 b.x=200` (exact `180 + 20px` gap) |
| `css-grid-3col-geometry` | `SiraLayout 2.0` | **PASS** | **PASS** | `x=[0,215,430]` (exact 3-col `repeat(3,1fr)`) |
| `sirajs-functions-arrays` | `SiraJS 2.0` | **PASS** | **PASS** | `out="fib7=13;sum=15"` (recursive JS + array loop) |
| `sirajs-dom-mutation` | `SiraJS 2.0` | **PASS** | **PASS** | `attr="siraOS" text="siraOS-10"` |
| `zerotrack-shield-accuracy` | `SiraNet 2.0` | **PASS** | **PASS** | `ga_blocked=1 dc_blocked=1 legit_allowed=1` |
| `sirapaint-cairo-nonblank` | `SiraPaint 2.0` | **PASS** | **PASS** | `colorBuckets=332 layoutBoxes=28` |

### C. Standalone Live Rendering Proof (Zero CEF / Zero Gecko / Zero WebKit Executed)

| `SiraEngine™ 2.0` Self-Test (Flexbox + 3-Col Grid + Live `SiraJS 2.0` DOM Mutation) | Live HTTPS `https://example.com/` Rendered Standalone by `SiraEngine™ 2.0` (`0.52 ms` core) |
| :---: | :---: |
| ![SiraEngine 2.0 standalone self-test render](../assets/siraengine-proof/siraengine-2.0-selftest.png) | ![SiraEngine 2.0 standalone example.com render](../assets/siraengine-proof/siraengine-2.0-example-com.png) |

---

## 2. Current Browser Engine Dependency Map

| Web Capability | `SiraEngine™ 2.0` Today | Transitional Engine Used in Sir A Browser |
| :--- | :--- | :--- |
| HTML5 parsing, CSS3 cascade/vars, Flexbox, Grid, Tables, Cairo/Pango paint | Implemented & Verified (subset) | `SiraEngine™ 2.0` (reader / standalone) · `CEF 158` (general web) |
| External CSS, Cookies, TLS 1.3 (`libcurl`/OpenSSL 3.5.5), ZeroTrack Shield | Implemented & Verified | `SiraEngine™ 2.0` + `CEF 158` |
| Basic ES6+ functions, closures, arrays, objects, live DOM mutation | Implemented & Verified (`SiraJS 2.0` AST VM) | `SiraEngine™ 2.0` (simple scripts) · `CEF 158` V8 (heavy SPAs) |
| Full ES2024, Promises/async-await, Event Loop, JIT, WebAssembly | **Not Yet Production-Ready** | Transitional `CEF 158` (Blink + V8) |
| Canvas 2D, WebGL/WebGPU, WebRTC, Widevine DRM, MV3 Extensions | **Not Yet Implemented** | Transitional `CEF 158` |
| Strict Banking / PayPal / 3-D Secure / Passkeys / WAF Parity | **Not Yet Implemented in SiraEngine** | Permanently Locked Transitional Mozilla `Gecko 162` (`SIRAOS-BROWSER-VAULT-LOCK-V1`) |

---

## 3. Measurable CEF & Gecko Retirement Roadmap (Zero Premature Removal)

| Phase | Milestone | Concrete Engineering Deliverables | Measurable Exit Gate |
| :---: | :--- | :--- | :--- |
| **Phase 1 (Current — Done)** | Standalone Verified Core | External CSS fetch, ASan/UBSan `8/8` conformance suite, `AstKind::Return` VM fix, real HTTPS site PNG rendering (`0%` CEF/Gecko/WebKit) | `8/8` Release + ASan/UBSan PASS; `ldd` clean; live HTTPS render proof published |
| **Phase 2** | Standards Web Engine (`SiraEngine™ 2.5`) | Full WHATWG HTML5 tree builder, CSS `position: absolute/relative/fixed`, stacking contexts, `z-index`, CSS transforms/transitions, `SiraJS` Promises/async-await/EventLoop/Fetch/JSON/Regex, automated **libFuzzer** corpus | >= 75% pass rate on targeted WPT HTML/CSS/DOM test suites; 20/20 static & documentation sites render cleanly |
| **Phase 3** | Modern App & Sandboxed Engine (`SiraEngine™ 3.0`) | Multi-process site-isolated renderer sandbox (seccomp + namespaces), bytecode/JIT JS acceleration (or explicitly disclosed independent runtime), Canvas 2D, SVG DOM, IndexedDB, Service Workers, WebAssembly MVP | Top 25 interactive web apps (GitHub, Wikipedia, Docs, News, Dashboards) pass automated E2E interaction tests; **CEF 158 demoted to opt-in legacy fallback** |
| **Phase 4** | Financial & Full Retirement (`SiraEngine™ 4.0`) | Hardware-backed WebAuthn/Passkeys, TLS/HTTP3 fingerprint & anti-fraud certification, WebRTC, Accessibility (AT-SPI2), full external browser security audit | Independent banking/3DS/PayPal workflow pass rate >= 99% + external security audit → **optional complete removal of CEF 158 and Gecko 162** |
