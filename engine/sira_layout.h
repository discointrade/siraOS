// SPDX-License-Identifier: Apache-2.0
// sira_layout.h — SiraLayout™ 2.0 Box Model, Flexbox, CSS Grid, HTML Tables, Forms & Pango Text Layout Engine
// 100% Clean-Room Native C++20 · ZERO Chromium/Blink/WebKit/Gecko
#pragma once

#include "sira_image.h"
#include "sira_style.h"

#include <pango/pangocairo.h>

#include <algorithm>
#include <cmath>
#include <memory>
#include <sstream>
#include <string>
#include <vector>

namespace sira_engine {

enum class LayoutKind { Block, Flex, Grid, Table, TableRow, TableCell, Text, Image, Input, Textarea, Button, Select, Hr };

struct LayoutBox {
  LayoutKind kind{LayoutKind::Block};
  DomNodePtr node;
  ComputedStyle style;
  double x{0}, y{0}, w{0}, h{0};       // border-box in document coordinates
  std::string text;                    // rendered text for Text/Button/Input
  std::string href;                    // nearest ancestor <a> href for clickable hit-testing
  std::string img_url;                 // resolved URL for Image or video poster
  bool is_fixed_or_sticky{false};
  std::vector<std::shared_ptr<LayoutBox>> children;
};

using LayoutBoxPtr = std::shared_ptr<LayoutBox>;

// Helper to measure wrapped text with exact PangoCairo font metrics
class PangoMeasurer {
 public:
  PangoMeasurer() {
    surf_ = cairo_image_surface_create(CAIRO_FORMAT_ARGB32, 4, 4);
    cr_ = cairo_create(surf_);
  }
  ~PangoMeasurer() {
    if (cr_) cairo_destroy(cr_);
    if (surf_) cairo_surface_destroy(surf_);
  }

  static PangoFontDescription* make_font_desc(const ComputedStyle& st) {
    std::string fam = st.font_family;
    size_t c = fam.find(',');
    if (c != std::string::npos) fam = trim_str(fam.substr(0, c));
    if (fam.size() >= 2 && (fam.front() == '"' || fam.front() == '\'')) fam = fam.substr(1, fam.size() - 2);
    if (fam.empty() || to_lower_str(fam) == "system-ui" || to_lower_str(fam) == "-apple-system") fam = "Sans";
    if (to_lower_str(fam).find("mono") != std::string::npos) fam = "Monospace";
    PangoFontDescription* fd = pango_font_description_new();
    pango_font_description_set_family(fd, fam.c_str());
    pango_font_description_set_absolute_size(fd, st.font_size * PANGO_SCALE);
    pango_font_description_set_weight(fd, st.font_weight >= 800 ? PANGO_WEIGHT_HEAVY
                                        : st.font_weight >= 650 ? PANGO_WEIGHT_BOLD
                                        : st.font_weight >= 500 ? PANGO_WEIGHT_MEDIUM
                                                                : PANGO_WEIGHT_NORMAL);
    if (st.italic) pango_font_description_set_style(fd, PANGO_STYLE_ITALIC);
    return fd;
  }

  std::pair<double, double> measure(const std::string& text, const ComputedStyle& st, double max_w) {
    if (text.empty()) return {0.0, st.font_size * st.line_height};
    PangoLayout* lay = pango_cairo_create_layout(cr_);
    PangoFontDescription* fd = make_font_desc(st);
    pango_layout_set_font_description(lay, fd);
    if (max_w > 4.0) {
      pango_layout_set_width(lay, static_cast<int>(max_w * PANGO_SCALE));
      pango_layout_set_wrap(lay, PANGO_WRAP_WORD_CHAR);
    }
    pango_layout_set_spacing(lay, static_cast<int>(std::max(0.0, (st.line_height - 1.15) * st.font_size) * PANGO_SCALE));
    pango_layout_set_text(lay, text.c_str(), static_cast<int>(text.size()));
    int pw = 0, ph = 0;
    pango_layout_get_pixel_size(lay, &pw, &ph);
    pango_font_description_free(fd);
    g_object_unref(lay);
    return {static_cast<double>(pw), std::max(static_cast<double>(ph), st.font_size * 1.25)};
  }

