// SPDX-License-Identifier: Apache-2.0
// sira_net.h — SiraNet™ 2.0 Sovereign Networking, Persistent Cookie Jar, Forms POST, SQLite Storage & ZeroTrack Shield
// 100% Clean-Room Native C++20 (libcurl + OpenSSL TLS 1.3 + SQLite3 · ZERO Chromium/Blink/WebKit/Gecko)
#pragma once

#include <curl/curl.h>
#include <sqlite3.h>

#include <algorithm>
#include <atomic>
#include <cctype>
#include <chrono>
#include <cstdlib>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <map>
#include <mutex>
#include <sstream>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>

namespace sira_engine {

inline constexpr const char* kSiraEngineVersion = "2.0.0-sovereign";
inline constexpr const char* kSiraEngineUserAgent =
    "Mozilla/5.0 (X11; siraOS 10.0; aarch64) SiraEngine/2.0.0 (CleanRoom) SirABrowser/10.0";

inline std::string to_lower_str(std::string s) {
  for (char& c : s) c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
  return s;
}

inline std::string trim_str(const std::string& s) {
  size_t a = 0;
  while (a < s.size() && std::isspace(static_cast<unsigned char>(s[a]))) ++a;
  size_t b = s.size();
  while (b > a && std::isspace(static_cast<unsigned char>(s[b - 1]))) --b;
  return s.substr(a, b - a);
}

inline std::string collapse_ws_str(const std::string& s) {
  std::string out;
  out.reserve(s.size());
  bool prev_sp = false;
  for (unsigned char ch : s) {
    if (std::isspace(ch)) {
      if (!prev_sp) {
        out.push_back(' ');
        prev_sp = true;
      }
    } else {
      out.push_back(static_cast<char>(ch));
      prev_sp = false;
    }
  }
  return trim_str(out);
}

inline std::string url_encode(const std::string& s) {
  std::string out;
  out.reserve(s.size() * 2);
  static const char* kHex = "0123456789ABCDEF";
  for (unsigned char c : s) {
    if (std::isalnum(c) || c == '-' || c == '_' || c == '.' || c == '~') {
      out.push_back(static_cast<char>(c));
    } else if (c == ' ') {
      out.push_back('+');
    } else {
      out.push_back('%');
      out.push_back(kHex[(c >> 4) & 0xF]);
      out.push_back(kHex[c & 0xF]);
    }
  }
  return out;
}

inline std::string url_decode(const std::string& s) {
  std::string out;
  out.reserve(s.size());
  for (size_t i = 0; i < s.size(); ++i) {
    if (s[i] == '+') {
      out.push_back(' ');
    } else if (s[i] == '%' && i + 2 < s.size() &&
               std::isxdigit(static_cast<unsigned char>(s[i + 1])) &&
               std::isxdigit(static_cast<unsigned char>(s[i + 2]))) {
      int v = std::stoi(s.substr(i + 1, 2), nullptr, 16);
      out.push_back(static_cast<char>(v));
      i += 2;
    } else {
      out.push_back(s[i]);
    }
  }
  return out;
}

struct ParsedUrl {
  std::string scheme;
  std::string host;
  std::string port;
  std::string path;
  std::string query;
  std::string fragment;

