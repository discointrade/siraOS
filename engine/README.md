# SiraEngine™ 2.0 — Independent Clean-Room C++20 Browser Rendering & AI-DOM Engine

> **Track 2 of 3 (Independent Browser Engine):** `SiraEngine™ 2.0` (`engine/`, Apache-2.0 C++20) is an **independently developed, clean-room rendering and semantic AI-DOM engine** with **zero Chromium, CEF, Blink, V8, WebKit, Mozilla Gecko, or Electron shared-library dependencies** (verified via `ldd` and `readelf -d` in [`../evaluator-kit/siraengine_linkage_audit.txt`](../evaluator-kit/siraengine_linkage_audit.txt)).
>
> Within the full **Sir A Browser** desktop application on `siraOS 10 Kibo (10.0.7 LTS · Build r333)`, `SiraEngine™ 2.0` serves as **Engine 1** alongside two explicitly documented transitional upstream engines: **Chromium Embedded Framework (`CEF 158`)** for complex SPAs/WebGL/DRM/extensions and policy-locked **Mozilla `Gecko 162`** (`SIRAOS-BROWSER-VAULT-LOCK-V1`) for banking, PayPal, and 3-D Secure portals. See [`../docs/SIRAENGINE_INDEPENDENCE_ROADMAP.md`](../docs/SIRAENGINE_INDEPENDENCE_ROADMAP.md) for the measurable removal roadmap.

## Verified Standalone Proof (`10.0.7 LTS · Build r333`)

- **Real Code Upgrades in `r333`:**
  - Fixed critical `AstKind::Return` evaluation-order bug in [`sira_js.h`](./sira_js.h) (functions with `return <expr>;` now return exact computed values, verified by recursive `fib(7) === 13`).
  - Added external `<link rel="stylesheet" href="...">` network fetching (up to 8 sheets, ZeroTrack-filtered) and a real 8-test `--conformance-suite` in [`sira_engine_core.cpp`](./sira_engine_core.cpp).
  - Added bounded `max_sync_images = 6` cap in [`sira_layout.h`](./sira_layout.h) to prevent multi-minute CLI stalls on image-heavy pages.
- **Conformance Suite (`--conformance-suite`):** **`8/8 PASS` (`ok: true`)** on **both Release (`-O2`)** ([`conformance_release.json`](../evaluator-kit/conformance_release.json)) and **AddressSanitizer + UndefinedBehaviorSanitizer (`-fsanitize=address,undefined`)** ([`conformance_asan_ubsan.json`](../evaluator-kit/conformance_asan_ubsan.json)).
- **Live Standalone HTTPS Render (`0%` CEF / Gecko / WebKit):** Rendered `https://example.com/` over TLS 1.3 in `0.52 ms` core time ([`../assets/siraengine-proof/siraengine-2.0-example-com.png`](../assets/siraengine-proof/siraengine-2.0-example-com.png)) alongside `--selftest` ([`../assets/siraengine-proof/siraengine-2.0-selftest.png`](../assets/siraengine-proof/siraengine-2.0-selftest.png)).

## Original C++20 Source Modules

| File | Role |
| :--- | :--- |
| [`sira_net.h`](./sira_net.h) | HTTP/1.1 + HTTP/2 + TLS 1.3 fetcher (via standard OS `libcurl`/`OpenSSL`), RFC 6265 cookie jar, form POST & O(1) ZeroTrack Shield |
| [`sira_dom.h`](./sira_dom.h) | Arena-allocated HTML5 tokenizer, entity decoder, live mutable DOM tree & W3C CSS selector matcher |
| [`sira_style.h`](./sira_style.h) | CSS3 parser, specificity cascade, custom properties (`--var`), `@media` queries, linear gradients & Dark Reader |
| [`sira_layout.h`](./sira_layout.h) | Block/inline box model, CSS Flexbox, CSS Grid, HTML tables, bounded replaced images/forms & Pango text layout |
| [`sira_js.h`](./sira_js.h) | Clean-room C++20 ECMAScript lexer, parser, AST interpreter (fixed `AstKind::Return`) & live DOM/Storage/Fetch API bridge |
| [`sira_image.h`](./sira_image.h) | Multi-format image pipeline (PNG, JPEG, WebP, GIF, ICO & SVG via standard OS `gdk-pixbuf` / `librsvg`) |
| [`sira_paint.h`](./sira_paint.h) | 2× Retina HiDPI Cairo + Pango paint compositor & PNG snapshot exporter |
| [`sira_engine_core.cpp`](./sira_engine_core.cpp) | Standalone CLI, `--selftest`, `--conformance-suite`, external CSS fetch & sub-millisecond `SiraAI-DOM` semantic JSON extractor |
| [`sira_engine_daemon.cpp`](./sira_engine_daemon.cpp) | Multi-tab interactive X11/Cairo viewport daemon speaking Sir A Browser's native IPC socket protocol |

## Standard OS System Libraries Used (Explicitly Disclosed)

- **Transport & TLS:** `libcurl`, `OpenSSL`, `nghttp2`, `zlib`, `brotli`, `zstd`
- **2D Raster & Typography:** `Cairo`, `Pango`, `HarfBuzz`, `FreeType`, `Fontconfig`, `gdk-pixbuf`, `librsvg`
- **Windowing (daemon mode) & Storage:** `libX11`, `libXext` (XShape), `libsqlite3`, `nlohmann/json`

**Zero linkage** to `libcef`, `libchromium`, `libblink`, `libv8`, `libwebkit2gtk`, `libwebkitgtk`, `libxul`, or `libmozjs`.

## Build, Run ASan+UBSan Conformance & Verify Linkage

```bash
cd engine
make siraos-siraengine
./siraos-siraengine --conformance-suite
./siraos-siraengine --selftest --png /tmp/selftest.png
./siraos-siraengine --url https://example.com/ --png /tmp/example.png
ldd ./siraos-siraengine | grep -iE "cef|chrom|blink|webkit|gecko|xul|v8" || echo "VERIFIED: 0% Chromium/Blink/V8/WebKit/Gecko linkage"
```
