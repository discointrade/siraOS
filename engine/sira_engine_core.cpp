// SPDX-License-Identifier: Apache-2.0
// sira_engine_core.cpp — SiraEngine™ 2.0 Sovereign Clean-Room C++20 Browser Engine CLI & API Core
// 100% Original C++20 Engine — ZERO Chromium, ZERO Blink, ZERO V8, ZERO WebKit, ZERO Gecko!
// Subsystems:
//   1. SiraNet™ 2.0    : HTTP/1.1 + HTTP/2 + TLS 1.3 + Persistent RFC 6265 Cookies + Forms POST + ZeroTrack Shield
//   2. SiraDOM™ 2.0    : HTML5 Tokenizer, Entity Decoder, Live Mutable DOM Tree & W3C CSS Selector Matcher
//   3. SiraStyle™ 2.0  : Full CSS3 Cascade, Custom Properties (--var), @media Queries, Gradients & Dark Reader
//   4. SiraLayout™ 2.0 : Box Model, CSS Flexbox, CSS Grid, HTML Tables, Replaced Images/Forms & Pango Metrics
//   5. SiraJS™ 2.0     : Clean-Room C++20 ECMAScript Lexer/Parser/AST VM + Live DOM/Storage/Fetch APIs
//   6. SiraImage™ 2.0  : Multi-Format Native Decoder (PNG/JPEG/WebP/GIF/ICO + SVG via GdkPixbuf + librsvg)
//   7. SiraPaint™ 2.0  : 2x Retina HiDPI Cairo + Pango Compositor & PNG Exporter
//   8. SiraAI-DOM™ 2.0 : Sub-millisecond Semantic DOM Graph & Reader Intelligence Extractor

#include "sira_js.h"
#include "sira_paint.h"

#include <chrono>
#include <cstdio>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

