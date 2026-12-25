// SPDX-License-Identifier: Apache-2.0
// sira_style.h — SiraStyle™ 2.0 CSS3 Parser, Custom Properties (--var), @media Queries & Computed Style Cascade
// 100% Clean-Room Native C++20 · ZERO Chromium/Blink/WebKit/Gecko
#pragma once

#include "sira_dom.h"

#include <algorithm>
#include <cmath>
#include <sstream>
#include <string>
#include <unordered_map>
#include <vector>

namespace sira_engine {

struct RgbaColor {
  double r{0.0}, g{0.0}, b{0.0}, a{0.0};  // 0..1
  bool set{false};
};

struct LinearGradient {
  bool valid{false};
  double angle_deg{180.0};
  std::vector<RgbaColor> stops;
};

struct CssRule {
  ComplexSelector selector;
  std::vector<std::pair<std::string, std::string>> decls;
  bool is_ua{false};
  size_t order{0};
};

enum class DisplayMode {
  None, Block, Inline, InlineBlock, Flex, Grid, Table, TableRow, TableCell, ListItem
};

enum class PositionMode { Static, Relative, Absolute, Fixed, Sticky };
enum class FlexDir { Row, Column, RowReverse, ColumnReverse };
enum class AlignMode { Start, Center, End, SpaceBetween, SpaceAround, Stretch };
enum class TextAlign { Left, Center, Right };

struct ComputedStyle {
  DisplayMode display{DisplayMode::Block};
  PositionMode position{PositionMode::Static};
  int z_index{0};
  double top{0}, left{0}, right{0}, bottom{0};
  bool has_top{false}, has_left{false}, has_right{false}, has_bottom{false};

  RgbaColor color{0.08, 0.11, 0.17, 1.0, true};
  RgbaColor bg_color{0, 0, 0, 0, false};
  LinearGradient bg_gradient;
  std::string bg_image_url;
  double opacity{1.0};

  // Typography
  std::string font_family{"Inter, Sans"};
  double font_size{16.0};
  int font_weight{400};
  bool italic{false};
  bool underline{false};
  bool line_through{false};
  bool uppercase{false};
  bool preformatted{false};
  double line_height{1.5};
  TextAlign text_align{TextAlign::Left};

  // Box model
  double width{-1}, height{-1};      // < 0 = auto
  double width_pct{-1};              // 0..100 if percentage
  double min_width{0}, max_width{1e9};
  double min_height{0}, max_height{1e9};
  double mt{0}, mr{0}, mb{0}, ml{0};
  bool ml_auto{false}, mr_auto{false};
  double pt{0}, pr{0}, pb{0}, pl{0};
  double border_w{0};
  double border_t{0}, border_b{0}, border_l{0}, border_r{0};
  RgbaColor border_color{0.82, 0.86, 0.92, 1.0, false};
  double border_radius{0};
  bool has_shadow{false};
  bool overflow_hidden{false};
  bool cursor_pointer{false};
  bool object_cover{true};

  // Flexbox & Grid
  FlexDir flex_dir{FlexDir::Row};
  bool flex_wrap{false};
  AlignMode justify_content{AlignMode::Start};
  AlignMode align_items{AlignMode::Stretch};
  double flex_grow{0.0};
  double gap_x{0.0}, gap_y{0.0};
  std::string grid_template_cols;

