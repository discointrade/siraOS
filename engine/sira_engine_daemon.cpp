// SPDX-License-Identifier: Apache-2.0
// sira_engine_daemon.cpp — SiraEngine™ 2.0 Interactive Multi-Tab Clean-Room Browser Viewport Daemon
// Drop-in replacement for /usr/bin/siraos-hyperengine over /run/user/<uid>/siraos-hyperengine.sock!
// 100% Pure Clean-Room C++20 · ZERO Chromium · ZERO CEF · ZERO Blink · ZERO V8 · ZERO WebKit · ZERO Gecko!
// Powers 100% of Sir A Browser's exact native UI, tab bar, permanent siraOS crest tab, Shield, AI tools,
// frameless cutouts, pinch-zoom, dark reader, forms, cookies, images, Flexbox/Grid, and SiraJS 2.0!

#include "sira_js.h"
#include "sira_paint.h"

#include <nlohmann/json.hpp>

#include <X11/Xatom.h>
#include <X11/Xlib.h>
#include <X11/Xutil.h>
#include <X11/cursorfont.h>
#include <X11/extensions/shape.h>
#include <X11/keysym.h>
#include <cairo/cairo-xlib.h>
#include <fcntl.h>
#include <poll.h>
#include <signal.h>
#include <sys/file.h>
#include <sys/socket.h>
#include <sys/un.h>
#include <unistd.h>

#include <algorithm>
#include <atomic>
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <memory>
#include <mutex>
#include <queue>
#include <set>
#include <string>
#include <thread>
#include <unordered_map>
#include <vector>

namespace sira_engine {

static std::atomic<bool> g_running{true};
static void on_sig(int) { g_running.store(false); }

static std::string base64_encode_bytes(const unsigned char* data, size_t len) {
  static const char* kB64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  std::string out;
  out.reserve(((len + 2) / 3) * 4);
  for (size_t i = 0; i < len; i += 3) {
    uint32_t v = static_cast<uint32_t>(data[i]) << 16;
    if (i + 1 < len) v |= static_cast<uint32_t>(data[i + 1]) << 8;
    if (i + 2 < len) v |= static_cast<uint32_t>(data[i + 2]);
    out.push_back(kB64[(v >> 18) & 63]);
    out.push_back(kB64[(v >> 12) & 63]);
    out.push_back(i + 1 < len ? kB64[(v >> 6) & 63] : '=');
    out.push_back(i + 2 < len ? kB64[v & 63] : '=');
  }
  return out;
}

static bool x11_win_exists(Display* dpy, Window w) {
  if (!dpy || w == None) return false;
  XWindowAttributes a{};
  return XGetWindowAttributes(dpy, w, &a) != 0;
}

struct TabHoleRect {
  int x{0}, y{0}, w{0}, h{0};
};

struct CleanRoomTab {
  std::string win_key;
  std::string tab_id;
  Window parent_xid{None};
  Window view_xid{None};
  Visual* win_visual{nullptr};
  int win_depth{24};
  Pixmap backbuf{None};
  int bb_w{0}, bb_h{0};
  bool logged_first_paint{false};

  int x{0}, y{0}, w{1000}, h{700}, scale{2};
  bool visible{false};
  bool overlay_blocked{false};
  bool dark_forced{false};
  double zoom{1.0};
  int last_reload_nonce{0};
  std::vector<TabHoleRect> holes;

  // Navigation & History
  std::string current_url;
  std::string last_requested_url;
  std::string title{"New Tab"};
  std::string favicon_url;
  std::vector<std::string> history;
  int history_idx{-1};
  std::atomic<uint64_t> nav_gen{0};
  bool is_loading{false};

  // Smooth inertial scrolling
  double scroll_y{0.0};
  double target_scroll_y{0.0};
  double doc_h{800.0};

  // Find-in-page
  std::string find_query;
  std::vector<double> find_ys;
  int find_idx{0};

  // Document state (protected by doc_mu during async load)
  std::mutex doc_mu;
  DomNodePtr dom_root;
  std::vector<CssRule> css_rules;
  std::string raw_page_css;
  LayoutBoxPtr layout_root;
  std::vector<LayoutBoxPtr> fixed_overlays;
  SiraJsRuntime js;
  DomNodePtr focused_node;
  DomNodePtr hovered_node;

  bool needs_layout{false};
  bool needs_paint{true};
};

using TabPtr = std::shared_ptr<CleanRoomTab>;

class SiraViewportDaemon {
 public:
  explicit SiraViewportDaemon(Display* dpy) : dpy_(dpy) {
    int scr = DefaultScreen(dpy_);
    default_visual_ = DefaultVisual(dpy_, scr);
    default_depth_ = DefaultDepth(dpy_, scr);
    default_colormap_ = DefaultColormap(dpy_, scr);
    cur_default_ = XCreateFontCursor(dpy_, XC_left_ptr);
    cur_pointer_ = XCreateFontCursor(dpy_, XC_hand2);
    cur_text_ = XCreateFontCursor(dpy_, XC_xterm);
  }

  ~SiraViewportDaemon() {
    for (auto& kv : tabs_) destroy_tab_x11(kv.second);
    if (cur_default_) XFreeCursor(dpy_, cur_default_);
    if (cur_pointer_) XFreeCursor(dpy_, cur_pointer_);
    if (cur_text_) XFreeCursor(dpy_, cur_text_);
    if (listen_fd_ >= 0) ::close(listen_fd_);
  }

  bool start_socket() {
    std::string uid = std::to_string(getuid());
    sock_path_ = "/run/user/" + uid + "/siraos-hyperengine.sock";
    telem_path_ = "/run/user/" + uid + "/siraos-hyperengine-telemetry.json";
    ::unlink(sock_path_.c_str());

    listen_fd_ = ::socket(AF_UNIX, SOCK_STREAM | SOCK_NONBLOCK | SOCK_CLOEXEC, 0);
    if (listen_fd_ < 0) return false;
    sockaddr_un addr{};
    addr.sun_family = AF_UNIX;
    std::strncpy(addr.sun_path, sock_path_.c_str(), sizeof(addr.sun_path) - 1);
    if (::bind(listen_fd_, reinterpret_cast<sockaddr*>(&addr), sizeof(addr)) != 0) return false;
    if (::listen(listen_fd_, 16) != 0) return false;
    write_telemetry();
    return true;
  }

