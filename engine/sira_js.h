// SPDX-License-Identifier: Apache-2.0
// sira_js.h — SiraJS™ 2.0 100% Clean-Room C++20 ECMAScript Runtime + Live Web/DOM/Storage/Fetch APIs
// ZERO V8 · ZERO SpiderMonkey · ZERO JavaScriptCore · ZERO 3rd-Party JS Engine!
#pragma once

#include "sira_dom.h"
#include "sira_net.h"

#include <algorithm>
#include <cctype>
#include <cmath>
#include <functional>
#include <map>
#include <memory>
#include <sstream>
#include <string>
#include <unordered_map>
#include <vector>

namespace sira_engine {

struct JsValue;
using JsValPtr = std::shared_ptr<JsValue>;
struct JsEnv;
using JsEnvPtr = std::shared_ptr<JsEnv>;
struct JsNode;
using JsNodePtr = std::shared_ptr<JsNode>;

enum class JsType { Undefined, Null, Bool, Number, String, Array, Object, Function, NativeFn };

struct JsValue {
  JsType type{JsType::Undefined};
  bool bval{false};
  double nval{0.0};
  std::string sval;
  std::vector<JsValPtr> arr;
  std::unordered_map<std::string, JsValPtr> props;
  // User function
  std::vector<std::string> params;
  JsNodePtr body;
  JsEnvPtr closure;
  // Native C++ binding
  std::function<JsValPtr(const JsValPtr& this_val, const std::vector<JsValPtr>& args)> native_fn;
  // Attached live DOM node (if this JS object wraps a DOM Element!)
  DomNodePtr dom_node;

  static JsValPtr make_undef() { return std::make_shared<JsValue>(); }
  static JsValPtr make_null() { auto v = std::make_shared<JsValue>(); v->type = JsType::Null; return v; }
  static JsValPtr make_bool(bool b) { auto v = std::make_shared<JsValue>(); v->type = JsType::Bool; v->bval = b; return v; }
  static JsValPtr make_num(double n) { auto v = std::make_shared<JsValue>(); v->type = JsType::Number; v->nval = n; return v; }
  static JsValPtr make_str(const std::string& s) { auto v = std::make_shared<JsValue>(); v->type = JsType::String; v->sval = s; return v; }
  static JsValPtr make_obj() { auto v = std::make_shared<JsValue>(); v->type = JsType::Object; return v; }
  static JsValPtr make_arr(std::vector<JsValPtr> items = {}) {
    auto v = std::make_shared<JsValue>(); v->type = JsType::Array; v->arr = std::move(items); return v;
  }
  static JsValPtr make_native(std::function<JsValPtr(const JsValPtr&, const std::vector<JsValPtr>&)> fn) {
    auto v = std::make_shared<JsValue>(); v->type = JsType::NativeFn; v->native_fn = std::move(fn); return v;
  }

  bool to_bool() const {
    switch (type) {
      case JsType::Undefined: case JsType::Null: return false;
      case JsType::Bool: return bval;
      case JsType::Number: return nval != 0.0 && !std::isnan(nval);
      case JsType::String: return !sval.empty();
      default: return true;
    }
  }

  double to_num() const {
    switch (type) {
      case JsType::Number: return nval;
      case JsType::Bool: return bval ? 1.0 : 0.0;
      case JsType::Null: return 0.0;
      case JsType::String:
        try { return trim_str(sval).empty() ? 0.0 : std::stod(sval); } catch (...) { return NAN; }
      default: return NAN;
    }
  }

  std::string to_str() const {
    switch (type) {
      case JsType::Undefined: return "undefined";
      case JsType::Null: return "null";
      case JsType::Bool: return bval ? "true" : "false";
      case JsType::Number: {
        if (std::isnan(nval)) return "NaN";
        if (std::isinf(nval)) return nval > 0 ? "Infinity" : "-Infinity";
        if (std::floor(nval) == nval && std::abs(nval) < 1e15) return std::to_string(static_cast<long long>(nval));
        std::ostringstream oss; oss << nval; return oss.str();
      }
      case JsType::String: return sval;
      case JsType::Array: {
        std::string o;
        for (size_t i = 0; i < arr.size(); ++i) { if (i > 0) o += ","; o += arr[i]->to_str(); }
        return o;
      }
      case JsType::Function: case JsType::NativeFn: return "[Function]";
      case JsType::Object: return "[object Object]";
    }
    return "";
  }
};

struct JsEnv {
  std::unordered_map<std::string, JsValPtr> vars;
  JsEnvPtr parent;
  explicit JsEnv(JsEnvPtr p = nullptr) : parent(std::move(p)) {}

