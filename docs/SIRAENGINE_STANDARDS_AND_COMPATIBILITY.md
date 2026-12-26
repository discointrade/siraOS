# SiraEngine™ 2.0 — Web Standards Conformance, Website Compatibility & Fallback Specification

**Engine Core:** `SiraEngine™ 2.0` (`engine/`, `6,460+` lines of Apache-2.0 C++20)  
**Host Browser Architecture:** **Sir A Browser (Tri-Engine Hybrid)** — Original `SiraEngine™ 2.0` + Inherited Upstream Chromium `CEF 158` + Inherited Upstream Mozilla `Gecko 162` (Financial Vault)  
**Reproducible Test Harness:** `engine/sira_standards_test.cpp` (compiled & verified automatically on GitHub Actions `ubuntu-24.04` runners on every push to `main`)

---

## 1. Honest Scope Statement

`SiraEngine™ 2.0` is an **independently authored C++20 rendering, layout, ECMAScript, and AI-DOM engine** (`ldd`-verified **0% Chromium, Blink, V8, WebKit, or Gecko linkage**).

It is **not** a complete W3C/WHATWG replacement for 30-million-line engines such as Blink or Gecko on heavy web applications, DRM video, or WebGPU. Instead, Sir A Browser uses `SiraEngine™ 2.0` where its sub-millisecond footprint excels (documentation, static pages, articles, reader views, and headless AI-DOM extraction) and **explicitly, deterministically delegates** incompatible workloads to upstream `Chromium CEF 158` or `Mozilla Gecko 162`.

---

## 2. Web Standards Conformance Matrix

Every **Native** capability below is exercised directly by `make standards-test` (`engine/sira_standards_test.cpp`) in public GitHub Actions CI:

| Standards Area | Specific Capabilities | Support Status in `SiraEngine™ 2.0` | Automatic Fallback Engine When Exceeded |
|---|---|---|---|
| **HTML5 Parsing & DOM** | Tokenizer, named/numeric entities, void tags, implicit `<p>`/`<li>`/`<tr>` closure, `<script>`/`<style>` raw text, comments, 120-level deep nesting, malformed end-tag recovery, quoted/unquoted/boolean attributes, live mutable DOM, `classList` | **Native (`HTML-01` – `HTML-09`)** | `CEF 158` (Shadow DOM / Custom Elements / full WHATWG foster-parenting edge cases) |
| **W3C Selectors** | `#id`, `.class`, `[attr]`, `>` / `+` / `~` combinators, `:first-child`, `:hover`, `:focus`, `:checked`, selector lists | **Native (`HTML-05`)** | `CEF 158` (`:has()`, `:is()`, `:where()`, complex `:nth-child(an+b of S)`) |
| **CSS3 Cascade & Values** | UA + author specificity, `:root` custom properties (`--*`, `var()` fallbacks & cyclic guard), comment stripping, 2/4-value box shorthands, `display: none`, `@media (min/max-width, prefers-color-scheme)`, `px`/`rem`/`em`/`%`/`vw`/`vh`, `rgba()`, `linear-gradient()` | **Native (`CSS-01` – `CSS-09`)** | `CEF 158` (CSS `@layer`, `@container`, `calc()` nested math, CSS animations/3D transforms) |
| **Layout Geometry** | Block/inline flow, CSS Flexbox (`row`/`column`, `gap`, `justify-content`, `align-items`), CSS Grid (`repeat(N, 1fr)`, fixed tracks), HTML `<table>` | **Native (`LAY-01` – `LAY-03`)** | `CEF 158` (Subgrid, CSS Multi-Column, complex float exclusions, `writing-mode: vertical-*`) |
| **Media & Painting** | PNG, JPEG, WebP, GIF, ICO, SVG (`GdkPixbuf` + `librsvg`), 2× HiDPI Cairo/Pango text & PNG export | **Native (`LAY-04`)** | `CEF 158` (HTML5 `<video>`/`<audio>` MSE, Widevine EME DRM, WebGL/WebGPU `<canvas>`) |
| **ECMAScript (`SiraJS™ 2.0`)** | Clean-room C++20 AST VM: variables, functions, recursion, closures, `for`/`while` loops, `if`/`else` branching, operator precedence, objects, arrays, `document.getElementById`/`querySelector`/`createElement`/`appendChild`/`setAttribute`/`getAttribute`, `localStorage`, sandboxed error recovery | **Native (`JS-01` – `JS-09`)** | `CEF 158` (V8 JIT, ES2024 `Proxy`/`Reflect`/`BigInt`/`Intl`, `async`/`await` microtask queues, WebAssembly, React/Vue/Next.js SPAs) |
| **Networking & Privacy** | HTTP/1.1 + HTTP/2 + TLS 1.3 (`libcurl`/OpenSSL), RFC 6265 cookies, RFC 3986 URL resolution & dot-segment normalization, O(1) `SiraZeroTrackShield` | **Native (`NET-01` – `NET-03`)** | `CEF 158` (WebSockets, WebRTC, HTTP/3 QUIC, Service Workers, Background Fetch) |
| **Browser Security & Parser Fuzzing** | Escaped XSS `<script>` isolation, path-traversal normalization, malformed CSS/HTML fuzz survival (verified under ASan+UBSan), Financial Vault domain suffix anti-spoofing | **Native (`SEC-01` – `SEC-05`)** | External third-party security audit pending before certification |
| **Banking, 3DS & Anti-Bot WAF** | PayPal, Chase, Bank of America, 3-D Secure payment flows, strict Cloudflare/Akamai WAF portals | **Explicitly Delegated (`TRI-01`)** | **Permanently locked to Mozilla `Gecko 162` Verified Financial Vault (`SIRAOS-BROWSER-VAULT-LOCK-V1`)** |

---

## 3. Real-World Website Compatibility Tiers

| Website Category | Example Sites | Active Engine in Sir A Browser | Expected Behavior |
|---|---|---|---|
| **Static Docs, Encyclopedias, Blogs, RSS & Reader Mode** | Wikipedia, RFC/man pages, technical blogs, Markdown docs, AI-DOM extraction | **Tier 1: `SiraEngine™ 2.0`** (Original C++20) | Renders natively at ~18–25 MB RSS with zero Chromium/Gecko processes spawned |
| **Modern SPAs, Media Streaming, Productivity & Extensions** | YouTube, Google Workspace, GitHub Web UI, Figma, Discord, Chrome MV3 extensions | **Tier 2: `Chromium CEF 158`** (Inherited Upstream) | Full W3C/WebGL/WebRTC/Widevine parity; cross-origin OOPIF Client Hints intact |
| **Financial Portals, Payment Gateways & Strict WAF** | `paypal.com`, `venmo.com`, `chase.com`, `bankofamerica.com`, `stripe.com` 3DS, `xfinity.com` | **Tier 3: `Mozilla Gecko 162`** (Inherited Upstream, Locked Vault) | Embedded chromeless Gecko viewport with zero script injection & authentic consumer TLS/anti-bot attestation |

---

## 4. Reproduce Locally on Any Linux Machine

```bash
sudo apt-get install -y build-essential pkg-config libcurl4-openssl-dev libsqlite3-dev \
  libcairo2-dev libpango1.0-dev libgdk-pixbuf-2.0-dev librsvg2-dev

cd engine
make all
make verify-linkage     # Inspect ldd output: confirms 0% Chromium/Blink/V8/WebKit/Gecko
make selftest           # Runs self-test + exports /tmp/siraengine-selftest.png
make standards-test     # Runs 40-test WPT-aligned, JS & security/fuzzing suite (JSON + pass/fail report)
```
