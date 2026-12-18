/* ============================================================================
 * ONE Elite — the 2026 visual layer for the ONE Passport dashboard
 * ----------------------------------------------------------------------------
 * WHY THIS FILE EXISTS
 *
 * The dashboard grew page by page: the calls screen, the TV guide, ONE Music,
 * the Academy and the chat were each built to solve one problem, and every one
 * of them invented its own hero, its own icon sizes and its own spacing. The
 * result reads as five products in one shell — and three of the complaints the
 * members actually filed come straight out of that:
 *
 *   1. "the dock disappears"  — the chat screen sets `display:none` on the tab
 *      bar (WhatsApp does that; ONE's members do not want it), and every other
 *      screen could inherit a hidden bar for one frame after leaving a chat.
 *   2. "the icons look old"   — the glyphs were drawn for a 2019 phone: 1.7px
 *      strokes, 18px boxes, thin and washed out at arm's length.
 *   3. "every page looks like a different app" — no page carried a header that
 *      said where you were, what it was for, or what you could do next.
 *
 * WHAT IT IS (and is not)
 *
 * A LAYER, not a rewrite. It never replaces a renderer: it observes the shared
 * content host (#C), and when a screen paints it decorates that screen —
 * a page hero, a bolder icon pass, shelves, sorting, the sticky players. Every
 * decoration is additive and idempotent (data-onex="1"), so the five screens
 * that already work keep working, and a screen that fails to decorate is
 * exactly the screen it was before.
 *
 * Loaded AFTER one-life.js: it reads the same globals the app already has
 * (cur, titles, ic, ONE_FEATURES, ONE_ACADEMY, ONE_STORE) and adds none of its
 * own that another module has to know about.
 * ========================================================================== */