  void define(const std::string& k, JsValPtr v) { vars[k] = std::move(v); }
  bool assign(const std::string& k, JsValPtr v) {
    for (JsEnv* e = this; e; e = e->parent.get()) {
      auto it = e->vars.find(k);
      if (it != e->vars.end()) { it->second = std::move(v); return true; }
    }
    // Sloppy-mode global assignment
    JsEnv* g = this;
    while (g->parent) g = g->parent.get();
    g->vars[k] = std::move(v);
    return true;
  }
  JsValPtr get(const std::string& k) const {
    for (const JsEnv* e = this; e; e = e->parent.get()) {
      auto it = e->vars.find(k);
      if (it != e->vars.end()) return it->second;
    }
    return JsValue::make_undef();
  }
};

// ---------- Lexer ----------
enum class TokKind {
  Eof, Ident, Number, String, Template,
  LParen, RParen, LBrace, RBrace, LBracket, RBracket,
  Semi, Comma, Dot, QDot, Colon, Question, Arrow,
  Plus, Minus, Star, Slash, Percent, Bang,
  Assign, PlusEq, MinusEq, StarEq, SlashEq, PlusPlus, MinusMinus,
  EqEq, EqEqEq, BangEq, BangEqEq, Lt, Le, Gt, Ge, AndAnd, OrOr, Nullish,
  KwVar, KwLet, KwConst, KwFunction, KwReturn, KwIf, KwElse, KwWhile, KwFor,
  KwBreak, KwContinue, KwTrue, KwFalse, KwNull, KwUndefined, KwTypeof, KwNew,
  KwTry, KwCatch, KwFinally, KwThrow, KwOf, KwIn, KwThis, KwSwitch, KwCase, KwDefault
};

struct JsTok { TokKind kind{TokKind::Eof}; std::string text; };

inline std::vector<JsTok> js_tokenize(const std::string& src) {
  std::vector<JsTok> toks;
  size_t i = 0, n = src.size();
  while (i < n) {
    char c = src[i];
    if (std::isspace(static_cast<unsigned char>(c))) { ++i; continue; }
    if (c == '/' && i + 1 < n && src[i + 1] == '/') {
      while (i < n && src[i] != '\n') ++i;
      continue;
    }
    if (c == '/' && i + 1 < n && src[i + 1] == '*') {
      size_t end = src.find("*/", i + 2);
      i = (end == std::string::npos) ? n : end + 2;
      continue;
    }
    if (c == '"' || c == '\'' || c == '`') {
      char q = c;
      ++i;
      std::string s;
      while (i < n && src[i] != q) {
        if (src[i] == '\\' && i + 1 < n) {
          ++i;
          char e = src[i++];
          if (e == 'n') s.push_back('\n');
          else if (e == 't') s.push_back('\t');
          else if (e == 'r') s.push_back('\r');
          else s.push_back(e);
        } else {
          s.push_back(src[i++]);
        }
      }
      if (i < n && src[i] == q) ++i;
      toks.push_back({q == '`' ? TokKind::Template : TokKind::String, std::move(s)});
      continue;
    }
    if (std::isdigit(static_cast<unsigned char>(c)) || (c == '.' && i + 1 < n && std::isdigit(static_cast<unsigned char>(src[i + 1])))) {
      size_t st = i;
      if (c == '0' && i + 1 < n && (src[i + 1] == 'x' || src[i + 1] == 'X')) {
        i += 2;
        while (i < n && std::isxdigit(static_cast<unsigned char>(src[i]))) ++i;
      } else {
        while (i < n && (std::isdigit(static_cast<unsigned char>(src[i])) || src[i] == '.')) ++i;
        if (i < n && (src[i] == 'e' || src[i] == 'E')) {
          ++i;
          if (i < n && (src[i] == '+' || src[i] == '-')) ++i;
          while (i < n && std::isdigit(static_cast<unsigned char>(src[i]))) ++i;
        }
      }
      toks.push_back({TokKind::Number, src.substr(st, i - st)});
      continue;
    }
    if (std::isalpha(static_cast<unsigned char>(c)) || c == '_' || c == '$') {
      size_t st = i;
      while (i < n && (std::isalnum(static_cast<unsigned char>(src[i])) || src[i] == '_' || src[i] == '$')) ++i;
      std::string w = src.substr(st, i - st);
      TokKind k = TokKind::Ident;
      if (w == "var") k = TokKind::KwVar;
      else if (w == "let") k = TokKind::KwLet;
      else if (w == "const") k = TokKind::KwConst;
      else if (w == "function") k = TokKind::KwFunction;
      else if (w == "return") k = TokKind::KwReturn;
      else if (w == "if") k = TokKind::KwIf;
      else if (w == "else") k = TokKind::KwElse;
      else if (w == "while") k = TokKind::KwWhile;
      else if (w == "for") k = TokKind::KwFor;
      else if (w == "break") k = TokKind::KwBreak;
      else if (w == "continue") k = TokKind::KwContinue;
      else if (w == "true") k = TokKind::KwTrue;
      else if (w == "false") k = TokKind::KwFalse;
      else if (w == "null") k = TokKind::KwNull;
      else if (w == "undefined") k = TokKind::KwUndefined;
      else if (w == "typeof") k = TokKind::KwTypeof;
      else if (w == "new") k = TokKind::KwNew;
      else if (w == "try") k = TokKind::KwTry;
      else if (w == "catch") k = TokKind::KwCatch;
      else if (w == "finally") k = TokKind::KwFinally;
      else if (w == "throw") k = TokKind::KwThrow;
      else if (w == "of") k = TokKind::KwOf;
      else if (w == "in") k = TokKind::KwIn;
      else if (w == "this") k = TokKind::KwThis;
      else if (w == "switch") k = TokKind::KwSwitch;
      else if (w == "case") k = TokKind::KwCase;
      else if (w == "default") k = TokKind::KwDefault;
      toks.push_back({k, std::move(w)});
      continue;
    }

    // Operators & punctuation
    auto match2 = [&](const char* op) { return i + 1 < n && src[i] == op[0] && src[i + 1] == op[1]; };
    auto match3 = [&](const char* op) { return i + 2 < n && src[i] == op[0] && src[i + 1] == op[1] && src[i + 2] == op[2]; };
    if (match3("===")) { toks.push_back({TokKind::EqEqEq, "==="}); i += 3; continue; }
    if (match3("!==")) { toks.push_back({TokKind::BangEqEq, "!=="}); i += 3; continue; }
    if (match2("=>")) { toks.push_back({TokKind::Arrow, "=>"}); i += 2; continue; }
    if (match2("==")) { toks.push_back({TokKind::EqEq, "=="}); i += 2; continue; }
    if (match2("!=")) { toks.push_back({TokKind::BangEq, "!="}); i += 2; continue; }
    if (match2("<=")) { toks.push_back({TokKind::Le, "<="}); i += 2; continue; }
    if (match2(">=")) { toks.push_back({TokKind::Ge, ">="}); i += 2; continue; }
    if (match2("&&")) { toks.push_back({TokKind::AndAnd, "&&"}); i += 2; continue; }
    if (match2("||")) { toks.push_back({TokKind::OrOr, "||"}); i += 2; continue; }
    if (match2("??")) { toks.push_back({TokKind::Nullish, "??"}); i += 2; continue; }
    if (match2("?.")) { toks.push_back({TokKind::QDot, "?."}); i += 2; continue; }
    if (match2("++")) { toks.push_back({TokKind::PlusPlus, "++"}); i += 2; continue; }
    if (match2("--")) { toks.push_back({TokKind::MinusMinus, "--"}); i += 2; continue; }
    if (match2("+=")) { toks.push_back({TokKind::PlusEq, "+="}); i += 2; continue; }
    if (match2("-=")) { toks.push_back({TokKind::MinusEq, "-="}); i += 2; continue; }
    if (match2("*=")) { toks.push_back({TokKind::StarEq, "*="}); i += 2; continue; }
    if (match2("/=")) { toks.push_back({TokKind::SlashEq, "/="}); i += 2; continue; }

    TokKind sk = TokKind::Eof;
    switch (c) {
      case '(': sk = TokKind::LParen; break; case ')': sk = TokKind::RParen; break;
      case '{': sk = TokKind::LBrace; break; case '}': sk = TokKind::RBrace; break;
      case '[': sk = TokKind::LBracket; break; case ']': sk = TokKind::RBracket; break;
      case ';': sk = TokKind::Semi; break; case ',': sk = TokKind::Comma; break;
      case '.': sk = TokKind::Dot; break; case ':': sk = TokKind::Colon; break;
      case '?': sk = TokKind::Question; break; case '+': sk = TokKind::Plus; break;
      case '-': sk = TokKind::Minus; break; case '*': sk = TokKind::Star; break;
      case '/': sk = TokKind::Slash; break; case '%': sk = TokKind::Percent; break;
      case '!': sk = TokKind::Bang; break; case '=': sk = TokKind::Assign; break;
      case '<': sk = TokKind::Lt; break; case '>': sk = TokKind::Gt; break;
      default: ++i; continue;
    }
    toks.push_back({sk, std::string(1, c)});
    ++i;
  }
  toks.push_back({TokKind::Eof, ""});
  return toks;
}

// ---------- AST ----------
enum class AstKind {
  Program, Block, VarDecl, If, While, For, ForOf, Return, Break, Continue, TryCatch, Throw,
  Literal, Template, Ident, ArrayLit, ObjectLit, FuncExpr, Call, Member, Index,
  Unary, Binary, Ternary, Assign, Update
};

struct JsNode {
  AstKind kind{AstKind::Literal};
  std::string op;
  std::string name;
  JsValPtr lit;
  bool optional{false};
  bool postfix{false};
  std::vector<JsNodePtr> list;
  std::vector<std::pair<std::string, JsNodePtr>> entries;
  std::vector<std::string> params;
  JsNodePtr a, b, c, d;
};

class JsParser {
 public:
  explicit JsParser(std::vector<JsTok> t) : t_(std::move(t)) {}

  JsNodePtr parse_program() {
    auto p = std::make_shared<JsNode>();
    p->kind = AstKind::Program;
    while (!at(TokKind::Eof)) {
      if (auto s = parse_stmt()) p->list.push_back(s);
      else advance();
    }
    return p;
  }

 private:
  std::vector<JsTok> t_;
  size_t pos_{0};

  const JsTok& cur() const { return t_[std::min(pos_, t_.size() - 1)]; }
  const JsTok& peek(size_t off) const { return t_[std::min(pos_ + off, t_.size() - 1)]; }
  bool at(TokKind k) const { return cur().kind == k; }
  JsTok advance() { JsTok tk = cur(); if (pos_ + 1 < t_.size()) pos_++; return tk; }
  bool eat(TokKind k) { if (at(k)) { advance(); return true; } return false; }

  JsNodePtr parse_block() {
    auto b = std::make_shared<JsNode>();
    b->kind = AstKind::Block;
    eat(TokKind::LBrace);
    while (!at(TokKind::RBrace) && !at(TokKind::Eof)) {
      if (auto s = parse_stmt()) b->list.push_back(s);
      else advance();
    }
    eat(TokKind::RBrace);
    return b;
  }

  JsNodePtr parse_stmt() {
    while (eat(TokKind::Semi)) {}
    if (at(TokKind::Eof) || at(TokKind::RBrace)) return nullptr;
    if (at(TokKind::LBrace)) return parse_block();
    if (at(TokKind::KwVar) || at(TokKind::KwLet) || at(TokKind::KwConst)) {
      advance();
      auto blk = std::make_shared<JsNode>();
      blk->kind = AstKind::Block;
      do {
        if (!at(TokKind::Ident)) break;
        auto vd = std::make_shared<JsNode>();
        vd->kind = AstKind::VarDecl;
        vd->name = advance().text;
        if (eat(TokKind::Assign)) vd->a = parse_expr();
        blk->list.push_back(vd);
      } while (eat(TokKind::Comma));
      eat(TokKind::Semi);
      return blk->list.size() == 1 ? blk->list[0] : blk;
    }
    if (at(TokKind::KwFunction)) {
      advance();
      std::string fname = at(TokKind::Ident) ? advance().text : "";
      auto fn = parse_func_tail();
      if (!fname.empty()) {
        auto vd = std::make_shared<JsNode>();
        vd->kind = AstKind::VarDecl;
        vd->name = fname;
        vd->a = fn;
        return vd;
      }
      return fn;
    }
    if (at(TokKind::KwIf)) {
      advance();
      auto n = std::make_shared<JsNode>();
      n->kind = AstKind::If;
      eat(TokKind::LParen); n->a = parse_expr(); eat(TokKind::RParen);
      n->b = parse_stmt();
      if (eat(TokKind::KwElse)) n->c = parse_stmt();
      return n;
    }
    if (at(TokKind::KwWhile)) {
      advance();
      auto n = std::make_shared<JsNode>();
      n->kind = AstKind::While;
      eat(TokKind::LParen); n->a = parse_expr(); eat(TokKind::RParen);
      n->b = parse_stmt();
      return n;
    }
    if (at(TokKind::KwFor)) {
      advance();
      eat(TokKind::LParen);
      // Detect for (const x of arr) / for (let k in obj)
      size_t save = pos_;
      if (at(TokKind::KwVar) || at(TokKind::KwLet) || at(TokKind::KwConst)) advance();
      if (at(TokKind::Ident) && (peek(1).kind == TokKind::KwOf || peek(1).kind == TokKind::KwIn)) {
        auto n = std::make_shared<JsNode>();
        n->kind = AstKind::ForOf;
        n->name = advance().text;
        n->op = advance().text;  // "of" or "in"
        n->a = parse_expr();
        eat(TokKind::RParen);
        n->b = parse_stmt();
        return n;
      }
      pos_ = save;
      auto n = std::make_shared<JsNode>();
      n->kind = AstKind::For;
      if (!at(TokKind::Semi)) n->a = parse_stmt(); else eat(TokKind::Semi);
      if (!at(TokKind::Semi)) n->b = parse_expr();
      eat(TokKind::Semi);
      if (!at(TokKind::RParen)) n->c = parse_expr();
      eat(TokKind::RParen);
      n->d = parse_stmt();
      return n;
    }
    if (at(TokKind::KwReturn)) {
      advance();
      auto n = std::make_shared<JsNode>();
      n->kind = AstKind::Return;
      if (!at(TokKind::Semi) && !at(TokKind::RBrace) && !at(TokKind::Eof)) n->a = parse_expr();
      eat(TokKind::Semi);
      return n;
    }
    if (at(TokKind::KwBreak)) { advance(); eat(TokKind::Semi); auto n = std::make_shared<JsNode>(); n->kind = AstKind::Break; return n; }
    if (at(TokKind::KwContinue)) { advance(); eat(TokKind::Semi); auto n = std::make_shared<JsNode>(); n->kind = AstKind::Continue; return n; }
    if (at(TokKind::KwThrow)) { advance(); auto n = std::make_shared<JsNode>(); n->kind = AstKind::Throw; n->a = parse_expr(); eat(TokKind::Semi); return n; }
    if (at(TokKind::KwTry)) {
      advance();
      auto n = std::make_shared<JsNode>();
      n->kind = AstKind::TryCatch;
      n->a = parse_block();
      if (eat(TokKind::KwCatch)) {
        if (eat(TokKind::LParen)) { if (at(TokKind::Ident)) n->name = advance().text; eat(TokKind::RParen); }
        n->b = parse_block();
      }
      if (eat(TokKind::KwFinally)) n->c = parse_block();
      return n;
    }
    auto e = parse_expr();
    eat(TokKind::Semi);
    return e;
  }

