// SPDX-License-Identifier: Apache-2.0
// sira_paint.h — SiraPaint™ 2.0 2x Retina HiDPI Cairo + Pango Compositor, Form Controls & Hit-Testing
// 100% Clean-Room Native C++20 · ZERO Chromium/Blink/WebKit/Gecko
#pragma once

#include "sira_layout.h"

#include <cairo/cairo.h>
#include <pango/pangocairo.h>

#include <algorithm>
#include <cmath>
#include <string>
#include <vector>

namespace sira_engine {

inline void cairo_rounded_rect(cairo_t* cr, double x, double y, double w, double h, double r) {
  if (w <= 0 || h <= 0) return;
  r = std::min(r, std::min(w, h) * 0.5);
  if (r <= 0.5) {
    cairo_rectangle(cr, x, y, w, h);
    return;
  }
  const double deg = M_PI / 180.0;
  cairo_new_sub_path(cr);
  cairo_arc(cr, x + w - r, y + r, r, -90 * deg, 0 * deg);
  cairo_arc(cr, x + w - r, y + h - r, r, 0 * deg, 90 * deg);
  cairo_arc(cr, x + r, y + h - r, r, 90 * deg, 180 * deg);
  cairo_arc(cr, x + r, y + r, r, 180 * deg, 270 * deg);
  cairo_close_path(cr);
}

struct PaintOptions {
  double scroll_y{0.0};
  double zoom{1.0};
  double vp_w{1280.0};
  double vp_h{800.0};
  double doc_h{800.0};
  double scale{2.0};
  bool dark_forced{false};
  std::string find_query;
  const DomNode* focused_node{nullptr};
  const DomNode* hovered_node{nullptr};
  SiraImageCache* img_cache{nullptr};
  bool caret_visible{true};
};

inline void paint_image_fitted(cairo_t* cr, const DecodedImagePtr& img, double x, double y, double w, double h, double radius, bool cover) {
  if (!img || !img->surface || img->width <= 0 || img->height <= 0) return;
  cairo_save(cr);
  cairo_rounded_rect(cr, x, y, w, h, radius);
  cairo_clip(cr);
  double sx = w / static_cast<double>(img->width);
  double sy = h / static_cast<double>(img->height);
  double sc = cover ? std::max(sx, sy) : std::min(sx, sy);
  double dw = img->width * sc;
  double dh = img->height * sc;
  double ox = x + (w - dw) * 0.5;
  double oy = y + (h - dh) * 0.5;
  cairo_translate(cr, ox, oy);
  cairo_scale(cr, sc, sc);
  cairo_set_source_surface(cr, img->surface, 0, 0);
  cairo_pattern_set_filter(cairo_get_source(cr), CAIRO_FILTER_BILINEAR);
  cairo_paint(cr);
  cairo_restore(cr);
}

inline void paint_box_recursive(cairo_t* cr, const LayoutBoxPtr& b, const PaintOptions& opt, bool fixed_pass = false) {
  if (!b) return;
  if (!fixed_pass && b->is_fixed_or_sticky) return;  // drawn on top in fixed_pass!

  double sy = fixed_pass ? 0.0 : opt.scroll_y;
  double vy = b->y - sy;
  double vh = opt.vp_h / std::max(0.3, opt.zoom);

  // Fast viewport culling — skip subtrees completely outside visible scroll window!
  if (!fixed_pass && (vy + b->h < -120.0 || vy > vh + 120.0)) return;
  if (b->style.opacity <= 0.01) return;

  const ComputedStyle& st = b->style;
  double bx = b->x, by = vy, bw = b->w, bh = b->h;

  // 1. Soft drop shadow
  if (st.has_shadow && bw > 10 && bh > 10) {
    cairo_save(cr);
    cairo_rounded_rect(cr, bx + 1.5, by + 5.0, bw, bh, st.border_radius);
    cairo_set_source_rgba(cr, 0.02, 0.07, 0.18, 0.10 * st.opacity);
    cairo_fill(cr);
    cairo_restore(cr);
  }

  // 2. Background fill (linear-gradient, solid color, or background-image)
  if (st.bg_gradient.valid && st.bg_gradient.stops.size() >= 2) {
    cairo_save(cr);
    cairo_rounded_rect(cr, bx, by, bw, bh, st.border_radius);
    double rad = (st.bg_gradient.angle_deg - 90.0) * M_PI / 180.0;
    double dx = std::cos(rad) * bw * 0.5;
    double dy = std::sin(rad) * bh * 0.5;
    double cx = bx + bw * 0.5, cy = by + bh * 0.5;
    cairo_pattern_t* pat = cairo_pattern_create_linear(cx - dx, cy - dy, cx + dx, cy + dy);
    for (size_t i = 0; i < st.bg_gradient.stops.size(); ++i) {
      double off = static_cast<double>(i) / static_cast<double>(st.bg_gradient.stops.size() - 1);
      const auto& c = st.bg_gradient.stops[i];
      cairo_pattern_add_color_stop_rgba(pat, off, c.r, c.g, c.b, c.a * st.opacity);
    }
    cairo_set_source(cr, pat);
    cairo_fill(cr);
    cairo_pattern_destroy(pat);
    cairo_restore(cr);
  } else if (st.bg_color.set && st.bg_color.a > 0.005) {
    cairo_save(cr);
    cairo_rounded_rect(cr, bx, by, bw, bh, st.border_radius);
    cairo_set_source_rgba(cr, st.bg_color.r, st.bg_color.g, st.bg_color.b, st.bg_color.a * st.opacity);
    cairo_fill(cr);
    cairo_restore(cr);
  }
  if (!st.bg_image_url.empty() && opt.img_cache) {
    if (auto di = opt.img_cache->get_if_ready(st.bg_image_url)) {
      if (!di->failed) paint_image_fitted(cr, di, bx, by, bw, bh, st.border_radius, true);
    }
  }

  // 3. Borders
  if (st.border_w > 0.2 && bw > 2 && bh > 2) {
    cairo_save(cr);
    cairo_rounded_rect(cr, bx + 0.5, by + 0.5, bw - 1.0, bh - 1.0, st.border_radius);
    double r = st.border_color.set ? st.border_color.r : 0.80;
    double g = st.border_color.set ? st.border_color.g : 0.84;
    double bl = st.border_color.set ? st.border_color.b : 0.90;
    double a = st.border_color.set ? st.border_color.a : 1.0;
    cairo_set_source_rgba(cr, r, g, bl, a * st.opacity);
    cairo_set_line_width(cr, std::min(4.0, st.border_w));
    cairo_stroke(cr);
    cairo_restore(cr);
  } else {
    auto draw_edge = [&](double x1, double y1, double x2, double y2, double ew) {
      if (ew <= 0.1) return;
      cairo_save(cr);
      cairo_set_source_rgba(cr, st.border_color.r, st.border_color.g, st.border_color.b,
                            (st.border_color.set ? st.border_color.a : 0.85) * st.opacity);
      cairo_set_line_width(cr, ew);
      cairo_move_to(cr, x1, y1);
      cairo_line_to(cr, x2, y2);
      cairo_stroke(cr);
      cairo_restore(cr);
    };
    draw_edge(bx, by, bx + bw, by, st.border_t);
    draw_edge(bx, by + bh, bx + bw, by + bh, st.border_b);
    draw_edge(bx, by, bx, by + bh, st.border_l);
    draw_edge(bx + bw, by, bx + bw, by + bh, st.border_r);
  }

  // 4. Kind-specific content rendering
  if (b->kind == LayoutKind::Hr) {
    cairo_save(cr);
    cairo_set_source_rgba(cr, 0.82, 0.86, 0.92, 0.9);
    cairo_rectangle(cr, bx, by, bw, std::max(1.0, bh));
    cairo_fill(cr);
    cairo_restore(cr);
    return;
  }

  if (b->kind == LayoutKind::Image) {
    DecodedImagePtr di = (opt.img_cache && !b->img_url.empty()) ? opt.img_cache->get_if_ready(b->img_url) : nullptr;
    if (di && !di->failed && di->surface) {
      paint_image_fitted(cr, di, bx, by, bw, bh, st.border_radius, st.object_cover);
    } else {
      // Subtle sovereign glass placeholder while image decodes asynchronously
      cairo_save(cr);
      cairo_rounded_rect(cr, bx, by, bw, bh, std::max(6.0, st.border_radius));
      cairo_set_source_rgba(cr, 0.88, 0.92, 0.97, 0.65);
      cairo_fill(cr);
      cairo_restore(cr);
    }
    return;
  }

  if (b->kind == LayoutKind::Input || b->kind == LayoutKind::Textarea || b->kind == LayoutKind::Select) {
    bool is_focused = (b->node && opt.focused_node == b->node.get());
    std::string itype = b->node ? to_lower_str(b->node->attr("type", "text")) : "text";

    if (b->kind == LayoutKind::Input && (itype == "checkbox" || itype == "radio")) {
      bool chk = b->node && b->node->checked;
      cairo_save(cr);
      cairo_rounded_rect(cr, bx + 1, by + 1, 18, 18, itype == "radio" ? 9.0 : 4.0);
      if (chk) cairo_set_source_rgba(cr, 0.0, 0.32, 1.0, 1.0);
      else cairo_set_source_rgba(cr, 1.0, 1.0, 1.0, 1.0);
      cairo_fill_preserve(cr);
      cairo_set_source_rgba(cr, chk ? 0.0 : 0.58, chk ? 0.32 : 0.64, chk ? 1.0 : 0.72, 1.0);
      cairo_set_line_width(cr, 1.5);
      cairo_stroke(cr);
      if (chk) {
        cairo_set_source_rgba(cr, 1, 1, 1, 1);
        cairo_set_line_width(cr, 2.0);
        cairo_move_to(cr, bx + 5, by + 10);
        cairo_line_to(cr, bx + 8.5, by + 13.5);
        cairo_line_to(cr, bx + 15, by + 6.5);
        cairo_stroke(cr);
      }
      cairo_restore(cr);
      return;
    }

    // Standard text input / textarea / select box
    cairo_save(cr);
    cairo_rounded_rect(cr, bx, by, bw, bh, std::max(6.0, st.border_radius));
    if (!st.bg_color.set) {
      if (opt.dark_forced) cairo_set_source_rgba(cr, 0.12, 0.16, 0.24, 1.0);
      else cairo_set_source_rgba(cr, 1.0, 1.0, 1.0, 1.0);
      cairo_fill_preserve(cr);
    }
    if (is_focused) {
      cairo_set_source_rgba(cr, 0.0, 0.38, 1.0, 1.0);
      cairo_set_line_width(cr, 2.0);
    } else {
      cairo_set_source_rgba(cr, 0.72, 0.78, 0.86, 1.0);
      cairo_set_line_width(cr, 1.2);
    }
    cairo_stroke(cr);

    // Render value or placeholder
    std::string raw_v = b->node ? b->node->input_value : b->text;
    bool is_placeholder = raw_v.empty();
    std::string shown = is_placeholder ? (b->node ? b->node->attr("placeholder") : "") : raw_v;
    if (!is_placeholder && itype == "password") shown = std::string(shown.size(), '*');

    cairo_rectangle(cr, bx + 6, by + 2, std::max(8.0, bw - 12), std::max(8.0, bh - 4));
    cairo_clip(cr);

    PangoLayout* lay = pango_cairo_create_layout(cr);
    PangoFontDescription* fd = PangoMeasurer::make_font_desc(st);
    pango_layout_set_font_description(lay, fd);
    if (b->kind == LayoutKind::Textarea) {
      pango_layout_set_width(lay, static_cast<int>(std::max(20.0, bw - 16) * PANGO_SCALE));
      pango_layout_set_wrap(lay, PANGO_WRAP_WORD_CHAR);
    }
    pango_layout_set_text(lay, shown.c_str(), static_cast<int>(shown.size()));
    int tw = 0, th = 0;
    pango_layout_get_pixel_size(lay, &tw, &th);
    double ty = (b->kind == LayoutKind::Textarea) ? (by + 8.0) : (by + (bh - th) * 0.5);
    cairo_move_to(cr, bx + 10.0, ty);
    if (is_placeholder) cairo_set_source_rgba(cr, 0.55, 0.61, 0.69, 1.0);
    else cairo_set_source_rgba(cr, st.color.r, st.color.g, st.color.b, 1.0);
    pango_cairo_show_layout(cr, lay);

    // Blinking text caret when focused
    if (is_focused && opt.caret_visible) {
      double cx = bx + 10.0 + (is_placeholder ? 0.0 : static_cast<double>(tw));
      cairo_set_source_rgba(cr, 0.0, 0.38, 1.0, 1.0);
      cairo_set_line_width(cr, 1.8);
      cairo_move_to(cr, cx, ty);
      cairo_line_to(cr, cx, ty + std::max(16.0, st.font_size * 1.2));
      cairo_stroke(cr);
    }
    pango_font_description_free(fd);
    g_object_unref(lay);
    cairo_restore(cr);
    return;
  }

  if (b->kind == LayoutKind::Button) {
    cairo_save(cr);
    PangoLayout* lay = pango_cairo_create_layout(cr);
    PangoFontDescription* fd = PangoMeasurer::make_font_desc(st);
    pango_layout_set_font_description(lay, fd);
    pango_layout_set_text(lay, b->text.c_str(), static_cast<int>(b->text.size()));
    int tw = 0, th = 0;
    pango_layout_get_pixel_size(lay, &tw, &th);
    cairo_move_to(cr, bx + (bw - tw) * 0.5, by + (bh - th) * 0.5);
    cairo_set_source_rgba(cr, st.color.r, st.color.g, st.color.b, st.color.a * st.opacity);
    pango_cairo_show_layout(cr, lay);
    pango_font_description_free(fd);
    g_object_unref(lay);
    cairo_restore(cr);
    return;
  }

  if (b->kind == LayoutKind::Text && !b->text.empty()) {
    cairo_save(cr);
    // Find-in-page yellow highlight!
    if (!opt.find_query.empty() && to_lower_str(b->text).find(to_lower_str(opt.find_query)) != std::string::npos) {
      cairo_rounded_rect(cr, bx - 2, by - 1, bw + 4, bh + 2, 4.0);
      cairo_set_source_rgba(cr, 0.99, 0.88, 0.28, 0.85);
      cairo_fill(cr);
    }
    PangoLayout* lay = pango_cairo_create_layout(cr);
    PangoFontDescription* fd = PangoMeasurer::make_font_desc(st);
    pango_layout_set_font_description(lay, fd);
    pango_layout_set_width(lay, static_cast<int>(std::max(20.0, bw + 4.0) * PANGO_SCALE));
    pango_layout_set_wrap(lay, PANGO_WRAP_WORD_CHAR);
    pango_layout_set_spacing(lay, static_cast<int>(std::max(0.0, (st.line_height - 1.15) * st.font_size) * PANGO_SCALE));
    if (st.text_align == TextAlign::Center) pango_layout_set_alignment(lay, PANGO_ALIGN_CENTER);
    else if (st.text_align == TextAlign::Right) pango_layout_set_alignment(lay, PANGO_ALIGN_RIGHT);
    if (st.underline || !b->href.empty()) {
      PangoAttrList* al = pango_attr_list_new();
      pango_attr_list_insert(al, pango_attr_underline_new(PANGO_UNDERLINE_SINGLE));
      pango_layout_set_attributes(lay, al);
      pango_attr_list_unref(al);
    }
    pango_layout_set_text(lay, b->text.c_str(), static_cast<int>(b->text.size()));
    cairo_move_to(cr, bx, by);
    cairo_set_source_rgba(cr, st.color.r, st.color.g, st.color.b, st.color.a * st.opacity);
    pango_cairo_show_layout(cr, lay);
    pango_font_description_free(fd);
    g_object_unref(lay);
    cairo_restore(cr);
    return;
  }

  // 5. Paint children (with overflow clip if border_radius or overflow:hidden)
  bool need_clip = st.overflow_hidden && bw > 4 && bh > 4;
  if (need_clip) {
    cairo_save(cr);
    cairo_rounded_rect(cr, bx, by, bw, bh, st.border_radius);
    cairo_clip(cr);
  }
  for (const auto& c : b->children) paint_box_recursive(cr, c, opt, fixed_pass);
  if (need_clip) cairo_restore(cr);
}

inline void paint_document(cairo_t* cr,
                           const LayoutBoxPtr& root,
                           const std::vector<LayoutBoxPtr>& fixed_overlays,
                           const PaintOptions& opt) {
  cairo_save(cr);
  // Crisp base canvas background
  if (opt.dark_forced) cairo_set_source_rgb(cr, 0.06, 0.08, 0.12);
  else cairo_set_source_rgb(cr, 1.0, 1.0, 1.0);
  cairo_paint(cr);

  double total_scale = std::max(0.5, opt.scale * opt.zoom);
  cairo_scale(cr, total_scale, total_scale);

  if (root) paint_box_recursive(cr, root, opt, false);
  for (const auto& fo : fixed_overlays) paint_box_recursive(cr, fo, opt, true);
  cairo_restore(cr);

  // Subtle macOS-style overlay scrollbar on right edge
  double vis_h = opt.vp_h / std::max(0.3, opt.zoom);
  if (opt.doc_h > vis_h + 4.0) {
    double track_h = opt.vp_h * opt.scale - 12.0;
    double thumb_h = std::max(36.0, track_h * (vis_h / opt.doc_h));
    double max_scroll = std::max(1.0, opt.doc_h - vis_h);
    double frac = std::clamp(opt.scroll_y / max_scroll, 0.0, 1.0);
    double thumb_y = 6.0 + frac * (track_h - thumb_h);
    double thumb_x = opt.vp_w * opt.scale - 10.0 * opt.scale * 0.5 - 4.0;
    cairo_save(cr);
    cairo_rounded_rect(cr, thumb_x, thumb_y, 6.0, thumb_h, 3.0);
    cairo_set_source_rgba(cr, 0.45, 0.52, 0.62, 0.45);
    cairo_fill(cr);
    cairo_restore(cr);
  }
}

// Deepest hit-test in document coordinates (checks fixed overlays first, then flow tree back-to-front!)
inline LayoutBoxPtr hit_test_box(const LayoutBoxPtr& b, double doc_x, double doc_y) {
  if (!b) return nullptr;
  if (doc_x < b->x || doc_x > b->x + b->w || doc_y < b->y || doc_y > b->y + b->h) return nullptr;
  for (auto it = b->children.rbegin(); it != b->children.rend(); ++it) {
    if (auto hit = hit_test_box(*it, doc_x, doc_y)) return hit;
  }
  return b;
}

inline LayoutBoxPtr hit_test_document(const LayoutBoxPtr& root,
                                      const std::vector<LayoutBoxPtr>& fixed_overlays,
                                      double vp_x, double vp_y, double scroll_y, double zoom) {
  double lx = vp_x / std::max(0.3, zoom);
  double ly = vp_y / std::max(0.3, zoom);
  for (auto it = fixed_overlays.rbegin(); it != fixed_overlays.rend(); ++it) {
    if (auto h = hit_test_box(*it, lx, ly)) return h;
  }
  return hit_test_box(root, lx, ly + scroll_y);
}

// Collect all text occurrences matching query (case-insensitive) for Find-in-Page
inline int count_find_matches(const LayoutBoxPtr& b, const std::string& query_low, std::vector<double>& match_ys) {
  if (!b || query_low.empty()) return 0;
  int cnt = 0;
  if (b->kind == LayoutKind::Text && !b->text.empty()) {
    if (to_lower_str(b->text).find(query_low) != std::string::npos) {
      cnt++;
      match_ys.push_back(b->y);
    }
  }
  for (const auto& c : b->children) cnt += count_find_matches(c, query_low, match_ys);
  return cnt;
}

}  // namespace sira_engine