(function () {
  'use strict';
  if (window.ONE_ELITE) return;

  var ELITE = window.ONE_ELITE = { version: '2026.10.1', ready: false, pages: {}, errors: [] };

  /* ── tiny helpers ─────────────────────────────────────────────────────── */
  function $(sel, root) { try { return (root || document).querySelector(sel); } catch (e) { return null; } }
  function $$(sel, root) { try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); } catch (e) { return []; } }
  function host() { return document.getElementById('C'); }
  function route() {
    try { if (typeof cur !== 'undefined' && cur) return String(cur); } catch (e) {}
    return String(window.cur || '');
  }
  function title() {
    try { var t = (typeof titles !== 'undefined' && titles) ? titles[route()] : ''; if (t) return String(t); } catch (e) {}
    return String((window.titles && window.titles[route()]) || 'ONE');
  }
  function store(key, val) {
    try {
      if (!window.ONE_STORE) return null;
      if (val === undefined) return ONE_STORE.getItem(key);
      ONE_STORE.setItem(key, String(val));
      return val;
    } catch (e) { return null; }
  }
  function storeJson(key, val) {
    try {
      if (!window.ONE_STORE) return val === undefined ? null : val;
      if (val === undefined) return ONE_STORE.json(key, null);
      ONE_STORE.setItem(key, JSON.stringify(val));
      return val;
    } catch (e) { return val === undefined ? null : val; }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function icon(name, size, sw, ink) {
    try { if (typeof ic === 'function') return ic(name, size || 22, ink || 'currentColor', sw || 2.1); } catch (e) {}
    try { if (typeof window.ic === 'function') return window.ic(name, size || 22, ink || 'currentColor', sw || 2.1); } catch (e2) {}
    return '';
  }
  function toastMsg(m, k) { try { if (typeof toast === 'function') toast(m, k || 'ok'); } catch (e) {} }

  /* ══════════════════════════════════════════════════════════════════════════
   * 1 · THE BOLD ICON SET
   * --------------------------------------------------------------------------
   * The legacy registry (ICON in one-app-core.js) is 1.7px-thin and was drawn
   * on a 20px grid. These are the same names, redrawn on the modern 24px grid
   * at 2.1–2.4px with round caps: heavier, larger, and legible at arm's length
   * — which is what "unique and modern large and bold" asks for. They are
   * merged INTO the existing registry rather than replacing it, so every icon
   * the app already knows still resolves; only the ones below are upgraded.
   * ══════════════════════════════════════════════════════════════════════════ */
  var BOLD = {
    /* Navigation */
    home: '<path d="M3.2 10.6 12 3.4l8.8 7.2"/><path d="M5.4 9.6V19a2 2 0 0 0 2 2h9.2a2 2 0 0 0 2-2V9.6"/><path d="M9.6 21v-5.4h4.8V21"/>',
    homeFill: '<path d="M3.2 10.6 12 3.4l8.8 7.2V19a2 2 0 0 1-2 2H5.2a2 2 0 0 1-2-2z"/>',
    chat: '<path d="M20.6 11.6c0 4.2-3.8 7.6-8.6 7.6-1 0-2-.15-2.9-.42L4.2 20.4l1.3-3.6A7.2 7.2 0 0 1 3.4 11.6C3.4 7.4 7.2 4 12 4s8.6 3.4 8.6 7.6Z"/>',
    chatFill: '<path d="M20.6 11.6c0 4.2-3.8 7.6-8.6 7.6-1 0-2-.15-2.9-.42L4.2 20.4l1.3-3.6A7.2 7.2 0 0 1 3.4 11.6C3.4 7.4 7.2 4 12 4s8.6 3.4 8.6 7.6Z"/>',
    phone: '<path d="M6.1 3.6h3l1.5 3.9-2 1.4a11 11 0 0 0 5.5 5.5l1.4-2 3.9 1.5v3a2 2 0 0 1-2.2 2A15.7 15.7 0 0 1 4.1 5.8a2 2 0 0 1 2-2.2Z"/>',
    phoneFill: '<path d="M6.1 3.6h3l1.5 3.9-2 1.4a11 11 0 0 0 5.5 5.5l1.4-2 3.9 1.5v3a2 2 0 0 1-2.2 2A15.7 15.7 0 0 1 4.1 5.8a2 2 0 0 1 2-2.2Z"/>',
    tv: '<rect x="2.6" y="6.6" width="18.8" height="12.8" rx="3"/><path d="M8.4 3.6 12 6.6l3.6-3"/>',
    tvFill: '<rect x="2.2" y="6.2" width="19.6" height="13.6" rx="3.4"/>',
    video: '<rect x="2.4" y="6.2" width="12.6" height="11.6" rx="3"/><path d="M15 11.2l5-3.1a.8.8 0 0 1 1.2.68v6.44a.8.8 0 0 1-1.2.68l-5-3.1Z"/>',
    mic: '<rect x="9" y="2.6" width="6" height="11.2" rx="3"/><path d="M5.4 11.4a6.6 6.6 0 0 0 13.2 0"/><path d="M12 18v3"/>',
    headset: '<path d="M4.4 14v-1.6a7.6 7.6 0 0 1 15.2 0V14"/><rect x="2.8" y="12.8" width="4" height="6.4" rx="2"/><rect x="17.2" y="12.8" width="4" height="6.4" rx="2"/>',
    music: '<path d="M9.4 18.2V6.6l9.2-2v11.2"/><circle cx="6.8" cy="18.4" r="2.8"/><circle cx="16" cy="16.4" r="2.8"/>',
    radio: '<circle cx="12" cy="13.4" r="4.6"/><circle cx="12" cy="13.4" r="1.1" fill="currentColor" stroke="none"/><path d="M4.6 8.6 19.4 3.4"/><path d="M5.4 5.8h3.2"/>',
    play: '<circle cx="12" cy="12" r="9.2"/><path d="M10.2 8.6 16 12l-5.8 3.4Z"/>',
    pause: '<rect x="7" y="5.2" width="3.6" height="13.6" rx="1.7"/><rect x="13.4" y="5.2" width="3.6" height="13.6" rx="1.7"/>',
    starFill: '<path d="m12 3.4 2.7 5.5 6 .87-4.35 4.24 1.03 6L12 17.2l-5.38 2.8 1.03-6L3.3 9.77l6-.87Z" fill="currentColor" stroke="none"/>',

    /* Account + system */
    user: '<circle cx="12" cy="8.4" r="4"/><path d="M4.6 20.4a7.6 7.6 0 0 1 14.8 0"/>',
    profile: '<circle cx="12" cy="8.4" r="4"/><path d="M4.6 20.4a7.6 7.6 0 0 1 14.8 0"/>',
    users: '<circle cx="9.4" cy="8.6" r="3.6"/><path d="M2.8 20.2a6.8 6.8 0 0 1 13.2 0"/><path d="M16.4 5.4a3.6 3.6 0 0 1 0 6.6"/><path d="M17.6 14.2a6.6 6.6 0 0 1 3.6 5.4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.6v2.6M12 18.8v2.6M21.4 12h-2.6M5.2 12H2.6M18.6 5.4l-1.9 1.9M7.3 16.7l-1.9 1.9M18.6 18.6l-1.9-1.9M7.3 7.3 5.4 5.4"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2.6v2.6M12 18.8v2.6M21.4 12h-2.6M5.2 12H2.6M18.6 5.4l-1.9 1.9M7.3 16.7l-1.9 1.9M18.6 18.6l-1.9-1.9M7.3 7.3 5.4 5.4"/>',
    bell: '<path d="M18.4 9.6a6.4 6.4 0 1 0-12.8 0c0 6-2.6 7.2-2.6 7.2h18s-2.6-1.2-2.6-7.2Z"/><path d="M9.8 20.4a2.4 2.4 0 0 0 4.4 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20.4 20.4-4.3-4.3"/>',
    sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M18.6 15.4l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/>',
    shield: '<path d="M12 3.2 5 6v5.4c0 4.4 3 8 7 9.4 4-1.4 7-5 7-9.4V6Z"/><path d="m9.2 12 2.1 2.1 4-4.1"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3.2 12h17.6"/><path d="M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z"/>',
    building: '<path d="M4.4 20.6V5a1.6 1.6 0 0 1 1.6-1.6h8.4a1.6 1.6 0 0 1 1.6 1.6v15.6"/><path d="M16 9.4h2.4a1.6 1.6 0 0 1 1.6 1.6v9.6"/><path d="M2.6 20.6h18.8"/><path d="M8 7.6h1.6M8 11h1.6M8 14.4h1.6M11.6 7.6H13M11.6 11H13M11.6 14.4H13"/>',
    heart: '<path d="M12 20.4S3.6 15.6 3.6 9.8A4.6 4.6 0 0 1 12 7.2a4.6 4.6 0 0 1 8.4 2.6c0 5.8-8.4 10.6-8.4 10.6Z"/>',
    star: '<path d="m12 3.4 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.9l6.1-.9Z"/>',
    calendar: '<rect x="3" y="5.4" width="18" height="15.2" rx="3"/><path d="M8 3.2v4.2M16 3.2v4.2M3 10.4h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.4V12l3.4 2.2"/>',
    timer: '<path d="M12 6.4a8 8 0 1 1-5.7 2.3"/><path d="M12 6.4V2.8M8.6 2.8h6.8"/><path d="M12 9.6V13l2.6 1.8"/>',
    check: '<path d="m4.6 12.6 4.8 4.8L19.4 7.4"/>',
    camera: '<path d="M4.4 7.6h3l1.4-2.2h6.4l1.4 2.2h3a1.6 1.6 0 0 1 1.6 1.6v8.4a1.6 1.6 0 0 1-1.6 1.6H4.4a1.6 1.6 0 0 1-1.6-1.6V9.2a1.6 1.6 0 0 1 1.6-1.6Z"/><circle cx="12" cy="13.2" r="3.4"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M8.4 14.4a4.2 4.2 0 0 0 7.2 0"/>',
    lock: '<rect x="4.6" y="10" width="14.8" height="10.4" rx="3"/><path d="M8.4 10V7.6a3.6 3.6 0 0 1 7.2 0V10"/>',
    wallet: '<rect x="3" y="6.4" width="18" height="13.2" rx="3"/><path d="M3 10.4h18"/><circle cx="16.6" cy="15" r="1.2" fill="currentColor" stroke="none"/>',
    send: '<path d="M20.6 3.4 3.6 10.2l6.6 2.9 2.9 6.6Z"/><path d="m10.2 13.1 4.6-4.6"/>',
    chevron: '<path d="m9 5.4 7 6.6-7 6.6"/>',
    back: '<path d="M15 4.6 7.6 12 15 19.4"/>',
    chart: '<path d="M3 20.4h18"/><path d="M6.6 20.4V11"/><path d="M12 20.4V4.6"/><path d="M17.4 20.4v-6.2"/>',
    gift: '<rect x="3.4" y="9.4" width="17.2" height="11.4" rx="2.4"/><path d="M2.6 9.4h18.8M12 9.4v11.4"/><path d="M12 9.4S10.6 3.6 8.2 3.6a2.6 2.6 0 0 0 0 5.8Z"/><path d="M12 9.4s1.4-5.8 3.8-5.8a2.6 2.6 0 0 1 0 5.8Z"/>',
    mail: '<rect x="2.8" y="5.4" width="18.4" height="13.2" rx="2.8"/><path d="m3.6 7.4 8.4 6 8.4-6"/>',
  };

  function installIcons() {
    /* EVERY registry the app might be holding: the shell's one-polish.js
       publishes window.ONE_ICONS, the monolith's inlined core keeps the same
       glyphs in `ICON`. A merge into only one of them leaves the built page
       drawing the old thin set — which is exactly how the bold pass could
       "work in the shell, do nothing in production". */
    var regs = [];
    try { if (window.ONE_ICONS) regs.push(window.ONE_ICONS); } catch (e) {}
    try { if (typeof ICONS === 'object' && ICONS) regs.push(ICONS); } catch (e) {}
    try { if (typeof ICON === 'object' && ICON) regs.push(ICON); } catch (e2) {}
    regs.forEach(function (reg) {
      for (var k in BOLD) { if (Object.prototype.hasOwnProperty.call(BOLD, k)) reg[k] = BOLD[k]; }
    });
    ELITE.iconRegistries = regs.length;
    ELITE.icons = BOLD;
  }

  /* ══════════════════════════════════════════════════════════════════════════
   * 2 · STYLES
   * --------------------------------------------------------------------------
   * One stylesheet, injected once, ordered LAST in the document so it outranks
   * one-dash.css and the runtime blocks the shell injects. Everything is
   * scoped: `#mTabbar` for the dock, `body.onex-*` / `#C > .onex-hero` for the
   * page heroes, and per-screen prefixes (onex-tv-, onex-mu-, onex-sd-,
   * onex-ch-) so nothing here can restyle a screen it was not written for.
   * ══════════════════════════════════════════════════════════════════════════ */
  function installStyles() {
    if (document.getElementById('onex-css')) return;
    var s = document.createElement('style');
    s.id = 'onex-css';
    s.textContent = [
      ':root{--onex-radius:22px;--onex-ring:0 0 0 3px color-mix(in srgb,var(--accent-t,#5AB0FF) 35%,transparent)}',
      /* One page heading; compact toolbar chrome is not a second hero. */
      'header.top{position:relative;z-index:20;flex-shrink:0;isolation:isolate}',
      'header.top #topGrpR{flex-shrink:0}header.top #topGrpL{min-width:0}',
      'header.top #topTitle{min-width:0;margin:0}',
      '[data-onex-duplicate-title="1"]{display:none!important}',
      'header.top[data-page-heading="1"] #topTitle{display:none!important}',
      '@media(min-width:821px){body:not(.chat-open):not(.chatlist-open) .main{display:flex;flex-direction:column;height:100dvh;overflow:hidden}body:not(.chat-open):not(.chatlist-open) #C{flex:1;min-height:0;overflow:auto}.side-ov:not(.on){display:none!important}}',
      '@media(max-width:430px){header.top #topHomeBtn{display:none!important}header.top #topGrpR{gap:3px!important}header.top .top-btn,header.top .notif-bell{width:36px!important;height:36px!important}header.top #topTitle{font-size:17px!important}}',
      /* Call surface: Microsoft Teams charcoal-obsidian + Native Device Phone layout. */
      '#callOverlay{font-family:"Segoe UI",-apple-system,BlinkMacSystemFont,"Inter",sans-serif;color:#fff}',
      '#callOverlay:not(.onepip) #callStage{background:radial-gradient(ellipse at 50% 22%,rgba(91,95,199,.24),transparent 62%),linear-gradient(180deg,#141418 0%,#0E0E12 65%,#09090C 100%)!important}',
      '#callOverlay:not(.onepip) #callDock{background:transparent!important;border:0!important;max-height:60dvh;overflow:auto;padding:12px 20px calc(26px + env(safe-area-inset-bottom))!important;gap:20px!important}',
      '#callOverlay:not(.onepip) #callWelcome{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;font-size:12px;letter-spacing:1px;color:#C8C8D4}',
      '#callOverlay.oneactive:not(.onevideo):not(.onepip) #callStageInfo{height:100%!important;justify-content:center!important;gap:14px!important;background:none!important}',
      '#callOverlay #callName{font-size:clamp(25px,4vw,36px)!important;font-weight:700!important;letter-spacing:-0.6px;text-align:center;max-width:92%;overflow-wrap:anywhere}',
      '#callOverlay #callAvatar{width:112px!important;height:112px!important;box-shadow:0 0 60px rgba(91,95,199,.28)!important;border:2px solid rgba(123,131,235,.42)!important}',
      '#callOverlay:not(.onepip) #callTabCall{gap:18px!important;flex-wrap:nowrap!important}',
      '#callOverlay .oneCallControl{width:76px!important;height:76px!important;border-radius:50%!important;display:flex!important;align-items:center;justify-content:center;flex-direction:column;gap:7px;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.16);cursor:pointer;flex-shrink:0}',
      '#callOverlay .oneCallControl span{font-size:11px;font-weight:600}',
      '#callOverlay .oneCallControl[aria-pressed="true"]{background:#FFFFFF!important;color:#141418!important;border-color:#FFFFFF!important}',
      '#callOverlay .oneCallControl:disabled{opacity:.4;cursor:not-allowed}',
      '#callOverlay button:focus-visible{outline:3px solid #7B83EB;outline-offset:4px}',
      '#callOverlay #callAccept{background:#237B4B!important;box-shadow:0 8px 24px rgba(35,123,75,.45)!important}#callOverlay #callDecline{background:#C4314B!important;box-shadow:0 8px 24px rgba(196,49,75,.45)!important}',
      '#callOverlay.onepip .oneCallControl span,#callOverlay.onepip #callConference{display:none!important}',
      '@media(max-height:560px){#callOverlay:not(.onepip) #callAvatar{width:60px!important;height:60px!important}#callOverlay:not(.onepip) #callDock{gap:10px!important;padding-top:10px!important;padding-bottom:10px!important}#callOverlay:not(.onepip) #callStageInfo{gap:5px!important}#callOverlay:not(.onepip) #callPinLine,#callOverlay:not(.onepip) #callWelcome{display:none!important}#callOverlay .oneCallControl{width:56px!important;height:56px!important;border-radius:18px!important;gap:2px}#callOverlay #callAccept,#callOverlay #callDecline{width:56px!important;height:56px!important}}',
      /* Recording lives INSIDE the composer and inherits keyboard/dock clearance. */
      '#chatComposer.one-recording>:not(#waRecBar){display:none!important}',
      /* An optional install reminder must never intercept messages or calls. */
      'body.chat-open #pwa-install-banner,body:has(#callOverlay[style*="display: flex"]) #pwa-install-banner,body:has(#callOverlay[style*="display:flex"]) #pwa-install-banner{display:none!important}',
      '.waTop{background:var(--bg2);border-bottom:1px solid var(--bg4)}.waTitle{letter-spacing:-1px}.waRow{transition:background .15s}.waResultCount{padding:10px 18px;color:var(--text3);font-size:11px}',
      '#oneChatHead{gap:8px!important}#oneChatHead>div:last-child{gap:2px!important}',
      '@media(min-width:821px){#chatPage{left:240px!important;width:calc(100% - 240px)!important}#chatComposer{padding-left:max(20px,calc((100% - 850px)/2))!important;padding-right:max(20px,calc((100% - 850px)/2))!important}#chatMsgs{padding-left:max(24px,calc((100% - 850px)/2))!important;padding-right:max(24px,calc((100% - 850px)/2))!important}}',
      /* ── THE DOCK ALWAYS SHOWS ───────────────────────────────────────────
         `!important` beats the chat screen's inline `display:none` (an author
         `!important` rule outranks a plain inline declaration), so ONE rule
         settles every route that used to hide the bar. The bar also sits ABOVE
         the chat overlay (z 9600) instead of behind it. */
      '@media (max-width:820px){',
      /* `#mTabbar#mTabbar` IS DELIBERATE. The app's own hide rule is
         `body.chat-open #mTabbar{display:none !important}` — an !important
         declaration, so the cascade resolves by SPECIFICITY (one class + one
         element beats a bare id), and a plain `#mTabbar{display:flex!important}`
         loses to it. Doubling the id raises this rule’s specificity above the
         hide rule’s, which is the only way to state "the dock is always shown"
         without editing every screen that hides it. */      '#mTabbar#mTabbar{display:flex!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;z-index:9760!important;',
      /* …AND IT IS NEVER COVERED. The updater draws a full-width bar pinned to
         the bottom of the page at z 9998 (above the dock's 9760), so the one
         tab bar the member always needs — home, calls, chat, TV — disappeared
         behind "A newer version of ONE is ready". The floor gap is ONE flat
         number — --one-dock-gap, 8px, the daylight WhatsApp leaves under its
         own dock — and `--onex-lift` adds exactly the height of whatever bar
         is sitting on top of it. Nothing captures or re-derives the base from
         the computed style: that is what used to freeze a safe-area inset into
         the dock's position and leave it 34px off the rim on a notched phone. */
      '  --one-dock-gap:0px;bottom:calc(max(var(--one-dock-gap,0px),env(safe-area-inset-bottom,0px)) + var(--onex-lift,0px))!important}',
      '  body.chat-open #mTabbar#mTabbar,body.chatlist-open #mTabbar#mTabbar,body.side-open #mTabbar#mTabbar{display:flex!important;visibility:visible!important}',
      /* Bigger, bolder glyphs: 26px on a 2.15 stroke reads like the modern
         system bars at arm’s length without changing the bar’s height. */
      '  #mTabbar .one-dock-btn .dk{width:52px;height:31px;border-radius:100px}',
      '  #mTabbar .one-dock-btn .dk svg{width:26px;height:26px;stroke-width:2.15}',
      /* The chosen tab’s twin is a SOLID glyph (iOS language). one-dash.css sets
         fill:none on the dock svg, which silently turned every fill glyph into a
         second outline — the selected tab read as "the same icon, slightly
         thicker" instead of "the icon, chosen". */
      '  #mTabbar .one-dock-btn.active .dk .ic-f svg{fill:currentColor}',
      '  #mTabbar .one-dock-btn span.dl{font-size:10.5px;font-weight:800;letter-spacing:.1px}',
      '  #mTabbar .dock-glass{min-height:64px}',
      /* The chat keeps the composer clear of the bar it can no longer hide. */
      '  body.chat-open #chatComposer{padding-bottom:calc(12px + env(safe-area-inset-bottom))!important}',
      '  body.chat-open #chatMsgs{padding-bottom:6px!important}',
      '  body.chat-open .content{padding-bottom:var(--onex-dock-h,74px)!important}',
      '}',
      /* ── PAGE HERO (Microsoft Teams Fluent 2 header banner) ────────────── */
      '#C > .onex-hero{position:relative;isolation:isolate;overflow:hidden;border-radius:16px;padding:16px 18px 15px;margin-bottom:14px;color:#F5F5F7;',
      '  background:linear-gradient(135deg,var(--onex-h1,#1E1E2E) 0%,var(--onex-h2,#2B2C54) 58%,var(--onex-h3,#464EB8) 130%);',
      '  border:1px solid rgba(123,131,235,.28);box-shadow:0 12px 30px -20px rgba(0,0,0,.62)}',
      '#C > .onex-hero .onex-art{position:absolute;top:-70px;right:-50px;width:210px;height:210px;border-radius:50%;pointer-events:none;',
      '  background:radial-gradient(circle,rgba(255,255,255,.20),transparent 68%);animation:onexBreathe 4.2s ease-in-out infinite}',
      '#C > .onex-hero .onex-row{position:relative;display:flex;align-items:center;gap:13px;flex-wrap:wrap}',
      '#C > .onex-hero .onex-badge{width:50px;height:50px;flex-shrink:0;border-radius:16px;display:flex;align-items:center;justify-content:center;',
      '  background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}',
      '#C > .onex-hero .onex-badge svg{width:26px;height:26px;stroke:#fff;stroke-width:2.15}',
      '#C > .onex-hero h2{margin:0;font-family:"Sora",Inter,sans-serif;font-size:clamp(19px,4vw,24px);font-weight:800;letter-spacing:-.5px;color:#F8FAFC;line-height:1.15}',
      '#C > .onex-hero .onex-sub{margin-top:3px;font-size:12px;line-height:1.45;color:rgba(241,245,249,.80);max-width:58ch}',
      '#C > .onex-hero .onex-chip{display:inline-flex;align-items:center;gap:5px;font-size:9.5px;font-weight:800;letter-spacing:.5px;',
      '  padding:4px 10px;border-radius:100px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.24);color:#F1F5F9}',
      /* Two heroes carry buttons: the shared page hero and the SelfDev hub's own.
         The rules were scoped to the first one only, so the SelfDev hero drew its
         two calls to action as raw white browser buttons. Same look, both homes. */
      '#C > .onex-hero .onex-actions,#C .onex-sd-hero .onex-actions{position:relative;display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}',
      '#C > .onex-hero .onex-act,#C .onex-sd-hero .onex-act{display:inline-flex;align-items:center;gap:7px;border-radius:100px;padding:10px 16px;font-size:12px;font-weight:800;',
      '  font-family:inherit;cursor:pointer;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.26);color:#fff;translate:0px;scale:1;transition:background .2s,scale .12s,transform .12s}',
      '#C > .onex-hero .onex-act:hover,#C .onex-sd-hero .onex-act:hover{background:rgba(255,255,255,.24)}',
      '#C > .onex-hero .onex-act:active,#C .onex-sd-hero .onex-act:active{scale:.97}',
      '#C > .onex-hero .onex-act svg,#C .onex-sd-hero .onex-act svg{width:19px;height:19px;stroke-width:2.1}',
      '#C > .onex-hero .onex-act.onex-primary,#C .onex-sd-hero .onex-act.onex-primary{background:#fff;color:#101838;border-color:transparent}',
      '#C > .onex-contacts-hero h2{display:flex;align-items:center;gap:9px}',
      '#C > .onex-contacts-hero .onex-contact-count{display:inline-flex;align-items:center;justify-content:center;min-width:25px;height:25px;padding:0 8px;border-radius:100px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.3);font:800 12px Inter,sans-serif;letter-spacing:0}',
      '#C > .onex-contacts-hero .onex-actions{gap:8px}',
      '#C > .onex-contacts-hero .onex-act{min-height:42px}',
      '@media(max-width:440px){#C > .onex-contacts-hero{padding:16px 14px 15px}#C > .onex-contacts-hero .onex-row>div:nth-child(2){min-width:0!important}#C > .onex-contacts-hero .onex-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}#C > .onex-contacts-hero .onex-actions .onex-act{justify-content:center;padding:10px 8px;font-size:11px}#C > .onex-contacts-hero .onex-actions .onex-act:last-child:nth-child(odd){grid-column:1/-1}}',
      '#C .onex-sd-hero .onex-chip,#C .onex-sd-hero h2,#C .onex-sd-hero .onex-sd-sub{position:relative}',
      '#C .onex-sd-hero .onex-chip{color:#fff;background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.24)}',
      '@keyframes onexBreathe{0%,100%{transform:scale(1);opacity:.85}50%{transform:scale(1.08);opacity:1}}',
      '@media (prefers-reduced-motion:reduce){#C > .onex-hero .onex-art{animation:none}}',
      /* ── HOME TILES: bigger glyphs, bolder captions ─────────────────────── */
      '.stat .stat-ic svg{width:27px;height:27px;stroke-width:2.05}',
      '.stat .stat-ic{width:46px;height:46px;border-radius:14px}',
      '.stat .stat-v{font-size:15.5px;font-weight:800}',
      /* ── CALLS HERO: Microsoft Teams Phone command card ─────────────────── */
      '.one-calls-action{display:inline-flex!important;align-items:center;justify-content:center;gap:8px;font-size:13px!important;padding:13px 10px!important}',
      '.one-calls-action svg{width:20px;height:20px;stroke-width:2.1}',
      '.one-calls-redial svg{width:19px;height:19px;stroke-width:2.2}',
      '.one-calls-hero{background:linear-gradient(145deg,#1D1E2E 0%,#262742 62%,#333566 125%)!important;border:1px solid rgba(123,131,235,.32)!important;border-radius:16px!important;box-shadow:0 14px 32px -22px rgba(0,0,0,.65)!important}',
      '.one-calls-hero .one-calls-head{gap:12px;flex-wrap:wrap}.one-calls-head>div:first-child{flex:1;min-width:190px}',
      '.onex-callacts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}',
      '.one-calls-hero .one-calls-action{flex-direction:column;min-height:82px;border-radius:14px!important;box-shadow:none!important}',
      '.one-calls-hero .one-calls-cta{background:#5B5FC7!important;color:#FFFFFF!important;border-color:#7B83EB!important}',
      '.one-calls-hero .one-calls-sd{margin-top:14px;background:rgba(16,16,24,.36)!important;border-radius:12px!important}',
      '.one-calls-hero .onex-trustline{gap:6px}.one-calls-hero .onex-trust{font-size:10.5px;padding:5px 8px}',
      '@media(max-width:400px){.one-calls-action{font-size:11px!important;padding:11px 5px!important}.onex-callacts{gap:7px}}',
      /* Explicit Teams studio ink wins over app-wide theme overrides. */
      '#C .ol-livePanel{background:linear-gradient(140deg,#1C1D2E,#292B4A)!important;color:#F5F5F7!important;border:1px solid rgba(123,131,235,.30);box-shadow:0 14px 32px -24px rgba(0,0,0,.65)}',
      '#C .ol-livePanel .ol-liveTitle,#C .ol-livePanel .ol-liveName{color:#F5F5F7!important}',
      '#C .ol-livePanel .ol-liveLede,#C .ol-livePanel .ol-liveSub,#C .ol-livePanel .ol-liveFoot{color:#D2D4E8!important;opacity:1;font-size:12px;line-height:1.6}',
      '#C .ol-livePanel .ol-liveCard{background:#25263B!important;border-color:rgba(123,131,235,.28)!important;color:#F5F5F7!important}',
      '#C .ol-livePanel .ol-liveCta{color:#A6A7DC!important;font-size:11px}',
      '#C .ol-livePanel .ol-liveGlow{opacity:.18}',
      '#C .ol-liveCard:focus-visible,.ch-card:focus-visible{outline:3px solid var(--accent);outline-offset:3px}',
      /* Native-readable liquid glass: solid fallback first, translucent only
         when the browser can actually blur the content behind the panel. */
      'body.onex-family .one-family-wrap{max-width:1040px;margin:auto}',
      'body.onex-family .one-family-cover{height:210px!important;margin:0!important;border-radius:26px!important;background:linear-gradient(130deg,#123B50,#246A77)!important}',
      'body.onex-family .one-family-cover>div:nth-child(2){background:linear-gradient(0deg,rgba(3,18,31,.85),transparent)!important}',
      'body.onex-family .one-family-stats{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px!important;border-radius:20px!important}',
      'body.onex-family .one-family-stats>div{min-width:0;padding:10px 2px!important}',
      'body.onex-family .one-family-tabs{gap:4px;padding:4px;background:var(--card);border:1px solid var(--bg4)!important;border-radius:16px}',
      'body.onex-family .one-family-tabs button{min-height:48px;border-radius:12px;font-weight:800!important;padding:10px 4px!important}',
      'body.onex-family #famFeedList{max-width:760px;margin:auto}',
      'body.onex-social #C{max-width:1100px;margin:auto}',
      'body.onex-social .os-composer,body.onex-social .os-card,body.onex-profile .op-idcard{border-radius:24px;box-shadow:inset 0 1px rgba(255,255,255,.14),0 14px 35px -30px rgba(0,0,0,.5)}',
      'body.onex-social .os-chips{border-bottom:1px solid var(--bg4);margin-bottom:12px;gap:6px}',
      'body.onex-social .os-chip{flex:1;justify-content:center;min-height:44px}',
      'body.onex-social .os-text{font-size:15px;line-height:1.7;overflow-wrap:anywhere}',
      'body.onex-social .os-act{min-height:44px;min-width:44px}.os-media img{cursor:zoom-in}',
      'body.onex-profile .op-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}',
      'body.onex-profile .op-tile{border-radius:14px}body.onex-profile .op-tabs{gap:4px}body.onex-profile .op-tab{min-height:48px}',
      '@supports(backdrop-filter:blur(20px)){body.onex-social .os-composer,body.onex-social .os-card,body.onex-profile .op-idcard,body.onex-family .one-family-stats,.ch-card{background:color-mix(in srgb,var(--card) 88%,transparent)!important;backdrop-filter:blur(20px) saturate(130%);-webkit-backdrop-filter:blur(20px) saturate(130%)}}',
      '@media(prefers-reduced-motion:reduce){.one-calls-hero *,.ol-livePanel *,.ch-card{animation:none!important;transition:none!important}}',
      '@media(prefers-reduced-transparency:reduce){.ch-card,.os-card,.os-composer,.op-idcard{background:var(--card)!important;backdrop-filter:none!important}}',
      /* ── THE PAGE ENDS WHERE THE DOCK BEGINS ──────────────────────────────
         This used to reserve the dock's height plus 30px plus the gesture
         inset — 94px of clearance against a 72px dock — so every page ended in
         a 22px band of empty background above the bar. The clearance is now
         exactly what the dock occupies (--onex-dock-h, published by
         dockHeight(): panel + its 8px daylight), plus the lift while a bar is
         stacked over it. Nothing else adds to it. */
      '@media(max-width:820px){#C:not(:has(#chatPage)){padding-bottom:calc(var(--onex-dock-h,72px) + var(--onex-lift,0px))!important;scroll-padding-bottom:calc(var(--onex-dock-h,72px) + var(--onex-lift,0px))}}',
      '#C{overflow-wrap:break-word}#C input,#C textarea,#C button,#C select{font-family:inherit}',
      /* ── TV + MUSIC SHELVES ─────────────────────────────────────────────── */
      '.onex-shelf{position:relative;margin-bottom:18px}',
      '.onex-shelf-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px}',
      '.onex-shelf-title{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:900;letter-spacing:-.2px;color:var(--text)}',
      '.onex-shelf-title svg{width:18px;height:18px;stroke-width:2.2}',
      '.onex-shelf-sub{font-size:10.5px;color:var(--text3);font-weight:600}',
      '.onex-rail{display:flex;gap:12px;overflow-x:auto;padding:2px 2px 8px;scroll-snap-type:x mandatory;touch-action:manipulation;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
      '@media (prefers-reduced-motion:no-preference){.onex-rail{scroll-behavior:smooth}}',
      '.onex-rail::-webkit-scrollbar{display:none}',
      '.onex-rail > *{scroll-snap-align:start}',
      '.onex-rail.onex-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));overflow:visible}',
      '.ch-card{min-width:176px!important;max-width:176px!important;border-radius:16px!important;translate:0px;scale:1;transition:translate .16s ease,transform .16s ease,box-shadow .16s ease}',
      '.ch-card.ch-card-wide{min-width:242px!important;max-width:242px!important}',
      '.ch-card:hover{translate:0 -3px;box-shadow:0 18px 34px -20px rgba(0,0,0,.6)}',
      '.ch-card > div:first-child{height:118px!important}',
      '.ch-card.ch-card-wide > div:first-child{height:142px!important}',
      '.ch-card .ch-logo{width:88%!important;height:60%!important;max-width:88%!important;max-height:60%!important;object-fit:contain!important;padding:7px 10px;border-radius:12px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);filter:drop-shadow(0 5px 14px rgba(0,0,0,.55))!important}',
      '.ch-card .ch-fav{width:44px!important;height:44px!important;top:4px!important;right:4px!important;font-size:17px!important;backdrop-filter:blur(10px)}',
      '.ch-card-radio > div:first-child{height:172px!important}',
      '.ch-card .ch-hover-now{pointer-events:none}.ch-card:focus-visible .ch-hover-now,.ch-card:focus-within .ch-hover-now{opacity:1!important}',
      '@media (hover:none){.ch-card:not(.ch-card-radio) .ch-hover-now{opacity:1!important;background:linear-gradient(0deg,rgba(3,7,18,.88),rgba(3,7,18,.18) 52%,transparent)!important}}',
      '.ch-card .ch-name{font-size:12.5px;font-weight:800}',
      '@media (min-width:821px){',
      '  .ch-card{min-width:224px!important;max-width:224px!important}',
      '  .ch-card.ch-card-wide{min-width:292px!important;max-width:292px!important}',
      '  .ch-card > div:first-child{height:132px!important}.ch-card.ch-card-wide > div:first-child{height:166px!important}.ch-card-radio > div:first-child{height:206px!important}',
      '}',
      /* ── SELFDEV (topics catalogue) ─────────────────────────────────────── */
      '.onex-sd-hero{position:relative;overflow:hidden;border-radius:26px;padding:22px;margin-bottom:16px;color:#fff;',
      '  background:linear-gradient(135deg,#101A3E 0%,#1E2A72 52%,#0E6B7A 120%);box-shadow:0 24px 58px -26px rgba(6,14,40,.75)}',
      '.onex-sd-hero h2{margin:0;font-family:"Sora",Inter,sans-serif;font-size:clamp(22px,5vw,30px);font-weight:800;letter-spacing:-.7px}',
      '.onex-sd-hero .onex-sd-sub{font-size:12.5px;color:rgba(255,255,255,.8);margin-top:5px;max-width:60ch;line-height:1.5}',
      '.onex-sd-stats{position:relative;display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}',
      '.onex-sd-stat{background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.22);border-radius:16px;padding:10px 14px;min-width:104px}',
      '.onex-sd-stat b{display:block;font-size:19px;font-weight:900;letter-spacing:-.4px}',
      '.onex-sd-stat span{font-size:10px;text-transform:uppercase;letter-spacing:.9px;opacity:.82;font-weight:800}',
      '.onex-sd-tools{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 14px}',
      '.onex-sd-search{flex:1;min-width:190px;display:flex;align-items:center;gap:9px;background:var(--bg3);border:1px solid var(--line-2,var(--bg4));border-radius:100px;padding:9px 15px}',
      '.onex-sd-search svg{width:19px;height:19px;stroke-width:2.1;color:var(--text3);flex-shrink:0}',
      '.onex-sd-search input{flex:1;min-width:0;border:none;background:transparent;outline:none;font-family:inherit;font-size:13.5px;color:var(--text)}',
      '.onex-sd-sortwrap{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}',
      '.onex-sd-sortwrap::-webkit-scrollbar{display:none}',
      '.onex-chip{flex-shrink:0;border-radius:100px;border:1px solid var(--line-2,var(--bg4));background:var(--raise-3,var(--bg3));color:var(--text2);',
      '  font-size:12px;font-weight:800;font-family:inherit;padding:9px 15px;cursor:pointer;display:inline-flex;align-items:center;gap:7px;transition:background .18s,color .18s}',
      '.onex-chip svg{width:16px;height:16px;stroke-width:2.2}',
      '.onex-chip.on{background:var(--accent);border-color:transparent;color:#fff}',
      '.onex-chip.onex-ghost:not(.on){background:transparent}',
      '.onex-sd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(268px,1fr));gap:14px}',
      '@media (max-width:640px){.onex-sd-grid{grid-template-columns:1fr}}',
      '.onex-course{position:relative;display:flex;flex-direction:column;border-radius:22px;overflow:hidden;background:var(--card);',
      '  border:1px solid var(--line-2,var(--bg4));box-shadow:0 16px 34px -26px rgba(0,0,0,.7)}',
      '.onex-course-cover{position:relative;padding:16px 16px 14px;color:#fff;min-height:104px;display:flex;flex-direction:column;justify-content:space-between}',
      '.onex-course-cover .onex-cover-glyph{position:absolute;right:10px;bottom:-10px;opacity:.22}',
      '.onex-course-cover .onex-cover-glyph svg{width:84px;height:84px;stroke:#fff;stroke-width:1.6}',
      '.onex-course-cover h3{position:relative;margin:0;font-family:"Sora",Inter,sans-serif;font-size:16.5px;font-weight:800;letter-spacing:-.3px;line-height:1.22;max-width:80%}',
      '.onex-course-meta{position:relative;display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
      '.onex-tag{display:inline-flex;align-items:center;gap:5px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.24);border-radius:100px;',
      '  padding:4px 10px;font-size:10.5px;font-weight:800;letter-spacing:.3px;color:#fff;backdrop-filter:blur(4px)}',
      '.onex-course-body{padding:13px 15px 14px;display:flex;flex-direction:column;gap:11px;flex:1}',
      '.onex-course-desc{font-size:12.5px;line-height:1.55;color:var(--text2)}',
      '.onex-lessons{display:flex;flex-direction:column;gap:7px;max-height:220px;overflow-y:auto;overscroll-behavior:contain;padding-right:2px}',
      '.onex-lesson{display:flex;align-items:center;gap:10px;text-align:left;border:1px solid transparent;background:var(--raise-2,var(--bg3));border-radius:13px;padding:9px 11px;cursor:pointer;font-family:inherit;width:100%}',
      '.onex-lesson:hover{border-color:var(--accent-t)}',
      '.onex-lesson .onex-n{width:24px;height:24px;flex-shrink:0;border-radius:50%;background:var(--raise-5,var(--bg4));color:var(--text2);font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;line-height:1}',
      '.onex-lesson.done .onex-n{background:var(--green,#12B981);color:#fff}',
      '.onex-lesson-t{flex:1;min-width:0;font-size:12.5px;font-weight:700;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.onex-lesson.done .onex-lesson-t{color:var(--text3)}',
      '.onex-lesson-m{font-size:10.5px;font-weight:800;color:var(--text3);flex-shrink:0}',
      '.onex-course-foot{display:flex;gap:9px;align-items:center;flex-wrap:wrap}',
      '.onex-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:100px;border:none;padding:11px 18px;font-size:12.5px;font-weight:800;font-family:inherit;cursor:pointer;background:var(--accent);color:#fff}',
      '.onex-btn svg{width:18px;height:18px;stroke-width:2.2}',
      '.onex-btn.onex-outline{background:transparent;border:1px solid var(--line-2,var(--bg4));color:var(--text)}',
      '.onex-next{display:flex;align-items:center;gap:16px;flex-wrap:wrap;border:1px solid var(--line-2,var(--bg4));background:var(--card);border-radius:20px;padding:18px;margin-bottom:16px}',
      '.onex-next-copy{flex:1;min-width:180px;font-size:13px;line-height:1.5;color:var(--text2)}',
      '.onex-next-copy b{display:block;font-size:16px;color:var(--text);margin-bottom:4px}',
      '.onex-sd button:focus-visible,.onex-sd-sheet button:focus-visible{outline:3px solid var(--accent-t);outline-offset:3px}',
      '#C .onex-sd-hero .onex-act{min-height:44px}',
      '#C .onex-sd-sortwrap .onex-chip{min-height:44px}',
      '#C .onex-lesson{min-height:44px}',
      '#C .onex-sd-search:focus-within{outline:2px solid var(--accent-t);outline-offset:2px}',
      '#C .onex-course-desc{font-size:14px;line-height:1.65}',
      '.onex-progress{height:6px;border-radius:100px;background:var(--raise-4,var(--bg4));overflow:hidden;flex:1;min-width:90px}',
      '.onex-progress i{display:block;height:100%;border-radius:100px;background:linear-gradient(90deg,#22D3EE,#7C6CF6)}',
      /* ── CHAT POLISH ────────────────────────────────────────────────────── */
      '#chatMsgs .onex-bub{border-radius:20px!important}',
      '#chatMsgs .onex-out .onex-bub{background:linear-gradient(135deg,#0A7D5F,#12A67A)!important;color:#fff}',
      '#chatMsgs .onex-in .onex-bub{background:var(--card)!important}',
      '#chatMsgs .onex-day > div{font-size:10.5px!important;font-weight:800!important;letter-spacing:.7px!important;text-transform:uppercase;padding:6px 15px!important}',
      '#chatComposer button svg{width:23px;height:23px;stroke-width:2.15}',
      '#chatComposer textarea{font-size:16px!important}',
      '#chatComposer > div:last-child button{border-radius:15px!important}',
      '#oneChatHead #oneChatName{font-size:17px!important}',
      '.onex-chat-fab{position:absolute;right:14px;bottom:14px;width:44px;height:44px;border-radius:50%;border:1px solid var(--line-2,var(--bg4));',
      '  background:var(--card);color:var(--text);display:none;align-items:center;justify-content:center;cursor:pointer;z-index:6;box-shadow:0 12px 26px -14px rgba(0,0,0,.7)}',
      '.onex-chat-fab svg{width:21px;height:21px;stroke-width:2.2}',
      '.onex-chat-fab.on{display:flex}',
      /* ── TV: sticky bar, stage chrome, now-strip ─────────────────────────── */
      '.onex-tv-bar{position:sticky;top:0;z-index:40;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;',
      '  padding:9px 12px;margin:0 -4px 14px;border-radius:18px;background:color-mix(in srgb,var(--bg) 82%,transparent);',
      '  backdrop-filter:blur(14px) saturate(150%);-webkit-backdrop-filter:blur(14px) saturate(150%);border:1px solid var(--line-2,var(--bg4))}',
      '.onex-stage{border-radius:20px!important;box-shadow:0 26px 60px -30px rgba(0,0,0,.85);border:1px solid var(--line-2,var(--bg4))}',
      '.onex-nowstrip{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:var(--bg3);border:1px solid var(--line-2,var(--bg4));border-radius:16px;',
      '  padding:11px 14px;margin:-6px 0 16px}',
      '.onex-nowstrip svg{width:18px;height:18px;stroke-width:2.15;color:var(--accent-t)}',
      '.onex-nowstrip-name{flex:1;min-width:120px;font-size:14px;font-weight:800;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.onex-nowstrip-tag{background:rgba(229,9,20,.95);color:#fff;font-size:9.5px;font-weight:900;letter-spacing:1px;padding:3px 9px;border-radius:100px}',
      '.ch-arrow{width:30px!important;height:30px!important;border-radius:50%!important}',
      /* ── MUSIC: sorting rail + sticky mini player above the dock ─────────── */
      '.onex-mu-sort{position:sticky;top:0;z-index:40;display:flex;gap:8px;align-items:center;overflow-x:auto;scrollbar-width:none;',
      '  padding:9px 12px;margin:0 -4px 14px;border-radius:18px;background:color-mix(in srgb,var(--bg) 82%,transparent);',
      '  backdrop-filter:blur(14px) saturate(150%);-webkit-backdrop-filter:blur(14px) saturate(150%);border:1px solid var(--line-2,var(--bg4))}',
      '.onex-mu-sort::-webkit-scrollbar{display:none}',
      '.onex-mu-sortlabel{flex-shrink:0;font-size:10.5px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3)}',
      /* Shelf titles are vector-first everywhere the elite layer tags a rail:
         the glyph is drawn, the words keep their weight and size. */
      '.onex-shelf-title svg{width:19px;height:19px;stroke-width:2.25;color:var(--accent-t);flex-shrink:0}',
      '#oneMini{z-index:9770!important;border-radius:18px!important;border:1px solid var(--line-2,rgba(255,255,255,.16))!important}',
      '@media (max-width:820px){#oneMini{bottom:calc(var(--onex-dock-h,74px) + 14px + var(--onex-lift,0px))!important;max-width:calc(100vw - 28px)!important}}',
      /* ── MUSIC: the station finder (Spotify's search, same job) ──────────── */
      '.onex-mu-find{position:relative;display:flex;align-items:center;gap:10px;background:var(--bg3);border:1px solid var(--line-2,var(--bg4));',
      '  border-radius:100px;padding:11px 16px;margin:0 0 14px}',
      '.onex-mu-find svg{width:20px;height:20px;stroke-width:2.25;color:var(--text3);flex-shrink:0}',
      '.onex-mu-find input{flex:1;min-width:0;border:none;background:transparent;outline:none;font-family:inherit;font-size:14px;color:var(--text)}',
      '.onex-mu-find .onex-mu-clear{width:30px;height:30px;flex-shrink:0;border-radius:50%;border:none;background:var(--raise-4,var(--bg4));color:var(--text2);',
      '  cursor:pointer;display:none;align-items:center;justify-content:center}',
      '.onex-mu-find .onex-mu-clear svg{width:16px;height:16px;stroke-width:2.4;color:inherit}',
      '.onex-mu-find.on .onex-mu-clear{display:flex}',
      '.onex-mu-found{font-size:11.5px;font-weight:800;color:var(--text3);margin:-6px 0 12px}',
      '.onex-hid{display:none!important}',
      '.onex-mu-empty{background:var(--bg3);border:1px solid var(--line-2,var(--bg4));border-radius:22px;padding:30px 22px;text-align:center;color:var(--text3)}',
      '.onex-mu-empty b{display:block;color:var(--text);font-size:15px;font-weight:800;margin:10px 0 4px}',
      '.onex-mu-empty svg{width:34px;height:34px;stroke-width:1.9;color:var(--accent-t)}',
      /* ── CALLS: trust chips under the quick actions ──────────────────────── */
      '.onex-trustline{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;position:relative}',
      '.onex-trust{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);border-radius:100px;',
      '  padding:6px 12px;font-size:11px;font-weight:700;color:rgba(255,255,255,.92)}',
      '.onex-trust svg{width:15px;height:15px;stroke-width:2.2;stroke:#fff}',
      '.one-calls-hero .stat,.one-calls-hero .onex-sd-stat{background:rgba(255,255,255,.12)!important;border:1px solid rgba(255,255,255,.2)!important}',
      /* ── SELFDEV: the topics hub ─────────────────────────────────────────── */
      '.onex-sd-topic{display:flex;gap:13px;align-items:center;background:var(--card);border:1px solid var(--line-2,var(--bg4));border-radius:20px;padding:13px;cursor:pointer;',
      '  text-align:left;font-family:inherit;width:100%;box-shadow:0 14px 30px -26px rgba(0,0,0,.7)}',
      '.onex-sd-topic:hover{border-color:var(--accent-t)}',
      '.onex-sd-topic-cover{width:58px;height:58px;flex-shrink:0;border-radius:16px;display:flex;align-items:center;justify-content:center;color:#fff}',
      '.onex-sd-topic-cover svg{width:28px;height:28px;stroke:#fff;stroke-width:2.1}',
      '.onex-sd-topic-t{font-size:14.5px;font-weight:800;color:var(--text);letter-spacing:-.2px}',
      '.onex-sd-topic-m{font-size:11.5px;color:var(--text3);margin-top:3px}',
      '.onex-sd-sheet{position:fixed;inset:0;z-index:9800;background:rgba(6,10,22,.62);display:flex;align-items:flex-end;justify-content:center;padding:0;backdrop-filter:blur(3px)}',
      '@media (min-width:721px){.onex-sd-sheet{align-items:center;padding:24px}}',
      '.onex-sd-sheetcard{width:100%;max-width:640px;max-height:88vh;overflow-y:auto;background:var(--bg2,#12182E);border:1px solid var(--line-2,var(--bg4));',
      '  border-radius:26px 26px 0 0;padding:20px 18px calc(22px + env(safe-area-inset-bottom))}',
      '@media (min-width:721px){.onex-sd-sheetcard{border-radius:26px;padding-bottom:22px}}',
      '.onex-sd-sheethead{display:flex;align-items:flex-start;gap:12px;margin-bottom:14px}',
      '.onex-sd-sheethead h3{margin:0;font-family:"Sora",Inter,sans-serif;font-size:19px;font-weight:800;color:var(--text);letter-spacing:-.3px}',
      '.onex-sd-x{width:38px;height:38px;flex-shrink:0;border-radius:50%;border:1px solid var(--line-2,var(--bg4));background:transparent;color:var(--text);cursor:pointer;display:flex;align-items:center;justify-content:center}',
      '.onex-sd-x svg{width:18px;height:18px;stroke-width:2.3}',
    ].join('\n');
    s.textContent += `
      .one-workspace{display:grid;grid-template-columns:minmax(0,1fr);gap:24px;width:100%;align-items:start}
      .one-workspace-source,.one-workspace-main{min-width:0;width:100%;max-width:none!important}
      .one-workspace-rail{display:grid;gap:16px;min-width:0}
      .one-workspace-card{padding:22px;border:1px solid var(--bg4);border-radius:24px;background:var(--card);overflow:hidden}
      .one-workspace-card h3{font-size:16px;margin-bottom:8px;letter-spacing:-.3px}
      .one-workspace-card p{font-size:13px;line-height:1.7;color:var(--text2);margin-bottom:16px}
      .one-workspace-actions{display:grid;gap:8px}.one-workspace-actions button{display:flex;align-items:center;gap:10px;text-align:left;padding:12px;border-radius:14px;border:1px solid var(--bg4);background:var(--bg3);color:var(--text);font:600 13px inherit;cursor:pointer;min-height:44px}
      .one-workspace-actions button:hover{border-color:var(--accent)}
      .one-workspace-actions button:focus-visible,.one-sos-category:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
      body:is(.onex-social,.onex-profile,.onex-one-pro,.onex-one-network,.onex-one-sos,.onex-one-intel,.onex-ai) #C{width:100%;max-width:none!important;margin:0!important;padding-inline:clamp(16px,3vw,48px)}
      .one-workspace-main .op-wrap{max-width:none!important}.one-workspace-main .op-cover{margin:0!important;border-radius:26px}.one-workspace [hidden]{display:none!important}
      .one-intel-filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}.one-intel-filters [aria-pressed=true]{background:var(--accent);color:#fff}
      .one-sos-category[aria-pressed=true]{outline:2px solid var(--accent);outline-offset:2px}
      .one-workspace #aiMsgs{max-height:60dvh!important;min-height:280px}.one-workspace #aiInputWrap{min-width:0}.one-workspace #aiInput{width:0;min-width:0}
      @media(min-width:1100px){.one-workspace{grid-template-columns:minmax(0,1fr) minmax(240px,300px)}.one-workspace-rail{position:sticky;top:16px}.one-workspace .one-pro-source,.one-workspace .one-intel-source{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.one-pro-source>.card:first-child,.one-intel-source>.card:first-child,.one-intel-filters,.one-pro-source>.card:last-child,.one-intel-source>.card:last-child{grid-column:1/-1}.one-workspace-source>.card{margin-bottom:0!important}}
      @media(max-width:1099px) and (min-width:821px){.one-workspace-rail{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:820px){.one-workspace{gap:16px}.one-workspace-rail{grid-template-columns:1fr}.one-workspace-card{padding:18px}.one-workspace-source .card{overflow-wrap:anywhere}.one-workspace-source input,.one-workspace-source select{max-width:100%}}
      .one-calls-hero.one-calls-studio{background:none!important;box-shadow:none!important;border:0;padding:0!important;overflow:visible;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(250px,.75fr);gap:16px}
      .one-call-story{position:relative;padding:32px;border-radius:30px;background:radial-gradient(ellipse at 90% 0%,#346b78,transparent 65%),linear-gradient(130deg,#0e2333,#162c49);color:#fff;overflow:hidden;grid-row:span 2;display:flex;flex-direction:column;justify-content:space-between;gap:28px;min-height:360px;border:1px solid #527285}
      .one-call-story:after{content:'';width:220px;height:220px;border-radius:50%;border:1px solid #ffffff18;position:absolute;right:-70px;top:70px;box-shadow:0 0 0 40px #ffffff06,0 0 0 80px #ffffff03;pointer-events:none}
      .one-call-story .one-calls-title{font-size:20px!important;letter-spacing:-.4px!important;font-weight:800!important;opacity:.94}.one-call-story h3{font-family:'Sora','Inter',-apple-system,sans-serif;font-size:clamp(29px,3.4vw,42px);line-height:1.14;font-weight:700;max-width:430px;letter-spacing:-1.2px}
      .one-call-eyebrow{font-size:9.5px;letter-spacing:1.7px;font-weight:800;text-transform:uppercase;color:#a8e0db;margin-bottom:14px}.one-call-caption{color:#c3d8e1;font-size:12.5px;line-height:1.6;max-width:440px;margin-top:12px}
      .one-calls-studio .onex-callacts{display:grid;grid-template-columns:1fr;gap:10px}
      .one-calls-studio .one-calls-action{display:grid!important;grid-template-columns:40px minmax(0,1fr) 24px;align-items:center;text-align:left;gap:12px;padding:18px 20px!important;min-height:88px;background:var(--card)!important;color:var(--text)!important;border:1px solid var(--bg4)!important;border-radius:22px;font-family:inherit;cursor:pointer;box-shadow:none!important}
      .one-calls-studio .one-calls-cta{background:#d9efec!important;color:#103d3b!important}.one-call-action-text b{display:block;font-size:15px}.one-call-action-text small{display:block;font-size:11.5px;margin-top:5px;opacity:.75;line-height:1.4}
      .one-calls-studio .one-calls-sd{margin:0!important;background:var(--card)!important;color:var(--text);border:1px solid var(--bg4);padding:20px!important;border-radius:24px;min-width:0}.one-calls-studio .one-calls-sd h3{font-size:13px;margin-bottom:14px}.one-call-speed-list{display:flex;gap:14px;overflow-x:auto}.one-call-speed{min-width:64px;background:none;border:0;color:var(--text);font:600 12px inherit;cursor:pointer}.one-call-speed span{display:grid;place-items:center;width:52px;height:52px;border-radius:18px;background:var(--grad1);color:#fff;margin:auto auto 8px}.one-call-speed b{display:block;max-width:72px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .one-calls-studio .onex-trustline{flex-wrap:wrap}.one-calls-studio .onex-trust{color:#ecf8f8;background:#ffffff12;border-color:#ffffff30}
      @media(max-width:1000px){.one-calls-hero.one-calls-studio{grid-template-columns:1fr}.one-call-story{grid-row:auto;min-height:300px;padding:24px}.one-calls-studio .onex-callacts{grid-template-columns:repeat(3,minmax(0,1fr))}.one-calls-studio .one-calls-action{grid-template-columns:1fr;text-align:center;justify-items:center;gap:9px;padding:16px 10px!important}.one-call-action-arrow{display:none}}
      @media(max-width:430px){.one-calls-studio .onex-callacts{grid-template-columns:1fr}.one-calls-studio .one-calls-action{grid-template-columns:32px minmax(0,1fr) 18px;text-align:left;justify-items:start;min-height:76px;padding:16px!important}.one-call-action-arrow{display:block}.one-call-story{padding:22px;min-height:300px}.one-call-story h3{font-size:29px}.one-call-caption{font-size:11.5px;line-height:1.55}}
    `;
    document.head.appendChild(s);
  }

  /* ══════════════════════════════════════════════════════════════════════════
   * 3 · THE DOCK — always visible, always in place
   * ══════════════════════════════════════════════════════════════════════════ */
  function dockHeight() {
    var bar = document.getElementById('mTabbar');
    if (!bar) return 0;
    var h = 0, daylight = 0;
    try {
      var dcs = getComputedStyle(bar);
      if (dcs.display === 'none' || dcs.visibility === 'hidden') return ELITE.dockH || 64;
      var panel = bar.querySelector('.dock-glass') || bar;
      h = Math.round(panel.getBoundingClientRect().height) || 0;
      var b = parseFloat(dcs.bottom);
      var lift = Math.round(ELITE.liftNow || 0);
      if (isFinite(b) && b >= 0) daylight = Math.max(0, Math.round(b) - lift);
    } catch (e) {}
    if (!h) h = 64;
    /* ── ONE NUMBER FOR "EVERYTHING THE DOCK OCCUPIES" ─────────────────────
       The panel's height PLUS its unlifted floor gap (0px on non-notched
       screens, safe-area-inset-bottom on notched phones). Subtracting liftNow
       ensures `#C`'s `calc(var(--onex-dock-h) + var(--onex-lift))` never
       double-counts a temporary lift. */
    var clearance = h + daylight;
    try {
      document.documentElement.style.setProperty('--onex-dock-h', clearance + 'px');
      document.documentElement.style.setProperty('--one-dock-h', clearance + 'px');
    } catch (e2) {}
    ELITE.dockH = clearance;
    return clearance;
  }
  function enforceDock() {
    var bar = document.getElementById('mTabbar');
    if (!bar) return 0;
    /* Keep this normalization limited to phones/tablets: desktop intentionally
       uses the sidebar navigation and hides the bottom bar. */
    if (window.matchMedia && !window.matchMedia('(max-width:820px)').matches) return 0;
    /* The chat screen writes display:none onto the bar itself (inline). An
       author !important rule outranks that, but the FLAG is left behind, so
       clear it too: one owner for the dock's visibility or the next route
       change re-hides it for a frame. */
    try {
      if (bar.dataset.chatHidden) delete bar.dataset.chatHidden;
      if (document.body.classList.contains('chat-open')) { /* keep the bar, drop the flag */ }
    } catch (e) {}
    var h = dockHeight();
    dockLift();
    return h;
  }
  function watchDock() {
    enforceDock();
    window.addEventListener('resize', function () { enforceDock(); }, { passive: true });
    window.addEventListener('orientationchange', function () { setTimeout(enforceDock, 250); }, { passive: true });
    /* mobileShell runs before the late-loaded Elite stylesheet; retry once the
       DOMContentLoaded/defer scripts have all created the dock. */
    document.addEventListener('DOMContentLoaded', function () { setTimeout(enforceDock, 0); }, { once: true });
    /* Some routes hide the bar by writing an inline style AFTER the paint (the
       chat does exactly that): watch the bar's own attributes so the flag is
       cleared the moment anyone sets it, without polling. */
    try {
      var bar = document.getElementById('mTabbar');
      if (bar && window.MutationObserver) {
        var seen = false;
        new MutationObserver(function () {
          if (seen) return;
          seen = true;
          setTimeout(function () { seen = false; enforceDock(); }, 30);
        }).observe(bar, { attributes: true, attributeFilter: ['style', 'class', 'data-chat-hidden'] });
      }
    } catch (e) {}
  }

  /* ── THE DOCK IS NEVER COVERED ─────────────────────────────────────────────
     "Make the dock always visible in its position" is not satisfied by
     `display:flex` alone: the updater pins a full-width bar to the bottom of
     the page at z 9998 and the dock lives at z 9760, so the bar sat ON TOP of
     the four tabs. Rather than hunt for the ids of every floating bar this app
     can grow (the updater, sheets, banners), the dock asks the POINTER: a
     hit-test at the dock's own footprint returns the dock when the dock is the
     thing on screen, and the coverer when it is not. That is O(1), needs no
     registry, and cannot be fooled by a new overlay nobody told us about. */
  ELITE.covers = [];
  function dockCover() {
    var bar = document.getElementById('mTabbar');
    if (!bar || !bar.getBoundingClientRect) return null;
    var br = bar.getBoundingClientRect();
    if (!br.height || !br.width) return null;
    /* Test the UNLIFTED footprint: once the bar has been raised, a hit-test at
       its new position would come back clean, the lift would fall to zero and
       the dock would drop straight back under the overlay — a flicker loop. */
    var liftNow = Math.round(ELITE.liftNow || 0);
    var x = Math.round(Math.max(4, Math.min(window.innerWidth - 4, br.left + br.width / 2)));
    var y = Math.round(br.bottom + liftNow - 6);
    if (y >= window.innerHeight) y = window.innerHeight - 2;
    var el = null;
    try { el = document.elementFromPoint(x, y); } catch (e) { return null; }
    if (!el || el === bar || bar.contains(el)) return null;
    var page = host();
    /* Walk up to the FLOATING ancestor: the element under the pointer is a
       paragraph inside the bar, and it is the bar that covers the dock. */
    var node = el, guard = 0;
    while (node && node !== document.body && guard++ < 14) {
      var cs = null;
      try { cs = getComputedStyle(node); } catch (e2) { cs = null; }
      if (cs && (cs.position === 'fixed' || cs.position === 'absolute') && cs.display !== 'none' && Number(cs.opacity) > 0) {
        var cr = node.getBoundingClientRect();
        /* A COVER is a floating BAR pinned to the bottom edge: it must sit on
           the viewport's bottom, be bar-shaped rather than the height of the
           page, and not be an ancestor of the screen itself (the app's own
           full-bleed layout wrapper is fixed too — lifting for it would push
           the dock into the middle of the display). */
        var pinned = Math.abs(cr.bottom - window.innerHeight) < 8;
        var barshaped = cr.height > 12 && cr.height <= 200;
        if (pinned && barshaped && !(page && node.contains(page))) return node;
        return null;
      }
      node = node.parentElement;
    }
    return null;
  }
  function dockLift() {
    var bar = document.getElementById('mTabbar');
    var root = document.documentElement;
    if (!bar) { root.style.setProperty('--onex-lift', '0px'); ELITE.liftNow = 0; return 0; }
    /* NO BASE IS CAPTURED ANY MORE. The CSS owns the floor gap outright (8px,
       --one-dock-gap), so there is nothing here to read back and freeze: the
       old capture took whatever `bottom` resolved to at boot and published it
       as --onex-dock-base, which on a notched phone was the 34px gesture inset
       rather than the 8px design — the dock then lived 34px off the rim for the
       rest of the session, on every page, and came back to that same wrong
       place after every navigation. The only thing left worth moving the dock
       for is a bar that is genuinely ON TOP of it. */
    var cover = dockCover();
    var lift = 0;
    if (cover) {
      var cr = cover.getBoundingClientRect();
      var br = bar.getBoundingClientRect();
      var liftNow = Math.round(ELITE.liftNow || 0);
      /* The UNLIFTED dock against the cover: only the covered part counts, plus
         the small gap members expect between two stacked bars. */
      var top = br.top + liftNow, bottom = br.bottom + liftNow;
      var overlap = Math.max(0, Math.min(bottom, cr.bottom) - Math.max(top, cr.top));
      if (overlap > 1) lift = Math.round(Math.min(160, overlap + 8));
    }
    ELITE.covers = cover ? [tabName(cover)] : [];
    var now = Math.round(ELITE.liftNow || 0);
    if (lift !== now) { root.style.setProperty('--onex-lift', lift + 'px'); ELITE.liftNow = lift; }
    return lift;
  }
  function tabName(el) {
    try { return ((el.id ? '#' + el.id : '') + (el.className ? '.' + String(el.className).split(' ')[0] : '')) || el.tagName; } catch (e) { return 'overlay'; }
  }
  /* A floating bar can arrive without touching #C at all (the updater appends
     to <body>), so the overlays are watched where they live: the direct
     children of body, plus a slow tick for the ones that only change style. */
  function watchOverlays() {
    try {
      if (window.MutationObserver && document.body) {
        new MutationObserver(function () { dockLift(); }).observe(document.body, {
          childList: true, subtree: false, attributes: true, attributeFilter: ['style', 'class', 'hidden']
        });
      }
    } catch (e) {}
    setInterval(dockLift, 1500);
  }

  /* ══════════════════════════════════════════════════════════════════════════
   * 4 · PAGE HEROES — "enhance the call page hero and all other pages"
   * --------------------------------------------------------------------------
   * A route table, not a screen rewrite. Each entry names the page's identity
   * line, its glyph and up to three next actions that call the app's own
   * routes — so a page that never had a header now tells the member where they
   * are and what the obvious next tap is.
   * ══════════════════════════════════════════════════════════════════════════ */
  var PAGES = {
    home: null, /* the dashboard draws its own hero — never double it */
    tasks: { glyph: 'check', sub: 'Everything you committed to, in one list — and the next thing to tick off.', h: ['#123A2E', '#1B6B4F', '#0FA47A'],
      acts: [['Add a task', 'check', "oneNewTask&&oneNewTask()"], ['Calendar', 'calendar', "show('calendar')"]] },
    calendar: { glyph: 'calendar', sub: 'Your time, in one place — events, reminders and the day ahead.', h: ['#1B1740', '#3B2E8C', '#7C4DFF'],
      acts: [['New event', 'calendar', "oneNewEvent&&oneNewEvent()"], ['Tasks', 'check', "show('tasks')"]] },
    journal: { glyph: 'sparkles', sub: 'A private page for the day — write it down, keep the thread.', h: ['#241436', '#4A2560', '#7E3F9E'],
      acts: [['Write today', 'sparkles', "oneNewJournal&&oneNewJournal()"], ['Insights', 'globe', "show('one-intel')"]] },
    passport: { glyph: 'shield', sub: 'Your identity, credentials and verification — in one card.', h: ['#101C3E', '#1E3A8A', '#0EA5E9'],
      acts: [['Share PIN', 'send', "oneSharePin&&oneSharePin()"], ['Verification', 'shield', "show('one-identity')"]] },
    contacts: { glyph: 'users', title: 'Contacts', eyebrow: 'YOUR PEOPLE', sub: 'Find your circle, start a conversation or invite someone to ONE.', h: ['#0F2A3A', '#155E75', '#06B6D4'],
      acts: [['New contact', 'plus', "openCreateContact&&openCreateContact()", true], ['Invite', 'send', "openInviteContacts&&openInviteContacts()"], ['People search', 'search', "show('people')"]] },
    calls: { glyph: 'phone', title: 'ONE Teams Phone', sub: 'Free E2EE HD calling, WhatsApp active routing, direct local/intl dialpad & auto-record.', h: ['#171A3A', '#232A6B', '#4A3AA8'],
      acts: [['Direct Dialpad', 'phone', "voipDialerOpen&&voipDialerOpen()", true], ['ONE HD Call', 'phone', "openCallPicker&&openCallPicker('audio')"], ['Video Call', 'video', "openCallPicker&&openCallPicker('video')"], ['Contacts', 'users', "show('contacts')"]] },
    pinping: { glyph: 'chat', sub: 'PIN Messages — private threads, media, live translate and disappearing notes.', h: ['#0E2E24', '#128C7E', '#25D366'],
      acts: [['New chat', 'chat', "openNewPinChat&&openNewPinChat()"], ['Calls', 'phone', "show('calls')"]] },
    tv: { glyph: 'tv', sub: 'Live channels, genres and world TV — tuned in seconds.', h: ['#161022', '#3B0A28', '#8E1E4B'],
      acts: [['ONE Music', 'music', "ONE_FEATURES&&ONE_FEATURES.tvSetMode&&ONE_FEATURES.tvSetMode('radio')"], ['Favourites', 'star', "show('downloads')"]] },
    radio: { glyph: 'music', sub: 'Stations, moods and world radio — it keeps playing while you browse.', h: ['#0B2E1C', '#12703F', '#1DB954'],
      acts: [['Live TV', 'tv', "ONE_FEATURES&&ONE_FEATURES.tvSetMode&&ONE_FEATURES.tvSetMode('tv')"], ['Sound Boost', 'music', "show('soundboost')"]] },
    money: { glyph: 'wallet', sub: 'Balances, requests and transfers — your money, without the noise.', h: ['#1B2410', '#3F5A16', '#84CC16'],
      acts: [['Send money', 'send', "openSendMoney&&openSendMoney()"], ['Top up', 'wallet', "renderCheckout&&renderCheckout()"]] },
    email: { glyph: 'send', sub: 'Your ONE address — mail that arrives with your identity attached.', h: ['#101A3A', '#1D4ED8', '#38BDF8'],
      acts: [['Compose', 'send', "oneComposeMail&&oneComposeMail()"]] },
    'one-jobs': { glyph: 'building', sub: 'Roles, applications and employer signals — with your Passport attached.', h: ['#12203A', '#1E3A8A', '#6366F1'],
      acts: [['Tracked jobs', 'check', "show('one-jobs-tracked')"], ['CV / Pro profile', 'profile', "show('one-pro')"]] },
    'one-courses': { glyph: 'building', sub: 'Skills that pay — courses, live classrooms and paid training routes.', h: ['#1A1233', '#4C1D95', '#A855F7'],
      acts: [['ONE SelfDev', 'sparkles', "show('one-academy-smalltalk')"], ['Academy', 'building', "ONE_ACADEMY&&ONE_ACADEMY.go&&ONE_ACADEMY.go('home')"]] },
    'one-academy-smalltalk': { glyph: 'sparkles', sub: 'ONE SelfDev — the human skills that decide how far the rest of it goes.', h: ['#101A3E', '#1E2A72', '#0E6B7A'], acts: [] },
    ai: { glyph: 'sparkles', sub: 'ONE AI Buddy — drafts, answers, plans and a second opinion.', h: ['#1B1338', '#4C2A85', '#A855F7'],
      acts: [['Ask anything', 'chat', "oneAIOpen&&oneAIOpen()"]] },
    premium: { glyph: 'star', sub: 'Everything unlocked: tones, boosts, profiles and priority.', h: ['#2A1E05', '#7A5300', '#F0B429'],
      acts: [['Explore', 'star', "show('premium')"]] },
    life: { glyph: 'heart', sub: 'Life+ — health, legal, family, insurance and travel in one hub.', h: ['#2A1020', '#7A1F45', '#EC4899'], acts: [] },
    settings: { glyph: 'gear', sub: 'Themes, tones, privacy and your device — all in one place.', h: ['#141A2E', '#2A3556', '#64748B'], acts: [] },
    soundboost: { glyph: 'music', sub: 'EQ, bass and 3D spatial — tune ONE to the room you are in.', h: ['#0B1F2E', '#0E5A6B', '#22D3EE'], acts: [] },
    downloads: { glyph: 'play', sub: 'Saved to this device — plays with no signal.', h: ['#101C2E', '#1E3A6B', '#3B82F6'], acts: [] },
    'one-identity': { glyph: 'shield', sub: 'Verification, documents and trust signals others can check.', h: ['#0E1F2E', '#155E75', '#38BDF8'], acts: [] },
    'one-network': { glyph: 'users', sub: 'Your people, referrals and offers — where trust compounds.', h: ['#13203A', '#1E3A8A', '#7C6CF6'], acts: [] },
    'one-intel': { glyph: 'globe', sub: 'Life Intelligence — the patterns in your own data.', h: ['#0F1B33', '#1E3A8A', '#22D3EE'], acts: [] },
    'one-sos': { glyph: 'shield', sub: 'Emergency support — one tap reaches your people.', h: ['#2A0E12', '#7A1620', '#EF4444'], acts: [] },
    'one-pro': { glyph: 'profile', sub: 'Your professional profile — the version clients see.', h: ['#12182E', '#243064', '#6366F1'], acts: [] },
    'one-services': { glyph: 'users', sub: 'Find a professional — vetted, local and one tap away.', h: ['#0F2A22', '#155E52', '#10B981'], acts: [] },
  };

  function heroActions(acts) {
    if (!acts || !acts.length) return '';
    return '<div class="onex-actions">' + acts.map(function (a) {
      return '<button type="button" class="onex-act' + (a[3] ? ' onex-primary' : '') + '" onclick="' + esc(a[2]) + '">' +
        icon(a[1], 19, 2.1) + '<span>' + esc(a[0]) + '</span></button>';
    }).join('') + '</div>';
  }
  function pageHero(key) {
    var p = PAGES[key];
    if (!p) return '';
    var chips = p.chips || '';
    var count = key === 'contacts' ? (window.D && Array.isArray(D.contacts) ? D.contacts.length : 0) : null;
    var titleText = p.title || title();
    return '<section class="onex-hero' + (key === 'contacts' ? ' onex-contacts-hero' : '') + '" data-onex="1" data-onex-hero="' + esc(key) + '" style="--onex-h1:' + p.h[0] + ';--onex-h2:' + p.h[1] + ';--onex-h3:' + p.h[2] + '">' +
      '<div class="onex-art"></div>' +
      '<div class="onex-row">' +
        '<div class="onex-badge">' + icon(p.glyph, 30, 2.15, '#fff') + '</div>' +
        '<div style="flex:1;min-width:200px">' +
          '<div class="onex-chip" style="margin-bottom:8px">' + icon(p.chipIcon || 'sparkles', 14, 2.2, '#fff') + '<span>' + esc(p.eyebrow || 'ONE') + '</span></div>' +
          '<h2>' + esc(titleText) + (count === null ? '' : ' <span class="onex-contact-count">' + count + '</span>') + '</h2>' +
          '<div class="onex-sub">' + esc(p.sub) + '</div>' +
        '</div>' +
      '</div>' + chips + heroActions(p.acts) +
    '</section>';
  }
  /* A screen that already opens with a hero KEEPS it. Drawing a second banner
     above it is the one failure this pass can produce ("two headers, one
     page"), so the check is structural, not a list of route names: a rounded
     gradient panel or a live stage at the top of the host IS the page's own
     hero — calls, ONE Music's now-playing card, ONE TV's stage, the SelfDev hub
     and the dashboard all qualify. */
  function ownHeroPresent(C) {
    if (C.querySelector('#tvStage') || C.querySelector('#radioStage') || C.querySelector('.one-media-hub') || C.querySelector('.onex-tv-bar') || C.querySelector('#sbStudio') || C.querySelector('.one-sb-stage') || C.querySelector('.onex-slim-bar') || C.querySelector('.one-music-hero') || C.querySelector('.one-dashboard') || C.querySelector('.waFill') || C.querySelector('.one-calls-hero') || C.querySelector('.teams-phone-header') || C.querySelector('.oneContactsHero') || C.querySelector('.os-hero') || C.querySelector('.op-wrap')) return true;
    if (C.querySelector(':scope > .onex-sd-hero')) return true;
    return $$(':scope > div, :scope > section, :scope > article', C).slice(0, 3).some(function (d) {
      var st = d.getAttribute('style') || '';
      /* Two shapes exist in this app: the flat rounded banner (gradient painted
         on the wrapper — the calls and dashboard heroes) and the card whose
         gradient is an absolutely positioned child (the ONE Music now-playing
         hero). Both are heroes; neither may get a second banner above it. */
      if (/border-radius:(1[4-9]|2[0-9])px/.test(st) && st.indexOf('overflow:hidden') >= 0 && st.indexOf('margin-bottom') >= 0) {
        var inner = d.firstElementChild;
        if (inner && /linear-gradient/.test(inner.getAttribute('style') || '')) return true;
      }
      return st.indexOf('linear-gradient(140deg') >= 0 && /border-radius:(1[4-9]|2[0-9])px/.test(st);
    });
  }
  function clearDuplicateTitles() {
    const C = host();
    if (!C) return;
    const clean = t => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^one/, '');
    const top = $('#topTitle');
    const hero = C.querySelector(':scope > .onex-hero');
    const toolbar = document.querySelector('header.top');
    const contentTitle = hero && hero.querySelector('h2') || C.querySelector('.one-calls-title,.ac-hero h2,.one-profile-name,.os-title,:scope > h2,:scope > h3');
    const hasTitle = !!(contentTitle && top && clean(contentTitle.textContent) === clean(top.textContent));
    if (toolbar && toolbar.dataset.pageHeading !== (hasTitle ? '1' : '0')) toolbar.dataset.pageHeading = hasTitle ? '1' : '0';
    const names = [top && top.textContent, hero && hero.querySelector('h2') && hero.querySelector('h2').textContent].filter(Boolean).map(clean);
    C.querySelectorAll(':scope > h2,:scope > h3').forEach(h => {
      const duplicate = !!hero && names.includes(clean(h.textContent));
      if (duplicate && h.dataset.onexDuplicateTitle !== '1') h.dataset.onexDuplicateTitle = '1';
      else if (!duplicate && h.dataset.onexDuplicateTitle) delete h.dataset.onexDuplicateTitle;
    });
  }
  function decorateHero() {
    var C = host();
    if (!C) return;
    var key = route();
    var want = PAGES[key];
    var existing = C.querySelector(':scope > .onex-hero[data-onex="1"]:not([data-onex-hero="' + key + '"])');
    if (existing) existing.remove();
    if (!want) return;
    var mine = C.querySelector(':scope > .onex-hero[data-onex-hero="' + key + '"]');
    /* Contacts has a complete, purpose-built identity/actions hero of its own.
       The first observer pass can run while async data is loading, so it may
       add a generic hero to an empty host; remove that temporary duplicate as
       soon as the real Contacts renderer paints. */
    if (mine && (C.querySelector('.oneContactsHero,.one-calls-hero,.os-hero,.op-wrap,.one-media-hub,.onex-tv-bar,#sbStudio,.onex-slim-bar'))) { mine.remove(); return; }
    if (mine && mine.nextElementSibling) return;   /* already in place, first child */
    if (mine) mine.remove();
    if (ownHeroPresent(C)) return;
    C.insertAdjacentHTML('afterbegin', pageHero(key));
    ELITE.pages[key] = true;
  }

  /* ══════════════════════════════════════════════════════════════════════════
   * 5 · EMOJI → VECTOR, EVERYWHERE THE CONTROL IS
   * --------------------------------------------------------------------------
   * The TV, Music and Calls screens label their buttons with emoji ("📺 Live
   * TV", "⏺ Record", "⌨ Dial by PIN"). Emoji are not icons: they render at
   * whatever size the platform font decides, they change between Android, iOS
   * and Windows, and they cannot take the theme's ink. Each known label is
   * swapped for the bold glyph — but ONLY when the label matches EXACTLY and the
   * glyph exists in the registry, so an unknown emoji is left alone rather than
   * replaced by the registry's fallback avatar.
   * ══════════════════════════════════════════════════════════════════════════ */
  function hasIcon(name) {
    if (BOLD[name]) return true;
    try { var r = window.ONE_ICONS || {}; if (r[name]) return true; } catch (e) {}
    try { if (typeof ICON === 'object' && ICON && ICON[name]) return true; } catch (e2) {}
    return false;
  }
  /* Matching by the WORDS, not by the emoji: the same control ships as "⌨ Dial
     by PIN", "⌨️ Dial by PIN" and (on some keyboards) "Dial by PIN" — a
     variation selector (U+FE0F) or a dropped glyph must not leave a button
     un-vectorised. The label is normalised to its words and compared whole, so
     "Save audio for offline" is never mistaken for "Save". */
  var LABELS = [
    ['Live TV', 'tv'], ['Radio', 'radio'], ['ONE Music', 'music'],
    ['Favorited', 'star'], ['Favorite', 'star'], ['Record', 'timer'], ['Save', 'check'],
    ['Sound', 'music'], ['Muted', 'music'], ['Dial by PIN', 'phone'],
    ['Contacts', 'users'], ['Call Direct', 'phone'], ['Stop', 'clock'], ['Play chill beats', 'play'],
  ];
  function plainLabel(s) {
    return String(s == null ? '' : s)
      .replace(/[\uFE0F\u200D]/g, '')
      .replace(/[^\p{L}\p{N} ]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function vectorizeControls(root) {
    $$('button, .onex-btn', root || document).forEach(function (b) {
      if (b.dataset.onexIcon) return;
      var plain = plainLabel(b.textContent);
      for (var i = 0; i < LABELS.length; i++) {
        if (plain.toLowerCase() !== LABELS[i][0].toLowerCase()) continue;
        var name = LABELS[i][1];
        if (!hasIcon(name)) return;
        b.dataset.onexIcon = name;
        b.innerHTML = icon(name, 19, 2.15) + '<span>' + esc(LABELS[i][0]) + '</span>';
        b.style.display = 'inline-flex';
        b.style.alignItems = 'center';
        b.style.gap = '7px';
        return;
      }
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
   * 6 · SHELVES — one rail vocabulary for TV, Music and anything else with rows
   * --------------------------------------------------------------------------
   * The guide was built with hand-written inline `display:flex;overflow-x:auto`
   * rows, so no stylesheet could touch them. Tagging each rail (and the title
   * block above it) gives the sheet one handle: equal gaps, snapping, an inset
   * that keeps the first card off the screen edge, and titles at one weight.
   * ══════════════════════════════════════════════════════════════════════════ */
  /* A heading is a heading because the APP SET IT IN HEADING TYPE — 12px and up
     at weight 700+, which is the inline typography every rail label in this app
     uses (the descriptions next to them are 10px at weight 400). Asking the
     typography rather than matching strings means a rail whose label we have
     never seen still gets tagged, and a description is never mistaken for a
     title — which is exactly the mistake that made the AI shelves wear their
     own body copy at heading size. */
  function looksLikeHeading(el) {
    if (!el || !el.getAttribute) return false;
    var st = el.getAttribute('style') || '';
    var fs = /font-size:\s*([\d.]+)px/.exec(st);
    var fw = /font-weight:\s*(\d{3})/.exec(st);
    if (!fs) return false;
    var size = parseFloat(fs[1]);
    if (!(size >= 11.5 && size <= 22)) return false;   /* headings, not the big emoji badges */
    return (fw ? parseInt(fw[1], 10) : 400) >= 700;
  }
  /* One rail, one heading. The heading is the block just above the rail — or
     the row above THAT one, because the AI shelves write [title + badge], then
     the description, then the rail. Runs on every pass and is idempotent: the
     guide paints its shelves in phases, so a heading that has not arrived yet
     must be picked up when it does. */
  function shelfHeading(rail) {
    var back = rail.previousElementSibling;
    var blocks = [];
    if (back) blocks.push(back);
    if (back && back.previousElementSibling) blocks.push(back.previousElementSibling);
    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i];
      if (block.parentElement !== rail.parentElement) continue;
      if (block.classList.contains('onex-rail') || block.querySelector('.ch-card') || block.querySelector('.onex-rail')) continue;
      var cand = (block.children && block.children.length) ? block.firstElementChild : block;
      if (!cand || cand.children.length || !(cand.textContent || '').trim()) continue;
      if (!looksLikeHeading(cand)) continue;
      if (!cand.classList.contains('onex-shelf-title')) cand.classList.add('onex-shelf-title');
      if (cand !== block) {
        var sub = cand.nextElementSibling;
        if (sub && !sub.querySelector('.ch-card') && !sub.classList.contains('onex-shelf-head')) sub.classList.add('onex-shelf-sub');
      }
      block.classList.add('onex-shelf-head');
      return cand;
    }
    return null;
  }
  function tagShelves(root) {
    var box = root || host();
    if (!box) return 0;
    var n = 0;
    $$('.ch-rail-wrap', box).forEach(function (w) { if (!w.classList.contains('onex-shelf')) { w.classList.add('onex-shelf'); n++; } });
    $$('div', box).forEach(function (d) {
      if (d.classList.contains('onex-rail')) return;
      var st = d.getAttribute && (d.getAttribute('style') || '');
      if (!st || st.indexOf('overflow-x:auto') < 0) return;
      d.classList.add('onex-rail');
      shelfHeading(d);
      var wrap = d.parentElement;
      if (wrap && wrap !== box && wrap.parentElement === box) wrap.classList.add('onex-shelf');
      n++;
    });
    titleGlyphs(box);
    return n;
  }
  /* ── SHELF TITLES WEAR THE BOLD GLYPH, NOT AN EMOJI ────────────────────────
     "🎧 Recently played", "✨ ONE AI · Focus", "💪 ONE AI · Workout" — a rail
     heading is the loudest type on the screen, and it was being drawn by the
     platform's emoji font: different on every device, never themed, never
     aligned with the dock's glyphs. The leading emoji is swapped for the
     matching bold vector (the words keep their exact weight and case). Zero
     width joiners and the flag pairs are left alone, and the swap runs once. */
  var TITLE_GLYPH = {
    '🎧': 'headset', '⭐': 'star', '🌟': 'star', '✨': 'sparkles', '🔥': 'sparkles',
    '💪': 'shield', '🌙': 'clock', '🕒': 'clock', '⏰': 'timer', '📰': 'globe',
    '🌐': 'globe', '🌍': 'globe', '📺': 'tv', '🎬': 'video', '🎵': 'music',
    '🎶': 'music', '📡': 'radio', '📻': 'radio', '🔴': 'play', '▶️': 'play',
    '▶': 'play', '🚀': 'sparkles', '🎯': 'check', '💡': 'sparkles', '🧠': 'profile',
    '🎓': 'building', '🏆': 'star', '❤️': 'heart', '❤': 'heart', '⏱': 'timer',
    '🎙': 'mic', '🎤': 'mic', '🧭': 'globe', '⚡': 'sparkles', '🌊': 'play',
    /* the everyday labels of the rest of the app */
    '📊': 'chart', '📈': 'chart', '📉': 'chart', '💬': 'chat', '🗨': 'chat',
    '🔒': 'lock', '🔐': 'lock', '🔔': 'bell', '⚙': 'gear', '🛠': 'gear',
    '👤': 'user', '🙍': 'user', '📞': 'phone', '☎': 'phone', '✉': 'mail',
    '📧': 'mail', '📨': 'mail', '✅': 'check', '🏦': 'wallet', '🧾': 'wallet',
    '💳': 'wallet', '🎁': 'gift', '🗺': 'globe', '🕘': 'clock', '🛡': 'shield',
    '🎨': 'sparkles', '📌': 'star', '📎': 'star', '🔍': 'search', '📥': 'play',
    /* the typographic heads — a rail labelled "✦ All channels" was still drawn by
       the text font, so the diamond sat half a pixel off every vector beside it */
    '✦': 'sparkles', '✧': 'sparkles', '✩': 'star', '★': 'star', '☆': 'star',
    '●': 'play', '◉': 'play', '➤': 'play', '🤖': 'sparkles', '🧭': 'globe',
  };
  var EMOJI_HEAD = /^\s*((?:[\u{1F300}-\u{1FAFF}\u{1F000}-\u{1F2FF}\u{2600}-\u{27BF}]|\u{FE0F}|\u{200D}){1,4})\s*/u;
  function swapEmojiHead(el, txt) {
    var m = EMOJI_HEAD.exec(txt);
    if (!m) return false;
    var name = TITLE_GLYPH[m[1].replace(/[\uFE0F\u200D]/g, '')];
    if (!name || !hasIcon(name)) return false;
    var rest = txt.slice(m[0].length).trim();
    if (!rest) return false;
    el.dataset.onexGlyph = name;
    el.innerHTML = icon(name, 19, 2.25) + '<span>' + esc(rest) + '</span>';
    el.style.display = 'inline-flex';
    el.style.alignItems = 'center';
    el.style.gap = '8px';
    return true;
  }
  function titleGlyphs(box) {
    box = box || host();
    $$('.onex-shelf-title', box).forEach(function (t) {
      if (t.dataset.onexGlyph) return;
      var txt = (t.textContent || '').replace(/\s+/g, ' ').trim();
      if (!swapEmojiHead(t, txt)) t.dataset.onexGlyph = 'none';
    });
    /* …and the headings that are NOT rail titles: "🌐 Browse all stations" and
       its kind sit between shelves rather than above a rail. Same rule, found
       by asking the typography (see looksLikeHeading) instead of the DOM shape,
       so any heading the app mints in heading type is picked up. */
    var list = $$('div, span, b, strong, h3, h4', box);
    if (list.length > 1200) list = list.slice(0, 1200);
    list.forEach(function (el) {
      if (el.dataset.onexGlyph || el.children.length) return;
      if (!looksLikeHeading(el)) return;
      var txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!txt || txt.length > 64 || !EMOJI_HEAD.test(txt)) { el.dataset.onexGlyph = 'none'; return; }
      if (el.closest && el.closest('.ch-card, .onex-rail, button, .onex-sd, #mTabbar, .ch-rail-wrap')) return;
      if (!swapEmojiHead(el, txt)) el.dataset.onexGlyph = 'none';
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
   * 7 · ONE TV — the YouTube-TV pass
   * --------------------------------------------------------------------------
   * Structure, not a rewrite: the sticky channel bar, the stage as the hero,
   * the control strip under it, then shelves that scroll like a TV guide. What
   * the member gets that the plain guide never had: the mode switch and search
   * stay on screen while the guide scrolls under them, every pill is a real
   * icon at one size, and the stage announces what is on RIGHT NOW.
   * ══════════════════════════════════════════════════════════════════════════ */
  /* The YouTube-TV shape is: the PICTURE, then the guide. This app paints the
     stage AFTER the guide's own chrome — the sound presets and the streams
     note — so the member had to scroll past six rows of controls to find the
     video that was already playing. The stage and the player's control row are
     moved directly under the sticky mode bar; search, sorting and the shelves
     follow, which is the order the TV apps use and the order a remote expects. */
  function tvStageFirst(C, stage) {
    if (!stage || stage.parentElement !== C) return false;
    var bar = $('.onex-tv-bar', C) || $('.onex-nowstrip', C);
    if (!bar || bar === stage) return false;
    if (bar.nextElementSibling === stage) return false;   /* already at the top */
    if (C.firstElementChild === stage) return false;
    var ctrl = stage.nextElementSibling;    /* the player's own control row */
    bar.insertAdjacentElement('afterend', stage);
    if (ctrl && ctrl !== bar && ctrl.parentElement === C &&
        !ctrl.classList.contains('onex-shelf') && !ctrl.classList.contains('onex-stage') &&
        !ctrl.classList.contains('onex-rail')) {
      stage.insertAdjacentElement('afterend', ctrl);
    }
    return true;
  }
  function decorateTVPage() {
    var C = host();
    if (!C) return;
    C.setAttribute('data-onex-screen', 'tv');
    var stage = $('#tvStage', C);
    /* The mode switch + search row OWNS the top of the guide, and it is found
       from the pills themselves — not from "the first child", which is the
       hero on a TV screen with nothing tuned yet. */
    var pillRow = null;
    $$('.one-tv-pill', C).forEach(function (b) {
      if (pillRow || !b.parentElement) return;
      var row = b.parentElement.parentElement;
      if (row && row !== C && row.parentElement === C) pillRow = row;
      else if (b.parentElement.parentElement === C) pillRow = b.parentElement.parentElement.parentElement === C ? b.parentElement : pillRow;
    });
    if (pillRow) pillRow.classList.add('onex-tv-bar');
    tvStageFirst(C, stage);
    /* Tagging is IDEMPOTENT and runs on every pass: the guide repaints itself
       phase-by-phase (shell, then the real guide), so a class applied only to
       the first paint belongs to an element the second paint threw away. */
    if (stage) stage.classList.add('onex-stage');
    if (stage && pillRow && !$('.onex-nowstrip', C)) {
      var nm = (stage.querySelector('span[style*="rgba(0,0,0,0.6)"]') || {}).textContent || '';
      if (nm.trim()) {
        pillRow.insertAdjacentHTML('beforebegin',
          '<div class="onex-nowstrip" data-onex="1">' + icon('tv', 18, 2.15) +
          '<span class="onex-nowstrip-name">' + esc(nm.trim()) + '</span>' +
          '<span class="onex-nowstrip-tag">LIVE</span></div>');
      }
    }
    /* The hero: the guide gets the same identity header as every other screen
       — but only when it has nothing tuned yet. With a channel playing, the
       STAGE is the hero and a second banner above it would just push it down. */
    if (!stage) decorateHero();
    tagShelves(C);
    vectorizeControls(C);
  }

  /* ══════════════════════════════════════════════════════════════════════════
   * 8 · ONE MUSIC — the Spotify pass
   * --------------------------------------------------------------------------
   * Quick picks (the six the member is most likely to want, as a grid of cover
   * tiles), genre shelves, and a sorting rail that reorders the page in place.
   * Sorting is CLIENT-side on purpose: the station list is already on the
   * device, so "A → Z" must not cost a round trip.
   * ══════════════════════════════════════════════════════════════════════════ */
  function musicStations() {
    var out = [];
    try {
      var list = (window.ONE_FEATURES && ONE_FEATURES.tvState && ONE_FEATURES.tvState.channels) || [];
      list.forEach(function (c) { if (c && (c.kind === 'radio' || c.kind === 'music-od')) out.push(c); });
    } catch (e) {}
    if (!out.length) {
      /* Fallback: read the cards that are already on screen (name + slug are
         in the tap handlers), so sorting still works before the guide lands. */
      $$('.ch-card-radio, [onclick*="radioPlay"]', host()).forEach(function (el) {
        var oc = el.getAttribute('onclick') || '';
        var m = /radioPlay\('([^']+)','([^']+)'/.exec(oc);
        if (m) out.push({ slug: m[1], name: m[2], url: '', category: '' });
      });
    }
    return out;
  }
  /* ── THE STATION FINDER ────────────────────────────────────────────────────
     Spotify opens with a search field over the library, and the request asked
     for exactly that ("enhanced media sorting, layout and navigations"). The
     filter is CLIENT-side: 124 stations are already on the device, so typing
     must not cost a round trip, and the same query survives the shell
     repainting the rails underneath it. */
  function muSearch(q) {
    var C = host();
    if (!C) return 0;
    var needle = String(q == null ? '' : q).trim().toLowerCase();
    var cards = $$('.onex-rail .ch-card', C);
    if (!cards.length) cards = $$('.ch-card', C);
    var found = 0;
    cards.forEach(function (c) {
      if (!needle) { c.style.removeProperty('display'); found++; return; }
      var hay = (c.textContent || '') + ' ' + (c.getAttribute('onclick') || '') + ' ' + (c.getAttribute('title') || '');
      if (hay.toLowerCase().indexOf(needle) >= 0) { c.style.removeProperty('display'); found++; }
      else c.style.display = 'none';
    });
    /* A shelf whose every card is filtered out is noise — heading and all. */
    $$('.onex-shelf', C).forEach(function (sh) {
      var cs = $$('.ch-card', sh);
      if (!cs.length) return;
      var vis = 0;
      cs.forEach(function (c) { if (c.style.display !== 'none') vis++; });
      sh.classList.toggle('onex-hid', !!needle && vis === 0);
    });
    /* The now-playing / empty-state cards are not shelves: hide them while a
       query is in play, so the screen answers the query and nothing else. */
    $$(':scope > div', C).forEach(function (d) {
      if (d.classList.contains('onex-shelf') || d.classList.contains('onex-mu-find')) return;
      if (!/Pick a station to start listening|Resume listening|Now playing/.test(d.textContent || '')) return;
      if (!d.querySelector('.ch-card') && !d.querySelector('img') && d.querySelectorAll('button').length < 6) {
        d.classList.toggle('onex-hid', !!needle);
      }
    });
    var line = $('.onex-mu-found', C);
    if (line) {
      var raw = String(q || '').trim();
      line.textContent = !needle ? '' : (found
        ? found + ' station' + (found === 1 ? '' : 's') + ' match “' + raw + '”'
        : 'No station matches “' + raw + '” — try a genre like jazz, news or dance');
    }
    var empty = $('.onex-mu-empty', C);
    if (empty) empty.remove();
    if (needle && !found) {
      var host2 = $('.onex-mu-found', C);
      if (host2) host2.insertAdjacentHTML('afterend',
        '<div class="onex-mu-empty" data-onex="1">' + icon('search', 34, 1.9) +
        '<b>Nothing on the dial for “' + esc(raw) + '”</b>' +
        '<span>Try a genre (jazz, news, dance), a country, or clear the search.</span></div>');
    }
    return found;
  }
  function muFindBar() {
    return '<div class="onex-mu-find" data-onex="1">' + icon('search', 20, 2.25) +
      '<input id="onexMuQ" type="search" inputmode="search" aria-label="Find a station" placeholder="Stations, genres, countries">' +
      '<button type="button" class="onex-mu-clear" data-onex-mu-clear="1" aria-label="Clear the search">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6.6 6.6 17.4 17.4M17.4 6.6 6.6 17.4"/></svg>' +
      '</button>' +
      '</div>';
  }
  function wireMusicSearch(C) {
    var q = $('#onexMuQ', C);
    var clear = $('[data-onex-mu-clear]', C);
    var box = $('.onex-mu-find', C);
    if (!q) return;
    q.value = ELITE.muQ || '';
    box.classList.toggle('on', !!q.value);
    var t = null;
    q.addEventListener('input', function () {
      ELITE.muQ = q.value;
      box.classList.toggle('on', !!q.value);
      clearTimeout(t);
      t = setTimeout(function () { muSearch(ELITE.muQ); }, 160);
    });
    q.addEventListener('keydown', function (e) { if (e.key === 'Escape') { q.value = ''; ELITE.muQ = ''; box.classList.remove('on'); muSearch(''); } });
    if (clear) clear.addEventListener('click', function () {
      q.value = ''; ELITE.muQ = ''; box.classList.remove('on'); muSearch(''); q.focus();
    });
  }
  function decorateMusicPage() {
    var C = host();
    if (!C) return;
    tagShelves(C);
    vectorizeControls(C);
    var sort = store('onex_music_sort') || 'popular';
    if (!C.getAttribute('data-onex-screen')) C.setAttribute('data-onex-screen', 'music');
    /* The finder and the sorting rail go UNDER the page hero, above the
       shelves: they are the two controls the request asked for by name
       ("enhanced media sorting … navigations"). */
    if ($('.onex-mu-sort', C)) { muSearch(ELITE.muQ || ''); return; }
    var hero = $('.one-music-hero', C) || $('.onex-hero', C) || $('.onex-sd-hero', C);
    var anchor = hero ? hero : C.firstElementChild;
    if (!anchor) return;
    var sorts = [['popular', 'Most popular', 'star'], ['az', 'A → Z', 'globe'], ['short', 'Short names', 'clock'], ['live', 'Live now', 'play']];
    var html = '<div class="onex-mu-sort" data-onex="1">' + icon('radio', 18, 2.15) +
      '<span class="onex-mu-sortlabel">Stations</span>' +
      sorts.map(function (s) {
        return '<button type="button" class="onex-chip' + (sort === s[0] ? ' on' : '') + '" data-onex-sort="' + s[0] + '">' +
          icon(s[2], 15, 2.2) + '<span>' + s[1] + '</span></button>';
      }).join('') + '</div>';
    anchor.insertAdjacentHTML('afterend', muFindBar() + '<div class="onex-mu-found" data-onex="1"></div>' + html);
    wireMusicSearch(C);
    muSearch(ELITE.muQ || '');
    $$('[data-onex-sort]', C).forEach(function (b) {
      b.addEventListener('click', function () {
        store('onex_music_sort', b.dataset.onexSort);
        $$('[data-onex-sort]', C).forEach(function (x) { x.classList.toggle('on', x === b); });
        sortRails(b.dataset.onexSort);
      });
    });
    sortRails(sort);
  }
  function stationKeyOf(el) {
    var oc = el.getAttribute('onclick') || '';
    var m = /(?:radioPlay|tvPlay)\('([^']+)'/.exec(oc);
    return m ? m[1] : '';
  }
  function sortRails(kind) {
    var C = host();
    if (!C) return;
    $$('.onex-rail', C).forEach(function (rail) {
      var ids = (rail.__onexOrder === undefined) ? null : rail.__onexOrder;
      if (!ids) {
        ids = {};
        $$('.ch-card', rail).forEach(function (c, i) { ids[stationKeyOf(c) || ('i' + i)] = i; });
        rail.__onexOrder = ids;
      }
      var cards = $$('.ch-card', rail);
      if (cards.length < 2) return;
      cards.sort(function (a, b) {
        var ka = stationKeyOf(a) || '', kb = stationKeyOf(b) || '';
        var na = (a.textContent || '').trim().toLowerCase(), nb = (b.textContent || '').trim().toLowerCase();
        if (kind === 'az') return na < nb ? -1 : na > nb ? 1 : 0;
        if (kind === 'short') return na.length - nb.length;
        var oa = ids[ka], ob = ids[kb];
        if (kind === 'live') return (oa === undefined ? 999 : oa) - (ob === undefined ? 999 : ob);
        return (ob === undefined ? -1 : ob) - (oa === undefined ? -1 : oa);
      });
      cards.forEach(function (c) { rail.appendChild(c); });
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════
   * 9 · CALLS — the hero, sharpened
   * --------------------------------------------------------------------------
   * The page already ships a hero; it was carrying emoji buttons that were
   * invisible on the light theme and a speed-dial tray with no caption. This
   * pass keeps the panel and gives it what it was missing: real icons, an
   * "encrypted · peer-to-peer" trust line that speaks the product's promise in
   * three readable chips, and the members their own avatar-sized redial rail.
   * ══════════════════════════════════════════════════════════════════════════ */
  function decorateCallsPage() {
    var C = host();
    if (!C) return;
    var hero = $('.one-calls-hero', C);
    if (!hero) $$('div', C).some(function (d) {
      var st = d.getAttribute('style') || '';
      if (st.indexOf('linear-gradient(140deg,#171A3A') >= 0) { hero = d; return true; }
      return false;
    });
    if (!hero) { decorateHero(); return; }
    hero.classList.add('one-calls-hero');
    hero.setAttribute('data-onex', '1');
    if(hero.classList.contains('one-calls-studio')) return;
    var acts = $('.one-calls-action', hero) ? hero : null;
    if (acts && !$('.onex-callacts', hero)) {
      var grid = $('.one-calls-action', hero).parentElement;
      if (grid) { grid.classList.add('onex-callacts'); grid.style.gridTemplateColumns = ''; }
    }
    if (!hero.querySelector('.onex-trustline')) {
      var row = hero.querySelector('.one-calls-action');
      var grid2 = row && row.parentElement;
      if (grid2) grid2.insertAdjacentHTML('afterend',
        '<div class="onex-trustline" data-onex="1">' +
          '<span class="onex-trust">' + icon('lock', 15, 2.2) + '<span>End-to-end encrypted</span></span>' +
          '<span class="onex-trust">' + icon('globe', 15, 2.2) + '<span>Works worldwide</span></span>' +
          '<span class="onex-trust">' + icon('shield', 15, 2.2) + '<span>Reached by your PIN</span></span>' +
        '</div>');
    }
    vectorizeControls(hero);
  }

  /* ══════════════════════════════════════════════════════════════════════════
   * 10 · CHAT — the thread pass
   * --------------------------------------------------------------------------
   * Bubbles in this app are built from inline styles, so a stylesheet cannot
   * reach them. This tags the rows instead: outgoing (the row written with
   * `justify-content:flex-end`) and incoming, day rails, and the media blocks.
   * The walk is capped and class-guarded, so a 400-message thread costs one
   * pass and never re-scans what it already tagged.
   * ══════════════════════════════════════════════════════════════════════════ */
  const WORKSPACES = {
    social: { title:'Your publishing desk', text:'Share with your circle, find people and manage your public profile.', actions:[['profile','My profile',"show('profile')"],['users','Find people',"socialSetTab('people')"],['chart','Explore trending',"socialSetTab('trending')"]] },
    profile: { title:'Your public presence', text:'Keep your personal profile, professional listing and verified identity distinct.', actions:[['profile','Edit personal profile','openEditProfile()'],['building','Professional profile',"show('one-pro')"],['passport','Identity & documents',"show('one-identity')"]] },
    'one-pro': { title:'Professional toolkit', text:'Build your listing, review missing details and manage incoming connections.', actions:[['profile','Edit listing','ONE_UP.openProForm()'],['users','Connection requests',"show('one-network')"],['file','Build your CV','ONE_UP.cvBuilder()']] },
    'one-network': { title:'Grow your circle', text:'Search by specialty, verification and availability using the filters on this page.', actions:[['users','Find professionals',"show('one-services')"],['profile','Manage your listing',"show('one-pro')"],['shield','Emergency quick-connects',"show('one-sos')"]] },
    'one-sos': { title:'Prepare before you need help', text:'Save trusted contacts and choose a support category to filter your quick-connects. ONE is not an emergency dispatch service.', actions:[['plus','Add quick-connect','ONE_UP.sosAddForm()'],['users','Find trusted professionals',"show('one-services')"],['heart','Medical details',"show('medical')"]] },
    'one-intel': { title:'Make progress your way', text:'Filter setup steps, review what is missing and choose what to do next. Suggestions never change your account automatically.', actions:[['refresh','Refresh insights',"ONE_UP.refreshIntel().then(()=>{if(cur==='one-intel')ONE_UP.rIntel(document.getElementById('C'))})"],['profile','Update profile',"show('profile')"],['sparkles','Open AI Buddy',"show('ai')"]] },
    ai: { title:'AI Buddy workspace', text:'Plan your day or draft a message. Review consequential actions before confirming them.', actions:[['calendar','Daily brief',"aiQuickAction('daily-brief')"],['plus','Create a task',"aiQuickAction('create-task')"],['calendar','Schedule an event',"aiQuickAction('add-event')"],['file','Journal prompt',"aiQuickAction('journal-prompt')"]] }
  };
  function decorateWorkspace() {
    const key = route(), config = WORKSPACES[key], C = host();
    if (!config || !C || C.querySelector(':scope > .one-workspace') || C.querySelector('.loader')) return;
    const source = C.querySelector('.one-workspace-source,.op-wrap') || (key === 'social' ? C : null);
    if (!source) return;
    const workspace = document.createElement('section'); workspace.className = 'one-workspace'; workspace.setAttribute('aria-label', title() + ' workspace');
    const main = document.createElement('div'); main.className = 'one-workspace-main';
    const nodes = key === 'social' ? Array.from(C.children).filter(n=>!n.classList.contains('onex-hero')) : [source];
    if (!nodes.length) return;
    C.insertBefore(workspace, nodes[0]); nodes.forEach(n=>main.appendChild(n)); workspace.appendChild(main);
    const rail = document.createElement('aside'); rail.className = 'one-workspace-rail'; rail.setAttribute('aria-label', config.title);
    rail.innerHTML = '<section class="one-workspace-card"><h3>'+esc(config.title)+'</h3><p>'+esc(config.text)+'</p><div class="one-workspace-actions">'+config.actions.map(a=>'<button type="button" onclick="'+esc(a[2])+'">'+icon(a[0],19,2)+'<span>'+esc(a[1])+'</span></button>').join('')+'</div></section>'+
      '<section class="one-workspace-card"><h3>Connected to your ONE</h3><p>Your profile, network and personal tools stay in the same account. Use the sidebar on desktop or the navigation dock on your phone.</p><div class="one-workspace-actions"><button type="button" onclick="show(\'settings\')">'+icon('gear',19,2)+'<span>Appearance & privacy</span></button></div></section>';
    workspace.appendChild(rail);
    const duplicate = source.querySelector('h3');
    if(duplicate && key !== 'ai' && key !== 'profile' && C.querySelector(':scope > .onex-hero')) duplicate.hidden = true;
  }
  function decorateChatThread() {
    var box = document.getElementById('chatMsgs');
    if (!box) return;
    var rows = $$(':scope > div[data-selrow]', box);
    if (rows.length > 500) rows = rows.slice(-500);
    rows.forEach(function (r) {
      if (r.dataset.onexRow) return;
      r.dataset.onexRow = '1';
      var out = /flex-end/.test(r.getAttribute('style') || '');
      r.classList.add(out ? 'onex-out' : 'onex-in');
      var bubble = r.lastElementChild;
      if (bubble && bubble.tagName === 'DIV' && !bubble.classList.contains('onex-bub')) bubble.classList.add('onex-bub');
    });
    $$(':scope > div', box).forEach(function (d) {
      if (d.dataset.onexRow || d.dataset.onexDay) return;
      var inner = d.firstElementChild;
      var st = inner && inner.getAttribute && (inner.getAttribute('style') || '');
      if (st && st.indexOf('var(--raise-3)') >= 0) { d.dataset.onexDay = '1'; d.classList.add('onex-day'); }
    });
    /* Jump-to-latest: a long thread hides the newest message behind a scroll.
       The button appears only when the reader has actually scrolled up. */
    var page = document.getElementById('chatPage');
    if (page && !$('.onex-chat-fab', page)) {
      var fab = document.createElement('button');
      fab.type = 'button';
      fab.className = 'onex-chat-fab';
      fab.setAttribute('aria-label', 'Jump to the latest message');
      fab.innerHTML = icon('chevron', 21, 2.2);
      fab.style.transform = 'rotate(90deg)';
      fab.addEventListener('click', function () { box.scrollTop = box.scrollHeight; fab.classList.remove('on'); });
      var holder = box.parentElement;
      if (holder) holder.appendChild(fab);
      box.addEventListener('scroll', function () {
        var far = (box.scrollHeight - box.scrollTop - box.clientHeight) > 220;
        fab.classList.toggle('on', far);
      }, { passive: true });
      /* The button belongs to the page DOM and is removed with it; no cleanup
         polling timers survive after the user leaves the conversation. */
    }
  }

  /* ══════════════════════════════════════════════════════════════════════════
   * 11 · THE HOST OBSERVER
   * --------------------------------------------------------------------------
   * One MutationObserver on #C (direct children only — a message tick inside a
   * thread must not re-run a page decorator) plus a cheap debounce: the screen
   * finishes painting, then the pass runs and tags what it recognises. A screen
   * nobody wrote a decorator for is left exactly as it was.
   * ══════════════════════════════════════════════════════════════════════════ */
  var queued = false;
  function run() {
    queued = false;
    var key = route();
    try {
      var pageClass='onex-'+key.replace(/[^a-z0-9-]/gi,'');
      if(!document.body.classList.contains(pageClass)){
        Array.from(document.body.classList).filter(c=>/^onex-/.test(c)).forEach(c=>document.body.classList.remove(c));
        document.body.classList.add(pageClass);
      }
      enforceDock();
      /* The TV guide runs its own pass FIRST (it is the only screen that draws
         its own hero), everything else gets the page hero. */
      if (key === 'tv' || key === 'downloads') decorateTVPage();
      else {
        decorateHero();
        if (key === 'radio') decorateMusicPage();
        else if (key === 'calls') decorateCallsPage();
        else if (key === 'pinping') decorateChatThread();
        /* `selfdev` is the sidebar's alias of the Small Talk hub (see the route
           table): the screen is the same one, so it gets the same hub. */
        else if (key === 'one-academy-smalltalk' || key === 'one-academy' || key === 'one-courses' || key === 'selfdev') decorateSelfDev();
        /* “Upgrade all icons” is not a TV-and-Music job: the Academy, Life,
           Money and the chat list all set their section headings in heading
           type with an emoji in front. Same rule, same glyph set, app-wide —
           the thread is skipped because it draws its own type. */
        if (key !== 'pinping') titleGlyphs(host());
      }
      decorateWorkspace();
      clearDuplicateTitles();
      vectorizeControls(host());
      decorateChatThread();
    } catch (e) { ELITE.errors.push(String(e && e.message || e)); }
  }
  function schedule() {
    if (queued) return;
    queued = true;
    setTimeout(function () { try { run(); } catch (e) {} }, 40);
  }
  function observe() {
    var C = host();
    if (!C || !window.MutationObserver) return;
    /* One observer, and only two paint boundaries trigger decoration. Changes
       to counters, typing dots or glyph contents do not rerun the entire page. */
    new MutationObserver(function(records){
      if(records.some(function(r){return r.target===C||r.target.id==='chatMsgs'||(route()==='social'&&r.target.classList.contains('one-workspace-main'));}))schedule();
    }).observe(C, { childList: true, subtree: true });
  }
  function hookShow() {
    try {
      var orig = window.show;
      if (typeof orig === 'function' && !orig.__onexHooked) {
        var wrapped = function (s) { var r = orig.apply(this, arguments); setTimeout(schedule, 60); return r; };
        wrapped.__onexHooked = true;
        window.show = wrapped;
      }
    } catch (e) {}
  }

  /* ══════════════════════════════════════════════════════════════════════════
   * 12 · ONE SELFDEV — the topics hub
   * --------------------------------------------------------------------------
   * "Enrich the ONE SelfDev page with more topics … a better layout, display,
   * navigation and sorting." The SelfDev screen is the Small Talk programme
   * page, so the hub is PREPENDED to it: the programme that already works stays
   * exactly where it was, and above it the member now gets the catalogue the
   * screenshots asked for — Unlock Your Charisma (15 lessons), the 28-Day
   * Corporate English Confidence Challenge (28 days) and the Bitesy starter,
   * plus everything ONE Academy already ships.
   *
   * The topic list is a VIEW over ONE_ACADEMY_LIB: when the library carries the
   * course (it does, after one-academy-content.js loads) the lesson titles,
   * durations and ids come FROM it, so tapping a lesson runs the real player —
   * nothing here is a mock-up of a course that does not exist.
   * ══════════════════════════════════════════════════════════════════════════ */
  var SD_TOPICS = [
    { slug: 'unlock-your-charisma', title: 'Unlock Your Charisma', glyph: 'sparkles', mode: 'Video course', level: 'Starter → Pro',
      accent: 'linear-gradient(135deg,#6C5CE7,#22D3EE)', rank: 100,
      blurb: 'Fifteen short lessons on presence, voice and influence — first impressions, storytelling, reading a room and the pause that makes people listen.',
      tags: ['Confidence', 'Presence', 'Influence'] },
    { slug: 'corporate-english-28', title: '28-Day Corporate English Confidence Challenge', glyph: 'globe', mode: 'Daily challenge', level: 'Intermediate → Executive',
      accent: 'linear-gradient(135deg,#0F4C81,#00B4D8)', rank: 96,
      blurb: 'One ten-minute speaking task a day for four weeks: stop freezing mid-meeting, sound polished rather than textbook, and handle tough client calls.',
      tags: ['Business English', 'Meetings', 'Clients'] },
    { slug: 'charisma-starter', title: 'Start Building Your Charisma Now', glyph: 'play', mode: 'Bitesy starter', level: 'Starter',
      accent: 'linear-gradient(135deg,#B91C1C,#F59E0B)', rank: 92,
      blurb: 'The five-minute entry point: the first sixty seconds, the warm-up, the eye-contact rule, names and one line that people repeat.',
      tags: ['Starter', 'Bite-size'] },
    { slug: 'small-talk-confidence', title: 'Small Talk Course', glyph: 'chat', mode: 'Programme', level: 'All levels · 3 stages',
      accent: 'linear-gradient(135deg,#7C6CF6,#22D3EE)', rank: 88,
      blurb: 'The flagship ONE programme underneath this hub: opening, holding and turning a conversation into an offer — eighteen lessons with drills.',
      tags: ['Communication', 'Networking'] },
  ];
  var SD = { sort: store('onex_sd_sort') || 'popular', q: '', filter: 'all' };
  function sdSaved(slug) { var saved=storeJson('onex_sd_saved')||{};return saved[slug]===true; }
  function sdToggleSaved(slug) {var saved=storeJson('onex_sd_saved')||{};saved[slug]=!sdSaved(slug);storeJson('onex_sd_saved',saved);}
  function sdNext(slug) {var ls=libLessons(slug)||[];return ls.find(function(l){return !l.done;})||null;}
  function sdResume(slug) {var next=sdNext(slug);if(next&&window.ONE_ACADEMY&&ONE_ACADEMY.openLesson){ONE_ACADEMY.openLesson(slug,next.id);return;}sdOpen(slug);}


  function libCourses() {
    try { return (window.ONE_ACADEMY_LIB && ONE_ACADEMY_LIB.courses) || []; } catch (e) { return []; }
  }
  /* The Academy numbers shipped lessons with a hash of the slug, so the hub can
     address the SAME lesson the player will open without loading the course
     first. Copied deliberately (not imported): a mismatch here would open the
     wrong lesson, and the formula is three lines. */
  function localId(slug, mi, li) {
    var h = 0, s = String(slug);
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 900;
    return 900000 + h * 100 + mi * 10 + li;
  }
  /* Real completion, from the Academy's own store — the hub never invents
     progress, and a lesson finished in the player shows as done here. */
  function academyDone(slug) {
    try {
      var s = JSON.parse(window.ONE_STORE.getItem('oneAcStore') || '{}') || {};
      var map = (s.lessons || {})[slug] || {};
      return Object.keys(map).filter(function (k) { return map[k]; });
    } catch (e) { return []; }
  }
  function libLessons(slug) {
    var cs = libCourses(), c = null, i, j, k, out = [];
    for (i = 0; i < cs.length; i++) if (cs[i] && cs[i].slug === slug) { c = cs[i]; break; }
    if (!c || !c.modules) return null;
    var done = progressOf(slug);
    for (j = 0; j < c.modules.length; j++) {
      var ls = c.modules[j].lessons || [];
      for (k = 0; k < ls.length; k++) {
        var id = ls[k].id != null ? ls[k].id : localId(slug, j, k);
        out.push({ id: id, title: ls[k].title, minutes: ls[k].minutes || 0, done: done.indexOf(String(id)) >= 0 });
      }
    }
    return out.length ? out : null;
  }
  function topicOf(slug) {
    for (var i = 0; i < SD_TOPICS.length; i++) if (SD_TOPICS[i].slug === slug) return SD_TOPICS[i];
    return null;
  }
  function topicRow(t) {
    var ls = libLessons(t.slug) || [];
    var mins = 0, i;
    for (i = 0; i < ls.length; i++) mins += Number(ls[i].minutes) || 0;
    return { t: t, lessons: ls, count: ls.length, minutes: mins, done: ls.filter(function(l){return l.done;}).length };
  }
  function progressOf(slug) {
    var all = storeJson('onex_sd_progress') || {};
    var mine = all[slug] || [];
    var real = academyDone(slug);
    var out = mine.slice();
    for (var i = 0; i < real.length; i++) if (out.indexOf(String(real[i])) < 0) out.push(String(real[i]));
    return out;
  }
  function progressSet(slug, id, on) {
    var all = storeJson('onex_sd_progress') || {};
    var list = all[slug] || [];
    var key = String(id);
    var at = list.indexOf(key);
    if (on && at < 0) list.push(key);
    if (!on && at >= 0) list.splice(at, 1);
    all[slug] = list;
    storeJson('onex_sd_progress', all);
  }
  function sdMatch(r) {
    var t = r.t;
    if (SD.filter === 'saved' && !sdSaved(t.slug)) return false;
    if (SD.filter !== 'all' && SD.filter !== 'saved') {
      var f = SD.filter.toLowerCase();
      var hay = (t.mode + ' ' + (t.tags || []).join(' ') + ' ' + t.level).toLowerCase();
      if (hay.indexOf(f) < 0) return false;
    }
    if (!SD.q) return true;
    var q = SD.q.toLowerCase();
    if ((t.title + ' ' + t.blurb + ' ' + (t.tags || []).join(' ')).toLowerCase().indexOf(q) >= 0) return true;
    for (var i = 0; i < r.lessons.length; i++) if (String(r.lessons[i].title).toLowerCase().indexOf(q) >= 0) return true;
    return false;
  }
  function sdSort(rows) {
    rows.sort(function (a, b) {
      if (SD.sort === 'az') return a.t.title < b.t.title ? -1 : a.t.title > b.t.title ? 1 : 0;
      if (SD.sort === 'short') return a.minutes - b.minutes;
      if (SD.sort === 'long') return b.minutes - a.minutes;
      if (SD.sort === 'progress') return (b.done / (b.count || 1)) - (a.done / (a.count || 1));
      return b.t.rank - a.t.rank;
    });
    return rows;
  }
  var SD_SORTS = [['popular', 'Most popular', 'star'], ['az', 'A → Z', 'globe'], ['short', 'Shortest first', 'clock'], ['long', 'Longest first', 'clock'], ['progress', 'Most progress', 'check']];
  var SD_FILTERS = [['all', 'All topics', 'sparkles'], ['confidence', 'Confidence', 'heart'], ['business english', 'Business English', 'globe'], ['meetings', 'Meetings', 'users'], ['starter', 'Starter', 'play'], ['saved', 'Saved topics', 'star']];

  function sdCard(r) {
    var t = r.t, total = r.count || (t.lessons ? t.lessons.length : 0);
    var pct = total ? Math.round(r.done / total * 100) : 0;
    var rows = r.lessons.slice(0, 30);
    var list;
    if (rows.length) {
      /* The badge carries the LESSON NUMBER (1..n), never the ids used to
         address the player: those are six-digit hashes and a badge that shows
         "915800" in a 22px circle is the kind of detail that makes a page read
         as broken. The id still rides along in data-onex-id. */
      list = rows.map(function (l, i) {
        var done = progressOf(t.slug).indexOf(String(l.id)) >= 0;
        return '<button type="button" class="onex-lesson' + (done ? ' done' : '') + '" data-onex-lesson="' + esc(t.slug) + '" data-onex-id="' + esc(l.id) + '">' +
          '<span class="onex-n">' + (done ? '✓' : (i + 1)) + '</span>' +
          '<span class="onex-lesson-t">' + esc(l.title) + '</span>' +
          '<span class="onex-lesson-m">' + esc(l.minutes ? l.minutes + ' min' : '') + '</span></button>';
      }).join('');
    } else {
      list = '<div class="onex-lesson"><span class="onex-n">★</span><span class="onex-lesson-t">' + esc(t.blurb) + '</span></div>';
    }
    return '<article class="onex-course" data-onex="1" data-onex-course="' + esc(t.slug) + '">' +
      '<div class="onex-course-cover" style="background:' + t.accent + '">' +
        '<div class="onex-cover-glyph">' + icon(t.glyph, 84, 1.6, '#fff') + '</div>' +
        '<h3>' + esc(t.title) + '</h3>' +
        '<div class="onex-course-meta">' +
          '<span class="onex-tag">' + icon(t.glyph, 13, 2.2, '#fff') + esc(t.mode) + '</span>' +
          '<span class="onex-tag">' + esc(total + ' lessons') + '</span>' +
          '<span class="onex-tag">' + esc(r.minutes + ' min') + '</span>' +
          '<span class="onex-tag">' + esc(t.level) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="onex-course-body">' +
        '<div class="onex-course-desc">' + esc(t.blurb) + '</div>' +
        (r.done ? '<div class="onex-course-foot"><div class="onex-progress"><i style="width:' + pct + '%"></i></div><span class="onex-shelf-sub">' + pct + '% done</span></div>' : '') +
        '<div class="onex-lessons">' + list + '</div>' +
        '<div class="onex-course-foot">' +
          '<button type="button" class="onex-btn" data-onex-open="' + esc(t.slug) + '">' + icon('play', 18, 2.2, '#fff') + '<span>' + (r.done ? 'Continue' : 'Open course') + '</span></button>' +
          '<button type="button" class="onex-btn onex-outline" data-onex-sheet="' + esc(t.slug) + '">' + icon('sparkles', 18, 2.2) + '<span>All ' + total + ' lessons</span></button>' +
          '<button type="button" class="onex-btn onex-outline" aria-pressed="'+sdSaved(t.slug)+'" data-onex-save="'+esc(t.slug)+'">'+icon('star',18,2.2)+'<span>'+(sdSaved(t.slug)?'Saved':'Save topic')+'</span></button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function sdHtml() {
    var rows = sdSort(SD_TOPICS.map(topicRow).filter(sdMatch));
    var all = SD_TOPICS.map(topicRow);
    var lessons = 0, minutes = 0;
    all.forEach(function (r) { lessons += r.count; minutes += r.minutes; });
    var hero = '<div class="onex-sd-hero" data-onex="1">' +
      '<div class="onex-art"></div>' +
      '<div class="onex-chip" style="margin-bottom:10px">' + icon('sparkles', 14, 2.2, '#fff') + '<span>ONE SelfDev</span></div>' +
      '<h2>Build the human skills that decide the rest</h2>' +
      '<div class="onex-sd-sub">Bite-sized lessons on charisma, presence and corporate English — a topic you can practise in ten minutes today, and prove tomorrow.</div>' +
      '<div class="onex-sd-stats">' +
        '<div class="onex-sd-stat"><b>' + all.length + '</b><span>Topics</span></div>' +
        '<div class="onex-sd-stat"><b>' + lessons + '</b><span>Lessons</span></div>' +
        '<div class="onex-sd-stat"><b>' + Math.round(minutes / 60) + 'h</b><span>Listening</span></div>' +
        '<div class="onex-sd-stat"><b>Free</b><span>For members</span></div>' +
      '</div>' +
      '<div class="onex-actions">' +
        '<button type="button" class="onex-act onex-primary" data-onex-open="unlock-your-charisma">' + icon('play', 19, 2.2) + '<span>Start Unlock Your Charisma</span></button>' +
        '<button type="button" class="onex-act" onclick="ONE_ACADEMY&&ONE_ACADEMY.go&&ONE_ACADEMY.go(\'home\')">' + icon('building', 19, 2.2, '#fff') + '<span>ONE Academy</span></button>' +
      '</div></div>';
    var tools = '<div class="onex-sd-tools" data-onex="1">' +
      '<label class="onex-sd-search">' + icon('search', 19, 2.1) +
        '<input type="search" id="onexSdQ" aria-label="Search SelfDev topics and lessons" placeholder="Search topics and lessons — charisma, meetings, voice…" value="' + esc(SD.q) + '">' +
      '</label>' +
      '<div class="onex-sd-sortwrap">' +
        SD_SORTS.map(function (s) { return '<button type="button" class="onex-chip' + (SD.sort === s[0] ? ' on' : '') + '" aria-pressed="' + (SD.sort === s[0]) + '" data-onex-sd-sort="' + s[0] + '">' + icon(s[2], 15, 2.2) + '<span>' + s[1] + '</span></button>'; }).join('') +
      '</div></div>' +
      '<div class="onex-sd-sortwrap" style="margin-bottom:16px" data-onex="1">' +
        SD_FILTERS.map(function (f) { return '<button type="button" class="onex-chip onex-ghost' + (SD.filter === f[0] ? ' on' : '') + '" aria-pressed="' + (SD.filter === f[0]) + '" data-onex-sd-filter="' + esc(f[0]) + '">' + icon(f[2], 15, 2.2) + '<span>' + esc(f[1]) + '</span></button>'; }).join('') +
      '</div>';
    var recommendation=all.find(function(r){return r.done>0&&r.done<r.count;})||all.find(function(r){return r.done<r.count;});
    var next=recommendation&&sdNext(recommendation.t.slug);
    var nextHtml=next?'<div class="onex-next"><div class="onex-next-copy"><b>Your next small win</b>'+esc(next.title)+' · '+next.minutes+' min<br>'+esc(recommendation.t.title)+' · '+recommendation.done+'/'+recommendation.count+' complete</div><button type="button" class="onex-btn" data-onex-resume="'+esc(recommendation.t.slug)+'">'+icon('play',18,2.2)+'Start next lesson</button></div>':'';
    var grid = rows.length
      ? '<div class="onex-sd-grid">' + rows.map(sdCard).join('') + '</div>'
      : '<div class="card" style="text-align:center;padding:26px;color:var(--text3)">No topic matches “' + esc(SD.q) + '” — clear the search or pick another filter.</div>';
    return '<section class="onex-sd" data-onex="1">' + hero + nextHtml + tools + grid + '</section>';
  }

  function sdPaint() {
    var C = host();
    if (!C) return;
    var box = $('.onex-sd', C);
    if (!box) {
      C.insertAdjacentHTML('afterbegin', sdHtml());
    } else {
      /* sdHtml includes the section itself: replacing its contents nested a
         second hub on every search/sort and rebound each button multiple times. */
      box.outerHTML = sdHtml();
    }
    box = $('.onex-sd', C);
    if (!box) return;
    box.setAttribute('data-onex', '1');
    ELITE.pages.selfdev = true;
    sdBind(box);
  }
  function sdBind(box) {
    var q = $('#onexSdQ', box);
    if (q) {
      q.addEventListener('input', function () {
        SD.q = q.value;
        clearTimeout(box.__onexT);
        box.__onexT = setTimeout(function () {
          var keep = q.value;
          sdPaint();
          var n = $('#onexSdQ');
          if (n) { n.value = keep; try { n.focus(); } catch (e) {} }
        }, 220);
      });
    }
    $$('[data-onex-sd-sort]', box).forEach(function (b) {
      b.addEventListener('click', function () { SD.sort = b.dataset.onexSdSort; store('onex_sd_sort', SD.sort); sdPaint(); });
    });
    $$('[data-onex-sd-filter]', box).forEach(function (b) {
      b.addEventListener('click', function () { SD.filter = (SD.filter === b.dataset.onexSdFilter && b.dataset.onexSdFilter !== 'all') ? 'all' : b.dataset.onexSdFilter; sdPaint(); });
    });
    $$('[data-onex-save]', box).forEach(function(b){b.addEventListener('click',function(){sdToggleSaved(b.dataset.onexSave);});});
    $$('[data-onex-resume]', box).forEach(function(b){b.addEventListener('click',function(){sdResume(b.dataset.onexResume);});});
    $$('[data-onex-open]', box).forEach(function (b) {
      b.addEventListener('click', function () { sdOpen(b.dataset.onexOpen); });
    });
    $$('[data-onex-sheet]', box).forEach(function (b) {
      b.addEventListener('click', function () { sdSheet(b.dataset.onexSheet); });
    });
    $$('[data-onex-lesson]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var slug = b.dataset.onexLesson, id = Number(b.dataset.onexId);
        try {
          if (window.ONE_ACADEMY && ONE_ACADEMY.openLesson && libLessons(slug)) { ONE_ACADEMY.openLesson(slug, id); return; }
        } catch (e) {}
        sdSheet(slug);
      });
    });
  }
  function sdOpen(slug) {
    var t = topicOf(slug);
    try {
      if (window.ONE_ACADEMY && ONE_ACADEMY.openCourse && libLessons(slug)) { ONE_ACADEMY.openCourse(slug); return; }
    } catch (e) {}
    toastMsg((t ? t.title : 'This topic') + ' — opening the lessons', 'ok');
    sdSheet(slug);
  }
  function sdSheet(slug) {
    var t = topicOf(slug); if (!t) return;
    var ls = libLessons(slug) || [];
    var done = progressOf(slug);
    var old = $('.onex-sd-sheet');
    if (old && old.__onexClose) old.__onexClose();
    else if (old) old.remove();
    var previousFocus=document.activeElement;
    var wrap = document.createElement('div');
    wrap.className = 'onex-sd-sheet';
    wrap.innerHTML = '<div class="onex-sd-sheetcard" role="dialog" aria-modal="true" tabindex="-1" aria-label="' + esc(t.title) + '">' +
      '<div class="onex-sd-sheethead">' +
        '<div style="flex:1"><div class="onex-chip" style="background:' + t.accent + ';border:none;color:#fff">' + icon(t.glyph, 13, 2.2, '#fff') + '<span>' + esc(t.mode) + '</span></div>' +
        '<h3 style="margin-top:10px">' + esc(t.title) + '</h3>' +
        '<div class="onex-shelf-sub" style="margin-top:5px">' + esc(t.level) + ' · ' + ls.length + ' lessons · ' + esc(Math.max(1, Math.round(ls.reduce(function (n, l) { return n + (l.minutes || 0); }, 0) / 60))) + 'h of practice</div></div>' +
        '<button type="button" class="onex-sd-x" data-onex-close="1" aria-label="Close">' + icon('back', 18, 2.3) + '</button>' +
      '</div>' +
      '<div class="onex-course-desc" style="margin-bottom:12px">' + esc(t.blurb) + '</div>' +
      '<div class="onex-lessons" style="max-height:none">' + (ls.length ? ls.map(function (l, i) {
        var isDone = done.indexOf(String(l.id)) >= 0;
        return '<button type="button" class="onex-lesson' + (isDone ? ' done' : '') + '" data-onex-sheet-lesson="' + esc(l.id) + '" data-onex-n="' + (i + 1) + '">' +
          '<span class="onex-n">' + (isDone ? '✓' : (i + 1)) + '</span>' +
          '<span class="onex-lesson-t">' + esc(l.title) + '</span>' +
          '<span class="onex-lesson-m">' + esc(l.minutes ? l.minutes + ' min' : '') + '</span></button>';
      }).join('') : '<div class="onex-lesson"><span class="onex-n">…</span><span class="onex-lesson-t">Lesson list loads with the course library.</span></div>') + '</div>' +
      '<div class="onex-course-foot" style="margin-top:14px">' +
        (ls.length ? '<button type="button" class="onex-btn" data-onex-close="1" data-onex-start="' + esc(slug) + '">' + icon('play', 18, 2.2, '#fff') + '<span>Play the first undone lesson</span></button>' : '') +
        '<button type="button" class="onex-btn onex-outline" data-onex-close="1">' + icon('check', 18, 2.2) + '<span>Close</span></button>' +
      '</div></div>';
    document.body.appendChild(wrap);
    function close() { wrap.remove();document.removeEventListener('keydown',onKey);if(previousFocus&&previousFocus.isConnected)previousFocus.focus({preventScroll:true}); }
    function onKey(e){
      if(e.key==='Escape'){e.preventDefault();close();}
      if(e.key==='Tab'){var items=$$('button:not([disabled]),[tabindex="0"]',wrap),first=items[0],last=items[items.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog)){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
    }
    wrap.__onexClose=close;
    document.addEventListener('keydown',onKey);
    var dialog=$('.onex-sd-sheetcard',wrap);if(dialog)dialog.focus();
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    $$('[data-onex-close]', wrap).forEach(function (b) { b.addEventListener('click', function () { var slug=b.dataset.onexStart;close();if(slug)sdResume(slug); }); });
    $$('[data-onex-sheet-lesson]', wrap).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = Number(b.dataset.onexSheetLesson);
        try { if (window.ONE_ACADEMY && ONE_ACADEMY.openLesson && libLessons(slug)) { close(); ONE_ACADEMY.openLesson(slug, id); return; } } catch (e) {}
        var on = progressOf(slug).indexOf(String(id)) < 0;
        progressSet(slug, id, on);
        b.classList.toggle('done', on);
        var n = b.querySelector('.onex-n');
        if (n) n.textContent = on ? '✓' : (b.dataset.onexN || '•');
      });
    });
  }

  /* ONE Learn and ONE SelfDev are the SAME physical page in this app (the
     Academy's panes are merged into one route), so neither `cur` nor the page
     title can tell them apart — the module has to say which pane it is
     rendering. ONE_ACADEMY.go() is that signal: the SelfDev tile and the menu
     both call go('one-academy-smalltalk'), while the Learn menu opens the
     catalogue. The pane's own copy is the fallback for a paint that lands
     before the hook. */
  function hookAcademy() {
    try {
      var AC = window.ONE_ACADEMY;
      if (!AC || typeof AC.go !== 'function' || AC.go.__onexHooked) return;
      var orig = AC.go;
      var wrapped = function (v) { try { ELITE.acTarget = String(v); } catch (e) {} return orig.apply(this, arguments); };
      wrapped.__onexHooked = true;
      AC.go = wrapped;
    } catch (e) {}
  }
  function decorateSelfDev() {
    var C = host();
    hookAcademy();
    if (!C) return;
    /* Never take over a chat, a lesson player or a quiz: the hub belongs on the
       SelfDev landing screen. */
    if ($('#chatPage', C) || $('.onex-sd-sheet') || $('#acLessonPage')) return;
    var isSelfDevPane = ELITE.acTarget === 'one-academy-smalltalk' || ELITE.acTarget === 'small-talk' ||
      /flagship communication programme/.test(C.textContent || '');
    if (!isSelfDevPane) return;
    /* …and never on the Learn catalogue, which is a different pane of the same
       page: its own headings are the tell. The stored target cannot be trusted
       forever (the Academy routes through this one URL for every pane). */
    var txt = C.textContent || '';
    if (txt.indexOf('The catalogue') >= 0 || txt.indexOf('Continue learning') >= 0) return;
    if (!$('.ac-sec', C) && !$('.ac-course', C) && !$('.ac-hero', C)) return;
    if (!$('.onex-sd', C)) { sdPaint(); return; }
    /* The Academy repaints this whole host on its own navigations: if the hub
       is still the first child and the programme below is intact, leave it. */
    if (C.firstElementChild && C.firstElementChild.classList.contains('onex-sd')) return;
    var box = $('.onex-sd', C);
    if (box) { C.insertBefore(box, C.firstElementChild); }
    else sdPaint();
  }
  ELITE.selfdev = { paint: sdPaint, open: sdOpen, sheet: sdSheet, topics: SD_TOPICS, next: sdNext, resume: sdResume };
  if(window.ONE_STORE){
    ONE_STORE.whenReady(function(){var saved=store('onex_sd_sort');if(SD_SORTS.some(function(s){return s[0]===saved;}))SD.sort=saved;if($('.onex-sd'))sdPaint();});
    ONE_STORE.on('oneAcStore',function(){if($('.onex-sd')&&!$('#acLessonPage'))sdPaint();});
    ONE_STORE.on('onex_sd_saved',function(){if($('.onex-sd'))sdPaint();});
  }

  /* exports for the harness */
  ELITE.dock = { enforce: enforceDock, height: dockHeight, lift: dockLift };
  ELITE.style = { install: installStyles };
  ELITE.hero = { decorate: decorateHero, table: PAGES };
  ELITE.screens = { tv: decorateTVPage, music: decorateMusicPage, calls: decorateCallsPage, chat: decorateChatThread };
  ELITE.run = run;
  installStyles();
  installIcons();
  watchDock();
  watchOverlays();
  hookAcademy();
  hookShow();
  observe();
  schedule();
  window.addEventListener('load', schedule, { once: true });
  ELITE.ready = true;
  try { console.log('%c ONE Elite ready ','background:#0E6B7A;color:#fff;border-radius:4px'); } catch (e) {}
})();
