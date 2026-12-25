// SPDX-License-Identifier: Apache-2.0
// sira_dom.h — SiraDOM™ 2.0 HTML5 Tokenizer, Live Mutable DOM Tree & W3C CSS Selector Engine
// 100% Clean-Room Native C++20 · ZERO Chromium/Blink/WebKit/Gecko
#pragma once

#include "sira_net.h"

#include <algorithm>
#include <cctype>
#include <memory>
#include <sstream>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>

namespace sira_engine {

inline std::string decode_html_entities(const std::string& in) {
  std::string out;
  out.reserve(in.size());
  for (size_t i = 0; i < in.size(); ++i) {
    if (in[i] == '&') {
      size_t semi = in.find(';', i + 1);
      if (semi != std::string::npos && semi - i <= 12) {
        std::string ent = in.substr(i + 1, semi - i - 1);
        std::string rep;
        if (ent == "amp") rep = "&";
        else if (ent == "lt") rep = "<";
        else if (ent == "gt") rep = ">";
        else if (ent == "quot") rep = "\"";
        else if (ent == "apos" || ent == "#39" || ent == "#x27") rep = "'";
        else if (ent == "nbsp") rep = " ";
        else if (ent == "mdash") rep = "\xE2\x80\x94";
        else if (ent == "ndash") rep = "\xE2\x80\x93";
        else if (ent == "copy") rep = "\xC2\xA9";
        else if (ent == "reg") rep = "\xC2\xAE";
        else if (ent == "trade") rep = "\xE2\x84\xA2";
        else if (ent == "middot") rep = "\xC2\xB7";
        else if (ent == "bull") rep = "\xE2\x80\xA2";
        else if (ent == "hellip") rep = "\xE2\x80\xA6";
        else if (ent == "rarr") rep = "\xE2\x86\x92";
        else if (ent == "larr") rep = "\xE2\x86\x90";
        else if (ent == "laquo") rep = "\xC2\xAB";
        else if (ent == "raquo") rep = "\xC2\xBB";
        else if (ent == "times") rep = "\xC3\x97";
        else if (ent == "check") rep = "\xE2\x9C\x93";
        else if (ent == "euro") rep = "\xE2\x82\xAC";
        else if (ent == "pound") rep = "\xC2\xA3";
        else if (!ent.empty() && ent[0] == '#') {
          uint32_t cp = 0;
          try {
            if (ent.size() > 1 && (ent[1] == 'x' || ent[1] == 'X')) {
              cp = static_cast<uint32_t>(std::stoul(ent.substr(2), nullptr, 16));
            } else {
              cp = static_cast<uint32_t>(std::stoul(ent.substr(1), nullptr, 10));
            }
          } catch (...) { cp = 0; }
          if (cp > 0 && cp < 0x80) {
            rep.push_back(static_cast<char>(cp));
          } else if (cp >= 0x80 && cp < 0x800) {
            rep.push_back(static_cast<char>(0xC0 | (cp >> 6)));
            rep.push_back(static_cast<char>(0x80 | (cp & 0x3F)));
          } else if (cp >= 0x800 && cp < 0x10000) {
            rep.push_back(static_cast<char>(0xE0 | (cp >> 12)));
            rep.push_back(static_cast<char>(0x80 | ((cp >> 6) & 0x3F)));
            rep.push_back(static_cast<char>(0x80 | (cp & 0x3F)));
          } else if (cp >= 0x10000 && cp <= 0x10FFFF) {
            rep.push_back(static_cast<char>(0xF0 | (cp >> 18)));
            rep.push_back(static_cast<char>(0x80 | ((cp >> 12) & 0x3F)));
            rep.push_back(static_cast<char>(0x80 | ((cp >> 6) & 0x3F)));
            rep.push_back(static_cast<char>(0x80 | (cp & 0x3F)));
          }
        }
        if (!rep.empty()) {
          out += rep;
          i = semi;
          continue;
        }
      }
    }
    out.push_back(in[i]);
  }
  return out;
}

enum class DomNodeType { Document, Element, Text };

struct DomNode : public std::enable_shared_from_this<DomNode> {
  DomNodeType type{DomNodeType::Element};
  std::string tag;   // lowercase tag name
  std::string text;  // for Text nodes
  std::unordered_map<std::string, std::string> attrs;
  std::vector<std::string> classes;
  std::unordered_map<std::string, std::string> js_inline_style;  // live JS style mutations
  std::weak_ptr<DomNode> parent;
  std::vector<std::shared_ptr<DomNode>> children;

