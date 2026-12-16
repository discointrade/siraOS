/* ============================================================================
 * ONE Academy — in-app learning, live AI classrooms, articulation training
 * ----------------------------------------------------------------------------
 * Product rule #1: NOTHING here ever navigates off the ONE app. No provider
 * sites, no external players. Lessons, drills and live rooms all run inside
 * this file, backed by /academy/* (JWT + MySQL).
 *
 * Surfaces:
 *   one-academy          learner home (continue, live now, catalogue, skills)
 *   one-academy-course   one course, module by module, in-app lesson player
 *   one-academy-live     AI-instructed live classroom (JWT room token)
 *   one-academy-drills   articulation + small talk training with scoring
 * ========================================================================== */
(function () {
  'use strict';
  if (window.ONE_ACADEMY) return;

  const E = window.esc || function (s) { return String(s == null ? '' : s); };
  const $ = function (id) { return document.getElementById(id); };
  const API = function (p, o) { return window.apiFetch('/academy' + p, o); };
  const ic = function (n, s, c, w) { return (window.ic || function () { return ''; })(n, s, c, w); };

  /* Attribute-safe JS string literal for inline handlers. JSON.stringify() is
     wrong here: its double quotes terminate an onclick="…" attribute, which is
     exactly why course cards, room cards, drill cards and lesson rows were
     silently unclickable. Single-quote + HTML-escape instead. */
  const Q = function (s) {
    const str = String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    return "'" + str + "'";
  };

  const AC = {
    ready: false,
    catalog: null,
    access: null,
    me: null,
    live: [],
    drills: [],
    course: null,
    view: 'home',
    trackSel: 'All',   // category filter state — AC.track() below is the setter
    q: '',
    lesson: null,
    room: null,       // { room, auth } while inside a live classroom
    roomJoinedAt: 0,
    heart: null,
    votes: {},
    drafts: {},
    match: null,
  };
  window.ONE_ACADEMY = AC;

  /* ---------------------------------------------------------------- styles */
  function ensureStyles() {
    if ($('oneAcademyStyles')) return;
    const s = document.createElement('style');
    s.id = 'oneAcademyStyles';
    s.textContent = [
      '.ac-wrap{max-width:1180px;margin:0 auto}',
      '.ac-hero{position:relative;overflow:hidden;border-radius:24px;padding:26px 24px 22px;background:linear-gradient(135deg,#0A50B4 0%,#6C5CE7 55%,#22D3EE 100%);color:#fff;box-shadow:0 22px 60px -26px rgba(10,80,180,.75)}',
      '.ac-hero:after{content:"";position:absolute;right:-90px;top:-90px;width:280px;height:280px;border-radius:50%;background:rgba(255,255,255,.14)}',
      '.ac-kicker{display:inline-flex;align-items:center;gap:7px;font-size:10.5px;font-weight:900;letter-spacing:1.4px;text-transform:uppercase;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.28);padding:5px 12px;border-radius:100px}',
      '.ac-h1{font-size:clamp(22px,4.6vw,38px);font-weight:900;letter-spacing:-1px;line-height:1.08;margin:12px 0 8px}',
      '.ac-h1 em{font-style:normal;background:#FFE082;color:#3B2B00;padding:0 6px;border-radius:8px}',
      '.ac-lede{font-size:13.5px;line-height:1.6;max-width:640px;color:rgba(255,255,255,.92)}',
      '.ac-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:10px;margin-top:18px;position:relative;z-index:1}',
      '.ac-stat{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);border-radius:16px;padding:11px 12px;backdrop-filter:blur(10px)}',
      '.ac-stat b{display:block;font-size:20px;font-weight:900;letter-spacing:-.6px}',
      '.ac-stat span{font-size:9.5px;font-weight:800;letter-spacing:1px;text-transform:uppercase;opacity:.88}',
      '.ac-card{background:var(--card);border:1px solid var(--bg4);border-radius:20px;padding:16px;margin-bottom:14px}',
      '.ac-sec{display:flex;align-items:center;gap:10px;margin:22px 0 12px}',
      '.ac-sec h3{margin:0;font-size:16px;font-weight:900;letter-spacing:-.3px}',
      '.ac-sec .ac-more{margin-left:auto;font-size:11.5px;font-weight:800;color:var(--accent);background:none;border:none;cursor:pointer;font-family:inherit}',
      '.ac-chips{display:flex;gap:8px;overflow-x:auto;padding:2px 0 6px;scrollbar-width:none}',
      '.ac-chips::-webkit-scrollbar{display:none}',
      '.ac-chip{white-space:nowrap;font-size:11.5px;font-weight:800;padding:8px 15px;border-radius:100px;border:1px solid var(--bg4);background:var(--card);color:var(--text2);cursor:pointer;font-family:inherit;transition:.18s}',
      '.ac-chip.on{background:linear-gradient(135deg,#0A50B4,#6C5CE7);border-color:transparent;color:#fff}',
      '.ac-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(268px,1fr));gap:14px}',
      '.ac-course{background:var(--card);border:1px solid var(--bg4);border-radius:20px;overflow:hidden;cursor:pointer;transition:transform .18s,box-shadow .18s;display:flex;flex-direction:column}',
      '.ac-course:hover{transform:translateY(-3px);box-shadow:0 18px 40px -22px rgba(10,80,180,.6)}',
      '.ac-cover{position:relative;padding:16px;min-height:104px;display:flex;flex-direction:column;justify-content:flex-end;color:#fff}',
      '.ac-cover .ac-emoji{position:absolute;top:10px;right:14px;font-size:38px;opacity:.92}',
      '.ac-free{position:absolute;top:12px;left:14px;font-size:9px;font-weight:900;letter-spacing:1.2px;background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.35);padding:3px 9px;border-radius:100px}',
      '.ac-price{position:absolute;top:12px;left:14px;font-size:10px;font-weight:900;letter-spacing:.8px;background:linear-gradient(135deg,#7C6CF6,#22D3EE);padding:4px 11px;border-radius:100px;color:#fff;box-shadow:0 4px 12px rgba(124,108,246,.45)}',
      '.ac-refcard{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:16px;background:linear-gradient(135deg,rgba(124,108,246,.14),rgba(34,211,238,.07));border:1px solid rgba(124,108,246,.32);cursor:pointer;margin-top:14px}',
      '.ac-refbtn{padding:8px 16px;background:linear-gradient(135deg,#7C6CF6,#22D3EE);border-radius:100px;font-size:11px;font-weight:900;color:#fff;flex-shrink:0}',
      '.ac-cover b{font-size:15.5px;font-weight:900;line-height:1.2;letter-spacing:-.3px;position:relative;z-index:1}',
      '.ac-cover small{font-size:10.5px;font-weight:700;opacity:.9;position:relative;z-index:1}',
      '.ac-body{padding:13px 15px 15px;display:flex;flex-direction:column;gap:9px;flex:1}',
      '.ac-meta{display:flex;gap:6px;flex-wrap:wrap}',
      '.ac-pill{font-size:9.5px;font-weight:800;letter-spacing:.3px;padding:4px 9px;border-radius:100px;background:var(--bg3);border:1px solid var(--bg4);color:var(--text2)}',
      '.ac-blurb{font-size:11.5px;line-height:1.55;color:var(--text2)}',
      '.ac-go{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:900;color:var(--accent)}',
      '.ac-bar{height:5px;border-radius:100px;background:var(--bg3);overflow:hidden}',
      '.ac-bar i{display:block;height:100%;background:linear-gradient(90deg,#16C79A,#22D3EE)}',
      '.ac-live{display:grid;grid-template-columns:repeat(auto-fill,minmax(232px,1fr));gap:12px}',
      '.ac-room{position:relative;border-radius:18px;overflow:hidden;cursor:pointer;color:#fff;min-height:138px;display:flex;flex-direction:column;justify-content:flex-end;padding:14px;transition:transform .18s}',
      '.ac-room:hover{transform:translateY(-2px)}',
      '.ac-room .ac-em{position:absolute;top:10px;right:12px;font-size:30px;opacity:.9}',
      '.ac-livepill{position:absolute;top:12px;left:12px;display:inline-flex;align-items:center;gap:5px;font-size:9px;font-weight:900;letter-spacing:1.1px;background:rgba(0,0,0,.42);border:1px solid rgba(255,255,255,.3);padding:4px 9px;border-radius:100px}',
      '.ac-dot{width:7px;height:7px;border-radius:50%;background:#FF5252;animation:acPulse 1.4s infinite}',
      '.ac-dot.off{background:#9AA6B8;animation:none}',
      '@keyframes acPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.75)}}',
      '.ac-room b{font-size:14.5px;font-weight:900;line-height:1.2;position:relative;z-index:1}',
      '.ac-room small{font-size:10.5px;opacity:.9;position:relative;z-index:1}',
      '.ac-mod{background:var(--card);border:1px solid var(--bg4);border-radius:18px;margin-bottom:10px;overflow:hidden}',
      '.ac-modh{display:flex;align-items:center;gap:11px;padding:14px 15px;cursor:pointer}',
      '.ac-modh .ac-n{width:28px;height:28px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;background:linear-gradient(135deg,#0A50B4,#6C5CE7);color:#fff;flex-shrink:0}',
      '.ac-modh b{font-size:13.5px;font-weight:900}',
      '.ac-less{display:flex;align-items:center;gap:11px;padding:12px 15px;border-top:1px solid var(--bg4);cursor:pointer;transition:background .15s}',
      '.ac-less:hover{background:var(--bg3)}',
      '.ac-less .ac-tick{width:24px;height:24px;border-radius:50%;border:1.8px solid var(--bg4);flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:11px;color:transparent}',
      '.ac-less.done .ac-tick{background:#16C79A;border-color:#16C79A;color:#04150C}',
      '.ac-less.play .ac-tick{border-color:var(--accent);color:var(--accent)}',
      '.ac-less .ac-lt{flex:1;min-width:0}',
      '.ac-less .ac-lt b{display:block;font-size:13px;font-weight:700;color:var(--text)}',
      '.ac-less .ac-lt span{font-size:10.5px;color:var(--text3)}',
      '.ac-kind{font-size:9px;font-weight:900;letter-spacing:.7px;text-transform:uppercase;padding:3px 8px;border-radius:100px;flex-shrink:0}',
      '.ac-k-read{background:rgba(10,80,180,.14);color:#4A90E2}',
      '.ac-k-lab{background:rgba(255,179,0,.16);color:#B8860B}',
      '.ac-k-drill{background:rgba(124,108,246,.18);color:#8E7CF6}',
      '.ac-article{font-size:14px;line-height:1.75;color:var(--text)}',
      '.ac-article h4{margin:18px 0 8px;font-size:14.5px;font-weight:900;letter-spacing:-.2px}',
      '.ac-article ul{margin:0 0 12px;padding-left:20px}',
      '.ac-article li{margin-bottom:7px}',
      '.ac-quote{margin:14px 0;padding:13px 15px;border-left:3px solid #16C79A;background:var(--bg3);border-radius:0 14px 14px 0;font-size:13.5px;font-style:italic;color:var(--text2)}',
      '.ac-score{display:flex;align-items:center;gap:18px;flex-wrap:wrap}',
      '.ac-ring{width:96px;height:96px;flex-shrink:0;border-radius:50%;display:flex;align-items:center;justify-content:center;position:relative}',
      '.ac-ring b{font-size:27px;font-weight:900;letter-spacing:-1.2px}',
      '.ac-metric{margin-bottom:11px}',
      '.ac-metric .ac-mrow{display:flex;justify-content:space-between;font-size:11.5px;font-weight:800;margin-bottom:5px}',
      '.ac-mic{width:96px;height:96px;border-radius:50%;border:none;cursor:pointer;font-size:34px;color:#fff;background:linear-gradient(135deg,#25D366,#128C7E);box-shadow:0 14px 34px -10px rgba(37,211,102,.7);flex-shrink:0}',
      '.ac-mic.rec{background:linear-gradient(135deg,#E21836,#FF6D00);animation:acPulse 1.2s infinite}',
      '.ac-fb{display:flex;gap:9px;align-items:flex-start;padding:10px 12px;border-radius:14px;background:var(--bg3);margin-bottom:8px;font-size:12.5px;line-height:1.55}',
      '.ac-fb.good{border-left:3px solid #16C79A}',
      '.ac-fb.warn{border-left:3px solid #FFB300}',
      '.ac-fb.bad{border-left:3px solid #E21836}',
      '.ac-roomStage{position:fixed;inset:0;z-index:9700;background:var(--bg);display:flex;flex-direction:column;height:100dvh;overflow:hidden}',
      '.ac-roomBar{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:var(--bg2);border-bottom:1px solid var(--bg4);flex-shrink:0}',
      '.ac-roomBody{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px 14px}',
      '.ac-seg{display:flex;gap:11px;padding:11px 0;border-bottom:1px solid var(--bg4);opacity:.55}',
      '.ac-seg.on{opacity:1}',
      '.ac-seg.on .ac-segdot{background:#FF5252;box-shadow:0 0 0 4px rgba(255,82,82,.18)}',
      '.ac-seg.past{opacity:.75}',
      '.ac-segdot{width:9px;height:9px;border-radius:50%;background:var(--bg4);margin-top:5px;flex-shrink:0}',
      '.ac-bubble{max-width:86%;padding:11px 14px;border-radius:16px;font-size:13px;line-height:1.6;margin-bottom:9px}',
      '.ac-bubble.me{margin-left:auto;background:linear-gradient(135deg,#075E54,#128C7E);color:#fff;border-bottom-right-radius:5px}',
      '.ac-bubble.ai{background:var(--card);border:1px solid var(--bg4);border-bottom-left-radius:5px}',
      '.ac-bubble .ac-who{font-size:9.5px;font-weight:900;letter-spacing:.6px;text-transform:uppercase;opacity:.75;margin-bottom:4px}',
      '.ac-quick{display:flex;gap:7px;overflow-x:auto;padding:8px 0 2px;scrollbar-width:none}',
      '.ac-quick::-webkit-scrollbar{display:none}',
      '.ac-quick button{white-space:nowrap;font-size:11px;font-weight:700;padding:7px 12px;border-radius:100px;border:1px solid var(--bg4);background:var(--card);color:var(--text2);cursor:pointer;font-family:inherit}',
      '.ac-empty{text-align:center;padding:34px 20px;color:var(--text3);font-size:13px}',
      '.ac-cert{display:flex;align-items:center;gap:12px;padding:13px;border-radius:16px;background:linear-gradient(135deg,rgba(255,215,0,.14),rgba(255,140,0,.06));border:1px solid rgba(255,215,0,.4);margin-bottom:9px}',
      '@media(max-width:560px){.ac-hero{padding:20px 17px 18px}.ac-grid{grid-template-columns:1fr}.ac-room{min-height:126px}}',
    ].join('');
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------------ formatting */
  /** Render the tiny lesson markup: "## " heading · "- " bullet · "> " quote */
  function articleHtml(body) {
    if (!body) return '<div class="ac-empty">This lesson has no written notes yet.</div>';
    const out = [];
    let inList = false;
    String(body).split('\n').forEach(function (raw) {
      const line = raw.replace(/\s+$/, '');
      if (!line) return;
      if (/^- /.test(line)) {
        if (!inList) { out.push('<ul>'); inList = true; }
        out.push('<li>' + E(line.slice(2)) + '</li>');
        return;
      }
      if (inList) { out.push('</ul>'); inList = false; }
      if (/^## /.test(line)) { out.push('<h4>' + E(line.slice(3)) + '</h4>'); return; }
      if (/^> /.test(line)) {
        const text = line.slice(2).replace(/^SAY IT LIKE THIS$/, '');
        if (text) out.push('<div class="ac-quote">' + E(text) + '</div>');
        return;
      }
      out.push('<p style="margin:0 0 12px">' + E(line) + '</p>');
    });
    if (inList) out.push('</ul>');
    return '<div class="ac-article">' + out.join('') + '</div>';
  }

  function mmss(sec) {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(s).padStart(2, '0');
  }
  function relTime(sec) {
    if (sec <= 0) return 'starting now';
    if (sec < 3600) return 'in ' + Math.ceil(sec / 60) + ' min';
    if (sec < 86400) return 'in ' + Math.round(sec / 3600) + ' h';
    const d = new Date(Date.now() + sec * 1000);
    return d.toLocaleDateString(undefined, { weekday: 'long', hour: '2-digit', minute: '2-digit' });
  }
  function ring(pct, label, color) {
    pct = Math.max(0, Math.min(100, Math.round(pct)));
    return '<div class="ac-ring" style="background:conic-gradient(' + (color || '#16C79A') + ' ' + (pct * 3.6) + 'deg,var(--bg3) 0)">' +
      '<div style="position:absolute;inset:7px;border-radius:50%;background:var(--card);display:flex;align-items:center;justify-content:center;flex-direction:column">' +
      '<b>' + pct + '</b><span style="font-size:8.5px;font-weight:900;letter-spacing:.8px;color:var(--text3);text-transform:uppercase">' + E(label) + '</span></div></div>';
  }
  function card(inner, style) { return '<div class="ac-card"' + (style ? ' style="' + style + '"' : '') + '>' + inner + '</div>'; }

  /* ------------------------------------------------------------ data load */
  async function loadCatalog(force) {
    if (AC.catalog && !force) return AC.catalog;
    let r = null;
    try { r = await API('/catalog'); } catch (e) { r = null; }
    AC.catalog = r || { courses: [], live: [], totals: {} };
    // The shipped library is merged in here, so the Academy always has a real
    // catalogue — even when /academy/catalog cannot answer (weak connection,
    // expired token, backend mid-deploy). A training product must never render
    // an empty page because one endpoint was unavailable.
    AC.catalog = mergeLocalCourses(AC.catalog);
    AC.live = AC.catalog.live || [];
    // Learn & Get Paid: the referral unlock decides free vs paid enrolment.
    // Fetched with the catalogue so the badge is right on first paint.
    try { AC.access = await API('/access'); } catch (e) { AC.access = null; }
    return AC.catalog;
  }

  /** Profile strength of the whole programme, used by the dashboard header. */
  function answeredTotal() {
    const s = store().quizzes || {};
    return Object.keys(s).reduce(function (n, k) { return n + (s[k].attempts || 0); }, 0);
  }
  async function loadMe() {
    try { AC.me = await API('/me'); } catch (e) { AC.me = null; }
    return AC.me;
  }
  async function loadDrills(force) {
    if (AC.drills.length && !force) return AC.drills;
    try { const r = await API('/drills'); AC.drills = (r && r.drills) || []; } catch (e) { AC.drills = []; }
    return AC.drills;
  }

  AC.routes = ['one-academy', 'one-academy-course', 'one-academy-live', 'one-academy-drills'];

  /* ------------------------------------------------------------- painting */
  function paint(el, html) {
    if (!el) return;
    el.innerHTML = html;
  }
  AC.paint = paint;

  /* ============================== HOME ================================== */
  async function rHome(el) {
    ensureStyles();
    paint(el, '<div class="ac-wrap"><div class="ac-empty"><div class="spin" style="margin:0 auto 12px"></div>Loading ONE Academy…</div></div>');
    let cat;
    try { cat = await loadCatalog(); } catch (e) {
      paint(el, '<div class="ac-wrap">' + card('<div class="ac-empty">⚠️ Could not reach the Academy.<br><button class="btn btn-sm" style="margin-top:12px" onclick="ONE_ACADEMY.go(\'home\')">↻ Retry</button></div>') + '</div>');
      return;
    }
    const me = AC.me || await loadMe();
    const drills = await loadDrills();
    const t = cat.totals || {};
    const liveNow = AC.live.filter(function (s) { return s.isLive; });
    const tracks = ['All'];
    cat.courses.forEach(function (c) { if (tracks.indexOf(c.category) < 0) tracks.push(c.category); });

    const cont = me && me.continue;
    const liveCards = AC.live.slice(0, 6).map(liveCardHtml).join('') || '<div class="ac-empty">No live classrooms scheduled yet.</div>';
    const courses = cat.courses.filter(function (c) {
      if (AC.trackSel !== 'All' && c.category !== AC.trackSel) return false;
      if (!AC.q) return true;
      return (c.title + ' ' + c.subtitle + ' ' + (c.skills || []).join(' ') + ' ' + c.category).toLowerCase().indexOf(AC.q) >= 0;
    });

    const acc = AC.access || {};
    const free = !!acc.free;
    const priceFrom = Number((t.priceFrom != null) ? t.priceFrom : 2.99);
    paint(el, '<div class="ac-wrap">' +
      '<div class="ac-hero"><div class="ac-kicker">🎓 ONE Academy · in-app learning · Learn & Get Paid</div>' +
        '<div class="ac-h1">' + (free ? 'Learn the skills that <em>pay</em> — free with your referral.' : 'Learn the skills that <em>pay</em>.') + '</div>' +
        '<div class="ac-lede">' + (t.courses || 0) + ' complete course' + (t.courses === 1 ? '' : 's') + ' and ' + (t.lessons || 0) + ' lessons built for remote jobs — beginner to intermediate professional. Everything runs inside ONE: no redirects, no external players. ' + (free ? '<b>Your referral unlock is active — every course is FREE for you 🎉</b>' : 'Each course is a small one-time fee from your ONE Wallet — or unlock <b>everything</b> free by referring ONE to a friend.') + ' Articulation and small talk training is scored by ONE AI on every attempt.</div>' +
        '<div class="ac-stats">' +
          '<div class="ac-stat"><b>' + (t.courses || 0) + '</b><span>Courses</span></div>' +
          '<div class="ac-stat"><b>' + (t.lessons || 0) + '</b><span>Lessons</span></div>' +
          '<div class="ac-stat"><b>' + (t.hours || 0) + 'h</b><span>Learning</span></div>' +
          '<div class="ac-stat"><b>' + AC.live.length + '</b><span>Live rooms</span></div>' +
          '<div class="ac-stat"><b>' + (liveNow.length || 0) + '</b><span>On air</span></div>' +
        '</div>' +
        '<div class="ac-search" style="margin-top:16px;display:flex;gap:8px;position:relative;z-index:1">' +
          '<input id="acQ" class="fi" placeholder="Search — remote support, articulation, cloud, Excel, interviews…" value="' + E(AC.q) + '" style="flex:1;border-radius:100px;padding:12px 16px" onkeydown="if(event.key===\'Enter\')ONE_ACADEMY.search()">' +
          '<button class="btn" style="border-radius:100px;padding:12px 20px;font-weight:900" onclick="ONE_ACADEMY.search()">Search</button>' +
        '</div>' +
        (!free ? '<div class="ac-refcard" onclick="ONE_ACADEMY.referFriend()">' +
          '<span style="font-size:22px;flex-shrink:0">🎁</span>' +
          '<div style="flex:1;min-width:190px"><div style="font-size:13px;font-weight:900;color:var(--text)">Unlock every course FREE</div>' +
          '<div style="font-size:11px;color:var(--text2);line-height:1.55;margin-top:3px">Refer ONE to a friend — when they join and start using it within ' + (acc.qualifyHours || 12) + ' hours, the whole Academy is free for ' + (acc.learnDays || 30) + ' days. More qualifying referrals = longer free (60 · 120 days…).</div></div>' +
          '<span class="ac-refbtn">Invite →</span></div>' : '') +
        (free ? '<div class="ac-refcard" style="cursor:default;border-color:rgba(52,211,153,.35);background:linear-gradient(135deg,rgba(52,211,153,.12),rgba(34,211,238,.06))">' +
          '<span style="font-size:22px;flex-shrink:0">🎉</span>' +
          '<div style="flex:1;min-width:190px"><div style="font-size:13px;font-weight:900;color:var(--text)">' + E(acc.tier || 'Referrer') + ' — ' + (acc.qualifying || 1) + ' qualifying referral' + ((acc.qualifying || 1) === 1 ? '' : 's') + '</div>' +
          '<div style="font-size:11px;color:var(--text2);line-height:1.55;margin-top:3px">Academy FREE until ' + (acc.freeUntil ? E(String(acc.freeUntil).slice(0, 10)) : 'forever') + '. Refer more to extend it — thank you for growing ONE.</div></div>' +
          '<span class="ac-refbtn" style="background:linear-gradient(135deg,#34D399,#10B981)">Invite more →</span></div>' : '') +
      '</div>' +

      /* The training dashboard sits directly under the hero: goal ring, level,
         the last seven days and today's plan. This is the Bitesy shape — open
         the app, see exactly what to do next, and see the streak you are
         protecting. */
      dashboardHtml(cat, me, drills) +

      /* The flagship programme gets one loud, separate band — it is a course in
         its own right (three stages, eighteen lessons, its own scored quiz)
         and it has its own page, not a filter inside the catalogue. */
      smallTalkBandHtml() +
      /* Nova — the live communicator — sits directly under the flagship band:
         practising out loud is the point of the programme, and it is the one
         thing a library of lessons cannot do for you. */
      novaLiveHtml() +

      (cont ? '<div class="ac-sec"><h3>▶ Continue learning</h3><button class="ac-more" onclick="ONE_ACADEMY.openCourse(\'' + E(cont.slug) + '\')">Open course →</button></div>' +
        card('<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">' +
          '<div style="width:52px;height:52px;border-radius:16px;background:var(--bg3);display:flex;align-items:center;justify-content:center;font-size:26px;flex-shrink:0">' + E(cont.icon || '🎓') + '</div>' +
          '<div style="flex:1;min-width:180px">' +
            '<div style="font-size:14.5px;font-weight:900">' + E(cont.course) + '</div>' +
            '<div style="font-size:11.5px;color:var(--text3);margin:3px 0 7px">Next up · ' + E(cont.lesson.title) + ' · ' + cont.lesson.minutes + ' min</div>' +
            '<div class="ac-bar"><i style="width:' + cont.progress + '%"></i></div>' +
          '</div>' +
          '<button class="btn" style="border-radius:100px;font-weight:900" onclick="ONE_ACADEMY.openLesson(\'' + E(cont.slug) + '\',' + cont.lesson.id + ')">Resume →</button>' +
        '</div>') : '') +

      (me ? '<div class="ac-sec"><h3>📈 Your progress</h3></div>' +
        card('<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(86px,1fr));gap:12px;text-align:center">' +
          '<div><div style="font-size:22px;font-weight:900">' + (me.streakDays || 0) + '</div><div style="font-size:9.5px;font-weight:800;letter-spacing:.8px;color:var(--text3);text-transform:uppercase">Day streak</div></div>' +
          '<div><div style="font-size:22px;font-weight:900">' + (me.enrolled || 0) + '</div><div style="font-size:9.5px;font-weight:800;letter-spacing:.8px;color:var(--text3);text-transform:uppercase">Courses</div></div>' +
          '<div><div style="font-size:22px;font-weight:900">' + Math.round((me.minutes || 0) / 60 * 10) / 10 + 'h</div><div style="font-size:9.5px;font-weight:800;letter-spacing:.8px;color:var(--text3);text-transform:uppercase">Studied</div></div>' +
          '<div><div style="font-size:22px;font-weight:900">' + ((me.certificates || []).length) + '</div><div style="font-size:9.5px;font-weight:800;letter-spacing:.8px;color:var(--text3);text-transform:uppercase">Certificates</div></div>' +
        '</div>' +
        ((me.certificates || []).length ? (me.certificates || []).map(function (c) {
          return '<div class="ac-cert" style="margin-top:12px"><div style="font-size:26px">🏅</div><div style="flex:1"><div style="font-size:13px;font-weight:900">' + E(c.title) + '</div><div style="font-size:10.5px;color:var(--text2);font-family:\'JetBrains Mono\',monospace">' + E(c.code) + '</div></div><div style="font-size:10px;font-weight:900;color:#B8860B">ISSUED</div></div>';
        }).join('') : '')) : '') +

      '<div class="ac-sec"><h3>🔴 Live classrooms — powered by ONE AI</h3><button class="ac-more" onclick="ONE_ACADEMY.go(\'live\')">All rooms →</button></div>' +
      '<div class="ac-live">' + liveCards + '</div>' +

      '<div class="ac-sec"><h3>🎙 Articulation &amp; small talk training</h3><button class="ac-more" onclick="ONE_ACADEMY.go(\'drills\')">All drills →</button></div>' +
      '<div class="ac-live">' + (drills.slice(0, 4).map(drillCardHtml).join('') || '<div class="ac-empty">Drills load with the Academy.</div>') + '</div>' +

      /* Scored quizzes — one for every course in the catalogue, flagship first.
         This rail is what turns reading into proving: the learner leaves the
         home screen with a score, not a bookmark. */
      (function () {
        const rail = quizRailHtml(cat);
        if (!rail) return '';
        return '<div class="ac-sec"><h3>🏁 Improve your … quizzes</h3><span style="margin-left:auto;font-size:11px;color:var(--text3)">scored · reasons for every answer</span></div>' +
          '<div class="ac-live">' + rail + '</div>';
      })() +

      '<div class="ac-sec"><h3>📚 The catalogue</h3><span style="margin-left:auto;font-size:11px;color:var(--text3)">' + courses.length + ' course' + (courses.length === 1 ? '' : 's') + '</span></div>' +
      '<div class="ac-chips">' + tracks.map(function (k) {
        return '<button class="ac-chip' + (k === AC.trackSel ? ' on' : '') + '" onclick="ONE_ACADEMY.track(' + Q(k) + ')">' + E(k) + '</button>';
      }).join('') + '</div>' +
      '<div class="ac-grid" style="margin-top:12px">' + (courses.map(courseCardHtml).join('') || '<div class="ac-empty">Nothing matches that search yet.</div>') + '</div>' +

      card('<div style="font-size:11px;line-height:1.7;color:var(--text3)">🎓 ONE Academy is built and hosted by ONE. Every course, drill and live classroom runs inside the app — there is no redirect to any outside learning site, and nothing is gated behind Premium. Certificates are issued by ONE and stored in your account.</div>', 'background:linear-gradient(135deg,rgba(108,92,246,.10),rgba(34,211,238,.05));border-color:rgba(108,92,246,.3);margin-top:18px') +
    '</div>');
  }

  function courseCardHtml(c) {
    const acc = AC.access || {};
    const free = !!acc.free;
    const price = Number(c.price != null ? c.price : (AC_LOCAL_PRICES[c.slug] != null ? AC_LOCAL_PRICES[c.slug] : 4.99));
    const badge = c.enrolled ? '' : (free ? '<span class="ac-free">FREE ✓</span>' : '<span class="ac-price">$' + price.toFixed(2) + '</span>');
    const go = c.enrolled ? (c.progress >= 100 ? 'Review course' : 'Continue') : (free ? 'Start free' : 'Enrol — $' + price.toFixed(2));
    return '<div class="ac-course" onclick="ONE_ACADEMY.openCourse(' + Q(c.slug) + ')">' +
      '<div class="ac-cover" style="background:' + c.accent + '">' +
        badge + '<span class="ac-emoji">' + E(c.icon || '🎓') + '</span>' +
        '<b>' + E(c.title) + '</b><small>' + E(c.subtitle || '') + '</small>' +
      '</div>' +
      '<div class="ac-body">' +
        '<div class="ac-meta"><span class="ac-pill">' + E(c.category) + '</span><span class="ac-pill">' + E(c.level) + '</span><span class="ac-pill">⏱ ' + c.hours + 'h</span><span class="ac-pill">' + c.lessons + ' lessons</span></div>' +
        '<div class="ac-blurb">' + E((c.summary || '').slice(0, 150)) + '</div>' +
        (c.enrolled ? '<div class="ac-bar"><i style="width:' + c.progress + '%"></i></div><div style="font-size:10.5px;font-weight:800;color:var(--text3)">' + c.progress + '% complete</div>' : '') +
        '<div class="ac-go"><span>' + go + '</span><span>→</span></div>' +
      '</div></div>';
  }

  function liveCardHtml(s) {
    const seatsPct = Math.min(100, Math.round((s.seats / Math.max(1, s.capacity)) * 100));
    return '<div class="ac-room" style="background:' + (s.cover || 'linear-gradient(135deg,#0A50B4,#6C5CE7)') + '" onclick="ONE_ACADEMY.openLive(' + Q(s.slug) + ')">' +
      '<span class="ac-livepill"><span class="ac-dot' + (s.isLive ? '' : ' off') + '"></span>' + (s.isLive ? 'ON AIR NOW' : 'SCHEDULED') + '</span>' +
      '<span class="ac-em">' + (s.isLive ? '🔴' : '📡') + '</span>' +
      '<b>' + E(s.title) + '</b>' +
      '<small>' + E(s.host) + ' · ' + s.durationMin + ' min · ' + relTime(s.startsInSec) + '</small>' +
      '<div style="margin-top:9px;position:relative;z-index:1"><div class="ac-bar" style="background:rgba(255,255,255,.28)"><i style="width:' + seatsPct + '%;background:#fff"></i></div>' +
      '<div style="font-size:9.5px;font-weight:800;margin-top:4px;opacity:.9">' + s.seats + ' joined · ' + E(s.level) + '</div></div>' +
    '</div>';
  }

  /** Nova — the live AI communicator. A card, one tap, no plate: the mark is
   *  the product's own vector icon. Nova measures pace, fillers, hedging,
   *  sentence length, question count and concreteness on every spoken turn, so
   *  the panel only ever shows numbers that came from the learner's own words. */
  function novaLiveHtml() {
    const N = window.ONE_NOVA;
    if (!N || !N.open) return '';
    let st = { sessions: [], habits: {}, best: 0 };
    try { st = N.stats() || st; } catch (e) {}
    const last = st.sessions.length ? st.sessions[st.sessions.length - 1] : null;
    const live = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    const habitKeys = Object.keys(st.habits || {}).sort(function (a, b) { return st.habits[b] - st.habits[a]; }).slice(0, 2);
    const HAB = { fillers: 'filler words', hedges: 'hedging', long: 'run-on sentences', noquestion: 'not handing the ball back', short: 'dead-end answers', vague: 'no numbers', weak: 'soft words', repeat: 'repeated words', fast: 'talking too fast', slow: 'talking too slowly', pushy: 'pressure in the line', body: 'complimenting the body first', demand: 'telling them what to do', pressure: 'chasing' };
    /* The room count comes from Nova itself — a hard-coded number here is wrong
       the day a room is added, and it is the first thing a learner counts. */
    const rooms = (N && N.scenarios && N.scenarios.length) || 0;
    const socialRooms = (N && N.scenarios ? N.scenarios.filter(function (s) { return s.social; }).length : 0);
    return card(
      '<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">' +
        '<span style="display:flex;flex-shrink:0">' + ic('ai', 34, 'url(#dgB)', 1.9) + '</span>' +
        '<div style="flex:1;min-width:210px">' +
          '<div style="font-size:14.5px;font-weight:900">Nova — the live AI communicator</div>' +
          '<div style="font-size:12px;line-height:1.6;color:var(--text2);margin-top:3px">A real conversation, out loud, with a character who talks back. Nova listens as you speak, names the one thing to fix on that turn, says why, models the better line — then scores pace, fillers, hedging, sentence length and how often you hand the ball back. ' + (rooms || 'Fifteen') + ' rooms, from the office kitchen and a difficult conversation to ' + (socialRooms ? 'the attraction rooms: the approach, pickup lines that actually land, the message that gets a reply, and reading interest before you ask' : 'the attraction rooms') + ' — where Nova also catches pressure, body-first compliments and chasing, and shows you the line that lands instead.</div>' +
          '<div class="ac-meta" style="margin-top:9px">' +
            '<span class="ac-pill">' + (live ? 'Live voice · in-browser' : 'Typing mode') + '</span>' +
            '<span class="ac-pill">' + (rooms || 15) + ' rooms</span>' +
            (socialRooms ? '<span class="ac-pill">' + socialRooms + ' attraction rooms</span>' : '') +
            (st.sessions.length ? '<span class="ac-pill">' + st.sessions.length + ' session' + (st.sessions.length === 1 ? '' : 's') + '</span>' : '') +
            (st.best ? '<span class="ac-pill">best ' + st.best + '/100</span>' : '') +
            (habitKeys.length ? '<span class="ac-pill">working on ' + habitKeys.map(function (k) { return HAB[k] || k; }).join(', ') + '</span>' : '') +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn" style="border-radius:100px;font-weight:900" onclick="ONE_NOVA.open(' + (last ? "{ scenario: '" + E(last.scenario) + "' }" : '') + ')">' + (st.sessions.length ? 'Back into the room' : 'Start a live session') + '</button>' +
          (last ? '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_NOVA.openReport()">Last debrief · ' + last.score + '/100</button>' : '') +
        '</div>' +
      '</div>');
  }

  /** The flagship programme band: three stages, eighteen lessons, its own page. */
  function smallTalkBandHtml() {
    const lib = LIB();
    if (!lib || !lib.quizzes['small-talk']) return '';
    const built = localCourseData('small-talk-confidence');
    const c = built && built.course;
    if (!c) return '';
    const pct = c.progress || 0;
    const best = quizBest('small-talk');
    return '<div class="ac-sec"><h3>💬 The Small Talk Course</h3>' +
        '<button class="ac-more" onclick="ONE_ACADEMY.openSmallTalk()">Open the programme →</button></div>' +
      '<div class="ac-course" style="cursor:pointer" onclick="ONE_ACADEMY.openSmallTalk()">' +
        '<div class="ac-cover" style="background:' + c.accent + ';min-height:132px">' +
          '<span class="ac-free">FLAGSHIP PROGRAMME</span><span class="ac-emoji" style="font-size:44px">💬</span>' +
          '<b style="font-size:19px">Small Talk Course</b>' +
          '<small>Beginner → Improver → Advanced · 6 modules · 18 lessons · scored quiz</small>' +
        '</div>' +
        '<div class="ac-body">' +
          '<div class="ac-meta"><span class="ac-pill">Communication</span><span class="ac-pill">All levels</span><span class="ac-pill">⏱ ' + c.hours + 'h</span><span class="ac-pill">' + c.lessons + ' lessons</span><span class="ac-pill">🏁 ' + lib.quizzes['small-talk'].questions.length + ' quiz questions</span></div>' +
          '<div class="ac-blurb">' + E((c.summary || '').slice(0, 168)) + '…</div>' +
          '<div class="ac-bar"><i style="width:' + pct + '%"></i></div>' +
          '<div style="font-size:10.5px;font-weight:800;color:var(--text3)">' + pct + '% of the programme complete' + (best ? ' · quiz best ' + best + '%' : ' · quiz not attempted') + '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button class="btn" style="border-radius:100px;font-weight:900" onclick="event.stopPropagation();ONE_ACADEMY.openSmallTalk()">' + (pct ? 'Continue the programme' : 'Start Stage 1') + '</button>' +
            '<button class="btn btn-outline" style="border-radius:100px" onclick="event.stopPropagation();ONE_ACADEMY.openQuiz(\'small-talk\')">🏁 Improve Your Small Talk Quiz</button>' +
          '</div>' +
        '</div></div>';
  }

  function drillCardHtml(d) {    const kind = d.kind === 'small_talk' ? 'Small talk' : d.kind === 'interview' ? 'Interview' : d.kind === 'accent' ? 'Accent clarity' : 'Articulation';
    return '<div class="ac-room" style="background:linear-gradient(135deg,#6C5CE7,#0A50B4);min-height:124px" onclick="ONE_ACADEMY.openDrill(' + Q(d.slug) + ')">' +
      '<span class="ac-livepill">🎙 ' + E(kind.toUpperCase()) + '</span>' +
      '<span class="ac-em">' + (d.kind === 'small_talk' ? '💬' : d.kind === 'interview' ? '🎯' : '🗣') + '</span>' +
      '<b>' + E(d.title) + '</b>' +
      '<small>' + d.seconds + 's · ' + E(d.level) + (d.best ? ' · best ' + d.best : '') + '</small>' +
      '<div style="margin-top:8px;font-size:10px;font-weight:800;opacity:.92;position:relative;z-index:1">Score instantly with ONE AI →</div>' +
    '</div>';
  }

  AC.rHome = rHome;
  AC.articleHtml = articleHtml;
  AC.ring = ring;
  AC.card = card;
  AC.liveCardHtml = liveCardHtml;
  AC.drillCardHtml = drillCardHtml;
  AC.courseCardHtml = courseCardHtml;
  AC.relTime = relTime;
  AC.mmss = mmss;
  AC.ensureStyles = ensureStyles;

  /* ============================== COURSE ================================ */
  async function rCourse(el) {
    ensureStyles();
    const slug = AC.slug;
    if (!slug) { AC.go('home'); return; }
    paint(el, '<div class="ac-wrap"><div class="ac-empty">Loading course…</div></div>');
    let data = null;
    try { data = await API('/course/' + encodeURIComponent(slug)); } catch (e) { data = null; }
    // Fall back to the shipped library before ever showing an error: a course
    // that exists in the product must always open.
    if (!data || !data.course) data = localCourseData(slug);
    if (!data || !data.course) {
      paint(el, '<div class="ac-wrap">' + card('<div class="ac-empty">⚠️ This course could not be opened right now.<br><button class="btn btn-sm" style="margin-top:12px" onclick="ONE_ACADEMY.go(\'home\')">← Academy home</button></div>') + '</div>');
      return;
    }
    AC.course = data;
    AC.openModules = AC.openModules || {};
    data.modules = normalizeModules(data.modules);
    const c = data.course;
    const modules = data.modules;
    const totalL = modules.reduce(function (n, m) { return n + m.lessons.length; }, 0);
    const doneL = modules.reduce(function (n, m) { return n + m.lessons.filter(function (l) { return l.state === 'done'; }).length; }, 0);
    const pct = totalL ? Math.round(doneL * 100 / totalL) : 0;

    paint(el, '<div class="ac-wrap">' +
      (function () {
        const accP = AC.access || {};
        const freeP = !!accP.free;
        const priceP = Number(c.price != null ? c.price : (AC_LOCAL_PRICES[c.slug] != null ? AC_LOCAL_PRICES[c.slug] : 4.99));
        AC.__enrolPrice = priceP; AC.__enrolFree = freeP;
        const badgeP = c.enrolled ? '<span class="ac-free">ENROLLED ✓</span>' : (freeP ? '<span class="ac-free">FREE ✓</span>' : '<span class="ac-price">$' + priceP.toFixed(2) + '</span>');
        return '<div class="ac-cover" style="background:' + c.accent + ';border-radius:22px;padding:20px;min-height:150px;margin-bottom:14px">' +
          badgeP + '<span class="ac-emoji" style="font-size:48px">' + E(c.icon || '🎓') + '</span>' +
          '<b style="font-size:clamp(19px,3.6vw,27px)">' + E(c.title) + '</b>' +
          '<small style="font-size:12px;margin-top:4px">' + E(c.subtitle || '') + '</small>' +
        '</div>';
      })() +
      card('<div class="ac-score">' + ring(pct, 'complete', '#16C79A') +
        '<div style="flex:1;min-width:200px">' +
          '<div style="font-size:13px;line-height:1.65;color:var(--text2)">' + E(c.summary || '') + '</div>' +
          '<div class="ac-meta" style="margin-top:10px"><span class="ac-pill">' + E(c.category) + '</span><span class="ac-pill">' + E(c.level) + '</span><span class="ac-pill">⏱ ' + c.hours + 'h</span><span class="ac-pill">' + doneL + '/' + totalL + ' lessons</span></div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;min-width:150px">' +
          (!c.enrolled ? '<button class="btn" style="border-radius:100px;font-weight:900" onclick="ONE_ACADEMY.enroll()">' + (AC.__enrolFree ? 'Enrol free — start now' : 'Enrol — $' + Number(AC.__enrolPrice || 0).toFixed(2) + ' · ONE Wallet') + '</button>' : '<button class="btn" style="border-radius:100px;font-weight:900" onclick="ONE_ACADEMY.nextLesson()">▶ ' + (pct >= 100 ? 'Review' : 'Continue') + '</button>') +
          (quizKeyFor(c.slug) ? '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.openQuiz(' + Q(quizKeyFor(c.slug)) + ')">🏁 Course quiz' + (quizBest(quizKeyFor(c.slug)) ? ' · ' + quizBest(quizKeyFor(c.slug)) + '%' : '') + '</button>' : '') +
          (pct >= 100 ? '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.certificate()">🏅 Get certificate</button>' : '') +
        '</div>' +
      '</div>') +
      ((c.skills || []).length ? card('<div style="font-size:10px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;color:var(--text3);margin-bottom:8px">Skills you walk away with</div><div class="ac-meta">' + c.skills.map(function (s) { return '<span class="ac-pill">' + E(s) + '</span>'; }).join('') + '</div>') : '') +
      ((c.outcomes || []).length ? card('<div style="font-size:10px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;color:var(--text3);margin-bottom:9px">By the end you can</div>' + c.outcomes.map(function (o) { return '<div style="display:flex;gap:9px;align-items:flex-start;font-size:13px;line-height:1.6;margin-bottom:7px"><span style="color:#16C79A;font-weight:900">✓</span><span>' + E(o) + '</span></div>'; }).join('')) : '') +
      (c.salary ? card('<div style="display:flex;gap:11px;align-items:flex-start;font-size:12.5px;line-height:1.6"><span style="font-size:19px">💼</span><span>' + E(c.salary) + '</span></div>', 'background:linear-gradient(135deg,rgba(22,199,154,.10),rgba(10,80,180,.05));border-color:rgba(22,199,154,.32)') : '') +
      /* Every course is delivered as an advanced class: a level ladder, a
         scored quiz, a drill bench, a live room and a certificate. Same tools
         for the whole catalogue — that is the promise of the Academy. */
      classToolsHtml(c) +
      '<div class="ac-sec"><h3>Course content</h3><span style="margin-left:auto;font-size:11px;color:var(--text3)">' + modules.length + ' modules</span></div>' +
      modules.map(function (m, mi) { return moduleHtml(m, mi); }).join('') +
      card('<div style="font-size:11px;line-height:1.7;color:var(--text3)">🎓 This course is delivered entirely inside ONE. Every lesson, lab and drill is scored and stored against your account — no external site opens, ever.</div>', 'margin-top:16px') +
    '</div>');
  }

  /* Every renderer below reads m.lessons.length, and a server payload that
     omits a field must never take the page down with it — the Academy answers
     a missing module with an empty one instead of an error card. Normalised
     once, at the door, so no call site has to trust the wire. */
  function normalizeModules(mods) {
    return (Array.isArray(mods) ? mods : []).map(function (m, i) {
      const x = m || {};
      return {
        no: x.no || (i + 1),
        title: x.title || ('Module ' + (i + 1)),
        lessons: Array.isArray(x.lessons) ? x.lessons : []
      };
    });
  }

  function moduleHtml(m, mi) {
    /* Self-sufficient on purpose. The Small Talk programme is reached two ways:
       through openSmallTalk(), which initialises the open/closed map, and
       directly as the 'one-academy-smalltalk' route — which is how the merged
       ONE Learn page opens it. That second path left AC.openModules undefined,
       so `AC.openModules[1]` threw "Cannot read properties of undefined
       (reading '1')" and the whole programme page rendered as an error card.
       A renderer must never depend on which door the visitor came through. */
    AC.openModules = AC.openModules || {};
    const open = AC.openModules[m.no] !== false;
    const done = m.lessons.filter(function (l) { return l.state === 'done'; }).length;
    return '<div class="ac-mod">' +
      '<div class="ac-modh" onclick="ONE_ACADEMY.toggleModule(' + m.no + ')">' +
        '<div class="ac-n">' + m.no + '</div>' +
        '<div style="flex:1;min-width:0"><b>' + E(m.title) + '</b><div style="font-size:10.5px;color:var(--text3);margin-top:2px">' + done + '/' + m.lessons.length + ' done · ' + m.lessons.reduce(function (n, l) { return n + l.minutes; }, 0) + ' min</div></div>' +
        '<span style="font-size:11px;color:var(--text3);transform:rotate(' + (open ? '180' : '0') + 'deg);transition:transform .2s">▾</span>' +
      '</div>' +
      (open ? m.lessons.map(function (l) { return lessonRowHtml(l); }).join('') : '') +
    '</div>';
  }

  function lessonRowHtml(l) {
    const kind = l.kind === 'lab' ? 'lab' : l.kind === 'drill' ? 'drill' : 'read';
    const kindLabel = kind === 'lab' ? 'Lab' : kind === 'drill' ? 'AI drill' : 'Lesson';
    const active = AC.lesson && AC.lesson.id === l.id;
    return '<div class="ac-less ' + (l.state === 'done' ? 'done ' : '') + (active ? 'play' : '') + '" onclick="ONE_ACADEMY.openLesson(' + Q(AC.slug) + ',' + Number(l.id) + ')">' +
      '<div class="ac-tick">✓</div>' +
      '<div class="ac-lt"><b>' + E(l.title) + '</b><span>' + l.minutes + ' min' + (l.drill ? ' · scored drill attached' : '') + '</span></div>' +
      '<span class="ac-kind ac-k-' + kind + '">' + kindLabel + '</span>' +
    '</div>';
  }

  /* ========================= LESSON PLAYER ============================== */
  function findLesson(id) {
    const mods = (AC.course && AC.course.modules) || [];
    for (let i = 0; i < mods.length; i++) {
      for (let j = 0; j < mods[i].lessons.length; j++) if (mods[i].lessons[j].id === id) return mods[i].lessons[j];
    }
    return null;
  }

  async function openLesson(slug, id) {
    ensureStyles();
    try {
      if (!AC.course || AC.course.course.slug !== slug) {
        try { AC.course = await API('/course/' + encodeURIComponent(slug)); } catch (e2) { AC.course = null; }
        if (!AC.course || !AC.course.course) AC.course = localCourseData(slug);
      }
      if (!AC.course || !AC.course.course) throw new Error('Lesson unavailable');
      AC.slug = slug;
    } catch (e) { if (window.toast) toast('Could not open the lesson', 'err'); return; }
    const l = findLesson(id);
    if (!l) return;
    AC.lesson = l;
    AC.lessonStart = Date.now();
    paintLesson();
    try { if (AC.view === 'course' || AC.view === 'home') AC.go(AC.view, true); } catch (e) {}
  }

  function paintLesson() {
    const l = AC.lesson;
    if (!l) return;
    let host = $('acLessonPage');
    if (!host) {
      host = document.createElement('div');
      host.id = 'acLessonPage';
      host.className = 'ac-roomStage';
      document.body.appendChild(host);
      try { document.body.classList.add('chat-open'); } catch (e) {}
    }
    const c = (AC.course && AC.course.course) || {};
    const totalL = ((AC.course && AC.course.modules) || []).reduce(function (n, m) { return n + m.lessons.length; }, 0);
    const doneL = ((AC.course && AC.course.modules) || []).reduce(function (n, m) { return n + m.lessons.filter(function (x) { return x.state === 'done'; }).length; }, 0);
    const pct = totalL ? Math.round(doneL * 100 / totalL) : 0;
    host.innerHTML =
      '<div class="ac-roomBar">' +
        '<button onclick="ONE_ACADEMY.closeLesson()" title="Back" style="width:38px;height:38px;border-radius:50%;border:none;background:var(--bg3);color:var(--text);cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0">' + ic('back', 20, 'currentColor', 2.4) + '</button>' +
        '<div style="flex:1;min-width:0"><div style="font-size:14.5px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + E(l.title) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + E(c.title || '') + ' · ' + E(l.module) + ' · ' + l.minutes + ' min</div></div>' +
        '<button onclick="ONE_ACADEMY.completeLesson()" style="border-radius:100px;border:none;padding:9px 16px;font-weight:900;font-size:11.5px;cursor:pointer;background:' + (l.state === 'done' ? 'rgba(22,199,154,.16);color:#16C79A' : 'linear-gradient(135deg,#16C79A,#0A50B4);color:#fff') + '">' + (l.state === 'done' ? '✓ Done' : 'Mark complete') + '</button>' +
      '</div>' +
      '<div style="height:3px;background:var(--bg3);flex-shrink:0"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#16C79A,#22D3EE);transition:width .3s"></div></div>' +
      '<div class="ac-roomBody" style="max-width:760px;margin:0 auto;width:100%">' +
        articleHtml(l.body) +
        (l.drill ? '<div id="acDrillHost"></div>' : '') +
        '<div style="display:flex;gap:9px;flex-wrap:wrap;margin:20px 0 30px">' +
          '<button class="btn" style="border-radius:100px;font-weight:900" onclick="ONE_ACADEMY.completeLesson()">' + (l.state === 'done' ? '✓ Completed — next lesson' : 'Mark complete & next') + '</button>' +
          '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.openCourse(AC.slug)">Course outline</button>' +
        '</div>' +
      '</div>';
    if (l.drill) mountDrill(l.drill, 'acDrillHost');
  }

  function closeLesson() {
    const host = $('acLessonPage');
    if (host) host.remove();
    AC.lessonStart = null;
    try { document.body.classList.remove('chat-open'); } catch (e) {}
    if (AC.view === 'course') AC.go('course'); else if (AC.view === 'home') AC.go('home');
  }

  /** Shared completion path: tick the lesson, open the next one, or repaint. */
  function markDoneLocally(l) {
    const mods = (AC.course && AC.course.modules) || [];
    let next = null, seen = false;
    mods.forEach(function (m) { m.lessons.forEach(function (x) { if (x.id === l.id) { x.state = 'done'; seen = true; } else if (seen && !next) next = x; }); });
    l.state = 'done';
    return next;
  }

  async function completeLesson() {
    const l = AC.lesson;
    if (!l || !AC.course) return;
    const secs = AC.lessonStart ? Math.round((Date.now() - AC.lessonStart) / 1000) : 0;
    // A lesson from the shipped library has no server row, so it completes
    // locally — and still earns XP, because the dashboard must not lie about
    // work the learner actually did.
    if (l.local) {
      const wasDone = l.state === 'done';
      markLocalDone(AC.slug, l.id);
      const next2 = markDoneLocally(l);
      if (!wasDone) { stampToday('lessonsToday'); addXp(10, 'lesson complete'); }
      else if (window.toast) toast('✓ Already completed', 'ok');
      if (next2) { openLesson(AC.slug, next2.id); return; }
      paintLesson();
      return;
    }
    try {
      const r = await API('/progress', { method: 'POST', body: JSON.stringify({ lessonId: l.id, state: 'done', seconds: secs }) });
      // local state, so the UI updates instantly
      const mods = AC.course.modules || [];
      let next = null, seen = false;
      mods.forEach(function (m) { m.lessons.forEach(function (x) { if (x.id === l.id) { x.state = 'done'; seen = true; } else if (seen && !next) next = x; }); });
      l.state = 'done';
      if (l.state !== 'done') { stampToday('lessonsToday'); addXp(12, 'lesson complete'); }
      if (window.toast) toast(r && r.certificate ? '🎓 Course complete — certificate issued!' : '✓ Lesson complete', 'ok');
      if (next) { openLesson(AC.slug, next.id); return; }
      paintLesson();
      loadMe();
    } catch (e) { if (window.toast) toast(e.message || 'Could not save progress', 'err'); }
  }

  /* ============================ DRILL ENGINE ============================ */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, recState = { on: false, started: 0, text: '', timer: null, drill: null };

  function mountDrill(d, hostId) {
    const host = $(hostId);
    if (!host) return;
    const kind = d.kind === 'small_talk' ? 'Small talk' : d.kind === 'interview' ? 'Interview' : d.kind === 'accent' ? 'Accent clarity' : 'Articulation';
    host.innerHTML = card(
      '<div style="display:flex;align-items:center;gap:9px;margin-bottom:8px">' +
        '<span style="font-size:20px">🎙</span>' +
        '<div style="flex:1"><div style="font-size:14px;font-weight:900">' + E(d.title) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + E(kind) + ' · ' + d.seconds + 's · scored by ONE AI' + (d.best ? ' · your best ' + d.best : '') + '</div></div>' +
        '<span class="ac-pill">' + E(d.level) + '</span>' +
      '</div>' +
      '<div style="font-size:13px;line-height:1.65;color:var(--text2);margin-bottom:10px">' + E(d.prompt || '') + '</div>' +
      (d.script ? '<div class="ac-quote">' + E(d.script) + '</div>' : '') +
      ((d.rubric || []).length ? '<div class="ac-meta" style="margin-bottom:12px">' + d.rubric.map(function (r2) { return '<span class="ac-pill">' + E(r2[0]) + '</span>'; }).join('') + '</div>' : '') +
      '<div id="acDrillLive" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">' +
        '<button id="acMicBtn" class="ac-mic" onclick="ONE_ACADEMY.drillToggle()" title="Start speaking">🎙</button>' +
        '<div style="flex:1;min-width:180px">' +
          '<div id="acDrillTimer" style="font-size:26px;font-weight:900;letter-spacing:-1px;font-family:\'JetBrains Mono\',monospace">' + mmss(d.seconds) + '</div>' +
          '<div id="acDrillHint" style="font-size:11.5px;color:var(--text3);line-height:1.5;margin-top:3px">' + (SR ? 'Tap the mic and speak. ONE transcribes and scores you live.' : 'Your browser cannot listen — read the prompt aloud, then type or paste what you said below.') + '</div>' +
          '<div id="acDrillPreview" style="font-size:12px;color:var(--text2);line-height:1.6;margin-top:8px;max-height:120px;overflow-y:auto"></div>' +
        '</div>' +
      '</div>' +
      '<div style="margin-top:12px">' +
        '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:6px">Your transcript</div>' +
        '<textarea id="acDrillText" class="fi" rows="4" placeholder="Speak above, or type exactly what you said…" style="width:100%;border-radius:14px;padding:12px;font-size:13px;line-height:1.6;resize:vertical"></textarea>' +
        '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">' +
          '<button class="btn" style="border-radius:100px;font-weight:900" onclick="ONE_ACADEMY.drillScore()">Score me</button>' +
          '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.drillReset()">Reset</button>' +
        '</div>' +
      '</div>' +
      '<div id="acDrillReport" style="margin-top:16px"></div>'
    );
    recState.drill = d;
    AC.currentDrill = d;
  }

  function drillToggle() {
    const btn = $('acMicBtn');
    if (recState.on) { stopRec(); return; }
    const d = AC.currentDrill;
    if (!SR) {
      if (window.toast) toast('This browser cannot listen — type what you said instead', 'ok');
      const t = $('acDrillText'); if (t) t.focus();
      return;
    }
    try {
      rec = new SR();
      rec.lang = 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = function (ev) {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const r = ev.results[i];
          if (r.isFinal) recState.text += r[0].transcript + ' ';
          else interim += r[0].transcript;
        }
        const prev = $('acDrillPreview');
        if (prev) prev.textContent = (recState.text + interim).trim();
        const box = $('acDrillText');
        if (box && !box.dataset.touched) box.value = recState.text.trim();
      };
      rec.onerror = function () { stopRec(); };
      rec.onend = function () { if (recState.on) stopRec(); };
      rec.start();
      recState.on = true;
      recState.started = Date.now();
      recState.text = '';
      const box = $('acDrillText'); if (box) { box.value = ''; delete box.dataset.touched; }
      if (btn) { btn.classList.add('rec'); btn.textContent = '⏹'; }
      const hint = $('acDrillHint'); if (hint) hint.textContent = 'Listening… speak naturally and finish your sentences.';
      const total = (d && d.seconds) || 60;
      clearInterval(recState.timer);
      recState.timer = setInterval(function () {
        const left = total - Math.round((Date.now() - recState.started) / 1000);
        const t = $('acDrillTimer'); if (t) t.textContent = mmss(Math.max(0, left));
        if (left <= 0) { stopRec(); drillScore(); }
      }, 250);
    } catch (e) { if (window.toast) toast('Microphone unavailable', 'err'); }
  }

  function stopRec() {
    recState.on = false;
    clearInterval(recState.timer);
    try { if (rec && rec.stop) rec.stop(); } catch (e) {}
    const btn = $('acMicBtn');
    if (btn) { btn.classList.remove('rec'); btn.textContent = '🎙'; }
    const hint = $('acDrillHint'); if (hint) hint.textContent = 'Stopped. Check the transcript, then tap Score me.';
  }

  function drillReset() {
    stopRec();
    const d = AC.currentDrill || {};
    recState.text = '';
    const t = $('acDrillTimer'); if (t) t.textContent = mmss(d.seconds || 60);
    const p = $('acDrillPreview'); if (p) p.textContent = '';
    const box = $('acDrillText'); if (box) { box.value = ''; delete box.dataset.touched; }
    const rep = $('acDrillReport'); if (rep) rep.innerHTML = '';
  }

  async function drillScore() {
    const d = AC.currentDrill;
    if (!d) return;
    const box = $('acDrillText');
    const text = ((box && box.value) || recState.text || '').trim();
    if (text.split(/\s+/).filter(Boolean).length < 8) { if (window.toast) toast('Speak or type at least a sentence before scoring', 'ok'); return; }
    stopRec();
    let seconds = Math.round((Date.now() - (recState.started || Date.now())) / 1000);
    if (!seconds || seconds < 5) seconds = d.seconds;
    seconds = Math.max(5, Math.min(600, seconds));
    const rep = $('acDrillReport');
    if (rep) rep.innerHTML = '<div class="ac-empty"><div class="spin" style="margin:0 auto 10px"></div>ONE AI is scoring your delivery…</div>';
    try {
      const r = await API('/drills/attempt', { method: 'POST', body: JSON.stringify({ slug: d.slug, transcript: text, seconds: seconds }) });
      AC.lastReport = r;
      if (rep) rep.innerHTML = reportHtml(r);
      loadDrills(true);
      // Scored practice is the most valuable minute in the Academy, so it pays
      // the most XP: a quarter of the score, floored so a bad attempt still
      // moves the streak forward (effort counts, mastery pays).
      stampToday('drillsToday');
      addXp(Math.max(6, Math.round((r.score || 0) / 4)), 'drill scored ' + r.score + '/100');
    } catch (e) {
      if (rep) rep.innerHTML = '<div class="ac-empty">⚠️ ' + E(e.message || 'Scoring failed — try again') + '</div>';
    }
  }

  function reportHtml(r) {
    const color = r.score >= 85 ? '#16C79A' : r.score >= 70 ? '#22D3EE' : r.score >= 55 ? '#FFB300' : '#E21836';
    const metric = function (label, val) {
      return '<div class="ac-metric"><div class="ac-mrow"><span>' + label + '</span><span>' + val + '</span></div><div class="ac-bar"><i style="width:' + Math.max(0, Math.min(100, val)) + '%"></i></div></div>';
    };
    return card(
      '<div class="ac-score">' + ring(r.score, 'score', color) +
        '<div style="flex:1;min-width:190px">' +
          '<div style="font-size:16px;font-weight:900;letter-spacing:-.3px">' + E(String(r.band || '').toUpperCase()) + '</div>' +
          '<div style="font-size:12px;color:var(--text2);line-height:1.6;margin-top:3px">' + r.words + ' words in ' + r.seconds + 's · ' + r.wpm + ' wpm · ' + r.fillers + ' fillers · avg sentence ' + r.avgSentence + ' words' + (r.best ? ' · best ' + r.best : '') + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-top:14px">' +
        metric('Pace', r.pace) + metric('Fluency', r.fluency) + metric('Clarity', r.clarity) + metric('Engagement', r.engagement) +
      '</div>' +
      '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin:14px 0 8px">Coach feedback</div>' +
      (r.feedback || []).map(function (f) {
        return '<div class="ac-fb ' + E(f[0]) + '"><span>' + (f[0] === 'good' ? '✓' : f[0] === 'warn' ? '!' : '✕') + '</span><span>' + E(f[1]) + '</span></div>';
      }).join('') +
      ((r.articulation || []).filter(function (a) { return !a.ok; }).length ?
        '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin:14px 0 8px">Sentences that ran long — cut these next time</div>' +
        r.articulation.filter(function (a) { return !a.ok; }).slice(0, 3).map(function (a) {
          return '<div class="ac-fb warn"><span>✂</span><span>' + E(a.text) + ' <b>(' + a.words + ' words)</b></span></div>';
        }).join('') : '') +
      '<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">' +
        '<button class="btn" style="border-radius:100px;font-weight:900" onclick="ONE_ACADEMY.drillReset();ONE_ACADEMY.drillToggle()">↻ Try again</button>' +
        '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.go(\'home\')">Academy home</button>' +
      '</div>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:10px;line-height:1.6">Scored on ONE\'s own speech engine (' + E(r.engine || 'one-academy-speech-v1') + ') — pace, filler density, hedge load, sentence length and call-and-response were all measured on the server. Nothing was sent to a third party.</div>'
    );
  }

  /* ============================ DRILLS PAGE ============================= */
  async function rDrills(el) {
    ensureStyles();
    paint(el, '<div class="ac-wrap"><div class="ac-empty">Loading drills…</div></div>');
    const drills = await loadDrills(true);
    const me = await loadMe();
    const kinds = [['articulation', '🗣 Articulation'], ['small_talk', '💬 Small talk'], ['interview', '🎯 Interview'], ['accent', '🎧 Accent clarity']];
    const attempts = (me && me.attempts) || [];
    paint(el, '<div class="ac-wrap">' +
      '<div class="ac-hero" style="background:linear-gradient(135deg,#16C79A,#0A50B4)">' +
        '<div class="ac-kicker">🎙 ONE AI speech coach</div>' +
        '<div class="ac-h1">Articulation &amp; small talk — <em>scored in seconds</em></div>' +
        '<div class="ac-lede">Read or improvise, and ONE measures your pace, filler words, hedge phrases, sentence length and how often you hand the conversation back. Every attempt is stored against your account so you can watch the score climb.</div>' +
        (me ? '<div class="ac-stats"><div class="ac-stat"><b>' + (me.streakDays || 0) + '</b><span>Day streak</span></div><div class="ac-stat"><b>' + attempts.length + '</b><span>Recent attempts</span></div><div class="ac-stat"><b>' + (attempts[0] ? attempts[0].score : '—') + '</b><span>Last score</span></div></div>' : '') +
      '</div>' +
      /* The drill bench is one-shot practice; the room is live practice. Both
         belong here, in this order: score a take, then be coached through a
         whole conversation without stopping. */
      novaLiveHtml() +
      (attempts.length ? '<div class="ac-sec"><h3>🗒 Your last attempts</h3></div>' + card(attempts.slice(0, 5).map(function (a) {
        return '<div style="display:flex;align-items:center;gap:11px;padding:9px 0;border-bottom:1px solid var(--bg4)"><span style="font-size:19px">' + (a.score >= 85 ? '🏆' : a.score >= 70 ? '👍' : '📈') + '</span><div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:800">' + a.score + ' / 100</div><div style="font-size:10.5px;color:var(--text3)">' + a.wpm + ' wpm · ' + a.fillers + ' fillers · ' + a.seconds + 's</div></div><span style="font-size:10px;color:var(--text3)">' + E(String(a.created_at || '').slice(0, 16)) + '</span></div>';
      }).join('')) : '') +
      kinds.map(function (k) {
        const list = drills.filter(function (d) { return d.kind === k[0]; });
        if (!list.length) return '';
        return '<div class="ac-sec"><h3>' + k[1] + '</h3><span style="margin-left:auto;font-size:11px;color:var(--text3)">' + list.length + ' exercises</span></div>' +
          '<div class="ac-live">' + list.map(drillCardHtml).join('') + '</div>';
      }).join('') +
      card('<div style="font-size:11px;line-height:1.7;color:var(--text3)">🎙 Speech is transcribed on your device using the browser\'s own recogniser and scored on ONE\'s server. If your device cannot listen, type or paste the transcript — the scoring is identical.</div>', 'margin-top:16px') +
    '</div>');
  }

  /* ============================= LIVE LIST ============================== */
  async function rLive(el) {
    ensureStyles();
    paint(el, '<div class="ac-wrap"><div class="ac-empty">Loading live classrooms…</div></div>');
    /* Keep the cached schedule when the endpoint answers with nothing — an empty
       response must not blank a rail the learner was already reading. */
    try { await API('/live').then(function (r) { if (r && r.sessions && r.sessions.length) AC.live = r.sessions; }); } catch (e) {}
    const liveNow = AC.live.filter(function (s) { return s.isLive; });
    const soon = AC.live.filter(function (s) { return !s.isLive; });
    paint(el, '<div class="ac-wrap">' +
      '<div class="ac-hero" style="background:linear-gradient(135deg,#E21836,#7C6CF6)">' +
        '<div class="ac-kicker"><span class="ac-dot"></span> Live classrooms · powered by ONE AI</div>' +
        '<div class="ac-h1">Learn in a <em>live room</em> — without leaving ONE</div>' +
        '<div class="ac-lede">Every classroom is hosted by a ONE AI instructor, runs on a schedule, and is gated by a short-lived room key issued to your account. There is no external stream, no redirect and no account to create anywhere else — the whole session happens right here.</div>' +
        '<div class="ac-stats"><div class="ac-stat"><b>' + liveNow.length + '</b><span>On air</span></div><div class="ac-stat"><b>' + AC.live.length + '</b><span>Weekly rooms</span></div><div class="ac-stat"><b>10</b><span>Coaches</span></div><div class="ac-stat"><b>FREE</b><span>Always</span></div></div>' +
      '</div>' +
      (liveNow.length ? '<div class="ac-sec"><h3>🔴 On air right now</h3></div><div class="ac-live">' + liveNow.map(liveCardHtml).join('') + '</div>' : '') +
      '<div class="ac-sec"><h3>📅 This week\'s schedule</h3><span style="margin-left:auto;font-size:11px;color:var(--text3)">' + soon.length + ' rooms</span></div>' +
      '<div class="ac-live">' + (soon.map(liveCardHtml).join('') || '<div class="ac-empty">No sessions scheduled.</div>') + '</div>' +
      card('<div style="font-size:11px;line-height:1.7;color:var(--text3)">🔐 Room admission is a signed JWT scoped to one room and one account, valid for 90 minutes. Attendance, time in room and engagement are stored on your learner record — that is what the weekly leaderboard and your certificate progress read from.</div>', 'margin-top:16px') +
    '</div>');
  }

  /* ============================= LIVE ROOM ============================== */
  async function openLive(slug) {
    ensureStyles();
    let r;
    try { r = await API('/live/join', { method: 'POST', body: JSON.stringify({ slug: slug }) }); }
    catch (e) {
      const s = AC.live.filter(function (x) { return x.slug === slug; })[0];
      openM('<div class="modal-h"><h3>⏳ Doors not open yet</h3><button class="modal-x" onclick="closeM()">✕</button></div>' +
        '<div style="font-size:13px;line-height:1.7;color:var(--text2)">' + E((s && s.title) || 'This classroom') + ' opens 15 minutes before it starts. ' +
        (s ? 'It runs ' + E(relTime(s.startsInSec)) + '.' : '') + '</div>' +
        '<div class="factions" style="margin-top:14px"><button class="btn" onclick="closeM()">OK</button></div>');
      return;
    }
    if (!r || !r.room || !r.auth || !r.auth.token) {
      if (window.toast) toast('That room is not accepting admission right now', 'err');
      return;
    }
    AC.room = r;
    AC.roomJoinedAt = Date.now();
    AC.chat = [];
    paintRoom();
    startHeartbeat();
  }

  function paintRoom() {
    if (!AC.room) return;
    const room = AC.room.room;
    const auth = AC.room.auth;
    let host = $('acRoomPage');
    if (!host) {
      host = document.createElement('div');
      host.id = 'acRoomPage';
      host.className = 'ac-roomStage';
      document.body.appendChild(host);
    }
    const elapsed = Math.max(0, Math.round((Date.now() / 1000 - room.startedAt)));
    const left = Math.max(0, Math.round((room.endsAt - Date.now() / 1000)));
    const seg = currentSegment(room, elapsed);
    host.innerHTML =
      '<div class="ac-roomBar">' +
        '<button onclick="ONE_ACADEMY.leaveLive()" title="Leave" style="width:38px;height:38px;border-radius:50%;border:none;background:var(--bg3);color:var(--text);cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0">' + ic('back', 20, 'currentColor', 2.4) + '</button>' +
        '<div style="flex:1;min-width:0">' +
          '<div style="font-size:14.5px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + E(room.title) + '</div>' +
          '<div style="font-size:10.5px;color:var(--text3);display:flex;align-items:center;gap:6px;flex-wrap:wrap">' +
            '<span class="ac-livepill" style="position:static;background:' + (room.isLive ? 'rgba(226,24,54,.16);border-color:rgba(226,24,54,.4);color:#FF6B6B' : 'var(--bg3);border-color:var(--bg4);color:var(--text3)') + '"><span class="ac-dot' + (room.isLive ? '' : ' off') + '"></span>' + (room.isLive ? 'LIVE' : 'STARTING') + '</span>' +
            '<span>' + E(room.host) + '</span><span>·</span><span>' + room.seats + ' in the room</span>' +
            '<span>·</span><span id="acRoomClock">' + (room.isLive ? mmss(left) + ' left' : 'starts in ' + mmss(room.startsInSec)) + '</span>' +
          '</div>' +
        '</div>' +
        '<button onclick="ONE_ACADEMY.handRaise()" title="Raise hand" style="width:40px;height:40px;border-radius:50%;border:1px solid var(--bg4);background:var(--card);font-size:17px;cursor:pointer;flex-shrink:0">✋</button>' +
      '</div>' +
      '<div class="ac-roomBody" style="max-width:900px;margin:0 auto;width:100%">' +
        '<div class="ac-cover" style="background:' + (room.cover || 'linear-gradient(135deg,#0A50B4,#6C5CE7)') + ';border-radius:20px;padding:18px;min-height:120px;margin-bottom:14px">' +
          '<span class="ac-free">' + E(room.level) + '</span><span class="ac-emoji" style="font-size:44px">' + (room.isLive ? '🔴' : '📡') + '</span>' +
          '<b style="font-size:19px">' + E(room.topic || room.title) + '</b>' +
          '<small>Coach ' + E(room.aiCoach) + ' · ' + room.durationMin + ' min · your admission key expires in ' + Math.round((auth.expiresAt * 1000 - Date.now()) / 60000) + ' min</small>' +
        '</div>' +
        '<div class="ac-sec" style="margin-top:6px"><h3>Session timeline</h3><span style="margin-left:auto;font-size:11px;color:var(--text3)">' + (seg ? 'on: ' + E(seg.title) : 'waiting to start') + '</span></div>' +
        card((room.outline || []).map(function (s2) {
          const state = elapsed >= s2.at * 60 ? 'past' : 'next';
          const isOn = seg && seg.at === s2.at;
          return '<div class="ac-seg ' + state + (isOn ? ' on' : '') + '">' +
            '<span class="ac-segdot"></span>' +
            '<div style="flex:1"><b style="font-size:13px">' + E(s2.title) + '</b>' +
            '<div style="font-size:11.5px;color:var(--text2);line-height:1.55;margin-top:2px">' + E(s2.note) + '</div></div>' +
            '<span style="font-size:10px;color:var(--text3);flex-shrink:0">+' + s2.at + 'm</span></div>';
        }).join('') || '<div class="ac-empty">Timeline loads when the room opens.</div>') +
        '<div class="ac-sec"><h3>Ask the AI instructor</h3><span style="margin-left:auto;font-size:11px;color:var(--text3)">coach ' + E(room.aiCoach) + '</span></div>' +
        card('<div id="acChatLog" style="max-height:340px;overflow-y:auto;margin-bottom:10px"></div>' +
          '<div class="ac-quick">' + ['How do I answer "tell me about yourself"?', 'What should my CV bullets look like?', 'How do I handle the salary question?', 'How do I start small talk?', 'My accent — how do I sound clearer?', 'What is today\'s agenda?'].map(function (q2) {
            return '<button onclick="ONE_ACADEMY.ask(' + Q(q2) + ')">' + E(q2) + '</button>';
          }).join('') + '</div>' +
          '<div style="display:flex;gap:8px;margin-top:10px">' +
            '<input id="acChatIn" class="fi" placeholder="Ask the classroom anything…" style="flex:1;border-radius:100px;padding:12px 16px" onkeydown="if(event.key===\'Enter\')ONE_ACADEMY.ask()">' +
            '<button class="btn" style="border-radius:100px;font-weight:900;padding:12px 20px" onclick="ONE_ACADEMY.ask()">Ask</button>' +
          '</div>') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 30px">' +
          '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.react(\'👏\')">👏 Applaud</button>' +
          '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.react(\'🙋\')">🙋 Volunteer</button>' +
          '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.leaveLive()">Leave classroom</button>' +
        '</div>' +
      '</div>';
    AC.chat.forEach(function (c) { paintBubble(c); });
    if (AC.chat.length === 0) {
      coachSay('Welcome to "' + room.title + '". I am ' + room.aiCoach + ', your instructor for this room. ' +
        (room.isLive ? 'We are live — ask me anything and I will answer on screen.' : 'We start in ' + relTime(room.startsInSec) + '. Ask me anything while we wait.'));
    }
  }

  function currentSegment(room, elapsed) {
    let seg = null;
    (room.outline || []).forEach(function (s2) { if (elapsed >= s2.at * 60) seg = s2; });
    return seg;
  }

  function paintBubble(c) {
    const log = $('acChatLog');
    if (!log) return;
    const div = document.createElement('div');
    div.className = 'ac-bubble ' + (c.me ? 'me' : 'ai');
    div.innerHTML = '<div class="ac-who">' + E(c.who) + '</div>' + E(c.text) + (c.next ? '<div style="margin-top:8px;font-size:11px;opacity:.85">→ ' + E(c.next) + '</div>' : '');
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }
  function coachSay(text, next) {
    AC.chat.push({ me: false, who: (AC.room && AC.room.room.aiCoach) || 'coach', text: text, next: next });
    paintBubble(AC.chat[AC.chat.length - 1]);
  }

  async function ask(q) {
    if (!AC.room) return;
    const inp = $('acChatIn');
    const text = (q != null ? q : ((inp && inp.value) || '')).trim();
    if (!text) return;
    if (inp) inp.value = '';
    AC.chat.push({ me: true, who: 'You', text: text });
    paintBubble(AC.chat[AC.chat.length - 1]);
    try {
      const room = AC.room.room;
      const elapsed = Math.max(0, Math.round((Date.now() / 1000 - room.startedAt)));
      const seg = currentSegment(room, elapsed);
      const r = await API('/live/ai', { method: 'POST', body: JSON.stringify({ token: AC.room.auth.token, message: text, segment: seg ? seg.at : 0 }) });
      coachSay(r.reply, r.nextStep);
    } catch (e) { coachSay(e.message || 'I could not answer that just now — ask me again.'); }
  }

  function startHeartbeat() {
    stopHeartbeat();
    AC.heart = setInterval(async function () {
      if (!AC.room) return;
      const secs = Math.round((Date.now() - AC.roomJoinedAt) / 1000);
      try {
        const r = await API('/live/heartbeat', { method: 'POST', body: JSON.stringify({ token: AC.room.auth.token, seconds: secs, engagement: Math.min(100, 40 + AC.chat.length * 6) }) });
        if (r && AC.room) AC.room.room.seats = r.seats;
      } catch (e) {}
      const clock = $('acRoomClock');
      if (clock && AC.room) {
        const room = AC.room.room;
        clock.textContent = room.isLive ? mmss(Math.max(0, (room.endsAt - Date.now() / 1000))) + ' left' : 'starts in ' + mmss(Math.max(0, (room.startedAt - Date.now() / 1000)));
      }
    }, 30000);
  }
  function stopHeartbeat() { if (AC.heart) { clearInterval(AC.heart); AC.heart = null; } }

  async function leaveLive() {
    if (AC.room) {
      const secs = Math.round((Date.now() - AC.roomJoinedAt) / 1000);
      try { await API('/live/leave', { method: 'POST', body: JSON.stringify({ token: AC.room.auth.token, seconds: secs }) }); } catch (e) {}
    }
    stopHeartbeat();
    AC.room = null;
    const host = $('acRoomPage'); if (host) host.remove();
    loadMe();
    AC.go('live');
  }

  function handRaise() {
    if (window.toast) toast('✋ Hand raised — the instructor will bring you in', 'ok');
    ask('I have raised my hand. Give me a question to answer out loud in front of the room.');
  }
  function react(e) {
    if (window.toast) toast(e + ' sent to the room', 'ok');
  }

  /* ONE Academy is a PANE of the merged ONE Learn page (see one-polish.js
     rOneLearn, which owns the shell, the tab rail and the single visual
     language). This module deliberately does NOT render a rival top-level
     screen for 'one-courses' / 'one-learn-earn': it exposes the Academy views
     and lets installLearnMerge() place them inside the one page. */

  /* ============================== ROUTING =============================== */
  // The dashboard builds its renderer table inside show(); the Academy pages are
  // registered here so navigation, the browser back stack and the page title
  // all behave exactly like the built-in sections.
  const TITLES = { 'one-academy': 'ONE Academy', 'one-academy-quiz': 'Academy Quiz', 'one-academy-smalltalk': 'Small Talk Course' };
  const RENDERERS = { 'one-academy': rHome, 'one-academy-course': rCourse, 'one-academy-live': rLive, 'one-academy-drills': rDrills,
                      'one-academy-quiz': rQuiz, 'one-academy-smalltalk': rProgram };

  function bookkeeping(s) {
    try { if (window.titles) window.titles[s] = TITLES[s] || window.titles[s]; } catch (e) {}
    try {
      const t = $('topTitle'); if (t) t.textContent = TITLES[s] || 'ONE Academy';
      const bb = $('topBackBtn'); if (bb) bb.style.display = s === 'home' ? 'none' : 'flex';
      document.querySelectorAll('.side-link').forEach(function (l) { l.classList.toggle('on', l.dataset.s === s); });
      const side = $('side'); if (side) side.classList.remove('open');
      const ov = $('sideOv'); if (ov) ov.classList.remove('on');
      const gh = document.querySelector('header.top'); if (gh && gh.dataset.chatHidden) { gh.style.display = ''; delete gh.dataset.chatHidden; }
      const dock = $('mTabbar'); if (dock && dock.dataset.chatHidden) { dock.style.display = 'flex'; delete dock.dataset.chatHidden; }
    } catch (e) {}
  }

  /* Short aliases so internal calls like go('course') / go('live') land on the
     real page instead of silently falling back to the home screen. */
  const ALIAS = { home: 'one-academy', course: 'one-academy-course', live: 'one-academy-live', drills: 'one-academy-drills',
                  quiz: 'one-academy-quiz', smalltalk: 'one-academy-smalltalk', 'small-talk': 'one-academy-smalltalk' };

  /* Where an Academy view paints. ONE Learn's merged page hosts Academy views
     inside its own pane, and the Academy re-renders ITSELF in the background:
     when a catalogue or profile call resolves, its own go() runs again. So the
     destination has to be resolvable at PAINT time, not resolved once per
     navigation — a background repaint that resolved #C late landed in the
     dashboard's own content pane and wiped the page the learner was reading. */
  function paintTarget() {
    try {
      const h = window.oneAcademyHost && window.oneAcademyHost();
      if (h) return h;
    } catch (e) {}
    return $('C');
  }

  function go(s, quiet) {
    s = ALIAS[s] || s;
    const renderer = RENDERERS[s] || rHome;
    AC.view = s === 'one-academy' ? 'home' : s === 'one-academy-course' ? 'course' : s === 'one-academy-live' ? 'live'
      : s === 'one-academy-quiz' ? 'quiz' : s === 'one-academy-smalltalk' ? 'home' : 'drills';
    if (!quiet) {
      try { if (window.cur && window.cur !== s) window.navHistory.push(window.cur); } catch (e) {}
      try { window.cur = s; } catch (e) {}
      bookkeeping(s);
    }
    const C = paintTarget();
    if (!C) return;
    /* Tell whoever is hosting this view what is being painted and where. ONE
       Learn's merged page uses it to keep its own record of the page the learner
       is on (for its Back stack), because the Academy also re-renders itself in
       the background — through this same function — and nothing outside the
       Academy can see those moves otherwise. */
    try { if (window.oneAcademyPainted) window.oneAcademyPainted(s, C); } catch (e) {}
    try {
      const r = renderer(C);
      /* Renderers are async: a rejection after the first paint would otherwise
         leave the page stuck on whatever the first paint showed (usually a
         loading card) with nothing in the console the user could act on. */
      if (r && typeof r.catch === 'function') {
        r.catch(function (e) {
          try {
            C.innerHTML = '<div class="ac-wrap"><div class="ac-card"><div class="ac-empty">⚠️ ' + E((e && e.message) || 'Academy error') +
              '<br><button class="btn btn-sm" style="margin-top:12px" onclick="ONE_ACADEMY.go(\'home\')">Academy home</button></div></div></div>';
          } catch (e2) {}
        });
      }
    } catch (e) { C.innerHTML = '<div class="ac-wrap"><div class="ac-card"><div class="ac-empty">⚠️ ' + E(e.message || 'Academy error') + '</div></div></div>'; }
    try { if (typeof window.paintSideAvatar === 'function') window.paintSideAvatar(); } catch (e) {}
    try { window.__oneRendered = true; } catch (e) {}
  }

  // Route names the dashboard does not know about are intercepted here.
  const _show = window.show;
  if (typeof _show === 'function' && !_show.__oneAcademy) {
    const wrapped = function (s) {
      // When the merged ONE Learn page owns these routes, hand them to the inner
      // wrapper (one-polish installLearnMerge) so 'one-academy' opens the ONE
      // page on the Academy tab instead of a second, standalone Academy screen.
      const merged = (function () { try { return !!(window.ONE_UP && window.ONE_UP.__learnMerged); } catch (e) { return false; } })();
      // When the merged ONE Learn page owns the Academy pane, every Academy view
      // (home, programme, drill bench, live rooms, a course, a quiz) is rendered
      // INSIDE that pane by one-polish — never over the whole page.
      if (merged && (s === 'one-academy' || s === 'one-courses' || s === 'one-learn-earn' ||
                     s === 'one-academy-smalltalk' || s === 'one-academy-quiz' ||
                     s === 'one-academy-drills' || s === 'one-academy-live' || s === 'one-academy-course')) {
        return _show.apply(this, arguments);
      }
      if (RENDERERS[s]) { go(s); return Promise.resolve(); }
      return _show.apply(this, arguments);
    };
    wrapped.__oneAcademy = true;
    window.show = wrapped;
  }

  /* ================== SHIPPED LIBRARY (offline-first courses) =========== */
  /* one-academy-content.js carries the Small Talk program and a quiz for every
     course. The server is still the source of truth for the catalogue, but a
     slug the server does not have (or cannot answer for right now) must still
     open, because a training product that renders an empty page on a weak
     connection is not a training product. */
  function LIB() { return window.ONE_ACADEMY_LIB || null; }

  /* Stable ids for local lessons: high base so they can never collide with the
     server's auto-increment lesson rows. */
  function localLessonId(slug, mi, li) {
    let h = 0; const s = String(slug);
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 900;
    return 900000 + h * 100 + mi * 10 + li;
  }

  /** Build the server-shaped {course, modules} payload from the shipped library. */
  function localCourseData(slug) {
    const lib = LIB(); if (!lib) return null;
    const c = lib.courseFor(slug); if (!c) return null;
    const done = (store().lessons || {})[c.slug] || {};
    const modules = (c.modules || []).map(function (m, mi) {
      return {
        no: m.no || (mi + 1),
        title: m.title,
        lessons: (m.lessons || []).map(function (l, li) {
          const id = localLessonId(c.slug, mi, li);
          return { id: id, title: l.title, kind: l.kind || 'read', minutes: l.minutes || 8,
                   body: l.body || '', drill: l.drill || null, state: done[id] ? 'done' : 'open',
                   module: m.title, local: true };
        }),
      };
    });
    const lessonCount = modules.reduce(function (n, m) { return n + m.lessons.length; }, 0);
    const minutes = modules.reduce(function (n, m) { return n + m.lessons.reduce(function (k, l) { return k + l.minutes; }, 0); }, 0);
    const doneCount = modules.reduce(function (n, m) { return n + m.lessons.filter(function (l) { return l.state === 'done'; }).length; }, 0);
    const me = AC.me || {};
    const enrolled = (me.enrolledSlugs || []).indexOf(c.slug) >= 0;
    return { course: Object.assign({}, c, {
      hours: Math.max(1, Math.round(minutes / 60 * 10) / 10),
      lessons: lessonCount, enrolled: enrolled || doneCount > 0,
      progress: lessonCount ? Math.round(doneCount * 100 / lessonCount) : 0,
    }), modules: modules, local: true };
  }

  /** Add shipped courses to a server catalogue without ever shadowing one. */
  function mergeLocalCourses(cat) {
    const lib = LIB(); if (!cat || !lib) return cat;
    cat.courses = cat.courses || [];
    const have = {};
    cat.courses.forEach(function (c) { have[c.slug] = true; });
    lib.courses.forEach(function (c) {
      if (have[c.slug]) return;
      const built = localCourseData(c.slug);
      const course = built.course;
      cat.courses.unshift({
        slug: course.slug, title: course.title, subtitle: course.subtitle, category: course.category,
        level: course.level, icon: course.icon, accent: course.accent, summary: course.summary,
        hours: course.hours, lessons: course.lessons, skills: course.skills, outcomes: course.outcomes,
        salary: course.salary, enrolled: course.enrolled, progress: course.progress, local: true,
      });
      cat.totals = cat.totals || {};
      cat.totals.courses = (cat.totals.courses || 0) + 1;
      cat.totals.lessons = (cat.totals.lessons || 0) + course.lessons;
      cat.totals.hours = Math.round(((cat.totals.hours || 0) + course.hours) * 10) / 10;
    });
    return cat;
  }

  /* ===================== LEARNER STORE — XP, LEVELS, PLANS ============== */
  /* XP per day (goal ring + weekly bars), lesson ticks for shipped courses,
     quiz bests and drill counts. This record lives in the ACCOUNT now
     (ONE_STORE → user_prefs, JWT + database), so a learner keeps their streak
     and bests on any device; academy_progress remains the server's record for
     server-side lessons and drills, and the two are reconciled on load. */
  function store() {
    try { return JSON.parse(window.ONE_STORE.getItem('oneAcStore') || '{}') || {}; }
    catch (e) { return {}; }
  }
  /* XP earned before the account's copy arrives is kept: ONE_STORE merges two
     JSON objects (local fields win) instead of dropping one side. */
  function saveStore(s) {
    try { window.ONE_STORE.setItem('oneAcStore', JSON.stringify(s || {})); } catch (e) {}
  }
  function dayKey(d) { const x = d ? new Date(d) : new Date(); return x.toISOString().slice(0, 10); }
  function daysAgoKey(n) { return dayKey(Date.now() - n * 86400000); }
  function xpTotal() { return store().xp || 0; }
  function xpToday() { return (store().days || {})[dayKey()] || 0; }

  const LEVELS = [
    [0, 'Starter'], [120, 'Apprentice'], [360, 'Operator'], [720, 'Specialist'],
    [1200, 'Senior'], [1800, 'Lead'], [2600, 'Principal'], [3600, 'Coach'], [5000, 'Mentor'],
  ];
  function levelOf(xp) {
    let lvl = 1, name = LEVELS[0][1], next = LEVELS[1][0], base = 0;
    for (let i = 0; i < LEVELS.length; i++) {
      if (xp >= LEVELS[i][0]) { lvl = i + 1; name = LEVELS[i][1]; base = LEVELS[i][0]; next = LEVELS[i + 1] ? LEVELS[i + 1][0] : LEVELS[i][0] + 1500; }
    }
    return { level: lvl, name: name, base: base, next: next, pct: Math.max(0, Math.min(100, Math.round((xp - base) * 100 / Math.max(1, next - base)))) };
  }

  /** Award XP, keep the daily log, and repaint the live counters if they are on
   *  screen. Every training action in the Academy calls this, which is what the
   *  dashboard, the goal ring and the weekly bars all read from. */
  function addXp(n, why) {
    n = Math.max(0, Math.round(n || 0));
    if (!n) return;
    const s = store();
    s.xp = (s.xp || 0) + n;
    s.days = s.days || {};
    const k = dayKey();
    s.days[k] = (s.days[k] || 0) + n;
    // keep the log to ~10 weeks
    Object.keys(s.days).forEach(function (d) { if (d < daysAgoKey(70)) delete s.days[d]; });
    saveStore(s);
    paintXp();
    if (why && window.toast) toast('+' + n + ' XP · ' + why, 'ok');
  }
  function markLocalDone(slug, id) {
    const s = store();
    s.lessons = s.lessons || {};
    s.lessons[slug] = s.lessons[slug] || {};
    s.lessons[slug][id] = 1;
    saveStore(s);
  }
  function localDoneCount(slug) {
    const d = (store().lessons || {})[slug] || {};
    return Object.keys(d).length;
  }
  function dailyGoal() { const g = store().goal; return g === 0 ? 0 : (g || 60); }

  /** Refresh every live XP/level readout on screen without a full re-render. */
  function paintXp() {
    const xp = xpTotal(), lv = levelOf(xp), left = Math.max(0, dailyGoal() - xpToday());
    const set = function (id, val) { const el = $(id); if (el) el.textContent = val; };
    set('acXpNow', String(xp)); set('acLevelName', lv.name); set('acLevelNum', 'Lv ' + lv.level);
    set('acTodayXp', String(xpToday())); set('acGoalLeft', left ? left + ' XP to go' : 'Daily goal met ✓');
    const bar = $('acLevelBar'); if (bar) bar.style.width = lv.pct + '%';
    const ringEl = $('acGoalRing');
    if (ringEl) {
      const pct = Math.max(0, Math.min(100, Math.round(xpToday() * 100 / Math.max(1, dailyGoal()))));
      ringEl.style.background = 'conic-gradient(#16C79A ' + (pct * 3.6) + 'deg,var(--bg3) 0)';
    }
  }

  /* ------------------------------------------------------- the quiz engine */
  /* Bitesy's shape, one level deeper: answer, immediate reason, and a review
     screen that lists what you got wrong with the reason attached. The reason
     is the lesson — a score with no why is just a number. */
  const QUIZ = {
    slug: null, data: null, picks: [], i: 0, done: false, started: 0,
    lastIdx: null, showReason: false,
  };

  /** The quiz key for a COURSE slug. The flagship program owns 'small-talk';
   *  every other course owns its own slug, so all courses get "Improve Your …
   *  Quiz" rather than the flagship quiz appearing everywhere. */
  function quizKeyFor(slug) {
    const lib = LIB(); if (!lib || !lib.quizzes) return null;
    if (lib.quizzes[slug]) return slug;
    if (slug === 'small-talk-confidence' && lib.quizzes['small-talk']) return 'small-talk';
    return null;
  }
  function quizFor(slug) {
    const key = quizKeyFor(slug);
    return key ? LIB().quizzes[key] : null;
  }
  function quizBest(slug) { const q = (store().quizzes || {})[slug]; return q && q.best ? q.best : 0; }
  function quizAttempts(slug) { const q = (store().quizzes || {})[slug]; return (q && q.attempts) || 0; }
  function recordQuiz(slug, pct) {
    const s = store();
    s.quizzes = s.quizzes || {};
    const q = s.quizzes[slug] || { best: 0, attempts: 0 };
    q.attempts += 1; q.last = pct; q.lastAt = new Date().toISOString();
    if (pct > q.best) q.best = pct;
    s.quizzes[slug] = q;
    saveStore(s);
  }

  function openQuiz(slug) {
    const data = quizFor(slug);
    if (!data) { if (window.toast) toast('That quiz is not available yet', 'err'); return; }
    ensureStyles();
    QUIZ.slug = slug; QUIZ.data = data; QUIZ.picks = []; QUIZ.i = 0;
    QUIZ.done = false; QUIZ.started = Date.now(); QUIZ.showReason = false; QUIZ.lastIdx = null;
    AC.quizSlug = slug;
    const host = $('acLessonPage'); if (host) host.remove();
    AC.quizBack = AC.view;
    go('one-academy-quiz');
  }

  function quizPick(i) {
    if (QUIZ.done) return;
    const qq = QUIZ.data.questions[QUIZ.i];
    if (QUIZ.picks[QUIZ.i] != null) return;
    QUIZ.picks[QUIZ.i] = i;
    QUIZ.showReason = true;
    QUIZ.lastIdx = i;
    paintQuiz();
  }

  function quizNext() {
    if (QUIZ.i + 1 >= QUIZ.data.questions.length) { quizFinish(); return; }
    QUIZ.i += 1; QUIZ.showReason = false; QUIZ.lastIdx = null;
    paintQuiz();
  }

  function quizFinish() {
    QUIZ.done = true;
    const data = QUIZ.data;
    const right = data.questions.reduce(function (n, q2, i) { return n + (QUIZ.picks[i] === q2.a ? 1 : 0); }, 0);
    const pct = Math.round(right * 100 / Math.max(1, data.questions.length));
    QUIZ.pct = pct; QUIZ.right = right;
    recordQuiz(QUIZ.slug, pct);
    stampToday('quizzesToday');
    addXp(right * 4 + (pct >= (data.pass || 80) ? 25 : 8), 'quiz: ' + right + '/' + data.questions.length + ' correct');
    // Best-effort server record: the local record above already stands on its own.
    try { API('/quiz/attempt', { method: 'POST', body: JSON.stringify({ slug: QUIZ.slug, score: pct, right: right, total: data.questions.length, seconds: Math.round((Date.now() - QUIZ.started) / 1000) }) }).catch(function () {}); } catch (e) {}
    paintQuiz();
  }

  function quizReset() {
    QUIZ.picks = []; QUIZ.i = 0; QUIZ.done = false; QUIZ.showReason = false; QUIZ.lastIdx = null;
    QUIZ.started = Date.now();
    paintQuiz();
  }

  function paintQuiz() {
    const host = $('acQuizHost');
    if (!host || !QUIZ.data) return;
    const data = QUIZ.data;
    const total = data.questions.length;
    const answered = QUIZ.picks.filter(function (p) { return p != null; }).length;
    if (QUIZ.done) {
      const pct = QUIZ.pct || 0, pass = data.pass || 80, ok = pct >= pass;
      const wrong = [];
      data.questions.forEach(function (q2, i) { if (QUIZ.picks[i] !== q2.a) wrong.push({ i: i, q: q2, pick: QUIZ.picks[i] }); });
      host.innerHTML = card(
        '<div class="ac-score">' + ring(pct, 'score', ok ? '#16C79A' : pct >= 60 ? '#FFB300' : '#E21836') +
          '<div style="flex:1;min-width:200px">' +
            '<div style="font-size:11px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:' + (ok ? '#16C79A' : '#FFB300') + '">' + (ok ? '✓ Passed — ' + pct + '%' : pct + '% — pass mark ' + pass + '%') + '</div>' +
            '<div style="font-size:19px;font-weight:900;letter-spacing:-.5px;margin-top:4px">' + E(QUIZ.right + ' of ' + total + ' correct') + '</div>' +
            '<div style="font-size:12px;color:var(--text2);line-height:1.6;margin-top:4px">' + E(ok ? 'Passed with ' + quizBest(QUIZ.slug) + '% as your best score. Attempt ' + quizAttempts(QUIZ.slug) + '.' : 'Read the reasons below, then take it again — retakes are unlimited and your best score is kept.') + '</div>' +
          '</div>' +
        '</div>' +
        (wrong.length ? '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin:16px 0 8px">Review — ' + wrong.length + ' to fix</div>' +
          wrong.map(function (w) {
            return '<div class="ac-fb ' + (w.pick == null ? 'warn' : 'bad') + '" style="flex-direction:column;align-items:flex-start;gap:5px">' +
              '<div style="font-weight:800">' + E(w.q.q) + '</div>' +
              '<div style="color:#16C79A">✓ ' + E(w.q.opts[w.q.a]) + '</div>' +
              (w.pick != null ? '<div style="color:#FF8A8A">✕ you chose: ' + E(w.q.opts[w.pick]) + '</div>' : '<div style="color:var(--text3)">— skipped</div>') +
              '<div style="color:var(--text2)">' + E(w.q.why) + '</div></div>';
          }).join('') : '<div class="ac-fb good" style="margin-top:14px"><span>🏆</span><span>Every answer correct. Try the next level, or run the drill that matches the weakest section.</span></div>') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">' +
          '<button class="btn" style="border-radius:100px;font-weight:900" onclick="ONE_ACADEMY.quizRetry()">↻ Retake the quiz</button>' +
          '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.openCourse(' + Q(data.course || AC.quizSlug) + ')">Open the course</button>' +
          '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.go(\'home\')">Academy dashboard</button>' +
        '</div>' +
        ((wrong.length && data.course) ? '<div style="font-size:11.5px;color:var(--text3);line-height:1.65;margin-top:12px">Weakest sections: ' + E(Array.from(new Set(wrong.map(function (w) { return 'Q' + (w.i + 1); }))).slice(0, 6).join(', ')) + '. Nothing is lost — the reasons above are the lesson.</div>' : '')
      );
      return;
    }
    const q2 = data.questions[QUIZ.i];
    const picked = QUIZ.picks[QUIZ.i];
    const pctDone = Math.round(QUIZ.i * 100 / total);
    host.innerHTML = card(
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">' +
        '<span class="ac-pill">Question ' + (QUIZ.i + 1) + ' of ' + total + '</span>' +
        (quizBest(QUIZ.slug) ? '<span class="ac-pill">best ' + quizBest(QUIZ.slug) + '%</span>' : '') +
        '<span style="margin-left:auto;font-size:11px;font-weight:800;color:var(--text3)">' + pctDone + '% through</span>' +
      '</div>' +
      '<div class="ac-bar" style="margin-bottom:14px"><i style="width:' + pctDone + '%;transition:width .25s"></i></div>' +
      '<div style="font-size:16px;font-weight:900;line-height:1.45;letter-spacing:-.3px;margin-bottom:12px">' + E(q2.q) + '</div>' +
      q2.opts.map(function (o, i) {
        let cls = 'ac-opt';
        if (picked != null) {
          if (i === q2.a) cls += ' ok';
          else if (i === picked) cls += ' no';
          else cls += ' dim';
        }
        return '<button class="' + cls + '" onclick="ONE_ACADEMY.quizPick(' + i + ')">' +
          '<span class="ac-optk">' + String.fromCharCode(65 + i) + '</span><span>' + E(o) + '</span></button>';
      }).join('') +
      (QUIZ.showReason && picked != null ?
        '<div class="ac-fb ' + (picked === q2.a ? 'good' : 'bad') + '" style="margin-top:12px"><span>' + (picked === q2.a ? '✓' : '✕') + '</span><span>' + E(q2.why) + '</span></div>' : '') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;align-items:center">' +
        '<button class="btn" style="border-radius:100px;font-weight:900;' + (QUIZ.showReason ? '' : 'opacity:.45;pointer-events:none') + '" onclick="ONE_ACADEMY.quizNext()">' + (QUIZ.i + 1 >= total ? 'See my score →' : 'Next question →') + '</button>' +
        '<span style="font-size:11px;color:var(--text3)">' + (QUIZ.showReason ? (QUIZ.i + 1 >= total ? 'Last question' : 'Answer locked · reason shown') : 'Pick an answer to continue') + '</span>' +
      '</div>' +
      '<div style="font-size:11px;color:var(--text3);margin-top:10px">' + answered + ' answered · unlimited retakes · best score is kept</div>'
    );
  }

  /* ================== ADVANCED CLASS TOOLS (every course) =============== */
  /** Every ONE Academy course is a class, not a document: three levels, a
   *  scored quiz, a drill bench, a live room and a certificate. The ladder is
   *  computed from real progress so it cannot flatter anyone — a level opens
   *  when the work behind it is done. */
  function classToolsHtml(c) {
    const slug = c.slug;
    const qKey = quizKeyFor(slug);
    const best = qKey ? quizBest(qKey) : 0;
    const pct = c.progress || 0;
    const mods = ((AC.course && AC.course.modules) || []).length;
    const tiers = [
      { n: 'Foundation', min: 25, need: 'first third of the modules + one drill' },
      { n: 'Practitioner', min: 60, need: 'two thirds complete + quiz 80%' },
      { n: 'Advanced', min: 95, need: 'all modules + quiz 80% + one live room' },
    ];
    const ladder = tiers.map(function (t, i) {
      const open = pct >= t.min || (i === 2 && pct >= 90 && best >= 80);
      return '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;' + (i ? 'border-top:1px solid var(--bg4)' : '') + '">' +
        '<span style="width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;flex-shrink:0;' + (open ? 'background:linear-gradient(135deg,#0A50B4,#7C6CF6);color:#fff' : 'border:1.6px solid var(--bg4);color:var(--text3)') + '">' + (open ? '✓' : (i + 1)) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:800">' + E(t.n) + '</div><div style="font-size:10.5px;color:var(--text3)">' + E(t.need) + '</div></div>' +
        '<span style="font-size:10px;font-weight:900;letter-spacing:.8px;color:' + (open ? '#16C79A' : 'var(--text3)') + '">' + (open ? 'UNLOCKED' : 'LOCKED') + '</span>' +
      '</div>';
    }).join('');
    const tools = [
      ['📚', mods + ' modules, every lesson playable in-app'],
      ['🏁', qKey ? 'Scored quiz · ' + LIB().quizzes[qKey].questions.length + ' questions · pass ' + (LIB().quizzes[qKey].pass || 80) + '%' + (best ? ' · best ' + best + '%' : '') : 'Scored quiz attached to this course'],
      ['🎙', 'AI drill bench — delivery scored on pace, fillers, clarity and engagement'],
      ['🔴', 'Live classroom with an AI instructor, weekly'],
      ['🏅', 'ONE Academy certificate on completion, stored on your account'],
      ['📈', 'XP, level and a daily goal tracked across the whole Academy'],
    ];
    return card(
      '<div style="font-size:10px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;color:var(--text3);margin-bottom:9px">Advanced class · tools in this course</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:9px">' +
        tools.map(function (t) {
          return '<div style="display:flex;gap:9px;align-items:flex-start;font-size:12px;line-height:1.55;color:var(--text2)"><span style="font-size:15px;flex-shrink:0">' + t[0] + '</span><span>' + E(t[1]) + '</span></div>';
        }).join('') +
      '</div>' +
      '<div style="font-size:10px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;color:var(--text3);margin:16px 0 2px">Level ladder</div>' +
      ladder +
      (qKey ? '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
        '<button class="btn" style="border-radius:100px;font-weight:900" onclick="ONE_ACADEMY.openQuiz(' + Q(qKey) + ')">🏁 Take the course quiz</button>' +
        '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.go(\'drills\')">🎙 Open the drill bench</button>' +
        '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.go(\'live\')">🔴 Live classrooms</button></div>' : '')
    );
  }

  /* =================== FLAGSHIP: SMALL TALK PROGRAMME PAGE ============== */
  /** The Small Talk Course is a programme in its own right — three stages,
   *  six modules, eighteen lessons and its own scored quiz — so it gets its own
   *  page instead of being one tile in the catalogue. Everything else in the
   *  Academy stays a catalogue course with the same advanced tools. */
  function openSmallTalk() {
    ensureStyles();
    AC.openModules = AC.openModules || {};
    AC.slug = 'small-talk-confidence';
    AC.lesson = null;
    const host = $('acLessonPage'); if (host) host.remove();
    go('one-academy-smalltalk');
  }

  async function rProgram(el) {
    ensureStyles();
    AC.openModules = AC.openModules || {};
    const lib = LIB();
    if (!lib) { paint(el, '<div class="ac-wrap">' + card('<div class="ac-empty">The programme library did not load. <button class="btn btn-sm" onclick="ONE_ACADEMY.go(\'home\')">Academy home</button></div>') + '</div>'); return; }
    const built = localCourseData('small-talk-confidence');
    if (!built) { AC.go('home'); return; }
    built.modules = normalizeModules(built.modules);
    AC.course = built; AC.slug = 'small-talk-confidence';
    const c = built.course;
    const modules = built.modules;
    /* THE STUCK-LOADER BUG: the quiz object comes from the shipped library. A
       stale one-academy-content.js (cached after a deploy) can carry a lib with
       no 'small-talk' quiz — `qd.questions` then threw INSIDE this async
       renderer, the rejection was never caught, and the page stayed on
       "Loading the Small Talk programme…" forever. Guard it: the programme
       renders without its quiz band rather than hanging, and the quiz CTA only
       appears when a quiz really exists. */
    const qd = lib.quizzes['small-talk'] || null;
    const qCount = qd && Array.isArray(qd.questions) ? qd.questions.length : 0;
    const best = quizBest('small-talk');
    const doneL = modules.reduce(function (n, m) { return n + m.lessons.filter(function (l) { return l.state === 'done'; }).length; }, 0);
    const totalL = modules.reduce(function (n, m) { return n + m.lessons.length; }, 0);
    const pct = totalL ? Math.round(doneL * 100 / totalL) : 0;
    // three stages, two modules each (1-2 · 3-4 · 5-6)
    const stageNames = c.stages || [];
    const third = Math.ceil(modules.length / 3);
    const stages = [];
    for (let i = 0; i < modules.length; i += third) stages.push(modules.slice(i, i + third));
    const drills = await loadDrills();
    const stDrills = drills.filter(function (d) { return d.kind === 'small_talk' || d.kind === 'accent' || d.kind === 'articulation'; }).slice(0, 4);

    paint(el, '<div class="ac-wrap">' +
      '<div class="ac-cover" style="background:' + c.accent + ';border-radius:22px;padding:22px;min-height:170px;margin-bottom:14px">' +
        '<span class="ac-free">FLAGSHIP PROGRAMME · FREE</span><span class="ac-emoji" style="font-size:52px">💬</span>' +
        '<b style="font-size:clamp(22px,4.4vw,34px);letter-spacing:-1px">Small Talk Course</b>' +
        '<small style="font-size:12.5px;margin-top:5px;max-width:600px">' + E(c.subtitle) + '</small>' +
      '</div>' +
      card('<div class="ac-score">' + ring(pct, 'programme', '#16C79A') +
        '<div style="flex:1;min-width:210px">' +
          '<div style="font-size:13px;line-height:1.65;color:var(--text2)">' + E(c.summary) + '</div>' +
          '<div class="ac-meta" style="margin-top:10px"><span class="ac-pill">' + c.level + '</span><span class="ac-pill">⏱ ' + c.hours + 'h</span><span class="ac-pill">' + modules.length + ' modules</span><span class="ac-pill">' + totalL + ' lessons</span>' + (qCount ? '<span class="ac-pill">🏁 ' + qCount + ' quiz questions</span>' : '') + '<span class="ac-pill">' + doneL + '/' + totalL + ' done</span></div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;min-width:170px">' +
          '<button class="btn" style="border-radius:100px;font-weight:900" onclick="ONE_ACADEMY.nextLesson()">▶ ' + (pct >= 100 ? 'Review the programme' : pct ? 'Continue the programme' : 'Start Stage 1') + '</button>' +
          (qCount ? '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.openQuiz(\'small-talk\')">🏁 Improve Your Small Talk Quiz' + (best ? ' · ' + best + '%' : '') + '</button>' : '') +
        '</div>' +
      '</div>') +
      '<div class="ac-sec"><h3>🗂 The three stages</h3><span style="margin-left:auto;font-size:11px;color:var(--text3)">beginner → advanced</span></div>' +
      stages.map(function (group, si) {
        const gDone = group.reduce(function (n, m) { return n + m.lessons.filter(function (l) { return l.state === 'done'; }).length; }, 0);
        const gTotal = group.reduce(function (n, m) { return n + m.lessons.length; }, 0);
        const gp = gTotal ? Math.round(gDone * 100 / gTotal) : 0;
        return '<div class="ac-mod" style="overflow:visible">' +
            '<div style="padding:14px 15px;border-bottom:1px solid var(--bg4)">' +
              '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
                '<span class="ac-pill">Stage ' + (si + 1) + '</span>' +
                '<b style="font-size:14px;font-weight:900">' + E((stageNames[si] || '').replace(/^Stage \d+ · /, '')) + '</b>' +
                '<span style="margin-left:auto;font-size:11px;font-weight:800;color:' + (gp >= 100 ? '#16C79A' : 'var(--text3)') + '">' + gp + '%</span>' +
              '</div>' +
              '<div class="ac-bar" style="margin-top:9px"><i style="width:' + gp + '%"></i></div>' +
            '</div>' +
            group.map(function (m, mi) { return moduleHtml(m, mi); }).join('') +
          '</div>';
      }).join('') +
      classToolsHtml(c) +
      (stDrills.length ? '<div class="ac-sec"><h3>🎙 Practise the programme out loud</h3><button class="ac-more" onclick="ONE_ACADEMY.go(\'drills\')">All drills →</button></div><div class="ac-live">' + stDrills.map(drillCardHtml).join('') + '</div>' : '') +
      (function () { const n = novaLiveHtml(); return n ? '<div class="ac-sec"><h3>🎧 Or go live with Nova</h3><span style="margin-left:auto;font-size:11px;color:var(--text3)">real-time tutor</span></div>' + n : ''; })() +
      card('<div style="font-size:11px;line-height:1.7;color:var(--text3)">💬 The Small Talk Course is ONE Academy\'s flagship communication programme. It runs entirely inside ONE — lessons, drills and the scored quiz — and it is free for every member, at every level.</div>', 'margin-top:16px') +
    '</div>');
  }

  /* ============================== QUIZ PAGE ============================= */
  async function rQuiz(el) {
    ensureStyles();
    if (!QUIZ.data || QUIZ.slug !== AC.quizSlug) {
      const data = quizFor(AC.quizSlug);
      if (!data) { el && paint(el, '<div class="ac-wrap">' + card('<div class="ac-empty">That quiz is not available. <button class="btn btn-sm" onclick="ONE_ACADEMY.go(\'home\')">Academy home</button></div>') + '</div>'); return; }
      QUIZ.data = data; QUIZ.slug = AC.quizSlug; QUIZ.picks = QUIZ.picks || []; QUIZ.i = QUIZ.i || 0; QUIZ.started = QUIZ.started || Date.now();
    }
    const data = QUIZ.data;
    paint(el, '<div class="ac-wrap">' +
      '<div class="ac-hero" style="background:linear-gradient(135deg,#0A50B4,#7C6CF6)">' +
        '<div class="ac-kicker">🏁 Scored quiz · reasons for every answer</div>' +
        '<div class="ac-h1" style="font-size:clamp(19px,4vw,30px)">' + E(data.title || 'Course quiz') + '</div>' +
        '<div class="ac-lede">' + E(data.blurb || '') + '</div>' +
        '<div class="ac-stats"><div class="ac-stat"><b>' + data.questions.length + '</b><span>Questions</span></div>' +
          '<div class="ac-stat"><b>' + (data.pass || 80) + '%</b><span>Pass mark</span></div>' +
          '<div class="ac-stat"><b>' + (quizBest(QUIZ.slug) ? quizBest(QUIZ.slug) + '%' : '—') + '</b><span>Your best</span></div>' +
          '<div class="ac-stat"><b>' + quizAttempts(QUIZ.slug) + '</b><span>Attempts</span></div></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;position:relative;z-index:1">' +
          '<button class="btn" style="border-radius:100px;font-weight:900" onclick="ONE_ACADEMY.go(\'home\')">← Academy dashboard</button>' +
          (data.course ? '<button class="btn btn-outline" style="border-radius:100px" onclick="ONE_ACADEMY.openCourse(' + Q(data.course) + ')">Open the course</button>' : '') +
        '</div>' +
      '</div>' +
      '<div id="acQuizHost" style="margin-top:14px"></div>' +
      card('<div style="font-size:11px;line-height:1.7;color:var(--text3)">🏁 Quizzes are scored on ONE and stored against your learner record. Nothing is timed out, nothing is sent to a third party, and every wrong answer comes back with the reason — that reason is the part that stays.</div>', 'margin-top:16px') +
    '</div>');
    paintQuiz();
  }

  /* ===================== TRAINING DASHBOARD (Bitesy shape) ============== */
  /** The learner dashboard: today's goal ring, level and XP, the last seven
   *  days of activity, a three-task plan for today, and the course you are
   *  part-way through. Everything here is computed from real state (local XP
   *  log, lesson ticks, quiz records) — no invented numbers. */
  function dashboardHtml(cat, me, drills) {
    const xp = xpTotal(), lv = levelOf(xp), today = xpToday(), goal = dailyGoal();
    const goalPct = Math.max(0, Math.min(100, Math.round(today * 100 / Math.max(1, goal))));
    const days = store().days || {};
    let week = '';
    for (let i = 6; i >= 0; i--) {
      const k = daysAgoKey(i), v = days[k] || 0;
      const pct = Math.max(6, Math.min(100, Math.round(v * 100 / Math.max(goal, 1))));
      const on = v >= goal;
      week += '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:5px" title="' + E(k + ' · ' + v + ' XP') + '">' +
        '<div style="width:100%;height:46px;display:flex;align-items:flex-end"><div style="width:100%;height:' + pct + '%;border-radius:7px;background:' + (on ? 'linear-gradient(180deg,#16C79A,#0A50B4)' : v ? 'linear-gradient(180deg,#7C6CF6,#0A50B4)' : 'var(--bg3)') + ';transition:height .3s"></div></div>' +
        '<div style="font-size:9px;font-weight:800;color:var(--text3)">' + new Date(Date.now() - i * 86400000).toLocaleDateString(undefined, { weekday: 'narrow' }) + '</div></div>';
    }
    const streak = (me && me.streakDays) || streakFromLog();
    const cont = me && me.continue;
    const lessonsToday = (store().lessonsToday && store().lessonsToday[dayKey()]) || 0;
    const quizzesToday = ((store().quizzesToday || {})[dayKey()]) || 0;
    const drillsToday = ((store().drillsToday || {})[dayKey()]) || 0;
    const plan = [
      { done: lessonsToday > 0, label: 'Finish one lesson', hint: cont ? 'Next: ' + cont.lesson.title : 'Pick any course', act: cont ? 'ONE_ACADEMY.openLesson(' + Q(cont.slug) + ',' + cont.lesson.id + ')' : 'ONE_ACADEMY.go(\'home\')' },
      { done: drillsToday > 0, label: 'Run one scored drill', hint: 'Articulation, small talk or interview', act: 'ONE_ACADEMY.go(\'drills\')' },
      { done: quizzesToday > 0, label: 'Answer a quiz section', hint: 'Improve Your Small Talk Quiz', act: 'ONE_ACADEMY.openQuiz(\'small-talk\')' },
    ];
    return card(
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px">' +
        '<div style="display:flex;align-items:center;gap:14px">' +
          '<div id="acGoalRing" class="ac-ring" style="width:88px;height:88px;background:conic-gradient(#16C79A ' + (goalPct * 3.6) + 'deg,var(--bg3) 0)">' +
            '<div style="position:absolute;inset:7px;border-radius:50%;background:var(--card);display:flex;align-items:center;justify-content:center;flex-direction:column">' +
              '<b id="acTodayXp" style="font-size:21px">' + today + '</b><span style="font-size:8px;font-weight:900;letter-spacing:.8px;color:var(--text3)">XP TODAY</span></div></div>' +
          '<div style="min-width:0">' +
            '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3)">Daily goal</div>' +
            '<div id="acGoalLeft" style="font-size:13px;font-weight:800;margin:3px 0 6px">' + (goalPct >= 100 ? 'Daily goal met ✓' : Math.max(0, goal - today) + ' XP to go') + '</div>' +
            '<div style="display:flex;gap:6px">' +
              '<button class="ac-chip' + (goal === 60 ? ' on' : '') + '" onclick="ONE_ACADEMY.setGoal(60)" style="padding:5px 11px;font-size:10.5px">Casual 60</button>' +
              '<button class="ac-chip' + (goal === 150 ? ' on' : '') + '" onclick="ONE_ACADEMY.setGoal(150)" style="padding:5px 11px;font-size:10.5px">Serious 150</button>' +
              '<button class="ac-chip' + (goal === 300 ? ' on' : '') + '" onclick="ONE_ACADEMY.setGoal(300)" style="padding:5px 11px;font-size:10.5px">Intense 300</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:7px">' +
            '<span id="acLevelNum" style="font-size:10px;font-weight:900;letter-spacing:1px;color:var(--accent)">Lv ' + lv.level + '</span>' +
            '<span id="acLevelName" style="font-size:13.5px;font-weight:900">' + E(lv.name) + '</span>' +
            '<span style="margin-left:auto;font-size:11px;color:var(--text3)"><b id="acXpNow">' + xp + '</b> XP</span>' +
          '</div>' +
          '<div class="ac-bar" style="height:6px"><i id="acLevelBar" style="width:' + lv.pct + '%"></i></div>' +
          '<div style="font-size:10.5px;color:var(--text3);margin-top:5px">' + Math.max(0, lv.next - xp) + ' XP to ' + (LEVELS[lv.level] ? LEVELS[lv.level][1] : 'the next level') + '</div>' +
          '<div style="font-size:10.5px;color:var(--text2);margin-top:9px">🔥 <b>' + streak + '</b> day streak · ' + Object.keys(store().lessons || {}).length + ' course' + (Object.keys(store().lessons || {}).length === 1 ? '' : 's') + ' started</div>' +
        '</div>' +
        '<div>' +
          '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:6px">Last 7 days</div>' +
          '<div style="display:flex;gap:5px;align-items:flex-end">' + week + '</div>' +
          '<div style="font-size:10.5px;color:var(--text3);margin-top:5px">' + Object.keys(days).filter(function (k) { return days[k] > 0; }).length + ' active days logged</div>' +
        '</div>' +
      '</div>' +
      '<div style="margin-top:16px;border-top:1px solid var(--bg4);padding-top:14px">' +
        '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:9px">Today\'s plan</div>' +
        plan.map(function (p) {
          return '<div style="display:flex;align-items:center;gap:10px;padding:7px 0">' +
            '<span style="width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;flex-shrink:0;' + (p.done ? 'background:#16C79A;color:#04150C' : 'border:1.6px solid var(--bg4);color:var(--text3)') + '">' + (p.done ? '✓' : '') + '</span>' +
            '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:800;' + (p.done ? 'color:var(--text3)' : '') + '">' + E(p.label) + '</div><div style="font-size:10.5px;color:var(--text3)">' + E(p.hint) + '</div></div>' +
            (p.done ? '' : '<button class="ac-chip" style="padding:6px 13px;font-size:11px" onclick="' + p.act + '">Start</button>') +
          '</div>';
        }).join('') +
      '</div>',
      'background:var(--card);border-color:var(--bg4)'
    );
  }

  function streakFromLog() {
    const days = store().days || {};
    let n = 0;
    for (let i = 0; i < 400; i++) {
      const k = daysAgoKey(i);
      if (days[k] > 0) n++;
      else if (i > 0) break;
    }
    return n;
  }
  function stampToday(bucket) {
    const s = store();
    s[bucket] = s[bucket] || {};
    const k = dayKey();
    s[bucket][k] = (s[bucket][k] || 0) + 1;
    saveStore(s);
  }

  /** The quiz rail: one card per course that has a quiz bank, flagship first. */
  function quizRailHtml(cat) {
    const lib = LIB(); if (!lib) return '';
    const order = ['small-talk'];
    cat.courses.forEach(function (c) { const key = lib.quizzes[c.slug] ? c.slug : (c.slug === 'small-talk-confidence' ? 'small-talk' : null); if (key && order.indexOf(key) < 0) order.push(key); });
    return order.map(function (key) {
      const qd = lib.quizzes[key]; if (!qd) return '';
      const best = quizBest(key);
      const pctBand = best >= 90 ? '🏆' : best >= (qd.pass || 80) ? '✅' : best ? '📈' : '🏁';
      return '<div class="ac-room" style="background:linear-gradient(135deg,' + (key === 'small-talk' ? '#7C6CF6,#0A50B4' : '#0A50B4,#16C79A') + ');min-height:132px" onclick="ONE_ACADEMY.openQuiz(' + Q(key) + ')">' +
        '<span class="ac-livepill">' + pctBand + ' QUIZ · ' + qd.questions.length + ' QUESTIONS</span>' +
        '<span class="ac-em">' + (key === 'small-talk' ? '💬' : '📝') + '</span>' +
        '<b>' + E(qd.title || ('Improve Your ' + key)) + '</b>' +
        '<small>' + E(qd.level || 'all levels') + ' · pass ' + (qd.pass || 80) + '%' + (best ? ' · your best ' + best + '%' : ' · not attempted yet') + '</small>' +
        '<div style="margin-top:8px;font-size:10px;font-weight:800;opacity:.92;position:relative;z-index:1">' + (best ? 'Retake it — reasons for every answer →' : 'Start the quiz — scored instantly →') + '</div>' +
      '</div>';
    }).join('');
  }

  /* ============================ PUBLIC API ============================== */
  AC.go = go;
  AC.search = function () { const i = $('acQ'); AC.q = ((i && i.value) || '').trim(); AC.go('home'); };
  AC.track = function (k) { AC.trackSel = k; AC.go('home'); };
  AC.openCourse = function (slug) {
    AC.slug = slug; AC.lesson = null;
    const host = $('acLessonPage'); if (host) host.remove();
    AC.go('one-academy-course');
  };
  AC.toggleModule = function (no) { AC.openModules = AC.openModules || {}; AC.openModules[no] = AC.openModules[no] === false; AC.go('course', true); };
  /* Learn & Get Paid prices for the shipped library (offline courses). */
  const AC_LOCAL_PRICES = { 'small-talk': 6.99, 'small-talk-confidence': 5.99 };

  AC.enroll = async function () {
    const c = AC.course || {};
    const acc = AC.access || {};
    const price = Number(c.price != null ? c.price : (AC_LOCAL_PRICES[c.slug] != null ? AC_LOCAL_PRICES[c.slug] : 4.99));
    if (!acc.free && price > 0 && !c.enrolled) {
      /* PAID: one-time fee from the ONE Wallet — confirm first, and always
         offer the free path (refer ONE) next to the payment. */
      openM('<div class="modal-h"><h3>🎓 Enrol — ' + E(c.title || '') + '</h3><button class="modal-x" onclick="closeM()">✕</button></div>' +
        '<div style="text-align:center;padding:8px 0 14px"><div style="font-size:34px;font-weight:900">$' + price.toFixed(2) + '</div><div style="font-size:11.5px;color:var(--text3);margin-top:4px">One-time fee · paid instantly from your ONE Wallet</div></div>' +
        '<div style="background:linear-gradient(135deg,rgba(124,108,246,.10),rgba(34,211,238,.05));border:1px solid rgba(124,108,246,.28);border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:11.5px;color:var(--text2);line-height:1.6">💡 Or get this course <b>FREE</b>: refer ONE to a friend who joins and starts using it within ' + (acc.qualifyHours || 12) + ' hours — the whole Academy unlocks free for ' + (acc.learnDays || 30) + ' days.</div>' +
        '<div class="factions"><button type="button" class="btn btn-outline" onclick="closeM()">Cancel</button><button type="button" class="btn" style="background:linear-gradient(135deg,#7C6CF6,#22D3EE);border:none;font-weight:900" onclick="ONE_ACADEMY.enrollPaid()">Pay & enrol →</button></div>');
      return;
    }
    try { await API('/enroll', { method: 'POST', body: JSON.stringify({ slug: AC.slug }) }); if (window.toast) toast('Enrolled — this course is yours 🎓', 'ok'); await loadCatalog(true); AC.go('course', true); }
    catch (e) { if (window.toast) toast(e.message || 'Could not enrol', 'err'); }
  };
  AC.enrollPaid = async function () {
    try {
      const r = await API('/enroll', { method: 'POST', body: JSON.stringify({ slug: AC.slug }) });
      try { closeM(); } catch (e2) {}
      if (window.toast) toast((r && r.paid) ? 'Paid $' + Number(r.price || 0).toFixed(2) + ' — enrolled 🎓' : 'Enrolled 🎓' + ((r && r.freeAccess) ? ' — free with your referral unlock' : ''), 'ok');
      await loadCatalog(true); AC.go('course', true);
    } catch (e) {
      try { closeM(); } catch (e2) {}
      if (window.toast) toast(e.message || 'Could not enrol — check your ONE Wallet balance', 'err');
    }
  };
  /* Share the member's referral invite — the free-unlock path. */
  AC.referFriend = async function () {
    let url = ''; let txt = 'Join me on ONE Passport — one app for your life. Sign up with my code and the Academy is FREE for your first 30 days! 🎁';
    try {
      const r = await window.apiFetch('/contacts/referral-code', { timeout: 9000 });
      url = (r && (r.shareUrl || r.url)) || url;
      txt = (r && (r.shareText || r.text)) || txt;
    } catch (e) { /* fall back to the generic invite text */ }
    if (typeof shareInviteAnywhere === 'function' && url) { shareInviteAnywhere(url); return; }
    if (navigator.share) { navigator.share({ title: 'ONE Passport', text: txt + (url ? ' ' + url : '') }).catch(function(){}); return; }
    try { const t = document.createElement('textarea'); t.value = txt + (url ? ' ' + url : ''); document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); if (window.toast) toast('Invite copied — paste it to a friend 📤', 'ok'); } catch (e2) { if (window.toast) toast('Could not share', 'err'); }
  };
  AC.nextLesson = function () {
    const mods = (AC.course && AC.course.modules) || [];
    for (let i = 0; i < mods.length; i++) for (let j = 0; j < mods[i].lessons.length; j++) if (mods[i].lessons[j].state !== 'done') return openLesson(AC.slug, mods[i].lessons[j].id);
    AC.go('course');
  };
  AC.certificate = async function () {
    try {
      const r = await API('/certificate', { method: 'POST', body: JSON.stringify({ slug: AC.slug }) });
      const c = r && r.certificate;
      openM('<div class="modal-h"><h3>🏅 ONE Academy certificate</h3><button class="modal-x" onclick="closeM()">✕</button></div>' +
        '<div style="text-align:center;padding:10px 0"><div style="font-size:52px">🏅</div>' +
        '<div style="font-size:17px;font-weight:900;margin-top:8px">' + E((AC.course && AC.course.course.title) || '') + '</div>' +
        '<div style="font-size:11.5px;color:var(--text3);margin-top:6px">Certificate code</div>' +
        '<div style="font-family:\'JetBrains Mono\',monospace;font-size:15px;font-weight:800;letter-spacing:1px">' + E((c && c.code) || '') + '</div>' +
        '<div style="font-size:11px;color:var(--text3);margin-top:10px;line-height:1.6">Issued by ONE Academy and stored on your account. Screenshot it or show this page in an interview.</div></div>' +
        '<div class="factions"><button class="btn" onclick="closeM()">Done</button></div>');
      loadMe();
    } catch (e) { if (window.toast) toast(e.message || 'Certificate not available yet', 'err'); }
  };
  AC.openDrill = async function (slug) {
    const all = await loadDrills();
    const d = all.filter(function (x) { return x.slug === slug; })[0];
    if (!d) { if (window.toast) toast('Drill not found', 'err'); return; }
    ensureStyles();
    let host = $('acLessonPage');
    if (!host) { host = document.createElement('div'); host.id = 'acLessonPage'; host.className = 'ac-roomStage'; document.body.appendChild(host); }
    host.innerHTML = '<div class="ac-roomBar">' +
      '<button onclick="ONE_ACADEMY.closeLesson()" style="width:38px;height:38px;border-radius:50%;border:none;background:var(--bg3);color:var(--text);cursor:pointer;display:flex;align-items:center;justify-content:center">' + ic('back', 20, 'currentColor', 2.4) + '</button>' +
      '<div style="flex:1"><div style="font-size:14.5px;font-weight:900">' + E(d.title) + '</div><div style="font-size:10.5px;color:var(--text3)">ONE AI speech coach · ' + d.seconds + 's</div></div></div>' +
      '<div class="ac-roomBody" style="max-width:720px;margin:0 auto;width:100%"><div id="acDrillHost"></div></div>';
    AC.drillBack = AC.view;
    AC.view = 'drills';
    mountDrill(d, 'acDrillHost');
  };
  AC.routes.push('one-academy-quiz', 'one-academy-smalltalk');
  AC.openQuiz = openQuiz;
  AC.quizPick = quizPick;
  AC.quizNext = quizNext;
  AC.quizRetry = quizReset;
  AC.quizResults = function () { return { slug: QUIZ.slug, picks: QUIZ.picks.slice(), done: QUIZ.done, pct: QUIZ.pct || 0 }; };
  AC.setGoal = function (n) { const s = store(); s.goal = Number(n) || 60; saveStore(s); if (AC.view === 'home') go('home', true); else paintXp(); if (window.toast) toast('Daily goal set to ' + s.goal + ' XP', 'ok'); };
  AC.openSmallTalk = openSmallTalk;
  /* Nova scores a live session as XP, so live practice counts towards the daily
     goal ring and the streak exactly like a lesson or a drill does. */
  AC.addXp = addXp;
  AC.stampToday = stampToday;
  AC.level = function () { return levelOf(xpTotal()); };
  AC.store = store;
  AC.quizBest = quizBest;
  AC.openLesson = openLesson;
  AC.closeLesson = closeLesson;
  AC.completeLesson = completeLesson;
  AC.drillToggle = drillToggle;
  AC.drillScore = drillScore;
  AC.drillReset = drillReset;
  AC.openLive = openLive;
  AC.leaveLive = leaveLive;
  AC.ask = ask;
  AC.handRaise = handRaise;
  AC.react = react;
  AC.roomObj = function () { return AC.room; };

  /* =========================== LAUNCHER TILE ============================= */
  function installTile() {
    try {
      const up = window.ONE_UP;
      if (!up || !up.LAUNCHER) return false;
      const grp = up.LAUNCHER.filter(function (g) { return g.key === 'professional'; })[0] || up.LAUNCHER[0];
      if (!grp) return false;
      /* ONE screen, ONE tile. The merged ONE Learn page (one-polish rOneLearn)
         owns the Academy route, and one-upgrade already ships a learning entry
         ('one-courses') in this group — so adding a second tile for the same
         page is exactly the duplication the merge was meant to remove. Any
         legacy 'one-academy' tile is dropped and no new one is added. */
      let changed = false;
      const before = grp.items.length;
      grp.items = grp.items.filter(function (i) { return i.id !== 'one-academy'; });
      if (grp.items.length !== before) changed = true;
      if (changed && typeof up.buildLauncher === 'function') up.buildLauncher();
      return true;
    } catch (e) { return false; }
  }
  let tileTries = 0;
  const tileTimer = setInterval(function () {
    tileTries++;
    if (installTile() || tileTries > 60) clearInterval(tileTimer);
  }, 500);
  try { window.titles['one-academy'] = 'ONE Academy'; } catch (e) {}

  /* The Academy stylesheet is installed NOW, not on the first render: a course
     page that paints before its CSS exists is the "scattered mid-load" look —
     every element arriving one frame apart and then snapping into place. The
     sheet is a few kilobytes and needs nothing from the page, so it is ready
     before anyone can open a view. */
  try { ensureStyles(); } catch (e) {}

  AC.ready = true;

  /** Legacy shim: anything that used to call show('one-courses') for the
   *  Academy still lands on a real page here. */
  window.ONE_ACADEMY_open = function () { go('one-academy'); };

  try { console.log('%c ONE Academy ready ','background:#0A50B4;color:#fff;border-radius:4px'); } catch (e) {}
  /* Warm the catalogue in the background so the first tap is instant. */
  function warm() {
    try { if (window.D !== null || window.__oneRendered) { loadCatalog(); loadDrills(); } } catch (e) {}
  }
  let warmTries = 0;
  const warmTimer = setInterval(function () {
    warmTries++;
    if (window.__oneRendered || warmTries > 120) { clearInterval(warmTimer); warm(); }
  }, 500);

  /* Keep the live rail honest: refresh the schedule every 5 minutes. */
  setInterval(function () { if (AC.view === 'home' || AC.view === 'live') loadCatalog(true).catch(function () {}); }, 300000);
})();