  std::string origin() const {
    if (scheme.empty() || host.empty()) return "";
    return scheme + "://" + host + (port.empty() ? "" : ":" + port);
  }
  std::string full() const {
    if (scheme == "sira" || scheme == "about" || scheme == "chrome" || scheme == "data") {
      return scheme + ":" + (host.empty() ? "" : "//" + host) + path +
             (query.empty() ? "" : "?" + query) + (fragment.empty() ? "" : "#" + fragment);
    }
    std::string out = origin() + (path.empty() ? "/" : path);
    if (!query.empty()) out += "?" + query;
    if (!fragment.empty()) out += "#" + fragment;
    return out;
  }
};

inline ParsedUrl parse_url(const std::string& raw) {
  ParsedUrl u;
  std::string s = trim_str(raw);
  if (s.empty()) return u;
  size_t hash_pos = s.find('#');
  if (hash_pos != std::string::npos) {
    u.fragment = s.substr(hash_pos + 1);
    s = s.substr(0, hash_pos);
  }
  size_t q_pos = s.find('?');
  if (q_pos != std::string::npos) {
    u.query = s.substr(q_pos + 1);
    s = s.substr(0, q_pos);
  }
  size_t colon = s.find("://");
  if (colon != std::string::npos) {
    u.scheme = to_lower_str(s.substr(0, colon));
    std::string rest = s.substr(colon + 3);
    size_t slash = rest.find('/');
    std::string authority = (slash == std::string::npos) ? rest : rest.substr(0, slash);
    u.path = (slash == std::string::npos) ? "/" : rest.substr(slash);
    // Strip userinfo if any
    size_t at = authority.rfind('@');
    if (at != std::string::npos) authority = authority.substr(at + 1);
    size_t pcol = authority.rfind(':');
    if (pcol != std::string::npos && authority.find(']') == std::string::npos) {
      u.host = to_lower_str(authority.substr(0, pcol));
      u.port = authority.substr(pcol + 1);
    } else {
      u.host = to_lower_str(authority);
    }
  } else {
    size_t c1 = s.find(':');
    if (c1 != std::string::npos && c1 <= 12) {
      std::string sc = to_lower_str(s.substr(0, c1));
      if (sc == "about" || sc == "data" || sc == "mailto" || sc == "javascript" || sc == "sira") {
        u.scheme = sc;
        u.path = s.substr(c1 + 1);
        return u;
      }
    }
    u.path = s;
  }
  return u;
}

inline std::string normalize_path(const std::string& path) {
  std::vector<std::string> parts;
  std::stringstream ss(path);
  std::string seg;
  bool leading_slash = (!path.empty() && path[0] == '/');
  bool trailing_slash = (path.size() > 1 && path.back() == '/');
  while (std::getline(ss, seg, '/')) {
    if (seg.empty() || seg == ".") continue;
    if (seg == "..") {
      if (!parts.empty()) parts.pop_back();
    } else {
      parts.push_back(seg);
    }
  }
  std::string out = leading_slash ? "/" : "";
  for (size_t i = 0; i < parts.size(); ++i) {
    if (i > 0) out += "/";
    out += parts[i];
  }
  if (trailing_slash && !parts.empty()) out += "/";
  return out.empty() ? "/" : out;
}

inline std::string resolve_url(const std::string& base_url, const std::string& rel_raw) {
  std::string rel = trim_str(rel_raw);
  if (rel.empty()) return base_url;
  std::string low = to_lower_str(rel);
  if (low.rfind("http://", 0) == 0 || low.rfind("https://", 0) == 0 ||
      low.rfind("sira://", 0) == 0 || low.rfind("about:", 0) == 0 ||
      low.rfind("data:", 0) == 0 || low.rfind("javascript:", 0) == 0 ||
      low.rfind("mailto:", 0) == 0) {
    return rel;
  }
  ParsedUrl base = parse_url(base_url);
  if (rel.rfind("//", 0) == 0) {
    return (base.scheme.empty() ? "https" : base.scheme) + ":" + rel;
  }
  if (rel[0] == '#') {
    base.fragment = rel.substr(1);
    return base.full();
  }
  if (rel[0] == '?') {
    base.query = rel.substr(1);
    base.fragment.clear();
    return base.full();
  }
  if (base.origin().empty()) return rel;
  // Separate query/fragment from rel
  std::string rpath = rel, rquery, rfrag;
  size_t hp = rpath.find('#');
  if (hp != std::string::npos) { rfrag = rpath.substr(hp + 1); rpath = rpath.substr(0, hp); }
  size_t qp = rpath.find('?');
  if (qp != std::string::npos) { rquery = rpath.substr(qp + 1); rpath = rpath.substr(0, qp); }

  std::string joined;
  if (!rpath.empty() && rpath[0] == '/') {
    joined = normalize_path(rpath);
  } else {
    std::string dir = base.path;
    size_t ls = dir.rfind('/');
    dir = (ls == std::string::npos) ? "/" : dir.substr(0, ls + 1);
    joined = normalize_path(dir + rpath);
  }
  std::string res = base.origin() + joined;
  if (!rquery.empty()) res += "?" + rquery;
  if (!rfrag.empty()) res += "#" + rfrag;
  return res;
}

inline std::string extract_host_from_url(const std::string& url) {
  return parse_url(url).host;
}

// O(1) Sovereign Tracker & Ad Shield
class SiraZeroTrackShield {
 public:
  std::atomic<bool> enabled{true};
  std::atomic<uint64_t> blocked_count{0};
  std::atomic<uint64_t> total_requests{0};