  void run_loop() {
    int x11_fd = ConnectionNumber(dpy_);
    auto last_telem = std::chrono::steady_clock::now();
    auto last_frame = std::chrono::steady_clock::now();
    auto last_blink = std::chrono::steady_clock::now();

    while (g_running.load()) {
      std::vector<pollfd> pfds;
      pfds.push_back({x11_fd, POLLIN, 0});
      pfds.push_back({listen_fd_, POLLIN, 0});
      for (int cfd : client_fds_) pfds.push_back({cfd, POLLIN, 0});

      bool any_anim = false;
      for (const auto& kv : tabs_) {
        if (kv.second->visible && (kv.second->needs_paint || kv.second->needs_layout ||
                                   std::abs(kv.second->target_scroll_y - kv.second->scroll_y) > 0.4)) {
          any_anim = true;
          break;
        }
      }
      int timeout_ms = any_anim ? 8 : 35;
      ::poll(pfds.data(), pfds.size(), timeout_ms);

      // 1. Accept new IPC clients
      if (pfds[1].revents & POLLIN) {
        while (true) {
          int cfd = ::accept4(listen_fd_, nullptr, nullptr, SOCK_NONBLOCK | SOCK_CLOEXEC);
          if (cfd < 0) break;
          client_fds_.push_back(cfd);
          client_bufs_[cfd] = "";
        }
      }

      // 2. Read IPC messages
      std::vector<int> dead_clients;
      for (size_t i = 2; i < pfds.size(); ++i) {
        int cfd = pfds[i].fd;
        if (pfds[i].revents & (POLLIN | POLLHUP | POLLERR)) {
          char tmp[8192];
          ssize_t n = ::recv(cfd, tmp, sizeof(tmp), 0);
          if (n <= 0) {
            dead_clients.push_back(cfd);
          } else {
            client_bufs_[cfd].append(tmp, static_cast<size_t>(n));
            auto& buf = client_bufs_[cfd];
            size_t nl = 0;
            while ((nl = buf.find('\n')) != std::string::npos) {
              std::string line = buf.substr(0, nl);
              buf.erase(0, nl + 1);
              handle_ipc_line(line);
            }
          }
        }
      }
      for (int dfd : dead_clients) {
        ::close(dfd);
        client_fds_.erase(std::remove(client_fds_.begin(), client_fds_.end(), dfd), client_fds_.end());
        client_bufs_.erase(dfd);
      }

      // 3. Process X11 events (mouse, keyboard, wheel, expose)
      while (XPending(dpy_) > 0) {
        XEvent ev{};
        XNextEvent(dpy_, &ev);
        handle_x11_event(ev);
      }

      // 4. Process async main-thread tasks (finished page fetches, decoded images)
      drain_main_tasks();

      // 5. Smooth 60Hz inertial scroll + layout + repaint
      auto now = std::chrono::steady_clock::now();
      if (std::chrono::duration_cast<std::chrono::milliseconds>(now - last_blink).count() >= 530) {
        caret_visible_ = !caret_visible_;
        last_blink = now;
        for (auto& kv : tabs_) {
          if (kv.second->visible && kv.second->focused_node) kv.second->needs_paint = true;
        }
      }

      if (std::chrono::duration_cast<std::chrono::milliseconds>(now - last_frame).count() >= 14) {
        last_frame = now;
        for (auto& kv : tabs_) {
          auto& t = kv.second;
          if (!t->visible || t->overlay_blocked || t->view_xid == None) continue;
          if (!x11_win_exists(dpy_, t->parent_xid)) continue;

          if (std::abs(t->target_scroll_y - t->scroll_y) > 0.4) {
            t->scroll_y += (t->target_scroll_y - t->scroll_y) * 0.42;
            if (std::abs(t->target_scroll_y - t->scroll_y) <= 0.6) t->scroll_y = t->target_scroll_y;
            t->js.scroll_y = t->scroll_y;
            t->needs_paint = true;
          }
          if (t->needs_layout) {
            relayout_tab(t);
            t->needs_layout = false;
            t->needs_paint = true;
          }
          if (t->needs_paint) {
            paint_tab(t);
            t->needs_paint = false;
          }
        }
        XFlush(dpy_);
      }

      // 6. Periodic telemetry update & orphan sweep (every 2s)
      if (std::chrono::duration_cast<std::chrono::milliseconds>(now - last_telem).count() >= 2000) {
        last_telem = now;
        sweep_orphans();
        write_telemetry();
      }
    }
  }

 private:
  Display* dpy_{nullptr};
  Visual* default_visual_{nullptr};
  int default_depth_{24};
  Colormap default_colormap_{None};
  Cursor cur_default_{None}, cur_pointer_{None}, cur_text_{None};
  int listen_fd_{-1};
  std::string sock_path_;
  std::string telem_path_;
  std::vector<int> client_fds_;
  std::unordered_map<int, std::string> client_bufs_;

  SiraNetClient net_;
  SiraImageCache img_cache_;
  PangoMeasurer pango_;
  bool caret_visible_{true};

  std::unordered_map<std::string, TabPtr> tabs_;
  std::unordered_map<Window, TabPtr> win_to_tab_;

  std::mutex task_mu_;
  std::queue<std::function<void()>> main_tasks_;

  void post_main(std::function<void()> fn) {
    std::lock_guard<std::mutex> lk(task_mu_);
    main_tasks_.push(std::move(fn));
  }

  void drain_main_tasks() {
    std::queue<std::function<void()>> local;
    {
      std::lock_guard<std::mutex> lk(task_mu_);
      std::swap(local, main_tasks_);
    }
    while (!local.empty()) {
      local.front()();
      local.pop();
    }
  }

  void broadcast(const nlohmann::json& j) {
    std::string wire = j.dump() + "\n";
    for (int fd : client_fds_) {
      ssize_t r = ::send(fd, wire.data(), wire.size(), MSG_NOSIGNAL);
      (void)r;
    }
  }

  void write_telemetry() {
    nlohmann::json j = {
        {"engine", "SiraEngine 2.0 Clean-Room Native C++20"},
        {"version", kSiraEngineVersion},
        {"independentFromChromium", true},
        {"independentFromWebKit", true},
        {"independentFromGecko", true},
        {"activeTabs", tabs_.size()},
        {"adBlockEnabled", net_.shield.enabled.load()},
        {"blockedTrackers", net_.shield.blocked_count.load()},
        {"totalRequests", net_.shield.total_requests.load()},
        {"pid", static_cast<int>(getpid())},
    };
    std::string tmp = telem_path_ + ".tmp";
    std::ofstream f(tmp);
    if (f) {
      f << j.dump();
      f.close();
      ::rename(tmp.c_str(), telem_path_.c_str());
    }
  }