namespace sira_engine {

static std::string json_esc(const std::string& s) {
  std::string out;
  out.reserve(s.size() + 16);
  for (unsigned char c : s) {
    switch (c) {
      case '"': out += "\\\""; break;
      case '\\': out += "\\\\"; break;
      case '\b': out += "\\b"; break;
      case '\f': out += "\\f"; break;
      case '\n': out += "\\n"; break;
      case '\r': out += "\\r"; break;
      case '\t': out += "\\t"; break;
      default:
        if (c < 0x20) {
          char buf[8];
          std::snprintf(buf, sizeof(buf), "\\u%04x", c);
          out += buf;
        } else {
          out.push_back(static_cast<char>(c));
        }
    }
  }
  return out;
}

static const char* kSelfTestHtml = R"HTML(<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>SiraEngine 2.0 Sovereign Clean-Room Engine Self-Test</title>
  <style>
    :root { --accent: #0052ff; --surface: #f8fafc; }
    body { margin: 0; padding: 28px; background-color: #ffffff; color: #0f172a; font-family: Inter, Sans; }
    .hero { background: linear-gradient(135deg, #003087, #0052ff); color: #ffffff; border-radius: 16px; padding: 24px; margin-bottom: 18px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
    .card { background-color: var(--surface); border: 1px solid #cbd5e1; border-radius: 12px; padding: 14px; }
    .flex { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 14px; }
  </style>
  <script src="https://www.google-analytics.com/analytics.js"></script>
</head>
<body>
  <div class="hero">
    <h1 id="headline">SiraEngine 2.0 Sovereign Clean-Room Engine</h1>
    <p>Zero Chromium, Zero Blink, Zero V8, Zero WebKit, Zero Gecko — pure C++20 Flexbox, Grid, Forms, Images &amp; SiraJS.</p>
  </div>
  <div class="grid">
    <div class="card"><h3>SiraLayout 2.0</h3><p>Flexbox, CSS Grid &amp; Tables</p></div>
    <div class="card"><h3>SiraJS 2.0 VM</h3><p id="js-status">Pending JS execution</p></div>
    <div class="card"><h3>SiraNet 2.0</h3><p>TLS 1.3, Cookies &amp; Shield</p></div>
  </div>
  <div class="flex">
    <input type="text" value="SiraEngine 2.0 Ready" />
    <button id="btn">Verify Engine</button>
    <a href="https://siraosstudio.com/">siraOS Official</a>
  </div>
  <script>
    const el = document.getElementById('js-status');
    if (el) el.textContent = 'Live SiraJS 2.0 Verified ✓ (' + (20 + 22) + ')';
  </script>
</body>
</html>)HTML";

struct SemanticSummary {
  std::string title;
  std::vector<std::string> headings;
  std::vector<std::pair<std::string, std::string>> links;
  std::string reader_text;
  int blocked_trackers{0};
  int inline_scripts{0};
  int stylesheet_rules{0};
};

static void extract_semantics(const DomNodePtr& n, const std::string& base_url, SiraZeroTrackShield& shield, SemanticSummary& sum) {
  if (!n) return;
  if (n->type == DomNodeType::Element) {
    if (n->tag == "title" && sum.title.empty()) {
      sum.title = collapse_ws_str(n->text_content());
    } else if ((n->tag == "h1" || n->tag == "h2" || n->tag == "h3") && sum.headings.size() < 24) {
      std::string h = collapse_ws_str(n->text_content());
      if (!h.empty()) sum.headings.push_back(h);
    } else if (n->tag == "a" && n->has_attr("href") && sum.links.size() < 40) {
      std::string href = resolve_url(base_url, n->attr("href"));
      if (shield.is_tracker_url(href)) sum.blocked_trackers++;
      else {
        std::string txt = collapse_ws_str(n->text_content());
        if (!txt.empty()) sum.links.push_back({txt, href});
      }
    } else if (n->tag == "script") {
      std::string src = n->attr("src");
      if (!src.empty() && shield.is_tracker_url(resolve_url(base_url, src))) {
        sum.blocked_trackers++;
      } else if (src.empty()) {
        sum.inline_scripts++;
      }
    } else if (n->tag == "img" || n->tag == "iframe") {
      std::string src = n->attr("src");
      if (!src.empty() && shield.is_tracker_url(resolve_url(base_url, src))) sum.blocked_trackers++;
    } else if (n->tag == "p" || n->tag == "li") {
      std::string t = collapse_ws_str(n->text_content());
      if (t.size() >= 12 && sum.reader_text.size() < 4000) {
        if (!sum.reader_text.empty()) sum.reader_text += "\n";
        sum.reader_text += t;
      }
    }
  }
  for (const auto& c : n->children) extract_semantics(c, base_url, shield, sum);
}

static void collect_styles_and_links(
    const DomNodePtr& n,
    const std::string& base_url,
    SiraZeroTrackShield& shield,
    std::string& inline_css_out,
    std::vector<std::string>& ext_css_urls) {
  if (!n) return;
  if (n->type == DomNodeType::Element) {
    if (n->tag == "style") {
      for (const auto& c : n->children) if (c->type == DomNodeType::Text) inline_css_out += c->text + "\n";
    } else if (n->tag == "link") {
      std::string rel = to_lower_str(n->attr("rel"));
      std::string href = n->attr("href");
      if (!href.empty() && rel.find("stylesheet") != std::string::npos && ext_css_urls.size() < 8) {
        std::string resolved = resolve_url(base_url, href);
        if (!shield.is_tracker_url(resolved)) ext_css_urls.push_back(std::move(resolved));
      }
    }
  }
  for (const auto& c : n->children) collect_styles_and_links(c, base_url, shield, inline_css_out, ext_css_urls);
}

static void run_inline_scripts(const DomNodePtr& n, SiraJsRuntime& js) {
  if (!n) return;
  if (n->type == DomNodeType::Element && n->tag == "script" && !n->has_attr("src")) {
    std::string code;
    for (const auto& c : n->children) if (c->type == DomNodeType::Text) code += c->text;
    if (!trim_str(code).empty()) js.eval(code);
  }
  for (const auto& c : n->children) run_inline_scripts(c, js);
}

static LayoutBoxPtr find_layout_box_by_id(const LayoutBoxPtr& b, const std::string& id) {
  if (!b) return nullptr;
  if (b->node && b->node->type == DomNodeType::Element && b->node->attr("id") == id) return b;
  for (const auto& ch : b->children) {
    if (auto found = find_layout_box_by_id(ch, id)) return found;
  }
  return nullptr;
}

static int run_conformance_suite() {
  struct TestCase {
    std::string id;
    std::string area;
    bool passed;
    std::string detail;
  };
  std::vector<TestCase> results;
  auto add = [&](const std::string& id, const std::string& area, bool ok, const std::string& detail) {
    results.push_back({id, area, ok, detail});
  };

  // 1. HTML5 Tokenizer, Void Elements & Entity Decoding
  {
    size_t ncnt = 0;
    auto root = parse_html_fragment("<!doctype html><html><head><meta charset='utf-8'><title>A &amp; B &lt;2&gt;</title></head><body><div id='x' data-k='v1'><p>Hello<br>World &copy; 2026</p></div></body></html>", &ncnt);
    auto div = dom_get_element_by_id(root, "x");
    auto title = dom_find_tag(root, "title");
    bool ok = root && div && title && ncnt >= 8 && div->attr("data-k") == "v1" && title->text_content().find("A & B <2>") != std::string::npos;
    add("html5-parse-entities", "SiraDOM 2.0", ok, "nodes=" + std::to_string(ncnt) + " title=" + (title ? title->text_content() : ""));
  }

  // 2. CSS3 Cascade, Specificity & Custom Properties (--var)
  {
    auto root = parse_html_fragment("<html><head><style>:root{--brand:#123456;} p{color:#111111;} .lead{color:#222222;} #hero{color:var(--brand);}</style></head><body><p id='hero' class='lead'>Spec</p></body></html>");
    std::vector<CssRule> rules;
    parse_stylesheet(sira_ua_stylesheet(), rules, 1024, false, true);
    std::string icss;
    std::vector<std::string> links;
    SiraZeroTrackShield sh;
    collect_styles_and_links(root, "sira://test", sh, icss, links);
    parse_stylesheet(icss, rules, 1024, false, false);
    auto html_el = dom_find_tag(root, "html");
    auto body_el = dom_find_tag(root, "body");
    auto p = dom_get_element_by_id(root, "hero");
    ComputedStyle html_st = compute_node_style(html_el, nullptr, rules, 1024, 768, "sira://test", false);
    ComputedStyle body_st = compute_node_style(body_el, &html_st, rules, 1024, 768, "sira://test", false);
    ComputedStyle st = compute_node_style(p, &body_st, rules, 1024, 768, "sira://test", false);
    int rr = static_cast<int>(std::round(st.color.r * 255.0));
    int gg = static_cast<int>(std::round(st.color.g * 255.0));
    int bb = static_cast<int>(std::round(st.color.b * 255.0));
    bool ok = (rr == 0x12 && gg == 0x34 && bb == 0x56);
    add("css3-specificity-vars", "SiraStyle 2.0", ok, "rgb=(" + std::to_string(rr) + "," + std::to_string(gg) + "," + std::to_string(bb) + ")");
  }

  // 3. CSS Flexbox Row Layout Geometry
  {
    auto root = parse_html_fragment("<html><head><style>body{margin:0;}.row{display:flex;gap:20px;width:600px;}.a{width:180px;height:40px;}.b{width:220px;height:40px;}</style></head><body><div class='row'><div id='fa' class='a'>A</div><div id='fb' class='b'>B</div></div></body></html>");
    std::vector<CssRule> rules;
    parse_stylesheet(sira_ua_stylesheet(), rules, 800, false, true);
    std::string icss; std::vector<std::string> links; SiraZeroTrackShield sh;
    collect_styles_and_links(root, "sira://test", sh, icss, links);
    parse_stylesheet(icss, rules, 800, false, false);
    PangoMeasurer pango; SiraImageCache ic; SiraNetClient net;
    LayoutContext lctx; lctx.rules = &rules; lctx.img_cache = &ic; lctx.net = &net; lctx.pango = &pango; lctx.vp_w = 800; lctx.vp_h = 600;
    auto lroot = layout_node(root, nullptr, 0, 0, 800, "", lctx);
    auto ba = find_layout_box_by_id(lroot, "fa");
    auto bb = find_layout_box_by_id(lroot, "fb");
    bool ok = ba && bb && bb->x > ba->x + 150.0 && std::abs(bb->y - ba->y) < 4.0;
    add("css-flexbox-geometry", "SiraLayout 2.0", ok,
        (ba && bb) ? ("a.x=" + std::to_string(static_cast<int>(ba->x)) + " b.x=" + std::to_string(static_cast<int>(bb->x))) : "missing box");
  }

  // 4. CSS Grid 3-Column Layout Geometry
  {
    auto root = parse_html_fragment("<html><head><style>body{margin:0;}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:15px;width:630px;}.c{height:50px;}</style></head><body><div class='g'><div id='g1' class='c'>1</div><div id='g2' class='c'>2</div><div id='g3' class='c'>3</div></div></body></html>");
    std::vector<CssRule> rules;
    parse_stylesheet(sira_ua_stylesheet(), rules, 800, false, true);
    std::string icss; std::vector<std::string> links; SiraZeroTrackShield sh;
    collect_styles_and_links(root, "sira://test", sh, icss, links);
    parse_stylesheet(icss, rules, 800, false, false);
    PangoMeasurer pango; SiraImageCache ic; SiraNetClient net;
    LayoutContext lctx; lctx.rules = &rules; lctx.img_cache = &ic; lctx.net = &net; lctx.pango = &pango; lctx.vp_w = 800; lctx.vp_h = 600;
    auto lroot = layout_node(root, nullptr, 0, 0, 800, "", lctx);
    auto b1 = find_layout_box_by_id(lroot, "g1");
    auto b2 = find_layout_box_by_id(lroot, "g2");
    auto b3 = find_layout_box_by_id(lroot, "g3");
    bool ok = b1 && b2 && b3 && b2->x > b1->x + 150.0 && b3->x > b2->x + 150.0 && std::abs(b1->y - b3->y) < 4.0;
    add("css-grid-3col-geometry", "SiraLayout 2.0", ok,
        (b1 && b2 && b3) ? ("x=[" + std::to_string(static_cast<int>(b1->x)) + "," + std::to_string(static_cast<int>(b2->x)) + "," + std::to_string(static_cast<int>(b3->x)) + "]") : "missing box");
  }

  // 5. SiraJS 2.0 Arithmetic, Functions, Loops & Arrays
  {
    auto root = parse_html_fragment("<html><body><div id='out'></div></body></html>");
    SiraNetClient net; SiraJsRuntime js;
    js.reset_for_page(root, "sira://test", "JS", &net);
    js.eval("function fib(n){ if(n<=1) return n; return fib(n-1)+fib(n-2); } let sum=0; const arr=[1,2,3,4,5]; for(let i=0;i<arr.length;i++){ sum=sum+arr[i]; } document.getElementById('out').textContent = 'fib7=' + fib(7) + ';sum=' + sum;");
    auto out = dom_get_element_by_id(root, "out");
    std::string txt = out ? out->text_content() : "";
    bool ok = (txt == "fib7=13;sum=15");
    add("sirajs-functions-arrays", "SiraJS 2.0", ok, "out=" + txt);
  }

  // 6. SiraJS 2.0 Objects, DOM Attributes & Tree Mutation
  {
    auto root = parse_html_fragment("<html><body><div id='box'></div></body></html>");
    SiraNetClient net; SiraJsRuntime js;
    js.reset_for_page(root, "sira://test", "DOM", &net);
    js.eval("const cfg={name:'siraOS',ver:10}; const b=document.getElementById('box'); b.setAttribute('data-os', cfg.name); const c=document.createElement('span'); c.textContent=cfg.name+'-'+cfg.ver; b.appendChild(c);");
    auto box = dom_get_element_by_id(root, "box");
    bool ok = box && box->attr("data-os") == "siraOS" && box->text_content().find("siraOS-10") != std::string::npos;
    add("sirajs-dom-mutation", "SiraJS 2.0", ok, box ? ("attr=" + box->attr("data-os") + " text=" + box->text_content()) : "missing");
  }

  // 7. SiraZeroTrackShield Tracker Blocking vs Legitimate Origin Allow
  {
    SiraZeroTrackShield sh;
    bool blk_ga = sh.is_tracker_url("https://www.google-analytics.com/analytics.js");
    bool blk_dc = sh.is_tracker_url("https://stats.g.doubleclick.net/r/collect");
    bool allow_ok = !sh.is_tracker_url("https://siraosstudio.com/index.html") && !sh.is_tracker_url("https://example.com/");
    add("zerotrack-shield-accuracy", "SiraNet 2.0", blk_ga && blk_dc && allow_ok,
        std::string("ga_blocked=") + (blk_ga ? "1" : "0") + " dc_blocked=" + (blk_dc ? "1" : "0") + " legit_allowed=" + (allow_ok ? "1" : "0"));
  }

  // 8. SiraPaint 2.0 Cairo/Pango Real Pixel Rasterization (Non-Blank Verification)
  {
    auto root = parse_html_fragment(kSelfTestHtml);
    std::vector<CssRule> rules;
    parse_stylesheet(sira_ua_stylesheet(), rules, 960, false, true);
    std::string icss; std::vector<std::string> links; SiraZeroTrackShield sh;
    collect_styles_and_links(root, "sira://self-test", sh, icss, links);
    parse_stylesheet(icss, rules, 960, false, false);
    SiraNetClient net; SiraJsRuntime js;
    js.reset_for_page(root, "sira://self-test", "Self-Test", &net);
    run_inline_scripts(root, js);
    PangoMeasurer pango; SiraImageCache ic;
    LayoutContext lctx; lctx.rules = &rules; lctx.img_cache = &ic; lctx.net = &net; lctx.pango = &pango; lctx.vp_w = 960; lctx.vp_h = 640;
    auto lroot = layout_node(root, nullptr, 0, 0, 960, "", lctx);
    cairo_surface_t* surf = cairo_image_surface_create(CAIRO_FORMAT_ARGB32, 960, 640);
    cairo_t* cr = cairo_create(surf);
    PaintOptions popt; popt.vp_w = 960; popt.vp_h = 640; popt.doc_h = lroot ? lroot->h : 640; popt.scale = 1.0; popt.img_cache = &ic;
    paint_document(cr, lroot, lctx.fixed_overlays, popt);
    cairo_surface_flush(surf);
    const unsigned char* px = cairo_image_surface_get_data(surf);
    int stride = cairo_image_surface_get_stride(surf);
    bool seen[4096] = {};
    int buckets = 0;
    for (int y = 0; y < 640; y += 4) {
      const uint32_t* row = reinterpret_cast<const uint32_t*>(px + y * stride);
      for (int x = 0; x < 960; x += 4) {
        uint32_t v = row[x];
        int bi = (((v >> 20) & 0xF) << 8) | (((v >> 12) & 0xF) << 4) | ((v >> 4) & 0xF);
        if (!seen[bi]) { seen[bi] = true; buckets++; }
      }
    }
    cairo_destroy(cr);
    cairo_surface_destroy(surf);
    bool ok = buckets >= 20 && lctx.box_count >= 12;
    add("sirapaint-cairo-nonblank", "SiraPaint 2.0", ok, "colorBuckets=" + std::to_string(buckets) + " layoutBoxes=" + std::to_string(lctx.box_count));
  }

  int passed = 0;
  for (const auto& r : results) if (r.passed) passed++;
  std::cout << "{\"ok\":" << (passed == static_cast<int>(results.size()) ? "true" : "false")
            << ",\"engine\":\"SiraEngine\",\"version\":\"" << kSiraEngineVersion
            << "\",\"passed\":" << passed << ",\"total\":" << results.size() << ",\"tests\":[";
  for (size_t i = 0; i < results.size(); ++i) {
    if (i > 0) std::cout << ",";
    std::cout << "{\"id\":\"" << json_esc(results[i].id)
              << "\",\"area\":\"" << json_esc(results[i].area)
              << "\",\"passed\":" << (results[i].passed ? "true" : "false")
              << ",\"detail\":\"" << json_esc(results[i].detail) << "\"}";
  }
  std::cout << "]}\n";
  return (passed == static_cast<int>(results.size())) ? 0 : 1;
}

}  // namespace sira_engine

int main(int argc, char** argv) {
  using namespace sira_engine;
  bool self_test = false;
  bool conformance_suite = false;
  bool no_render = false;
  std::string url;
  std::string render_png;
  int width = 1200;
  int height = 820;

  for (int i = 1; i < argc; ++i) {
    std::string a = argv[i];
    if (a == "--self-test") self_test = true;
    else if (a == "--conformance-suite") conformance_suite = true;
    else if (a == "--no-render") no_render = true;
    else if (a == "--url" && i + 1 < argc) url = argv[++i];
    else if (a == "--render-png" && i + 1 < argc) render_png = argv[++i];
    else if (a == "--width" && i + 1 < argc) width = std::clamp(std::stoi(argv[++i]), 320, 2560);
    else if (a == "--height" && i + 1 < argc) height = std::clamp(std::stoi(argv[++i]), 240, 2000);
  }
  if (conformance_suite) return run_conformance_suite();
  if (!self_test && url.empty()) self_test = true;

  SiraNetClient net;
  SiraImageCache img_cache;
  std::string html;
  std::string effective_url = self_test ? "sira://self-test" : url;
  double fetch_ms = 0.0;
  long http_status = 200;

  if (self_test) {
    html = kSelfTestHtml;
  } else {
    auto resp = net.fetch(url, "GET", "", "", "", 12);
    fetch_ms = resp.elapsed_ms;
    http_status = resp.status_code;
    effective_url = resp.final_url;
    if (!resp.ok) {
      std::cout << "{\"ok\":false,\"engine\":\"SiraEngine\",\"version\":\"" << kSiraEngineVersion
                << "\",\"error\":\"" << json_esc(resp.error) << "\"}\n";
      return 1;
    }
    html = std::move(resp.body);
  }

  auto t_core0 = std::chrono::steady_clock::now();

  // 1. SiraDOM™ 2.0 HTML5 parse
  size_t dom_nodes = 0;
  auto t_dom0 = std::chrono::steady_clock::now();
  DomNodePtr root = parse_html_fragment(html, &dom_nodes);
  double dom_ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t_dom0).count();

  // 2. SiraAI-DOM™ 2.0 semantic extraction + ZeroTrack audit
  SemanticSummary sem;
  extract_semantics(root, effective_url, net.shield, sem);

  // 3. SiraStyle™ 2.0 CSS3 cascade (inline <style> + real external <link rel="stylesheet"> fetch!)
  auto t_css0 = std::chrono::steady_clock::now();
  std::vector<CssRule> rules;
  parse_stylesheet(sira_ua_stylesheet(), rules, width, false, true);
  std::string page_css;
  std::vector<std::string> ext_css_urls;
  collect_styles_and_links(root, effective_url, net.shield, page_css, ext_css_urls);
  int ext_stylesheets_loaded = 0;
  if (!self_test) {
    std::string ext_css;
    for (const auto& cu : ext_css_urls) {
      auto cr = net.fetch(cu, "GET", "", "", effective_url, 6, 1500000, true);
      if (cr.ok && !cr.body.empty()) {
        ext_css += cr.body + "\n";
        ext_stylesheets_loaded++;
      }
    }
    if (!ext_css.empty()) parse_stylesheet(ext_css, rules, width, false, false);
  }
  parse_stylesheet(page_css, rules, width, false, false);
  sem.stylesheet_rules = static_cast<int>(rules.size());
  double css_ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t_css0).count();

  // 4. SiraJS™ 2.0 Clean-Room ECMAScript execution
  auto t_js0 = std::chrono::steady_clock::now();
  SiraJsRuntime js;
  js.reset_for_page(root, effective_url, sem.title, &net);
  run_inline_scripts(root, js);
  double js_ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t_js0).count();
  std::string js_status_txt;
  if (auto jn = dom_get_element_by_id(root, "js-status")) js_status_txt = jn->text_content();

  double core_total_ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t_core0).count();