  JsNodePtr parse_func_tail() {
    auto fn = std::make_shared<JsNode>();
    fn->kind = AstKind::FuncExpr;
    eat(TokKind::LParen);
    while (!at(TokKind::RParen) && !at(TokKind::Eof)) {
      if (at(TokKind::Ident)) fn->params.push_back(advance().text);
      else advance();
      if (eat(TokKind::Assign)) parse_expr();  // skip default expr
      if (!eat(TokKind::Comma)) break;
    }
    eat(TokKind::RParen);
    fn->a = parse_block();
    return fn;
  }

  JsNodePtr parse_expr() { return parse_assign(); }

  JsNodePtr parse_assign() {
    // Check single-arg arrow function: x => ...
    if (at(TokKind::Ident) && peek(1).kind == TokKind::Arrow) {
      auto fn = std::make_shared<JsNode>();
      fn->kind = AstKind::FuncExpr;
      fn->params.push_back(advance().text);
      advance();  // =>
      if (at(TokKind::LBrace)) fn->a = parse_block();
      else { auto ret = std::make_shared<JsNode>(); ret->kind = AstKind::Return; ret->a = parse_assign(); fn->a = ret; }
      return fn;
    }
    // Check multi-arg arrow function: (a, b) => ...
    if (at(TokKind::LParen)) {
      size_t save = pos_;
      advance();
      std::vector<std::string> ps;
      bool ok = true;
      while (!at(TokKind::RParen) && !at(TokKind::Eof)) {
        if (at(TokKind::Ident)) ps.push_back(advance().text);
        else { ok = false; break; }
        if (!eat(TokKind::Comma)) break;
      }
      if (ok && eat(TokKind::RParen) && eat(TokKind::Arrow)) {
        auto fn = std::make_shared<JsNode>();
        fn->kind = AstKind::FuncExpr;
        fn->params = std::move(ps);
        if (at(TokKind::LBrace)) fn->a = parse_block();
        else { auto ret = std::make_shared<JsNode>(); ret->kind = AstKind::Return; ret->a = parse_assign(); fn->a = ret; }
        return fn;
      }
      pos_ = save;
    }

    auto lhs = parse_ternary();
    if (at(TokKind::Assign) || at(TokKind::PlusEq) || at(TokKind::MinusEq) || at(TokKind::StarEq) || at(TokKind::SlashEq)) {
      auto n = std::make_shared<JsNode>();
      n->kind = AstKind::Assign;
      n->op = advance().text;
      n->a = lhs;
      n->b = parse_assign();
      return n;
    }
    return lhs;
  }

  JsNodePtr parse_ternary() {
    auto cond = parse_or();
    if (eat(TokKind::Question)) {
      auto n = std::make_shared<JsNode>();
      n->kind = AstKind::Ternary;
      n->a = cond;
      n->b = parse_assign();
      eat(TokKind::Colon);
      n->c = parse_assign();
      return n;
    }
    return cond;
  }

  JsNodePtr parse_or() {
    auto l = parse_and();
    while (at(TokKind::OrOr) || at(TokKind::Nullish)) {
      auto n = std::make_shared<JsNode>(); n->kind = AstKind::Binary; n->op = advance().text; n->a = l; n->b = parse_and(); l = n;
    }
    return l;
  }

  JsNodePtr parse_and() {
    auto l = parse_eq();
    while (at(TokKind::AndAnd)) {
      auto n = std::make_shared<JsNode>(); n->kind = AstKind::Binary; n->op = advance().text; n->a = l; n->b = parse_eq(); l = n;
    }
    return l;
  }

  JsNodePtr parse_eq() {
    auto l = parse_rel();
    while (at(TokKind::EqEq) || at(TokKind::EqEqEq) || at(TokKind::BangEq) || at(TokKind::BangEqEq)) {
      auto n = std::make_shared<JsNode>(); n->kind = AstKind::Binary; n->op = advance().text; n->a = l; n->b = parse_rel(); l = n;
    }
    return l;
  }

  JsNodePtr parse_rel() {
    auto l = parse_add();
    while (at(TokKind::Lt) || at(TokKind::Le) || at(TokKind::Gt) || at(TokKind::Ge) || at(TokKind::KwIn)) {
      auto n = std::make_shared<JsNode>(); n->kind = AstKind::Binary; n->op = advance().text; n->a = l; n->b = parse_add(); l = n;
    }
    return l;
  }

  JsNodePtr parse_add() {
    auto l = parse_mul();
    while (at(TokKind::Plus) || at(TokKind::Minus)) {
      auto n = std::make_shared<JsNode>(); n->kind = AstKind::Binary; n->op = advance().text; n->a = l; n->b = parse_mul(); l = n;
    }
    return l;
  }

  JsNodePtr parse_mul() {
    auto l = parse_unary();
    while (at(TokKind::Star) || at(TokKind::Slash) || at(TokKind::Percent)) {
      auto n = std::make_shared<JsNode>(); n->kind = AstKind::Binary; n->op = advance().text; n->a = l; n->b = parse_unary(); l = n;
    }
    return l;
  }

  JsNodePtr parse_unary() {
    if (at(TokKind::Bang) || at(TokKind::Minus) || at(TokKind::Plus) || at(TokKind::KwTypeof)) {
      auto n = std::make_shared<JsNode>(); n->kind = AstKind::Unary; n->op = advance().text; n->a = parse_unary(); return n;
    }
    if (at(TokKind::PlusPlus) || at(TokKind::MinusMinus)) {
      auto n = std::make_shared<JsNode>(); n->kind = AstKind::Update; n->op = advance().text; n->a = parse_postfix(); return n;
    }
    if (at(TokKind::KwNew)) { advance(); return parse_postfix(); }
    return parse_postfix();
  }

  JsNodePtr parse_postfix() {
    auto expr = parse_primary();
    while (true) {
      if (at(TokKind::Dot) || at(TokKind::QDot)) {
        bool opt = at(TokKind::QDot);
        advance();
        auto n = std::make_shared<JsNode>();
        n->kind = AstKind::Member;
        n->optional = opt;
        n->a = expr;
        n->name = advance().text;
        expr = n;
      } else if (eat(TokKind::LBracket)) {
        auto n = std::make_shared<JsNode>();
        n->kind = AstKind::Index;
        n->a = expr;
        n->b = parse_expr();
        eat(TokKind::RBracket);
        expr = n;
      } else if (eat(TokKind::LParen)) {
        auto n = std::make_shared<JsNode>();
        n->kind = AstKind::Call;
        n->a = expr;
        while (!at(TokKind::RParen) && !at(TokKind::Eof)) {
          n->list.push_back(parse_expr());
          if (!eat(TokKind::Comma)) break;
        }
        eat(TokKind::RParen);
        expr = n;
      } else if (at(TokKind::PlusPlus) || at(TokKind::MinusMinus)) {
        auto n = std::make_shared<JsNode>();
        n->kind = AstKind::Update;
        n->op = advance().text;
        n->postfix = true;
        n->a = expr;
        expr = n;
      } else {
        break;
      }
    }
    return expr;
  }