  static std::string make_key(const std::string& wk, const std::string& tid) { return wk + "::" + tid; }

  TabPtr find_active_tab(const std::string& win_key, const std::string& tab_id) {
    if (!tab_id.empty()) {
      auto it = tabs_.find(make_key(win_key, tab_id));
      if (it != tabs_.end()) return it->second;
    }
    for (auto& kv : tabs_) {
      if (kv.second->win_key == win_key && kv.second->visible) return kv.second;
    }
    for (auto& kv : tabs_) {
      if (kv.second->win_key == win_key) return kv.second;
    }
    return nullptr;
  }

  void destroy_tab_x11(const TabPtr& t) {
    if (!t) return;
    if (t->backbuf != None) { XFreePixmap(dpy_, t->backbuf); t->backbuf = None; }
    if (t->view_xid != None) {
      win_to_tab_.erase(t->view_xid);
      if (x11_win_exists(dpy_, t->view_xid)) XDestroyWindow(dpy_, t->view_xid);
      t->view_xid = None;
    }
  }

  void sweep_orphans() {
    std::vector<std::string> dead;
    for (const auto& kv : tabs_) {
      if (kv.second->parent_xid != None && !x11_win_exists(dpy_, kv.second->parent_xid)) {
        dead.push_back(kv.first);
      }
    }
    for (const auto& k : dead) {
      destroy_tab_x11(tabs_[k]);
      tabs_.erase(k);
    }
  }

  void apply_holes_shape(const TabPtr& t) {
    if (!t || t->view_xid == None) return;
    int pw = std::max(1, t->w * t->scale);
    int ph = std::max(1, t->h * t->scale);
    XRectangle full{0, 0, static_cast<unsigned short>(pw), static_cast<unsigned short>(ph)};
    XShapeCombineRectangles(dpy_, t->view_xid, ShapeBounding, 0, 0, &full, 1, ShapeSet, Unsorted);
    XShapeCombineRectangles(dpy_, t->view_xid, ShapeInput, 0, 0, &full, 1, ShapeSet, Unsorted);
    for (const auto& h : t->holes) {
      int rx = (h.x - t->x) * t->scale;
      int ry = (h.y - t->y) * t->scale;
      int rw = h.w * t->scale;
      int rh = h.h * t->scale;
      if (rw > 0 && rh > 0) {
        XRectangle hr{static_cast<short>(std::max(0, rx)), static_cast<short>(std::max(0, ry)),
                      static_cast<unsigned short>(rw), static_cast<unsigned short>(rh)};
        XShapeCombineRectangles(dpy_, t->view_xid, ShapeBounding, 0, 0, &hr, 1, ShapeSubtract, Unsorted);
        XShapeCombineRectangles(dpy_, t->view_xid, ShapeInput, 0, 0, &hr, 1, ShapeSubtract, Unsorted);
      }
    }
  }

  void ensure_tab_x11(const TabPtr& t) {
    if (!t || t->parent_xid == None || !x11_win_exists(dpy_, t->parent_xid)) return;
    int px = t->x * t->scale;
    int py = t->y * t->scale;
    int pw = std::max(64, t->w * t->scale);
    int ph = std::max(64, t->h * t->scale);

    if (t->view_xid == None) {
      XSetWindowAttributes swa{};
      swa.colormap = default_colormap_;
      swa.background_pixel = 0xFFFFFFu;
      swa.border_pixel = 0;
      swa.bit_gravity = NorthWestGravity;
      swa.event_mask = ExposureMask | ButtonPressMask | ButtonReleaseMask | PointerMotionMask |
                       KeyPressMask | FocusChangeMask | EnterWindowMask | LeaveWindowMask;
      // Explicitly create a 24-bit TrueColor child window matching DefaultVisual/DefaultDepth/DefaultColormap.
      // GTK4's parent_xid is 32-bit ARGB, so CopyFromParent would cause BadMatch on XCopyArea from a 24-bit Pixmap!
      t->view_xid = XCreateWindow(dpy_, t->parent_xid, px, py, static_cast<unsigned int>(pw),
                                  static_cast<unsigned int>(ph), 0, default_depth_, InputOutput,
                                  default_visual_, CWColormap | CWBackPixel | CWBorderPixel | CWBitGravity | CWEventMask, &swa);
      XWindowAttributes wa{};
      if (t->view_xid != None && XGetWindowAttributes(dpy_, t->view_xid, &wa) != 0) {
        t->win_depth = wa.depth;
        t->win_visual = wa.visual;
      } else {
        t->win_depth = default_depth_;
        t->win_visual = default_visual_;
      }
      win_to_tab_[t->view_xid] = t;
      t->logged_first_paint = false;
      std::fprintf(stderr, "[SiraEngine 2.0] Created viewport XID=0x%lx parent=0x%lx geom=%dx%d+%d+%d depth=%d\n",
                   static_cast<unsigned long>(t->view_xid), static_cast<unsigned long>(t->parent_xid),
                   pw, ph, px, py, t->win_depth);
      std::fflush(stderr);
    } else {
      XMoveResizeWindow(dpy_, t->view_xid, px, py, static_cast<unsigned int>(pw), static_cast<unsigned int>(ph));
    }

    if (t->backbuf == None || t->bb_w != pw || t->bb_h != ph) {
      if (t->backbuf != None) XFreePixmap(dpy_, t->backbuf);
      t->backbuf = XCreatePixmap(dpy_, t->view_xid, static_cast<unsigned int>(pw),
                                 static_cast<unsigned int>(ph), static_cast<unsigned int>(t->win_depth));
      t->bb_w = pw;
      t->bb_h = ph;
      t->needs_layout = true;
      t->needs_paint = true;
    }

    apply_holes_shape(t);
    if (t->visible && !t->overlay_blocked) {
      XMapRaised(dpy_, t->view_xid);
    } else {
      XUnmapWindow(dpy_, t->view_xid);
    }
  }

  void emit_nav_events(const TabPtr& t) {
    bool can_back = (t->history_idx > 0);
    bool can_fwd = (t->history_idx >= 0 && t->history_idx + 1 < static_cast<int>(t->history.size()));
    broadcast({{"ev", "did-navigate"}, {"winKey", t->win_key}, {"tabId", t->tab_id},
               {"url", t->current_url}, {"canGoBack", can_back}, {"canGoForward", can_fwd}});
    broadcast({{"ev", "title-updated"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"title", t->title}});
    broadcast({{"ev", "loading-change"}, {"winKey", t->win_key}, {"tabId", t->tab_id},
               {"isLoading", t->is_loading}, {"canGoBack", can_back}, {"canGoForward", can_fwd}});
    if (!t->favicon_url.empty()) {
      broadcast({{"ev", "favicon-updated"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"faviconUrl", t->favicon_url}});
    }
  }