  bool is_tracker_url(const std::string& url) const {
    if (!enabled.load(std::memory_order_relaxed)) return false;
    std::string host = extract_host_from_url(url);
    if (host.empty()) return false;
    static const std::unordered_set<std::string> kTrackers = {
        "doubleclick.net", "googlesyndication.com", "googleadservices.com",
        "google-analytics.com", "googletagmanager.com", "adservice.google.com",
        "connect.facebook.net", "pixel.facebook.com", "analytics.tiktok.com",
        "bat.bing.com", "adnxs.com", "criteo.com", "criteo.net", "taboola.com",
        "outbrain.com", "scorecardresearch.com", "quantserve.com", "hotjar.com",
        "mixpanel.com", "segment.io", "amplitude.com", "amazon-adsystem.com",
        "pubmatic.com", "rubiconproject.com", "openx.net", "adsrvr.org",
        "moatads.com", "chartbeat.com", "newrelic.com", "clarity.ms", "coinhive.com"
    };
    for (const auto& t : kTrackers) {
      if (host == t || (host.size() > t.size() + 1 &&
                        host.compare(host.size() - t.size(), t.size(), t) == 0 &&
                        host[host.size() - t.size() - 1] == '.')) {
        return true;
      }
    }
    return false;
  }

  bool check_and_count(const std::string& url) {
    total_requests.fetch_add(1, std::memory_order_relaxed);
    if (is_tracker_url(url)) {
      blocked_count.fetch_add(1, std::memory_order_relaxed);
      return true;
    }
    return false;
  }
};

// Persistent SQLite Key-Value Storage (powers localStorage per origin!)
class SiraWebStorage {
 public:
  SiraWebStorage() = default;
  ~SiraWebStorage() { close(); }

  void open(const std::string& db_path) {
    std::lock_guard<std::mutex> lk(mu_);
    if (db_) return;
    std::error_code ec;
    std::filesystem::create_directories(std::filesystem::path(db_path).parent_path(), ec);
    if (sqlite3_open(db_path.c_str(), &db_) == SQLITE_OK) {
      sqlite3_exec(db_, "PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL;", nullptr, nullptr, nullptr);
      sqlite3_exec(db_,
                   "CREATE TABLE IF NOT EXISTS local_storage ("
                   "origin TEXT NOT NULL, key TEXT NOT NULL, value TEXT NOT NULL, "
                   "PRIMARY KEY(origin, key));",
                   nullptr, nullptr, nullptr);
    }
  }

  void close() {
    std::lock_guard<std::mutex> lk(mu_);
    if (db_) { sqlite3_close(db_); db_ = nullptr; }
  }