  // Inherited CSS custom properties
  std::unordered_map<std::string, std::string> custom_vars;
};

inline bool parse_css_color(const std::string& raw, RgbaColor& out) {
  std::string s = to_lower_str(trim_str(raw));
  if (s.empty() || s == "none" || s == "initial" || s == "inherit") return false;
  if (s == "transparent") { out = {0, 0, 0, 0, true}; return true; }

  static const std::unordered_map<std::string, RgbaColor> kNamed = {
      {"white", {1, 1, 1, 1, true}}, {"black", {0, 0, 0, 1, true}},
      {"red", {0.93, 0.27, 0.27, 1, true}}, {"green", {0.06, 0.72, 0.51, 1, true}},
      {"blue", {0.0, 0.32, 1.0, 1, true}}, {"navy", {0.0, 0.08, 0.21, 1, true}},
      {"gray", {0.42, 0.45, 0.50, 1, true}}, {"grey", {0.42, 0.45, 0.50, 1, true}},
      {"silver", {0.75, 0.75, 0.75, 1, true}}, {"lightgray", {0.83, 0.83, 0.83, 1, true}},
      {"darkgray", {0.33, 0.33, 0.33, 1, true}}, {"orange", {0.98, 0.45, 0.09, 1, true}},
      {"yellow", {0.98, 0.80, 0.08, 1, true}}, {"purple", {0.58, 0.20, 0.92, 1, true}},
      {"cyan", {0.02, 0.71, 0.83, 1, true}}, {"teal", {0.05, 0.58, 0.53, 1, true}},
      {"gold", {0.96, 0.75, 0.12, 1, true}}, {"crimson", {0.86, 0.08, 0.24, 1, true}},
      {"whitesmoke", {0.96, 0.96, 0.96, 1, true}}, {"aliceblue", {0.94, 0.97, 1.0, 1, true}},
      {"steelblue", {0.27, 0.51, 0.71, 1, true}}, {"dodgerblue", {0.12, 0.56, 1.0, 1, true}},
  };
  auto it = kNamed.find(s);
  if (it != kNamed.end()) { out = it->second; return true; }

  if (s[0] == '#') {
    std::string hx = s.substr(1);
    auto h2 = [](const std::string& p) { return std::stoi(p, nullptr, 16) / 255.0; };
    try {
      if (hx.size() == 3) {
        out = {h2(std::string(2, hx[0])), h2(std::string(2, hx[1])), h2(std::string(2, hx[2])), 1.0, true};
        return true;
      }
      if (hx.size() == 6) {
        out = {h2(hx.substr(0, 2)), h2(hx.substr(2, 2)), h2(hx.substr(4, 2)), 1.0, true};
        return true;
      }
      if (hx.size() == 8) {
        out = {h2(hx.substr(0, 2)), h2(hx.substr(2, 2)), h2(hx.substr(4, 2)), h2(hx.substr(6, 2)), true};
        return true;
      }
    } catch (...) { return false; }
  }

  if (s.rfind("rgb(", 0) == 0 || s.rfind("rgba(", 0) == 0) {
    size_t lp = s.find('('), rp = s.rfind(')');
    if (lp != std::string::npos && rp != std::string::npos && rp > lp) {
      std::string inner = s.substr(lp + 1, rp - lp - 1);
      for (char& ch : inner) if (ch == ',' || ch == '/') ch = ' ';
      std::stringstream ss(inner);
      double r = 0, g = 0, b = 0, a = 1.0;
      if (ss >> r >> g >> b) {
        if (!(ss >> a)) a = 1.0;
        out = {std::clamp(r / 255.0, 0.0, 1.0), std::clamp(g / 255.0, 0.0, 1.0),
               std::clamp(b / 255.0, 0.0, 1.0), std::clamp(a, 0.0, 1.0), true};
        return true;
      }
    }
  }
  return false;
}

inline double parse_css_length(const std::string& raw, double ref_font = 16.0, double vp_w = 1280.0, double vp_h = 800.0, double* out_pct = nullptr) {
  std::string s = to_lower_str(trim_str(raw));
  if (s.empty() || s == "auto" || s == "none" || s == "normal") return -1.0;
  // Handle clamp(min, pref, max)
  if (s.rfind("clamp(", 0) == 0 && s.back() == ')') {
    std::string inner = s.substr(6, s.size() - 7);
    std::vector<std::string> args;
    std::stringstream ss(inner);
    std::string tok;
    while (std::getline(ss, tok, ',')) args.push_back(trim_str(tok));
    if (args.size() == 3) {
      double lo = parse_css_length(args[0], ref_font, vp_w, vp_h);
      double mid = parse_css_length(args[1], ref_font, vp_w, vp_h);
      double hi = parse_css_length(args[2], ref_font, vp_w, vp_h);
      if (lo >= 0 && hi >= 0) return std::clamp(mid >= 0 ? mid : lo, lo, hi);
    }
  }
  try {
    size_t idx = 0;
    double val = std::stod(s, &idx);
    std::string unit = trim_str(s.substr(idx));
    if (unit == "px" || unit.empty()) return val;
    if (unit == "rem") return val * 16.0;
    if (unit == "em") return val * ref_font;
    if (unit == "pt") return val * 1.3333;
    if (unit == "vw") return val * vp_w / 100.0;
    if (unit == "vh" || unit == "dvh") return val * vp_h / 100.0;
    if (unit == "%") {
      if (out_pct) *out_pct = val;
      return val * vp_w / 100.0;
    }
  } catch (...) {}
  return -1.0;
}

inline std::string resolve_css_vars(const std::string& raw, const std::unordered_map<std::string, std::string>& vars, int depth = 0) {
  if (depth > 6 || raw.find("var(") == std::string::npos) return raw;
  std::string out;
  size_t i = 0, n = raw.size();
  while (i < n) {
    size_t vp = raw.find("var(", i);
    if (vp == std::string::npos) { out += raw.substr(i); break; }
    out += raw.substr(i, vp - i);
    int d = 1;
    size_t j = vp + 4;
    while (j < n && d > 0) {
      if (raw[j] == '(') d++;
      else if (raw[j] == ')') d--;
      j++;
    }
    std::string inner = raw.substr(vp + 4, (j > vp + 4 ? j - vp - 5 : 0));
    size_t comma = inner.find(',');
    std::string vname = trim_str(comma == std::string::npos ? inner : inner.substr(0, comma));
    std::string fallback = (comma == std::string::npos) ? "" : trim_str(inner.substr(comma + 1));
    auto it = vars.find(vname);
    std::string rep = (it != vars.end() && !it->second.empty()) ? it->second : fallback;
    out += resolve_css_vars(rep, vars, depth + 1);
    i = j;
  }
  return out;
}

inline bool eval_media_query(const std::string& mq, double vp_w, bool dark_mode) {
  std::string s = to_lower_str(trim_str(mq));
  if (s.empty() || s == "all" || s == "screen") return true;
  if (s.find("print") != std::string::npos && s.find("screen") == std::string::npos) return false;
  size_t mp = s.find("max-width");
  if (mp != std::string::npos) {
    size_t col = s.find(':', mp);
    if (col != std::string::npos) {
      size_t endp = s.find(')', col + 1);
      std::string val = (endp == std::string::npos) ? s.substr(col + 1) : s.substr(col + 1, endp - col - 1);
      double mw = parse_css_length(val, 16.0, vp_w, 800.0);
      if (mw > 0 && vp_w > mw) return false;
    }
  }
  size_t mnp = s.find("min-width");
  if (mnp != std::string::npos) {
    size_t col = s.find(':', mnp);
    if (col != std::string::npos) {
      size_t endp = s.find(')', col + 1);
      std::string val = (endp == std::string::npos) ? s.substr(col + 1) : s.substr(col + 1, endp - col - 1);
      double mnw = parse_css_length(val, 16.0, vp_w, 800.0);
      if (mnw > 0 && vp_w < mnw) return false;
    }
  }
  if (s.find("prefers-color-scheme") != std::string::npos) {
    if (s.find("dark") != std::string::npos && !dark_mode) return false;
    if (s.find("light") != std::string::npos && dark_mode) return false;
  }
  return true;
}

inline void parse_css_decls(const std::string& block, std::vector<std::pair<std::string, std::string>>& out) {
  std::string cur;
  int par = 0;
  auto flush = [&]() {
    std::string d = trim_str(cur);
    cur.clear();
    size_t col = d.find(':');
    if (col == std::string::npos) return;
    std::string k = trim_str(d.substr(0, col));
    if (k.rfind("--", 0) != 0) k = to_lower_str(k);
    std::string v = trim_str(d.substr(col + 1));
    // Strip !important suffix cleanly
    size_t imp = to_lower_str(v).rfind("!important");
    if (imp != std::string::npos) v = trim_str(v.substr(0, imp));
    if (!k.empty() && !v.empty()) out.push_back({std::move(k), std::move(v)});
  };
  for (char c : block) {
    if (c == '(') par++;
    else if (c == ')' && par > 0) par--;
    if (c == ';' && par == 0) flush();
    else cur.push_back(c);
  }
  flush();
}

inline std::string strip_css_comments(const std::string& css) {
  std::string out;
  out.reserve(css.size());
  for (size_t i = 0; i < css.size();) {
    if (i + 1 < css.size() && css[i] == '/' && css[i + 1] == '*') {
      size_t end = css.find("*/", i + 2);
      i = (end == std::string::npos) ? css.size() : end + 2;
    } else {
      out.push_back(css[i++]);
    }
  }
  return out;
}

inline void parse_stylesheet(const std::string& raw_css, std::vector<CssRule>& rules, double vp_w, bool dark_mode, bool is_ua = false) {
  std::string css = strip_css_comments(raw_css);
  size_t i = 0, n = css.size();
  while (i < n) {
    while (i < n && std::isspace(static_cast<unsigned char>(css[i]))) ++i;
    if (i >= n) break;

    if (css[i] == '@') {
      size_t start = i;
      while (i < n && css[i] != '{' && css[i] != ';') ++i;
      if (i >= n) break;
      if (css[i] == ';') { ++i; continue; }  // @import / @charset
      std::string at_hdr = trim_str(css.substr(start, i - start));
      int depth = 1;
      size_t bstart = ++i;
      while (i < n && depth > 0) {
        if (css[i] == '{') depth++;
        else if (css[i] == '}') depth--;
        ++i;
      }
      std::string inner = css.substr(bstart, (i > bstart ? i - bstart - 1 : 0));
      std::string low_hdr = to_lower_str(at_hdr);
      if (low_hdr.rfind("@media", 0) == 0) {
        if (eval_media_query(at_hdr.substr(6), vp_w, dark_mode)) {
          parse_stylesheet(inner, rules, vp_w, dark_mode, is_ua);
        }
      }
      continue;
    }

    size_t brace = css.find('{', i);
    if (brace == std::string::npos) break;
    std::string sel_list = trim_str(css.substr(i, brace - i));
    int depth = 1;
    size_t j = brace + 1;
    while (j < n && depth > 0) {
      if (css[j] == '{') depth++;
      else if (css[j] == '}') depth--;
      ++j;
    }
    std::string body = css.substr(brace + 1, (j > brace + 1 ? j - brace - 2 : 0));
    i = j;

    std::vector<std::pair<std::string, std::string>> decls;
    parse_css_decls(body, decls);
    if (decls.empty()) continue;

    // Split comma-separated selectors respecting (...)
    std::string cur;
    int par = 0;
    auto push_sel = [&](const std::string& raw_s) {
      ComplexSelector cs = parse_complex_selector(raw_s);
      if (cs.valid) {
        CssRule r;
        r.selector = std::move(cs);
        r.decls = decls;
        r.is_ua = is_ua;
        r.order = rules.size();
        rules.push_back(std::move(r));
      }
    };
    for (char c : sel_list) {
      if (c == '(') par++;
      else if (c == ')' && par > 0) par--;
      if (c == ',' && par == 0) { push_sel(cur); cur.clear(); }
      else cur.push_back(c);
    }
    if (!cur.empty()) push_sel(cur);
  }
}

inline const char* sira_ua_stylesheet() {
  return R"CSS(
html, body { display: block; margin: 0; padding: 0; background-color: #ffffff; color: #111827; font-family: Inter, Sans; font-size: 16px; line-height: 1.5; }
head, script, style, meta, link, title, noscript, template { display: none; }
div, section, article, main, header, footer, nav, aside, figure, figcaption, form, fieldset, blockquote, pre, ul, ol, dl, dt, dd, hr, address { display: block; }
p { display: block; margin: 10px 0; }
h1 { display: block; font-size: 32px; font-weight: 800; line-height: 1.18; margin: 16px 0 10px 0; }
h2 { display: block; font-size: 24px; font-weight: 700; line-height: 1.24; margin: 14px 0 8px 0; }
h3 { display: block; font-size: 19px; font-weight: 700; line-height: 1.3; margin: 12px 0 6px 0; }
h4 { display: block; font-size: 16px; font-weight: 700; margin: 10px 0 6px 0; }
h5 { display: block; font-size: 14px; font-weight: 700; margin: 8px 0 4px 0; }
h6 { display: block; font-size: 13px; font-weight: 700; margin: 8px 0 4px 0; }
span, strong, b, em, i, small, code, kbd, mark, sub, sup, label, time, abbr { display: inline; }
strong, b { font-weight: 700; }
em, i { font-style: italic; }
small { font-size: 13px; }
code, pre, kbd { font-family: Monospace; font-size: 13.5px; }
pre { background-color: #f1f5f9; padding: 12px; border-radius: 8px; margin: 10px 0; }
blockquote { border-left: 4px solid #3b82f6; padding: 8px 14px; margin: 10px 0; color: #475569; }
a { display: inline; color: #0052ff; text-decoration: underline; cursor: pointer; }
ul, ol { padding-left: 24px; margin: 8px 0; }
li { display: list-item; margin: 4px 0; }
hr { border-top: 1px solid #e2e8f0; margin: 16px 0; height: 1px; }
img, svg, video { display: inline-block; max-width: 100%; }
table { display: table; border-collapse: collapse; margin: 10px 0; width: 100%; }
thead, tbody, tfoot { display: block; }
tr { display: table-row; }
th, td { display: table-cell; padding: 8px 10px; border: 1px solid #e2e8f0; }
th { font-weight: 700; background-color: #f8fafc; }
button { display: inline-block; padding: 8px 16px; border-radius: 8px; background-color: #0052ff; color: #ffffff; font-weight: 600; font-size: 14px; cursor: pointer; border: 1px solid #0044d6; }
input, textarea, select { display: inline-block; padding: 8px 11px; border-radius: 8px; border: 1px solid #cbd5e1; background-color: #ffffff; color: #0f172a; font-size: 14px; }
)CSS";
}

inline void parse_box_shorthand(const std::string& val, double ref_f, double vp_w, double vp_h,
                                double& t, double& r, double& b, double& l,
                                bool* r_auto = nullptr, bool* l_auto = nullptr) {
  std::vector<std::string> toks;
  std::stringstream ss(val);
  std::string tok;
  while (ss >> tok) toks.push_back(tok);
  auto val_of = [&](const std::string& s, bool* is_auto) {
    if (to_lower_str(s) == "auto") { if (is_auto) *is_auto = true; return 0.0; }
    if (is_auto) *is_auto = false;
    double v = parse_css_length(s, ref_f, vp_w, vp_h);
    return v < 0 ? 0.0 : v;
  };
  if (toks.size() == 1) {
    double v = val_of(toks[0], nullptr);
    t = r = b = l = v;
    if (to_lower_str(toks[0]) == "auto") { if (r_auto) *r_auto = true; if (l_auto) *l_auto = true; }
  } else if (toks.size() == 2) {
    t = b = val_of(toks[0], nullptr);
    r = l = val_of(toks[1], l_auto);
    if (r_auto && l_auto) *r_auto = *l_auto;
  } else if (toks.size() == 3) {
    t = val_of(toks[0], nullptr);
    r = l = val_of(toks[1], l_auto);
    if (r_auto && l_auto) *r_auto = *l_auto;
    b = val_of(toks[2], nullptr);
  } else if (toks.size() >= 4) {
    t = val_of(toks[0], nullptr);
    r = val_of(toks[1], r_auto);
    b = val_of(toks[2], nullptr);
    l = val_of(toks[3], l_auto);
  }
}

inline void parse_linear_gradient(const std::string& raw, LinearGradient& lg) {
  size_t pos = to_lower_str(raw).find("linear-gradient(");
  if (pos == std::string::npos) return;
  size_t st = pos + 16;
  int d = 1;
  size_t en = st;
  while (en < raw.size() && d > 0) {
    if (raw[en] == '(') d++;
    else if (raw[en] == ')') d--;
    en++;
  }
  std::string inner = raw.substr(st, (en > st ? en - st - 1 : 0));
  std::vector<std::string> parts;
  std::string cur;
  int p = 0;
  for (char c : inner) {
    if (c == '(') p++;
    else if (c == ')' && p > 0) p--;
    if (c == ',' && p == 0) { parts.push_back(trim_str(cur)); cur.clear(); }
    else cur.push_back(c);
  }
  if (!cur.empty()) parts.push_back(trim_str(cur));
  lg.stops.clear();
  for (size_t k = 0; k < parts.size(); ++k) {
    std::string lp = to_lower_str(parts[k]);
    if (k == 0 && (lp.find("deg") != std::string::npos || lp.rfind("to ", 0) == 0)) {
      if (lp.find("deg") != std::string::npos) {
        try { lg.angle_deg = std::stod(lp); } catch (...) {}
      } else if (lp.find("right") != std::string::npos) lg.angle_deg = 90.0;
      else if (lp.find("left") != std::string::npos) lg.angle_deg = 270.0;
      else if (lp.find("top") != std::string::npos) lg.angle_deg = 0.0;
      else lg.angle_deg = 180.0;
      continue;
    }
    // Extract color token (first token before any percentage stop)
    std::string col_tok = parts[k];
    size_t sp = col_tok.find(' ');
    if (sp != std::string::npos && col_tok.rfind("rgb", 0) != 0) col_tok = col_tok.substr(0, sp);
    else if (col_tok.rfind("rgb", 0) == 0) {
      size_t rp = col_tok.find(')');
      if (rp != std::string::npos) col_tok = col_tok.substr(0, rp + 1);
    }
    RgbaColor c;
    if (parse_css_color(col_tok, c)) lg.stops.push_back(c);
  }
  lg.valid = lg.stops.size() >= 2;
}

inline void apply_decl_to_style(const std::string& prop, const std::string& raw_val, ComputedStyle& st, double vp_w, double vp_h, const std::string& base_url) {
  if (prop.rfind("--", 0) == 0) {
    st.custom_vars[prop] = raw_val;
    return;
  }
  std::string val = resolve_css_vars(raw_val, st.custom_vars);
  std::string lv = to_lower_str(trim_str(val));
  if (lv.empty()) return;

  if (prop == "display") {
    if (lv == "none") st.display = DisplayMode::None;
    else if (lv == "flex" || lv == "inline-flex") st.display = DisplayMode::Flex;
    else if (lv == "grid" || lv == "inline-grid") st.display = DisplayMode::Grid;
    else if (lv == "inline") st.display = DisplayMode::Inline;
    else if (lv == "inline-block") st.display = DisplayMode::InlineBlock;
    else if (lv == "table") st.display = DisplayMode::Table;
    else if (lv == "table-row") st.display = DisplayMode::TableRow;
    else if (lv == "table-cell") st.display = DisplayMode::TableCell;
    else if (lv == "list-item") st.display = DisplayMode::ListItem;
    else st.display = DisplayMode::Block;
  } else if (prop == "visibility" && (lv == "hidden" || lv == "collapse")) {
    st.opacity = 0.0;
  } else if (prop == "position") {
    if (lv == "fixed") st.position = PositionMode::Fixed;
    else if (lv == "sticky") st.position = PositionMode::Sticky;
    else if (lv == "absolute") st.position = PositionMode::Absolute;
    else if (lv == "relative") st.position = PositionMode::Relative;
    else st.position = PositionMode::Static;
  } else if (prop == "z-index") {
    try { st.z_index = std::stoi(lv); } catch (...) {}
  } else if (prop == "top") { double v = parse_css_length(lv, st.font_size, vp_w, vp_h); if (v >= -10000) { st.top = v; st.has_top = true; } }
  else if (prop == "left") { double v = parse_css_length(lv, st.font_size, vp_w, vp_h); if (v >= -10000) { st.left = v; st.has_left = true; } }
  else if (prop == "right") { double v = parse_css_length(lv, st.font_size, vp_w, vp_h); if (v >= -10000) { st.right = v; st.has_right = true; } }
  else if (prop == "bottom") { double v = parse_css_length(lv, st.font_size, vp_w, vp_h); if (v >= -10000) { st.bottom = v; st.has_bottom = true; } }
  else if (prop == "color") {
    parse_css_color(val, st.color);
  } else if (prop == "background-color") {
    parse_css_color(val, st.bg_color);
  } else if (prop == "background" || prop == "background-image") {
    if (lv.find("linear-gradient(") != std::string::npos) {
      parse_linear_gradient(val, st.bg_gradient);
    }
    size_t up = lv.find("url(");
    if (up != std::string::npos) {
      size_t rp = val.find(')', up + 4);
      if (rp != std::string::npos) {
        std::string u = trim_str(val.substr(up + 4, rp - up - 4));
        if (u.size() >= 2 && (u.front() == '"' || u.front() == '\'')) u = u.substr(1, u.size() - 2);
        if (!u.empty()) st.bg_image_url = resolve_url(base_url, u);
      }
    }
    if (prop == "background") {
      RgbaColor c;
      if (parse_css_color(val, c)) {
        st.bg_color = c;
      } else {
        // Scan first color token in shorthand
        std::stringstream ss(val);
        std::string tok;
        while (ss >> tok) {
          if (parse_css_color(tok, c)) { st.bg_color = c; break; }
        }
      }
    }
  } else if (prop == "opacity") {
    try { st.opacity = std::clamp(std::stod(lv), 0.0, 1.0); } catch (...) {}
  } else if (prop == "font-family") {
    st.font_family = val;
  } else if (prop == "font-size") {
    double v = parse_css_length(lv, st.font_size, vp_w, vp_h);
    if (v > 4.0) st.font_size = std::clamp(v, 9.0, 96.0);
  } else if (prop == "font-weight") {
    if (lv == "bold" || lv == "bolder") st.font_weight = 700;
    else if (lv == "normal") st.font_weight = 400;
    else { try { st.font_weight = std::clamp(std::stoi(lv), 100, 900); } catch (...) {} }
  } else if (prop == "font-style") {
    st.italic = (lv == "italic" || lv == "oblique");
  } else if (prop == "text-decoration" || prop == "text-decoration-line") {
    st.underline = (lv.find("underline") != std::string::npos);
    st.line_through = (lv.find("line-through") != std::string::npos);
  } else if (prop == "text-transform") {
    st.uppercase = (lv == "uppercase");
  } else if (prop == "text-align") {
    if (lv == "center") st.text_align = TextAlign::Center;
    else if (lv == "right" || lv == "end") st.text_align = TextAlign::Right;
    else st.text_align = TextAlign::Left;
  } else if (prop == "line-height") {
    try {
      if (lv.find("px") != std::string::npos) {
        st.line_height = std::clamp(std::stod(lv) / std::max(8.0, st.font_size), 1.0, 3.0);
      } else {
        st.line_height = std::clamp(std::stod(lv), 1.0, 3.0);
      }
    } catch (...) {}
  } else if (prop == "white-space") {
    st.preformatted = (lv == "pre" || lv == "pre-wrap");
  } else if (prop == "width") {
    double pct = -1;
    double v = parse_css_length(lv, st.font_size, vp_w, vp_h, &pct);
    if (pct >= 0) st.width_pct = std::clamp(pct, 1.0, 100.0);
    else if (v >= 0) { st.width = v; st.width_pct = -1; }
  } else if (prop == "height") {
    double v = parse_css_length(lv, st.font_size, vp_w, vp_h);
    if (v >= 0) st.height = v;
  } else if (prop == "min-width") {
    double v = parse_css_length(lv, st.font_size, vp_w, vp_h);
    if (v >= 0) st.min_width = v;
  } else if (prop == "max-width") {
    double v = parse_css_length(lv, st.font_size, vp_w, vp_h);
    if (v >= 0) st.max_width = v;
  } else if (prop == "min-height") {
    double v = parse_css_length(lv, st.font_size, vp_w, vp_h);
    if (v >= 0) st.min_height = v;
  } else if (prop == "max-height") {
    double v = parse_css_length(lv, st.font_size, vp_w, vp_h);
    if (v >= 0) st.max_height = v;
  } else if (prop == "margin") {
    parse_box_shorthand(lv, st.font_size, vp_w, vp_h, st.mt, st.mr, st.mb, st.ml, &st.mr_auto, &st.ml_auto);
  } else if (prop == "margin-top") { double v = parse_css_length(lv, st.font_size, vp_w, vp_h); if (v >= 0) st.mt = v; }
  else if (prop == "margin-bottom") { double v = parse_css_length(lv, st.font_size, vp_w, vp_h); if (v >= 0) st.mb = v; }
  else if (prop == "margin-left") { if (lv == "auto") st.ml_auto = true; else { double v = parse_css_length(lv, st.font_size, vp_w, vp_h); if (v >= 0) st.ml = v; } }
  else if (prop == "margin-right") { if (lv == "auto") st.mr_auto = true; else { double v = parse_css_length(lv, st.font_size, vp_w, vp_h); if (v >= 0) st.mr = v; } }
  else if (prop == "padding") {
    parse_box_shorthand(lv, st.font_size, vp_w, vp_h, st.pt, st.pr, st.pb, st.pl);
  } else if (prop == "padding-top") { double v = parse_css_length(lv, st.font_size, vp_w, vp_h); if (v >= 0) st.pt = v; }
  else if (prop == "padding-bottom") { double v = parse_css_length(lv, st.font_size, vp_w, vp_h); if (v >= 0) st.pb = v; }
  else if (prop == "padding-left") { double v = parse_css_length(lv, st.font_size, vp_w, vp_h); if (v >= 0) st.pl = v; }
  else if (prop == "padding-right") { double v = parse_css_length(lv, st.font_size, vp_w, vp_h); if (v >= 0) st.pr = v; }
  else if (prop == "border" || prop == "border-top" || prop == "border-bottom" || prop == "border-left" || prop == "border-right") {
    if (lv == "none" || lv == "0") {
      if (prop == "border") st.border_w = st.border_t = st.border_b = st.border_l = st.border_r = 0;
    } else {
      std::stringstream ss(val);
      std::string tok;
      double bw = 1.0;
      while (ss >> tok) {
        double l = parse_css_length(tok, st.font_size, vp_w, vp_h);
        if (l >= 0 && std::isdigit(static_cast<unsigned char>(tok[0]))) bw = l;
        RgbaColor bc;
        if (parse_css_color(tok, bc)) st.border_color = bc;
      }
      if (prop == "border") st.border_w = st.border_t = st.border_b = st.border_l = st.border_r = bw;
      else if (prop == "border-top") st.border_t = bw;
      else if (prop == "border-bottom") st.border_b = bw;
      else if (prop == "border-left") st.border_l = bw;
      else if (prop == "border-right") st.border_r = bw;
    }
  } else if (prop == "border-color") {
    parse_css_color(val, st.border_color);
  } else if (prop == "border-radius") {
    double v = parse_css_length(lv, st.font_size, vp_w, vp_h);
    if (v >= 0) st.border_radius = std::min(v, 999.0);
  } else if (prop == "box-shadow") {
    st.has_shadow = (lv != "none");
  } else if (prop == "overflow" || prop == "overflow-x") {
    st.overflow_hidden = (lv == "hidden" || lv == "clip");
  } else if (prop == "cursor") {
    st.cursor_pointer = (lv == "pointer");
  } else if (prop == "object-fit") {
    st.object_cover = (lv != "contain");
  } else if (prop == "flex-direction") {
    if (lv == "column") st.flex_dir = FlexDir::Column;
    else if (lv == "row-reverse") st.flex_dir = FlexDir::RowReverse;
    else if (lv == "column-reverse") st.flex_dir = FlexDir::ColumnReverse;
    else st.flex_dir = FlexDir::Row;
  } else if (prop == "flex-wrap") {
    st.flex_wrap = (lv == "wrap" || lv == "wrap-reverse");
  } else if (prop == "justify-content") {
    if (lv == "center") st.justify_content = AlignMode::Center;
    else if (lv == "flex-end" || lv == "end") st.justify_content = AlignMode::End;
    else if (lv == "space-between") st.justify_content = AlignMode::SpaceBetween;
    else if (lv == "space-around" || lv == "space-evenly") st.justify_content = AlignMode::SpaceAround;
    else st.justify_content = AlignMode::Start;
  } else if (prop == "align-items") {
    if (lv == "center") st.align_items = AlignMode::Center;
    else if (lv == "flex-end" || lv == "end") st.align_items = AlignMode::End;
    else if (lv == "flex-start" || lv == "start") st.align_items = AlignMode::Start;
    else st.align_items = AlignMode::Stretch;
  } else if (prop == "flex-grow" || prop == "flex") {
    try {
      double g = std::stod(lv);
      st.flex_grow = std::max(0.0, g);
    } catch (...) {}
  } else if (prop == "gap") {
    std::stringstream ss(lv);
    std::string a, b;
    ss >> a >> b;
    double ga = parse_css_length(a, st.font_size, vp_w, vp_h);
    double gb = b.empty() ? ga : parse_css_length(b, st.font_size, vp_w, vp_h);
    if (ga >= 0) { st.gap_y = ga; st.gap_x = (gb >= 0 ? gb : ga); }
  } else if (prop == "column-gap") {
    double v = parse_css_length(lv, st.font_size, vp_w, vp_h);
    if (v >= 0) st.gap_x = v;
  } else if (prop == "row-gap") {
    double v = parse_css_length(lv, st.font_size, vp_w, vp_h);
    if (v >= 0) st.gap_y = v;
  } else if (prop == "grid-template-columns") {
    st.grid_template_cols = val;
  }
}

inline ComputedStyle compute_node_style(const DomNodePtr& node,
                                        const ComputedStyle* parent_st,
                                        const std::vector<CssRule>& rules,
                                        double vp_w, double vp_h,
                                        const std::string& base_url,
                                        bool dark_forced = false) {
  ComputedStyle st;
  // Inherit standard CSS inherited properties + custom properties from parent
  if (parent_st) {
    st.color = parent_st->color;
    st.font_family = parent_st->font_family;
    st.font_size = parent_st->font_size;
    st.font_weight = parent_st->font_weight;
    st.italic = parent_st->italic;
    st.underline = parent_st->underline;
    st.uppercase = parent_st->uppercase;
    st.line_height = parent_st->line_height;
    st.text_align = parent_st->text_align;
    st.preformatted = parent_st->preformatted;
    st.cursor_pointer = parent_st->cursor_pointer;
    st.custom_vars = parent_st->custom_vars;
  }
  if (!node || node->type != DomNodeType::Element) return st;

  // Collect matching rules and sort by (UA vs author, specificity, source order)
  struct Matched { const CssRule* r; int key_layer; int spec; size_t ord; };
  std::vector<Matched> matched;
  matched.reserve(16);
  for (const auto& r : rules) {
    if (matches_complex_selector(node, r.selector)) {
      matched.push_back({&r, r.is_ua ? 0 : 1, r.selector.spec.score(), r.order});
    }
  }
  std::sort(matched.begin(), matched.end(), [](const Matched& x, const Matched& y) {
    if (x.key_layer != y.key_layer) return x.key_layer < y.key_layer;
    if (x.spec != y.spec) return x.spec < y.spec;
    return x.ord < y.ord;
  });

  // First pass: apply custom properties (--*) so var() resolves within the same element
  for (const auto& m : matched) {
    for (const auto& d : m.r->decls) {
      if (d.first.rfind("--", 0) == 0) st.custom_vars[d.first] = d.second;
    }
  }
  // Second pass: apply all standard declarations in cascade order
  for (const auto& m : matched) {
    for (const auto& d : m.r->decls) {
      if (d.first.rfind("--", 0) != 0) apply_decl_to_style(d.first, d.second, st, vp_w, vp_h, base_url);
    }
  }

  // Inline style="" attribute (highest specificity)
  std::string inline_attr = node->attr("style");
  if (!inline_attr.empty()) {
    std::vector<std::pair<std::string, std::string>> idecls;
    parse_css_decls(inline_attr, idecls);
    for (const auto& d : idecls) apply_decl_to_style(d.first, d.second, st, vp_w, vp_h, base_url);
  }
  // Live JS element.style.* mutations
  for (const auto& kv : node->js_inline_style) {
    apply_decl_to_style(kv.first, kv.second, st, vp_w, vp_h, base_url);
  }

  // HTML presentational attributes (hidden, width, height, bgcolor, align)
  if (node->has_attr("hidden")) st.display = DisplayMode::None;
  if (node->tag == "input" && to_lower_str(node->attr("type")) == "hidden") st.display = DisplayMode::None;
  if (node->has_attr("width") && st.width < 0) {
    double w = parse_css_length(node->attr("width"), st.font_size, vp_w, vp_h);
    if (w > 0) st.width = w;
  }
  if (node->has_attr("height") && st.height < 0) {
    double h = parse_css_length(node->attr("height"), st.font_size, vp_w, vp_h);
    if (h > 0) st.height = h;
  }

  // Optional Sovereign Dark Reader inversion for bright pages
  if (dark_forced) {
    if (st.bg_color.set && st.bg_color.a > 0.5) {
      double lum = 0.299 * st.bg_color.r + 0.587 * st.bg_color.g + 0.114 * st.bg_color.b;
      if (lum > 0.72) st.bg_color = {0.08, 0.10, 0.14, st.bg_color.a, true};
    }
    double clum = 0.299 * st.color.r + 0.587 * st.color.g + 0.114 * st.color.b;
    if (clum < 0.35) st.color = {0.91, 0.94, 0.98, 1.0, true};
  }

  return st;
}

}  // namespace sira_engine