  void navigate_tab(const TabPtr& t, const std::string& raw_url, bool push_history = true,
                    const std::string& method = "GET", const std::string& post_body = "") {
    if (!t) return;
    std::string url = trim_str(raw_url);
    if (url.empty()) url = "sira://engine";
    t->last_requested_url = url;
    t->is_loading = true;
    t->scroll_y = 0.0;
    t->target_scroll_y = 0.0;
    t->focused_node.reset();
    t->hovered_node.reset();
    uint64_t gen = ++t->nav_gen;

    broadcast({{"ev", "loading-change"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"isLoading", true}});
    broadcast({{"ev", "load-progress"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"progress", 25}});

    std::string ref = t->current_url;
    std::thread([this, t, url, push_history, method, post_body, ref, gen]() {
      std::string ct = (method == "POST") ? "application/x-www-form-urlencoded" : "";
      NetResponse resp = net_.fetch(url, method, post_body, ct, ref, 12);
      if (t->nav_gen.load() != gen) return;

      std::string html;
      std::string final_url = resp.final_url.empty() ? url : resp.final_url;
      if (resp.ok || !resp.body.empty()) {
        std::string low_ct = to_lower_str(resp.content_type);
        if (low_ct.find("image/") != std::string::npos) {
          html = "<!doctype html><html><head><title>Image</title><style>body{margin:0;background:#0f172a;display:flex;justify-content:center;padding:24px;}</style></head><body><img src='" + final_url + "' /></body></html>";
        } else if (low_ct.find("text/plain") != std::string::npos || low_ct.find("application/json") != std::string::npos) {
          html = "<!doctype html><html><head><title>" + final_url + "</title><style>body{padding:24px;background:#0f172a;color:#e2e8f0;}pre{background:#1e293b;color:#e2e8f0;padding:18px;border-radius:12px;}</style></head><body><pre>" + resp.body + "</pre></body></html>";
        } else {
          html = resp.body;
        }
      } else {
        html = "<!doctype html><html><head><title>Unable to Load Page</title>"
               "<style>body{margin:0;padding:48px;background:#0b1120;color:#f1f5f9;font-family:Inter,Sans;}"
               ".box{max-width:680px;margin:40px auto;background:#131c31;border:1px solid #263552;border-radius:20px;padding:32px;}"
               "h1{color:#ffffff;margin-top:0;} p{color:#94a3b8;} a{color:#38bdf8;}</style></head><body>"
               "<div class='box'><h1>SiraEngine™ 2.0 Could Not Reach This Site</h1>"
               "<p>URL: " + url + "</p><p>Details: " + resp.error + "</p>"
               "<p><a href='sira://engine'>Open SiraEngine™ 2.0 Diagnostics</a> · "
               "<a href='https://discointrade.github.io/siraOS/'>siraOS Home</a></p></div></body></html>";
      }

      // Parse HTML5 DOM on worker thread
      DomNodePtr root = parse_html_fragment(html);

      // Extract title, favicon, inline CSS, external <link rel="stylesheet"> & external <script>
      std::string title;
      if (auto tn = dom_find_tag(root, "title")) title = collapse_ws_str(tn->text_content());
      if (title.empty()) title = extract_host_from_url(final_url);
      if (title.empty()) title = final_url;

      std::string fav;
      std::string combined_css;
      std::vector<std::string> ext_css_urls;
      std::vector<std::string> inline_scripts;
      auto scan = [&](auto& self, const DomNodePtr& n) -> void {
        if (!n) return;
        if (n->type == DomNodeType::Element) {
          if (n->tag == "style") {
            for (const auto& c : n->children) if (c->type == DomNodeType::Text) combined_css += c->text + "\n";
          } else if (n->tag == "link") {
            std::string rel = to_lower_str(n->attr("rel"));
            std::string href = n->attr("href");
            if (!href.empty()) {
              if (rel.find("stylesheet") != std::string::npos && ext_css_urls.size() < 8) {
                ext_css_urls.push_back(resolve_url(final_url, href));
              } else if (rel.find("icon") != std::string::npos && fav.empty()) {
                fav = resolve_url(final_url, href);
              }
            }
          } else if (n->tag == "script" && !n->has_attr("src")) {
            std::string code;
            for (const auto& c : n->children) if (c->type == DomNodeType::Text) code += c->text;
            if (!trim_str(code).empty() && inline_scripts.size() < 24) inline_scripts.push_back(std::move(code));
          }
        }
        for (const auto& c : n->children) self(self, c);
      };
      scan(scan, root);

      // Fetch external stylesheets cleanly (cached in RAM!)
      std::string ext_css;
      for (const auto& cu : ext_css_urls) {
        if (t->nav_gen.load() != gen) return;
        auto cr = net_.fetch(cu, "GET", "", "", final_url, 6, 1500000, true);
        if (cr.ok && !cr.body.empty()) ext_css += cr.body + "\n";
      }
      std::string full_css = ext_css + "\n" + combined_css;
      if (fav.empty()) {
        ParsedUrl pu = parse_url(final_url);
        if (!pu.origin().empty()) fav = pu.origin() + "/favicon.ico";
      }

      post_main([this, t, gen, root, final_url, title, fav, full_css, inline_scripts, push_history]() {
        if (t->nav_gen.load() != gen) return;
        t->current_url = final_url;
        t->title = title;
        t->favicon_url = fav;
        t->is_loading = false;
        if (push_history) {
          if (t->history_idx + 1 < static_cast<int>(t->history.size())) {
            t->history.resize(static_cast<size_t>(t->history_idx + 1));
          }
          if (t->history.empty() || t->history.back() != final_url) {
            t->history.push_back(final_url);
            t->history_idx = static_cast<int>(t->history.size()) - 1;
          }
        }
        {
          std::lock_guard<std::mutex> lk(t->doc_mu);
          t->dom_root = root;
          t->raw_page_css = full_css;
          t->css_rules.clear();
          double eff_w = std::max(320.0, t->w / std::max(0.3, t->zoom));
          parse_stylesheet(sira_ua_stylesheet(), t->css_rules, eff_w, t->dark_forced, true);
          parse_stylesheet(t->raw_page_css, t->css_rules, eff_w, t->dark_forced, false);

          // Bind & execute SiraJS™ 2.0 on the live DOM!
          t->js.vp_w = eff_w;
          t->js.vp_h = t->h / std::max(0.3, t->zoom);
          t->js.reset_for_page(t->dom_root, final_url, title, &net_);
          t->js.on_navigate = [this, t](const std::string& next_u) { navigate_tab(t, next_u, true); };
          t->js.on_scroll_to = [t](double y) { t->scroll_y = t->target_scroll_y = std::max(0.0, y); t->needs_paint = true; };
          t->js.on_title_change = [this, t](const std::string& nt) {
            t->title = nt;
            broadcast({{"ev", "title-updated"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"title", nt}});
          };
          for (const auto& sc : inline_scripts) t->js.eval(sc);
        }
        t->needs_layout = true;
        t->needs_paint = true;
        broadcast({{"ev", "load-progress"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"progress", 100}});
        emit_nav_events(t);
      });
    }).detach();
  }