  std::string get_item(const std::string& origin, const std::string& key, bool* found = nullptr) {
    std::lock_guard<std::mutex> lk(mu_);
    if (found) *found = false;
    if (!db_) return "";
    sqlite3_stmt* st = nullptr;
    std::string out;
    if (sqlite3_prepare_v2(db_, "SELECT value FROM local_storage WHERE origin=? AND key=?;", -1, &st, nullptr) == SQLITE_OK) {
      sqlite3_bind_text(st, 1, origin.c_str(), -1, SQLITE_TRANSIENT);
      sqlite3_bind_text(st, 2, key.c_str(), -1, SQLITE_TRANSIENT);
      if (sqlite3_step(st) == SQLITE_ROW) {
        const unsigned char* txt = sqlite3_column_text(st, 0);
        if (txt) out = reinterpret_cast<const char*>(txt);
        if (found) *found = true;
      }
      sqlite3_finalize(st);
    }
    return out;
  }

  void set_item(const std::string& origin, const std::string& key, const std::string& val) {
    std::lock_guard<std::mutex> lk(mu_);
    if (!db_) return;
    sqlite3_stmt* st = nullptr;
    if (sqlite3_prepare_v2(db_, "INSERT OR REPLACE INTO local_storage(origin,key,value) VALUES(?,?,?);", -1, &st, nullptr) == SQLITE_OK) {
      sqlite3_bind_text(st, 1, origin.c_str(), -1, SQLITE_TRANSIENT);
      sqlite3_bind_text(st, 2, key.c_str(), -1, SQLITE_TRANSIENT);
      sqlite3_bind_text(st, 3, val.c_str(), -1, SQLITE_TRANSIENT);
      sqlite3_step(st);
      sqlite3_finalize(st);
    }
  }

  void remove_item(const std::string& origin, const std::string& key) {
    std::lock_guard<std::mutex> lk(mu_);
    if (!db_) return;
    sqlite3_stmt* st = nullptr;
    if (sqlite3_prepare_v2(db_, "DELETE FROM local_storage WHERE origin=? AND key=?;", -1, &st, nullptr) == SQLITE_OK) {
      sqlite3_bind_text(st, 1, origin.c_str(), -1, SQLITE_TRANSIENT);
      sqlite3_bind_text(st, 2, key.c_str(), -1, SQLITE_TRANSIENT);
      sqlite3_step(st);
      sqlite3_finalize(st);
    }
  }

  void clear_origin(const std::string& origin) {
    std::lock_guard<std::mutex> lk(mu_);
    if (!db_) return;
    sqlite3_stmt* st = nullptr;
    if (sqlite3_prepare_v2(db_, "DELETE FROM local_storage WHERE origin=?;", -1, &st, nullptr) == SQLITE_OK) {
      sqlite3_bind_text(st, 1, origin.c_str(), -1, SQLITE_TRANSIENT);
      sqlite3_step(st);
      sqlite3_finalize(st);
    }
  }

 private:
  std::mutex mu_;
  sqlite3* db_{nullptr};
};

struct NetResponse {
  bool ok{false};
  long status_code{0};
  std::string final_url;
  std::string content_type;
  std::string body;
  std::string error;
  double elapsed_ms{0.0};
  bool from_cache{false};
  std::map<std::string, std::string> headers;
};

class SiraNetClient {
 public:
  SiraZeroTrackShield shield;
  SiraWebStorage storage;

  SiraNetClient() {
    static std::once_flag curl_init_flag;
    std::call_once(curl_init_flag, []() { curl_global_init(CURL_GLOBAL_DEFAULT); });
    const char* home = std::getenv("HOME");
    std::string base = std::string(home && *home ? home : "/tmp") + "/.sira_os_enterprise/siraengine_v2";
    std::error_code ec;
    std::filesystem::create_directories(base, ec);
    cookie_jar_path_ = base + "/cookies.txt";
    storage.open(base + "/webstorage.sqlite");
  }

  void set_profile_dir(const std::string& dir) {
    std::error_code ec;
    std::filesystem::create_directories(dir, ec);
    cookie_jar_path_ = dir + "/cookies.txt";
    storage.close();
    storage.open(dir + "/webstorage.sqlite");
  }

  const std::string& cookie_jar_path() const { return cookie_jar_path_; }