 private:
  cairo_surface_t* surf_{nullptr};
  cairo_t* cr_{nullptr};
};

// Parse CSS Grid `grid-template-columns` -> exact track pixel widths!
inline std::vector<double> resolve_grid_columns(const std::string& spec_raw, double avail_w, double gap_x, int child_count) {
  std::string s = to_lower_str(trim_str(spec_raw));
  if (s.empty() || s == "none") return {avail_w};

  // repeat(auto-fit/auto-fill, minmax(Xpx, 1fr))
  if (s.find("auto-fit") != std::string::npos || s.find("auto-fill") != std::string::npos) {
    double min_col = 240.0;
    size_t mm = s.find("minmax(");
    if (mm != std::string::npos) {
      size_t cm = s.find(',', mm + 7);
      if (cm != std::string::npos) {
        double v = parse_css_length(s.substr(mm + 7, cm - mm - 7), 16.0, avail_w, 800.0);
        if (v > 40.0) min_col = v;
      }
    }
    int cols = std::max(1, static_cast<int>(std::floor((avail_w + gap_x) / (min_col + gap_x))));
    if (child_count > 0 && cols > child_count) cols = child_count;
    double cw = std::max(40.0, (avail_w - gap_x * (cols - 1)) / cols);
    return std::vector<double>(cols, cw);
  }

  // repeat(N, ...)
  if (s.rfind("repeat(", 0) == 0) {
    size_t cm = s.find(',');
    if (cm != std::string::npos) {
      int n = 1;
      try { n = std::clamp(std::stoi(s.substr(7, cm - 7)), 1, 12); } catch (...) {}
      double cw = std::max(40.0, (avail_w - gap_x * (n - 1)) / n);
      return std::vector<double>(n, cw);
    }
  }

  // Explicit tracks: e.g. "260px 1fr", "1.05fr 0.95fr", "5fr 7fr"
  std::vector<double> fixed_w;
  std::vector<double> fr_w;
  std::stringstream ss(s);
  std::string tok;
  double total_fixed = 0.0, total_fr = 0.0;
  while (ss >> tok) {
    if (tok.size() >= 2 && tok.substr(tok.size() - 2) == "fr") {
      double fr = 1.0;
      try { fr = std::max(0.1, std::stod(tok.substr(0, tok.size() - 2))); } catch (...) {}
      fixed_w.push_back(-1.0);
      fr_w.push_back(fr);
      total_fr += fr;
    } else {
      double px = parse_css_length(tok, 16.0, avail_w, 800.0);
      if (px < 0) px = 200.0;
      fixed_w.push_back(px);
      fr_w.push_back(0.0);
      total_fixed += px;
    }
  }
  if (fixed_w.empty()) return {avail_w};
  double rem = std::max(40.0, avail_w - total_fixed - gap_x * std::max(0, static_cast<int>(fixed_w.size()) - 1));
  std::vector<double> cols(fixed_w.size());
  for (size_t i = 0; i < fixed_w.size(); ++i) {
    cols[i] = (fixed_w[i] >= 0) ? fixed_w[i] : (total_fr > 0 ? rem * (fr_w[i] / total_fr) : rem);
  }
  return cols;
}

inline void shift_box_recursive(const LayoutBoxPtr& b, double dx, double dy) {
  if (!b) return;
  b->x += dx;
  b->y += dy;
  if (b->node) {
    b->node->rect_x = b->x;
    b->node->rect_y = b->y;
    b->node->rect_w = b->w;
    b->node->rect_h = b->h;
  }
  for (auto& c : b->children) shift_box_recursive(c, dx, dy);
}

struct LayoutContext {
  const std::vector<CssRule>* rules{nullptr};
  SiraImageCache* img_cache{nullptr};
  SiraNetClient* net{nullptr};
  PangoMeasurer* pango{nullptr};
  std::string base_url;
  double vp_w{1280.0};
  double vp_h{800.0};
  bool dark_forced{false};
  bool sync_images{false};
  int max_sync_images{6};
  int sync_images_fetched{0};
  std::function<void()> on_async_image;
  std::vector<LayoutBoxPtr> fixed_overlays;
  size_t box_count{0};
};

inline std::string apply_text_transform(std::string s, const ComputedStyle& st) {
  if (st.uppercase) {
    for (char& c : s) c = static_cast<char>(std::toupper(static_cast<unsigned char>(c)));
  }
  return s;
}

inline LayoutBoxPtr layout_node(const DomNodePtr& node,
                                const ComputedStyle* parent_st,
                                double x, double y, double avail_w,
                                const std::string& active_href,
                                LayoutContext& ctx,
                                int depth = 0) {
  if (!node || depth > 72 || ctx.box_count > 12000) return nullptr;

  if (node->type == DomNodeType::Text) {
    ComputedStyle st = parent_st ? *parent_st : ComputedStyle{};
    std::string txt = st.preformatted ? node->text : collapse_ws_str(node->text);
    if (txt.empty()) return nullptr;
    txt = apply_text_transform(txt, st);
    auto b = std::make_shared<LayoutBox>();
    b->kind = LayoutKind::Text;
    b->node = node;
    b->style = st;
    b->text = txt;
    b->href = active_href;
    auto [tw, th] = ctx.pango->measure(txt, st, std::max(20.0, avail_w));
    b->x = x;
    b->y = y;
    b->w = std::min(avail_w, tw);
    b->h = th;
    ctx.box_count++;
    return b;
  }

  if (node->type == DomNodeType::Document) {
    auto root_box = std::make_shared<LayoutBox>();
    root_box->x = 0;
    root_box->y = 0;
    root_box->w = avail_w;
    double cur_y = 0;
    for (const auto& c : node->children) {
      if (auto cb = layout_node(c, nullptr, 0, cur_y, avail_w, "", ctx, depth + 1)) {
        cur_y = std::max(cur_y, cb->y + cb->h + cb->style.mb);
        root_box->children.push_back(cb);
      }
    }
    root_box->h = std::max(ctx.vp_h, cur_y + 32.0);
    return root_box;
  }

  // Element node
  ComputedStyle st = compute_node_style(node, parent_st, *ctx.rules, ctx.vp_w, ctx.vp_h, ctx.base_url, ctx.dark_forced);
  if (st.display == DisplayMode::None) return nullptr;

  std::string href = active_href;
  if (node->tag == "a" && node->has_attr("href")) {
    href = resolve_url(ctx.base_url, node->attr("href"));
    st.cursor_pointer = true;
  }

  auto box = std::make_shared<LayoutBox>();
  box->node = node;
  box->style = st;
  box->href = href;
  ctx.box_count++;

  // Compute outer box width respecting width / width_pct / max-width / margins
  double box_w = avail_w - st.ml - st.mr;
  if (st.width_pct > 0) box_w = avail_w * (st.width_pct / 100.0);
  else if (st.width > 0) box_w = st.width;
  box_w = std::min(box_w, st.max_width);
  if (st.min_width > 0) box_w = std::max(box_w, st.min_width);
  box_w = std::max(24.0, std::min(box_w, avail_w));

  double bx = x + st.ml;
  if (st.ml_auto && st.mr_auto && box_w < avail_w) {
    bx = x + (avail_w - box_w) * 0.5;
  } else if (st.ml_auto && box_w < avail_w) {
    bx = x + (avail_w - box_w);
  }
  double by = y + st.mt;
  box->x = bx;
  box->y = by;
  box->w = box_w;

  // ---------- Replaced Elements: <hr>, <img>, <video> poster, <input>, <textarea>, <button>, <select> ----------
  if (node->tag == "hr") {
    box->kind = LayoutKind::Hr;
    box->h = std::max(1.0, st.height > 0 ? st.height : 2.0);
    node->rect_x = box->x; node->rect_y = box->y; node->rect_w = box->w; node->rect_h = box->h;
    return box;
  }

  if (node->tag == "br") {
    box->h = st.font_size * st.line_height;
    box->w = 0;
    return box;
  }

  if (node->tag == "img" || node->tag == "video") {
    box->kind = LayoutKind::Image;
    std::string src = (node->tag == "video") ? node->attr("poster") : node->attr("src");
    if (src.empty() && node->tag == "img") src = node->attr("data-src");
    if (!src.empty()) {
      box->img_url = resolve_url(ctx.base_url, src);
      DecodedImagePtr di;
      if (ctx.img_cache) {
        if (ctx.sync_images && ctx.sync_images_fetched < ctx.max_sync_images) {
          ctx.sync_images_fetched++;
          di = ctx.img_cache->fetch_sync(box->img_url, ctx.net, ctx.base_url);
        } else if (!ctx.sync_images) {
          di = ctx.img_cache->request_async(box->img_url, ctx.net, ctx.base_url, ctx.on_async_image);
        }
      }
      double attr_w = -1.0, attr_h = -1.0;
      if (node->has_attr("width")) {
        try { attr_w = std::stod(node->attr("width")); } catch (...) {}
      }
      if (node->has_attr("height")) {
        try { attr_h = std::stod(node->attr("height")); } catch (...) {}
      }
      double iw = st.width > 0 ? st.width : (di && di->width > 0 ? di->width : (attr_w > 0 ? attr_w : 320.0));
      double ih = st.height > 0 ? st.height : (di && di->height > 0 ? di->height : (attr_h > 0 ? attr_h : 180.0));
      if (iw > box_w) {
        double ratio = box_w / iw;
        iw = box_w;
        if (st.height <= 0) ih *= ratio;
      }
      if (st.max_height < 1e8 && ih > st.max_height) ih = st.max_height;
      box->w = std::max(8.0, iw);
      box->h = std::max(8.0, ih);
    } else {
      std::string alt = node->attr("alt");
      if (alt.empty()) return nullptr;
      box->kind = LayoutKind::Text;
      box->text = "[" + alt + "]";
      auto [tw, th] = ctx.pango->measure(box->text, st, box_w);
      box->w = tw;
      box->h = th;
    }
    node->rect_x = box->x; node->rect_y = box->y; node->rect_w = box->w; node->rect_h = box->h;
    return box;
  }

  if (node->tag == "input") {
    std::string itype = to_lower_str(node->attr("type", "text"));
    if (itype == "hidden") return nullptr;
    if (itype == "submit" || itype == "button" || itype == "reset") {
      box->kind = LayoutKind::Button;
      box->style.cursor_pointer = true;
      box->text = node->input_value.empty() ? (node->attr("value").empty() ? "Submit" : node->attr("value")) : node->input_value;
      auto [tw, th] = ctx.pango->measure(box->text, st, box_w);
      box->w = (st.width > 0) ? st.width : std::min(box_w, tw + std::max(28.0, st.pl + st.pr));
      box->h = (st.height > 0) ? st.height : std::max(36.0, th + st.pt + st.pb);
    } else if (itype == "checkbox" || itype == "radio") {
      box->kind = LayoutKind::Input;
      box->style.cursor_pointer = true;
      box->w = 20.0;
      box->h = 20.0;
    } else {
      box->kind = LayoutKind::Input;
      box->w = (st.width > 0) ? st.width : (st.width_pct > 0 ? box_w : std::min(box_w, 320.0));
      box->h = (st.height > 0) ? st.height : std::max(38.0, st.font_size * 1.5 + st.pt + st.pb);
      box->text = node->input_value;
    }
    node->rect_x = box->x; node->rect_y = box->y; node->rect_w = box->w; node->rect_h = box->h;
    return box;
  }

  if (node->tag == "textarea") {
    box->kind = LayoutKind::Textarea;
    box->w = (st.width > 0) ? st.width : std::min(box_w, 420.0);
    box->h = (st.height > 0) ? st.height : 96.0;
    box->text = node->input_value;
    node->rect_x = box->x; node->rect_y = box->y; node->rect_w = box->w; node->rect_h = box->h;
    return box;
  }

  if (node->tag == "button") {
    box->kind = LayoutKind::Button;
    box->style.cursor_pointer = true;
    box->text = collapse_ws_str(node->text_content());
    if (box->text.empty()) box->text = "Button";
    auto [tw, th] = ctx.pango->measure(box->text, st, box_w);
    box->w = (st.width > 0) ? st.width : std::min(box_w, tw + std::max(28.0, st.pl + st.pr));
    box->h = (st.height > 0) ? st.height : std::max(36.0, th + std::max(14.0, st.pt + st.pb));
    node->rect_x = box->x; node->rect_y = box->y; node->rect_w = box->w; node->rect_h = box->h;
    return box;
  }

  if (node->tag == "select") {
    box->kind = LayoutKind::Select;
    box->style.cursor_pointer = true;
    std::string chosen = node->input_value;
    if (chosen.empty()) {
      for (const auto& c : node->children) {
        if (c->tag == "option") {
          std::string t = collapse_ws_str(c->text_content());
          if (!t.empty()) { chosen = t; if (c->has_attr("selected")) break; }
        }
      }
    }
    box->text = chosen.empty() ? "Select..." : chosen;
    box->w = (st.width > 0) ? st.width : std::min(box_w, 220.0);
    box->h = (st.height > 0) ? st.height : 36.0;
    node->rect_x = box->x; node->rect_y = box->y; node->rect_w = box->w; node->rect_h = box->h;
    return box;
  }

  double inner_x = bx + st.pl + st.border_l;
  double inner_y = by + st.pt + st.border_t;
  double inner_w = std::max(24.0, box_w - st.pl - st.pr - st.border_l - st.border_r);

  // ---------- 1. CSS GRID LAYOUT (`display: grid`) ----------
  if (st.display == DisplayMode::Grid) {
    box->kind = LayoutKind::Grid;
    std::vector<DomNodePtr> el_children;
    for (const auto& c : node->children) {
      if (c->type == DomNodeType::Element) el_children.push_back(c);
    }
    auto cols = resolve_grid_columns(st.grid_template_cols, inner_w, st.gap_x, static_cast<int>(el_children.size()));
    size_t ncols = std::max<size_t>(1, cols.size());
    double cur_y = inner_y;
    for (size_t idx = 0; idx < el_children.size(); idx += ncols) {
      double row_h = 0.0;
      double col_x = inner_x;
      std::vector<LayoutBoxPtr> row_boxes;
      for (size_t c = 0; c < ncols && idx + c < el_children.size(); ++c) {
        double cw = cols[c];
        if (auto cb = layout_node(el_children[idx + c], &st, col_x, cur_y, cw, href, ctx, depth + 1)) {
          row_h = std::max(row_h, cb->h + cb->style.mt + cb->style.mb);
          row_boxes.push_back(cb);
          box->children.push_back(cb);
        }
        col_x += cw + st.gap_x;
      }
      // Stretch equal-height grid cards in row
      for (auto& rb : row_boxes) {
        if (rb->style.height < 0 && row_h > rb->h) rb->h = row_h;
      }
      cur_y += row_h + st.gap_y;
    }
    double content_h = std::max(0.0, cur_y - inner_y - (el_children.empty() ? 0.0 : st.gap_y));
    box->h = (st.height > 0) ? st.height : std::max(st.min_height, content_h + st.pt + st.pb + st.border_t + st.border_b);
    node->rect_x = box->x; node->rect_y = box->y; node->rect_w = box->w; node->rect_h = box->h;
    if (st.position == PositionMode::Fixed) { box->is_fixed_or_sticky = true; ctx.fixed_overlays.push_back(box); }
    return box;
  }

  // ---------- 2. CSS FLEXBOX LAYOUT (`display: flex`) ----------
  if (st.display == DisplayMode::Flex) {
    box->kind = LayoutKind::Flex;
    bool is_row = (st.flex_dir == FlexDir::Row || st.flex_dir == FlexDir::RowReverse);
    std::vector<DomNodePtr> items;
    for (const auto& c : node->children) {
      if (c->type == DomNodeType::Element) items.push_back(c);
      else if (c->type == DomNodeType::Text && !collapse_ws_str(c->text).empty()) items.push_back(c);
    }
    if (!is_row) {
      // Column flex
      double cur_y = inner_y;
      for (size_t i = 0; i < items.size(); ++i) {
        if (auto cb = layout_node(items[i], &st, inner_x, cur_y, inner_w, href, ctx, depth + 1)) {
          cur_y = cb->y + cb->h + cb->style.mb + st.gap_y;
          box->children.push_back(cb);
        }
      }
      double content_h = std::max(0.0, cur_y - inner_y - (box->children.empty() ? 0.0 : st.gap_y));
      box->h = (st.height > 0) ? st.height : std::max(st.min_height, content_h + st.pt + st.pb + st.border_t + st.border_b);
    } else {
      // Row flex (with multi-line flex-wrap, flex-grow, justify-content & align-items!)
      double cur_y = inner_y;
      std::vector<LayoutBoxPtr> line;
      double line_w = 0.0;
      double total_flex_grow = 0.0;

      auto commit_line = [&]() {
        if (line.empty()) return;
        double gaps = st.gap_x * std::max(0, static_cast<int>(line.size()) - 1);
        double used = gaps;
        for (const auto& lb : line) used += lb->w + lb->style.ml + lb->style.mr;
        double extra = std::max(0.0, inner_w - used);
        if (total_flex_grow > 0.001 && extra > 1.0) {
          for (auto& lb : line) {
            if (lb->style.flex_grow > 0.0) {
              double add = extra * (lb->style.flex_grow / total_flex_grow);
              lb->w += add;
              if (lb->node) lb->node->rect_w = lb->w;
            }
          }
          extra = 0.0;
        }
        double start_x = inner_x;
        double extra_gap = 0.0;
        if (total_flex_grow <= 0.001 && extra > 0.5) {
          if (st.justify_content == AlignMode::Center) start_x = inner_x + extra * 0.5;
          else if (st.justify_content == AlignMode::End) start_x = inner_x + extra;
          else if (st.justify_content == AlignMode::SpaceBetween && line.size() > 1) extra_gap = extra / (line.size() - 1);
          else if (st.justify_content == AlignMode::SpaceAround) {
            extra_gap = extra / line.size();
            start_x = inner_x + extra_gap * 0.5;
          }
        }
        double line_h = 0.0;
        for (const auto& lb : line) line_h = std::max(line_h, lb->h + lb->style.mt + lb->style.mb);
        double cx = start_x;
        for (auto& lb : line) {
          double target_y = cur_y + lb->style.mt;
          if (st.align_items == AlignMode::Center) target_y = cur_y + (line_h - lb->h) * 0.5;
          else if (st.align_items == AlignMode::End) target_y = cur_y + (line_h - lb->h);
          shift_box_recursive(lb, (cx + lb->style.ml) - lb->x, target_y - lb->y);
          cx += lb->w + lb->style.ml + lb->style.mr + st.gap_x + extra_gap;
          box->children.push_back(lb);
        }
        cur_y += line_h + st.gap_y;
        line.clear();
        line_w = 0.0;
        total_flex_grow = 0.0;
      };

      // Pre-compute natural slot width when items don't wrap
      double default_item_w = (!st.flex_wrap && items.size() > 1)
                                  ? std::max(60.0, (inner_w - st.gap_x * (items.size() - 1)) / items.size())
                                  : inner_w;
      for (const auto& item : items) {
        ComputedStyle pre = (item->type == DomNodeType::Element)
                                ? compute_node_style(item, &st, *ctx.rules, ctx.vp_w, ctx.vp_h, ctx.base_url, ctx.dark_forced)
                                : st;
        if (pre.display == DisplayMode::None) continue;
        double item_avail = inner_w;
        if (pre.width > 0) item_avail = pre.width;
        else if (pre.width_pct > 0) item_avail = inner_w * (pre.width_pct / 100.0);
        else if (!st.flex_wrap && pre.flex_grow > 0) item_avail = default_item_w;
        else if (item->tag == "input") {
          std::string itype = to_lower_str(item->attr("type", "text"));
          if (itype == "hidden") continue;
          if (itype == "checkbox" || itype == "radio") {
            item_avail = 20.0;
          } else if (itype == "submit" || itype == "button" || itype == "reset") {
            std::string lbl = item->input_value.empty() ? (item->attr("value").empty() ? "Submit" : item->attr("value")) : item->input_value;
            auto [tw, _th] = ctx.pango->measure(lbl, pre, inner_w);
            item_avail = std::min(inner_w, std::max(64.0, tw + pre.pl + pre.pr + 28.0));
          } else {
            item_avail = std::min(inner_w, 280.0);
          }
        } else if (item->tag == "a" || item->tag == "button" || item->tag == "span") {
          auto [tw, _th] = ctx.pango->measure(collapse_ws_str(item->text_content()), pre, inner_w);
          item_avail = std::min(inner_w, std::max(44.0, tw + pre.pl + pre.pr + 28.0));
        } else if (!st.flex_wrap && items.size() > 1) {
          item_avail = default_item_w;
        }
        auto cb = layout_node(item, &st, inner_x, cur_y, item_avail, href, ctx, depth + 1);
        if (!cb) continue;
        double needed = cb->w + cb->style.ml + cb->style.mr + (line.empty() ? 0.0 : st.gap_x);
        if (st.flex_wrap && !line.empty() && line_w + needed > inner_w + 2.0) {
          commit_line();
        }
        line_w += cb->w + cb->style.ml + cb->style.mr + (line.empty() ? 0.0 : st.gap_x);
        total_flex_grow += cb->style.flex_grow;
        line.push_back(cb);
      }
      commit_line();
      double content_h = std::max(0.0, cur_y - inner_y - (box->children.empty() ? 0.0 : st.gap_y));
      box->h = (st.height > 0) ? st.height : std::max(st.min_height, content_h + st.pt + st.pb + st.border_t + st.border_b);
    }
    node->rect_x = box->x; node->rect_y = box->y; node->rect_w = box->w; node->rect_h = box->h;
    if (st.position == PositionMode::Fixed) { box->is_fixed_or_sticky = true; ctx.fixed_overlays.push_back(box); }
    return box;
  }

  // ---------- 3. HTML TABLE LAYOUT (`<table>`, `<tr>`, `<th>`, `<td>`) ----------
  if (st.display == DisplayMode::Table || node->tag == "table") {
    box->kind = LayoutKind::Table;
    std::vector<DomNodePtr> rows;
    auto collect_rows = [&](auto& self, const DomNodePtr& n) -> void {
      for (const auto& c : n->children) {
        if (c->type != DomNodeType::Element) continue;
        if (c->tag == "tr") rows.push_back(c);
        else if (c->tag == "thead" || c->tag == "tbody" || c->tag == "tfoot") self(self, c);
      }
    };
    collect_rows(collect_rows, node);
    size_t max_cols = 1;
    for (const auto& r : rows) {
      size_t cnt = 0;
      for (const auto& c : r->children) if (c->tag == "td" || c->tag == "th") cnt++;
      max_cols = std::max(max_cols, cnt);
    }
    double col_w = std::max(40.0, inner_w / static_cast<double>(max_cols));
    double cur_y = inner_y;
    for (const auto& r : rows) {
      double row_h = 28.0;
      double cx = inner_x;
      std::vector<LayoutBoxPtr> cells;
      for (const auto& c : r->children) {
        if (c->tag != "td" && c->tag != "th") continue;
        if (auto cb = layout_node(c, &st, cx, cur_y, col_w, href, ctx, depth + 1)) {
          cb->kind = LayoutKind::TableCell;
          cb->w = col_w;
          row_h = std::max(row_h, cb->h);
          cells.push_back(cb);
          box->children.push_back(cb);
        }
        cx += col_w;
      }
      for (auto& cb : cells) cb->h = row_h;
      cur_y += row_h;
    }
    box->h = std::max(st.min_height, (cur_y - inner_y) + st.pt + st.pb + st.border_t + st.border_b);
    node->rect_x = box->x; node->rect_y = box->y; node->rect_w = box->w; node->rect_h = box->h;
    return box;
  }

  // ---------- 4. STANDARD BLOCK / INLINE FLOW LAYOUT ----------
  double cur_y = inner_y;
  double inline_x = inner_x;
  double inline_line_h = 0.0;
  std::vector<LayoutBoxPtr> inline_line;

  auto flush_inline_line = [&]() {
    if (inline_line.empty()) return;
    double line_used = inline_x - inner_x;
    double offset_x = 0.0;
    if (st.text_align == TextAlign::Center && line_used < inner_w) offset_x = (inner_w - line_used) * 0.5;
    else if (st.text_align == TextAlign::Right && line_used < inner_w) offset_x = (inner_w - line_used);
    for (auto& ib : inline_line) {
      if (offset_x > 0.5) shift_box_recursive(ib, offset_x, 0.0);
      box->children.push_back(ib);
    }
    cur_y += inline_line_h;
    inline_x = inner_x;
    inline_line_h = 0.0;
    inline_line.clear();
  };

  // List-item bullet marker
  if (st.display == DisplayMode::ListItem) {
    auto bul = std::make_shared<LayoutBox>();
    bul->kind = LayoutKind::Text;
    bul->style = st;
    bul->text = "\xE2\x80\xA2 ";
    bul->x = inner_x - 14.0;
    bul->y = cur_y;
    bul->w = 14.0;
    bul->h = st.font_size * st.line_height;
    box->children.push_back(bul);
  }

  for (const auto& c : node->children) {
    if (c->type == DomNodeType::Text) {
      std::string txt = st.preformatted ? c->text : collapse_ws_str(c->text);
      if (txt.empty()) continue;
      double rem_w = std::max(40.0, (inner_x + inner_w) - inline_x);
      auto tb = layout_node(c, &st, inline_x, cur_y, rem_w, href, ctx, depth + 1);
      if (!tb) continue;
      if (!inline_line.empty() && inline_x + tb->w > inner_x + inner_w + 4.0) {
        flush_inline_line();
        tb = layout_node(c, &st, inner_x, cur_y, inner_w, href, ctx, depth + 1);
        if (!tb) continue;
      }
      inline_line.push_back(tb);
      inline_x += tb->w + 4.0;
      inline_line_h = std::max(inline_line_h, tb->h);
      if (tb->h > st.font_size * st.line_height * 1.45) {
        flush_inline_line();
      }
      continue;
    }

    ComputedStyle cst = compute_node_style(c, &st, *ctx.rules, ctx.vp_w, ctx.vp_h, ctx.base_url, ctx.dark_forced);
    if (cst.display == DisplayMode::None) continue;

    bool is_inline_like = (cst.display == DisplayMode::Inline || cst.display == DisplayMode::InlineBlock ||
                           c->tag == "a" || c->tag == "span" || c->tag == "strong" || c->tag == "b" ||
                           c->tag == "em" || c->tag == "i" || c->tag == "code" || c->tag == "button" ||
                           c->tag == "input" || c->tag == "select" || c->tag == "small" || c->tag == "label");
    if (c->tag == "br") {
      flush_inline_line();
      cur_y += st.font_size * 0.7;
      continue;
    }
    if (is_inline_like) {
      double rem_w = std::max(60.0, (inner_x + inner_w) - inline_x);
      auto cb = layout_node(c, &st, inline_x, cur_y, rem_w, href, ctx, depth + 1);
      if (!cb) continue;
      // Shrink-wrap inline elements to their children width
      if (cb->kind == LayoutKind::Block && !cb->children.empty() && cst.width < 0) {
        double max_r = cb->x;
        for (const auto& gc : cb->children) max_r = std::max(max_r, gc->x + gc->w);
        cb->w = std::max(8.0, (max_r - cb->x) + cb->style.pr + cb->style.border_r);
      }
      if (!inline_line.empty() && inline_x + cb->w > inner_x + inner_w + 4.0) {
        flush_inline_line();
        cb = layout_node(c, &st, inner_x, cur_y, inner_w, href, ctx, depth + 1);
        if (!cb) continue;
        if (cb->kind == LayoutKind::Block && !cb->children.empty() && cst.width < 0) {
          double max_r = cb->x;
          for (const auto& gc : cb->children) max_r = std::max(max_r, gc->x + gc->w);
          cb->w = std::max(8.0, (max_r - cb->x) + cb->style.pr + cb->style.border_r);
        }
      }
      inline_line.push_back(cb);
      inline_x += cb->w + cb->style.mr + 5.0;
      inline_line_h = std::max(inline_line_h, cb->h + cb->style.mt + cb->style.mb);
    } else {
      flush_inline_line();
      if (auto cb = layout_node(c, &st, inner_x, cur_y, inner_w, href, ctx, depth + 1)) {
        cur_y = std::max(cur_y, cb->y + cb->h + cb->style.mb);
        box->children.push_back(cb);
      }
    }
  }
  flush_inline_line();

  double content_h = std::max(0.0, cur_y - inner_y);
  box->h = (st.height > 0) ? st.height : std::max(st.min_height, content_h + st.pt + st.pb + st.border_t + st.border_b);
  if (st.max_height < 1e8 && st.overflow_hidden) box->h = std::min(box->h, st.max_height);

  node->rect_x = box->x; node->rect_y = box->y; node->rect_w = box->w; node->rect_h = box->h;
  if (st.position == PositionMode::Fixed) { box->is_fixed_or_sticky = true; ctx.fixed_overlays.push_back(box); }
  return box;
}

}  // namespace sira_engine