  void relayout_tab(const TabPtr& t) {
    if (!t) return;
    std::lock_guard<std::mutex> lk(t->doc_mu);
    if (!t->dom_root) return;
    double eff_w = std::max(320.0, t->w / std::max(0.3, t->zoom));
    double eff_h = std::max(240.0, t->h / std::max(0.3, t->zoom));
    t->css_rules.clear();
    parse_stylesheet(sira_ua_stylesheet(), t->css_rules, eff_w, t->dark_forced, true);
    parse_stylesheet(t->raw_page_css, t->css_rules, eff_w, t->dark_forced, false);

    LayoutContext lctx;
    lctx.rules = &t->css_rules;
    lctx.img_cache = &img_cache_;
    lctx.net = &net_;
    lctx.pango = &pango_;
    lctx.base_url = t->current_url;
    lctx.vp_w = eff_w;
    lctx.vp_h = eff_h;
    lctx.dark_forced = t->dark_forced;
    lctx.on_async_image = [this, t]() {
      post_main([t]() { t->needs_layout = true; t->needs_paint = true; });
    };

    t->layout_root = layout_node(t->dom_root, nullptr, 0, 0, eff_w, "", lctx);
    t->fixed_overlays = std::move(lctx.fixed_overlays);
    t->doc_h = t->layout_root ? std::max(eff_h, t->layout_root->h) : eff_h;
    double max_sc = std::max(0.0, t->doc_h - eff_h);
    t->scroll_y = std::clamp(t->scroll_y, 0.0, max_sc);
    t->target_scroll_y = std::clamp(t->target_scroll_y, 0.0, max_sc);
  }

  void paint_tab(const TabPtr& t) {
    if (!t || t->view_xid == None || t->backbuf == None) return;
    std::lock_guard<std::mutex> lk(t->doc_mu);
    Visual* vis = t->win_visual ? t->win_visual : default_visual_;
    cairo_surface_t* xsurf = cairo_xlib_surface_create(dpy_, t->backbuf, vis, t->bb_w, t->bb_h);
    cairo_t* cr = cairo_create(xsurf);

    if (!t->layout_root) {
      // Sleek SiraEngine 2.0 branded loading surface while page fetches
      cairo_set_source_rgb(cr, t->dark_forced ? 0.043 : 0.972, t->dark_forced ? 0.067 : 0.980, t->dark_forced ? 0.125 : 0.988);
      cairo_paint(cr);
      cairo_set_source_rgb(cr, 0.0, 0.44, 0.73);
      cairo_rectangle(cr, 0, 0, t->bb_w * 0.35, 3.0 * t->scale);
      cairo_fill(cr);
    } else {
      PaintOptions popt;
      popt.scroll_y = t->scroll_y;
      popt.zoom = t->zoom;
      popt.vp_w = t->w;
      popt.vp_h = t->h;
      popt.doc_h = t->doc_h;
      popt.scale = static_cast<double>(t->scale);
      popt.dark_forced = t->dark_forced;
      popt.find_query = t->find_query;
      popt.focused_node = t->focused_node.get();
      popt.hovered_node = t->hovered_node.get();
      popt.img_cache = &img_cache_;
      popt.caret_visible = caret_visible_;
      paint_document(cr, t->layout_root, t->fixed_overlays, popt);
    }
    cairo_surface_flush(xsurf);
    cairo_destroy(cr);
    cairo_surface_destroy(xsurf);

    // Atomic zero-flicker Pixmap -> X11 Window copy (guaranteed identical depth & visual!)
    GC gc = XCreateGC(dpy_, t->view_xid, 0, nullptr);
    XCopyArea(dpy_, t->backbuf, t->view_xid, gc, 0, 0, static_cast<unsigned int>(t->bb_w), static_cast<unsigned int>(t->bb_h), 0, 0);
    XFreeGC(dpy_, gc);
    if (!t->logged_first_paint && t->layout_root) {
      t->logged_first_paint = true;
      std::fprintf(stderr, "[SiraEngine 2.0] Painted '%s' (%dx%d depth=%d docH=%.0f)\n",
                   t->current_url.c_str(), t->bb_w, t->bb_h, t->win_depth, t->doc_h);
      std::fflush(stderr);
    }
  }

  void submit_form_for_node(const TabPtr& t, const DomNodePtr& trigger) {
    if (!t || !trigger) return;
    // Find enclosing <form>
    DomNodePtr form = trigger;
    while (form && form->tag != "form") form = form->parent.lock();
    if (!form) return;

    t->js.dispatch_dom_event(form, "submit");
    std::string method = to_lower_str(form->attr("method", "get")) == "post" ? "POST" : "GET";
    std::string action = form->attr("action");
    std::string target_url = action.empty() ? t->current_url : resolve_url(t->current_url, action);

    std::string encoded;
    auto collect_inputs = [&](auto& self, const DomNodePtr& n) -> void {
      if (!n) return;
      if (n->type == DomNodeType::Element && (n->tag == "input" || n->tag == "textarea" || n->tag == "select")) {
        std::string nm = n->attr("name");
        if (!nm.empty()) {
          std::string itype = to_lower_str(n->attr("type", "text"));
          if ((itype == "checkbox" || itype == "radio") && !n->checked) return;
          if (itype == "submit" || itype == "button") {
            if (n != trigger) return;
          }
          std::string val = n->input_value.empty() ? n->attr("value") : n->input_value;
          if (!encoded.empty()) encoded += "&";
          encoded += url_encode(nm) + "=" + url_encode(val);
        }
      }
      for (const auto& c : n->children) self(self, c);
    };
    collect_inputs(collect_inputs, form);

    if (method == "POST") {
      navigate_tab(t, target_url, true, "POST", encoded);
    } else {
      size_t q = target_url.find('?');
      if (q != std::string::npos) target_url = target_url.substr(0, q);
      if (!encoded.empty()) target_url += "?" + encoded;
      navigate_tab(t, target_url, true, "GET");
    }
  }