  // Interactive form / UI state
  std::string input_value;
  bool checked{false};
  bool hovered{false};
  bool focused{false};
  size_t caret_pos{0};

  // Cached layout box rect (updated by SiraLayout™ 2.0 for getBoundingClientRect)
  double rect_x{0}, rect_y{0}, rect_w{0}, rect_h{0};

  std::string attr(const std::string& k, const std::string& def = "") const {
    auto it = attrs.find(to_lower_str(k));
    return it == attrs.end() ? def : it->second;
  }

  bool has_attr(const std::string& k) const {
    return attrs.find(to_lower_str(k)) != attrs.end();
  }

  void set_attr(const std::string& k, const std::string& v) {
    std::string lk = to_lower_str(k);
    attrs[lk] = v;
    if (lk == "class") rebuild_classes(v);
    if (lk == "value") input_value = v;
    if (lk == "checked") checked = true;
  }

  void remove_attr(const std::string& k) {
    std::string lk = to_lower_str(k);
    attrs.erase(lk);
    if (lk == "class") classes.clear();
    if (lk == "checked") checked = false;
  }

  void rebuild_classes(const std::string& cls_str) {
    classes.clear();
    std::stringstream ss(cls_str);
    std::string tok;
    while (ss >> tok) classes.push_back(tok);
  }

  bool has_class(const std::string& c) const {
    return std::find(classes.begin(), classes.end(), c) != classes.end();
  }

  void add_class(const std::string& c) {
    if (!c.empty() && !has_class(c)) {
      classes.push_back(c);
      sync_class_attr();
    }
  }

  void remove_class(const std::string& c) {
    auto it = std::remove(classes.begin(), classes.end(), c);
    if (it != classes.end()) {
      classes.erase(it, classes.end());
      sync_class_attr();
    }
  }

  bool toggle_class(const std::string& c) {
    if (has_class(c)) { remove_class(c); return false; }
    add_class(c);
    return true;
  }

  void sync_class_attr() {
    std::string s;
    for (size_t i = 0; i < classes.size(); ++i) {
      if (i > 0) s += ' ';
      s += classes[i];
    }
    attrs["class"] = s;
  }

  std::string id() const { return attr("id"); }

  void append_child(const std::shared_ptr<DomNode>& ch) {
    if (!ch) return;
    if (auto old_p = ch->parent.lock()) {
      auto& sibs = old_p->children;
      sibs.erase(std::remove(sibs.begin(), sibs.end(), ch), sibs.end());
    }
    ch->parent = weak_from_this();
    children.push_back(ch);
  }

  void remove_child(const std::shared_ptr<DomNode>& ch) {
    if (!ch) return;
    children.erase(std::remove(children.begin(), children.end(), ch), children.end());
    ch->parent.reset();
  }

  std::string text_content() const {
    if (type == DomNodeType::Text) return text;
    if (tag == "script" || tag == "style" || tag == "noscript") return "";
    std::string out;
    for (const auto& c : children) out += c->text_content();
    return out;
  }

  void set_text_content(const std::string& t) {
    children.clear();
    auto tn = std::make_shared<DomNode>();
    tn->type = DomNodeType::Text;
    tn->text = t;
    append_child(tn);
  }

  int element_index_in_parent() const {
    auto p = parent.lock();
    if (!p) return 0;
    int idx = 0;
    for (const auto& c : p->children) {
      if (c->type != DomNodeType::Element) continue;
      if (c.get() == this) return idx;
      idx++;
    }
    return 0;
  }