  // 5. SiraLayout™ 2.0 + SiraPaint™ 2.0 (when rendering PNG)
  double layout_ms = 0.0, paint_ms = 0.0;
  size_t layout_boxes = 0;
  if (!no_render && !render_png.empty()) {
    PangoMeasurer pango;
    LayoutContext lctx;
    lctx.rules = &rules;
    lctx.img_cache = &img_cache;
    lctx.net = &net;
    lctx.pango = &pango;
    lctx.base_url = effective_url;
    lctx.vp_w = width;
    lctx.vp_h = height;
    lctx.sync_images = !self_test;

    auto t_lay0 = std::chrono::steady_clock::now();
    LayoutBoxPtr lroot = layout_node(root, nullptr, 0, 0, width, "", lctx);
    layout_ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t_lay0).count();
    layout_boxes = lctx.box_count;

    auto t_p0 = std::chrono::steady_clock::now();
    cairo_surface_t* surf = cairo_image_surface_create(CAIRO_FORMAT_ARGB32, width, height);
    cairo_t* cr = cairo_create(surf);
    PaintOptions popt;
    popt.vp_w = width;
    popt.vp_h = height;
    popt.doc_h = lroot ? lroot->h : height;
    popt.scale = 1.0;
    popt.img_cache = &img_cache;
    paint_document(cr, lroot, lctx.fixed_overlays, popt);
    cairo_surface_write_to_png(surf, render_png.c_str());
    cairo_destroy(cr);
    cairo_surface_destroy(surf);
    paint_ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t_p0).count();
  }

  std::cout << "{"
            << "\"ok\":true,"
            << "\"engine\":\"SiraEngine\","
            << "\"version\":\"" << kSiraEngineVersion << "\","
            << "\"independentFromChromium\":true,"
            << "\"independentFromWebKit\":true,"
            << "\"independentFromGecko\":true,"
            << "\"capabilities\":[\"SiraNet2-TLS1.3-Cookies-Forms\",\"SiraDOM2-HTML5\",\"SiraStyle2-CSS3-ExternalCSS-Vars-Media\",\"SiraLayout2-Flexbox-Grid-Tables\",\"SiraJS2-CleanRoom-VM\",\"SiraImage2-PNG-JPEG-WebP-SVG\",\"SiraPaint2-Cairo-2x-HiDPI\"],"
            << "\"url\":\"" << json_esc(effective_url) << "\","
            << "\"httpStatus\":" << http_status << ","
            << "\"title\":\"" << json_esc(sem.title) << "\","
            << "\"domNodeCount\":" << dom_nodes << ","
            << "\"externalStylesheetsLoaded\":" << ext_stylesheets_loaded << ","
            << "\"cssRuleCount\":" << sem.stylesheet_rules << ","
            << "\"layoutBoxCount\":" << layout_boxes << ","
            << "\"blockedTrackerRefs\":" << sem.blocked_trackers << ","
            << "\"siraJsVerified\":\"" << json_esc(js_status_txt) << "\","
            << "\"headings\":[";
  for (size_t i = 0; i < sem.headings.size(); ++i) {
    if (i > 0) std::cout << ",";
    std::cout << "\"" << json_esc(sem.headings[i]) << "\"";
  }
  std::cout << "],\"links\":[";
  for (size_t i = 0; i < sem.links.size(); ++i) {
    if (i > 0) std::cout << ",";
    std::cout << "{\"text\":\"" << json_esc(sem.links[i].first) << "\",\"href\":\"" << json_esc(sem.links[i].second) << "\"}";
  }
  std::cout << "],\"readerExcerpt\":\"" << json_esc(sem.reader_text.substr(0, 1200)) << "\","
            << "\"timingsMs\":{"
            << "\"fetch\":" << fetch_ms << ","
            << "\"dom\":" << dom_ms << ","
            << "\"css\":" << css_ms << ","
            << "\"js\":" << js_ms << ","
            << "\"layout\":" << layout_ms << ","
            << "\"paint\":" << paint_ms << ","
            << "\"engineCoreTotal\":" << core_total_ms
            << "}}\n";
  return 0;
}