  void handle_x11_event(XEvent& ev) {
    Window w = ev.xany.window;
    auto it = win_to_tab_.find(w);
    if (it == win_to_tab_.end()) return;
    TabPtr t = it->second;

    if (ev.type == Expose && ev.xexpose.count == 0) {
      t->needs_paint = true;
      return;
    }

    if (ev.type == MotionNotify) {
      double lx = static_cast<double>(ev.xmotion.x) / t->scale;
      double ly = static_cast<double>(ev.xmotion.y) / t->scale;
      LayoutBoxPtr hit;
      {
        std::lock_guard<std::mutex> lk(t->doc_mu);
        hit = hit_test_document(t->layout_root, t->fixed_overlays, lx, ly, t->scroll_y, t->zoom);
      }
      DomNodePtr new_hov = hit ? hit->node : nullptr;
      if (new_hov != t->hovered_node) {
        if (t->hovered_node) t->hovered_node->hovered = false;
        t->hovered_node = new_hov;
        if (t->hovered_node) t->hovered_node->hovered = true;
      }
      if (hit && (!hit->href.empty() || hit->kind == LayoutKind::Button || hit->style.cursor_pointer)) {
        XDefineCursor(dpy_, t->view_xid, cur_pointer_);
      } else if (hit && (hit->kind == LayoutKind::Input || hit->kind == LayoutKind::Textarea)) {
        XDefineCursor(dpy_, t->view_xid, cur_text_);
      } else {
        XDefineCursor(dpy_, t->view_xid, cur_default_);
      }
      return;
    }

    if (ev.type == ButtonPress) {
      unsigned int btn = ev.xbutton.button;
      // Smooth 60Hz inertial scroll on mouse wheel / Mac trackpad!
      if (btn == 4 || btn == 5) {
        double eff_h = std::max(240.0, t->h / std::max(0.3, t->zoom));
        double max_sc = std::max(0.0, t->doc_h - eff_h);
        double step = (btn == 5 ? 96.0 : -96.0);
        t->target_scroll_y = std::clamp(t->target_scroll_y + step, 0.0, max_sc);
        t->needs_paint = true;
        return;
      }

      XSetInputFocus(dpy_, t->view_xid, RevertToParent, CurrentTime);
      broadcast({{"ev", "tab-clicked"}, {"winKey", t->win_key}, {"tabId", t->tab_id}});

      double lx = static_cast<double>(ev.xbutton.x) / t->scale;
      double ly = static_cast<double>(ev.xbutton.y) / t->scale;
      LayoutBoxPtr hit;
      {
        std::lock_guard<std::mutex> lk(t->doc_mu);
        hit = hit_test_document(t->layout_root, t->fixed_overlays, lx, ly, t->scroll_y, t->zoom);
      }
      if (!hit) return;

      // Focus input/textarea or toggle checkbox/radio
      if (t->focused_node && t->focused_node != hit->node) {
        t->focused_node->focused = false;
        t->focused_node.reset();
        t->needs_paint = true;
      }
      if (hit->kind == LayoutKind::Input || hit->kind == LayoutKind::Textarea) {
        if (hit->node) {
          std::string itype = to_lower_str(hit->node->attr("type", "text"));
          if (itype == "checkbox" || itype == "radio") {
            hit->node->checked = !hit->node->checked;
            t->js.dispatch_dom_event(hit->node, "change");
          } else {
            t->focused_node = hit->node;
            hit->node->focused = true;
            caret_visible_ = true;
          }
          t->needs_paint = true;
        }
        return;
      }

      if (hit->kind == LayoutKind::Button && hit->node) {
        t->js.dom_mutated = false;
        t->js.dispatch_dom_event(hit->node, "click");
        if (t->js.dom_mutated) { t->needs_layout = true; t->needs_paint = true; }
        std::string btype = to_lower_str(hit->node->attr("type", "submit"));
        if (btype == "submit") submit_form_for_node(t, hit->node);
        return;
      }

      if (!hit->href.empty()) {
        if (hit->href.rfind("javascript:", 0) == 0) {
          t->js.dom_mutated = false;
          t->js.eval(hit->href.substr(11));
          if (t->js.dom_mutated) { t->needs_layout = true; t->needs_paint = true; }
        } else if (btn == 2 || (ev.xbutton.state & ControlMask)) {
          broadcast({{"ev", "new-window"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"url", hit->href}, {"background", true}});
        } else {
          navigate_tab(t, hit->href, true);
        }
        return;
      }

      if (hit->node) {
        t->js.dom_mutated = false;
        t->js.dispatch_dom_event(hit->node, "click");
        if (t->js.dom_mutated) { t->needs_layout = true; t->needs_paint = true; }
      }
      return;
    }

    if (ev.type == KeyPress) {
      KeySym ks = NoSymbol;
      char buf[32] = {0};
      int len = XLookupString(&ev.xkey, buf, sizeof(buf) - 1, &ks, nullptr);
      bool ctrl = (ev.xkey.state & ControlMask) != 0;

      // Forward standard browser keyboard shortcuts to Sir A Browser chrome!
      if (ctrl) {
        if (ks == XK_l || ks == XK_L) { broadcast({{"ev", "browser-shortcut"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"action", "focus-address-bar"}}); return; }
        if (ks == XK_t || ks == XK_T) { broadcast({{"ev", "browser-shortcut"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"action", "new-tab"}}); return; }
        if (ks == XK_w || ks == XK_W) { broadcast({{"ev", "browser-shortcut"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"action", "close-tab"}}); return; }
        if (ks == XK_r || ks == XK_R) { navigate_tab(t, t->current_url, false); return; }
        if (ks == XK_f || ks == XK_F) { broadcast({{"ev", "browser-shortcut"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"action", "find"}}); return; }
        if (ks == XK_plus || ks == XK_equal) { t->zoom = std::clamp(t->zoom + 0.1, 0.3, 3.0); t->needs_layout = true; broadcast({{"ev", "zoom-changed"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"zoom", t->zoom}}); return; }
        if (ks == XK_minus) { t->zoom = std::clamp(t->zoom - 0.1, 0.3, 3.0); t->needs_layout = true; broadcast({{"ev", "zoom-changed"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"zoom", t->zoom}}); return; }
        if (ks == XK_0) { t->zoom = 1.0; t->needs_layout = true; broadcast({{"ev", "zoom-changed"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"zoom", 1.0}}); return; }
      }

      // Live typing into focused <input> or <textarea>!
      if (t->focused_node) {
        if (ks == XK_BackSpace) {
          if (!t->focused_node->input_value.empty()) t->focused_node->input_value.pop_back();
          t->js.dispatch_dom_event(t->focused_node, "input");
          t->needs_paint = true;
          return;
        }
        if (ks == XK_Return || ks == XK_KP_Enter) {
          if (t->focused_node->tag == "textarea") {
            t->focused_node->input_value.push_back('\n');
            t->needs_paint = true;
          } else {
            submit_form_for_node(t, t->focused_node);
          }
          return;
        }
        if (ks == XK_Escape) {
          t->focused_node->focused = false;
          t->focused_node.reset();
          t->needs_paint = true;
          return;
        }
        if (len > 0 && static_cast<unsigned char>(buf[0]) >= 32) {
          t->focused_node->input_value.append(buf, static_cast<size_t>(len));
          t->js.dispatch_dom_event(t->focused_node, "input");
          t->needs_paint = true;
          return;
        }
      }

      // Keyboard page scrolling
      double eff_h = std::max(240.0, t->h / std::max(0.3, t->zoom));
      double max_sc = std::max(0.0, t->doc_h - eff_h);
      if (ks == XK_Down) t->target_scroll_y = std::clamp(t->target_scroll_y + 72.0, 0.0, max_sc);
      else if (ks == XK_Up) t->target_scroll_y = std::clamp(t->target_scroll_y - 72.0, 0.0, max_sc);
      else if (ks == XK_Page_Down || ks == XK_space) t->target_scroll_y = std::clamp(t->target_scroll_y + eff_h * 0.82, 0.0, max_sc);
      else if (ks == XK_Page_Up) t->target_scroll_y = std::clamp(t->target_scroll_y - eff_h * 0.82, 0.0, max_sc);
      else if (ks == XK_Home) t->target_scroll_y = 0.0;
      else if (ks == XK_End) t->target_scroll_y = max_sc;
      t->needs_paint = true;
    }
  }