  JsNodePtr parse_primary() {
    if (at(TokKind::Number)) {
      auto n = std::make_shared<JsNode>();
      n->kind = AstKind::Literal;
      std::string s = advance().text;
      double v = 0;
      try { v = (s.rfind("0x", 0) == 0 || s.rfind("0X", 0) == 0) ? static_cast<double>(std::stoll(s, nullptr, 16)) : std::stod(s); } catch (...) {}
      n->lit = JsValue::make_num(v);
      return n;
    }
    if (at(TokKind::String)) { auto n = std::make_shared<JsNode>(); n->kind = AstKind::Literal; n->lit = JsValue::make_str(advance().text); return n; }
    if (at(TokKind::Template)) { auto n = std::make_shared<JsNode>(); n->kind = AstKind::Template; n->name = advance().text; return n; }
    if (at(TokKind::KwTrue)) { advance(); auto n = std::make_shared<JsNode>(); n->kind = AstKind::Literal; n->lit = JsValue::make_bool(true); return n; }
    if (at(TokKind::KwFalse)) { advance(); auto n = std::make_shared<JsNode>(); n->kind = AstKind::Literal; n->lit = JsValue::make_bool(false); return n; }
    if (at(TokKind::KwNull)) { advance(); auto n = std::make_shared<JsNode>(); n->kind = AstKind::Literal; n->lit = JsValue::make_null(); return n; }
    if (at(TokKind::KwUndefined)) { advance(); auto n = std::make_shared<JsNode>(); n->kind = AstKind::Literal; n->lit = JsValue::make_undef(); return n; }
    if (at(TokKind::KwThis)) { advance(); auto n = std::make_shared<JsNode>(); n->kind = AstKind::Ident; n->name = "this"; return n; }
    if (at(TokKind::Ident)) { auto n = std::make_shared<JsNode>(); n->kind = AstKind::Ident; n->name = advance().text; return n; }
    if (at(TokKind::KwFunction)) {
      advance();
      if (at(TokKind::Ident)) advance();
      return parse_func_tail();
    }
    if (eat(TokKind::LParen)) {
      auto e = parse_expr();
      eat(TokKind::RParen);
      return e;
    }
    if (eat(TokKind::LBracket)) {
      auto n = std::make_shared<JsNode>();
      n->kind = AstKind::ArrayLit;
      while (!at(TokKind::RBracket) && !at(TokKind::Eof)) {
        n->list.push_back(parse_expr());
        if (!eat(TokKind::Comma)) break;
      }
      eat(TokKind::RBracket);
      return n;
    }
    if (eat(TokKind::LBrace)) {
      auto n = std::make_shared<JsNode>();
      n->kind = AstKind::ObjectLit;
      while (!at(TokKind::RBrace) && !at(TokKind::Eof)) {
        std::string k = advance().text;
        JsNodePtr v;
        if (eat(TokKind::Colon)) v = parse_expr();
        else { v = std::make_shared<JsNode>(); v->kind = AstKind::Ident; v->name = k; }
        n->entries.push_back({k, v});
        if (!eat(TokKind::Comma)) break;
      }
      eat(TokKind::RBrace);
      return n;
    }
    auto u = std::make_shared<JsNode>();
    u->kind = AstKind::Literal;
    u->lit = JsValue::make_undef();
    return u;
  }
};

// ---------- Live SiraJS™ 2.0 Runtime with DOM, Storage, Timers & Fetch ----------
class SiraJsRuntime {
 public:
  DomNodePtr document_root;
  SiraNetClient* net{nullptr};
  std::string page_url;
  std::string page_title;
  double scroll_y{0.0};
  double vp_w{1280.0}, vp_h{800.0};
  bool dom_mutated{false};
  std::vector<std::string> console_logs;
  std::function<void(const std::string&)> on_navigate;
  std::function<void(double)> on_scroll_to;
  std::function<void(const std::string&)> on_title_change;

  // Registered DOM event listeners: (DomNode* -> event_name -> [callbacks])
  std::unordered_map<const DomNode*, std::unordered_map<std::string, std::vector<JsValPtr>>> listeners;

  SiraJsRuntime() { global_ = std::make_shared<JsEnv>(); install_builtins(); }

  void reset_for_page(const DomNodePtr& root, const std::string& url, const std::string& title, SiraNetClient* net_client) {
    document_root = root;
    page_url = url;
    page_title = title;
    net = net_client;
    dom_mutated = false;
    listeners.clear();
    node_wrappers_.clear();
    global_ = std::make_shared<JsEnv>();
    install_builtins();
  }

  JsValPtr eval(const std::string& code) {
    if (code.empty()) return JsValue::make_undef();
    steps_ = 0;
    try {
      auto toks = js_tokenize(code);
      JsParser parser(std::move(toks));
      auto ast = parser.parse_program();
      Flow fl;
      return exec(ast, global_, fl);
    } catch (...) {
      return JsValue::make_undef();
    }
  }