  int element_sibling_count() const {
    auto p = parent.lock();
    if (!p) return 1;
    int cnt = 0;
    for (const auto& c : p->children) {
      if (c->type == DomNodeType::Element) cnt++;
    }
    return cnt;
  }
};

using DomNodePtr = std::shared_ptr<DomNode>;

inline bool is_void_html_tag(const std::string& t) {
  static const std::unordered_set<std::string> kVoid = {
      "area", "base", "br", "col", "embed", "hr", "img", "input",
      "link", "meta", "param", "source", "track", "wbr"
  };
  return kVoid.count(t) > 0;
}

inline bool is_raw_text_tag(const std::string& t) {
  return t == "script" || t == "style" || t == "title" || t == "textarea";
}

// Parse HTML5 document or fragment into live mutable DomNode tree
inline DomNodePtr parse_html_fragment(const std::string& html, size_t* out_node_count = nullptr) {
  auto root = std::make_shared<DomNode>();
  root->type = DomNodeType::Document;
  root->tag = "#document";
  std::vector<DomNodePtr> stack{root};
  size_t node_count = 1;
  const size_t n = html.size();
  size_t i = 0;

  auto push_text = [&](const std::string& raw) {
    if (raw.empty()) return;
    std::string dec = decode_html_entities(raw);
    if (dec.empty()) return;
    auto tn = std::make_shared<DomNode>();
    tn->type = DomNodeType::Text;
    tn->text = std::move(dec);
    stack.back()->append_child(tn);
    node_count++;
  };

  while (i < n) {
    if (html[i] != '<') {
      size_t nxt = html.find('<', i);
      if (nxt == std::string::npos) nxt = n;
      push_text(html.substr(i, nxt - i));
      i = nxt;
      continue;
    }

    // Comment <!-- ... -->
    if (i + 3 < n && html.compare(i, 4, "<!--") == 0) {
      size_t end = html.find("-->", i + 4);
      i = (end == std::string::npos) ? n : end + 3;
      continue;
    }
    // DOCTYPE / processing instruction <! ... > or <? ... >
    if (i + 1 < n && (html[i + 1] == '!' || html[i + 1] == '?')) {
      size_t end = html.find('>', i + 2);
      i = (end == std::string::npos) ? n : end + 1;
      continue;
    }

    // Closing tag </tag>
    if (i + 1 < n && html[i + 1] == '/') {
      size_t end = html.find('>', i + 2);
      std::string close_tag = to_lower_str(trim_str(html.substr(i + 2, (end == std::string::npos ? n : end) - (i + 2))));
      // Pop up to matching tag (bounded to protect against malformed HTML)
      for (size_t k = stack.size(); k > 1; --k) {
        if (stack[k - 1]->tag == close_tag) {
          stack.resize(k - 1);
          break;
        }
      }
      i = (end == std::string::npos) ? n : end + 1;
      continue;
    }

    // Opening tag <tag attr="val" ...>
    size_t p = i + 1;
    while (p < n && (std::isalnum(static_cast<unsigned char>(html[p])) || html[p] == '-' || html[p] == ':' || html[p] == '_')) {
      ++p;
    }
    if (p == i + 1) {
      push_text("<");
      ++i;
      continue;
    }
    std::string tag = to_lower_str(html.substr(i + 1, p - (i + 1)));

    auto el = std::make_shared<DomNode>();
    el->type = DomNodeType::Element;
    el->tag = tag;

    bool self_close = false;
    while (p < n) {
      while (p < n && std::isspace(static_cast<unsigned char>(html[p]))) ++p;
      if (p >= n) break;
      if (html[p] == '>') { ++p; break; }
      if (html[p] == '/' && p + 1 < n && html[p + 1] == '>') { self_close = true; p += 2; break; }
      if (html[p] == '/') { ++p; continue; }

      size_t ks = p;
      while (p < n && !std::isspace(static_cast<unsigned char>(html[p])) && html[p] != '=' && html[p] != '>' && html[p] != '/') ++p;
      std::string k = to_lower_str(html.substr(ks, p - ks));
      std::string v;
      while (p < n && std::isspace(static_cast<unsigned char>(html[p]))) ++p;
      if (p < n && html[p] == '=') {
        ++p;
        while (p < n && std::isspace(static_cast<unsigned char>(html[p]))) ++p;
        if (p < n && (html[p] == '"' || html[p] == '\'')) {
          char q = html[p++];
          size_t vs = p;
          while (p < n && html[p] != q) ++p;
          v = decode_html_entities(html.substr(vs, p - vs));
          if (p < n && html[p] == q) ++p;
        } else {
          size_t vs = p;
          while (p < n && !std::isspace(static_cast<unsigned char>(html[p])) && html[p] != '>') ++p;
          v = decode_html_entities(html.substr(vs, p - vs));
        }
      }
      if (!k.empty()) el->set_attr(k, v);
    }

    // Auto-close implicit HTML5 tags (e.g. <p> inside <p>, <li> inside <li>, <td> inside <td>)
    if (stack.size() > 1) {
      const std::string& cur = stack.back()->tag;
      if ((tag == "p" && cur == "p") || (tag == "li" && cur == "li") ||
          (tag == "dt" && (cur == "dt" || cur == "dd")) ||
          (tag == "dd" && (cur == "dt" || cur == "dd")) ||
          (tag == "option" && cur == "option") ||
          ((tag == "td" || tag == "th") && (cur == "td" || cur == "th")) ||
          (tag == "tr" && (cur == "tr" || cur == "td" || cur == "th"))) {
        stack.pop_back();
        if (tag == "tr" && stack.size() > 1 && stack.back()->tag == "tr") stack.pop_back();
      }
    }

    stack.back()->append_child(el);
    node_count++;

    if (is_raw_text_tag(tag) && !self_close) {
      std::string close_pat = "</" + tag;
      size_t scan = p;
      size_t end_raw = std::string::npos;
      while (scan < n) {
        size_t pos = html.find("</", scan);
        if (pos == std::string::npos) break;
        if (pos + close_pat.size() <= n) {
          std::string cand = to_lower_str(html.substr(pos, close_pat.size()));
          if (cand == close_pat) {
            size_t after = pos + close_pat.size();
            if (after < n && (html[after] == '>' || std::isspace(static_cast<unsigned char>(html[after])))) {
              end_raw = pos;
              break;
            }
          }
        }
        scan = pos + 2;
      }
      if (end_raw == std::string::npos) {
        auto tn = std::make_shared<DomNode>();
        tn->type = DomNodeType::Text;
        tn->text = (tag == "title" || tag == "textarea") ? decode_html_entities(html.substr(p)) : html.substr(p);
        el->append_child(tn);
        if (tag == "textarea") el->input_value = tn->text;
        i = n;
      } else {
        std::string raw_txt = html.substr(p, end_raw - p);
        auto tn = std::make_shared<DomNode>();
        tn->type = DomNodeType::Text;
        tn->text = (tag == "title" || tag == "textarea") ? decode_html_entities(raw_txt) : raw_txt;
        el->append_child(tn);
        if (tag == "textarea") el->input_value = tn->text;
        size_t gt = html.find('>', end_raw + close_pat.size());
        i = (gt == std::string::npos) ? n : gt + 1;
      }
      continue;
    }

    if (!self_close && !is_void_html_tag(tag) && stack.size() < 200) {
      stack.push_back(el);
    }
    i = p;
  }

  if (out_node_count) *out_node_count = node_count;
  return root;
}

// ---------- W3C CSS Selector Matcher & Specificity ----------
struct SelectorSpecificity {
  int a{0};  // #id count
  int b{0};  // .class / [attr] / :pseudo count
  int c{0};  // tag count
  int score() const { return a * 10000 + b * 100 + c; }
};

struct SimpleSelector {
  std::string tag;  // "" or "*" means any
  std::string id;
  std::vector<std::string> classes;
  std::vector<std::pair<std::string, std::string>> attrs;  // {name, expected_val (empty = presence)}
  std::vector<std::string> pseudos;
  std::string not_sel;
};

struct ComplexSelector {
  // Ordered left-to-right; combinators[i] sits between parts[i] and parts[i+1] (' ' or '>' or '+')
  std::vector<SimpleSelector> parts;
  std::vector<char> combinators;
  SelectorSpecificity spec;
  bool valid{false};
};

inline bool parse_simple_selector(const std::string& raw, SimpleSelector& out, SelectorSpecificity& spec) {
  std::string s = trim_str(raw);
  if (s.empty()) return false;
  size_t i = 0, n = s.size();
  while (i < n) {
    char c = s[i];
    if (c == '*') {
      out.tag = "*";
      ++i;
    } else if (c == '#') {
      size_t st = ++i;
      while (i < n && (std::isalnum(static_cast<unsigned char>(s[i])) || s[i] == '-' || s[i] == '_')) ++i;
      out.id = s.substr(st, i - st);
      spec.a++;
    } else if (c == '.') {
      size_t st = ++i;
      while (i < n && (std::isalnum(static_cast<unsigned char>(s[i])) || s[i] == '-' || s[i] == '_')) ++i;
      out.classes.push_back(s.substr(st, i - st));
      spec.b++;
    } else if (c == '[') {
      size_t cl = s.find(']', i + 1);
      if (cl == std::string::npos) return false;
      std::string inner = trim_str(s.substr(i + 1, cl - i - 1));
      size_t eq = inner.find('=');
      if (eq == std::string::npos) {
        out.attrs.push_back({to_lower_str(inner), ""});
      } else {
        std::string ak = inner.substr(0, eq);
        if (!ak.empty() && (ak.back() == '~' || ak.back() == '^' || ak.back() == '$' || ak.back() == '*' || ak.back() == '|')) {
          ak.pop_back();
        }
        std::string av = trim_str(inner.substr(eq + 1));
        if (av.size() >= 2 && ((av.front() == '"' && av.back() == '"') || (av.front() == '\'' && av.back() == '\''))) {
          av = av.substr(1, av.size() - 2);
        }
        out.attrs.push_back({to_lower_str(trim_str(ak)), av});
      }
      spec.b++;
      i = cl + 1;
    } else if (c == ':') {
      if (i + 1 < n && s[i + 1] == ':') {
        // Pseudo-element ::before / ::after — skip gracefully without matching the element itself
        return false;
      }
      size_t st = ++i;
      while (i < n && (std::isalnum(static_cast<unsigned char>(s[i])) || s[i] == '-')) ++i;
      std::string ps = to_lower_str(s.substr(st, i - st));
      if (i < n && s[i] == '(') {
        int depth = 1;
        size_t ast = ++i;
        while (i < n && depth > 0) {
          if (s[i] == '(') depth++;
          else if (s[i] == ')') depth--;
          ++i;
        }
        std::string arg = trim_str(s.substr(ast, (i > ast ? i - ast - 1 : 0)));
        if (ps == "not") out.not_sel = arg;
        else out.pseudos.push_back(ps + "(" + arg + ")");
      } else {
        out.pseudos.push_back(ps);
      }
      spec.b++;
    } else if (std::isalpha(static_cast<unsigned char>(c)) || c == '_' || c == '-') {
      size_t st = i;
      while (i < n && (std::isalnum(static_cast<unsigned char>(s[i])) || s[i] == '-' || s[i] == '_')) ++i;
      out.tag = to_lower_str(s.substr(st, i - st));
      spec.c++;
    } else {
      ++i;
    }
  }
  return true;
}

inline ComplexSelector parse_complex_selector(const std::string& raw) {
  ComplexSelector cs;
  std::string s = trim_str(raw);
  if (s.empty()) return cs;
  // Split into simple tokens + combinators (' ', '>', '+') respecting [...] and (...)
  std::string cur;
  int sq = 0, par = 0;
  char pending_comb = 0;
  auto flush = [&]() {
    std::string t = trim_str(cur);
    cur.clear();
    if (t.empty()) return true;
    SimpleSelector ss;
    if (!parse_simple_selector(t, ss, cs.spec)) return false;
    if (!cs.parts.empty()) cs.combinators.push_back(pending_comb ? pending_comb : ' ');
    cs.parts.push_back(std::move(ss));
    pending_comb = 0;
    return true;
  };
  for (size_t i = 0; i < s.size(); ++i) {
    char c = s[i];
    if (c == '[') sq++;
    else if (c == ']' && sq > 0) sq--;
    else if (c == '(') par++;
    else if (c == ')' && par > 0) par--;
    if (sq == 0 && par == 0 && (c == '>' || c == '+' || c == '~')) {
      if (!flush()) return cs;
      pending_comb = c;
    } else if (sq == 0 && par == 0 && std::isspace(static_cast<unsigned char>(c))) {
      if (!cur.empty()) {
        if (!flush()) return cs;
        if (!pending_comb) pending_comb = ' ';
      }
    } else {
      cur.push_back(c);
    }
  }
  if (!flush()) return cs;
  cs.valid = !cs.parts.empty();
  return cs;
}

inline bool matches_simple_selector(const DomNode& node, const SimpleSelector& ss) {
  if (node.type != DomNodeType::Element) return false;
  if (!ss.tag.empty() && ss.tag != "*" && node.tag != ss.tag) return false;
  if (!ss.id.empty() && node.id() != ss.id) return false;
  for (const auto& cls : ss.classes) {
    if (!node.has_class(cls)) return false;
  }
  for (const auto& kv : ss.attrs) {
    if (!node.has_attr(kv.first)) return false;
    if (!kv.second.empty() && node.attr(kv.first) != kv.second) return false;
  }
  for (const auto& ps : ss.pseudos) {
    if (ps == "hover") { if (!node.hovered) return false; }
    else if (ps == "focus" || ps == "focus-visible") { if (!node.focused) return false; }
    else if (ps == "checked") { if (!node.checked) return false; }
    else if (ps == "first-child") { if (node.element_index_in_parent() != 0) return false; }
    else if (ps == "last-child") { if (node.element_index_in_parent() + 1 != node.element_sibling_count()) return false; }
    else if (ps == "nth-child(even)") { if ((node.element_index_in_parent() + 1) % 2 != 0) return false; }
    else if (ps == "nth-child(odd)") { if ((node.element_index_in_parent() + 1) % 2 == 0) return false; }
    else if (ps == "link" || ps == "any-link" || ps == "visited") {
      if (node.tag != "a" || !node.has_attr("href")) return false;
    } else if (ps == "root") {
      if (node.tag != "html") return false;
    } else if (ps == "active" || ps == "disabled") {
      if (ps == "disabled" && !node.has_attr("disabled")) return false;
      if (ps == "active") return false;
    }
  }
  if (!ss.not_sel.empty()) {
    SimpleSelector neg;
    SelectorSpecificity dummy;
    if (parse_simple_selector(ss.not_sel, neg, dummy) && matches_simple_selector(node, neg)) {
      return false;
    }
  }
  return true;
}

inline bool matches_complex_selector(const DomNodePtr& node, const ComplexSelector& cs) {
  if (!cs.valid || !node || node->type != DomNodeType::Element) return false;
  int idx = static_cast<int>(cs.parts.size()) - 1;
  if (!matches_simple_selector(*node, cs.parts[idx])) return false;
  DomNodePtr cur = node;
  while (idx > 0) {
    char comb = cs.combinators[idx - 1];
    idx--;
    if (comb == '>') {
      cur = cur->parent.lock();
      if (!cur || !matches_simple_selector(*cur, cs.parts[idx])) return false;
    } else if (comb == '+') {
      auto p = cur->parent.lock();
      if (!p) return false;
      DomNodePtr prev_el;
      for (const auto& c : p->children) {
        if (c == cur) break;
        if (c->type == DomNodeType::Element) prev_el = c;
      }
      if (!prev_el || !matches_simple_selector(*prev_el, cs.parts[idx])) return false;
      cur = prev_el;
    } else {
      bool found = false;
      DomNodePtr anc = cur->parent.lock();
      while (anc) {
        if (anc->type == DomNodeType::Element && matches_simple_selector(*anc, cs.parts[idx])) {
          cur = anc;
          found = true;
          break;
        }
        anc = anc->parent.lock();
      }
      if (!found) return false;
    }
  }
  return true;
}

inline bool matches_selector_list(const DomNodePtr& node, const std::string& selector_list) {
  std::stringstream ss(selector_list);
  std::string part;
  while (std::getline(ss, part, ',')) {
    ComplexSelector cs = parse_complex_selector(part);
    if (matches_complex_selector(node, cs)) return true;
  }
  return false;
}

inline DomNodePtr dom_get_element_by_id(const DomNodePtr& root, const std::string& id) {
  if (!root || id.empty()) return nullptr;
  if (root->type == DomNodeType::Element && root->id() == id) return root;
  for (const auto& c : root->children) {
    if (auto found = dom_get_element_by_id(c, id)) return found;
  }
  return nullptr;
}

inline void dom_query_selector_all(const DomNodePtr& root, const std::string& sel_list, std::vector<DomNodePtr>& out, size_t max_hits = 500) {
  if (!root || out.size() >= max_hits) return;
  std::vector<ComplexSelector> parsed;
  std::stringstream ss(sel_list);
  std::string p;
  while (std::getline(ss, p, ',')) {
    ComplexSelector cs = parse_complex_selector(p);
    if (cs.valid) parsed.push_back(std::move(cs));
  }
  if (parsed.empty()) return;
  auto dfs = [&](auto& self, const DomNodePtr& n) -> void {
    if (!n || out.size() >= max_hits) return;
    if (n->type == DomNodeType::Element) {
      for (const auto& cs : parsed) {
        if (matches_complex_selector(n, cs)) {
          out.push_back(n);
          break;
        }
      }
    }
    for (const auto& c : n->children) self(self, c);
  };
  dfs(dfs, root);
}

inline DomNodePtr dom_query_selector(const DomNodePtr& root, const std::string& sel_list) {
  std::vector<DomNodePtr> hits;
  dom_query_selector_all(root, sel_list, hits, 1);
  return hits.empty() ? nullptr : hits[0];
}

inline DomNodePtr dom_find_tag(const DomNodePtr& root, const std::string& tag) {
  if (!root) return nullptr;
  if (root->type == DomNodeType::Element && root->tag == tag) return root;
  for (const auto& c : root->children) {
    if (auto f = dom_find_tag(c, tag)) return f;
  }
  return nullptr;
}

}  // namespace sira_engine