  void handle_ipc_line(const std::string& line) {
    if (line.empty()) return;
    nlohmann::json msg;
    try { msg = nlohmann::json::parse(line); } catch (...) { return; }
    if (!msg.is_object()) return;

    std::string cmd = msg.value("cmd", "");
    std::string wk = msg.value("winKey", "");
    std::string tid = msg.value("tabId", "");

    if (cmd == "sync") {
      if (wk.empty() || tid.empty()) return;
      std::string key = make_key(wk, tid);
      TabPtr t;
      auto it = tabs_.find(key);
      if (it == tabs_.end()) {
        t = std::make_shared<CleanRoomTab>();
        t->win_key = wk;
        t->tab_id = tid;
        tabs_[key] = t;
      } else {
        t = it->second;
      }

      uint64_t pxid = msg.value("parentXid", static_cast<uint64_t>(0));
      if (pxid != 0) t->parent_xid = static_cast<Window>(pxid);
      int nx = msg.value("x", t->x), ny = msg.value("y", t->y);
      int nw = std::max(64, msg.value("w", t->w)), nh = std::max(64, msg.value("h", t->h));
      int nsc = std::clamp(msg.value("scale", t->scale), 1, 3);
      bool geom_changed = (nw != t->w || nh != t->h || nsc != t->scale);
      t->x = nx; t->y = ny; t->w = nw; t->h = nh; t->scale = nsc;
      t->visible = msg.value("visible", t->visible);
      t->overlay_blocked = msg.value("overlayBlocked", false);

      double nz = std::clamp(msg.value("zoom", t->zoom), 0.3, 3.0);
      if (std::abs(nz - t->zoom) > 0.005) { t->zoom = nz; geom_changed = true; }
      if (msg.contains("darkModeForced") && msg["darkModeForced"].is_boolean()) {
        bool dm = msg["darkModeForced"].get<bool>();
        if (dm != t->dark_forced) { t->dark_forced = dm; geom_changed = true; }
      }

      t->holes.clear();
      if (msg.contains("uiHoles") && msg["uiHoles"].is_array()) {
        for (const auto& hj : msg["uiHoles"]) {
          if (hj.is_object()) {
            t->holes.push_back({hj.value("x", 0), hj.value("y", 0), hj.value("w", 0), hj.value("h", 0)});
          }
        }
      }

      // Hide sibling tabs of the same window when this tab becomes visible
      if (t->visible && !t->overlay_blocked) {
        for (auto& kv : tabs_) {
          if (kv.second->win_key == wk && kv.second != t && kv.second->visible) {
            kv.second->visible = false;
            if (kv.second->view_xid != None) XUnmapWindow(dpy_, kv.second->view_xid);
          }
        }
      }

      ensure_tab_x11(t);
      if (geom_changed) { t->needs_layout = true; t->needs_paint = true; }

      std::string url = trim_str(msg.value("url", ""));
      int rnonce = msg.value("reloadNonce", 0);
      if (!url.empty() && (url != t->last_requested_url || rnonce != t->last_reload_nonce)) {
        t->last_reload_nonce = rnonce;
        navigate_tab(t, url, true);
      }
      return;
    }

    if (cmd == "loadUrl") {
      if (auto t = find_active_tab(wk, tid)) {
        navigate_tab(t, msg.value("url", ""), true);
      }
      return;
    }

    if (cmd == "action") {
      std::string act = msg.value("action", "");
      if (act == "destroyWindow") {
        std::vector<std::string> rm;
        for (const auto& kv : tabs_) if (kv.second->win_key == wk) rm.push_back(kv.first);
        for (const auto& k : rm) { destroy_tab_x11(tabs_[k]); tabs_.erase(k); }
        return;
      }
      if (act == "hideAll" || act == "parkAll") {
        for (auto& kv : tabs_) {
          if (kv.second->win_key == wk) {
            kv.second->visible = false;
            if (kv.second->view_xid != None) XUnmapWindow(dpy_, kv.second->view_xid);
          }
        }
        return;
      }
      auto t = find_active_tab(wk, tid);
      if (!t) return;
      if (act == "destroyTab") {
        std::string key = make_key(t->win_key, t->tab_id);
        destroy_tab_x11(t);
        tabs_.erase(key);
      } else if (act == "reload") {
        navigate_tab(t, t->current_url.empty() ? t->last_requested_url : t->current_url, false);
      } else if (act == "back") {
        if (t->history_idx > 0) {
          t->history_idx--;
          navigate_tab(t, t->history[static_cast<size_t>(t->history_idx)], false);
        }
      } else if (act == "forward") {
        if (t->history_idx >= 0 && t->history_idx + 1 < static_cast<int>(t->history.size())) {
          t->history_idx++;
          navigate_tab(t, t->history[static_cast<size_t>(t->history_idx)], false);
        }
      } else if (act == "find") {
        t->find_query = msg.value("text", "");
        t->find_ys.clear();
        int total = 0;
        {
          std::lock_guard<std::mutex> lk(t->doc_mu);
          total = count_find_matches(t->layout_root, to_lower_str(t->find_query), t->find_ys);
        }
        if (total > 0) {
          bool fwd = msg.value("forward", true);
          t->find_idx = (t->find_idx + (fwd ? 1 : total - 1)) % total;
          t->target_scroll_y = std::max(0.0, t->find_ys[static_cast<size_t>(t->find_idx)] - 120.0);
        } else {
          t->find_idx = 0;
        }
        t->needs_paint = true;
        broadcast({{"ev", "find-result"}, {"winKey", t->win_key}, {"tabId", t->tab_id},
                   {"activeMatch", total > 0 ? t->find_idx + 1 : 0}, {"numberOfMatches", total}});
      } else if (act == "stopFind") {
        t->find_query.clear();
        t->needs_paint = true;
      } else if (act == "captureSnapshot") {
        if (t->backbuf != None && t->bb_w > 0 && t->bb_h > 0) {
          // Downscale to crisp 320x200 PNG thumbnail
          Visual* vis = t->win_visual ? t->win_visual : default_visual_;
          cairo_surface_t* src = cairo_xlib_surface_create(dpy_, t->backbuf, vis, t->bb_w, t->bb_h);
          cairo_surface_t* dst = cairo_image_surface_create(CAIRO_FORMAT_ARGB32, 320, 200);
          cairo_t* cr = cairo_create(dst);
          cairo_scale(cr, 320.0 / t->bb_w, 200.0 / t->bb_h);
          cairo_set_source_surface(cr, src, 0, 0);
          cairo_paint(cr);
          cairo_destroy(cr);
          cairo_surface_destroy(src);
          std::vector<unsigned char> png_buf;
          cairo_surface_write_to_png_stream(
              dst,
              +[](void* cl, const unsigned char* data, unsigned int len) -> cairo_status_t {
                auto* v = static_cast<std::vector<unsigned char>*>(cl);
                v->insert(v->end(), data, data + len);
                return CAIRO_STATUS_SUCCESS;
              },
              &png_buf);
          cairo_surface_destroy(dst);
          if (!png_buf.empty()) {
            broadcast({{"ev", "snapshot-updated"}, {"winKey", t->win_key}, {"tabId", t->tab_id},
                       {"dataUri", "data:image/png;base64," + base64_encode_bytes(png_buf.data(), png_buf.size())}});
          }
        }
      }
      return;
    }

    if (cmd == "runJs") {
      if (auto t = find_active_tab(wk, tid)) {
        std::string code = msg.value("js", "");
        if (!code.empty()) {
          std::lock_guard<std::mutex> lk(t->doc_mu);
          t->js.dom_mutated = false;
          t->js.eval(code);
          if (t->js.dom_mutated) { t->needs_layout = true; t->needs_paint = true; }
        }
      }
      return;
    }

    if (cmd == "pinchZoom") {
      if (auto t = find_active_tab(wk, tid)) {
        double scale_delta = msg.value("scale", 1.0);
        t->zoom = std::clamp(t->zoom * scale_delta, 0.3, 3.0);
        t->needs_layout = true;
        t->needs_paint = true;
        broadcast({{"ev", "zoom-changed"}, {"winKey", t->win_key}, {"tabId", t->tab_id}, {"zoom", t->zoom}});
      }
      return;
    }

    if (cmd == "setShieldState") {
      net_.shield.enabled.store(msg.value("adBlock", true));
      write_telemetry();
      return;
    }
  }
};

}  // namespace sira_engine