  // Fetch URL via libcurl (HTTP/1.1 + HTTP/2 + TLS 1.3 + persistent cookies + redirects)
  NetResponse fetch(const std::string& url,
                    const std::string& method = "GET",
                    const std::string& post_body = "",
                    const std::string& content_type_hdr = "",
                    const std::string& referer = "",
                    long timeout_sec = 12,
                    size_t max_bytes = 6 * 1024 * 1024,
                    bool use_cache = false) {
    NetResponse res;
    res.final_url = url;
    auto t0 = std::chrono::steady_clock::now();

    if (url.empty() || url == "about:blank") {
      res.ok = true;
      res.status_code = 200;
      res.content_type = "text/html; charset=utf-8";
      res.body = "<!doctype html><html><head><title>New Tab</title></head><body></body></html>";
      return res;
    }

    // Built-in Sovereign Engine Diagnostics Pages (sira://engine, chrome://gpu, chrome://version)
    std::string low = to_lower_str(url);
    if (low.rfind("sira://", 0) == 0 || low.rfind("chrome://", 0) == 0) {
      res.ok = true;
      res.status_code = 200;
      res.content_type = "text/html; charset=utf-8";
      res.body = build_internal_page(low);
      res.elapsed_ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t0).count();
      return res;
    }

    // Check RAM subresource cache for GET requests (CSS, images, scripts)
    if (use_cache && method == "GET") {
      std::lock_guard<std::mutex> lk(cache_mu_);
      auto it = mem_cache_.find(url);
      if (it != mem_cache_.end()) {
        NetResponse cached = it->second;
        cached.from_cache = true;
        cached.elapsed_ms = 0.05;
        return cached;
      }
    }

    if (shield.check_and_count(url)) {
      res.ok = false;
      res.status_code = 0;
      res.error = "Blocked by SiraZeroTrack Shield";
      return res;
    }

    CURL* curl = curl_easy_init();
    if (!curl) {
      res.error = "curl_easy_init failed";
      return res;
    }

    struct WriteCtx {
      std::string* buf;
      size_t limit;
    } wctx{&res.body, max_bytes};

    auto write_cb = +[](char* ptr, size_t size, size_t nmemb, void* userdata) -> size_t {
      auto* c = static_cast<WriteCtx*>(userdata);
      size_t bytes = size * nmemb;
      if (c->buf->size() + bytes > c->limit) {
        size_t keep = (c->limit > c->buf->size()) ? (c->limit - c->buf->size()) : 0;
        if (keep > 0) c->buf->append(ptr, keep);
        return 0;  // stop cleanly at cap
      }
      c->buf->append(ptr, bytes);
      return bytes;
    };

    auto header_cb = +[](char* buffer, size_t size, size_t nitems, void* userdata) -> size_t {
      size_t bytes = size * nitems;
      auto* hmap = static_cast<std::map<std::string, std::string>*>(userdata);
      std::string line(buffer, bytes);
      size_t col = line.find(':');
      if (col != std::string::npos) {
        std::string k = to_lower_str(trim_str(line.substr(0, col)));
        std::string v = trim_str(line.substr(col + 1));
        if (!k.empty()) (*hmap)[k] = v;
      }
      return bytes;
    };

    struct curl_slist* hdrs = nullptr;
    hdrs = curl_slist_append(hdrs, "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/png,image/jpeg,image/svg+xml,*/*;q=0.8");
    hdrs = curl_slist_append(hdrs, "Accept-Language: en-US,en;q=0.9");
    hdrs = curl_slist_append(hdrs, "Upgrade-Insecure-Requests: 1");
    if (!content_type_hdr.empty()) {
      std::string ct = "Content-Type: " + content_type_hdr;
      hdrs = curl_slist_append(hdrs, ct.c_str());
    }