  void dispatch_dom_event(const DomNodePtr& target, const std::string& ev_name) {
    if (!target) return;
    steps_ = 0;
    // Also execute inline onclick="..." / onchange="..." / onsubmit="..." HTML attribute!
    std::string inline_attr = target->attr("on" + ev_name);
    if (!inline_attr.empty()) eval(inline_attr);
    // Bubble up DOM ancestors
    DomNodePtr cur = target;
    auto ev_obj = JsValue::make_obj();
    ev_obj->props["type"] = JsValue::make_str(ev_name);
    ev_obj->props["target"] = wrap_dom_node(target);
    ev_obj->props["preventDefault"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>&) { return JsValue::make_undef(); });
    ev_obj->props["stopPropagation"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>&) { return JsValue::make_undef(); });
    while (cur) {
      auto it = listeners.find(cur.get());
      if (it != listeners.end()) {
        auto eit = it->second.find(ev_name);
        if (eit != it->second.end()) {
          auto cbs = eit->second;
          for (const auto& fn : cbs) call_fn(fn, wrap_dom_node(cur), {ev_obj});
        }
      }
      cur = cur->parent.lock();
    }
  }

  JsValPtr wrap_dom_node(const DomNodePtr& n) {
    if (!n) return JsValue::make_null();
    auto it = node_wrappers_.find(n.get());
    if (it != node_wrappers_.end()) return it->second;

    auto obj = JsValue::make_obj();
    obj->dom_node = n;
    obj->props["tagName"] = JsValue::make_str(to_lower_str(n->tag));
    obj->props["id"] = JsValue::make_str(n->id());
    obj->props["className"] = JsValue::make_str(n->attr("class"));
    obj->props["value"] = JsValue::make_str(n->input_value);
    obj->props["checked"] = JsValue::make_bool(n->checked);
    obj->props["textContent"] = JsValue::make_str(n->text_content());
    obj->props["innerText"] = JsValue::make_str(n->text_content());

    auto style_obj = JsValue::make_obj();
    style_obj->dom_node = n;
    obj->props["style"] = style_obj;

    auto cls_obj = JsValue::make_obj();
    cls_obj->props["add"] = JsValue::make_native([this, n](const JsValPtr&, const std::vector<JsValPtr>& args) {
      for (const auto& a : args) { n->add_class(a->to_str()); dom_mutated = true; }
      return JsValue::make_undef();
    });
    cls_obj->props["remove"] = JsValue::make_native([this, n](const JsValPtr&, const std::vector<JsValPtr>& args) {
      for (const auto& a : args) { n->remove_class(a->to_str()); dom_mutated = true; }
      return JsValue::make_undef();
    });
    cls_obj->props["toggle"] = JsValue::make_native([this, n](const JsValPtr&, const std::vector<JsValPtr>& args) {
      if (args.empty()) return JsValue::make_bool(false);
      bool r = n->toggle_class(args[0]->to_str());
      dom_mutated = true;
      return JsValue::make_bool(r);
    });
    cls_obj->props["contains"] = JsValue::make_native([n](const JsValPtr&, const std::vector<JsValPtr>& args) {
      return JsValue::make_bool(!args.empty() && n->has_class(args[0]->to_str()));
    });
    obj->props["classList"] = cls_obj;

    obj->props["getAttribute"] = JsValue::make_native([n](const JsValPtr&, const std::vector<JsValPtr>& args) {
      if (args.empty() || !n->has_attr(args[0]->to_str())) return JsValue::make_null();
      return JsValue::make_str(n->attr(args[0]->to_str()));
    });
    obj->props["setAttribute"] = JsValue::make_native([this, n](const JsValPtr&, const std::vector<JsValPtr>& args) {
      if (args.size() >= 2) { n->set_attr(args[0]->to_str(), args[1]->to_str()); dom_mutated = true; }
      return JsValue::make_undef();
    });
    obj->props["removeAttribute"] = JsValue::make_native([this, n](const JsValPtr&, const std::vector<JsValPtr>& args) {
      if (!args.empty()) { n->remove_attr(args[0]->to_str()); dom_mutated = true; }
      return JsValue::make_undef();
    });
    obj->props["querySelector"] = JsValue::make_native([this, n](const JsValPtr&, const std::vector<JsValPtr>& args) {
      return args.empty() ? JsValue::make_null() : wrap_dom_node(dom_query_selector(n, args[0]->to_str()));
    });
    obj->props["querySelectorAll"] = JsValue::make_native([this, n](const JsValPtr&, const std::vector<JsValPtr>& args) {
      std::vector<DomNodePtr> hits;
      if (!args.empty()) dom_query_selector_all(n, args[0]->to_str(), hits);
      std::vector<JsValPtr> res;
      for (const auto& h : hits) res.push_back(wrap_dom_node(h));
      return JsValue::make_arr(std::move(res));
    });
    obj->props["appendChild"] = JsValue::make_native([this, n](const JsValPtr&, const std::vector<JsValPtr>& args) {
      if (!args.empty() && args[0]->dom_node) { n->append_child(args[0]->dom_node); dom_mutated = true; return args[0]; }
      return JsValue::make_null();
    });
    obj->props["remove"] = JsValue::make_native([this, n](const JsValPtr&, const std::vector<JsValPtr>&) {
      if (auto p = n->parent.lock()) { p->remove_child(n); dom_mutated = true; }
      return JsValue::make_undef();
    });
    obj->props["addEventListener"] = JsValue::make_native([this, n](const JsValPtr&, const std::vector<JsValPtr>& args) {
      if (args.size() >= 2) listeners[n.get()][args[0]->to_str()].push_back(args[1]);
      return JsValue::make_undef();
    });
    obj->props["getBoundingClientRect"] = JsValue::make_native([this, n](const JsValPtr&, const std::vector<JsValPtr>&) {
      auto r = JsValue::make_obj();
      r->props["left"] = JsValue::make_num(n->rect_x);
      r->props["top"] = JsValue::make_num(n->rect_y - scroll_y);
      r->props["width"] = JsValue::make_num(n->rect_w);
      r->props["height"] = JsValue::make_num(n->rect_h);
      r->props["right"] = JsValue::make_num(n->rect_x + n->rect_w);
      r->props["bottom"] = JsValue::make_num(n->rect_y - scroll_y + n->rect_h);
      return r;
    });
    obj->props["click"] = JsValue::make_native([this, n](const JsValPtr&, const std::vector<JsValPtr>&) {
      dispatch_dom_event(n, "click");
      return JsValue::make_undef();
    });

    node_wrappers_[n.get()] = obj;
    return obj;
  }

 private:
  JsEnvPtr global_;
  std::unordered_map<const DomNode*, JsValPtr> node_wrappers_;
  size_t steps_{0};
  static constexpr size_t kMaxSteps = 220000;

  struct Flow { bool ret{false}, brk{false}, cont{false}; JsValPtr val; };

  static std::string camel_to_kebab(const std::string& s) {
    std::string out;
    for (char c : s) {
      if (std::isupper(static_cast<unsigned char>(c))) { out.push_back('-'); out.push_back(static_cast<char>(std::tolower(static_cast<unsigned char>(c)))); }
      else out.push_back(c);
    }
    return out;
  }

  JsValPtr call_fn(const JsValPtr& fn, const JsValPtr& this_val, const std::vector<JsValPtr>& args) {
    if (!fn || steps_ > kMaxSteps) return JsValue::make_undef();
    if (fn->type == JsType::NativeFn && fn->native_fn) {
      return fn->native_fn(this_val ? this_val : JsValue::make_undef(), args);
    }
    if (fn->type == JsType::Function && fn->body) {
      auto env = std::make_shared<JsEnv>(fn->closure ? fn->closure : global_);
      env->define("this", this_val ? this_val : JsValue::make_undef());
      for (size_t i = 0; i < fn->params.size(); ++i) {
        env->define(fn->params[i], i < args.size() ? args[i] : JsValue::make_undef());
      }
      Flow fl;
      exec(fn->body, env, fl);
      return fl.ret && fl.val ? fl.val : JsValue::make_undef();
    }
    return JsValue::make_undef();
  }

  JsValPtr get_prop(const JsValPtr& obj, const std::string& prop) {
    if (!obj || obj->type == JsType::Null || obj->type == JsType::Undefined) return JsValue::make_undef();
    // Live dynamic DOM getters
    if (obj->dom_node) {
      if (prop == "textContent" || prop == "innerText") return JsValue::make_str(obj->dom_node->text_content());
      if (prop == "value") return JsValue::make_str(obj->dom_node->input_value);
      if (prop == "checked") return JsValue::make_bool(obj->dom_node->checked);
      if (prop == "className") return JsValue::make_str(obj->dom_node->attr("class"));
      if (prop == "id") return JsValue::make_str(obj->dom_node->id());
      if (prop == "href") return JsValue::make_str(obj->dom_node->attr("href"));
      if (prop == "src") return JsValue::make_str(obj->dom_node->attr("src"));
      if (prop == "children") {
        std::vector<JsValPtr> ch;
        for (const auto& c : obj->dom_node->children) if (c->type == DomNodeType::Element) ch.push_back(wrap_dom_node(c));
        return JsValue::make_arr(std::move(ch));
      }
      if (prop == "parentElement") return wrap_dom_node(obj->dom_node->parent.lock());
    }
    if (obj->type == JsType::String) {
      if (prop == "length") return JsValue::make_num(static_cast<double>(obj->sval.size()));
      if (prop == "trim") return JsValue::make_native([](const JsValPtr& t, const std::vector<JsValPtr>&) { return JsValue::make_str(trim_str(t->sval)); });
      if (prop == "toLowerCase") return JsValue::make_native([](const JsValPtr& t, const std::vector<JsValPtr>&) { return JsValue::make_str(to_lower_str(t->sval)); });
      if (prop == "toUpperCase") return JsValue::make_native([](const JsValPtr& t, const std::vector<JsValPtr>&) {
        std::string s = t->sval; for (char& c : s) c = static_cast<char>(std::toupper(static_cast<unsigned char>(c))); return JsValue::make_str(s);
      });
      if (prop == "includes") return JsValue::make_native([](const JsValPtr& t, const std::vector<JsValPtr>& a) {
        return JsValue::make_bool(!a.empty() && t->sval.find(a[0]->to_str()) != std::string::npos);
      });
      if (prop == "startsWith") return JsValue::make_native([](const JsValPtr& t, const std::vector<JsValPtr>& a) {
        return JsValue::make_bool(!a.empty() && t->sval.rfind(a[0]->to_str(), 0) == 0);
      });
      if (prop == "indexOf") return JsValue::make_native([](const JsValPtr& t, const std::vector<JsValPtr>& a) {
        if (a.empty()) return JsValue::make_num(-1);
        size_t p = t->sval.find(a[0]->to_str());
        return JsValue::make_num(p == std::string::npos ? -1.0 : static_cast<double>(p));
      });
      if (prop == "slice" || prop == "substring") return JsValue::make_native([](const JsValPtr& t, const std::vector<JsValPtr>& a) {
        int len = static_cast<int>(t->sval.size());
        int st = a.empty() ? 0 : static_cast<int>(a[0]->to_num());
        int en = (a.size() >= 2) ? static_cast<int>(a[1]->to_num()) : len;
        if (st < 0) st = std::max(0, len + st);
        if (en < 0) en = std::max(0, len + en);
        st = std::clamp(st, 0, len); en = std::clamp(en, st, len);
        return JsValue::make_str(t->sval.substr(st, en - st));
      });
      if (prop == "split") return JsValue::make_native([](const JsValPtr& t, const std::vector<JsValPtr>& a) {
        std::string sep = a.empty() ? "" : a[0]->to_str();
        std::vector<JsValPtr> res;
        if (sep.empty()) { for (char c : t->sval) res.push_back(JsValue::make_str(std::string(1, c))); return JsValue::make_arr(std::move(res)); }
        size_t p = 0;
        while (true) {
          size_t f = t->sval.find(sep, p);
          if (f == std::string::npos) { res.push_back(JsValue::make_str(t->sval.substr(p))); break; }
          res.push_back(JsValue::make_str(t->sval.substr(p, f - p)));
          p = f + sep.size();
        }
        return JsValue::make_arr(std::move(res));
      });
      if (prop == "replace") return JsValue::make_native([](const JsValPtr& t, const std::vector<JsValPtr>& a) {
        if (a.size() < 2) return t;
        std::string s = t->sval, k = a[0]->to_str(), v = a[1]->to_str();
        size_t p = s.find(k);
        if (p != std::string::npos) s.replace(p, k.size(), v);
        return JsValue::make_str(s);
      });
    }
    if (obj->type == JsType::Array) {
      if (prop == "length") return JsValue::make_num(static_cast<double>(obj->arr.size()));
      if (prop == "push") return JsValue::make_native([](const JsValPtr& t, const std::vector<JsValPtr>& a) {
        for (const auto& x : a) t->arr.push_back(x);
        return JsValue::make_num(static_cast<double>(t->arr.size()));
      });
      if (prop == "pop") return JsValue::make_native([](const JsValPtr& t, const std::vector<JsValPtr>&) {
        if (t->arr.empty()) return JsValue::make_undef();
        auto v = t->arr.back(); t->arr.pop_back(); return v;
      });
      if (prop == "join") return JsValue::make_native([](const JsValPtr& t, const std::vector<JsValPtr>& a) {
        std::string sep = a.empty() ? "," : a[0]->to_str(), out;
        for (size_t i = 0; i < t->arr.size(); ++i) { if (i > 0) out += sep; out += t->arr[i]->to_str(); }
        return JsValue::make_str(out);
      });
      if (prop == "forEach") return JsValue::make_native([this](const JsValPtr& t, const std::vector<JsValPtr>& a) {
        if (!a.empty()) for (size_t i = 0; i < t->arr.size(); ++i) call_fn(a[0], JsValue::make_undef(), {t->arr[i], JsValue::make_num(static_cast<double>(i)), t});
        return JsValue::make_undef();
      });
      if (prop == "map") return JsValue::make_native([this](const JsValPtr& t, const std::vector<JsValPtr>& a) {
        std::vector<JsValPtr> res;
        if (!a.empty()) for (size_t i = 0; i < t->arr.size(); ++i) res.push_back(call_fn(a[0], JsValue::make_undef(), {t->arr[i], JsValue::make_num(static_cast<double>(i)), t}));
        return JsValue::make_arr(std::move(res));
      });
      if (prop == "filter") return JsValue::make_native([this](const JsValPtr& t, const std::vector<JsValPtr>& a) {
        std::vector<JsValPtr> res;
        if (!a.empty()) for (size_t i = 0; i < t->arr.size(); ++i) if (call_fn(a[0], JsValue::make_undef(), {t->arr[i], JsValue::make_num(static_cast<double>(i)), t})->to_bool()) res.push_back(t->arr[i]);
        return JsValue::make_arr(std::move(res));
      });
      if (prop == "includes") return JsValue::make_native([](const JsValPtr& t, const std::vector<JsValPtr>& a) {
        if (a.empty()) return JsValue::make_bool(false);
        for (const auto& x : t->arr) if (x->to_str() == a[0]->to_str()) return JsValue::make_bool(true);
        return JsValue::make_bool(false);
      });
      try {
        size_t idx = std::stoul(prop);
        if (idx < obj->arr.size()) return obj->arr[idx];
      } catch (...) {}
    }
    auto it = obj->props.find(prop);
    return it == obj->props.end() ? JsValue::make_undef() : it->second;
  }

  void set_prop(const JsValPtr& obj, const std::string& prop, const JsValPtr& val) {
    if (!obj || (obj->type != JsType::Object && obj->type != JsType::Array)) return;
    if (obj->type == JsType::Array) {
      try {
        size_t idx = std::stoul(prop);
        if (idx >= obj->arr.size()) obj->arr.resize(idx + 1, JsValue::make_undef());
        obj->arr[idx] = val;
        return;
      } catch (...) {}
    }
    // Live document.title / document.cookie setters
    if (obj == doc_obj_) {
      if (prop == "title") {
        page_title = val->to_str();
        obj->props["title"] = JsValue::make_str(page_title);
        if (on_title_change) on_title_change(page_title);
        return;
      }
      if (prop == "cookie" && net) {
        net->set_cookie_for_host(extract_host_from_url(page_url), val->to_str());
        return;
      }
    }
    if (obj == loc_obj_ && prop == "href") {
      if (on_navigate) on_navigate(resolve_url(page_url, val->to_str()));
      return;
    }
    // Live element.style.* mutations
    if (obj->dom_node && obj->props.find("tagName") == obj->props.end()) {
      obj->dom_node->js_inline_style[camel_to_kebab(prop)] = val->to_str();
      dom_mutated = true;
      obj->props[prop] = val;
      return;
    }
    // Live DOM element property setters
    if (obj->dom_node) {
      if (prop == "textContent" || prop == "innerText") {
        obj->dom_node->set_text_content(val->to_str());
        dom_mutated = true;
      } else if (prop == "innerHTML") {
        obj->dom_node->children.clear();
        auto frag = parse_html_fragment(val->to_str());
        for (const auto& c : frag->children) obj->dom_node->append_child(c);
        dom_mutated = true;
      } else if (prop == "className") {
        obj->dom_node->set_attr("class", val->to_str());
        dom_mutated = true;
      } else if (prop == "value") {
        obj->dom_node->input_value = val->to_str();
        dom_mutated = true;
      } else if (prop == "checked") {
        obj->dom_node->checked = val->to_bool();
        dom_mutated = true;
      } else if (prop == "id" || prop == "href" || prop == "src") {
        obj->dom_node->set_attr(prop, val->to_str());
        dom_mutated = true;
      }
    }
    obj->props[prop] = val;
  }

  JsValPtr exec(const JsNodePtr& n, const JsEnvPtr& env, Flow& fl) {
    if (!n || fl.ret || fl.brk || fl.cont || ++steps_ > kMaxSteps) return JsValue::make_undef();
    switch (n->kind) {
      case AstKind::Program:
      case AstKind::Block: {
        auto sub = (n->kind == AstKind::Block) ? std::make_shared<JsEnv>(env) : env;
        JsValPtr last = JsValue::make_undef();
        for (const auto& s : n->list) {
          last = exec(s, sub, fl);
          if (fl.ret || fl.brk || fl.cont || steps_ > kMaxSteps) break;
        }
        return last;
      }
      case AstKind::VarDecl: {
        JsValPtr v = n->a ? exec(n->a, env, fl) : JsValue::make_undef();
        env->define(n->name, v);
        return v;
      }
      case AstKind::Literal: return n->lit ? n->lit : JsValue::make_undef();
      case AstKind::Template: {
        // Interpolate `${expr}` inside template literals
        const std::string& raw = n->name;
        std::string out;
        for (size_t i = 0; i < raw.size();) {
          if (i + 1 < raw.size() && raw[i] == '$' && raw[i + 1] == '{') {
            size_t end = raw.find('}', i + 2);
            if (end != std::string::npos) {
              std::string expr_src = raw.substr(i + 2, end - i - 2);
              Flow sub_fl;
              JsParser p(js_tokenize(expr_src));
              out += exec(p.parse_program(), env, sub_fl)->to_str();
              i = end + 1;
              continue;
            }
          }
          out.push_back(raw[i++]);
        }
        return JsValue::make_str(out);
      }
      case AstKind::Ident: return env->get(n->name);
      case AstKind::ArrayLit: {
        std::vector<JsValPtr> items;
        for (const auto& e : n->list) items.push_back(exec(e, env, fl));
        return JsValue::make_arr(std::move(items));
      }
      case AstKind::ObjectLit: {
        auto o = JsValue::make_obj();
        for (const auto& kv : n->entries) o->props[kv.first] = exec(kv.second, env, fl);
        return o;
      }
      case AstKind::FuncExpr: {
        auto fn = std::make_shared<JsValue>();
        fn->type = JsType::Function;
        fn->params = n->params;
        fn->body = n->a;
        fn->closure = env;
        return fn;
      }
      case AstKind::If: {
        if (exec(n->a, env, fl)->to_bool()) return exec(n->b, env, fl);
        if (n->c) return exec(n->c, env, fl);
        return JsValue::make_undef();
      }
      case AstKind::While: {
        while (steps_ <= kMaxSteps && exec(n->a, env, fl)->to_bool()) {
          exec(n->b, env, fl);
          if (fl.ret) break;
          if (fl.brk) { fl.brk = false; break; }
          fl.cont = false;
        }
        return JsValue::make_undef();
      }
      case AstKind::For: {
        auto lenv = std::make_shared<JsEnv>(env);
        if (n->a) exec(n->a, lenv, fl);
        while (steps_ <= kMaxSteps && (!n->b || exec(n->b, lenv, fl)->to_bool())) {
          exec(n->d, lenv, fl);
          if (fl.ret) break;
          if (fl.brk) { fl.brk = false; break; }
          fl.cont = false;
          if (n->c) exec(n->c, lenv, fl);
        }
        return JsValue::make_undef();
      }
      case AstKind::ForOf: {
        auto col = exec(n->a, env, fl);
        auto lenv = std::make_shared<JsEnv>(env);
        if (n->op == "of" && col->type == JsType::Array) {
          for (const auto& it : col->arr) {
            lenv->define(n->name, it);
            exec(n->b, lenv, fl);
            if (fl.ret) break;
            if (fl.brk) { fl.brk = false; break; }
            fl.cont = false;
          }
        } else if (n->op == "in" && col->type == JsType::Object) {
          for (const auto& kv : col->props) {
            lenv->define(n->name, JsValue::make_str(kv.first));
            exec(n->b, lenv, fl);
            if (fl.ret) break;
            if (fl.brk) { fl.brk = false; break; }
            fl.cont = false;
          }
        }
        return JsValue::make_undef();
      }
      case AstKind::Return: {
        JsValPtr rv = n->a ? exec(n->a, env, fl) : JsValue::make_undef();
        fl.ret = true;
        fl.val = rv;
        return fl.val;
      }
      case AstKind::Break: fl.brk = true; return JsValue::make_undef();
      case AstKind::Continue: fl.cont = true; return JsValue::make_undef();
      case AstKind::TryCatch: {
        try { exec(n->a, env, fl); } catch (...) { if (n->b) exec(n->b, env, fl); }
        if (n->c) exec(n->c, env, fl);
        return JsValue::make_undef();
      }
      case AstKind::Throw: return JsValue::make_undef();
      case AstKind::Unary: {
        auto v = exec(n->a, env, fl);
        if (n->op == "!") return JsValue::make_bool(!v->to_bool());
        if (n->op == "-") return JsValue::make_num(-v->to_num());
        if (n->op == "+") return JsValue::make_num(v->to_num());
        if (n->op == "typeof") {
          switch (v->type) {
            case JsType::Undefined: return JsValue::make_str("undefined");
            case JsType::Bool: return JsValue::make_str("boolean");
            case JsType::Number: return JsValue::make_str("number");
            case JsType::String: return JsValue::make_str("string");
            case JsType::Function: case JsType::NativeFn: return JsValue::make_str("function");
            default: return JsValue::make_str("object");
          }
        }
        return JsValue::make_undef();
      }
      case AstKind::Update: {
        auto cur = exec(n->a, env, fl);
        double old_v = cur->to_num();
        double new_v = (n->op == "++") ? old_v + 1.0 : old_v - 1.0;
        auto nv = JsValue::make_num(new_v);
        if (n->a->kind == AstKind::Ident) env->assign(n->a->name, nv);
        else if (n->a->kind == AstKind::Member) set_prop(exec(n->a->a, env, fl), n->a->name, nv);
        return n->postfix ? JsValue::make_num(old_v) : nv;
      }
      case AstKind::Binary: {
        auto l = exec(n->a, env, fl);
        if (n->op == "&&") return l->to_bool() ? exec(n->b, env, fl) : l;
        if (n->op == "||") return l->to_bool() ? l : exec(n->b, env, fl);
        if (n->op == "??") return (l->type != JsType::Null && l->type != JsType::Undefined) ? l : exec(n->b, env, fl);
        auto r = exec(n->b, env, fl);
        if (n->op == "+") {
          if (l->type == JsType::String || r->type == JsType::String) return JsValue::make_str(l->to_str() + r->to_str());
          return JsValue::make_num(l->to_num() + r->to_num());
        }
        if (n->op == "-") return JsValue::make_num(l->to_num() - r->to_num());
        if (n->op == "*") return JsValue::make_num(l->to_num() * r->to_num());
        if (n->op == "/") return JsValue::make_num(l->to_num() / r->to_num());
        if (n->op == "%") return JsValue::make_num(std::fmod(l->to_num(), r->to_num()));
        if (n->op == "<") return JsValue::make_bool(l->to_num() < r->to_num());
        if (n->op == "<=") return JsValue::make_bool(l->to_num() <= r->to_num());
        if (n->op == ">") return JsValue::make_bool(l->to_num() > r->to_num());
        if (n->op == ">=") return JsValue::make_bool(l->to_num() >= r->to_num());
        if (n->op == "===" || n->op == "==") {
          if (l->type == r->type) {
            if (l->type == JsType::Number) return JsValue::make_bool(l->nval == r->nval);
            if (l->type == JsType::String) return JsValue::make_bool(l->sval == r->sval);
            if (l->type == JsType::Bool) return JsValue::make_bool(l->bval == r->bval);
            if (l->type == JsType::Null || l->type == JsType::Undefined) return JsValue::make_bool(true);
            return JsValue::make_bool(l.get() == r.get());
          }
          if (n->op == "==") return JsValue::make_bool(l->to_str() == r->to_str());
          return JsValue::make_bool(false);
        }
        if (n->op == "!==" || n->op == "!=") {
          JsNode tmp = *n; tmp.op = (n->op == "!==") ? "===" : "==";
          return JsValue::make_bool(!exec(std::make_shared<JsNode>(tmp), env, fl)->to_bool());
        }
        return JsValue::make_undef();
      }
      case AstKind::Ternary: return exec(n->a, env, fl)->to_bool() ? exec(n->b, env, fl) : exec(n->c, env, fl);
      case AstKind::Assign: {
        auto rv = exec(n->b, env, fl);
        auto combine = [&](const JsValPtr& cur) {
          if (n->op == "=") return rv;
          if (n->op == "+=") return (cur->type == JsType::String || rv->type == JsType::String) ? JsValue::make_str(cur->to_str() + rv->to_str()) : JsValue::make_num(cur->to_num() + rv->to_num());
          if (n->op == "-=") return JsValue::make_num(cur->to_num() - rv->to_num());
          if (n->op == "*=") return JsValue::make_num(cur->to_num() * rv->to_num());
          if (n->op == "/=") return JsValue::make_num(cur->to_num() / rv->to_num());
          return rv;
        };
        if (n->a->kind == AstKind::Ident) {
          auto nv = combine(env->get(n->a->name));
          env->assign(n->a->name, nv);
          return nv;
        }
        if (n->a->kind == AstKind::Member) {
          auto o = exec(n->a->a, env, fl);
          auto nv = combine(get_prop(o, n->a->name));
          set_prop(o, n->a->name, nv);
          return nv;
        }
        if (n->a->kind == AstKind::Index) {
          auto o = exec(n->a->a, env, fl);
          std::string k = exec(n->a->b, env, fl)->to_str();
          auto nv = combine(get_prop(o, k));
          set_prop(o, k, nv);
          return nv;
        }
        return rv;
      }
      case AstKind::Member: {
        auto o = exec(n->a, env, fl);
        if (n->optional && (o->type == JsType::Null || o->type == JsType::Undefined)) return JsValue::make_undef();
        return get_prop(o, n->name);
      }
      case AstKind::Index: {
        auto o = exec(n->a, env, fl);
        std::string k = exec(n->b, env, fl)->to_str();
        return get_prop(o, k);
      }
      case AstKind::Call: {
        JsValPtr this_val = JsValue::make_undef();
        JsValPtr callee;
        if (n->a->kind == AstKind::Member) {
          this_val = exec(n->a->a, env, fl);
          if (n->a->optional && (this_val->type == JsType::Null || this_val->type == JsType::Undefined)) return JsValue::make_undef();
          callee = get_prop(this_val, n->a->name);
        } else if (n->a->kind == AstKind::Index) {
          this_val = exec(n->a->a, env, fl);
          callee = get_prop(this_val, exec(n->a->b, env, fl)->to_str());
        } else {
          callee = exec(n->a, env, fl);
        }
        std::vector<JsValPtr> args;
        for (const auto& a : n->list) args.push_back(exec(a, env, fl));
        return call_fn(callee, this_val, args);
      }
    }
    return JsValue::make_undef();
  }

  JsValPtr doc_obj_;
  JsValPtr loc_obj_;

  void install_builtins() {
    auto win = JsValue::make_obj();
    doc_obj_ = JsValue::make_obj();
    loc_obj_ = JsValue::make_obj();
    ParsedUrl pu = parse_url(page_url);

    loc_obj_->props["href"] = JsValue::make_str(page_url);
    loc_obj_->props["protocol"] = JsValue::make_str(pu.scheme.empty() ? "https:" : pu.scheme + ":");
    loc_obj_->props["hostname"] = JsValue::make_str(pu.host);
    loc_obj_->props["host"] = JsValue::make_str(pu.host);
    loc_obj_->props["origin"] = JsValue::make_str(pu.origin());
    loc_obj_->props["pathname"] = JsValue::make_str(pu.path.empty() ? "/" : pu.path);
    loc_obj_->props["search"] = JsValue::make_str(pu.query.empty() ? "" : "?" + pu.query);
    loc_obj_->props["hash"] = JsValue::make_str(pu.fragment.empty() ? "" : "#" + pu.fragment);
    loc_obj_->props["assign"] = JsValue::make_native([this](const JsValPtr&, const std::vector<JsValPtr>& a) {
      if (!a.empty() && on_navigate) on_navigate(resolve_url(page_url, a[0]->to_str()));
      return JsValue::make_undef();
    });
    loc_obj_->props["replace"] = loc_obj_->props["assign"];
    loc_obj_->props["reload"] = JsValue::make_native([this](const JsValPtr&, const std::vector<JsValPtr>&) {
      if (on_navigate) on_navigate(page_url);
      return JsValue::make_undef();
    });

    doc_obj_->props["title"] = JsValue::make_str(page_title);
    doc_obj_->props["URL"] = JsValue::make_str(page_url);
    doc_obj_->props["readyState"] = JsValue::make_str("complete");
    doc_obj_->props["cookie"] = JsValue::make_str(net ? net->get_cookies_for_host(pu.host) : "");
    doc_obj_->props["body"] = wrap_dom_node(dom_find_tag(document_root, "body"));
    doc_obj_->props["head"] = wrap_dom_node(dom_find_tag(document_root, "head"));
    doc_obj_->props["documentElement"] = wrap_dom_node(dom_find_tag(document_root, "html"));
    doc_obj_->props["getElementById"] = JsValue::make_native([this](const JsValPtr&, const std::vector<JsValPtr>& a) {
      return a.empty() ? JsValue::make_null() : wrap_dom_node(dom_get_element_by_id(document_root, a[0]->to_str()));
    });
    doc_obj_->props["querySelector"] = JsValue::make_native([this](const JsValPtr&, const std::vector<JsValPtr>& a) {
      return a.empty() ? JsValue::make_null() : wrap_dom_node(dom_query_selector(document_root, a[0]->to_str()));
    });
    doc_obj_->props["querySelectorAll"] = JsValue::make_native([this](const JsValPtr&, const std::vector<JsValPtr>& a) {
      std::vector<DomNodePtr> hits;
      if (!a.empty()) dom_query_selector_all(document_root, a[0]->to_str(), hits);
      std::vector<JsValPtr> res;
      for (const auto& h : hits) res.push_back(wrap_dom_node(h));
      return JsValue::make_arr(std::move(res));
    });
    doc_obj_->props["createElement"] = JsValue::make_native([this](const JsValPtr&, const std::vector<JsValPtr>& a) {
      auto el = std::make_shared<DomNode>();
      el->type = DomNodeType::Element;
      el->tag = a.empty() ? "div" : to_lower_str(a[0]->to_str());
      return wrap_dom_node(el);
    });
    doc_obj_->props["addEventListener"] = JsValue::make_native([this](const JsValPtr&, const std::vector<JsValPtr>& a) {
      if (a.size() >= 2 && a[0]->to_str() == "DOMContentLoaded") call_fn(a[1], doc_obj_, {});
      else if (a.size() >= 2 && document_root) listeners[document_root.get()][a[0]->to_str()].push_back(a[1]);
      return JsValue::make_undef();
    });

    // Persistent SQLite localStorage
    auto ls = JsValue::make_obj();
    std::string orig = pu.origin().empty() ? "sira://local" : pu.origin();
    ls->props["getItem"] = JsValue::make_native([this, orig](const JsValPtr&, const std::vector<JsValPtr>& a) {
      if (a.empty() || !net) return JsValue::make_null();
      bool found = false;
      std::string v = net->storage.get_item(orig, a[0]->to_str(), &found);
      return found ? JsValue::make_str(v) : JsValue::make_null();
    });
    ls->props["setItem"] = JsValue::make_native([this, orig](const JsValPtr&, const std::vector<JsValPtr>& a) {
      if (a.size() >= 2 && net) net->storage.set_item(orig, a[0]->to_str(), a[1]->to_str());
      return JsValue::make_undef();
    });
    ls->props["removeItem"] = JsValue::make_native([this, orig](const JsValPtr&, const std::vector<JsValPtr>& a) {
      if (!a.empty() && net) net->storage.remove_item(orig, a[0]->to_str());
      return JsValue::make_undef();
    });
    ls->props["clear"] = JsValue::make_native([this, orig](const JsValPtr&, const std::vector<JsValPtr>&) {
      if (net) net->storage.clear_origin(orig);
      return JsValue::make_undef();
    });

    auto cons = JsValue::make_obj();
    auto log_fn = JsValue::make_native([this](const JsValPtr&, const std::vector<JsValPtr>& a) {
      std::string s;
      for (size_t i = 0; i < a.size(); ++i) { if (i > 0) s += " "; s += a[i]->to_str(); }
      if (console_logs.size() < 100) console_logs.push_back(s);
      return JsValue::make_undef();
    });
    cons->props["log"] = log_fn; cons->props["warn"] = log_fn; cons->props["error"] = log_fn; cons->props["info"] = log_fn;

    auto math_obj = JsValue::make_obj();
    math_obj->props["PI"] = JsValue::make_num(3.14159265358979323846);
    math_obj->props["floor"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) { return JsValue::make_num(a.empty() ? NAN : std::floor(a[0]->to_num())); });
    math_obj->props["ceil"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) { return JsValue::make_num(a.empty() ? NAN : std::ceil(a[0]->to_num())); });
    math_obj->props["round"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) { return JsValue::make_num(a.empty() ? NAN : std::round(a[0]->to_num())); });
    math_obj->props["abs"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) { return JsValue::make_num(a.empty() ? NAN : std::abs(a[0]->to_num())); });
    math_obj->props["sqrt"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) { return JsValue::make_num(a.empty() ? NAN : std::sqrt(a[0]->to_num())); });
    math_obj->props["min"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) {
      double m = INFINITY; for (const auto& x : a) m = std::min(m, x->to_num()); return JsValue::make_num(m);
    });
    math_obj->props["max"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) {
      double m = -INFINITY; for (const auto& x : a) m = std::max(m, x->to_num()); return JsValue::make_num(m);
    });

    auto nav = JsValue::make_obj();
    nav->props["userAgent"] = JsValue::make_str(kSiraEngineUserAgent);
    nav->props["language"] = JsValue::make_str("en-US");
    nav->props["platform"] = JsValue::make_str("siraOS aarch64");

    auto date_obj = JsValue::make_obj();
    date_obj->props["now"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>&) {
      auto ms = std::chrono::duration_cast<std::chrono::milliseconds>(std::chrono::system_clock::now().time_since_epoch()).count();
      return JsValue::make_num(static_cast<double>(ms));
    });

    auto json_obj = JsValue::make_obj();
    json_obj->props["stringify"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) {
      if (a.empty()) return JsValue::make_str("undefined");
      std::function<std::string(const JsValPtr&)> ser = [&](const JsValPtr& v) -> std::string {
        if (!v || v->type == JsType::Null || v->type == JsType::Undefined) return "null";
        if (v->type == JsType::Bool) return v->bval ? "true" : "false";
        if (v->type == JsType::Number) return v->to_str();
        if (v->type == JsType::String) return "\"" + v->sval + "\"";
        if (v->type == JsType::Array) {
          std::string s = "[";
          for (size_t i = 0; i < v->arr.size(); ++i) { if (i > 0) s += ","; s += ser(v->arr[i]); }
          return s + "]";
        }
        std::string s = "{";
        bool first = true;
        for (const auto& kv : v->props) {
          if (kv.second->type == JsType::NativeFn || kv.second->type == JsType::Function) continue;
          if (!first) s += ",";
          first = false;
          s += "\"" + kv.first + "\":" + ser(kv.second);
        }
        return s + "}";
      };
      return JsValue::make_str(ser(a[0]));
    });

    auto fetch_fn = JsValue::make_native([this](const JsValPtr&, const std::vector<JsValPtr>& a) {
      auto prom = JsValue::make_obj();
      NetResponse resp;
      if (!a.empty() && net) resp = net->fetch(resolve_url(page_url, a[0]->to_str()), "GET", "", "", page_url, 6);
      auto res_obj = JsValue::make_obj();
      res_obj->props["ok"] = JsValue::make_bool(resp.ok);
      res_obj->props["status"] = JsValue::make_num(static_cast<double>(resp.status_code));
      res_obj->props["text"] = JsValue::make_native([body = resp.body](const JsValPtr&, const std::vector<JsValPtr>&) {
        auto p2 = JsValue::make_obj();
        p2->props["then"] = JsValue::make_native([body](const JsValPtr&, const std::vector<JsValPtr>&) { return JsValue::make_str(body); });
        return JsValue::make_str(body);
      });
      prom->props["then"] = JsValue::make_native([this, res_obj](const JsValPtr&, const std::vector<JsValPtr>& cb) {
        if (!cb.empty()) call_fn(cb[0], JsValue::make_undef(), {res_obj});
        auto p2 = JsValue::make_obj();
        p2->props["catch"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>&) { return JsValue::make_undef(); });
        return p2;
      });
      prom->props["catch"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>&) { return JsValue::make_undef(); });
      return prom;
    });

    win->props["document"] = doc_obj_;
    win->props["location"] = loc_obj_;
    win->props["localStorage"] = ls;
    win->props["sessionStorage"] = ls;
    win->props["navigator"] = nav;
    win->props["console"] = cons;
    win->props["Math"] = math_obj;
    win->props["Date"] = date_obj;
    win->props["JSON"] = json_obj;
    win->props["fetch"] = fetch_fn;
    win->props["innerWidth"] = JsValue::make_num(vp_w);
    win->props["innerHeight"] = JsValue::make_num(vp_h);
    win->props["scrollY"] = JsValue::make_num(scroll_y);
    win->props["scrollTo"] = JsValue::make_native([this](const JsValPtr&, const std::vector<JsValPtr>& a) {
      double y = 0;
      if (a.size() >= 2) y = a[1]->to_num();
      else if (a.size() == 1 && a[0]->type == JsType::Object) y = get_prop(a[0], "top")->to_num();
      scroll_y = std::max(0.0, y);
      if (on_scroll_to) on_scroll_to(scroll_y);
      return JsValue::make_undef();
    });
    win->props["addEventListener"] = JsValue::make_native([this](const JsValPtr&, const std::vector<JsValPtr>& a) {
      if (a.size() >= 2 && a[0]->to_str() == "load") call_fn(a[1], JsValue::make_undef(), {});
      return JsValue::make_undef();
    });
    win->props["setTimeout"] = JsValue::make_native([this](const JsValPtr&, const std::vector<JsValPtr>& a) {
      if (!a.empty() && (a.size() < 2 || a[1]->to_num() <= 50)) call_fn(a[0], JsValue::make_undef(), {});
      return JsValue::make_num(1);
    });
    win->props["clearTimeout"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>&) { return JsValue::make_undef(); });
    win->props["requestAnimationFrame"] = JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>&) { return JsValue::make_num(1); });
    win->props["window"] = win;
    win->props["self"] = win;

    global_->define("window", win);
    global_->define("self", win);
    global_->define("globalThis", win);
    global_->define("document", doc_obj_);
    global_->define("location", loc_obj_);
    global_->define("localStorage", ls);
    global_->define("sessionStorage", ls);
    global_->define("navigator", nav);
    global_->define("console", cons);
    global_->define("Math", math_obj);
    global_->define("Date", date_obj);
    global_->define("JSON", json_obj);
    global_->define("fetch", fetch_fn);
    global_->define("setTimeout", win->props["setTimeout"]);
    global_->define("clearTimeout", win->props["clearTimeout"]);
    global_->define("requestAnimationFrame", win->props["requestAnimationFrame"]);
    global_->define("parseInt", JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) {
      try { return JsValue::make_num(a.empty() ? NAN : static_cast<double>(std::stoll(a[0]->to_str()))); } catch (...) { return JsValue::make_num(NAN); }
    }));
    global_->define("parseFloat", JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) {
      try { return JsValue::make_num(a.empty() ? NAN : std::stod(a[0]->to_str())); } catch (...) { return JsValue::make_num(NAN); }
    }));
    global_->define("Number", JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) {
      return JsValue::make_num(a.empty() ? 0.0 : a[0]->to_num());
    }));
    global_->define("String", JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) {
      return JsValue::make_str(a.empty() ? "" : a[0]->to_str());
    }));
    global_->define("Boolean", JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) {
      return JsValue::make_bool(!a.empty() && a[0]->to_bool());
    }));
    global_->define("encodeURIComponent", JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) {
      return JsValue::make_str(a.empty() ? "" : url_encode(a[0]->to_str()));
    }));
    global_->define("decodeURIComponent", JsValue::make_native([](const JsValPtr&, const std::vector<JsValPtr>& a) {
      return JsValue::make_str(a.empty() ? "" : url_decode(a[0]->to_str()));
    }));
  }
};

}  // namespace sira_engine