int main() {
  using namespace sira_engine;
  ::signal(SIGPIPE, SIG_IGN);
  ::signal(SIGTERM, on_sig);
  ::signal(SIGINT, on_sig);

  std::string lock_path = "/run/user/" + std::to_string(getuid()) + "/siraos-hyperengine.lock";
  int lock_fd = ::open(lock_path.c_str(), O_CREAT | O_RDWR, 0600);
  if (lock_fd >= 0 && ::flock(lock_fd, LOCK_EX | LOCK_NB) != 0) {
    ::close(lock_fd);
    return 0;
  }

  XInitThreads();
  Display* dpy = XOpenDisplay(nullptr);
  if (!dpy) {
    std::fprintf(stderr, "[SiraEngine 2.0] Cannot open X11 display\n");
    return 1;
  }
  XSetErrorHandler(+[](Display* d, XErrorEvent* e) -> int {
    static int err_cnt = 0;
    if (++err_cnt <= 15) {
      char buf[160] = {0};
      XGetErrorText(d, e->error_code, buf, sizeof(buf) - 1);
      std::fprintf(stderr, "[SiraEngine 2.0 X11] req=%d err=%d (%s) res=0x%lx\n",
                   static_cast<int>(e->request_code), static_cast<int>(e->error_code), buf,
                   static_cast<unsigned long>(e->resourceid));
      std::fflush(stderr);
    }
    return 0;
  });

  SiraViewportDaemon daemon(dpy);
  if (!daemon.start_socket()) {
    std::fprintf(stderr, "[SiraEngine 2.0] Failed to bind IPC socket\n");
    XCloseDisplay(dpy);
    return 1;
  }

  std::fprintf(stderr, "[SiraEngine 2.0] Clean-Room C++20 Sovereign Browser Engine Daemon ready (0%% Chromium/CEF/WebKit)\n");
  std::fflush(stderr);

  daemon.run_loop();

  XCloseDisplay(dpy);
  if (lock_fd >= 0) ::close(lock_fd);
  return 0;
}
