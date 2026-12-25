# SiraEngine™ 2.0 — Independent Clean-Room C++20 Browser Rendering & AI-DOM Core

> **Transparency & Provenance Note:** `SiraEngine™ 2.0` (`engine/`) is an **independently developed, clean-room C++20 rendering and semantic AI-DOM engine** (~6,460 lines of original code, Apache-2.0 licensed) with **zero Chromium, Blink, V8, WebKit, or Mozilla Gecko linkage** (verifiable via `ldd /usr/bin/siraos-siraengine`).
>
> Within the full **Sir A Browser** desktop application on `siraOS 10 Kibo`, `SiraEngine™ 2.0` operates as **Tier 1** alongside two explicitly credited **inherited upstream open-source engines**: **Chromium Embedded Framework (`CEF 158` / Blink + V8)** for complex web applications (WebGL/WebGPU, Widevine DRM, WebRTC, MV3 extensions) and **Mozilla `Gecko 162`** for the permanently locked **Verified Financial Vault** (PayPal, banking, 3-D Secure, strict WAF portals). See [`../docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md`](../docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md) for the complete architecture diagram and component provenance table.

## Original C++20 Source Modules (`6,460` Lines)

| File | Role |
| :--- | :--- |
| [`sira_net.h`](./sira_net.h) | HTTP/1.1 + HTTP/2 + TLS 1.3 fetcher (via standard OS `libcurl`/`OpenSSL`), RFC 6265 cookie jar, form POST & O(1) ZeroTrack Shield |
| [`sira_dom.h`](./sira_dom.h) | Arena-allocated HTML5 tokenizer, entity decoder, live mutable DOM tree & W3C CSS selector matcher |
| [`sira_style.h`](./sira_style.h) | CSS3 parser, specificity cascade, custom properties (`--var`), `@media` queries, linear gradients & Dark Reader |
| [`sira_layout.h`](./sira_layout.h) | Block/inline box model, CSS Flexbox, CSS Grid, HTML tables, replaced images/forms & Pango text layout |
| [`sira_js.h`](./sira_js.h) | Clean-room C++20 ECMAScript lexer, parser, AST interpreter & live DOM/Storage/Fetch API bridge |
| [`sira_image.h`](./sira_image.h) | Multi-format image pipeline (PNG, JPEG, WebP, GIF, ICO & SVG via standard OS `gdk-pixbuf` / `librsvg`) |
| [`sira_paint.h`](./sira_paint.h) | 2× Retina HiDPI Cairo + Pango paint compositor & PNG snapshot exporter |
| [`sira_engine_core.cpp`](./sira_engine_core.cpp) | Standalone CLI, `--self-test` harness & sub-millisecond `SiraAI-DOM` semantic JSON extractor (`/usr/bin/siraos-siraengine`) |
| [`sira_engine_daemon.cpp`](./sira_engine_daemon.cpp) | Multi-tab interactive X11/Cairo viewport daemon speaking Sir A Browser's native IPC socket protocol |

## Standard OS System Libraries Used (Explicitly Disclosed)

`SiraEngine™ 2.0` intentionally uses standard POSIX/Linux system libraries rather than reimplementing TLS, font shaping, or image codecs from scratch:
- **Transport & TLS:** `libcurl`, `OpenSSL` (`libssl`, `libcrypto`), `nghttp2`, `zlib`, `brotli`, `zstd`
- **2D Raster & Typography:** `Cairo`, `Pango`, `HarfBuzz`, `FreeType`, `Fontconfig`, `gdk-pixbuf` / `librsvg`
- **Windowing (daemon mode):** `libX11`, `libXext` (XShape), `nlohmann/json`

**Zero linkage** to `libcef`, `libchromium`, `libblink`, `libv8`, `libwebkit2gtk`, `libwebkitgtk`, `libxul`, or `libmozjs`.

## Build & Verify Zero-Third-Party-Engine Linkage

```bash
cd engine
make siraos-siraengine
./siraos-siraengine --self-test
ldd ./siraos-siraengine | grep -iE "cef|chrom|blink|webkit|gecko|xul|v8" || echo "VERIFIED: 0% Chromium/Blink/V8/WebKit/Gecko linkage"
```

## Real-World Scope & Roadmap

- **Current Strengths (`SiraEngine™ 2.0`):** Fast lightweight HTML5/CSS3/Flexbox/Grid pages, clean-room DOM + CSS + `SiraJS` execution, zero-tracker Reader mode, 2× Retina PNG/X11 rendering, and `< 0.1 ms` `SiraAI-DOM` structured page extraction for local offline AI (`SiraNeurald`).
- **Handled by Inherited Engines in `Sir A Browser`:** Widevine EME DRM video, WebGPU, full WebRTC conferencing, complex multi-megabyte SPA frameworks (`CEF 158`), and strict banking/payment anti-bot TLS attestation (Mozilla `Gecko 162` Financial Vault).
- **Ongoing R&D:** Expanding `SiraJS` ES2024 conformance, W3C Web Platform Tests (WPT) coverage, and hardware-accelerated Vulkan/Skia-free compositing inside `SiraEngine™`.