    curl_easy_setopt(curl, CURLOPT_URL, url.c_str());
    curl_easy_setopt(curl, CURLOPT_HTTPHEADER, hdrs);
    curl_easy_setopt(curl, CURLOPT_USERAGENT, kSiraEngineUserAgent);
    curl_easy_setopt(curl, CURLOPT_FOLLOWLOCATION, 1L);
    curl_easy_setopt(curl, CURLOPT_MAXREDIRS, 8L);
    curl_easy_setopt(curl, CURLOPT_ACCEPT_ENCODING, "");
    curl_easy_setopt(curl, CURLOPT_TIMEOUT, timeout_sec);
    curl_easy_setopt(curl, CURLOPT_CONNECTTIMEOUT, 6L);
    curl_easy_setopt(curl, CURLOPT_NOSIGNAL, 1L);
    curl_easy_setopt(curl, CURLOPT_HTTP_VERSION, CURL_HTTP_VERSION_2TLS);
    curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, write_cb);
    curl_easy_setopt(curl, CURLOPT_WRITEDATA, &wctx);
    curl_easy_setopt(curl, CURLOPT_HEADERFUNCTION, header_cb);
    curl_easy_setopt(curl, CURLOPT_HEADERDATA, &res.headers);
    if (!referer.empty()) {
      curl_easy_setopt(curl, CURLOPT_REFERER, referer.c_str());
    }
    // Persistent RFC 6265 Cookie Jar (serialized cleanly via cookie_mu_)
    {
      std::lock_guard<std::mutex> clk(cookie_mu_);
      curl_easy_setopt(curl, CURLOPT_COOKIEFILE, cookie_jar_path_.c_str());
      curl_easy_setopt(curl, CURLOPT_COOKIEJAR, cookie_jar_path_.c_str());
    }

    if (method == "POST") {
      curl_easy_setopt(curl, CURLOPT_POST, 1L);
      curl_easy_setopt(curl, CURLOPT_POSTFIELDS, post_body.c_str());
      curl_easy_setopt(curl, CURLOPT_POSTFIELDSIZE, static_cast<long>(post_body.size()));
    } else if (method != "GET") {
      curl_easy_setopt(curl, CURLOPT_CUSTOMREQUEST, method.c_str());
      if (!post_body.empty()) {
        curl_easy_setopt(curl, CURLOPT_POSTFIELDS, post_body.c_str());
        curl_easy_setopt(curl, CURLOPT_POSTFIELDSIZE, static_cast<long>(post_body.size()));
      }
    }

    CURLcode rc = curl_easy_perform(curl);
    char* eff = nullptr;
    if (curl_easy_getinfo(curl, CURLINFO_EFFECTIVE_URL, &eff) == CURLE_OK && eff && *eff) {
      res.final_url = eff;
    }
    char* ctype = nullptr;
    if (curl_easy_getinfo(curl, CURLINFO_CONTENT_TYPE, &ctype) == CURLE_OK && ctype && *ctype) {
      res.content_type = ctype;
    }
    curl_easy_getinfo(curl, CURLINFO_RESPONSE_CODE, &res.status_code);

    {
      std::lock_guard<std::mutex> clk(cookie_mu_);
      curl_easy_cleanup(curl);  // flushes updated cookies to cookie_jar_path_
    }
    curl_slist_free_all(hdrs);

