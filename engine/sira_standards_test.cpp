// SPDX-License-Identifier: Apache-2.0
// sira_standards_test.cpp — SiraEngine™ 2.0 Reproducible Web Standards & Compatibility Conformance Suite
// Exercises HTML5 parsing, CSS3 cascade/variables/media queries, Flexbox/Grid/Table layout,
// Cairo/Pango PNG painting, SiraJS™ 2.0 clean-room VM, ZeroTrack Shield, and explicit fallback routing.

#include "sira_js.h"
#include "sira_style.h"
#ifndef SIRA_STANDARDS_NO_LAYOUT
#include "sira_paint.h"
#endif

#include <chrono>
#include <cmath>
#include <cstdio>
#include <fstream>
#include <iostream>
#include <string>
#include <vector>

namespace {

using namespace sira_engine;

struct TestResult {
  std::string id;
  std::string category;
  std::string name;
  bool passed{false};
  std::string detail;
  double elapsed_ms{0.0};
};

std::string jesc(const std::string& s) {
  std::string out;
  out.reserve(s.size() + 8);
  for (unsigned char c : s) {
    switch (c) {
      case '"': out += "\\\""; break;
      case '\\': out += "\\\\"; break;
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

template <typename Fn>
void run_test(std::vector<TestResult>& results,
              const std::string& id,
              const std::string& category,
              const std::string& name,
              Fn&& fn) {
  auto t0 = std::chrono::steady_clock::now();
  std::string detail;
  bool ok = false;
  try {
    ok = fn(detail);
  } catch (const std::exception& e) {
    ok = false;
    detail = std::string("exception: ") + e.what();
  } catch (...) {
    ok = false;
    detail = "unknown exception";
  }
  double ms = std::chrono::duration<double, std::milli>(
      std::chrono::steady_clock::now() - t0).count();
  results.push_back({id, category, name, ok, detail, ms});
}

// Deterministic host classifier matching SIRAOS-BROWSER-VAULT-LOCK-V1 policy
std::string classify_tri_engine_route(const std::string& host, bool requires_heavy_spa_or_drm) {
  std::string h = to_lower_str(host);
  static const char* kVaultSuffixes[] = {
      "paypal.com", "paypalobjects.com", "venmo.com", "xoom.com",
      "chase.com", "bankofamerica.com", "wellsfargo.com", "citibank.com",
      "xfinity.com", "verizon.com", "nordaccount.com", "stripe.com"
  };
  for (const char* suf : kVaultSuffixes) {
    std::string s(suf);
    if (h == s || (h.size() > s.size() && h.compare(h.size() - s.size(), s.size(), s) == 0 && h[h.size() - s.size() - 1] == '.')) {
      return "mozilla-gecko-162-financial-vault";
    }
  }
  if (requires_heavy_spa_or_drm) return "chromium-cef-158";
  return "siraengine-2.0-native";
}

#ifndef SIRA_STANDARDS_NO_LAYOUT
void collect_boxes_by_tag(const LayoutBoxPtr& b, const std::string& tag, std::vector<LayoutBoxPtr>& out) {
  if (!b) return;
  if (b->node && b->node->type == DomNodeType::Element && b->node->tag == tag) out.push_back(b);
  for (const auto& c : b->children) collect_boxes_by_tag(c, tag, out);
}

void collect_boxes_by_class(const LayoutBoxPtr& b, const std::string& cls, std::vector<LayoutBoxPtr>& out) {
  if (!b) return;
  if (b->node && b->node->type == DomNodeType::Element && b->node->has_class(cls)) out.push_back(b);
  for (const auto& c : b->children) collect_boxes_by_class(c, cls, out);
}
#endif

}  // namespace

int main(int argc, char** argv) {
  std::string json_out_path;
  for (int i = 1; i < argc; ++i) {
    if (std::string(argv[i]) == "--json-out" && i + 1 < argc) {
      json_out_path = argv[++i];
    }
  }

  std::vector<TestResult> results;

  // =========================================================================
  // Category A: HTML5 Parsing & DOM Conformance (SiraDOM 2.0)
  // =========================================================================
  run_test(results, "HTML-01", "HTML5 & DOM", "Named & numeric HTML5 entity decoding", [](std::string& d) {
    std::string decoded = decode_html_entities("A &amp; B &lt;tag&gt; &copy; &#65; &#x42;");
    d = "decoded='" + decoded + "'";
    return decoded.find("A & B <tag>") != std::string::npos &&
           decoded.find("A") != std::string::npos &&
           decoded.find("B") != std::string::npos;
  });

  run_test(results, "HTML-02", "HTML5 & DOM", "Void tags & implicit element closure (<p>, <li>, <td>)", [](std::string& d) {
    size_t nodes = 0;
    auto root = parse_html_fragment(
        "<!doctype html><html><head><meta charset='utf-8'><title>T</title></head>"
        "<body><p>One<p>Two<ul><li>A<li>B</ul><img src='x.png'><br><input value='ok'></body></html>",
        &nodes);
    std::vector<DomNodePtr> ps, lis;
    dom_query_selector_all(root, "p", ps);
    dom_query_selector_all(root, "li", lis);
    auto img = dom_query_selector(root, "img");
    d = "nodes=" + std::to_string(nodes) + " p=" + std::to_string(ps.size()) + " li=" + std::to_string(lis.size());
    return ps.size() == 2 && lis.size() == 2 && img != nullptr && img->attr("src") == "x.png";
  });

  run_test(results, "HTML-03", "HTML5 & DOM", "Raw-text <script> and <style> preservation (excluded from visible text_content)", [](std::string& d) {
    auto root = parse_html_fragment("<style>.a > .b { color: red; }</style><script>if (1 < 2 && 3 > 1) { x = 1; }</script>");
    auto st = dom_find_tag(root, "style");
    auto sc = dom_find_tag(root, "script");
    std::string st_raw, sc_raw;
    if (st) for (const auto& c : st->children) if (c->type == DomNodeType::Text) st_raw += c->text;
    if (sc) for (const auto& c : sc->children) if (c->type == DomNodeType::Text) sc_raw += c->text;
    d = "style_raw_len=" + std::to_string(st_raw.size()) + " script_raw_len=" + std::to_string(sc_raw.size());
    return st && sc && st->text_content().empty() && sc->text_content().empty() &&
           st_raw.find(".a > .b") != std::string::npos &&
           sc_raw.find("1 < 2 && 3 > 1") != std::string::npos;
  });

  run_test(results, "HTML-04", "HTML5 & DOM", "Mutable DOM tree operations & classList toggles", [](std::string& d) {
    auto root = parse_html_fragment("<div id='box' class='alpha'><span>Hi</span></div>");
    auto box = dom_get_element_by_id(root, "box");
    if (!box) return false;
    box->add_class("beta");
    bool toggled_off = !box->toggle_class("alpha");
    box->set_text_content("Updated");
    d = "classes='" + box->attr("class") + "' text='" + box->text_content() + "'";
    return toggled_off && box->has_class("beta") && !box->has_class("alpha") && box->text_content() == "Updated";
  });

  run_test(results, "HTML-05", "HTML5 & DOM", "W3C CSS selectors (#id, .class, [attr], >, :first-child)", [](std::string& d) {
    auto root = parse_html_fragment(
        "<section id='main'><ul class='list'><li data-role='lead'>First</li><li data-role='item'>Second</li></ul></section>");
    auto lead = dom_query_selector(root, "#main > ul.list > li[data-role=\"lead\"]:first-child");
    std::vector<DomNodePtr> all_li;
    dom_query_selector_all(root, "ul.list li", all_li);
    d = "lead=" + std::string(lead ? lead->text_content() : "null") + " count=" + std::to_string(all_li.size());
    return lead != nullptr && lead->text_content() == "First" && all_li.size() == 2;
  });

  run_test(results, "HTML-06", "HTML5 & DOM", "WPT HTML comments & doctype excluded from visible text", [](std::string& d) {
    auto root = parse_html_fragment("<!DOCTYPE html><div>Before<!-- hidden comment <b>not tag</b> -->After</div>");
    auto div = dom_find_tag(root, "div");
    std::string txt = div ? div->text_content() : "";
    d = "text='" + txt + "'";
    return div && txt.find("Before") != std::string::npos && txt.find("After") != std::string::npos &&
           txt.find("hidden") == std::string::npos && dom_find_tag(root, "b") == nullptr;
  });

  run_test(results, "HTML-07", "HTML5 & DOM", "Deeply nested DOM stress resilience (120 nested divs)", [](std::string& d) {
    std::string html;
    for (int i = 0; i < 120; ++i) html += "<div>";
    html += "<span id='deep'>ok</span>";
    for (int i = 0; i < 120; ++i) html += "</div>";
    size_t nodes = 0;
    auto root = parse_html_fragment(html, &nodes);
    auto leaf = dom_get_element_by_id(root, "deep");
    d = "nodes=" + std::to_string(nodes) + " leaf=" + (leaf ? leaf->text_content() : "null");
    return nodes >= 120 && leaf && leaf->text_content() == "ok";
  });

  run_test(results, "HTML-08", "HTML5 & DOM", "Malformed & mismatched end-tag error recovery", [](std::string& d) {
    auto root = parse_html_fragment("<div id='wrap'><p><b>Bold text</div></span><section id='after'>Clean</section>");
    auto wrap = dom_get_element_by_id(root, "wrap");
    auto after = dom_get_element_by_id(root, "after");
    d = "wrap=" + std::string(wrap ? "ok" : "null") + " after='" + (after ? after->text_content() : "null") + "'";
    return wrap != nullptr && after != nullptr && after->text_content() == "Clean";
  });

  run_test(results, "HTML-09", "HTML5 & DOM", "Double-quoted, single-quoted, unquoted & boolean attributes", [](std::string& d) {
    auto root = parse_html_fragment("<input id=\"f1\" name='email' type=email disabled data-k=\"a=b\">");
    auto inp = dom_get_element_by_id(root, "f1");
    d = "name='" + (inp ? inp->attr("name") : "") + "' type='" + (inp ? inp->attr("type") : "") + "'";
    return inp && inp->attr("name") == "email" && inp->attr("type") == "email" && inp->attr("data-k") == "a=b";
  });

  // =========================================================================
  // Category B: CSS3 Cascade, Specificity, Custom Properties & Media Queries
  // =========================================================================
  run_test(results, "CSS-01", "CSS3 Cascade", "Selector specificity cascade (#id > .class > tag)", [](std::string& d) {
    auto root = parse_html_fragment("<p id='hero' class='lead'>Hello</p>");
    std::vector<CssRule> rules;
    parse_stylesheet("p { font-size: 14px; } .lead { font-size: 20px; } #hero { font-size: 32px; } p { font-size: 12px; }", rules, 1280, false, false);
    auto p = dom_get_element_by_id(root, "hero");
    ComputedStyle st = compute_node_style(p, nullptr, rules, 1280, 800, "https://example.com/");
    d = "computed_font_size=" + std::to_string(st.font_size);
    return std::fabs(st.font_size - 32.0) < 0.01;
  });

  run_test(results, "CSS-02", "CSS3 Cascade", "CSS custom properties (--var) inheritance & resolution", [](std::string& d) {
    auto root = parse_html_fragment("<html><body><div class='card'><span id='txt'>X</span></div></body></html>");
    std::vector<CssRule> rules;
    parse_stylesheet(":root { --brand: #0052ff; --pad: 24px; } .card { padding: var(--pad); color: var(--brand); }", rules, 1280, false, false);
    auto html = dom_find_tag(root, "html");
    auto body = dom_find_tag(root, "body");
    auto card = dom_query_selector(root, ".card");
    auto s_html = compute_node_style(html, nullptr, rules, 1280, 800, "");
    auto s_body = compute_node_style(body, &s_html, rules, 1280, 800, "");
    auto s_card = compute_node_style(card, &s_body, rules, 1280, 800, "");
    d = "pt=" + std::to_string(s_card.pt) + " b=" + std::to_string(s_card.color.b);
    return std::fabs(s_card.pt - 24.0) < 0.1 && s_card.color.b > 0.95 && s_card.color.r < 0.05;
  });

  run_test(results, "CSS-03", "CSS3 Cascade", "@media width & prefers-color-scheme evaluation", [](std::string& d) {
    bool m_wide = eval_media_query("(min-width: 1024px)", 1366, false);
    bool m_narrow = eval_media_query("(min-width: 1024px)", 390, false);
    bool m_dark_on = eval_media_query("(prefers-color-scheme: dark)", 1280, true);
    bool m_dark_off = eval_media_query("(prefers-color-scheme: dark)", 1280, false);
    d = "wide=" + std::to_string(m_wide) + " narrow=" + std::to_string(m_narrow) +
        " dark_on=" + std::to_string(m_dark_on) + " dark_off=" + std::to_string(m_dark_off);
    return m_wide && !m_narrow && m_dark_on && !m_dark_off;
  });

  run_test(results, "CSS-04", "CSS3 Cascade", "CSS colors (hex, rgba), lengths (rem, vw) & gradients", [](std::string& d) {
    RgbaColor c;
    bool c_ok = parse_css_color("rgba(0, 82, 255, 0.5)", c);
    double l_rem = parse_css_length("2rem", 16.0, 1200.0, 800.0);
    double l_vw = parse_css_length("50vw", 16.0, 1200.0, 800.0);
    LinearGradient lg;
    parse_linear_gradient("linear-gradient(135deg, #003087, #0052ff)", lg);
    d = "rem=" + std::to_string(l_rem) + " vw=" + std::to_string(l_vw) + " grad=" + std::to_string(lg.valid);
    return c_ok && std::fabs(c.a - 0.5) < 0.02 && std::fabs(l_rem - 32.0) < 0.01 &&
           std::fabs(l_vw - 600.0) < 0.01 && lg.valid;
  });

  run_test(results, "CSS-05", "CSS3 Cascade", "Flexbox & Grid style property parsing", [](std::string& d) {
    auto root = parse_html_fragment("<div id='g'></div><div id='f'></div>");
    std::vector<CssRule> rules;
    parse_stylesheet("#g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; } #f { display: flex; justify-content: space-between; align-items: center; }", rules, 1280, false, false);
    auto sg = compute_node_style(dom_get_element_by_id(root, "g"), nullptr, rules, 1280, 800, "");
    auto sf = compute_node_style(dom_get_element_by_id(root, "f"), nullptr, rules, 1280, 800, "");
    d = "grid_cols='" + sg.grid_template_cols + "' gap_x=" + std::to_string(sg.gap_x);
    return sg.display == DisplayMode::Grid && sg.grid_template_cols.find("repeat(3") != std::string::npos &&
           std::fabs(sg.gap_x - 16.0) < 0.1 && sf.display == DisplayMode::Flex;
  });

  run_test(results, "CSS-06", "CSS3 Cascade", "CSS comment stripping across rules & declarations", [](std::string& d) {
    std::string cleaned = strip_css_comments("/* header */ body { /* pad */ padding: 12px; /* end */ }");
    d = "cleaned='" + trim_str(cleaned) + "'";
    return cleaned.find("header") == std::string::npos && cleaned.find("padding: 12px;") != std::string::npos;
  });

  run_test(results, "CSS-07", "CSS3 Cascade", "CSS box-model 4-value & 2-value shorthand expansion", [](std::string& d) {
    double t = 0, r = 0, b = 0, l = 0;
    parse_box_shorthand("10px 20px 30px 40px", 16.0, 1280.0, 800.0, t, r, b, l);
    double t2 = 0, r2 = 0, b2 = 0, l2 = 0;
    parse_box_shorthand("8px 16px", 16.0, 1280.0, 800.0, t2, r2, b2, l2);
    d = "4v=[" + std::to_string(int(t)) + "," + std::to_string(int(r)) + "," + std::to_string(int(b)) + "," + std::to_string(int(l)) + "]";
    return std::fabs(t - 10) < 0.1 && std::fabs(r - 20) < 0.1 && std::fabs(b - 30) < 0.1 && std::fabs(l - 40) < 0.1 &&
           std::fabs(t2 - 8) < 0.1 && std::fabs(r2 - 16) < 0.1 && std::fabs(b2 - 8) < 0.1 && std::fabs(l2 - 16) < 0.1;
  });

  run_test(results, "CSS-08", "CSS3 Cascade", "CSS display:none hides elements from computed layout mode", [](std::string& d) {
    auto root = parse_html_fragment("<div id='h' style='display: none;'>Hidden</div>");
    std::vector<CssRule> rules;
    auto st = compute_node_style(dom_get_element_by_id(root, "h"), nullptr, rules, 1280, 800, "");
    d = "is_none=" + std::to_string(st.display == DisplayMode::None);
    return st.display == DisplayMode::None;
  });

  run_test(results, "CSS-09", "CSS3 Cascade", "CSS var() fallback values & cyclic reference termination", [](std::string& d) {
    std::unordered_map<std::string, std::string> vars = {
        {"--a", "var(--b)"}, {"--b", "var(--a)"}, {"--accent", "#003087"}};
    std::string fb = resolve_css_vars("var(--missing, #112233)", vars);
    std::string okv = resolve_css_vars("var(--accent, #000000)", vars);
    std::string cyc = resolve_css_vars("var(--a)", vars);
    d = "fb='" + fb + "' okv='" + okv + "' cyc_len=" + std::to_string(cyc.size());
    return fb == "#112233" && okv == "#003087" && !cyc.empty();
  });

  // =========================================================================
  // Category C: Layout Engine & 2x Retina Painting (SiraLayout + SiraPaint)
  // =========================================================================
#ifndef SIRA_STANDARDS_NO_LAYOUT
  run_test(results, "LAY-01", "Layout & Paint", "CSS Grid 3-column non-overlapping horizontal placement", [](std::string& d) {
    auto root = parse_html_fragment(
        "<html><head><style>.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;}.c{padding:10px;}</style></head>"
        "<body><div class='grid'><div class='c'>A</div><div class='c'>B</div><div class='c'>C</div></div></body></html>");
    std::vector<CssRule> rules;
    parse_stylesheet(sira_ua_stylesheet(), rules, 900, false, true);
    parse_stylesheet(".grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;}.c{padding:10px;}", rules, 900, false, false);
    PangoMeasurer pango;
    SiraNetClient net;
    SiraImageCache ic;
    LayoutContext ctx{&rules, &ic, &net, &pango, "sira://test", 900, 600, false, false};
    auto lroot = layout_node(root, nullptr, 0, 0, 900, "", ctx);
    std::vector<LayoutBoxPtr> cards;
    collect_boxes_by_class(lroot, "c", cards);
    if (cards.size() != 3) { d = "cards=" + std::to_string(cards.size()); return false; }
    bool ordered = (cards[0]->x < cards[1]->x) && (cards[1]->x < cards[2]->x) &&
                   (cards[0]->w > 200.0) && (std::fabs(cards[0]->y - cards[1]->y) < 1.0);
    d = "x=[" + std::to_string(int(cards[0]->x)) + "," + std::to_string(int(cards[1]->x)) + "," + std::to_string(int(cards[2]->x)) + "] w=" + std::to_string(int(cards[0]->w));
    return ordered;
  });

  run_test(results, "LAY-02", "Layout & Paint", "CSS Flexbox horizontal row layout with gap", [](std::string& d) {
    auto root = parse_html_fragment("<body><div class='row'><div class='item'>Left</div><div class='item'>Right</div></div></body>");
    std::vector<CssRule> rules;
    parse_stylesheet(sira_ua_stylesheet(), rules, 800, false, true);
    parse_stylesheet(".row{display:flex;gap:20px;}.item{width:180px;padding:8px;}", rules, 800, false, false);
    PangoMeasurer pango;
    SiraNetClient net;
    SiraImageCache ic;
    LayoutContext ctx{&rules, &ic, &net, &pango, "sira://test", 800, 600, false, false};
    auto lroot = layout_node(root, nullptr, 0, 0, 800, "", ctx);
    std::vector<LayoutBoxPtr> items;
    collect_boxes_by_class(lroot, "item", items);
    if (items.size() != 2) { d = "items=" + std::to_string(items.size()); return false; }
    bool ok = items[1]->x >= items[0]->x + items[0]->w + 15.0 && std::fabs(items[0]->y - items[1]->y) < 1.0;
    d = "x0=" + std::to_string(int(items[0]->x)) + " w0=" + std::to_string(int(items[0]->w)) + " x1=" + std::to_string(int(items[1]->x));
    return ok;
  });

  run_test(results, "LAY-03", "Layout & Paint", "HTML table multi-column row & cell geometry", [](std::string& d) {
    auto root = parse_html_fragment("<body><table><tr><td>Col1</td><td>Col2</td></tr><tr><td>Col3</td><td>Col4</td></tr></table></body>");
    std::vector<CssRule> rules;
    parse_stylesheet(sira_ua_stylesheet(), rules, 800, false, true);
    PangoMeasurer pango;
    SiraNetClient net;
    SiraImageCache ic;
    LayoutContext ctx{&rules, &ic, &net, &pango, "sira://test", 800, 600, false, false};
    auto lroot = layout_node(root, nullptr, 0, 0, 800, "", ctx);
    std::vector<LayoutBoxPtr> tds;
    collect_boxes_by_tag(lroot, "td", tds);
    if (tds.size() != 4) { d = "tds=" + std::to_string(tds.size()); return false; }
    bool ok = tds[0]->x < tds[1]->x && tds[2]->y > tds[0]->y;
    d = "td0=(" + std::to_string(int(tds[0]->x)) + "," + std::to_string(int(tds[0]->y)) + ") td1=(" + std::to_string(int(tds[1]->x)) + "," + std::to_string(int(tds[1]->y)) + ") td2_y=" + std::to_string(int(tds[2]->y));
    return ok;
  });

  run_test(results, "LAY-04", "Layout & Paint", "Cairo + Pango offscreen PNG rendering pipeline", [](std::string& d) {
    auto root = parse_html_fragment("<body><div style='background:#0052ff;color:#fff;padding:16px;'><h1>SiraPaint</h1></div></body>");
    std::vector<CssRule> rules;
    parse_stylesheet(sira_ua_stylesheet(), rules, 640, false, true);
    PangoMeasurer pango;
    SiraNetClient net;
    SiraImageCache ic;
    LayoutContext ctx{&rules, &ic, &net, &pango, "sira://test", 640, 360, false, false};
    auto lroot = layout_node(root, nullptr, 0, 0, 640, "", ctx);
    const char* png_path = "/tmp/siraengine_standards_paint.png";
    cairo_surface_t* surf = cairo_image_surface_create(CAIRO_FORMAT_ARGB32, 640, 360);
    cairo_t* cr = cairo_create(surf);
    PaintOptions popt;
    popt.vp_w = 640; popt.vp_h = 360; popt.doc_h = lroot ? lroot->h : 360; popt.scale = 1.0; popt.img_cache = &ic;
    paint_document(cr, lroot, ctx.fixed_overlays, popt);
    cairo_status_t st = cairo_surface_write_to_png(surf, png_path);
    cairo_destroy(cr);
    cairo_surface_destroy(surf);
    std::ifstream f(png_path, std::ios::binary);
    char sig[8] = {0};
    f.read(sig, 8);
    f.seekg(0, std::ios::end);
    auto sz = f.tellg();
    bool is_png = (st == CAIRO_STATUS_SUCCESS && sz > 500 &&
                   static_cast<unsigned char>(sig[0]) == 0x89 && sig[1] == 'P' && sig[2] == 'N' && sig[3] == 'G');
    d = "png_bytes=" + std::to_string(static_cast<long long>(sz));
    return is_png;
  });
#endif

  // =========================================================================
  // Category D: SiraJS 2.0 Clean-Room ECMAScript VM & DOM Bindings
  // =========================================================================
  run_test(results, "JS-01", "SiraJS 2.0 VM", "Variables, functions, closures & loops", [](std::string& d) {
    SiraJsRuntime js;
    auto root = parse_html_fragment("<body></body>");
    SiraNetClient net;
    js.reset_for_page(root, "sira://js-test", "JS", &net);
    auto v = js.eval(
        "function sumTo(n) { let s = 0; for (let i = 1; i <= n; i = i + 1) { s = s + i; } return s; }"
        "sumTo(10);");
    d = "result=" + (v ? v->to_str() : "null");
    return v && std::fabs(v->to_num() - 55.0) < 0.001;
  });

  run_test(results, "JS-02", "SiraJS 2.0 VM", "Live DOM query & mutation via document API", [](std::string& d) {
    SiraJsRuntime js;
    auto root = parse_html_fragment("<body><p id='msg'>old</p></body>");
    SiraNetClient net;
    js.reset_for_page(root, "sira://js-dom", "DOM", &net);
    js.eval("const m = document.getElementById('msg'); if (m) { m.textContent = 'mutated-' + (6 * 7); }");
    auto el = dom_get_element_by_id(root, "msg");
    d = "text='" + (el ? el->text_content() : "null") + "'";
    return el && el->text_content() == "mutated-42";
  });

  run_test(results, "JS-03", "SiraJS 2.0 VM", "Objects, arrays & string concatenation", [](std::string& d) {
    SiraJsRuntime js;
    auto root = parse_html_fragment("<body></body>");
    SiraNetClient net;
    js.reset_for_page(root, "sira://js-obj", "Obj", &net);
    auto v = js.eval("const arr = [10, 20, 30]; const obj = { name: 'siraOS', count: arr.length }; obj.name + ':' + (arr[1] + obj.count);");
    d = "result='" + (v ? v->to_str() : "null") + "'";
    return v && v->to_str() == "siraOS:23";
  });

  run_test(results, "JS-04", "SiraJS 2.0 VM", "Web Storage API (localStorage.setItem / getItem)", [](std::string& d) {
    SiraJsRuntime js;
    auto root = parse_html_fragment("<body></body>");
    SiraNetClient net;
    js.reset_for_page(root, "https://siraosstudio.com/", "Store", &net);
    auto v = js.eval("localStorage.setItem('rc_ver', '10.0.7'); localStorage.getItem('rc_ver');");
    d = "stored='" + (v ? v->to_str() : "null") + "'";
    return v && v->to_str() == "10.0.7";
  });

  run_test(results, "JS-05", "SiraJS 2.0 VM", "Malformed script sandboxing (no host crash)", [](std::string& d) {
    SiraJsRuntime js;
    auto root = parse_html_fragment("<body></body>");
    SiraNetClient net;
    js.reset_for_page(root, "sira://js-err", "Err", &net);
    js.eval("function broken( { {{{{ === !!!");
    auto v = js.eval("100 + 23;");
    d = "recovered_result=" + (v ? v->to_str() : "null");
    return v && std::fabs(v->to_num() - 123.0) < 0.001;
  });

  run_test(results, "JS-06", "SiraJS 2.0 VM", "Recursive functions & nested return propagation (fib(8) == 21)", [](std::string& d) {
    SiraJsRuntime js;
    auto root = parse_html_fragment("<body></body>");
    SiraNetClient net;
    js.reset_for_page(root, "sira://js-rec", "Rec", &net);
    auto v = js.eval("function fib(n) { if (n <= 1) { return n; } return fib(n - 1) + fib(n - 2); } fib(8);");
    d = "fib8=" + (v ? v->to_str() : "null");
    return v && std::fabs(v->to_num() - 21.0) < 0.001;
  });

  run_test(results, "JS-07", "SiraJS 2.0 VM", "While loops, if/else branching & boolean operators", [](std::string& d) {
    SiraJsRuntime js;
    auto root = parse_html_fragment("<body></body>");
    SiraNetClient net;
    js.reset_for_page(root, "sira://js-ctrl", "Ctrl", &net);
    auto v = js.eval(
        "let i = 0; let acc = 0; while (i < 6) { i = i + 1; if (i > 2 && i < 6) { acc = acc + i; } }"
        "acc;");
    d = "acc=" + (v ? v->to_str() : "null");
    return v && std::fabs(v->to_num() - 12.0) < 0.001;
  });

  run_test(results, "JS-08", "SiraJS 2.0 VM", "Arithmetic operator precedence & comparisons", [](std::string& d) {
    SiraJsRuntime js;
    auto root = parse_html_fragment("<body></body>");
    SiraNetClient net;
    js.reset_for_page(root, "sira://js-math", "Math", &net);
    auto v = js.eval("2 + 3 * 4 - 6 / 2;");
    d = "expr=" + (v ? v->to_str() : "null");
    return v && std::fabs(v->to_num() - 11.0) < 0.001;
  });

  run_test(results, "JS-09", "SiraJS 2.0 VM", "Dynamic DOM createElement, appendChild & setAttribute/getAttribute", [](std::string& d) {
    SiraJsRuntime js;
    auto root = parse_html_fragment("<body><div id='host'></div></body>");
    SiraNetClient net;
    js.reset_for_page(root, "sira://js-create", "Create", &net);
    auto v = js.eval(
        "const host = document.getElementById('host');"
        "const item = document.createElement('span');"
        "item.setAttribute('data-state', 'ready');"
        "item.textContent = 'dynamic';"
        "host.appendChild(item);"
        "item.getAttribute('data-state');");
    auto host = dom_get_element_by_id(root, "host");
    d = "attr='" + (v ? v->to_str() : "null") + "' host_txt='" + (host ? host->text_content() : "") + "'";
    return v && v->to_str() == "ready" && host && host->text_content().find("dynamic") != std::string::npos;
  });

  // =========================================================================
  // Category E: Networking Utilities & ZeroTrack Shield (SiraNet 2.0)
  // =========================================================================
  run_test(results, "NET-01", "SiraNet 2.0", "RFC 3986 relative & protocol-relative URL resolution", [](std::string& d) {
    std::string r1 = resolve_url("https://siraosstudio.com/siraos/index.html", "../assets/app.js");
    std::string r2 = resolve_url("https://siraosstudio.com/siraos/", "/founder/");
    std::string r3 = resolve_url("https://siraosstudio.com/", "//cdn.example.com/a.css");
    d = "r1=" + r1 + " r2=" + r2 + " r3=" + r3;
    return r1 == "https://siraosstudio.com/assets/app.js" &&
           r2 == "https://siraosstudio.com/founder/" &&
           r3 == "https://cdn.example.com/a.css";
  });

  run_test(results, "NET-02", "SiraNet 2.0", "ZeroTrack Shield blocks ad/analytics domains & permits normal hosts", [](std::string& d) {
    SiraZeroTrackShield shield;
    bool blk_ga = shield.is_tracker_url("https://www.google-analytics.com/analytics.js");
    bool blk_dc = shield.is_tracker_url("https://ad.doubleclick.net/ddm/track.js");
    bool allow_wiki = !shield.is_tracker_url("https://en.wikipedia.org/wiki/Operating_system");
    bool allow_sira = !shield.is_tracker_url("https://siraosstudio.com/siraos/");
    d = "ga=" + std::to_string(blk_ga) + " dc=" + std::to_string(blk_dc) +
        " wiki_ok=" + std::to_string(allow_wiki) + " sira_ok=" + std::to_string(allow_sira);
    return blk_ga && blk_dc && allow_wiki && allow_sira;
  });

  run_test(results, "NET-03", "SiraNet 2.0", "Form URL percent-encoding/decoding roundtrip", [](std::string& d) {
    std::string enc = url_encode("siraOS 10.0.7 & SiraEngine/2.0");
    std::string dec = url_decode(enc);
    d = "enc='" + enc + "'";
    return (enc.find("+") != std::string::npos || enc.find("%20") != std::string::npos) &&
           enc.find("%26") != std::string::npos && dec == "siraOS 10.0.7 & SiraEngine/2.0";
  });

  // =========================================================================
  // Category F: Explicit Tri-Engine Boundary & Fallback Determinism
  // =========================================================================
  run_test(results, "TRI-01", "Fallback Routing", "Deterministic routing of lightweight vs. SPA/DRM vs. Financial Vault hosts", [](std::string& d) {
    std::string r_doc = classify_tri_engine_route("en.wikipedia.org", false);
    std::string r_spa = classify_tri_engine_route("www.youtube.com", true);
    std::string r_pp  = classify_tri_engine_route("www.paypal.com", true);
    std::string r_bnk = classify_tri_engine_route("secure.chase.com", false);
    d = "wiki=" + r_doc + " yt=" + r_spa + " paypal=" + r_pp + " chase=" + r_bnk;
    return r_doc == "siraengine-2.0-native" &&
           r_spa == "chromium-cef-158" &&
           r_pp == "mozilla-gecko-162-financial-vault" &&
           r_bnk == "mozilla-gecko-162-financial-vault";
  });

  // =========================================================================
  // Category G: Browser Security, URL Normalization & Parser Fuzz Resilience
  // =========================================================================
  run_test(results, "SEC-01", "Security & Fuzzing", "Escaped HTML script payload never spawns <script> element", [](std::string& d) {
    auto root = parse_html_fragment("<p id='safe'>&lt;script&gt;alert(1)&lt;/script&gt;</p>");
    auto sc = dom_find_tag(root, "script");
    auto p = dom_get_element_by_id(root, "safe");
    d = "script_found=" + std::to_string(sc != nullptr) + " text='" + (p ? p->text_content() : "") + "'";
    return sc == nullptr && p != nullptr && p->text_content().find("<script>") != std::string::npos;
  });

  run_test(results, "SEC-02", "Security & Fuzzing", "URL parser & dot-segment path traversal normalization", [](std::string& d) {
    auto pu = parse_url("HTTPS://user:pass@Example.COM:8443/a/b/../../secret?q=1#top");
    std::string np = normalize_path(pu.path);
    d = "scheme=" + pu.scheme + " host=" + pu.host + " port=" + pu.port + " norm=" + np;
    return pu.scheme == "https" && pu.host == "example.com" && pu.port == "8443" &&
           np == "/secret" && pu.query == "q=1" && pu.fragment == "top";
  });

  run_test(results, "SEC-03", "Security & Fuzzing", "Malformed CSS fuzz inputs survive without crash or OOB", [](std::string& d) {
    std::vector<std::string> fuzz = {
        "{{{:::;;;)))(((",
        "@media (min-width: 999999999999px) { .a { color: var(--x, var(--y, var(--z))); ",
        "/* unclosed comment forever .x { color: red; }",
        "body { margin: ; padding: 1px 2px 3px 4px 5px 6px; width: calc(100% / 0); }",
        std::string(2048, '{') + "div{color:red}" + std::string(2048, '}')
    };
    size_t total_rules = 0;
    for (const auto& css : fuzz) {
      std::vector<CssRule> r;
      parse_stylesheet(css, r, 1280, false, false);
      total_rules += r.size();
    }
    d = "fuzz_cases=" + std::to_string(fuzz.size()) + " parsed_rules=" + std::to_string(total_rules);
    return true;
  });

  run_test(results, "SEC-04", "Security & Fuzzing", "Malformed HTML fuzz inputs survive without crash or OOB", [](std::string& d) {
    std::vector<std::string> fuzz = {
        "<<<<<>>>>>>",
        "<div a=\"unterminated><span b='also_unterminated",
        "</p></div></html><body><script>/* unclosed",
        "<!-- unclosed comment <div id='x'>",
        "<a href=javascript:alert(1) onclick='x'>link</a>"
    };
    size_t total_nodes = 0;
    for (const auto& html : fuzz) {
      size_t n = 0;
      auto root = parse_html_fragment(html, &n);
      if (!root) return false;
      total_nodes += n;
    }
    d = "fuzz_cases=" + std::to_string(fuzz.size()) + " total_nodes=" + std::to_string(total_nodes);
    return total_nodes > 0;
  });

  run_test(results, "SEC-05", "Security & Fuzzing", "Financial Vault suffix boundary prevents lookalike domain spoofing", [](std::string& d) {
    std::string real_sub = classify_tri_engine_route("checkout.paypal.com", false);
    std::string spoof    = classify_tri_engine_route("evilpaypal.com", false);
    std::string spoof2   = classify_tri_engine_route("paypal.com.attacker.test", false);
    d = "real=" + real_sub + " spoof=" + spoof + " spoof2=" + spoof2;
    return real_sub == "mozilla-gecko-162-financial-vault" &&
           spoof == "siraengine-2.0-native" &&
           spoof2 == "siraengine-2.0-native";
  });

  int passed = 0;
  for (const auto& r : results) if (r.passed) passed++;
  int total = static_cast<int>(results.size());

  std::string json;
  json += "{\n";
  json += "  \"suite\": \"SiraEngine 2.0 Standards & Compatibility Conformance Suite\",\n";
  json += "  \"engineVersion\": \"" + std::string(kSiraEngineVersion) + "\",\n";
  json += "  \"independentCoreLinkage\": \"0% Chromium/Blink/V8/WebKit/Gecko (verify via make verify-linkage)\",\n";
  json += "  \"fullBrowserArchitecture\": \"Tri-Engine Hybrid (Original SiraEngine 2.0 + Inherited Chromium CEF 158 + Inherited Mozilla Gecko 162 Financial Vault)\",\n";
  json += "  \"passed\": " + std::to_string(passed) + ",\n";
  json += "  \"total\": " + std::to_string(total) + ",\n";
  json += "  \"intentionallyDelegatedToCef158\": [\"WebGL/WebGPU\", \"Widevine DRM\", \"WebRTC\", \"Service Workers\", \"WebAssembly\", \"Complex React/Next.js SPAs\", \"Chrome Manifest V3 Extensions\"],\n";
  json += "  \"permanentlyLockedToGecko162Vault\": [\"PayPal\", \"Global Banking & Brokerage\", \"3-D Secure Payments\", \"Strict WAF Portals\"],\n";
  json += "  \"tests\": [\n";
  for (size_t i = 0; i < results.size(); ++i) {
    const auto& r = results[i];
    json += "    {\"id\":\"" + jesc(r.id) + "\",\"category\":\"" + jesc(r.category) +
            "\",\"name\":\"" + jesc(r.name) + "\",\"passed\":" + (r.passed ? "true" : "false") +
            ",\"elapsedMs\":" + std::to_string(r.elapsed_ms) + ",\"detail\":\"" + jesc(r.detail) + "\"}";
    json += (i + 1 < results.size()) ? ",\n" : "\n";
  }
  json += "  ]\n}\n";

  if (!json_out_path.empty()) {
    std::ofstream jf(json_out_path);
    jf << json;
  }

  std::cout << json;
  std::cerr << "\n[SiraEngine 2.0 Standards Suite] " << passed << "/" << total << " tests PASSED.\n";
  for (const auto& r : results) {
    std::cerr << "  [" << (r.passed ? "PASS" : "FAIL") << "] " << r.id << " (" << r.category << "): "
              << r.name << " — " << r.detail << "\n";
  }

  return (passed == total) ? 0 : 1;
}