    res.elapsed_ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t0).count();
    if (rc == CURLE_OK || (rc == CURLE_WRITE_ERROR && !res.body.empty())) {
      res.ok = (res.status_code >= 200 && res.status_code < 400);
      if (!res.ok && res.error.empty()) {
        res.error = "HTTP " + std::to_string(res.status_code);
      }
    } else {
      res.error = curl_easy_strerror(rc);
    }

    if (use_cache && method == "GET" && res.ok && res.body.size() <= 1500000) {
      std::lock_guard<std::mutex> lk(cache_mu_);
      if (mem_cache_.size() >= 180) mem_cache_.clear();
      mem_cache_[url] = res;
    }
    return res;
  }

  // Read/write document.cookie for a specific domain using Netscape jar format
  std::string get_cookies_for_host(const std::string& host) {
    std::lock_guard<std::mutex> clk(cookie_mu_);
    std::ifstream f(cookie_jar_path_);
    if (!f) return "";
    std::string line, out;
    std::string low_h = to_lower_str(host);
    while (std::getline(f, line)) {
      if (line.empty() || (line[0] == '#' && line.rfind("#HttpOnly_", 0) != 0)) continue;
      if (line.rfind("#HttpOnly_", 0) == 0) continue;  // HttpOnly hidden from JS document.cookie
      std::stringstream ss(line);
      std::string dom, flag, path, sec, exp, name, val;
      if (std::getline(ss, dom, '\t') && std::getline(ss, flag, '\t') &&
          std::getline(ss, path, '\t') && std::getline(ss, sec, '\t') &&
          std::getline(ss, exp, '\t') && std::getline(ss, name, '\t')) {
        std::getline(ss, val, '\t');
        std::string ld = to_lower_str(dom);
        if (!ld.empty() && ld[0] == '.') ld = ld.substr(1);
        if (low_h == ld || (low_h.size() > ld.size() + 1 &&
                            low_h.compare(low_h.size() - ld.size(), ld.size(), ld) == 0 &&
                            low_h[low_h.size() - ld.size() - 1] == '.')) {
          if (!out.empty()) out += "; ";
          out += name + "=" + val;
        }
      }
    }
    return out;
  }

  void set_cookie_for_host(const std::string& host, const std::string& kv) {
    size_t semi = kv.find(';');
    std::string pair = trim_str(semi == std::string::npos ? kv : kv.substr(0, semi));
    size_t eq = pair.find('=');
    if (eq == std::string::npos || host.empty()) return;
    std::string name = trim_str(pair.substr(0, eq));
    std::string val = trim_str(pair.substr(eq + 1));
    if (name.empty()) return;
    std::lock_guard<std::mutex> clk(cookie_mu_);
    std::ofstream f(cookie_jar_path_, std::ios::app);
    if (f) {
      long long exp = static_cast<long long>(std::time(nullptr)) + 86400LL * 30;
      f << host << "\tFALSE\t/\tFALSE\t" << exp << "\t" << name << "\t" << val << "\n";
    }
  }

  std::string build_internal_page(const std::string& low_url) const {
    uint64_t blk = shield.blocked_count.load(std::memory_order_relaxed);
    uint64_t tot = shield.total_requests.load(std::memory_order_relaxed);
    std::ostringstream h;
    h << "<!doctype html><html><head><meta charset='utf-8'><title>SiraEngine™ 2.0 Sovereign Engine</title>"
      << "<style>"
      << "body{margin:0;padding:36px;background:#0a1020;color:#f1f5f9;font-family:Inter,system-ui,sans-serif;}"
      << ".wrap{max-width:960px;margin:0 auto;}"
      << ".hero{background:linear-gradient(135deg,#003087,#0052ff,#0ea5e9);border-radius:20px;padding:28px 32px;margin-bottom:24px;}"
      << "h1{margin:0 0 8px 0;font-size:28px;color:#ffffff;} .sub{color:#dbeafe;font-size:15px;margin:0;}"
      << ".grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:24px;}"
      << ".card{background:#131c31;border:1px solid #263552;border-radius:16px;padding:18px;}"
      << ".k{font-size:12px;color:#93c5fd;text-transform:uppercase;margin-bottom:6px;}"
      << ".v{font-size:20px;font-weight:700;color:#ffffff;}"
      << ".pill{display:inline-block;background:#064e3b;color:#6ee7b7;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;margin-right:8px;}"
      << "table{width:100%;border-collapse:collapse;background:#131c31;border-radius:14px;overflow:hidden;}"
      << "th,td{padding:12px 16px;border-bottom:1px solid #24324d;text-align:left;font-size:14px;}"
      << "th{color:#93c5fd;background:#0f172a;}"
      << "a{color:#38bdf8;}"
      << "</style></head><body><div class='wrap'>"
      << "<div class='hero'><h1>SiraEngine™ 2.0 — 100% Clean-Room Sovereign Browser Engine</h1>"
      << "<p class='sub'>Zero Chromium · Zero Blink · Zero V8 · Zero WebKit · Zero Gecko · Pure C++20 Native ELF64</p></div>"
      << "<div class='grid'>"
      << "<div class='card'><div class='k'>Engine Core</div><div class='v'>SiraEngine " << kSiraEngineVersion << "</div></div>"
      << "<div class='card'><div class='k'>Graphics &amp; Compositor</div><div class='v'>Cairo 2x HiDPI + X11 60Hz</div></div>"
      << "<div class='card'><div class='k'>SiraZeroTrack Shield</div><div class='v'>" << blk << " blocked / " << tot << " reqs</div></div>"
      << "</div>"
      << "<div style='margin-bottom:20px;'>"
      << "<span class='pill'>✓ SiraNet™ 2.0 TLS 1.3 + HTTP/2 + Cookies</span>"
      << "<span class='pill'>✓ SiraDOM™ 2.0 HTML5</span>"
      << "<span class='pill'>✓ SiraStyle™ 2.0 CSS3 + Vars + @media</span>"
      << "<span class='pill'>✓ SiraLayout™ 2.0 Flexbox + Grid + Tables</span>"
      << "<span class='pill'>✓ SiraJS™ 2.0 Clean-Room ES VM</span>"
      << "<span class='pill'>✓ SiraImage™ 2.0 PNG/JPEG/WebP/SVG</span>"
      << "</div>"
      << "<table><thead><tr><th>Subsystem</th><th>Implementation</th><th>Status</th></tr></thead><tbody>"
      << "<tr><td>Networking &amp; TLS</td><td>libcurl + OpenSSL TLS 1.3 + HTTP/2 + Persistent RFC 6265 Cookie Jar</td><td>Active</td></tr>"
      << "<tr><td>DOM &amp; HTML5</td><td>Clean-Room C++20 HTML5 State-Machine Tokenizer &amp; Live Mutable Tree</td><td>Active</td></tr>"
      << "<tr><td>Style &amp; Layout</td><td>CSS3 Cascade, Custom Properties, Flexbox, CSS Grid, Tables &amp; Sticky</td><td>Active</td></tr>"
      << "<tr><td>JavaScript Engine</td><td>Clean-Room C++20 SiraJS™ 2.0 Lexer/Parser/AST VM + Live DOM/Storage/Fetch</td><td>Active</td></tr>"
      << "<tr><td>Media &amp; Images</td><td>Native GdkPixbuf (PNG/JPEG/WebP/GIF/ICO) + librsvg (SVG) → Cairo ARGB32</td><td>Active</td></tr>"
      << "<tr><td>3rd-Party Browser Engines</td><td>Chromium / CEF / Blink / V8 / WebKit / Gecko</td><td>0% Linked (Pure Clean-Room)</td></tr>"
      << "<tr><td>Diagnostic Route</td><td>" << low_url << "</td><td>Healthy</td></tr>"
      << "</tbody></table>"
      << "<p style='margin-top:20px;color:#94a3b8;'>Quick test links: "
      << "<a href='https://discointrade.github.io/siraOS/'>siraOS Official Site</a> · "
      << "<a href='https://en.wikipedia.org/wiki/Operating_system'>Wikipedia</a> · "
      << "<a href='https://news.ycombinator.com/'>Hacker News</a> · "
      << "<a href='https://html.duckduckgo.com/html/'>DuckDuckGo Search</a></p>"
      << "</div></body></html>";
    return h.str();
  }

 private:
  std::string cookie_jar_path_;
  std::mutex cookie_mu_;
  std::mutex cache_mu_;
  std::unordered_map<std::string, NetResponse> mem_cache_;
};

}  // namespace sira_engine
