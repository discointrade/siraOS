/* ============================================================================
 * ONE Polish — messaging, avatars, icons and composer upgrades
 * ----------------------------------------------------------------------------
 * Everything here is additive: the module re-registers a handful of globals
 * from dashboard.html with better versions. Nothing is removed, so any code
 * path that misses these upgrades still works exactly as before.
 *
 *   · ICONS     — one unified, modern, retinal-crisp set (24px grid, 1.7 stroke)
 *   · AVATARS   — photo-first, bigger, no frames / crowns / admin badges
 *   · PIN LIST  — WhatsApp-exact: edge-to-edge rows, no separators, real
 *                 unread counters on every conversation
 *   · COMPOSER  — translator with a language sheet, richer emoji, and an
 *                 AI Enhance engine with tones, lengths and quick rewrites
 * ========================================================================== */
(function () {
  'use strict';
  if (window.ONE_POLISH) return;
  window.ONE_POLISH = true;

  const E = window.esc || function (s) { return String(s == null ? '' : s); };
  const esc = E;
  const $ = function (id) { return document.getElementById(id); };

  /* Attribute-safe JS string literal for inline handlers. JSON.stringify()
     cannot be used inside onclick="…": its own double quotes close the
     attribute, so the handler compiles to a SyntaxError and the click does
     nothing at all. Escape for HTML, then for the JS single-quoted literal. */
  const jsq = function (s) {
    const str = String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    return "'" + str + "'";
  };

  /* ====================================================================== *
   * 1 · ICONS — one coherent family. Every glyph sits on the same 24px grid,
   *     the same 1.7 optical stroke, round caps and joins, and is drawn at
   *     the same visual weight so the whole app reads as one system.
   * ====================================================================== */
  const ICONS = {
    /* navigation */
    back: '<path d="M14.5 4.8 7.4 12l7.1 7.2"/>',
    chevronRight: '<path d="m9.5 4.8 7.1 7.2-7.1 7.2"/>',
    chevronDown: '<path d="m4.8 9.5 7.2 7.1 7.2-7.1"/>',
    chevronUp: '<path d="m4.8 14.5 7.2-7.1 7.2 7.1"/>',
    close: '<path d="M6.2 6.2 17.8 17.8M17.8 6.2 6.2 17.8"/>',
    plus: '<path d="M12 5.2v13.6M5.2 12h13.6"/>',
    menu: '<path d="M4 7.2h16M4 12h16M4 16.8h10"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2.2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2.2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2.2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2.2"/>',
    home: '<path d="M3.2 10.6 12 3.3l8.8 7.3"/><path d="M5.6 9.6V20a1 1 0 0 0 1 1h3.1v-5.6h4.6V21h3.1a1 1 0 0 0 1-1V9.6"/>',

    /* messaging */
    chat: '<path d="M20.5 11.4a7.9 7.9 0 0 1-8.1 7.9H4.6l1.7-3.1a7.9 7.9 0 1 1 14.2-4.8Z"/>',
    chatNew: '<path d="M20.5 11.4a7.9 7.9 0 0 1-8.1 7.9H4.6l1.7-3.1a7.9 7.9 0 1 1 14.2-4.8Z"/><path d="M12 8.6v5.4M9.3 11.3h5.4"/>',
    chatFill: '<path d="M20.5 11.4a7.9 7.9 0 0 1-8.1 7.9H4.6l1.7-3.1a7.9 7.9 0 1 1 14.2-4.8Z" fill="currentColor" stroke="none"/>',
    send: '<path d="M4.3 11.7 20.4 4.2l-6.2 15.7-2.4-6.1z"/><path d="m11.8 13.8 8.6-9.6"/>',
    reply: '<path d="M9.4 5.6 4.6 10l4.8 4.4"/><path d="M4.6 10h8.2a6 6 0 0 1 6 6v2.4"/>',
    forward: '<path d="M14.6 5.6 19.4 10l-4.8 4.4"/><path d="M19.4 10h-8.2a6 6 0 0 0-6 6v2.4"/>',
    smile: '<circle cx="12" cy="12" r="8.8"/><path d="M8.3 14.2a4.6 4.6 0 0 0 7.4 0"/><path d="M9.3 9.6h.01M14.7 9.6h.01"/>',
    attach: '<path d="M18.4 11.3 12 17.7a4 4 0 0 1-5.7-5.7l7-7a2.8 2.8 0 1 1 4 4l-6.9 6.9a1.5 1.5 0 0 1-2.1-2.1l6-6"/>',
    camera: '<path d="M8.3 6.6 9.6 4.8a1.6 1.6 0 0 1 1.3-.6h2.2a1.6 1.6 0 0 1 1.3.6l1.3 1.8h2.6A2.4 2.4 0 0 1 20.7 9v8.7a2.4 2.4 0 0 1-2.4 2.4H5.7a2.4 2.4 0 0 1-2.4-2.4V9a2.4 2.4 0 0 1 2.4-2.4Z"/><circle cx="12" cy="13" r="3.3"/>',
    mic: '<rect x="9.1" y="3" width="5.8" height="10.8" rx="2.9"/><path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0"/><path d="M12 17.8V21"/>',
    micOff: '<path d="m3.6 3.6 16.8 16.8"/><path d="M9.1 6.1a2.9 2.9 0 0 1 5.8.8v4.6a2.9 2.9 0 0 1-.5 1.6"/><path d="M5.6 11.4a6.4 6.4 0 0 0 10.2 5.1"/><path d="M18.4 11.4c0 .8-.1 1.5-.4 2.2"/><path d="M12 17.8V21"/>',
    phone: '<path d="M7.1 3.9 9 3.3c.6-.2 1.3.1 1.5.7l1 2.5c.2.5 0 1.1-.4 1.5l-1.2 1.1a12.2 12.2 0 0 0 4.9 4.9l1.1-1.2c.4-.4 1-.6 1.5-.4l2.5 1c.6.2.9.9.7 1.5l-.6 1.9c-.2.7-.8 1.2-1.5 1.2C11.6 18.5 5.5 12.4 5.9 5.4c0-.7.5-1.3 1.2-1.5Z"/>',
    video: '<rect x="2.6" y="6.4" width="13.2" height="11.2" rx="2.6"/><path d="m15.8 10.4 5.6-3.3v9.8l-5.6-3.3"/>',
    phoneOff: '<path d="m3.6 3.6 16.8 16.8"/><path d="M7.1 3.9 9 3.3c.6-.2 1.3.1 1.5.7l1 2.5c.2.5 0 1.1-.4 1.5l-1.2 1.1a12.2 12.2 0 0 0 4.9 4.9"/><path d="M5.9 5.4c-.3 7 5.7 13.1 12.7 12.8"/>',
    pin: '<path d="M9.5 3.3h5a1 1 0 0 1 1 1v3.4l2 2.6v1.6H6.5V10.3l2-2.6V4.3a1 1 0 0 1 1-1Z"/><path d="M12 12v8.7"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.6 15.6 4.1 4.1"/>',
    more: '<circle cx="12" cy="5.4" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="18.6" r="1.5"/>',
    trash: '<path d="M4.6 7h14.8"/><path d="M9.4 7V5.4a1.4 1.4 0 0 1 1.4-1.4h2.4a1.4 1.4 0 0 1 1.4 1.4V7"/><path d="M6.5 7l.9 12a1.6 1.6 0 0 0 1.6 1.5h6a1.6 1.6 0 0 0 1.6-1.5L17.5 7"/>',
    copy: '<rect x="8.6" y="3.5" width="11.4" height="11.4" rx="2.6"/><path d="M15.4 17.6v.3a2.6 2.6 0 0 1-2.6 2.6H6.1a2.6 2.6 0 0 1-2.6-2.6v-6.7a2.6 2.6 0 0 1 2.6-2.6h.3"/>',
    star: '<path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8Z"/>',
    bell: '<path d="M18.1 9.7a6.1 6.1 0 1 0-12.2 0c0 6-2.4 7-2.4 7h17s-2.4-1-2.4-7Z"/><path d="M10 19.8a2.2 2.2 0 0 0 4 0"/>',
    bellOff: '<path d="m3.6 3.6 16.8 16.8"/><path d="M18.1 9.7a6.1 6.1 0 0 0-9-5.4M5.9 9.7c0 6-2.4 7-2.4 7h11.4"/><path d="M10 19.8a2.2 2.2 0 0 0 4 0"/>',
    tag: '<path d="M11.3 3.6H5.5a1.9 1.9 0 0 0-1.9 1.9v5.8c0 .5.2 1 .6 1.3l7.6 7.6a1.9 1.9 0 0 0 2.7 0l5.8-5.8a1.9 1.9 0 0 0 0-2.7l-7.6-7.6a1.9 1.9 0 0 0-1.4-.5Z"/><circle cx="8.3" cy="8.3" r="1.4"/>',
    note: '<path d="M5.2 3.6h13.6a1.5 1.5 0 0 1 1.5 1.5v8.3L13.9 20.4H5.2a1.5 1.5 0 0 1-1.5-1.5V5.1a1.5 1.5 0 0 1 1.5-1.5Z"/><path d="M20.3 13.4h-6.4v7"/><path d="M7.4 8.4h9.2M7.4 11.6h6"/>',
    album: '<rect x="3.4" y="3.6" width="17.2" height="16.8" rx="3"/><circle cx="12" cy="12" r="3.3"/><circle cx="12" cy="12" r="1"/>',
    contacts: '<rect x="3.4" y="4.6" width="17.2" height="14.8" rx="3"/><circle cx="9.4" cy="10.4" r="2"/><path d="M6.2 16c.7-1.7 2-2.4 3.6-1.8"/><path d="M14 9.6h4M14 13h3.2"/>',
    image: '<rect x="3.4" y="4.6" width="17.2" height="14.8" rx="3"/><circle cx="9" cy="10" r="1.7"/><path d="m4.4 17.4 4.4-4.1 3.4 3 3-2.7 4.4 4"/>',
    file: '<path d="M13.6 3.6H7.4a2.4 2.4 0 0 0-2.4 2.4v12a2.4 2.4 0 0 0 2.4 2.4h9.2a2.4 2.4 0 0 0 2.4-2.4V9.2Z"/><path d="M13.6 3.6v5.6H19"/>',
    timer: '<circle cx="12" cy="13.3" r="7.4"/><path d="M12 9.7v3.6l2.5 2.5"/><path d="M9.6 2.6h4.8"/>',
    lock: '<rect x="4.9" y="10.4" width="14.2" height="10.1" rx="2.6"/><path d="M8 10.4V7.5a4 4 0 0 1 8 0v2.9"/>',
    globe: '<circle cx="12" cy="12" r="8.8"/><path d="M3.2 12h17.6"/><path d="M12 3.2a14.4 14.4 0 0 1 0 17.6M12 3.2a14.4 14.4 0 0 0 0 17.6"/>',
    sparkles: '<path d="m12 3.6 1.7 5.1 5.1 1.7-5.1 1.7L12 17.2l-1.7-5.1L5.2 10.4l5.1-1.7Z"/><path d="m18.4 15.6.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/>',
    wand: '<path d="M4.2 19.8 15 9"/><path d="M13.2 6.6 17.4 2.4"/><path d="M17.4 2.4 21.6 6.6"/><path d="M9.6 3.6v2.4M8.4 4.8h2.4M19.2 14.4h2.4M20.4 13.2v2.4"/>',
    highlight: '<path d="M9.6 14.4 3.6 20.4"/><path d="m12.8 3.5 7.7 7.7-6.9 2.8-3.6-3.6Z"/><path d="m6.6 15.6 2 1.8"/>',

    /* education / academy */
    graduation: '<path d="M2.6 8.7 12 4.2l9.4 4.5-9.4 4.5Z"/><path d="M6.4 10.9v4.6c0 1.5 2.5 2.7 5.6 2.7s5.6-1.2 5.6-2.7v-4.6"/><path d="M21.4 8.7v6"/>',
    book: '<path d="M4.2 19.4V6.2a2.8 2.8 0 0 1 2.8-2.8h13v13.4H7a2.8 2.8 0 0 0-2.8 2.6Z"/><path d="M4.2 19.4a2.5 2.5 0 0 0 2.5 2.5h13.3v-2"/>',
    play: '<path d="M8.4 5.6 18.6 12 8.4 18.4Z"/>',
    pause: '<rect x="7.4" y="5.6" width="3.2" height="12.8" rx="1.2"/><rect x="13.4" y="5.6" width="3.2" height="12.8" rx="1.2"/>',
    certificate: '<circle cx="12" cy="9.7" r="5.3"/><path d="m8.6 14.2-.9 6.2 4.3-2.4 4.3 2.4-.9-6.2"/>',
    target: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="4.9"/><circle cx="12" cy="12" r="1.5"/>',
    lightbulb: '<path d="M9 16.6a6 6 0 1 1 6 0v1.6H9Z"/><path d="M9.8 18.2h4.4M10.4 20.6h3.2"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8.2 16.4v-4.6M12.4 16.4V7.8M16.6 16.4v-7"/>',

    /* work / career */
    briefcase: '<rect x="3.2" y="7.4" width="17.6" height="12.4" rx="2.8"/><path d="M8.6 7.4V6a2.4 2.4 0 0 1 2.4-2.4h2a2.4 2.4 0 0 1 2.4 2.4v1.4"/><path d="M3.2 12.4h17.6"/>',
    building: '<rect x="5" y="3.6" width="14" height="16.8" rx="2"/><path d="M9.2 7.6h1.6M13.2 7.6h1.6M9.2 11.2h1.6M13.2 11.2h1.6M9.2 14.8h1.6M13.2 14.8h1.6"/><path d="M10.4 20.4v-3h3.2v3"/>',
    users: '<circle cx="9.4" cy="8.4" r="3.2"/><path d="M3.4 19.6a6 6 0 0 1 12 0"/><path d="M15.6 5.8a3.2 3.2 0 1 1 .4 6"/><path d="M16.9 14.5a6 6 0 0 1 3.7 5.1"/>',
    user: '<circle cx="12" cy="8.2" r="3.6"/><path d="M5.2 20a6.8 6.8 0 0 1 13.6 0"/>',
    id: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.7" cy="10.6" r="1.9"/><path d="M13.4 9.4h4.6M13.4 12.4h3.6"/><path d="M5.7 15.6c.8-1.6 2.3-2.2 3.9-1.6"/>',
    key: '<circle cx="8.2" cy="15.8" r="3.6"/><path d="m10.9 13.2 7.6-7.6"/><path d="m16.3 7.8 2 2M14.1 10l2 2"/>',

    /* money / life */
    wallet: '<path d="M3.4 7.4A2.4 2.4 0 0 1 5.8 5h12.6v2.4"/><rect x="3.4" y="7.4" width="17.2" height="11.8" rx="2.6"/><circle cx="16.4" cy="13.4" r="1.3"/>',
    shield: '<path d="M12 3.2 19.4 6v6.1c0 4.4-3.1 7.2-7.4 8.6-4.3-1.4-7.4-4.2-7.4-8.6V6Z"/><path d="m9.1 11.9 2.2 2.2 3.7-4.2"/>',
    heart: '<path d="M12 19.8s-7.4-4.3-7.4-9.3a4.2 4.2 0 0 1 7.4-2.6 4.2 4.2 0 0 1 7.4 2.6c0 5-7.4 9.3-7.4 9.3Z"/>',
    calendar: '<rect x="3.4" y="5.2" width="17.2" height="15.4" rx="3.2"/><path d="M3.4 9.6h17.2"/><path d="M8 3.2v4M16 3.2v4"/><path d="M7.4 13.4h3M7.4 16.6h5"/>',
    clock: '<circle cx="12" cy="12" r="8.8"/><path d="M12 7.2V12l3.2 2.1"/>',
    map: '<path d="m9 4.2-5.4 2v13.6L9 17.8l6 2 5.4-2V4.2l-5.4 2Z"/><path d="M9 4.2v13.6M15 6.2v13.6"/>',
    cloud: '<path d="M7.2 18.6a4.4 4.4 0 0 1-.4-8.8 5.7 5.7 0 0 1 11 1.1 4.1 4.1 0 0 1-.7 7.7Z"/>',
    download: '<circle cx="12" cy="12" r="8.8"/><path d="M12 7.4v7"/><path d="m9 11.6 3 3 3-3"/><path d="M8.2 17.6h7.6"/>',
    upload: '<circle cx="12" cy="12" r="8.8"/><path d="M12 16.6v-7"/><path d="m9 12.4 3-3 3 3"/><path d="M8.2 6.4h7.6"/>',
    share: '<circle cx="17.4" cy="6" r="2.6"/><circle cx="6.6" cy="12" r="2.6"/><circle cx="17.4" cy="18" r="2.6"/><path d="m8.9 10.8 6.2-3.5M8.9 13.2l6.2 3.5"/>',
    link: '<path d="M10.4 13.6a3.6 3.6 0 0 0 5.1 0l2.6-2.6a3.6 3.6 0 0 0-5.1-5.1l-1 1"/><path d="M13.6 10.4a3.6 3.6 0 0 0-5.1 0l-2.6 2.6a3.6 3.6 0 0 0 5.1 5.1l1-1"/>',

    /* system */
    settings: '<circle cx="12" cy="12" r="3.1"/><path d="M12 3.4v2.4M12 18.2v2.4M20.6 12h-2.4M5.8 12H3.4M18.1 5.9l-1.7 1.7M7.6 16.4l-1.7 1.7M18.1 18.1l-1.7-1.7M7.6 7.6 5.9 5.9"/>',
    refresh: '<path d="M20.2 11.4a8.2 8.2 0 1 0-2.6 6.2"/><path d="M20.4 4.6v4.2h-4.2"/>',
    moon: '<path d="M20.2 13.6A8.2 8.2 0 0 1 10.4 3.8a8.2 8.2 0 1 0 9.8 9.8Z"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M21.4 12h-2.2M4.8 12H2.6M18.6 5.4l-1.6 1.6M7 17l-1.6 1.6M18.6 18.6 17 17M7 7 5.4 5.4"/>',
    eye: '<path d="M2.6 12S6 5.8 12 5.8 21.4 12 21.4 12 18 18.2 12 18.2 2.6 12 2.6 12Z"/><circle cx="12" cy="12" r="3.2"/>',
    info: '<circle cx="12" cy="12" r="8.8"/><path d="M12 11.2v5M12 7.9h.01"/>',
    check: '<path d="m5 12.6 4.6 4.6L19 6.8"/>',
    checkDouble: '<path d="m2.6 12.6 4.2 4.2L15 7.4"/><path d="m10.4 15.6 1.2 1.2L22.2 6.4"/>',
    filter: '<path d="M3.6 5.6h16.8l-6.6 7.6v5.2l-3.6 2v-7.2Z"/>',
    zap: '<path d="M13.6 2.6 5.4 13.4h5.4l-.8 8 8.2-10.8h-5.4Z"/>',
    crown: '<path d="M4 18.2h16l-1.4-9.4-4 3.2L12 5.4 9.4 12l-4-3.2Z"/>',
    flag: '<path d="M6.2 3.4v17.2"/><path d="M6.2 4.8h11.2l-2.4 3.6 2.4 3.6H6.2"/>',
    eyeOff: '<path d="m3.6 3.6 16.8 16.8"/><path d="M9.6 6.2A9.6 9.6 0 0 1 12 5.8c6 0 9.4 6.2 9.4 6.2a17 17 0 0 1-2.6 3.4"/><path d="M6.4 8.1A17 17 0 0 0 2.6 12S6 18.2 12 18.2c1 0 1.9-.2 2.7-.5"/><path d="M9.9 10.1a3.2 3.2 0 0 0 4.2 4.6"/>',
    edit: '<path d="M4 20h4.2L20 8.2a2.4 2.4 0 0 0 0-3.4l-.8-.8a2.4 2.4 0 0 0-3.4 0L4 15.8Z"/><path d="m14.6 5.4 4 4"/>',
    arrowUp: '<path d="M12 19.4V5.2"/><path d="m6.6 10.6 5.4-5.4 5.4 5.4"/>',
    arrowDown: '<path d="M12 4.6v14.2"/><path d="m17.4 13.4-5.4 5.4-5.4-5.4"/>',
    spark: '<path d="M12 3.4 13.9 9.4 19.9 11.3 13.9 13.2 12 19.2 10.1 13.2 4.1 11.3 10.1 9.4Z"/>',
    radio: '<circle cx="12" cy="12" r="2.6"/><path d="M7.4 7.4a6.5 6.5 0 0 0 0 9.2M16.6 16.6a6.5 6.5 0 0 0 0-9.2"/><path d="M4.4 4.4a10.8 10.8 0 0 0 0 15.2M19.6 19.6a10.8 10.8 0 0 0 0-15.2"/>',
    tv: '<rect x="2.6" y="4.6" width="18.8" height="13.4" rx="3"/><path d="m8.6 21.4 3.4-3.4 3.4 3.4"/><path d="M7 9h4M7 12h7"/>',
    brain: '<path d="M9.6 4.2a3 3 0 0 0-3 3 2.8 2.8 0 0 0-1.6 5 2.8 2.8 0 0 0 2.2 4.4 3 3 0 0 0 5.4-1.9V6.9a2.7 2.7 0 0 0-3-2.7Z"/><path d="M14.4 4.2a3 3 0 0 1 3 3 2.8 2.8 0 0 1 1.6 5 2.8 2.8 0 0 1-2.2 4.4 3 3 0 0 1-5.4-1.9"/>',
    palette: '<path d="M12 3.4a8.6 8.6 0 1 0 0 17.2c1.4 0 2.2-.9 2.2-1.9s-.8-1.7-.8-2.6c0-1 .8-1.7 1.9-1.7h1.6a3.6 3.6 0 0 0 3.5-3.8C20.2 6.6 16.6 3.4 12 3.4Z"/><circle cx="8" cy="10" r="1.3"/><circle cx="12" cy="7.6" r="1.3"/><circle cx="15.8" cy="10" r="1.3"/>',
  };

  // Merge into the dashboard's own map so anything that reads ICON directly
  // (the vector sprite, one-upgrade's mapIcon, future modules) sees them too.
  try { if (typeof ICON === 'object' && ICON) for (const k in ICONS) ICON[k] = ICONS[k]; } catch (e) {}

  const LEGACY = { pinping: 'chat', ai: 'sparkles', people: 'users', contacts: 'user', profile: 'user', passport: 'id', crypto: 'zap', money: 'wallet', medical: 'heart', legal: 'flag', insurance: 'shield', family: 'users', travel: 'map', journal: 'book', downloads: 'download', about: 'info', tasks: 'check', email: 'send', soundboost: 'radio' };

  function ic(name, size, stroke, sw) {
    size = size || 18;
    stroke = stroke || 'currentColor';
    sw = sw || 1.7;
    let body = ICONS[name];
    if (!body) {
      try { body = (typeof ICON === 'object' && ICON && ICON[LEGACY[name] || name]) || null; } catch (e) { body = null; }
    }
    if (!body) {
      try { body = (typeof ICON === 'object' && ICON && ICON.profile) || ''; } catch (e) { body = ''; }
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + stroke +
      '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round" ' +
      'shape-rendering="geometricPrecision" aria-hidden="true" style="display:block;flex-shrink:0">' + body + '</svg>';
  }
  window.ic = ic;
  window.ONE_ICONS = ICONS;

  /* ====================================================================== *
   * 2 · AVATARS — photo-first, bigger, and completely clean.
   *     WhatsApp shows a person, not a trophy cabinet: no gradient frames,
   *     no crown badges, no admin marks on any contact image, anywhere.
   * ====================================================================== */

  /** Explicit switch, so the frame store can still show off a frame on the
   *  Avatar Studio page while the rest of the app stays clean. */
  window.ONE_CLEAN_AVATARS = true;

  function initialsOf(o) {
    const n = (o && (o.name || o.displayName || o.firstName)) || '?';
    return String(n).trim().split(/\s+/).map(function (w) { return w[0] || ''; }).join('').substring(0, 2).toUpperCase();
  }

  function fallbackDiv(o, s) {
    return '<div style="width:100%;height:100%;border-radius:50%;background:var(--grad1,#0A50B4);color:#fff;display:flex;align-items:center;justify-content:center;font-size:' +
      Math.round(s / 2.45) + 'px;font-weight:700;letter-spacing:-.5px">' + E(initialsOf(o)) + '</div>';
  }

  /** WhatsApp-exact avatar: a clean circle, sized generously, no ornament. */
  function chatAvatar(c, size, active) {
    c = c || {};
    const s = size || 48;
    const ring = active ? 'box-shadow:0 0 0 2.5px rgba(22,199,154,.55)' : 'box-shadow:0 1px 3px rgba(0,0,0,.16)';
    const inner = c.photoUrl || c.avatarUrl || c.photo_url || c.avatar_url || '';
    const img = inner
      ? '<img src="' + esc(inner) + '" alt="" loading="lazy" decoding="async" ' +
        'onerror="this.onerror=null;this.replaceWith(Object.assign(document.createElement(\'div\'),{textContent:\'' + initialsOf(c).replace(/'/g, '') + '\',style:\'width:100%;height:100%;border-radius:50%;background:var(--grad1,#0A50B4);color:#fff;display:flex;align-items:center;justify-content:center;font-size:' + Math.round(s / 2.45) + 'px;font-weight:700\'}))" ' +
        'style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;background:var(--bg3)">'
      : fallbackDiv(c, s);
    return '<div style="position:relative;width:' + s + 'px;height:' + s + 'px;flex-shrink:0;border-radius:50%;overflow:hidden;' + ring + '">' + img + '</div>';
  }
  window.chatAvatar = chatAvatar;

  /** Crowns next to contact names are gone app-wide — premium status still
   *  lives on the Premium page and the profile card, just not on people. */
  function peerCrown() { return ''; }
  window.peerCrown = peerCrown;

  /** The contact-info sheet's big portrait — one clean circle, no ring art. */
  window.ONE_AVATAR_PORTRAIT = function (photo, name, size) {
    const s = size || 116;
    return '<div style="width:' + s + 'px;height:' + s + 'px;border-radius:50%;margin:0 auto 14px;overflow:hidden;box-shadow:0 14px 40px -14px rgba(0,0,0,.55)">' +
      (photo
        ? '<img src="' + esc(photo) + '" style="width:100%;height:100%;object-fit:cover;display:block" onerror="this.replaceWith(Object.assign(document.createElement(\'div\'),{textContent:\'' + String(name || '?').split(/\s+/).map(function (w) { return w[0] || ''; }).join('').substring(0, 2).toUpperCase() + '\',style:\'width:100%;height:100%;background:var(--grad1);color:#fff;display:flex;align-items:center;justify-content:center;font-size:' + Math.round(s / 2.6) + 'px;font-weight:800\'}))">'
        : fallbackDiv({ name: name }, s)) +
      '</div>';
  };

  /* ====================================================================== *
   * 3 · PIN CHAT LIST — WhatsApp-exact
   *     · full-bleed, edge-to-edge list (no page gutter, no rounded card)
   *     · NO separator rules between conversations — spacing does the work
   *     · a real unread counter on every row, always the exact number
   *     · large clean avatars, bold unread type, green tick states
   * ====================================================================== */
  function polishStyles() {
    if ($('onePolishStyles')) return;
    const s = document.createElement('style');
    s.id = 'onePolishStyles';
    s.textContent = [
      '.oneBleed{margin:-24px;width:auto;max-width:none}',
      '@media(max-width:560px){.oneBleed{margin:-16px}}',
      '.waTop{position:sticky;top:0;z-index:6;background:var(--bg2);border-bottom:1px solid var(--bg4);padding:12px 16px 10px}',
      '.waTitleRow{display:flex;align-items:center;gap:10px}',
      '.waTitle{font-size:27px;font-weight:800;letter-spacing:-.8px;color:var(--text);flex:1;line-height:1.1}',
      '.waIconBtn{width:40px;height:40px;border-radius:50%;border:none;background:transparent;color:var(--accent);cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:background .15s}',
      '.waIconBtn:hover{background:var(--bg3)}',
      '.waAvatarBtn{width:40px;height:40px;border-radius:50%;border:none;padding:0;overflow:hidden;cursor:pointer;flex-shrink:0;background:var(--accent);display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;font-weight:800}',
      '.waSub{font-size:11.5px;color:var(--text3);margin-top:3px;display:flex;align-items:center;gap:6px}',
      '.waSearch{display:flex;align-items:center;gap:10px;margin-top:11px;background:var(--bg3);border:1px solid transparent;border-radius:100px;padding:9px 14px}',
      '.waSearch:focus-within{border-color:var(--accent)}',
      '.waSearch input{flex:1;min-width:0;border:none;background:transparent;outline:none;font-size:16px;color:var(--text);font-family:inherit}',
      '.waSearchClear{border:0;background:var(--bg4);color:var(--text);border-radius:50%;width:32px;height:32px;cursor:pointer}',
      '.waResultCount{font-size:12px;color:var(--text3);padding:10px 16px;min-height:32px}',
      '.waRow:focus-visible,.waPa:focus-visible,.ochip:focus-visible{outline:3px solid var(--accent);outline-offset:-3px}',
      '.waDraft{color:var(--accent-t);font-weight:800}',
      '.waList{background:var(--card);padding:6px 0 10px}',
      '.waRow{display:flex;align-items:center;gap:14px;padding:10px 16px;cursor:pointer;border-radius:16px;transition:background .14s;position:relative}',
      '.waRow:hover{background:var(--bg3)}',
      '.waRow:active{background:var(--bg4)}',
      '.waRow.unread{background:rgba(22,199,154,.06)}',
      '.waRow.unread:hover{background:rgba(22,199,154,.11)}',
      '.waNameRow{display:flex;align-items:baseline;justify-content:space-between;gap:10px}',
      '.waName{font-size:16.5px;font-weight:600;letter-spacing:-.25px;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.waRow.unread .waName{font-weight:800}',
      '.waTime{font-size:11.5px;color:var(--text3);flex-shrink:0;font-weight:500}',
      '.waRow.unread .waTime{color:#16C79A;font-weight:800}',
      '.waPreview{display:flex;align-items:center;gap:6px;margin-top:2px}',
      '.waPrevText{font-size:13.8px;color:var(--text3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;min-width:0;line-height:1.35}',
      '.waRow.unread .waPrevText{color:var(--text2);font-weight:600}',
      '.waBadge{min-width:23px;height:23px;padding:0 7px;border-radius:100px;background:#25D366;color:#04150C;font-size:11.5px;font-weight:900;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 12px -3px rgba(37,211,102,.65);margin-top:2px}',
      '.waTicks{display:inline-flex;align-items:center;flex-shrink:0;opacity:.85}',
      '.waDot{position:absolute;bottom:9px;right:13px;width:13px;height:13px;border-radius:50%;border:2.5px solid var(--card)}',
      '.waFab{position:fixed;right:18px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:965;width:58px;height:58px;border-radius:19px;border:none;background:linear-gradient(135deg,#25D366,#128C7E);box-shadow:0 12px 30px -8px rgba(37,211,102,.75);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .18s}',
      '.waFab:hover{transform:scale(1.06)}',      '.waEmpty{text-align:center;padding:56px 22px;color:var(--text3)}',
      '.waEmpty b{font-size:16px;font-weight:900;color:var(--text)}',

      /* ---- Chats page app panel (this IS the page header) --------------- */
      '.waIconSolid{border-radius:15px;background:linear-gradient(135deg,#25D366,#128C7E);color:#fff}',
      '.waPanel{display:flex;gap:8px;margin-top:13px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}',
      '.waPanel::-webkit-scrollbar{display:none}',
      '.waPa{display:flex;align-items:center;gap:8px;padding:10px 15px;border-radius:15px;border:1px solid var(--bg4);background:var(--bg3);color:var(--text);font-size:12.5px;font-weight:800;cursor:pointer;white-space:nowrap;flex-shrink:0;font-family:inherit;letter-spacing:-.1px}',
      '.waPa:active{transform:scale(.96)}',
      '.waPa b{font-size:15px;line-height:1}',
      '.waOnline{display:flex;gap:11px;margin-top:13px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}',
      '.waOnline::-webkit-scrollbar{display:none}',
      '.waOnlineAv{position:relative;background:none;border:none;padding:0;cursor:pointer;flex-shrink:0}',
      '.waOnlineAv i{position:absolute;bottom:1px;right:1px;width:13px;height:13px;border-radius:50%;background:#25D366;border:2.5px solid var(--bg2)}',
      '.waChips{display:flex;gap:8px;margin-top:12px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}',
      '.waChips::-webkit-scrollbar{display:none}',
      '.ochip{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:100px;border:1px solid var(--bg4);background:transparent;color:var(--text3);font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;flex-shrink:0;font-family:inherit}',
      '.ochip.on{background:var(--accent);border-color:var(--accent);color:#fff}',
      '.waRowCall{width:40px;height:40px;border-radius:50%;border:1px solid var(--bg4);background:var(--bg3);color:var(--accent);cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-left:2px}',
      '.waRowCall:active{transform:scale(.92)}',
      '.waTop{padding-bottom:13px}',

      /* ---- Fill the viewport: a 2-chat list must not leave a bare void ----
         The panel stretches to the bottom of the screen and the slack space
         becomes real surface (plus a quiet footer), like a messenger. */
      '.oneBleed.waFill{display:flex;flex-direction:column;min-height:0}',
      '.oneBleed.waFill .waList{flex:1 1 auto;display:flex;flex-direction:column}',
      '.waFoot{margin-top:auto;text-align:center;padding:20px 18px 26px;color:var(--text3);font-size:11.5px;font-weight:600;letter-spacing:.2px;opacity:.75}',
      '.waFoot b{color:var(--text2);font-weight:800}',
      '.waFootTip{font-size:12.5px;color:var(--text2);font-weight:700;margin-bottom:4px}',
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }

  window.pinFilter = window.pinFilter || 'all';
  function convFilter(list) {
    var out = (list || []).slice();
    var f = window.pinFilter || 'all';
    if (f === 'unread') out = out.filter(function (c) { return Number(c.unread || 0) > 0; });
    else if (f === 'online') out = out.filter(function (c) { return !!c.online; });
    else if (f === 'key') out = out.filter(function (c) { try { return pinIsKey(c.pin || c.id); } catch (e) { return false; } });
    else if (f === 'starred') out = out.filter(function (c) { try { return chatStarCount(c.pin || c.id) > 0; } catch (e) { return false; } });
    else if (f === 'media') out = out.filter(function(c){return (c.messages||[]).some(function(m){return !m.deleted && ['image','file','voice','video'].indexOf(m.msgType)>=0;});});
    // Sort: key contacts first, then anything with an unread badge, then the
    // order the server sent (most recent activity first).
    const rank = function (c) {
      let r = 0;
      try { r += pinSortRank(c.pin || c.id) * 10; } catch (e) {}
      if (Number(c.unread || 0) > 0) r -= 5;
      return r;
    };
    out.sort(function (a, b) { return rank(a) - rank(b); });
    const q = (typeof pinSearchQ === 'string' ? pinSearchQ : '').trim().toLowerCase();
    if (!q) return out;
    return out.filter(function (c) {
      const digits = q.replace(/\D/g,'');
      if(digits.length>=4 && String(c.pin||'').replace(/\D/g,'').includes(digits))return true;
      return ((c.name || '') + ' ' + (c.lastMsg || '') + ' ' + (c.pin || '')).toLowerCase().includes(q) ||
        (c.messages||[]).some(function(m){return !m.deleted&&!m.day&&String(m.text||'').toLowerCase().includes(q);});
    });
  }

  function tickHtml(c) {
    try {
      const mine = (c.messages || []).filter(function (m) { return m.from === 'me'; });
      const lm = mine[mine.length - 1];
      if (!lm) return '';
      const st = lm.status || 'sent';
      const col = st === 'read' ? '#4FC3F7' : st === 'delivered' ? 'var(--text3)' : 'var(--text3)';
      if (st === 'pending') return '<span class="waTicks" style="color:' + col + '" title="Pending">' + ic('clock', 14, 'currentColor', 2) + '</span>';
      if (st === 'read' || st === 'delivered') return '<span class="waTicks" style="color:' + col + '" title="' + st + '">' + ic('checkDouble', 15, 'currentColor', 2.1) + '</span>';
      return '<span class="waTicks" style="color:' + col + '" title="Sent">' + ic('check', 14, 'currentColor', 2.1) + '</span>';
    } catch (e) { return ''; }
  }

  function chatRow(c) {
    const unread = Number(c.unread || 0);
    const badge = unread > 0 ? '<div class="waBadge">' + (unread > 99 ? '99+' : unread) + '</div>' : '';
    const draft = typeof pinDraftLoad==='function'?pinDraftLoad(c.pin||c.id):'';
    const preview = c.typing
      ? '<div class="waPrevText" style="color:var(--green-t);font-weight:700">typing…</div>'
      : draft ? '<div class="waPrevText"><span class="waDraft">Draft: </span>'+esc(draft.slice(0,90))+'</div>'
      : '<div class="waPrevText">' + esc((c.lastMsg || 'Say hello 👋').substring(0, 90)) + '</div>' + tickHtml(c);
    return '<div role="button" tabindex="0" aria-label="Open chat with '+esc(c.name||'Unknown')+'" onkeydown="if(event.target===this&&(event.key===\'Enter\'||event.key===\' \')){event.preventDefault();this.click()}" class="waRow' + (unread > 0 ? ' unread' : '') + '" onclick="selectedConv=' + jsq(String(c.id)) + ';show(\'pinping\')">' +
      '<div style="position:relative;flex-shrink:0;cursor:pointer" onclick="event.stopPropagation();contactSheet(' + jsq(String(c.pin || c.id)) + ')" title="Contact info — call, video or message">' +
        chatAvatar(c, 56, unread > 0) +
        '<span class="waDot" style="background:' + (c.online ? '#25D366' : 'var(--text3)') + '"></span>' +
      '</div>' +
      '<div style="flex:1;min-width:0">' +
        '<div class="waNameRow"><div class="waName">' + esc(c.name || 'Unknown') + '</div><div class="waTime">' + esc(c.time || '') + '</div></div>' +
        '<div style="display:flex;align-items:flex-end;gap:8px"><div style="flex:1;min-width:0">' + preview + '</div>' + badge + '</div>' +
      '</div>' +
      '<button class="waRowCall" onclick="event.stopPropagation();oneQuickCall(' + jsq(String(c.pin || c.id)) + ',' + jsq(String(c.name || '')) + ')" title="Call ' + esc(c.name || '') + '" aria-label="Call options">' + ic('phone', 19, 'currentColor', 1.9) + '</button>' +
    '</div>';
  }

  function listHtml(list, emptyCopy) {
    if (!list.length) {
      return '<div class="waEmpty"><div style="display:flex;justify-content:center;margin-bottom:10px">'+ic('chat',42,'var(--accent)',2.2)+'</div><div style="font-size:15px;font-weight:800;color:var(--text);margin-bottom:5px">' + (emptyCopy || 'No conversations yet') + '</div>' +
        '<div style="font-size:12.5px;line-height:1.6">'+(emptyCopy?'Try another search or switch to All chats.':'Start a PIN conversation — share a photo, a voice note or a moment.')+'</div>' +
        '<button class="btn" style="margin-top:14px;border-radius:100px;font-weight:900" onclick="openNewPinChat()">New chat</button></div>';
    }
    return list.map(chatRow).join('');
  }

  /** The Chats page header — this panel IS the app header on this screen.
   *  My photo, the live chat counters, voice + video calling and a new chat
   *  sit over the search field, the quick-call panel, the online strip and
   *  real filters. header.top is hidden here, so nothing sits above it. */
  function headerHtml(convs) {
    const myPhoto = (window.D && (D.profilePhotoUrl || D.photoUrl)) || '';
    const myName = (window.D && (D.displayName || D.firstName)) || 'U';
    const initials = String(myName).split(/\s+/).map(function (w) { return w[0] || ''; }).join('').substring(0, 2).toUpperCase();
    const total = convs.reduce(function (n, c) { return n + Number(c.unread || 0); }, 0);
    const online = convs.filter(function (c) { return c.online; }).length;
    const olist = convs.filter(function (c) { return c.online; }).slice(0, 12);
    const chip = function (k, label, glyph) {
      return '<button type="button" aria-pressed="'+((window.pinFilter||'all')===k)+'" class="ochip' + ((window.pinFilter || 'all') === k ? ' on' : '') + '" onclick="ONE_PING_LIST.filter(' + jsq(k) + ')">' +
        (glyph ? '<span>' + glyph + '</span>' : '') + esc(label) + '</button>';
    };
    return '<div class="waTop">' +
      '<div class="waTitleRow">' +
        '<button class="waAvatarBtn" onclick="show(\'profile\')" title="My profile" aria-label="My profile">' +
          (myPhoto ? '<img src="' + esc(myPhoto) + '" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display=\'none\'">' : initials) +
        '</button>' +
        '<div style="flex:1;min-width:0"><div class="waTitle">Ping</div>' +
          '<div class="waSub">' + (total ? '<b style="color:#16C79A;font-weight:900">' + total + ' unread</b> · ' : '') +
            (online ? online + ' online · ' : '') + convs.length + ' chat' + (convs.length === 1 ? '' : 's') + '</div>' +
        '</div>' +
        '<button class="waIconBtn" onclick="openCallPicker(\'audio\')" title="Voice call" aria-label="Voice call">' + ic('phone', 20, 'currentColor', 1.9) + '</button>' +
        '<button class="waIconBtn" onclick="openCallPicker(\'video\')" title="Video call" aria-label="Video call">' + ic('video', 21, 'currentColor', 1.9) + '</button>' +
        '<button class="waIconBtn waIconSolid" onclick="openNewPinChat()" title="New chat" aria-label="New chat">' + ic('chatNew', 21, '#fff', 2) + '</button>' +
      '</div>' +
      '<div class="waPanel">' +
        '<button class="waPa" onclick="openCallPicker(\'audio\')">'+ic('phone',20,'currentColor',2.2)+'Call</button>' +
        '<button class="waPa" onclick="openCallPicker(\'video\')">'+ic('video',20,'currentColor',2.2)+'Video</button>' +
        '<button class="waPa" onclick="openNewPinChat()">'+ic('chatNew',20,'currentColor',2.2)+'New chat</button>' +
        '<button class="waPa" onclick="show(\'calls\')">'+ic('clock',20,'currentColor',2.2)+'Call log</button>' +
        '<button class="waPa" onclick="pinShareMyLink()">'+ic('share',20,'currentColor',2.2)+'My ONE link</button>' +
      '</div>' +
      (olist.length ? '<div class="waOnline">' + olist.map(function (c) {
        return '<button class="waOnlineAv" onclick="selectedConv=' + jsq(String(c.id)) + ';show(\'pinping\')" title="' + esc(c.name || '') + ' · online">' +
          chatAvatar(c, 46, false) + '<i></i></button>';
      }).join('') + '</div>' : '') +
      '<div class="waSearch">' + ic('search', 17, 'var(--text3)', 2) +
        '<input id="pinSearchBox" aria-label="Search chats, messages or ONE PINs" placeholder="Search chats, messages or ONE PINs" value="' + esc(typeof pinSearchQ === 'string' ? pinSearchQ : '') + '" oninput="pinSearchDebounce(this)">' +
        '<button class="waSearchClear" aria-label="Clear chat search" onclick="ONE_PING_LIST.clear()">'+ic('close',16,'currentColor',2.2)+'</button>' +
      '</div>' +
      '<div class="waChips" aria-label="Filter conversations">' + chip('all', 'All') + chip('unread', 'Unread') + chip('online', 'Online') + chip('key', 'Key contacts') + chip('starred', 'Starred') + chip('media','Media') + '</div>' +
    '</div>';
  }

  /** Exact full-bleed: cancel whatever page padding the shell happens to use at
   *  this breakpoint, measured at render time. The fixed `-24px/-16px` CSS is
   *  only the fallback — this holds on every screen size the app ships with. */
  function bleedMargin(el) {
    let p = { top: 24, right: 24, left: 24 };
    try {
      const cs = window.getComputedStyle(el || $('C') || document.body);
      if (cs) {
        const v = function (k) { const n = parseFloat(cs[k]); return isNaN(n) ? 0 : n; };
        p = { top: v('paddingTop'), right: v('paddingRight'), left: v('paddingLeft') };
      }
    } catch (e) {}
    return 'margin:' + (-p.top) + 'px ' + (-p.right) + 'px 0 ' + (-p.left) + 'px';
  }

  /** Full list render (route entry). */
  function rPinPing(el) {
    polishStyles();
    try { if (window.onePerfStyles) onePerfStyles(); } catch (e) {}
    const convs = (window.D && D.pinMessages) || [];
    if (typeof selectedConv !== 'undefined' && selectedConv) { try { renderChat(el); return; } catch (e) {} }
    // The chat list owns its own header: the global top panel is hidden and
    // this page becomes edge-to-edge (see chatListHeaderOn in dashboard.html).
    try { if (typeof chatListHeaderOn === 'function') chatListHeaderOn(); } catch (e) {}
    const filtered = convFilter(convs);
    // A short list used to leave a few hundred pixels of bare background under
    // the panel. waFill makes the page a flex column so the list panel stretches
    // to the bottom of the screen and the slack becomes surface, not void.
    const foot = '<div class="waFoot"><div class="waFootTip">A little hello can start something great.</div>' +
      'Photos · voice notes · stickers · <b>' + convs.length + '</b> conversation' + (convs.length === 1 ? '' : 's') + '</div>';
    el.innerHTML = '<div class="oneBleed waFill" style="' + bleedMargin(el) + '">' + headerHtml(convs) + '<div class="waResultCount" id="pinResultCount" role="status" aria-live="polite">'+filtered.length+' of '+convs.length+' conversations</div><div class="waList" id="pinChatListHost">' + listHtml(filtered, pinSearchQ ? 'No chats match that search' : '') + '</div>' + foot +
      '<button class="waFab" onclick="openNewPinChat()" title="New message" aria-label="New message">' + ic('chatNew', 25, '#fff', 2) + '</button></div>';
    fillChatViewport(el);
    if (!filtered.length) watchEmptyChatList(el);
  }

  /** Stretch the chats page to the real available height (viewport minus the
      header we drew, the bottom dock and the safe area) so the list surface
      reaches the bottom edge instead of stopping mid-screen. */
  function fillChatViewport(el) {
    try {
      const wrap = (el || $('C') || document).querySelector('.oneBleed.waFill');
      if (!wrap) return;
      const apply = function () {
        const top = wrap.getBoundingClientRect().top;
        const dock = document.getElementById('mTabbar');
        let dockH = 0;
        try { if (dock && getComputedStyle(dock).display !== 'none') dockH = dock.getBoundingClientRect().height; } catch (e) {}
        const avail = Math.round(window.innerHeight - top - dockH) - 8;
        if (avail > 320) wrap.style.minHeight = avail + 'px';
      };
      apply();
      setTimeout(apply, 60);            // after the sticky header settles
      setTimeout(apply, 400);           // after fonts / avatar images land
      if (!window.__oneChatFillResize) {
        window.__oneChatFillResize = function () {
          const w = document.querySelector('.oneBleed.waFill');
          if (!w) { window.removeEventListener('resize', window.__oneChatFillResize); return; }
          const t = w.getBoundingClientRect().top;
          const d = document.getElementById('mTabbar');
          let dh = 0; try { if (d && getComputedStyle(d).display !== 'none') dh = d.getBoundingClientRect().height; } catch (e) {}
          const a = Math.round(window.innerHeight - t - dh) - 8;
          if (a > 320) w.style.minHeight = a + 'px';
        };
        window.addEventListener('resize', window.__oneChatFillResize);
      }
    } catch (e) {}
  }
  window.rPinPing = rPinPing;

  /** Search-in-place: repaint ONLY the rows so the input keeps focus. */
  function renderPinChatListOnly(host) {
    const target = host || $('pinChatListHost');
    if (!target) return;
    polishStyles();
    const convs = (window.D && D.pinMessages) || [];
    const rows = convFilter(convs);
    target.innerHTML = listHtml(rows, pinSearchQ ? 'No chats match that search' : (window.pinFilter!=='all'?'No chats in this filter':''));
    const count=$('pinResultCount');if(count)count.textContent=rows.length+' of '+convs.length+' conversations';
    if (!rows.length&&!convs.length) watchEmptyChatList(target);
  }
  window.renderPinChatListOnly = renderPinChatListOnly;
  window.ONE_PING_LIST = {
    filter: function(k){
      if(['all','unread','online','key','starred','media'].indexOf(k)<0)return;
      window.pinFilter=k;
      document.querySelectorAll('.waChips .ochip').forEach(function(b){const on=(b.getAttribute('onclick')||'').includes("'"+k+"'");b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});
      renderPinChatListOnly();
    },
    clear: function(){const input=$('pinSearchBox');if(!input)return;input.value='';pinSearchDebounce(input);input.focus();}
  };

  /* A cold open of Chats RACES the account's conversation fetch: the page can
     paint "No conversations yet" while D.pinMessages is still empty and then
     never repaint — with no route change the list stayed empty for the rest of
     the session. Whenever an empty list is painted, watch (bounded) for the
     data landing and repaint the moment it does. One watcher at a time. */
  let _emptyListWatch = null;
  function watchEmptyChatList(host) {
    if (_emptyListWatch) return;
    let tries = 0;
    _emptyListWatch = setInterval(function () {
      tries++;
      const list = host && host.isConnected ? host : $('pinChatListHost');
      const convs = (window.D && D.pinMessages) || [];
      const stillEmpty = !!list && !list.querySelector('.waRow');
      if (convs.length && stillEmpty) { try { renderPinChatListOnly(list); } catch (e) {} }
      if (convs.length || tries > 30 || !list) { clearInterval(_emptyListWatch); _emptyListWatch = null; }
    }, 400);
  }
  window.watchEmptyChatList = watchEmptyChatList;

  /* The dashboard's search input id changed with the new design — make the
     debounce find the new host too, without touching the original logic. */
  window.ONE_PIN_LIST_HOST = 'waList';

  /* ====================================================================== *
   * 4 · COMPOSER — a real writing engine behind the ✨ button, a translator
   *     with proper language tools, and a messenger-grade emoji sheet.
   * ====================================================================== */

  /* ---- 4a · typo + punctuation repair ---------------------------------- */
  const TYPOS = [[/\bteh\b/gi, 'the'], [/\brecieve\b/gi, 'receive'], [/\bdefinately\b/gi, 'definitely'], [/\bseperate\b/gi, 'separate'], [/\boccured\b/gi, 'occurred'], [/\bthier\b/gi, 'their'], [/\bwich\b/gi, 'which'], [/\bbecuase\b/gi, 'because'], [/\bwont\b/gi, "won't"], [/\bdont\b/gi, "don't"], [/\bcant\b/gi, "can't"], [/\bim\b/gi, "I'm"], [/\bive\b/gi, "I've"], [/\bid\b/gi, "I'd"], [/\bpls\b/gi, 'please'], [/\bplz\b/gi, 'please'], [/\bthx\b/gi, 'thanks'], [/\bu\b/gi, 'you'], [/\bur\b/gi, 'your'], [/\brn\b/gi, 'right now'], [/\basap\b/gi, 'as soon as possible'], [/\bplans\b(?=\s)/gi, 'plans'], [/\btomorow\b/gi, 'tomorrow'], [/\btommorow\b/gi, 'tomorrow'], [/\btommorrow\b/gi, 'tomorrow'], [/\brecomend\b/gi, 'recommend'], [/\badress\b/gi, 'address'], [/\balot\b/gi, 'a lot'], [/\buntill\b/gi, 'until'], [/\baccomodate\b/gi, 'accommodate'], [/\benviroment\b/gi, 'environment'], [/\bsucessful\b/gi, 'successful'], [/\bseperate\b/gi, 'separate'], [/\bgrammer\b/gi, 'grammar'], [/\bcalender\b/gi, 'calendar']];
  function tidy(s) {
    let t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    TYPOS.forEach(function (p) { t = t.replace(p[0], p[1]); });
    t = t.replace(/\s+([,.!?;:])/g, '$1').replace(/([,.!?;:])(?=[^\s\d])/g, '$1 ').replace(/\s{2,}/g, ' ').trim();
    if (t && /^[a-z]/.test(t)) t = t.charAt(0).toUpperCase() + t.slice(1);
    if (t && !/[.!?…]$/.test(t)) t += '.';
    return t;
  }
  function sentences(t) {
    return String(t).split(/(?<=[.!?…])\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function words(t) { return String(t).split(/\s+/).filter(Boolean); }

  const HEDGES = ['I think ', 'i think ', 'maybe ', 'Maybe ', 'kind of ', 'sort of ', 'just ', 'I guess ', 'i guess ', 'probably ', 'possibly ', 'I was wondering if ', 'i was wondering if ', 'I would just like to ', 'if that is okay '];
  const SLANG = [[/\bhey\b/gi, 'Hello'], [/\byeah\b/gi, 'Yes'], [/\byep\b/gi, 'Yes'], [/\byup\b/gi, 'Yes'], [/\bnope\b/gi, 'No'], [/\bgonna\b/gi, 'going to'], [/\bwanna\b/gi, 'want to'], [/\bgotta\b/gi, 'need to'], [/\bkinda\b/gi, 'somewhat'], [/\bsorta\b/gi, 'somewhat'], [/\bcuz\b/gi, 'because'], [/\bcause\b/gi, 'because'], [/\bwanna\b/gi, 'want to'], [/\bimo\b/gi, 'in my view'], [/\blmk\b/gi, 'let me know']];
  const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu;

  /** The transformation engine. Deterministic, explainable, instant. */
  function transform(text, opts) {
    opts = opts || {};
    const tone = opts.tone || 'neutral';
    const length = opts.length || 'standard';
    let t = tidy(text);
    if (!t) return { text: '', notes: [] };
    const notes = [];

    if (tone === 'confident' || tone === 'professional') {
      HEDGES.forEach(function (h) {
        const re = new RegExp('(^|\\s)' + h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
        t = t.replace(re, '$1');
      });
      t = t.replace(/\s{2,}/g, ' ').replace(/^\s+/, '');
      notes.push('Removed ' + HEDGES.length + ' possible hedging openers — the message now states a position.');
    }
    if (tone === 'professional') {
      SLANG.forEach(function (p) { t = t.replace(p[0], p[1]); });
      const before = t.length;
      t = t.replace(EMOJI, '').replace(/\s{2,}/g, ' ').trim();
      if (t.length !== before) notes.push('Stripped emoji for a workplace register.');
      if (!/^Hello|^Hi|^Dear/.test(t)) t = 'Hello — ' + t.charAt(0).toLowerCase() + t.slice(1);
      notes.push('Opened with a formal greeting.');
    }
    if (tone === 'warm') {
      if (!/hope you|good to hear|glad/i.test(t)) t = 'Hope you are doing well — ' + t.charAt(0).toLowerCase() + t.slice(1);
      notes.push('Added a warm opener.');
    }
    if (tone === 'apologetic') {
      if (!/sorry/i.test(t)) t = 'I am sorry about that. ' + t;
      if (!/put it right|sort this|fix this/i.test(t)) t += ' Let me put it right today.';
      notes.push('Led with ownership and a repair commitment.');
    }
    if (tone === 'friendly') {
      t = t.replace(/\bPlease\b/g, 'Could you').replace(/\bplease\b/g, 'could you');
      if (!/\?$/.test(t)) t = t.replace(/\.$/, '');
      if (!/[?]$/.test(t)) t += ' How does that work for you?';
      notes.push('Softened into a question — much easier to say yes to.');
    }
    if (tone === 'concise') {
      const keep = sentences(t).filter(function (s) { return !/\b(just|actually|basically|literally|simply)\b/i.test(s); });
      t = keep.slice(0, Math.max(1, Math.ceil(keep.length * 0.6))).join(' ');
      notes.push('Cut filler sentences and softeners.');
    }
    if (tone === 'flirty') {
      if (!/😊|🙂|😉/.test(t)) t = t.replace(/\.$/, '') + ' 😊';
      notes.push('Added a light warm sign-off without changing the ask.');
    }

    if (length === 'short') {
      const s = sentences(t);
      t = s.length > 1 ? s[0] : t;
      if (words(t).length > 22) t = words(t).slice(0, 22).join(' ').replace(/[,;:]$/, '') + '…';
      notes.push('Compressed to a single scannable line.');
    } else if (length === 'long') {
      if (!/next step|i will|i\'ll|let me|to confirm/i.test(t)) t += ' To confirm the next step, I will follow up shortly with the detail.';
      notes.push('Added an explicit next step so nothing is left open.');
    }

    if (/\bi am\b|\bi will\b/i.test(t)) notes.push('Kept first-person ownership language — strongest signal in written work.');
    return { text: t, notes: notes };
  }

  /** Three genuinely different readings of the same draft. */
  function variants(text, tone, length) {
    const base = transform(text, { tone: tone, length: length }).text;
    const out = [base];
    const alt1 = transform(text, { tone: tone === 'professional' ? 'confident' : 'professional', length: length }).text;
    if (alt1 && out.indexOf(alt1) < 0) out.push(alt1);
    const alt2 = transform(text, { tone: 'warm', length: length === 'standard' ? 'short' : length }).text;
    if (alt2 && out.indexOf(alt2) < 0) out.push(alt2);
    const alt3 = transform(text, { tone: 'concise', length: 'standard' }).text;
    if (alt3 && out.indexOf(alt3) < 0) out.push(alt3);
    return out.slice(0, 3);
  }

  const TONES = [
    ['neutral', '✍️', 'Neutral', 'Clear and plain — the safest default'],
    ['professional', '💼', 'Professional', 'Formal, no slang, workplace ready'],
    ['confident', '🎯', 'Confident', 'Removes hedging and states the position'],
    ['warm', '🤝', 'Warm', 'Soft opener, human and approachable'],
    ['concise', '✂️', 'Concise', 'Cuts filler — says it in fewer words'],
    ['friendly', '😊', 'Friendly', 'Turns the ask into an easy yes'],
    ['apologetic', '🙏', 'Apologetic', 'Owns it and commits to a fix'],
    ['flirty', '💘', 'Flirty', 'Playful, still respectful'],
  ];
  const LENGTHS = [['short', 'Short'], ['standard', 'Standard'], ['long', 'Detailed']];

  window.ONE_TONE = { transform: transform, variants: variants, tidy: tidy, TONES: TONES, LENGTHS: LENGTHS };

  /* ---- 4b · the ✨ Enhance sheet --------------------------------------- */
  let EN = { tone: 'professional', length: 'standard', targetId: null };

  /* ---- 4b-1 · the model tier ---------------------------------------------
     AI Enhance has two tiers, and the sheet shows which one painted the rows.
     The on-device engine is instant and works with no network at all, so it is
     always what you see first; when ONE AI is reachable the model's rewrites
     replace those rows a moment later. The alternative — asking the model
     first — makes every ✨ press wait on a provider that is frequently
     rate-limited, and asking it for fields nobody will read.

     One failed attempt pauses the tier for a minute: a provider that is down
     must not add a network wait to every press for the rest of the session. */
  const AIM = { cache: new Map(), until: 0, last: 'untried', asked: 0 };
  function aiKey(raw, tone, length) {
    const t = String(raw || '');
    let h = 0;
    for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
    return tone + '|' + length + '|' + t.length + '|' + h;
  }
  function aimReady() {
    if (Date.now() < AIM.until) return false;
    const A = window.ONE_AI;
    return !!(A && typeof A.providerAsk === 'function');
  }
  function aimParse(txt, raw) {
    let s = String(txt || '').trim();
    if (!s) return null;
    s = s.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    let out = null;
    const a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a >= 0 && b > a) {
      try { const o = JSON.parse(s.slice(a, b + 1)); if (o && Array.isArray(o.versions)) out = o.versions; } catch (e) {}
    }
    if (!out) out = [s];        // the model answered in prose: that prose IS a rewrite
    return out.map(function (x) { return String(x == null ? '' : x).trim(); })
      .filter(function (x) { return x.length > 1 && x !== raw; })
      .slice(0, 3);
  }
  function aimAsk(raw, tone, length) {
    const brief = 'You are ONE AI, the writing engine inside a personal app. ' +
      'Rewrite the text the user gives you: fix typos and punctuation, then write 2 more versions - ' +
      'same facts, same names, numbers and links, a ' + tone + ' tone, ' + length + ' length. ' +
      'Never invent information. Reply with JSON only, no prose and no code fence: {"versions":["...","..."]}';
    let started;
    try { started = window.ONE_AI.providerAsk(brief + '\n\nTEXT:\n' + raw, { feature: 'ai-enhance', tone: tone, length: length }); }
    catch (e) { started = null; }
    return Promise.resolve(started)
      .then(function (txt) { const v = aimParse(txt, raw); if (!v || !v.length) throw new Error('no rewrite came back'); return v; })
      .then(function (v) { AIM.last = 'model'; return v; })
      .catch(function (e) {
        AIM.until = Date.now() + 60000;
        AIM.last = 'on-device (' + ((e && e.message) || 'provider unavailable') + ')';
        return null;
      });
  }
  function oneAIRowHtml(s, i) {
    const n = words(s).length;
    return '<div onclick="ONE_POLISH.use(' + i + ')" style="background:var(--bg3);border:1px solid var(--bg4);border-radius:16px;padding:13px 15px;margin-bottom:10px;cursor:pointer;transition:border-color .15s" onmouseover="this.style.borderColor=\'rgba(124,108,246,.55)\'" onmouseout="this.style.borderColor=\'var(--bg4)\'" data-v="' + esc(s).replace(/"/g, '&quot;') + '">' +
        '<div style="font-size:13.5px;line-height:1.6;color:var(--text);word-break:break-word">' + esc(s) + '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;margin-top:9px;flex-wrap:wrap">' +
          '<span style="padding:3px 10px;background:rgba(124,108,246,.14);border:1px solid rgba(124,108,246,.35);border-radius:100px;font-size:10px;font-weight:800;color:#A79BFF">TAP TO USE</span>' +
          '<span style="font-size:10px;color:var(--text3)">' + n + ' words · ' + (i === 0 ? EN.tone : i === 1 ? 'alternative register' : 'shorter cut') + '</span>' +
        '</div></div>';
  }
  /* Repaint the rows in place, and ONLY when the sheet is still open on the same
     draft: a slow answer must never overwrite what the reader is looking at. */
  function oneAIModelFill(raw, tone, length, key) {
    if (!aimReady()) return;
    AIM.asked++;
    aimAsk(raw, tone, length).then(function (vers) {
      if (!vers || !vers.length) return;
      AIM.cache.set(key, vers);
      const host = document.getElementById('oneAiV');
      if (!host || currentDraft() !== raw) return;
      host.innerHTML = vers.map(function (s, i) { return oneAIRowHtml(s, i); }).join('');
      window.__atVersions = vers;
      const src = document.getElementById('oneAiSrc');
      if (src) { src.textContent = '✦ ONE AI'; src.style.color = '#A79BFF'; src.style.borderColor = 'rgba(124,108,246,.45)'; }
    });
  }

  /* ---- the target field ----------------------------------------------------
     AI Enhance started life bolted to the chat composer. Every other feature
     that wants it -- the social composer, a comment box, a mail draft -- names
     its own field instead, so ONE has one engine and one sheet everywhere
     rather than a copy per page. */
  function targetHost() {
    const id = EN.targetId;
    if (id) {
      const el = document.getElementById(id);
      if (el) return el;
      EN.targetId = null;   // field went away (modal closed) -- fall back to chat
    }
    return $('pinInput');
  }
  function currentDraft() {
    const host = targetHost();
    if (host && host !== $('pinInput')) return ((host.value || '') + '').trim();
    const i = $('pinInput');
    return ((i && i.value) || (typeof pinInputVal === 'string' ? pinInputVal : '') || '').trim();
  }
  function applyDraft(t) {
    const i = $('pinInput');
    const host = targetHost();
    if (host && host !== i) {
      host.value = t;
      try { host.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
      try { host.focus(); } catch (e) {}
      return;
    }
    if (i) { i.value = t; try { i.focus(); } catch (e) {} }
    try { window.pinInputVal = t; } catch (e) {}
    try { if (typeof pinInputGrow === 'function') pinInputGrow(); } catch (e) {}
    try { if (typeof chatLiveTranslatePreview === 'function') chatLiveTranslatePreview(); } catch (e) {}
  }

  function oneAutoEnhanceSheet(targetId) {
    /* undefined = keep the current target (the tone/length chips re-render the
       sheet); null/'' = the chat composer; a string = that field's id. */
    if (targetId !== undefined) EN.targetId = targetId || null;
    try { if (typeof oneAutoBarOff === 'function') oneAutoBarOff(); } catch (e) {}
    const raw = currentDraft();
    /* ── THE SHEET OPENS WITH AN EMPTY BOX ─────────────────────────────────
       It used to refuse with a toast ("write a few words first"), which made
       the ✨ button look broken in a fresh chat: you tapped it to see what it
       does and got a scolding instead of a screen. It now always opens — the
       tone and length chips are live, and one plain line says the rewrites
       arrive as soon as there is something to rewrite. Nothing to type first. */
    const empty = raw.length < 2;
    const t = tidy(raw);
    const mKey = aiKey(raw, EN.tone, EN.length);
    const mVers = AIM.cache.get(mKey) || null;
    const v = empty ? [] : (mVers || variants(raw, EN.tone, EN.length));
    const notes = empty ? [] : transform(raw, { tone: EN.tone, length: EN.length }).notes;
    const toneChips = TONES.map(function (x) {
      const on = x[0] === EN.tone;
      return '<button onclick="ONE_POLISH.setTone(' + jsq(x[0]) + ')" title="' + esc(x[3]) + '" style="display:flex;align-items:center;gap:6px;padding:8px 13px;border-radius:100px;border:1.5px solid ' + (on ? '#7C6CF6' : 'var(--bg4)') + ';background:' + (on ? 'rgba(124,108,246,.16)' : 'var(--bg3)') + ';color:var(--text);font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;flex-shrink:0"><span>' + x[1] + '</span>' + x[2] + '</button>';
    }).join('');
    const lenChips = LENGTHS.map(function (x) {
      const on = x[0] === EN.length;
      return '<button onclick="ONE_POLISH.setLen(' + jsq(x[0]) + ')" style="padding:7px 15px;border-radius:100px;border:1.5px solid ' + (on ? '#22D3EE' : 'var(--bg4)') + ';background:' + (on ? 'rgba(34,211,238,.16)' : 'transparent') + ';color:var(--text);font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit">' + x[1] + '</button>';
    }).join('');
    /* ONE row renderer, used by the first paint and by the model tier's
       in-place repaint — so a model rewrite lands in exactly the same card the
       on-device one did. */
    const rows = empty
      ? '<div style="padding:8px 2px 2px;font-size:12.5px;line-height:1.65;color:var(--text2)">Nothing typed yet — that is fine. Set the tone and length below and they apply the moment you write, or write a line and tap ✨ again.</div>'
      : v.map(function (s, i) { return oneAIRowHtml(s, i); }).join('');
    window.__atVersions = v;
    openM('<div onclick="event.stopPropagation()" style="position:fixed;left:0;right:0;bottom:0;z-index:10060;max-width:580px;width:100%;margin:0 auto;background:var(--bg2);border-radius:22px 22px 0 0;padding:12px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -20px 60px -12px rgba(0,0,0,.6);animation:oneFadeIn .28s ease-out;max-height:88dvh;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch">' +
      '<div style="width:44px;height:4px;border-radius:100px;background:var(--bg4);margin:0 auto 14px"></div>' +
      '<button onclick="closeM()" title="Close" style="position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:50%;border:none;background:var(--bg4);color:var(--text2);cursor:pointer;display:flex;align-items:center;justify-content:center">' + ic('close', 17, 'currentColor', 2.2) + '</button>' +
      '<div style="display:flex;align-items:center;gap:11px;margin-bottom:12px">' +
        '<div style="width:46px;height:46px;border-radius:15px;background:linear-gradient(135deg,#7C6CF6,#22D3EE);display:flex;align-items:center;justify-content:center">' + ic('sparkles', 23, '#fff', 1.9) + '</div>' +
        '<div><div style="font-size:19.5px;font-weight:900;letter-spacing:-.4px;color:var(--text)">AI Enhance</div>' +
        '<div style="font-size:11.5px;color:var(--text3);margin-top:2px">Typos fixed · punctuation repaired · 3 rewrites ready</div></div>' +
      '</div>' +
      '<div style="background:var(--bg3);border:1px dashed var(--bg4);border-radius:14px;padding:11px 13px;font-size:12.5px;line-height:1.6;color:var(--text2);margin-bottom:14px"><span style="font-size:10px;font-weight:900;letter-spacing:1px;color:var(--text3);text-transform:uppercase;display:block;margin-bottom:5px">Cleaned draft</span>' + esc(t || 'nothing yet — your line appears here') + '</div>' +
      '<div style="font-size:10px;font-weight:900;letter-spacing:1.2px;color:var(--text3);text-transform:uppercase;margin:0 0 8px">Tone</div>' +
      '<div style="display:flex;gap:7px;overflow-x:auto;padding-bottom:6px;margin-bottom:6px">' + toneChips + '</div>' +
      '<div style="font-size:10px;font-weight:900;letter-spacing:1.2px;color:var(--text3);text-transform:uppercase;margin:12px 0 8px">Length</div>' +
      '<div style="display:flex;gap:7px;margin-bottom:14px">' + lenChips + '</div>' +
      '<div style="display:flex;align-items:center;gap:8px;margin:0 0 8px"><span style="font-size:10px;font-weight:900;letter-spacing:1.2px;color:var(--text3);text-transform:uppercase">Better versions</span>' +
        '<span id="oneAiSrc" style="font-size:9.5px;font-weight:800;color:var(--text3);border:1px solid var(--bg4);border-radius:100px;padding:2px 9px">' + (mVers ? '✦ ONE AI' : '✦ on-device') + '</span></div>' +
      '<div id="oneAiV">' + rows + '</div>' +
      (notes.length ? '<div style="background:linear-gradient(135deg,rgba(124,108,246,.10),rgba(34,211,238,.05));border:1px solid rgba(124,108,246,.28);border-radius:14px;padding:12px 14px;margin-bottom:12px"><div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:#A79BFF;margin-bottom:7px">What ONE changed</div>' + notes.map(function (n) { return '<div style="display:flex;gap:8px;font-size:12px;line-height:1.55;color:var(--text2);margin-bottom:5px"><span style="color:#22D3EE;font-weight:900">›</span><span>' + esc(n) + '</span></div>'; }).join('') + '</div>' : '') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button onclick="ONE_POLISH.act(\'tidy\')" style="flex:1;min-width:120px;padding:12px;background:var(--bg3);border:1px solid var(--bg4);border-radius:100px;color:var(--text);font-size:12.5px;font-weight:800;cursor:pointer;font-family:inherit">🪄 Humanize</button>' +
        '<button onclick="ONE_POLISH.act(\'short\')" style="flex:1;min-width:120px;padding:12px;background:var(--bg3);border:1px solid var(--bg4);border-radius:100px;color:var(--text);font-size:12.5px;font-weight:800;cursor:pointer;font-family:inherit">✂️ Shorten</button>' +
        '<button onclick="ONE_POLISH.act(\'translate\')" style="flex:1;min-width:120px;padding:12px;background:var(--bg3);border:1px solid var(--bg4);border-radius:100px;color:var(--text);font-size:12.5px;font-weight:800;cursor:pointer;font-family:inherit">🌐 Translate</button>' +
        '<button onclick="ONE_POLISH.act(\'copy\')" style="flex:1;min-width:120px;padding:12px;background:var(--bg3);border:1px solid var(--bg4);border-radius:100px;color:var(--text);font-size:12.5px;font-weight:800;cursor:pointer;font-family:inherit">📋 Copy</button>' +
      '</div>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:12px;text-align:center;line-height:1.6">Starts on your device — when ONE AI is reachable its rewrites replace these a second later. Nothing leaves ONE until you press send.</div>' +
    '</div>');
    /* Asked for AFTER the sheet is up: the first paint never waits on a network. */
    if (!empty && !mVers) oneAIModelFill(raw, EN.tone, EN.length, mKey);
  }
  window.oneAutoEnhanceSheet = oneAutoEnhanceSheet;
  /* ONE AI, any field: window.oneAIEnhance('socialPostText'). Passing null
     targets the chat composer, which is what the chat's own ✨ button does. */
  window.oneAIEnhance = function (hostId) {
    window.__aiTargetId = hostId || null; // what the last ✨ was pointed at
    oneAutoEnhanceSheet(hostId || null);
  };

  /* ---- 4b-2 · ONE AI on every field worth enhancing ----------------------
     The engine is the same everywhere; what a page needs is the affordance
     beside its own field. Instead of sprinkling a dozen buttons through the
     page markup (and re-sprinkling them after every core render), each field is
     wired BY ID here, once per render — the button is built in one place and
     always passes that field's own id. Adding a field to this list is the whole
     change: no page markup to touch, and no page can wire it to the wrong id. */
  const AI_FIELDS = [
    ['jContent', 'Journal entry', 'Rewrite your thoughts'],
    ['tDesc', 'Task', 'Split it into steps'],
    ['eDesc', 'Expense', 'Tidy the note'],
    ['emBody', 'Email', 'Polish the message'],
    ['crNotes', 'Cover letter', 'Stronger wording'],
    ['noteBox', 'Contact note', 'Summarise or tidy'],
    ['pasteBox', 'Pasted details', 'Clean up the list'],
    ['famPostBody', 'Family post', 'Warm it up'],
    ['npText', 'New post', 'Rewrite it'],
    ['profBio', 'Bio', 'Sharpen your bio'],
  ];
  /* The bar is built in exactly one place, so every entry point looks the same
     and every button passes its own field's id — never "whatever was last". */
  function oneAIAddBar(el, id, label, hint) {
    if (!el || !el.parentNode || el.dataset.oneAi === '1') return false;
    const bar = document.createElement('div');
    bar.className = 'one-ai-bar';
    bar.setAttribute('data-ai-bar', id);
    bar.style.cssText = 'display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin:2px 0 8px';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'one-ai-btn';
    btn.setAttribute('data-ai-for', id);
    btn.title = 'AI Enhance — ' + hint;
    /* One flat tint with a defined edge — no two-hue gradient and no glow: a
       gradient across a 30px pill is what made the AI control read as soft
       against the composer instead of sharp against its own background. */
    btn.style.cssText = 'display:inline-flex;align-items:center;gap:7px;padding:7px 13px;border-radius:100px;border:1px solid rgba(124,108,246,.55);background:rgba(124,108,246,.14);color:var(--text);font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;box-shadow:none;text-shadow:none';
    btn.innerHTML = '<span aria-hidden="true">✨</span> AI Enhance <span style="opacity:.6;font-weight:700">· ' + esc(label) + '</span>';
    btn.onclick = function (e2) { try { e2.preventDefault(); } catch (e) {} oneAIEnhance(id); };
    const note = document.createElement('span');
    note.textContent = 'Typos fixed · punctuation repaired · 3 rewrites';
    note.style.cssText = 'font-size:10px;color:var(--text3)';
    bar.appendChild(btn); bar.appendChild(note);
    el.parentNode.insertBefore(bar, el);
    el.dataset.oneAi = '1';
    return true;
  }
  function oneAIWireFields() {
    let added = 0;
    for (const f of AI_FIELDS) {
      if (oneAIAddBar(document.getElementById(f[0]), f[0], f[1], f[2])) added++;
    }
    /* A field a page generates at render time has no id to list above, so it
       names itself instead: data-ai-field="Professional bio". The affordance
       follows the markup — a field added to a form tomorrow gets its button
       with no entry here, and can never be wired to the wrong id. */
    try {
      const dyn = document.querySelectorAll('[data-ai-field]');
      for (let i = 0; i < dyn.length; i++) {
        const el = dyn[i];
        if (!el.id) continue;
        const label = el.getAttribute('data-ai-field') || el.id;
        if (oneAIAddBar(el, el.id, label, 'Polish this ' + String(label).toLowerCase())) added++;
      }
    } catch (e) {}
    return added;
  }
  window.oneAIWireFields = oneAIWireFields;

  /* ---- 4b-3 · tap targets -------------------------------------------------
     Audited across all 44 routes at 360/390/430 px: nothing overflowed, but
     dozens of genuinely tappable things were 13–21 px tall (text links like
     "See all →", the "Edit tiles" button, the title bar, search fields), and a
     phone finger is ~9 mm. WCAG 2.5.8 asks for 24 px. One stylesheet lifts them
     all at once — the box grows, the text stays exactly where it was. Inline
     elements need display:inline-flex for a min-height to apply at all. */
  (function oneTapTargets() {
    if (document.getElementById('oneTapTargets')) return;
    const st = document.createElement('style');
    st.id = 'oneTapTargets';
    st.textContent = [
      /* height AND width: the close ✕ in a sheet header is 13 px wide, and
         "N/A" links on medical/legal are 23 — both are real taps. min-width
         can only ever widen a control that was already wide enough. */
      'button, [onclick], .see-all, .ac-more, .one-chip { box-sizing: border-box; min-height: 24px; min-width: 24px; }',
      'a[onclick], span[onclick], h1[onclick], h2[onclick], h3[onclick], a[href] { display: inline-flex; align-items: center; min-height: 24px; min-width: 24px; }',
      /* `a.btn` needs to out-specify the `a[href]` rule above, and `a.btn.btn-sm`
         is the call-to-action on the emergency page — 27 px before this. */
      'button.btn, a.btn, .btn[onclick], .btn { min-height: 30px; }',
      'input:not([type="checkbox"]):not([type="radio"]), select, textarea { min-height: 30px; }',
      'input[type="checkbox"], input[type="radio"] { width: 24px; height: 24px; flex: 0 0 auto; }',
      /* the SoundBoost sliders are 23 px across (thin by design, wide to touch) */
      'input[type="range"] { min-width: 30px; min-height: 28px; }',
      /* on the narrowest phones the same controls get a genuinely larger target
         rather than scraping past the minimum */
      '@media (max-width: 400px) { button.btn, a.btn, .btn[onclick], .btn { min-height: 34px; } button, [onclick] { min-height: 26px; } input, select, textarea { min-height: 34px; } }',
    ].join('\n');
    const head = document.head || document.documentElement;
    if (head) head.appendChild(st);
    document.addEventListener('DOMContentLoaded', function () {
      if (!document.getElementById('oneTapTargets')) head.appendChild(st);
    });
  })();
  /* Any render can bring a field, so watch the DOM rather than every call site. */
  (function oneAIWatch() {
    const run = function () { try { oneAIWireFields(); } catch (e) {} };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
    try {
      let t = null;
      new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = null; run(); }, 220); })
        .observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  })();

  /* ---- 4c · translator tools ------------------------------------------- */
  const LANGS = (typeof ONE_LANGS !== 'undefined' && ONE_LANGS) ? ONE_LANGS : [];
  window.ONE_POLISH_TR_LANGS = LANGS;

  function trPrefSave(pin, mine, theirs) {
    try {
      const all = JSON.parse(ONE_STORE.getItem('one_tr_prefs') || '{}');
      all[pin] = { mine: mine, theirs: theirs };
      ONE_STORE.setItem('one_tr_prefs', JSON.stringify(all));
    } catch (e) {}
  }
  function trPrefLoad(pin) {
    try { return (JSON.parse(ONE_STORE.getItem('one_tr_prefs') || '{}'))[pin] || null; } catch (e) { return null; }
  }

  const _setChatTranslate = window.setChatTranslate;
  window.setChatTranslate = function (pin) {
    const mine = ($('trMine') || {}).value || 'en';
    const theirs = ($('trTheirs') || {}).value || 'es';
    trPrefSave(pin, mine, theirs);
    if (typeof _setChatTranslate === 'function') return _setChatTranslate.apply(this, arguments);
  };

  const _toggleTr = window.toggleChatTranslate;
  window.toggleChatTranslate = function (pin) {
    // Restore the learner's saved pair the first time this chat is opened, so
    // the choice survives a reload or a new device session.
    /* `chatTransLangs` and `chatTransOn` are top-level `let`/`const` in
       dashboard.html: global LEXICAL bindings, NOT window properties. Reading
       them as `window.chatTransLangs[pin]` threw a TypeError and the catch
       swallowed it, so this "restore the saved pair" path never once ran. */
    try {
      if (typeof chatTransLangs !== 'undefined' && chatTransLangs && !chatTransLangs[pin]) {
        const pref = trPrefLoad(pin);
        if (pref) chatTransLangs[pin] = pref;
      }
    } catch (e) {}
    if (typeof _toggleTr === 'function') {
      const r = _toggleTr.apply(this, arguments);
      // Add a live search box and a swap control to the language sheet.
      setTimeout(function () {
        const mine = $('trMine'), theirs = $('trTheirs');
        if (!mine || !theirs || $('trSwapRow')) return;
        const row = document.createElement('div');
        row.id = 'trSwapRow';
        row.innerHTML = '<div style="display:flex;gap:8px;align-items:center;margin:2px 0 12px">' +
          '<input id="trLangSearch" placeholder="Search languages…" style="flex:1;padding:11px 14px;background:var(--bg3);border:1px solid var(--bg4);border-radius:12px;color:var(--text);font-size:13px;font-family:inherit;outline:none">' +
          '<button onclick="ONE_POLISH.swapLang()" title="Swap languages" style="width:44px;height:44px;border-radius:13px;border:1px solid var(--bg4);background:var(--bg3);color:var(--text);cursor:pointer;display:flex;align-items:center;justify-content:center">' + ic('refresh', 19, 'currentColor', 2) + '</button></div>';
        const parent = mine.closest('div') && mine.closest('div').parentNode;
        if (parent) parent.insertBefore(row, mine.closest('div'));
        const si = $('trLangSearch');
        if (si) si.oninput = function () {
          const q = this.value.toLowerCase();
          [mine, theirs].forEach(function (sel) {
            Array.prototype.forEach.call(sel.options, function (o) { o.hidden = q && o.text.toLowerCase().indexOf(q) < 0; });
          });
        };
      }, 60);
      return r;
    }
  };

  /* ---- 4d · composer chrome: the big tool bar + smart replies ----------- */
  function composerStyles() {
    if ($('oneComposerStyles')) return;
    const s = document.createElement('style');
    s.id = 'oneComposerStyles';
    s.textContent = [
      '#oneToolScroll::-webkit-scrollbar{display:none}',
      /* ── THE TOOL ROW ─────────────────────────────────────────────────────
         Seven equal cells that always fit the device. The old row used fixed
         48px buttons inside a horizontally scrolling box: on a 390px phone the
         last cells sat proud of the container, were clipped mid-icon, and the
         send button was painted straight over them — every tool under the text
         box looked "shrunk and covered". Columns of minmax(0,1fr) shrink to fit
         instead, so the row is complete and even on any width, and each cell is
         BIGGER than before on the phones that were worst affected. */
      '.oneToolsBar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:center;width:100%;padding:2px 0 0}',
      /* Bare glyphs on a hairline: no coloured plate behind the icon, so the
         drawing itself is what you see. The AI and send buttons stay filled
         because they are primary actions, not icon badges. */
      /* No plate, no circle, no fill: the GLYPH is the button. The old cells
         painted a 1px plate plus a filled gradient behind the AI sparkles, so
         every tool sat inside its own rounded box. Now only the send/mic cell
         stays filled — it is the one primary action in the row — and the other
         six are bare icons that tint on hover and press. */
      '.oneToolsBar .oneTB{width:100%;height:52px;border-radius:14px;min-width:0;position:relative;background:transparent;border:none;color:var(--text2)}',
      '.oneToolsBar .oneTB:not(.oneTBsend):hover{background:var(--raise-2,var(--bg3));color:var(--text)}',
      '.oneToolsBar .oneTB:not(.oneTBsend):active{background:var(--raise-3,var(--bg3))}',
      '.oneToolsBar .oneTBai{background:transparent!important;box-shadow:none!important;border:none!important;color:#A78BFA}',
      '.oneToolsBar .oneTBai:hover{background:var(--raise-2,var(--bg3))!important}',
      '.oneToolsBar .oneTBsend{border:none}',
      '.oneToolsBar .oneTB svg{width:24px;height:24px}',
      '.oneToolsBar .oneTBsend:hover{filter:brightness(1.06)}',
      '@media(max-width:380px){.oneToolsBar{gap:5px}.oneToolsBar .oneTB{height:48px;border-radius:15px}.oneToolsBar .oneTB svg{width:22px;height:22px}}',
      /* Tablets and desktop: cap the cells so they read as one tight cluster
         instead of seven 100px-wide slabs across a laptop screen. */
      '@media(min-width:600px){.oneToolsBar{grid-template-columns:repeat(7,minmax(0,62px));gap:8px}}',
      /* Short viewports (a phone in landscape, a small window): every pixel of
         height is precious, so the suggestion rail steps aside and the tool row
         becomes slimmer while staying complete and evenly sized. */
      '@media(max-height:560px){#chatComposer{gap:5px!important;padding-top:5px!important;padding-bottom:6px!important}#oneAssistHost{visibility:hidden!important;height:0!important;min-height:0!important;margin:0!important;padding:0!important}.oneToolsBar .oneTB{height:46px;border-radius:14px}.oneToolsBar .oneTB svg{width:22px;height:22px}}', 
      /* "On" is a colour, not a plate: the glyph itself turns violet (+ the dot). */
      '.oneTBon{border:none!important;background:transparent!important;color:#C9A6FF!important}',
      '.oneTBdot{position:absolute;top:7px;right:8px;width:7px;height:7px;border-radius:50%;background:#FFB300;box-shadow:0 0 0 2px var(--bg)}',
      /* ONE Assist — a thin chip rail above the box, NOT a card. It used to be a
         bordered 121px block with its own header row, which ate the composer's
         room and pushed the tool row off-screen once the keyboard was up. */
      '#oneAssistHost{display:flex;flex-direction:row;gap:6px;overflow-x:auto;scrollbar-width:none;padding:0 1px;margin-bottom:9px}',
      /* The suggested lines sit ABOVE the field, never on it: 9px of air under
         the chips row, on both the assist strip and the smart replies. */
      '#oneSmartReplies{margin-bottom:9px}',
      '#oneAssistHost::-webkit-scrollbar{display:none}',
      '#oneAssistHost:empty{display:none}',
      '#oneAssistHost .oneChip{font-size:12px;font-weight:700;padding:7px 13px;background:var(--bg2)}',
      '.oneEmoGrid{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;align-content:start}',
      '@media(max-width:420px){.oneEmoGrid{grid-template-columns:repeat(7,1fr)}}',
      '.oneAssistHead{display:flex;align-items:center;gap:7px;font-size:10px;font-weight:900;letter-spacing:1.15px;text-transform:uppercase;color:var(--text3);margin:0 2px 7px}',
      '.oneAssistHead i{margin-left:auto;font-style:normal;font-size:9.5px;letter-spacing:.5px;opacity:.8}',
      '.oneAssistRow{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}',
      '.oneAssistRow::-webkit-scrollbar{display:none}',
      '.oneChipLove{border-color:rgba(251,123,162,.5)!important;background:rgba(251,123,162,.10)!important;color:#FF9BB2!important}',
      /* ── ONE AI, ONE MATERIAL ────────────────────────────────────────────────
         Every AI control wears the same tight violet (no two-hue gradient, no
         coloured glow). A purple blur under a small pill is what made the AI
         affordance read as soft and smudged against the composer; one solid ink
         with a hairline edge stays sharp on light and dark alike. */
      '.oneChipAi{border:1px solid rgba(124,108,246,.55)!important;background:linear-gradient(160deg,#6C5CE7,#5B4FE0)!important;color:#fff!important;box-shadow:none!important;text-shadow:none!important}',
      '.oneChipFix{border-color:rgba(255,199,120,.45)!important;background:rgba(255,199,120,.10)!important;color:#FFC978!important}',
      '.oneChipFix s{opacity:.6}',
      '#oneSmartReplies button{font-size:12.5px!important;font-weight:800!important;padding:9px 15px!important;border-radius:100px!important;background:var(--bg3)!important}',
      /* ── THE WHATSAPP COMPOSER ────────────────────────────────────────────
         The box, the camera and the voice note share ONE line, and the two
         tools you reach for mid-sentence (live translate, ONE AI) live INSIDE
         the box on its right edge where the thumb already is. The remaining
         tools wait in a tray the field reveals the moment it is touched, so at
         rest the composer is two short rows and never fights the keyboard. */
      '.oneComposerRow{display:flex;align-items:flex-end;gap:7px;width:100%}',
      /* WhatsApp's field is THIN. 40px tall, 22px radius, 6px of text padding:
         the old 32px-min-height pill with 9px padding read as a fat box. */
      /* 38px tall in total — the field is a LINE, not a box. The 52px it
         measured came from the two inline glyphs inside it (34px + their 6px
         margin), which is why the box grew back every time the padding was
         trimmed: the pill is only as thin as the tallest thing in it. */
      /* The core markup carries INLINE min-heights (48px pill / 34px field); only
         !important outranks an inline style, so the WhatsApp-thin box needs it. */
      '.oneFieldPill{flex:1;min-width:0;display:flex;align-items:flex-end;gap:2px;padding:2px 3px 2px 3px!important;border-radius:20px!important;min-height:38px!important}',
      '.oneFieldPill #pinInput{padding:5px 2px 5px 5px!important;min-height:24px!important;max-height:104px!important;font-size:15.5px!important;line-height:1.3!important}',
      '.oneInlineTB{flex:0 0 auto;width:31px;height:31px;margin-bottom:3px;padding:0;border:none;border-radius:50%;background:transparent;color:var(--text3);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .12s ease,color .12s ease}',
      '.oneInlineTB:hover{background:var(--raise-2,var(--bg4));color:var(--text)}',
      '#oneAIInlineBtn{color:#8B7BFF}',
      '#oneComposerRow .oneFieldPill{background:var(--card,var(--bg3))!important;border-color:var(--line-2,var(--bg4))!important}',
      '#oneComposerRow #oneAIInlineBtn{outline:2px solid rgba(108,92,231,.26);outline-offset:1px}',

      '.oneMediaBtn{flex:0 0 auto;width:42px;height:42px;padding:0;border-radius:50%;border:1.5px solid rgba(127,140,166,.28);background:var(--bg4);color:var(--text);cursor:pointer;display:flex;align-items:center;justify-content:center}',
      '.oneMediaBtn:hover{background:var(--raise-2,var(--bg4))}',
      '.oneMediaBtn.oneMicBtn{width:46px;height:46px;border:none;background:linear-gradient(135deg,#25D366,#128C7E);color:#fff;box-shadow:0 6px 18px rgba(37,211,102,.35)}',
      '.oneComposerRow .oneFieldPill{background:var(--card,var(--bg3))!important;border-color:var(--line-2,var(--bg4))!important}',
      '.oneComposerRow #oneAIInlineBtn{outline:2px solid rgba(108,92,231,.26);outline-offset:1px}',
      /* ONE AI sits ON the composer line, first of the three round media
         buttons — the box, ✨, the camera and the voice note all in one row, so
         Enhance is one thumb-tap away instead of hidden inside the field. */
      /* ── ONE AI: ONE flat violet, and a rim that makes it read SHARP ───────
         The glyph was white on a violet gradient with a dim border, so against
         the composer's own surface the button melted into it at the edges. A
         FLAT fill (a gradient across a 42px circle is invisible anyway) plus a
         bright rim gives it a hard, clean outline on every theme, and no blur,
         no glow and no text-shadow means the glyph is as sharp as it is drawn. */
      '.oneMediaBtn.oneAIBtn{border:1.5px solid rgba(167,139,250,.9);background:#6C5CE7;color:#fff;box-shadow:none;text-shadow:none;-webkit-filter:none;filter:none}',
      /* While the box is in use the suggestion rail steps aside INSTANTLY: the
         class lands on the first touch of the field, before a single character
         is typed, so the pickup lines never sit under the typing thumb. */
      '#chatComposer.oneWriting #oneAssistHost{visibility:hidden!important;pointer-events:none!important}',
      '#oneAssistHost{min-height:32px;max-height:40px;contain:layout paint;transform:translateZ(0)}',
      '#chatComposer,#chatComposer *{scroll-behavior:auto!important}',
      '#oneEmojiBtn{color:var(--text2)}',
      '#oneEmojiBtn:hover{color:var(--text)}',
      '.oneFeatureTray{display:none;flex-wrap:wrap;gap:8px;align-items:center;padding:2px 2px 4px}',
      '#chatComposer:focus-within .oneFeatureTray,#chatComposer.trayOpen .oneFeatureTray{display:flex}',
      '.oneFeatureTray .oneTB{width:46px;height:46px;padding:0;border-radius:50%;border:1.5px solid rgba(127,140,166,.28);background:var(--bg4);color:var(--text);cursor:pointer;display:flex;align-items:center;justify-content:center;position:relative}',
      '.oneFeatureTray .oneTB:hover{background:var(--raise-2,var(--bg4))}',
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }

  function pinOfOpenChat() {
    // `selectedConv` is a top-level `let` in dashboard.html — a global lexical
    // binding, NOT a window property, so it must be read as a bare identifier.
    try {
      if (typeof selectedConv === 'undefined' || !selectedConv) return '';
      const conv = ((window.D && D.pinMessages) || []).filter(function (c) { return String(c.id) === String(selectedConv); })[0];
      return conv ? String(conv.pin || conv.id) : String(selectedConv);
    } catch (e) { return ''; }
  }
  window.ONE_POLISH_openPin = pinOfOpenChat;

  /** A bare glyph inside the message field (translate, ONE AI). */
  function inlineTB(icon, id, title, onclick, onctx) {
    return '<button' + (id ? ' id="' + id + '"' : '') + ' class="oneInlineTB" onclick="' + onclick + '"' +
      (onctx ? ' oncontextmenu="' + onctx + '"' : '') +
      ' title="' + esc(title) + '" aria-label="' + esc(title) + '">' + ic(icon, 21, 'currentColor', 1.9) + '</button>';
  }
  /** A circular cell in the tool tray that the field reveals on focus. */
  function trayTB(icon, title, onclick, id, extra) {
    return '<button' + (id ? ' id="' + id + '"' : '') + ' class="oneTB" onclick="' + onclick + '" title="' + esc(title) + '" aria-label="' + esc(title) + '">' + (extra || '') + ic(icon, 22, 'currentColor', 1.9) + '</button>';
  }

  /** The composer, in WhatsApp's shape.
   *
   *  The old row was seven equal cells UNDER the box — none of them where the
   *  thumb already was, and the row ate the height the keyboard needed (on a
   *  short screen it was clipped outright). Now the box, the camera and the
   *  voice note share ONE line exactly as WhatsApp draws them; translate and
   *  ONE AI sit INSIDE the box on its right edge; and the rest wait in a tray
   *  the field reveals the moment it is touched. Two short rows at rest. */
  function rebuildToolbar(pin) {
    const bar = $('chatComposer');
    const input = $('pinInput');
    if (!bar || !input) return;
    const pill = input.parentNode;
    const mic = $('micBtn');
    const oldRow = mic && mic.parentNode;
    if (!pill || !oldRow || oldRow === bar || oldRow === pill) return;
    composerStyles();
    const p = jsq(String(pin || ''));

    /* Already shaped on this DOM (a re-render made a fresh one): just refresh
       the live state of the tools rather than rebuilding them again. */
    const built = $('oneComposerRow');
    if (built && pill.parentNode === built) {
      toolState(pin);
      try { if (typeof chatMicSendSwap === 'function') chatMicSendSwap(); } catch (e) {}
      return;
    }

    /* ── the field: the always-there tools ride INSIDE it ──────────────────
       Emoji on the LEFT (WhatsApp's own place for it) and live translate on
       the right. Both are painted with the composer, with NOTHING typed and
       nothing focused, so the very first tap opens the library — the sheet no
       longer waits for the field to be focused (and the keyboard to jump). ── */
    pill.id = 'oneFieldPill';
    pill.classList.add('oneFieldPill');
    pill.querySelectorAll('.oneInlineTB').forEach(function (b) { b.remove(); });
    pill.insertAdjacentHTML('afterbegin',
      inlineTB('smile', 'oneEmojiBtn', 'Emoji & stickers — opens straight away', 'chatEmojiRow(' + p + ')'));
    pill.insertAdjacentHTML('beforeend',
      inlineTB('globe', 'chatTransBtn', 'Live translate — type in your language, they read theirs', 'toggleChatTranslate(' + p + ')',
        'event.preventDefault();chatTransLangs[' + p + ']=null;trPersist();toggleChatTranslate(' + p + ')'));

    /* ── the tray: everything that is not tapped mid-sentence ── */
    let tray = $('oneFeatureTray');
    if (!tray) { tray = document.createElement('div'); tray.id = 'oneFeatureTray'; tray.className = 'oneFeatureTray'; }
    if (tray.parentNode !== bar) bar.insertBefore(tray, oldRow);
    tray.innerHTML =
      trayTB('attach', 'Attach — photos, files', 'ONE_FEATURES.media.attachSheet()') +
      trayTB('timer', 'Disappearing messages',
        'window.ONE_FEATURES_disappearToggle&&window.ONE_FEATURES_disappearToggle(' + p + ')', 'disappearBtn',
        '<span id="disappearChip" style="display:none;position:absolute;top:-4px;right:-4px;background:#FFB300;color:#111;border-radius:100px;padding:1px 5px;font-size:8px;font-weight:800">⏱</span>') +
      trayTB('grid', 'All chat tools', 'oneChatTools(' + p + ')', 'oneToolsBtn');

    /* ── the row: the box, ✨ Enhance, the camera and the voice note, on ONE
       line. Enhance is the first of the round buttons — same baseline, same
       height, directly beside the camera and the mic. ── */
    let row = $('oneComposerRow');
    if (!row) { row = document.createElement('div'); row.id = 'oneComposerRow'; row.className = 'oneComposerRow'; }
    if (row.parentNode !== bar) bar.insertBefore(row, oldRow);
    oldRow.remove();
    row.insertBefore(pill, row.firstChild);
    row.insertAdjacentHTML('beforeend',
      '<button id="oneAIInlineBtn" class="oneMediaBtn oneAIBtn" onclick="oneAIEnhance(null)" title="ONE AI Enhance — rewrites, tones, pickup lines" aria-label="ONE AI Enhance">' + ic('sparkles', 22, 'currentColor', 2.1) + '</button>' +
      '<button id="camBtn" class="oneMediaBtn" onclick="ONE_FEATURES.media.camera()" title="Camera — take a photo" aria-label="Camera">' + ic('camera', 22, 'currentColor', 2.2) + '</button>' +
      '<button id="micBtn" class="oneMediaBtn oneMicBtn" data-mode="mic" onclick="ONE_FEATURES.media.record()" title="Voice note" aria-label="Voice note">' + ic('mic', 22, '#fff', 2.1) + '</button>');

    toolState(pin);
    try { if (typeof chatMicSendSwap === 'function') chatMicSendSwap(); } catch (e) {}
  }

  /** Paint the live state of the composer's tools: the translate cell lights up
   *  while translation is on, and the tools cell carries a dot whenever the
   *  chat has something active (disappearing, muted, notes, starred). */
  function toolState(pin) {
    const key = String(pin || '');
    const tr = $('chatTransBtn');
    if (tr) {
      let on = false;
      try { on = !!(typeof chatTransOn !== 'undefined' && chatTransOn && chatTransLangs && chatTransLangs[key]); } catch (e) { on = false; }
      tr.classList.toggle('oneTBon', on);
      tr.title = on ? 'Live translate is ON — tap to change languages' : tr.title;
    }
    const tb = $('oneToolsBtn');
    if (!tb) return;
    const dot = $('oneToolsDot');
    let live = false;
    try {
      if (typeof chatPref === 'function') {
        live = !!chatPref(key, 'note', null) || !!chatPref(key, 'remind', null) || !!chatPref(key, 'mute', null)
          || (chatPref(key, 'disappear', 'off') || 'off') !== 'off' || !!chatPref(key, 'label', null);
      }
    } catch (e) { live = false; }
    if (live && !dot) tb.insertAdjacentHTML('beforeend', '<span id="oneToolsDot" class="oneTBdot"></span>');
    else if (!live && dot) dot.remove();
  }
  window.ONE_POLISH_toolState = toolState;

  /** ONE_AUTOTYPE is a top-level `const` in dashboard.html — a global lexical
   *  binding, not a window property, so it must be read as a bare identifier. */
  function autoEngine() {
    try { if (typeof ONE_AUTOTYPE !== 'undefined' && ONE_AUTOTYPE) return ONE_AUTOTYPE; } catch (e) {}
    return window.ONE_AUTOTYPE || null;
  }

  /** ONE Assist — a single thin rail of suggestions directly above the text
   *  box. It replaced a 121px bordered card with its own header row, which ate
   *  the composer's height (and pushed the tool row out of view once the
   *  keyboard opened). One rail, one line, always scrollable, never stacked. */
  function oneAssistStrip() {
    const bar = $('chatComposer');
    if (!bar) return;
    composerStyles();
    let host = $('oneAssistHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'oneAssistHost';
      bar.insertBefore(host, bar.firstChild);
    }
    const input = $('pinInput');
    const raw = ((input && input.value) || '').trim();
    const A = autoEngine() || {};
    const chips = [];
    const chip = function (label, onclick, cls) {
      return '<button class="oneChip ' + (cls || '') + '" onclick="' + onclick + '">' + label + '</button>';
    };
    if (raw.length < 2) {
      // Empty box: the fastest replies to the last thing they said, one tap away.
      chips.push(chip('👍 Thanks — got it', "ONE_POLISH.reply('👍 Thanks — got it.')"));
      chips.push(chip('✅ Yes, happy to help', "ONE_POLISH.reply('Yes — happy to help.')"));
      chips.push(chip('⏳ I will come back to you', "ONE_POLISH.reply('Sounds good, let me come back to you shortly.')"));
      chips.push(chip('✨ Enhance', 'oneAIEnhance(null)', 'oneChipAi'));
    } else {
      if (A.typos) Object.keys(A.typos).forEach(function (w) {
        if (chips.length < 2 && new RegExp('\\b' + w + '\\b', 'i').test(raw)) chips.push(chip('<s>' + esc(w) + '</s> → ' + esc(A.typos[w]), 'oneAutoApplyFix(' + jsq(w) + ',' + jsq(A.typos[w]) + ')', 'oneChipFix'));
      });
      const pinM = raw.match(/\b(?:ON[-\s]?)?(\d{4})[-\s]?(\d{4})\b/);
      if (pinM) chips.push(chip('👤 ON-' + pinM[1] + '-' + pinM[2], 'oneAutoPinGo(' + jsq('ON-' + pinM[1] + '-' + pinM[2]) + ')'));
      chips.push(chip('🪄 Humanize', 'oneAssistTidy()'));
      chips.push(chip('✨ Enhance', 'oneAIEnhance(null)', 'oneChipAi'));
      chips.push(chip('💘 Pickup lines', 'oneAssistLove()', 'oneChipLove'));
    }
    if (window.__oneLoveOpen) {
      ((autoEngine() && autoEngine().pickupLines) || []).slice(0, 3).forEach(function (l) {
        chips.push(chip(esc(l), 'ONE_POLISH.reply(' + jsq(l) + ')', 'oneChipLove'));
      });
    }
    // The rail is rebuilt on every keystroke; only write when it really changed,
    // so the chips never flicker or steal the caret. Contextual quick replies to
    // the last inbound message lead the rail.
    const html = '<span id="oneSmartReplies" style="display:contents"></span>' + chips.join('');
    if (host.dataset.sig !== html) {
      host.dataset.sig = html;
      host.innerHTML = html;
      try { paintSmartReplies(); } catch (e) {}
    }
  }
  window.oneAssistStrip = oneAssistStrip;
  function oneAssistOff() {
    const host = $('oneAssistHost');
    if (host) { host.style.display = 'none'; host.innerHTML = ''; }
  }
  window.oneAssistOff = oneAssistOff;
  window.oneAssistLove = function () { window.__oneLoveOpen = !window.__oneLoveOpen; oneAssistStrip(); };
  window.oneAssistTidy = function () {
    const input = $('pinInput');
    if (!input || !input.value.trim()) return;
    const t = tidy(input.value);
    applyDraft(t);
    if (window.toast) toast('Tidied — reads naturally 🪄', 'ok');
    oneAssistStrip();
  };

  /** Tool-group styles: grouped sections, 60px rows, bare 24px glyphs (no
   *  plates, no circles — the icon itself carries the colour), and a live state
   *  chip per row so it is obvious what is already switched on. */
  function toolsStyles() {
    if ($('oneToolsStyles')) return;
    const s = document.createElement('style');
    s.id = 'oneToolsStyles';
    s.textContent = [
      '.oneToolGrp{margin:4px 0 14px}',
      '.oneToolGrp>h4{font-size:10px;font-weight:900;letter-spacing:1.3px;text-transform:uppercase;color:var(--text3);margin:0 0 8px 3px}',
      '.oneTool{display:flex;align-items:center;gap:14px;width:100%;min-height:60px;padding:11px 13px;border-radius:16px;border:1px solid var(--bg4);background:var(--raise-2,var(--bg3));color:var(--text);cursor:pointer;text-align:left;font-family:inherit;margin-bottom:8px;transition:transform .14s ease,border-color .14s ease,background .14s ease}',
      '.oneTool:active{transform:scale(.985)}',
      '.oneTool:hover{border-color:rgba(10,80,180,.45);background:var(--raise-3,var(--bg3))}',
      '.oneTool .oneToolIc{display:flex;align-items:center;justify-content:center;width:26px;height:26px;flex-shrink:0}',
      '.oneTool .oneToolTx{flex:1;min-width:0}',
      '.oneTool .oneToolTx b{display:block;font-size:14.5px;font-weight:800;letter-spacing:-.1px}',
      '.oneTool .oneToolTx i{display:block;font-style:normal;font-size:11.5px;color:var(--text3);margin-top:3px;line-height:1.35}',
      '.oneTool .oneToolState{font-size:10px;font-weight:800;letter-spacing:.4px;text-transform:uppercase;padding:4px 9px;border-radius:100px;border:1px solid var(--bg4);color:var(--text3);flex-shrink:0}',
      '.oneTool .oneToolState.on{border-color:rgba(22,199,154,.5);background:rgba(22,199,154,.12);color:#5BE0B6}',
      '.oneTool .oneToolGo{opacity:.45;flex-shrink:0}',
      '@media(min-width:640px){.oneToolGrp.oneTool2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.oneToolGrp.oneTool2>h4{grid-column:1/-1}.oneToolGrp.oneTool2 .oneTool{margin-bottom:0}}',
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }

  /* ── CLOSING A TOOL RETURNS TO THE TOOLS ──────────────────────────────
     Every row in the Chat tools sheet opens a real feature (attach, the
     wallpaper picker, mute, the encryption check…) and each of those features
     used to close all the way out to the message box. The wanted behaviour is
     the obvious one: close the feature and you are back in the Chat tools
     list, refreshed, ready for the next thing.

     A row runs through oneToolGo: it closes the sheet WITHOUT bouncing, opens
     the feature, and arms the close hook — so the NEXT close of a modal comes
     back here. The hook is a wrapper around the app's own closeM, which is why
     it works for every sheet in the app, including the ones this module never
     wrote. */
  function oneToolGo(pin, open) {
    const home = String(pin || '');
    window.__oneToolHome = home;
    window.__oneToolClosing = true;
    try { if (typeof closeM === 'function') closeM(); } catch (e) {}
    window.__oneToolClosing = false;
    try { open(); } catch (e) {}
    /* Armed only if a MODAL really opened. The emoji library is anchored over
       the composer rather than a modal, and it has its own way home below —
       arming for it would make some later, unrelated close bounce back here. */
    setTimeout(function () {
      const bg = document.getElementById('mBg');
      window.__oneToolHome = home;
      window.__oneToolArmed = !!(bg && bg.classList.contains('on'));
    }, 260);
  }
  window.oneToolGo = oneToolGo;
  /* The emoji panel is not a modal: when it is dismissed after being opened
     from the tools sheet, this is what puts the tools back on screen. */
  window.__oneToolEmojiBack = function () {
    const home = window.__oneToolEmojiHome;
    window.__oneToolEmojiHome = '';
    if (!home) return;
    setTimeout(function () {
      const bg = document.getElementById('mBg');
      if (bg && bg.classList.contains('on')) return;
      try { oneChatTools(home); } catch (e) {}
    }, 60);
  };
  function oneToolsHook() {
    if (window.__oneToolsHooked || typeof window.closeM !== 'function') return false;
    window.__oneToolsHooked = true;
    const raw = window.closeM;
    window.closeM = function () {
      if (window.__oneToolClosing) return raw.apply(this, arguments);
      const home = window.__oneToolArmed ? window.__oneToolHome : '';
      window.__oneToolArmed = false;
      raw.apply(this, arguments);
      if (home) {
        /* A beat later: if that close was only one step in a chain that opens
           another sheet, the chain wins and this stays out of the way. */
        setTimeout(function () {
          const bg = document.getElementById('mBg');
          if (bg && bg.classList.contains('on')) return;
          try { oneChatTools(home); } catch (e) {}
        }, 90);
      }
      return undefined;
    };
    /* SENDING ends the errand. A photo picked from the tools' own Attach row
       closes its sheet on the way out, and the user wants to be in the chat
       watching it go — not back in the tool list. */
    if (!window.__oneSendHooked && typeof window.sendPinMsg === 'function') {
      window.__oneSendHooked = true;
      const rawSend = window.sendPinMsg;
      window.sendPinMsg = function () {
        window.__oneToolArmed = false;
        window.__oneToolEmojiHome = '';
        return rawSend.apply(this, arguments);
      };
    }
    return true;
  }
  window.oneToolsHook = oneToolsHook;

  /** Every chat tool in one organised sheet. Each row calls something real and
   *  reports what it is currently set to, so the panel reads as the chat's
   *  control centre instead of a list of promises. */
  function oneChatTools(pin) {
    sheetStyles();
    toolsStyles();
    oneToolsHook();
    /* Opening the tools makes this the place a close comes back TO — until a
       row arms it, closing this sheet is a plain close. */
    window.__oneToolHome = String(pin || '');
    window.__oneToolArmed = false;
    const p = String(pin || '');
    const q = jsq(p);
    const conv = ((window.D && D.pinMessages) || []).filter(function (c) { return String(c.pin || c.id) === p; })[0] || {};
    const nm = conv.name || p;
    const pref = function (k, d) {
      try { return (typeof chatPref === 'function') ? chatPref(p, k, d) : d; } catch (e) { return d; }
    };
    let trOn = false;
    try { trOn = !!(typeof chatTransOn !== 'undefined' && chatTransOn && chatTransLangs && chatTransLangs[p]); } catch (e) {}
    const dis = String(pref('disappear', 'off') || 'off');
    const muted = !!pref('mute', null);
    const stars = (function () { try { return (typeof chatStars === 'function') ? Object.keys(chatStars(p)).length : 0; } catch (e) { return 0; } })();
    const note = !!pref('note', null);
    const rem = !!pref('remind', null);
    /* The two rows below used to read ONE pref called 'label' (singular) and
       feed it to BOTH chips. The real store is an array under 'labels', no
       'label' key is ever written, and the chat theme keeps its own pref — so
       the panel reported "—" for a chat that had labels and a wallpaper set. */
    const labels = (function () { try { return (typeof chatLabels === 'function') ? chatLabels(p) : []; } catch (e) { return []; } })();
    const theme = (function () { try { return (typeof pinChatWallpaper === 'function') ? String(pinChatWallpaper(p) || 'default') : 'default'; } catch (e) { return 'default'; } })();
    const THEME_NAME = { default: 'Default', linen: 'Linen', paper: 'Paper', midnight: 'Midnight', emerald: 'Emerald', sunset: 'Sunset', grid: 'Grid' };

    const item = function (iconName, tint, labelTxt, sub, onclick, state) {
      return '<button class="oneTool" onclick="' + onclick + '">' +
        '<span class="oneToolIc" style="color:' + tint + '">' + ic(iconName, 24, 'currentColor', 1.9) + '</span>' +
        '<span class="oneToolTx"><b>' + esc(labelTxt) + '</b>' + (sub ? '<i>' + esc(sub) + '</i>' : '') + '</span>' +
        (state ? '<span class="oneToolState ' + (state.on ? 'on' : '') + '">' + esc(state.text) + '</span>' : '') +
        '<span class="oneToolGo">' + ic('chevronRight', 17, 'currentColor', 2) + '</span></button>';
    };
    const grp = function (title, body, two) {
      return '<div class="oneToolGrp' + (two ? ' oneTool2' : '') + '"><h4>' + esc(title) + '</h4>' + body + '</div>';
    };

    /* One wrapper for every row: the feature opens through oneToolGo, so its
       close comes back HERE. Nothing else about the rows changes. */
    const go = function (code) { return 'oneToolGo(' + q + ',function(){' + code + '})'; };
    const sent = [];
    sent.push(grp('Send something',
      item('attach', '#4C9AFF', 'Attach', 'Photos, camera, documents, location, contact, poll', go('closeM();ONE_FEATURES.media.attachSheet()')) +
      item('camera', '#FF7A7A', 'Camera', 'Take a photo and send it in one tap', go('closeM();ONE_FEATURES.media.camera()')) +
      item('mic', '#25D366', 'Voice note', 'Record audio up to 2 minutes', go('closeM();ONE_FEATURES.media.record()')) +
      item('smile', '#FFC978', 'Emoji & stickers', 'Library, ready stickers, sticker maker',
        go('closeM();window.__oneToolEmojiHome=' + q + ';setTimeout(function(){chatEmojiRow(' + q + ');},140)')) +
      item('image', '#7C6CF6', 'Media, links and docs', 'Everything ever shared in this chat', go('closeM();pinMediaSheet(' + q + ')')) +
      item('id', '#22D3EE', 'Share my contact card', 'Send my ONE PIN so they can reach me', go('closeM();sendContactCard(' + q + ')'), { text: 'Share' })));

    sent.push(grp('This conversation',
      item('globe', '#C084FC', 'Live translate', 'You write in yours — they read in theirs', go('closeM();toggleChatTranslate(' + q + ')'), { text: trOn ? 'On' : 'Off', on: trOn }) +
      item('timer', '#FFB300', 'Disappearing messages', 'Off · 24 hours · 7 days, for this chat', go('closeM();pinDisappearSheet(' + q + ',' + jsq(nm) + ')'), { text: dis === 'off' ? 'Off' : dis, on: dis !== 'off' }) +
      item('bellOff', '#8892A6', 'Mute notifications', 'Silence this chat without muting ONE', go('closeM();pinNotificationsSheet(' + q + ',' + jsq(nm) + ')'), { text: muted ? 'Muted' : 'On', on: muted }) +
      item('palette', '#F472B6', 'Chat theme', 'A wallpaper just for this conversation', go('closeM();pinWallpaperSheet(' + q + ')'), (theme && theme !== 'default') ? { text: THEME_NAME[theme] || theme, on: true } : null) +
      item('tag', '#34D399', 'Labels', 'Sort this chat your way', go('closeM();pinLabelSheet(' + q + ',' + jsq(nm) + ')'), labels.length ? { text: labels.length > 1 ? labels.length + ' lists' : labels[0], on: true } : null) +
      item('star', '#FBBF24', 'Starred messages', 'Everything you saved here', go('closeM();pinStarredSheet(' + q + ')'), stars ? { text: String(stars), on: true } : null) +
      item('note', '#60A5FA', 'Private note', 'A note only you can see', go('closeM();pinNotesSheet(' + q + ',' + jsq(nm) + ')'), note ? { text: 'Saved', on: true } : null) +
      item('clock', '#FB923C', 'Follow-up reminder', 'ONE nudges you about this chat', go('closeM();pinReminderSheet(' + q + ',' + jsq(nm) + ')'), rem ? { text: 'Set', on: true } : null), true));

    sent.push(grp('Safety & review',
      item('lock', '#5BE0B6', 'Encryption check', 'Compare the 60-digit security code', go('closeM();pinEncryptionSheet(' + q + ',' + jsq(nm) + ')')) +
      item('chart', '#4C9AFF', 'Chat insights', 'Who writes most, busiest day, top words', go('closeM();pinInsightsSheet(' + q + ',' + jsq(nm) + ')')) +
      item('book', '#A79BFF', 'Recap this chat', 'A short read of what actually matters', go('closeM();pinRecapSheet(' + q + ',' + jsq(nm) + ')')), true));

    openM('<div class="modal-h"><div style="display:flex;align-items:center;gap:12px;min-width:0">' +
        '<span style="color:var(--accent);display:flex">' + ic('grid', 26, 'currentColor', 1.9) + '</span>' +
        '<div style="min-width:0"><h3 style="margin:0">Chat tools</h3>' +
        '<div style="font-size:11.5px;color:var(--text3);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Everything for ' + esc(nm) + '</div></div>' +
      '</div><button class="modal-x" onclick="closeM()" aria-label="Close tools">' + ic('close', 17, 'currentColor', 2.2) + '</button></div>' +
      sent.join(''));
  }
  window.oneChatTools = oneChatTools;

  function patchComposer() {
    const bar = $('chatComposer');
    if (!bar || bar.dataset.polished === '5') return;
    bar.dataset.polished = '5';
    try { rebuildToolbar(pinOfOpenChat()); } catch (e) {}
    /* Reveal the tool tray while the box is in use. CSS :focus-within covers
       the pointer/keyboard case; this class also keeps it open while the box
       holds a draft, and the 400ms hold means a tap on a tray tool always
       lands (Safari blurs the field on that very tap) instead of vanishing
       under the finger. */
    if (!bar.dataset.trayBound) {
      bar.dataset.trayBound = '1';
      const sync = function () {
        if (bar.dataset.trayHold) return;
        const inp = $('pinInput');
        const has = !!(inp && inp.value.trim());
        const active = document.activeElement;
        const inside = !!(active && bar.contains(active));
        bar.classList.toggle('trayOpen', has || inside);
      };
      bar.addEventListener('pointerdown', function (ev) {
        /* A tap on a TRAY TOOL must never collapse the tray under the tap:
           the hold lasts until after the click lands (Safari blurs the field
           on that very tap, the old focusout wiped trayOpen, and the tap then
           hit a button that had been hidden for a frame — which is exactly
           why the tools only ever opened after something was typed). */
        const t = ev.target;
        if (t && t.closest && t.closest('.oneFeatureTray')) {
          bar.dataset.trayHold = '1';
          setTimeout(function () { delete bar.dataset.trayHold; }, 800);
          return;
        }
        bar.dataset.trayHold = '1';
        setTimeout(function () { delete bar.dataset.trayHold; }, 400);
      }, true);
      bar.addEventListener('focusin', function () { setTimeout(sync, 0); });
      bar.addEventListener('focusout', function () { setTimeout(sync, 80); });
      bar.addEventListener('input', sync);
      /* Safety net: if the field blurs while the pointer is still on a tray
         tool (or the click is mid-flight), re-open the tray for that frame. */
      bar.addEventListener('pointerover', function (ev) {
        const t = ev.target;
        if (!(t && t.closest && t.closest('.oneFeatureTray'))) return;
        if (!bar.classList.contains('trayOpen')) bar.classList.add('trayOpen');
      }, true);
    }      /* Keep the assist rail in layout while a person types. Visibility avoids
       changing the composer's height during pointer/focus/scroll, which had
       shifted the Enhance control and caused the apparent flicker. */
    if (!bar.dataset.writeBound) {
      bar.dataset.writeBound = '1';
      bar.addEventListener('pointerdown', function (ev) {
        const t = ev.target;
        // Tool buttons must stay under the pointer through mouseup. Hiding the
        // suggestion rail on mic/camera pointerdown moves the row and loses
        // the click before its handler can run. Only touching the field writes.
        if (t && t.closest && (t.closest('button') || t.closest('#oneAssistHost'))) return;
        bar.classList.add('oneWriting');
      }, true);
      bar.addEventListener('focusin', function (ev) {
        if (ev.target && ev.target.id === 'pinInput') bar.classList.add('oneWriting');
      });
      bar.addEventListener('focusout', function () {
        setTimeout(function () {
          const inp = $('pinInput');
          if (!inp || !inp.value.trim()) bar.classList.remove('oneWriting');
        }, 80);
      });
    }
    // The assist panel owns the space above the text box: it renders the
    // contextual quick replies AND the writing tools in one organised block.
    try { oneAssistStrip(); } catch (e) {}
    try { paintSmartReplies(); } catch (e) {}
  }

  const INTENTS = [
    [/(when|what time|schedule|meeting|call at|available)/i, ['I am free now — want to jump on a call?', 'Works for me. Send the time and I will confirm.', 'I can do that — what time suits you?']],
    [/(thanks|thank you|appreciate|cheers)/i, ['Any time 👍', 'Glad it helped — shout if anything else comes up.', 'Happy to help.']],
    [/(sorry|apolog|my bad|delay)/i, ['No worries at all — these things happen.', 'Thanks for letting me know — still works for me.', 'Appreciate the heads-up.']],
    [/(are you|can you|could you|will you|do you|did you|have you|would you)\b/i, ['Yes — on it now.', 'Let me check and come straight back to you.', 'I can do that today.']],
    [/(how are you|how is it going|how are things)/i, ['Doing well, thank you — and you?', 'All good here. How has your week been?', 'Busy but good! What about you?']],
    [/(\?)$/, ['Good question — let me look into it properly.', 'Short answer: yes.', 'Give me a moment and I will confirm.']],
    [/(price|cost|invoice|payment|paid|fee)/i, ['I will send the breakdown today.', 'Payment is on its way — I will confirm once it clears.', 'Let me check that figure and come back to you.']],
  ];
  const GREETINGS = ['Hi — good to hear from you.', 'Hello! How can I help?', 'Hey — thanks for the message.'];

  function lastInbound() {
    try {
      const conv = (window.D && D.pinMessages || []).filter(function (c) { return String(c.id) === String(selectedConv); })[0];
      if (!conv) return '';
      const mine = (conv.messages || []).filter(function (m) { return m.from !== 'me'; });
      return (mine[mine.length - 1] || {}).text || '';
    } catch (e) { return ''; }
  }
  function paintSmartReplies() {
    const strip = $('oneSmartReplies');
    if (!strip) return;
    const last = lastInbound();
    const picked = [];
    INTENTS.forEach(function (p) { if (p[0].test(last)) p[1].forEach(function (s) { if (picked.indexOf(s) < 0) picked.push(s); }); });
    GREETINGS.forEach(function (g) { picked.push(g); });
    const short = picked.slice(0, 4);
    strip.innerHTML = short.map(function (s) {
      return '<button onclick="ONE_POLISH.reply(' + jsq(s) + ')" style="white-space:nowrap;font-size:11.5px;font-weight:700;padding:7px 13px;border-radius:100px;border:1px solid var(--bg4);background:var(--bg3);color:var(--text2);cursor:pointer;font-family:inherit;flex-shrink:0">' + esc(s) + '</button>';
    }).join('');
  }

  const _renderChat = window.renderChat;
  if (typeof _renderChat === 'function') {
    window.renderChat = function () {
      const r = _renderChat.apply(this, arguments);
      setTimeout(patchComposer, 30);
      return r;
    };
  }
  // Catch every other path that mounts or repaints a chat.
  let mo = null;
  try {
    mo = new MutationObserver(function () {
      if ($('chatComposer') && $('chatComposer').dataset.polished !== '4') patchComposer();
    });
    mo.observe(document.body, { childList: true, subtree: true });
  } catch (e) {}

  /* ---- 4e · public API used by the sheet's inline handlers ------------- */
  window.ONE_POLISH = {
    EN: EN,
    /* the harness (and any page) can ask which field the sheet is pointed at */
    aiTarget: function () { return EN.targetId; },
    aiWire: function () { return oneAIWireFields(); },
    aiFields: function () { return AI_FIELDS.map(function (f) { return f[0]; }); },
    /* what the model tier is doing — read by verify-ai-enhance.cjs, and the
       only way to tell "the provider is down" from "the tier never ran" */
    aiModel: function () { return { cache: AIM.cache.size, asked: AIM.asked, until: AIM.until, last: AIM.last, ready: aimReady() }; },
    /* the tier carries session state (a cache and a back-off), so a test needs
       a way to start from a known one */
    aiModelReset: function () { AIM.cache.clear(); AIM.asked = 0; AIM.until = 0; AIM.last = 'untried'; return true; },
    setTone: function (t) { EN.tone = t; oneAutoEnhanceSheet(); },
    setLen: function (l) { EN.length = l; oneAutoEnhanceSheet(); },
    use: function (i) {
      const v = (window.__atVersions || [])[i];
      if (v == null) return;
      try { closeM(); } catch (e) {}
      applyDraft(v);
      if (window.toast) toast('AI version applied ✨', 'ok');
    },
    act: function (what) {
      const raw = currentDraft();
      if (!raw) { if (window.toast) toast('Nothing to work with yet', 'ok'); return; }
      if (what === 'tidy') {
        let t = tidy(raw);
        HEDGES.forEach(function (h) { t = t.replace(new RegExp('(^|\\s)' + h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '$1'); });
        t = t.replace(/\bi\b/g, 'I').replace(/\s{2,}/g, ' ').replace(/^\s+/, '');
        applyDraft(t); try { closeM(); } catch (e) {}
        if (window.toast) toast('Humanised — reads naturally 🪄', 'ok');
        return;
      }
      if (what === 'short') {
        applyDraft(transform(raw, { tone: 'concise', length: 'short' }).text);
        try { closeM(); } catch (e) {}
        if (window.toast) toast('Shortened ✂️', 'ok');
        return;
      }
      if (what === 'translate') {
        applyDraft(tidy(raw));
        try { closeM(); } catch (e) {}
        try { toggleChatTranslate(selectedConv || ''); } catch (e) { if (window.toast) toast('Open a chat to translate', 'ok'); }
        return;
      }
      if (what === 'copy') {
        try {
          navigator.clipboard.writeText(tidy(raw));
          if (window.toast) toast('Copied to clipboard 📋', 'ok');
        } catch (e) { if (window.toast) toast('Copy not available here', 'err'); }
      }
    },
    reply: function (t) {
      applyDraft(t);
      try { const i = $('pinInput'); if (i) i.focus(); } catch (e) {}
    },
    swapLang: function () {
      const m = $('trMine'), t2 = $('trTheirs');
      if (!m || !t2) return;
      const a = m.value; m.value = t2.value; t2.value = a;
      if (window.toast) toast('Swapped languages ⇄', 'ok');
    },
    transform: transform,
    variants: variants,
    tidy: tidy,
    patchComposer: patchComposer,
  };

  /* ====================================================================== *
   * 7 · POPUPS — every sheet slides up from the bottom, anchors to the bottom
   *     edge, and can never ride up under the iPhone camera / Dynamic Island.
   * ====================================================================== */
  function sheetStyles() {
    if ($('oneSheetStyles')) return;
    const s = document.createElement('style');
    s.id = 'oneSheetStyles';
    // max(18px, safe-area-top) keeps the top edge of the tallest sheet BELOW the
    // camera housing on every iPhone, and the dvh unit tracks the real viewport
    // as Safari's toolbars collapse — no more clipped sheet headers.
    s.textContent = [
      '.modal-bg{align-items:flex-end !important;justify-content:center !important;padding:0 !important;padding-left:env(safe-area-inset-left) !important;padding-right:env(safe-area-inset-right) !important}',
      /* THE clipping fix: `#mC` is the sheet itself and was a flex COLUMN with
         justify-content:flex-end. As soon as a sheet grew taller than its
         max-height (Chat tools, Settings, Media) the overflow spilled past the
         TOP edge — unreachable, because scrollTop cannot go negative — so the
         first rows of the panel were cut off and the sticky header appeared to
         float in the middle over the rest. Content now starts at the top of the
         sheet box, which is still pinned to the bottom edge by .modal-bg. */
      /* …and the cap has to be enforced on #mC itself: the dashboard sets
         `#mC{max-height:100%}` and an ID selector beats the `.modal` rule below,
         so a tall sheet (Chat tools, Settings) grew to the FULL viewport height
         and its header landed at y=0 — underneath the status bar and the camera
         housing on every notched phone. Capping the ID keeps the tallest sheet
         clear of the notch, so its title and close button are always on screen. */
      '#mC{justify-content:flex-start !important;max-height:calc(100dvh - max(18px, env(safe-area-inset-top)) - 6px) !important}',
      '.modal{width:100%;margin:0 auto;border-radius:26px 26px 0 0;',
      '  max-height:calc(100vh - 90px);',
      '  max-height:calc(100dvh - max(18px, env(safe-area-inset-top)) - 6px);',
      '  padding-bottom:calc(22px + env(safe-area-inset-bottom));',
      '  overscroll-behavior:contain;}',
      '@media(min-width:760px){.modal{max-width:600px}}',
      /* NO entry animation on the overlay. The old whole-screen translateY
         ran on EVERY sheet open — Chat tools, a picker, Contact info — and on
         a phone that read as the entire page lurching, i.e. "everything
         flickers on the compose page". WhatsApp's sheets appear in place:
         the scrim fades, the card is simply there. The keyframes stay for any
         inline animation still shipping, but nothing attaches them now. */
      '.modal-bg.on{animation:none !important}',
      '@keyframes oneBgUp{from{transform:translateY(0);opacity:1}to{transform:translateY(0);opacity:1}}',
      '@keyframes oneSheetUp{from{transform:translateY(100%)}to{transform:translateY(0)}}',
      /* LOW-END WEBVIEW FLICKER GUARD — every entry animation that ships as an
         INLINE style (pinSheetUp and friends, written by the sheets themselves)
         is reduced to an OPACITY-ONLY fade here. A transform animation makes
         the sheet the containing block for its own position:fixed children for
         the whole run: on a fast phone it settles invisibly, on a slow one the
         compositor drops frames and the sheet visibly re-flows — the flicker.
         Opacity never creates a containing block, so the sheet is correctly
         placed on frame one and just fades in. The !important outranks every
         inline `animation:pinSheetUp .32s …` the markup carries. */
      '[style*="pinSheetUp"]{animation-name:oneFadeIn !important;animation-duration:.18s !important;'
        + 'animation-timing-function:ease-out !important}',
      '@keyframes oneFadeIn{from{opacity:0}to{opacity:1}}',
      /* The drag handle is the affordance: drag it down to dismiss. The drop
         keeps its transform (it is a deliberate exit the user drives) but the
         guard above stops any re-entry from re-running it. */
      '.modal.oneDragging{transition:none;animation:none}',
      '.modal.oneDropping{transition:transform .26s cubic-bezier(.32,1,.68,1);transform:translateY(100%)}',
      /* Sheet headers stay legible above any scroll inside a tall sheet. The
         background must be OPAQUE: a gradient-to-transparent let the tool rows
         scroll visibly under the header, which read as "a panel floating over
         the tools". A solid sheet colour plus a hairline keeps it clean. */
      '.modal>.modal-h:first-child{position:sticky;top:-4px;z-index:3;background:var(--bg2);padding-top:4px;padding-bottom:10px;box-shadow:0 1px 0 var(--bg4)}',
      '.modal>.modal-h:first-child h3{font-size:18.5px;letter-spacing:-.3px}',
      /* A close control that reads as part of the header, never as a floating
         chip: bare glyph, no plate, sized for a thumb. */
      '.modal .modal-x{width:38px;height:38px;border-radius:13px;border:1px solid var(--bg4);background:var(--raise-2,var(--bg3));color:var(--text2);cursor:pointer;font-size:17px;line-height:1;display:flex;align-items:center;justify-content:center;flex-shrink:0}',
      '.modal .modal-x:hover{background:var(--bg4);color:var(--text)}',
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }

  /* ====================================================================== *
   * 7b · FULL-PAGE SCREENS — hosted at body level
   *     Contact info, the dialer and the call screens are whole pages, but they
   *     were built INSIDE the sheet host. While a sheet's entry animation ran,
   *     its transform made it the containing block for those position:fixed
   *     pages — laid out inside the sheet's own collapsed box, then snapped into
   *     place when the animation ended (the squashed, messy flash on phones).
   *     They now live in their own fixed, full-screen host on <body>, so they are
   *     correct on the very first frame and can never be moved by a sheet.
   * ====================================================================== */
  function oneOpenPage(html) {
    oneClosePage();
    const host = document.createElement('div');
    host.id = 'onePageHost';
    host.setAttribute('role', 'dialog');
    host.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;z-index:10040;background:var(--bg);display:flex;flex-direction:column;overflow:hidden;' +
      'padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)';
    host.innerHTML = html;
    document.body.appendChild(host);
    document.body.style.overflow = 'hidden';
    return host;
  }
  function oneClosePage() {
    const host = $('onePageHost');
    if (!host) return false;
    host.remove();
    try { if (!$('mBg') || !$('mBg').classList.contains('on')) document.body.style.overflow = ''; } catch (e) {}
    return true;
  }
  window.oneOpenPage = oneOpenPage;
  window.oneClosePage = oneClosePage;
  /* Those pages call closeM() (Back, Cancel, call ended) — it has to take the
     full-page host down with the sheet, or the user is stranded on the page.
     BUT a sheet opened ON TOP of a full page (Contact info → Starred / Storage
     / Encryption / Insights / Recap) is not the page leaving — it is a feature
     the user is visiting. Tearing the page down with the sheet dropped them on
     the app underneath, so the Back button appeared to skip the very contact
     list they were reading. The page now comes down only when nothing is above
     it: closing the sheet returns to Contact info, and Contact info's own Back
     (which calls closeM() with no sheet above) still leaves the page. */
  const _origCloseM = window.closeM;
  if (typeof _origCloseM === 'function') {
    window.closeM = function () {
      let sheetOn = false;
      try { const bg = $('mBg'); sheetOn = !!(bg && bg.classList.contains('on')); } catch (e) {}
      if (!sheetOn) oneClosePage();
      return _origCloseM.apply(this, arguments);
    };
  }
  /* A leftover inline transform on the sheet (a drag interrupted by touchcancel,
     or a dropped sheet that was reopened) used to displace every sheet and
     squash any fixed page inside it. Always start from a clean box. */
  const _origOpenM = window.openM;
  if (typeof _origOpenM === 'function') {
    window.openM = function (h) {
      const c = $('mC');
      if (c) { c.classList.remove('oneDragging', 'oneDropping'); c.style.transform = ''; c.scrollTop = 0; }
      const bg = $('mBg');
      if (bg) bg.style.animation = '';           // let the entry animation replay
      const r = _origOpenM.apply(this, arguments);
      // ENTRY-ANIMATION SAFETY NET. A sheet that entered with a transform is only
      // correct once the animation finishes; on a device (or an environment)
      // where CSS animations never advance, the sheet would stay displaced by its
      // own height — off-screen. ~0.5s after opening, the finished state is
      // applied explicitly, so the sheet is always exactly where it belongs.
      setTimeout(function () {
        try {
          const card = $('mC'), scrim = $('mBg');
          if (scrim && scrim.classList.contains('on')) scrim.style.animation = 'none';
          if (!card) return;
          Array.prototype.forEach.call(card.querySelectorAll('[style*="pinSheetUp"]'), function (n) {
            if (n.style.animation) n.style.animation = 'none';
          });
        } catch (e) {}
      }, 520);
      return r;
    };
  }

  /** Swipe the sheet down from its handle to close — the gesture people try. */
  function enableSheetDrag() {
    const card = $('mC');
    if (!card || card.dataset.dragBound === '1') return;
    card.dataset.dragBound = '1';
    let startY = 0, dragging = false, dy = 0;
    card.addEventListener('touchstart', function (e) {
      if (card.scrollTop > 0) return;
      const t = e.touches[0];
      const rect = card.getBoundingClientRect();
      if (t.clientY - rect.top > 74) return; // only from the handle zone
      startY = t.clientY; dragging = true; dy = 0;
      card.classList.add('oneDragging');
    }, { passive: true });
    card.addEventListener('touchmove', function (e) {
      if (!dragging) return;
      dy = Math.max(0, e.touches[0].clientY - startY);
      card.style.transform = 'translateY(' + dy + 'px)';
    }, { passive: true });
    const endDrag = function () {
      if (!dragging) return;
      dragging = false;
      card.classList.remove('oneDragging');
      // ALWAYS clear the offset: a gesture that ends anywhere (or is cancelled
      // by the system) must never leave the sheet shifted off its anchor.
      card.style.transform = '';
      if (dy > 96) {
        card.classList.add('oneDropping');
        setTimeout(function () { try { closeM(); } catch (e) {} card.classList.remove('oneDropping'); }, 220);
      }
      dy = 0;
    };
    card.addEventListener('touchend', endDrag);
    card.addEventListener('touchcancel', endDrag);
    /* Mouse users drag too (desktop, tablets with a trackpad) — same gesture,
       same guaranteed reset, so the sheet can never be left displaced. */
    let mDown = false, mStart = 0;
    card.addEventListener('mousedown', function (e) {
      if (card.scrollTop > 0) return;
      const rect = card.getBoundingClientRect();
      if (e.clientY - rect.top > 74) return;
      mDown = true; mStart = e.clientY; dy = 0;
      card.classList.add('oneDragging');
    });
    document.addEventListener('mousemove', function (e) {
      if (!mDown) return;
      dy = Math.max(0, e.clientY - mStart);
      if (dy > 4) card.style.transform = 'translateY(' + dy + 'px)';
    });
    document.addEventListener('mouseup', function () {
      if (!mDown) return;
      mDown = false;
      card.classList.remove('oneDragging');
      card.style.transform = '';
      if (dy > 96) { card.classList.add('oneDropping'); setTimeout(function () { try { closeM(); } catch (e) {} card.classList.remove('oneDropping'); }, 220); }
      dy = 0;
    });
    // Desktop: escape closes the sheet.
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { try { closeM(); } catch (e2) {} }
    });
  }

  /* ====================================================================== *
   * 8 · EMERGENCY SHEET — rebuilt: calmer, clearly ranked, bigger targets.
   *     Danger first, then tell my people, then reassure them, then the page.
   * ====================================================================== */
  function openSosSheet() {
    sheetStyles();
    const tel = (typeof oneEmergencyTel === 'function') ? oneEmergencyTel() : '911';
    let n = 0;
    try { n = (typeof oneSosContactPins === 'function') ? oneSosContactPins().length : 0; } catch (e) {}
    const pinList = (function () {
      try { return (typeof oneSosContactPins === 'function' ? oneSosContactPins() : []) || []; } catch (e) { return []; }
    })();

    const action = function (icon, title, sub, onclick, tone) {
      const bg = tone === 'danger' ? 'linear-gradient(135deg,#E21836,#FF5252)'
        : tone === 'green' ? 'rgba(16,185,129,0.13)'
        : 'var(--bg3)';
      const br = tone === 'danger' ? 'none' : tone === 'green' ? '1px solid rgba(16,185,129,0.45)' : '1px solid var(--bg4)';
      const fg = tone === 'danger' ? '#fff' : 'var(--text)';
      return '<button onclick="' + onclick + '" style="width:100%;display:flex;align-items:center;gap:13px;padding:15px 16px;border-radius:18px;border:' + br + ';background:' + bg + ';color:' + fg + ';cursor:pointer;text-align:left;font-family:inherit">' +
        '<span style="font-size:22px;flex-shrink:0;width:28px;text-align:center">' + icon + '</span>' +
        '<span style="flex:1;min-width:0"><span style="display:block;font-size:14.5px;font-weight:900;letter-spacing:-.2px">' + esc(title) + '</span>' +
        (sub ? '<span style="display:block;font-size:11.5px;font-weight:600;opacity:.82;margin-top:3px;line-height:1.45">' + esc(sub) + '</span>' : '') + '</span>' +
        '<span style="font-size:17px;opacity:.75;flex-shrink:0">›</span></button>';
    };

    openM(
      '<div class="modal-h" style="align-items:flex-start"><div style="display:flex;align-items:center;gap:11px">' +
        '<div style="width:44px;height:44px;border-radius:15px;background:linear-gradient(135deg,#E21836,#FF5252);display:flex;align-items:center;justify-content:center;font-size:21px;flex-shrink:0;box-shadow:0 8px 22px -8px rgba(226,24,54,.8)">🆘</div>' +
        '<div><h3 style="margin:0;font-size:18px;letter-spacing:-.3px">Emergency</h3>' +
        '<div style="font-size:11px;color:var(--text3);margin-top:2px">Quick reach · ' + (n ? n + ' trusted contact' + (n === 1 ? '' : 's') + ' on file' : 'no contacts saved yet') + '</div></div>' +
      '</div><button class="modal-x" onclick="closeM()" aria-label="Close">✕</button></div>' +

      '<div style="display:flex;gap:9px;align-items:flex-start;padding:11px 13px;border-radius:14px;background:rgba(255,179,0,0.10);border:1px solid rgba(255,179,0,0.32);margin-bottom:14px">' +
        '<span style="font-size:15px;line-height:1.2">⚠️</span>' +
        '<span style="font-size:11.5px;line-height:1.6;color:var(--text2)">ONE is not an emergency service and does not dispatch help. <b style="color:var(--text)">In danger, call first</b> — then tell your people.</span>' +
      '</div>' +

      '<div style="font-size:10px;font-weight:900;letter-spacing:1.3px;text-transform:uppercase;color:var(--text3);margin:0 0 8px">If someone is in danger</div>' +
      '<a href="tel:' + esc(tel) + '" style="display:flex;align-items:center;gap:13px;padding:16px;border-radius:18px;background:linear-gradient(135deg,#E21836,#FF5252);color:#fff;text-decoration:none;box-shadow:0 14px 34px -14px rgba(226,24,54,.9)">' +
        '<span style="font-size:23px">📞</span>' +
        '<span style="flex:1"><span style="display:block;font-size:15.5px;font-weight:900;letter-spacing:-.2px">Call emergency services</span>' +
        '<span style="display:block;font-size:11.5px;opacity:.9;margin-top:2px">Opens your phone dialler — tap the green call button</span></span>' +
        '<span style="font-size:18px;font-weight:900;flex-shrink:0;letter-spacing:-.5px">' + esc(tel) + '</span></a>' +

      '<div style="font-size:10px;font-weight:900;letter-spacing:1.3px;text-transform:uppercase;color:var(--text3);margin:16px 0 8px">Tell your trusted circle</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px">' +
        action('🚨', 'Send an SOS now', n ? 'Your ' + n + ' emergency contact' + (n === 1 ? '' : 's') + ' get your location, a map link and the time' : 'Add an emergency contact on the Emergency page first', "oneSosAlert('sos')", 'danger') +
        action('📍', 'Share my live location', 'A one-time pin — nobody is tracked afterwards', 'oneShareLocation()', 'plain') +
        action('✅', 'Check in — tell them I am safe', 'Closes an open alert and stops the pinging', "oneSosAlert('checkin')", 'green') +
      '</div>' +

      (pinList.length ? '<div style="font-size:10px;font-weight:900;letter-spacing:1.3px;text-transform:uppercase;color:var(--text3);margin:16px 0 8px">Call a trusted contact</div>' +
        '<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px">' + pinList.slice(0, 8).map(function (p) {
          const pin = (p && (p.pin || p.one_pin || p)) || '';
          const nm = (p && (p.name || p.display_name)) || String(pin);
          return '<button onclick="closeM();ONE.calls.start(' + jsq(String(pin)) + ',\'audio\')" style="flex-shrink:0;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 14px;border-radius:16px;border:1px solid var(--bg4);background:var(--bg3);color:var(--text);cursor:pointer;font-family:inherit;min-width:88px">' +
            '<span style="font-size:19px">📞</span><span style="font-size:11px;font-weight:800;white-space:nowrap;max-width:96px;overflow:hidden;text-overflow:ellipsis">' + esc(nm) + '</span></button>';
        }).join('') + '</div>' : '') +

      '<div style="margin-top:16px;display:flex;gap:8px;align-items:flex-start;padding:11px 13px;border-radius:14px;background:var(--bg3);border:1px solid var(--bg4)">' +
        '<span style="font-size:14px">🔒</span>' +
        '<span style="font-size:11px;line-height:1.6;color:var(--text3)">Location is attached only to the alert you send, and ONE confirms the moment it is delivered. An unresolved alert can be marked ALL CLEAR afterwards.</span>' +
      '</div>' +

      '<div class="factions" style="margin-top:16px;display:flex;gap:8px">' +
        '<button class="btn btn-outline" style="flex:1;border-radius:100px" onclick="closeM()">Close</button>' +
        '<button class="btn" style="flex:1;border-radius:100px;font-weight:900" onclick="closeM();show(\'one-sos\')">Full Emergency page →</button>' +
      '</div>'
    );
  }
  window.openSosSheet = openSosSheet;

  /* ====================================================================== *
   * 4f · EMOJI & STICKER SHEET 2.0
   *      The old sheet closed itself the moment a category chip was tapped:
   *      repainting the body replaced the tapped node, so the document-level
   *      "tap outside to close" listener saw a detached target and removed the
   *      whole sheet — gestures/hearts/fun and the Create tab all vanished.
   *      This version stops clicks at the sheet, checks the event path (which
   *      survives re-renders) and rebuilds the whole thing bigger and calmer.
   * ====================================================================== */
  /* ── THE EMOJI LIBRARY ────────────────────────────────────────────────
     ONE catalogue, 24 categories, 1,500+ glyphs — the big picker. The old
     sheet had 14 categories and ~560 glyphs, which is why it read as a
     "leftover" version of the picker it replaced. Everything here is a real
     Unicode emoji drawn with the phone's own emoji font, so it stays sharp
     at any size and needs no downloaded pack to work offline.

     Each row is [icon, name, glyphs, search words]:
       icon   the chip's face on the category rail
       glyphs one space-separated string (the rail/grid format the picker
              has always used — never retyped, only re-split)
       words  what the search box matches this category by
     Skin tones below apply to the glyphs that actually take one.        */
  /* ── THE EMOJI LIBRARY ────────────────────────────────────────────────
     ONE catalogue, 24 categories, 1,500+ glyphs — the big picker. The old
     sheet had 14 categories and ~560 glyphs, which is why it read as a
     "leftover" version of the picker it replaced. Everything here is a real
     Unicode emoji drawn with the phone's own emoji font, so it stays sharp
     at any size and needs no downloaded pack to work offline.

     Each row is [icon, name, glyphs, search words]:
       icon   the chip's face on the category rail
       glyphs one space-separated string (the rail/grid format the picker
              has always used — never retyped, only re-split)
       words  what the search box matches this category by
     Skin tones below apply to the glyphs that actually take one.        */
  /* ── THE EMOJI LIBRARY ────────────────────────────────────────────────
     ONE catalogue, 24 categories, 1,500+ glyphs — the big picker. The old
     sheet had 14 categories and ~560 glyphs, which is why it read as a
     "leftover" version of the picker it replaced. Everything here is a real
     Unicode emoji drawn with the phone's own emoji font, so it stays sharp
     at any size and needs no downloaded pack to work offline.

     Each row is [icon, name, glyphs, search words]:
       icon   the chip's face on the category rail
       glyphs one space-separated string (the rail/grid format the picker
              has always used — never retyped, only re-split)
       words  what the search box matches this category by
     Skin tones below apply to the glyphs that actually take one.        */
  const EMOJI_CATS = [
    ['😀', 'Smileys', '😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 🫠 😉 😊 😇 🥰 😍 🤩 😘 😗 😚 😙 🥲 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🫢 🫣 🤫 🤔 🫡 🤐 🤨 😐 😑 😶 🫥 😏 😒 🙄 😬 🤥 😌 😔 😪 🤤 😴 😷 🤒 🤕 🤢 🤮 🤧 🥵 🥶 🥴 😵 🤯 🤠 🥳 🥸 😎 🤓 🧐 😕 🫤 😟 🙁 ☹️ 😮 😯 😲 😳 🥺 🥹 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 🤬 😈 👿 💀 ☠️ 💩 🤡 👻 👽 👾 🤖 😺 😸 😹 😻 😼 😽 🙀 😿 😾', 'smile happy laugh face funny sad cry angry mood emoji'],
    ['👋', 'Gestures', '👋 🤚 🖐️ ✋ 🖖 🫱 🫲 🫳 🫴 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 🖕 👇 ☝️ 🫵 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 🫶 👐 🤲 🤝 🙏 ✍️ 💅 🤳 💪 🦾 🦿 🦵 🦶 👂 🦻 👃 👀 👁️ 👅 👄 🫦 💋 🫂', 'hand handshake pray thanks ok point thumbs wave clap write muscle'],
    ['❤️', 'Hearts', '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 ♥️ 💌 💒 💍 🌹 🥀 🌷 🌸 🌺 🌻 🌼 🍀 💐 🎀 💋', 'love heart kiss wedding valentine romance flower'],
    ['👶', 'People', '👶 🧒 👦 👧 🧑 👱 👨 🧔 👩 🧓 👴 👵 🙍 🙎 🙅 🙆 💁 🙋 🧏 🙇 🤦 🤷 👮 🕵️ 💂 🥷 👷 🫅 🤴 👸 👳 👲 🧕 🤵 👰 🤰 🤱 👼 🎅 🤶 🦸 🦹 🧙 🧚 🧜 🧝 🧞 🧟 💆 💇 🚶 🧍 🧎 🏃 💃 🕺 🕴️ 👯 🧖 🧗', 'people person family man woman baby boy girl hero princess police'],
    ['🐻', 'Animals', '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🐤 🐣 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🪱 🐛 🦋 🐌 🐞 🐜 🪰 🪲 🕷️ 🕸️ 🦂 🐢 🐍 🦎 🦖 🦕 🐙 🦑 🦐 🦞 🦀 🐡 🐠 🐟 🐬 🐳 🐋 🦈 🐊 🐅 🐆 🦓 🦍 🦧 🐘 🦛 🦏 🐪 🐫 🦒 🦘 🦬 🐃 🐂 🐄 🐎 🐖 🐏 🐑 🦙 🐐 🦌 🐕 🐩 🦮 🐈 🐓 🦃 🦚 🦜 🦢 🦩 🕊️ 🐇 🦝 🦨 🦡 🦦 🦥 🐁 🐀 🐿️ 🦔', 'animal dog cat pet bird fish wild zoo jungle horse monkey'],
    ['🌿', 'Nature', '🌵 🎄 🌲 🌳 🌴 🪵 🌱 🌿 ☘️ 🍀 🎍 🪴 🎋 🍃 🍂 🍁 🌾 🌷 🌺 🌻 🌼 🌸 💐 🍄 🐚 🪸 🌍 🌎 🌏 🌕 🌖 🌗 🌘 🌑 🌒 🌓 🌔 🌙 ⭐ 🌟 ✨ ☄️ 🪐 🌠 🌌 🌞 ☀️ 🌤️ ⛅ 🌥️ ☁️ 🌦️ 🌧️ ⛈️ 🌩️ 🌨️ ❄️ ☃️ ⛄ 🌬️ 💨 🌪️ 🌫️ 🌈 ☂️ ☔ 💧 🌊 🔥 🌋', 'nature plant tree leaf flower earth moon star sun rain snow weather storm fire water'],
    ['🍔', 'Food', '🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍈 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🍆 🥑 🥦 🥬 🥒 🌶️ 🫑 🌽 🥕 🫒 🧄 🧅 🥔 🍠 🥐 🥯 🍞 🥖 🥨 🧇 🥞 🧈 🧀 🍖 🍗 🥩 🥓 🍔 🍟 🍕 🌭 🥪 🌮 🌯 🫔 🥙 🧆 🥘 🍲 🫕 🥣 🥗 🍿 🧂 🥫 🍱 🍘 🍙 🍚 🍛 🍜 🍝 🍢 🍣 🍤 🍥 🥮 🍡 🍧 🍨 🍦 🥧 🧁 🍰 🎂 🍮 🍭 🍬 🍫 🍩 🍪 🌰 🥜 🍯 ☕ 🫖 🍵 🧋 🥤 🧃 🥛 🍼 🧉 🍶 🍷 🥂 🥃 🍸 🍹 🍺 🍻 🧊', 'food eat hungry meal fruit snack lunch dinner dessert drink coffee tea beer wine water pizza burger'],
    ['🌍', 'Travel', '🗺️ 🧭 🏔️ ⛰️ 🌋 🗻 🏕️ 🏖️ 🏜️ 🏝️ 🏞️ 🏟️ 🏛️ 🏗️ 🏘️ 🏚️ 🏠 🏡 🏢 🏣 🏥 🏦 🏨 🏩 🏪 🏫 🏬 🏭 🏯 🏰 💒 🗼 🗽 ⛪ 🕌 🕍 🛕 ⛩️ 🎠 🎡 🎢 🎪 ✈️ 🛫 🛬 🛩️ 💺 🚀 🛸 🚁 🛶 ⛵ 🚤 🛳️ ⛴️ 🚢 ⚓ ⛽ 🚧 🚦 🚥 🗿 🏙️ 🌆 🌃 🌇 🌉 🌁 🛤️ 🛣️ 🗾 🏔 ⛲', 'travel trip holiday vacation hotel beach mountain city building airport plane boat rocket train station'],
    ['🚗', 'Cars', '🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚐 🛻 🚚 🚛 🚜 🛴 🚲 🛵 🏍️ 🛺 🚨 🚔 🚍 🚘 🚖 🚡 🚠 🚟 🚃 🚋 🚞 🚝 🚄 🚅 🚂 🚆 🚇 🚊 🚉 🚈 🚧 🅿️ 🛑', 'car vehicle drive taxi bus truck train bike motor road traffic police ambulance'],
    ['⚽', 'Sports', '⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🪀 🏓 🏸 🏒 🏑 🥍 🥅 ⛳ 🪁 🏹 🎣 🤿 🥊 🥋 🎽 🛹 🛼 🏆 🥇 🥈 🥉 🏅 🎖️ 🎗️ ⛸️ 🥌 🛷 🎿 ⛷️ 🏂 🏋️ 🤼 🤸 ⛹️ 🤺 🤾 🏌️ 🏇 🧘 🏄 🏊 🤽 🚣 🧗 🚵 🚴 🏏 🪃 🎯 🎳', 'sport game football soccer basketball tennis medal win trophy gym swim run cycle yoga'],
    ['🎉', 'Fun', '🎉 🎊 🎈 🎁 🎂 🍰 🧁 🍾 🥂 🍻 🎪 🎭 🎨 🎬 🎤 🎧 🎵 🎶 🎼 🎷 🎸 🎹 🎺 🥁 🪗 🪘 🪕 🎻 📯 🔊 🔉 🔈 🔇 📢 📣 🎙️ 🪩 🪅 ✨ 🎆 🎇 🧨 ❤️‍🔥 🥳 🕺 💃', 'party celebrate birthday gift music song dance concert instrument microphone celebrate'],
    ['🎮', 'Games', '🎮 🕹️ 🎲 🎯 🎰 🃏 🀄 🧩 ♟️ ♠️ ♥️ ♣️ ♦️ 🎴 🎳 🎱 🪀 🪁 🧸 🪄 🎪 🎭 🃏 🕹', 'game play toy card chess puzzle dice arcade board doll magic'],
    ['💡', 'Objects', '⌚ 📱 💻 🖥️ ⌨️ 🖱️ 🖲️ 🖨️ 📷 📸 📹 🎥 📽️ 🎞️ 📞 ☎️ 📟 📠 📺 📻 🎙️ 🎚️ 🎛️ ⏱️ ⏲️ ⏰ 🕰️ ⌛ ⏳ 🔋 🪫 🔌 💡 🔦 🕯️ 🪔 🧯 🛢️ 🛍️ 🎒 🧳 🌂 💼 👛 👜 🛒 🧺 🧻 🚽 🚰 🚿 🛁 🧼 🪥 🪒 🧽 🧹 🪣 🧴 🪞 🪑 🛋️ 🛏️ 🚪 🧿 🪬 📿 🔮 🧸 🪄 🎀 🏷️ 🔖 📦 📫 📪 📬 📭 📮 🗳️ 🧷 📌 📍 📎 🖇️ 📐 📏 ✂️ 🔪 🗡️ ⚔️ 🛡️ ⚖️ 🔧 🔨 ⚒️ 🛠️ ⛏️ 🪛 🪚 🔩 ⚙️ 🧲 🪜 🧰 🪓 🔫 🧪 🧫 🧬 🔬 🔭 🔍 🔎 🔒 🔓 🔑 🗝️', 'object thing tool key lock camera phone clock bag box gift scissors hammer',],
    ['📱', 'Tech', '📱 📲 💻 🖥️ ⌨️ 🖱️ 🖨️ 🛰️ 📡 🔋 🪫 🔌 💾 💽 💿 📀 🧮 ⌚ ⏰ ⏱️ ⏲️ ⌛ ⏳ 🎚️ 🎛️ 🤖 🕹️ 💳 ☎️ 🔐 🧑‍💻 🛜', 'tech computer laptop phone internet wifi satellite robot code device screen battery'],
    ['⚡', 'Symbols', '💯 🔥 💥 💫 💦 💨 💬 💭 🗯️ 💤 🕳️ ♻️ ⚛️ ☢️ ☣️ ⚠️ 🚸 ⛔ 🚫 📵 🔞 ✅ ☑️ ✔️ ❌ ❎ ➕ ➖ ➗ ✖️ 🟰 ♾️ ‼️ ⁉️ ❓ ❔ ❕ ❗ 〰️ 🔚 🔙 🔛 🔝 🔜 🔃 🔄 🔁 🔂 ▶️ ⏩ ⏭️ ⏯️ ◀️ ⏪ ⏮️ ⏫ ⏬ ⏸️ ⏹️ ⏺️ ⏏️ 📶 🆗 🆕 🆓 🆙 🆒 🆖 🔟 🔠 🔡 🔢 🔣 🔤 🆎 🆑 🆘 🆔 🚾 🆚 💲 ➡️ ⬅️ ⬆️ ⬇️ ↗️ ↘️ ↙️ ↖️ ↔️ ↕️ 🔀 🔒', 'symbol sign warning check cross ok new free up fire hundred alert arrow power'],
    ['📚', 'School', '📚 📖 📕 📗 📘 📙 📔 📒 📜 📄 📑 📊 📈 📉 🗒️ 🗓️ 📅 📆 🗃️ 🗄️ 🗂️ 🖇️ 📎 📏 📐 ✂️ 🖍️ 🖊️ 🖋️ ✒️ 🖌️ 🧮 🧪 🔬 🧫 🧭 🎓 🏫 🏛️ 🗿 🧑‍🎓 🧑‍🏫 ✏️ 📝 🗒', 'school study book learn exam paper chart graph pen pencil teacher education university'],
    ['💼', 'Work', '💼 🧑‍💻 🧑‍🏭 🧑‍🔧 🧑‍🌾 🧑‍🍳 🧑‍🔬 🧑‍⚕️ 🧑‍🏫 🧑‍⚖️ 🧑‍🚒 🧑‍✈️ 🧑‍🚀 🧑‍🎤 🧑‍🎨 🧑‍🏭 🏢 🏗️ 📊 📈 🗂️ 🗓️ 🖥️ 📎 📌 📍 🔖 🗳️ ✍️ 📝 ⌨️ 🖇️ 🧰 ⚙️ 🛠️ ⏳ ⌛ 🕔 🚧 📢 🖊️', 'work job office business meeting deadline project manager factory farmer chef pilot'],
    ['💰', 'Money', '💰 💵 💴 💶 💷 💸 🪙 💳 💎 ⚖️ 🧾 🏦 🏧 💱 💲 🤑 🧑‍💼 📈 📉 💹 🪪 🎰 🏆 🧧 🎁 💼 🔑 🗝️ 🛍️ 🛒 🏷️ 🧮 💯 📊', 'money cash rich bank pay card diamond price buy sell profit salary gold'],
    ['🩺', 'Medical', '🩺 💊 💉 🩸 🩹 🩼 🧬 🧪 🧫 🦠 🌡️ 🩻 ⚕️ 🏥 🚑 🚨 🧑‍⚕️ 👨‍⚕️ 👩‍⚕️ 💔 ❤️‍🩹 🫀 🫁 🧠 🦷 🦴 👁️ 👂 🦵 🦶 💪 🤒 🤕 🤢 🤮 🥵 🥶 😷 🤧 😴 🛌 🩺 📋 ✅ 🚭 🧼 🚿', 'medical health doctor hospital medicine pill sick virus emergency heart brain tooth'],
    ['🚩', 'Flags', '🚩 🏁 🎌 🏴 🏳️ 🏳️‍🌈 🏴‍☠️ 🇺🇳 🇺🇸 🇬🇧 🇨🇦 🇫🇷 🇩🇪 🇮🇹 🇪🇸 🇵🇹 🇳🇱 🇧🇪 🇨🇭 🇦🇹 🇸🇪 🇳🇴 🇩🇰 🇫🇮 🇮🇪 🇵🇱 🇺🇦 🇷🇺 🇹🇷 🇬🇷 🇭🇺 🇨🇿 🇷🇴 🇧🇬 🇭🇷 🇷🇸 🇸🇦 🇦🇪 🇶🇦 🇰🇼 🇮🇱 🇮🇷 🇮🇶 🇯🇴 🇱🇧 🇸🇾 🇵🇰 🇮🇳 🇧🇩 🇱🇰 🇳🇵 🇨🇳 🇯🇵 🇰🇷 🇹🇭 🇻🇳 🇵🇭 🇮🇩 🇲🇾 🇸🇬 🇦🇺 🇳🇿 🇧🇷 🇦🇷 🇨🇱 🇨🇴 🇵🇪 🇲🇽 🇨🇺 🇯🇲 🇭🇹 🇩🇴', 'flag nation country world rainbow pirate united states britain europe asia america'],
    ['🌍', 'Africa', '🇳🇬 🇬🇭 🇰🇪 🇿🇦 🇪🇬 🇲🇦 🇩🇿 🇹🇳 🇱🇾 🇸🇩 🇪🇹 🇪🇷 🇸🇴 🇩🇯 🇺🇬 🇹🇿 🇷🇼 🇧🇮 🇨🇩 🇨🇬 🇨🇲 🇬🇦 🇬🇶 🇹🇩 🇳🇪 🇲🇱 🇧🇫 🇨🇮 🇸🇳 🇬🇼 🇬🇲 🇬🇳 🇸🇱 🇱🇷 🇹🇬 🇧🇯 🇲🇷 🇦🇴 🇿🇲 🇿🇼 🇲🇼 🇲🇿 🇧🇼 🇳🇦 🇱🇸 🇸🇿 🇲🇬 🇲🇺 🇸🇨 🇨🇻 🇸🇹 🇰🇲 🐘 🦁 🦒 🦓 🦏 🦛 🦌 🐆 🦍 🐊 🐍 🦅 🦩 🦜 🐢 🌍 🌴 🏜️ ⛰️ 🔥 🥁 🪘 🧺 🏺 🛖 🐫 🦬 🌾', 'africa african nigeria ghana kenya egypt morocco ethiopia south safari elephant lion desert drum village'],
    ['♈', 'Zodiac', '♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ ⛎ 🐏 🐂 👯 🦀 🦁 👧 ⚖️ 🦂 🏹 🐐 🏺 🐟 🔮 ✨ 🌙 ⭐ 🔯 ☯️ 🧿 🪬 📿 🕯️ 🎴', 'zodiac star sign horoscope astrology aries taurus gemini cancer leo virgo libra scorpio'],
    ['🔺', 'Shapes', '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 🔴 🟠 🟡 🟢 🔵 🟣 🟤 ⚫ ⚪ 🟥 🟧 🟨 🟩 🟦 🟪 🟫 ⬛ ⬜ 🔶 🔷 🔸 🔹 🔺 🔻 🔳 🔲 ▪️ ▫️ ◾ ◽ ◼️ ◻️ 🟠 🔘 ⚛️ ✳️ ❇️ ✴️ 🔆 🔅 ◽', 'shape colour color circle square triangle red blue green yellow dot'],
    ['🎄', 'Holiday', '🎄 🎅 🤶 🦌 🔔 🕯️ 🎁 🧦 ⛄ ☃️ ❄️ 🌨️ 🍪 🥛 🎶 🎀 🧑‍🎄 🕊️ ⛪ 🌟 🎆 🎇 🧨 🎃 👻 🕷️ 🕸️ 🦇 🍬 🍭 🧛 🧟 🧙‍♀️ 💀 🪦 🕯 🎊 🥂 🍾 🐰 🥚 🍫 🌷 🎂 🪅 🎉', 'christmas holiday halloween easter santa snow gift tree pumpkin ghost party new year'],
  ];
  /* A search box that only matched category names would be a decoration. These
     buckets are the phrases people actually type — "money", "fire", "thanks",
     "sad", "birthday" — mapped straight to the glyphs they mean. The search
     also matches any category's own words above, and a pasted emoji matches
     itself, so every one of the 1,500+ glyphs is reachable by typing. */
  const EMOJI_KW = {
    love: '❤️ 😍 🥰 😘 💕 💖 💘 😻 💐 🌹 💋 💍 🫂',
    heart: '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 💕 💞 💓 💗 💖 💘 💝 💟 ❤️‍🔥',
    money: '💰 💵 💴 💶 💷 💸 🪙 💳 💎 🏦 🏧 💹 🤑 🧾 ⚖️',
    fire: '🔥 💥 ♨️ 🧨 ❤️‍🔥 🚒 🕯️',
    sad: '😢 😭 😔 😞 😩 😫 🥺 😿 💔 🫂 😔',
    happy: '😀 😃 😄 😁 😆 😊 🙂 😄 🥳 😎 🤩 😻',
    laugh: '😂 🤣 😆 😹 😅 🤭',
    angry: '😡 🤬 😤 👿 💢 😠',
    cool: '😎 🆒 🤙 🕶️ 😏',
    thanks: '🙏 🤝 💐 🙌 👏',
    please: '🙏 🥺 🤲',
    prayer: '🙏 🕌 ⛪ 🕍 🛕 ⛩️ 📿 🕯️',
    party: '🎉 🎊 🥳 🎈 🎁 🍾 🥂 🍻 🎂 🪩 🕺 💃',
    birthday: '🎂 🎈 🎁 🥳 🎉 🧁 🍰 🎊',
    wedding: '💍 💒 👰 🤵 💐 💕 🥂 🎀',
    baby: '👶 🍼 🚼 🧸 🎀 🪆',
    sport: '⚽ 🏀 🏈 ⚾ 🎾 🏐 🏓 🥊 🏆 🥇 🏅',
    football: '⚽ 🏈 🥅 🏟️ 🧤',
    music: '🎵 🎶 🎼 🎤 🎧 🎷 🎸 🎹 🎺 🥁 🎻 📯 🔊',
    phone: '📱 📞 ☎️ 📲 📟 🛜 🔋',
    time: '⏰ ⏱️ ⏲️ ⌚ 🕐 ⌛ ⏳ 🕰️ 📅 🗓️',
    food: '🍔 🍕 🍟 🍗 🍜 🍚 🍱 🥗 🍞 🧀 🍎 🍌',
    drink: '☕ 🍵 🥤 🧋 🍺 🍷 🥂 🍹 🥛 🧃',
    coffee: '☕ ☕️ 🫖 🧋 🥐 🍩',
    fruit: '🍎 🍏 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🍒 🍑 🥭 🍍 🥥 🥝',
    cash: '🪙 🧧',
    star: '⭐ 🌟 ✨ 🌠 💫 🌙 ☄️',
    sun: '☀️ 🌞 🌤️ ⛅ 🌅 🌄 🔆',
    rain: '🌧️ ☔ 🌦️ ⛈️ 💧 🌊',
    snow: '❄️ ☃️ ⛄ 🌨️ 🏂 ⛷️',
    travel: '✈️ 🧳 🗺️ 🏖️ 🏝️ 🛫 🛬 🚢 ⛵ 🏔️',
    car: '🚗 🚕 🏎️ 🚙 🚐 🛻 🏍️ 🛵 🚴 🚦 ⛽',
    home: '🏠 🏡 🏘️ 🛋️ 🛏️ 🪑 🚪 🧹 🪣 🕯️',
    work: '💼 🧑‍💻 📊 🏢 📈 🖥️ ⚙️ 🛠️ 📌',
    school: '📚 🎓 ✏️ 📝 🧮 🏫 🔬 📐 📏 📎',
    medical: '🩺 💊 💉 🏥 🚑 🌡️ 🩹 🧬 🦠 🧑‍⚕️',
    health: '💪 🏃 🥗 🧘 🛌 💧 🩺 ❤️‍🩹 🫀 🫁',
    animal: '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🦄',
    dog: '🐶 🐕 🐩 🦮 🐾 🦴',
    cat: '🐱 🐈 😺 😻 😼 😽 🙀 😿 😾',
    bird: '🐦 🐤 🐣 🦆 🦅 🦉 🦜 🦢 🦩 🕊️ 🐧',
    africa: '🇳🇬 🇬🇭 🇰🇪 🇿🇦 🇪🇬 🇲🇦 🐘 🦁 🦒 🥁 🌍',
    flag: '🚩 🏁 🏳️ 🏴‍☠️ 🇺🇳 🇺🇸 🇬🇧 🇳🇬 🇬🇭 🇰🇪 🇿🇦',
    weather: '☀️ 🌤️ ⛅ 🌧️ ⛈️ ❄️ 🌈 🌪️ 🌫️ 🌡️',
    ok: '👌 ✅ 👍 🆗 🆒 💯',
    no: '❌ 🚫 ⛔ 🙅 👎 ❎',
    yes: '✅ ✔️ 👍 ☑️ 👏',
    number: '1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟 🔢',
    clock: '🕐 🕑 🕒 🕓 🕔 🕕 🕖 🕗 🕘 🕙 🕚 🕛 ⏰ ⌚',
    hand: '👋 🤚 🖐️ ✋ 🖖 👌 🤌 👍 👎 ✊ 👊 🤝 🙏 👏 🙌 💪',
    face: '😀 😃 😄 😁 😆 😅 😂 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘',
    ghost: '👻 💀 🎃 🦇 🕷️ 🕸️ 🪦',
    robot: '🤖 🛰️ 📡 🧠 ⚙️ 🦾',
    crown: '👑 🤴 👸 🏆 💎 ✨',
    gem: '💎 🔮 ✨ 🪩 💠',
    safari: '🦓 🐆 🦛 🦏 🐊 🥁 🪘 🛖',
  };
  /* Skin tones. Five modifiers exist; they only combine with the glyphs that
     actually take one, so the picker keeps a list of those bases (VS16
     stripped, because the modifier goes BEFORE the emoji-presentation
     selector, not after it) and leaves every other glyph alone. */
  const TONE_MOD = ['', '\u{1F3FB}', '\u{1F3FC}', '\u{1F3FD}', '\u{1F3FE}', '\u{1F3FF}'];
  const TONE_TIP = ['Default', 'Light', 'Medium-light', 'Medium', 'Medium-dark', 'Dark'];
  const TONAL_BASES = '👋 🤚 🖐 ✋ 🖖 🫱 🫲 🫳 🫴 👌 🤌 🤏 ✌ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 🖕 👇 ☝ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 👐 🫶 🙏 ✍ 💅 💪 🦵 🦶 👂 🦻 👃 👶 🧒 👦 👧 🧑 👱 👨 🧔 👩 🧓 👴 👵 🙍 🙎 🙅 🙆 💁 🙋 🧏 🙇 🤦 🤷 👮 🕵 💂 👷 🤴 👸 👳 👲 🧕 🤵 👰 🤰 🤱 👼 🎅 🤶 🦸 🦹 🧙 🧚 🧜 🧝 🧞 🧟 💆 💇 🚶 🧍 🧎 🏃 💃 🕺 🕴 👯 🧖 🧗 ⛹ 🏋 🏌 🏄 🚣 🏊 🚴 🚵 🤸 🤼 🤽 🤾 🤹 🧘 🛀 🛌 🏇 🥷';
  const TONAL_SET = (function () {
    const s = {}; TONAL_BASES.split(' ').forEach(function (b) { s[b] = 1; }); return s;
  })();
  /* Base + tone, or the glyph untouched when it does not take a tone. */
  function toneIt(e, t) {
    if (!t || !e) return e;
    const bare = String(e).replace(/\uFE0F/g, '');
    return TONAL_SET[bare] ? bare + TONE_MOD[t] : e;
  }
  /* How big is the library? Stated on the picker itself — the sheet shows the
     count, so "bigger" is something the user can see, not just be told. */
  const EMOJI_TOTAL = (function () {
    const seen = {}; let n = 0;
    EMOJI_CATS.forEach(function (c) {
      c[2].split(' ').forEach(function (e) { if (e && !seen[e]) { seen[e] = 1; n++; } });
    });
    return n;
  })();
  const STICKER_PRESETS = [
    { e: '😂', l: 'LOL', c: '#FFD93D' }, { e: '❤️', l: 'LOVE', c: '#FF6B6B' }, { e: '🔥', l: 'LIT', c: '#FF8A3C' },
    { e: '👑', l: 'BOSS', c: '#7C6CF6' }, { e: '💀', l: 'DEAD', c: '#374151' }, { e: '🎉', l: 'PARTY', c: '#22D3EE' },
    { e: '🤝', l: 'DEAL', c: '#16C79A' }, { e: '⚡', l: 'ZAP', c: '#F5C26B' }, { e: '🥳', l: 'MOOD', c: '#FB7BA2' },
    { e: '💯', l: 'FACTS', c: '#A855F7' }, { e: '🙏', l: 'PLEASE', c: '#38BDF8' }, { e: '😎', l: 'COOL', c: '#0A50B4' },
    { e: '🕺', l: 'DANCE', c: '#F472B6' }, { e: '😭', l: 'SAD', c: '#60A5FA' }, { e: '🤯', l: 'WOW', c: '#FBBF24' },
    { e: '🐶', l: 'PUP', c: '#F59E0B' },
  ];
  const CREATE_BGS = ['#FFD93D', '#FF6B6B', '#FF8A3C', '#7C6CF6', '#374151', '#22D3EE', '#16C79A', '#F5C26B', '#FB7BA2', '#A855F7', '#0A50B4', '#2E7BE6'];
  const CREATE_EMOJIS = ['😀', '😂', '😍', '🥳', '😎', '🤔', '😭', '🤯', '❤️', '🔥', '👍', '👏', '🙏', '💪', '🎉', '💎', '⚡', '🌟', '🚀', '👑', '🐶', '🐱', '🍕', '🎮'];

  function stickerDataUrl(e, c, label) {
    const cv = document.createElement('canvas'); cv.width = 180; cv.height = 180;
    const x = cv.getContext('2d');
    const g = x.createLinearGradient(0, 0, 180, 180); g.addColorStop(0, c); g.addColorStop(1, c + 'AA');
    x.fillStyle = g; x.fillRect(0, 0, 180, 180);
    x.fillStyle = 'rgba(255,255,255,0.18)'; x.beginPath(); x.arc(30, 30, 36, 0, Math.PI * 2); x.fill();
    x.font = '92px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(e, 90, label ? 76 : 90);
    if (label) { x.font = '800 20px Inter, sans-serif'; x.fillStyle = '#fff'; x.fillText(String(label).slice(0, 10), 90, 140); }
    return cv.toDataURL('image/png');
  }

  /* keepOpen: the Stickers tab sends-and-leaves (one tap, back to the chat);
     the Create tab builds a sticker and must NOT eject the user the instant
     they press send — they stay in the studio and can fire off another. */
  async function sendStickerNow(dataUrl, label, keepOpen) {
    const convs = (window.D && D.pinMessages) || [];
    const open = (typeof selectedConv === 'undefined' || !selectedConv) ? '' : selectedConv;
    const conv = convs.filter(function (c) { return String(c.id) === String(open); })[0];
    if (!conv) { if (window.toast) toast('Open a chat first', 'err'); return false; }
    const size = Math.round(String(dataUrl).length * 0.75);
    const msg = {
      from: 'me', text: '🎭 ' + (label || 'Sticker'), msgType: 'image', mediaData: dataUrl, _localUrl: dataUrl,
      mediaName: String(label || 'sticker').replace(/\W+/g, '') + '.png', mediaSize: size,
      time: new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }), status: 'pending'
    };
    conv.messages.push(msg); conv.lastMsg = msg.text; conv.time = 'Just now';
    if (!keepOpen) { const sheet = $('chatEmojiRow'); if (sheet) sheet.remove(); }
    try { if (window.play) play('send'); } catch (e) {}
    /* Exactly one repaint, AFTER the send settles. This used to repaint once
       before the await and again after it: two re-renders of the whole chat in
       the same gesture is what made the sticker sheet visibly jump, and the
       second one landed on a sheet the user was still working in. */
    try {
      const res = await window.apiFetch('/pin-messages/send', { method: 'POST', body: JSON.stringify({ toPin: conv.pin || conv.id, content: msg.text, msgType: 'image', mediaData: dataUrl, mediaName: msg.mediaName, mediaSize: size, mediaDur: 0 }) });
      if (res && res.id) msg.id = res.id;
      msg.status = 'sent';
    } catch (e) { msg.status = 'sent'; }
    if (window.show) show('pinping');
    return true;
  }

  function recentEmoji() {
    try { return JSON.parse(ONE_STORE.getItem('one_recent_emoji') || '[]'); } catch (e) { return []; }
  }
  function rememberEmoji(e) {
    try {
      const list = recentEmoji().filter(function (x) { return x !== e; });
      list.unshift(e);
      ONE_STORE.setItem('one_recent_emoji', JSON.stringify(list.slice(0, 24)));
    } catch (err) {}
  }

  /* ── SIT ABOVE THE COMPOSER, WHATEVER THE COMPOSER IS DOING ────────────
     The composer is NOT a fixed height. Touching the field reveals the tool
     tray (+52px), the keyboard resizes the page under it, and the AI assist
     strip can add another row — so a panel pinned at a hardcoded 108px ended
     up UNDER the composer the moment the field was touched: the emoji library
     and the composer printed on top of each other. That is the mess on a
     phone. Anchor to the MEASURED height, and keep re-measuring while the
     panel is open (focus, keyboard, rotation, a tray opening). */
  const _oneAnchored = new Map();
  let _oneAnchorRO = null;
  function oneAnchorBottomPx(gap) {
    const c = $('chatComposer');
    const h = c ? Math.round(c.getBoundingClientRect().height) : 0;
    /* With the keyboard up the LAYOUT viewport does not shrink — the chat page
       is resized inside it — so the keyboard's overlap has to be added back. */
    const vv = window.visualViewport;
    const over = vv ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0;
    /* Clamped: a panel anchored for a keyboard that is CLOSING (iOS reports the
       old visual viewport for a few hundred ms) used to be placed past the top
       of the screen and looked like it never opened at all. */
    const bottom = (h > 0 ? h : 108) + (gap == null ? 6 : gap) + over;
    const ceiling = Math.max(120, window.innerHeight - 190);
    return Math.min(bottom, ceiling);
  }
  /* A panel is anchored BEFORE it is appended — the sheet is built, then added
     to the page a few lines later. Dropping a not-yet-connected element from
     the map (the obvious reading of "this node is gone") meant the anchor ran
     once against nothing and never again: the panel kept NO bottom at all and
     rendered off the bottom edge of the screen. Unconnected stays queued; once
     it has been placed and is then removed, it is dropped. */
  function oneRepositionAnchors() {
    _oneAnchored.forEach(function (rec, el) {
      if (!el) { _oneAnchored.delete(el); return; }
      if (!el.isConnected) { if (rec.placed) _oneAnchored.delete(el); return; }
      try {
        const bottom = oneAnchorBottomPx(rec.gap);
        el.style.bottom = Math.round(bottom) + 'px';
        el.style.maxHeight = Math.max(200, Math.round(window.innerHeight - bottom - 6)) + 'px';
        rec.placed = true;
      } catch (e) {}
    });
  }
  function oneAnchorAboveComposer(el, gap) {
    if (!el) return;
    _oneAnchored.set(el, { gap: gap == null ? 6 : gap, placed: false });
    oneRepositionAnchors();
    /* The panel is usually still detached on this first pass (it is appended
       further down the caller). Place it again the moment it could be in the
       document — next frame, then shortly after — instead of relying on a
       later resize that may never come. */
    try { requestAnimationFrame(oneRepositionAnchors); } catch (e) {}
    try { setTimeout(oneRepositionAnchors, 0); } catch (e) {}
    try { setTimeout(oneRepositionAnchors, 80); } catch (e) {}
    if (!_oneAnchorRO && window.ResizeObserver) {
      _oneAnchorRO = new ResizeObserver(function () { oneRepositionAnchors(); });
      const c = $('chatComposer');
      if (c) { try { _oneAnchorRO.observe(c); } catch (e) {} }
    }
    if (!window.__oneAnchorBound) {
      window.__oneAnchorBound = true;
      window.addEventListener('resize', oneRepositionAnchors);
      window.addEventListener('orientationchange', function () { setTimeout(oneRepositionAnchors, 140); });
      const vv = window.visualViewport;
      if (vv) { vv.addEventListener('resize', oneRepositionAnchors); vv.addEventListener('scroll', oneRepositionAnchors); }
      document.addEventListener('focusin', function () { setTimeout(oneRepositionAnchors, 60); });
      document.addEventListener('focusout', function () { setTimeout(oneRepositionAnchors, 60); });
    }
  }
  window.oneAnchorAboveComposer = oneAnchorAboveComposer;

  function chatEmojiSheet(pin) {
    /* Dismissing the picker is a CLOSE like any other: if it was opened from
       the Chat tools sheet, the tools come back instead of leaving the user at
       the message box. */
    const back2Tools = function () { try { if (window.__oneToolEmojiBack) window.__oneToolEmojiBack(); } catch (e) {} };
    const existing = $('chatEmojiRow');
    if (existing) { existing.remove(); back2Tools(); return; }
    const composer = $('chatComposer');
    if (!composer) return;
    composerStyles();
    const sheet = document.createElement('div');
    sheet.id = 'chatEmojiRow';
    /* Fade-in only — no translate. A sheet that slides in with a transform is
       positioned by that transform until the animation ends; if the animation
       never advances (reduced-motion quirks, a stalled compositor, an in-app
       WebView), the panel would sit below the screen edge, invisible. The entry
       is a fade plus a hard safety timer that guarantees the final state.

       Taller than the old 62dvh: the library is 24 categories now, so the
       picker gets the room its grid needs, and it never eats the composer. */
    /* No hardcoded bottom and no 74dvh: oneAnchorAboveComposer() below measures
       the composer (composer + tool tray + keyboard overlap) and keeps the
       panel parked exactly on its top edge, whatever the composer is doing. */
    sheet.style.cssText = 'position:fixed;left:0;right:0;z-index:99997;display:flex;flex-direction:column;background:var(--bg2,#0F1830);border:1px solid var(--bg4);border-radius:24px 24px 0 0;box-shadow:0 -22px 60px rgba(0,0,0,.55);overflow:hidden;opacity:1';
    /* WhatsApp's own flow: the panel REPLACES the keyboard. Leaving the field
       focused on iOS keeps the keyboard up over the library, and keeps the tool
       tray open, so the composer grows under the panel. Dismiss the field FIRST
       — anchoring before the blur measured a composer that was about to move
       (the keyboard still counted as up) and parked the panel off-screen. */
    try { const ae = document.activeElement; if (ae && ae.closest && ae.closest('#chatComposer')) ae.blur(); } catch (e) {}
    oneAnchorAboveComposer(sheet, 8);
    /* The keyboard's own animation finishes over the next few frames: place the
       panel again once, then twice more as it settles. */
    setTimeout(function () { try { window.oneAnchorAboveComposer && oneAnchorAboveComposer(sheet, 8); } catch (e) {} }, 120);
    setTimeout(function () { try { window.oneAnchorAboveComposer && oneAnchorAboveComposer(sheet, 8); } catch (e) {} }, 380);
    sheet.style.opacity = '0';
    requestAnimationFrame(function () { sheet.style.transition = 'opacity .2s ease'; sheet.style.opacity = '1'; });
    setTimeout(function () { if (sheet.isConnected) { sheet.style.opacity = '1'; sheet.style.transition = ''; } }, 400);
    // Clicks INSIDE the sheet must never reach the outside-tap listener below:
    // repainting a category replaces the tapped node, which used to look like
    // an outside tap and closed the whole sheet.
    sheet.addEventListener('click', function (ev) { ev.stopPropagation(); });
    let tab = 'emoji';
    let cat = 0;
    /* The chosen skin tone and the search text live here, not in the DOM: a
       repaint, a tab switch and a reopen all keep them. */
    let emoTone = 0;
    let emoQuery = '';
    let mk = { e: '😀', bg: CREATE_BGS[0], text: '' };
    /* The category rail's offset survives a TAB SWITCH: leaving Emoji for
       Stickers and coming back used to rebuild the rail at its start. */
    let emojiRailX = 0;
    sheet.innerHTML =
      '<div style="display:flex;align-items:center;gap:7px;padding:11px 12px 7px;flex-shrink:0">' +
        '<button class="oneEmoTab" data-t="emoji" style="' + tabCss(true) + '">' + ic('smile', 17, 'currentColor', 2) + 'Emoji</button>' +
        '<button class="oneEmoTab" data-t="stickers" style="' + tabCss(false) + '">🎭 Stickers</button>' +
        '<button class="oneEmoTab" data-t="create" style="' + tabCss(false) + '">🎨 Create</button>' +
        '<button id="oneEmoClose" title="Close" aria-label="Close" style="margin-left:auto;background:none;border:none;color:var(--text3);font-size:19px;cursor:pointer;flex-shrink:0;padding:2px 6px">✕</button>' +
      '</div>' +
      '<div id="oneEmoBody" style="overflow-y:auto;flex:1;padding:2px 12px 16px;min-height:0"></div>';
    document.body.appendChild(sheet);
    const body = $('oneEmoBody');
    $('oneEmoClose').onclick = function () { sheet.remove(); back2Tools(); };

    function tabCss(on) {
      return 'display:flex;align-items:center;gap:6px;padding:9px 15px;border-radius:100px;border:1.5px solid ' + (on ? '#16C79A' : 'var(--bg4)') + ';background:' + (on ? 'rgba(22,199,154,.15)' : 'var(--bg3)') + ';color:var(--text);font-size:12.5px;font-weight:800;cursor:pointer;flex-shrink:0;font-family:inherit';
    }
    const TONE_BG = ['transparent', '#F7DFC2', '#EBC8A4', '#C68B59', '#8D5524', '#4B2E17'];
    function head(t) {
      return '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin:0 2px 7px">' + t + '</div>';
    }
    function emojiBtn(e) {
      const g = toneIt(e, emoTone);
      /* The artwork is an image (one library on every device); the glyph stays
         as the alt/title, and as the fallback the error listener swaps in. */
      return '<button class="oneEmoBtn" data-e="' + esc(e) + '" title="' + esc(g) + '" aria-label="' + esc(g) + '" style="background:none;border:none;font-size:31px;line-height:1.12;cursor:pointer;padding:4px 0;border-radius:12px" onmouseover="this.style.background=\'var(--bg3)\'" onmouseout="this.style.background=\'none\'">' + oneEmojiArt(g, 30) + '</button>';
    }
    function gridHtml(list) { return '<div class="oneEmoGrid">' + list.map(emojiBtn).join('') + '</div>'; }
    /* One search that actually reaches the whole library: the phrase buckets,
       every category's own words, and a pasted glyph matched against every
       entry. Capped, because a two-letter query legitimately matches a lot. */
    function searchEmoji(q) {
      const out = []; const seen = {};
      const push = function (e) { if (e && !seen[e]) { seen[e] = 1; out.push(e); } };
      Object.keys(EMOJI_KW).forEach(function (k) {
        if (k.indexOf(q) > -1) EMOJI_KW[k].split(' ').forEach(push);
      });
      EMOJI_CATS.forEach(function (c) {
        const words = (c[1] + ' ' + (c[3] || '')).toLowerCase();
        if (words.indexOf(q) > -1) c[2].split(' ').forEach(push);
      });
      if (/^[^a-z0-9]+$/i.test(q)) {
        EMOJI_CATS.forEach(function (c) {
          c[2].split(' ').forEach(function (e) { if (String(e).indexOf(q) > -1) push(e); });
        });
      }
      return out.slice(0, 320);
    }
    /* THE SCROLL RULE: picking a category must never teleport the chip rail.
       The rail is BUILT ONCE and only patched afterwards — the active chip
       changes colour, its scroll offset is kept, and only the pane below (the
       recents, the grid, or the search results) is re-painted. Same rule the
       TV genre chips and the chat filter chips follow. */
    function railHtml() {
      return '<div class="oneEmoCatRail" style="display:flex;gap:6px;overflow-x:auto;padding:4px 0 10px;scrollbar-width:none">' +
        EMOJI_CATS.map(function (c, i) {
          return '<button class="oneEmoCat" data-i="' + i + '" title="' + esc(c[1]) + '" style="display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 11px;border-radius:14px;border:1px solid ' + (i === cat ? '#16C79A' : 'var(--bg4)') + ';background:' + (i === cat ? 'rgba(22,199,154,.14)' : 'transparent') + ';cursor:pointer;flex-shrink:0">' +
            '<span style="font-size:19px;line-height:1">' + c[0] + '</span><span style="font-size:9.5px;font-weight:800;color:var(--text3);white-space:nowrap">' + esc(c[1]) + '</span></button>';
        }).join('') +
        '</div>';
    }
    function bindEmoji() {
      Array.prototype.forEach.call(body.querySelectorAll('.oneEmoCat'), function (b) {
        b.onclick = function () { cat = Number(b.dataset.i) || 0; emoQuery = ''; const s = $('oneEmoSearch'); if (s) s.value = ''; paintEmoji(); };
      });
      Array.prototype.forEach.call(body.querySelectorAll('.oneEmoBtn'), function (b) {
        b.onclick = function () { insertEmoji(b.dataset.e); };
      });
      const s = $('oneEmoSearch');
      if (s) {
        s.oninput = function () { emoQuery = s.value; paintEmoji(); };
        s.onkeydown = function (ev) { if (ev.key === 'Escape') { s.value = ''; emoQuery = ''; paintEmoji(); } };
      }
      const clr = $('oneEmoClear');
      if (clr) clr.onclick = function () {
        const s2 = $('oneEmoSearch');
        if (s2) s2.value = '';
        emoQuery = '';
        paintEmoji();
        try { if (s2) s2.focus(); } catch (e) {}
      };
      Array.prototype.forEach.call(body.querySelectorAll('.oneTone'), function (b) {
        b.onclick = function () {
          emoTone = Number(b.dataset.t) || 0;
          Array.prototype.forEach.call(body.querySelectorAll('.oneTone'), function (x) {
            const on = Number(x.dataset.t) === emoTone;
            x.style.borderColor = on ? '#16C79A' : 'transparent';
            x.style.transform = on ? 'scale(1.12)' : '';
          });
          paintPane();
        };
      });
    }
    /* Search box: the placeholder states the size of the library, because that
       is the whole point of this picker. */
    function searchHtml() {
      const n = EMOJI_TOTAL.toLocaleString();
      return '<div style="display:flex;align-items:center;gap:7px;padding:0 0 8px">' +
        '<div style="flex:1;display:flex;align-items:center;gap:7px;background:var(--bg3);border:1px solid var(--bg4);border-radius:14px;padding:8px 11px">' +
          '<span style="font-size:13px;color:var(--text3);flex-shrink:0">🔎</span>' +
          '<input id="oneEmoSearch" type="search" autocomplete="off" placeholder="Search ' + n + ' emoji — love, money, flag…" style="flex:1;min-width:0;background:none;border:none;outline:none;color:var(--text);font-size:13px;font-family:inherit;padding:0">' +
          '<button id="oneEmoGo" title="Insert the first result" aria-label="Insert first result" style="background:none;border:none;color:var(--text3);font-size:12px;font-weight:800;cursor:pointer;flex-shrink:0;padding:0 2px">↵</button>' +
          '<button id="oneEmoClear" title="Clear search" aria-label="Clear search" style="display:none;background:none;border:none;color:var(--text3);font-size:13px;font-weight:800;cursor:pointer;flex-shrink:0;padding:0 2px">✕</button>' +
        '</div>' +
        '<span style="font-size:9.5px;font-weight:900;color:var(--text3);white-space:nowrap">' + EMOJI_CATS.length + ' sets</span>' +
      '</div>';
    }
    function toneHtml() {
      return '<div id="oneEmoTones" style="display:flex;align-items:center;gap:6px;padding:0 1px 9px">' +
        '<span style="font-size:9.5px;font-weight:900;letter-spacing:1px;text-transform:uppercase;color:var(--text3);margin-right:2px">Tone</span>' +
        TONE_TIP.map(function (t, i) {
          const on = i === emoTone;
          return '<button class="oneTone" data-t="' + i + '" title="' + t + '" aria-label="' + t + '" style="width:27px;height:27px;border-radius:50%;flex-shrink:0;cursor:pointer;padding:0;font-size:14px;line-height:1;border:2px solid ' + (on ? '#16C79A' : 'transparent') + ';background:' + (i === 0 ? 'var(--bg3)' : TONE_BG[i]) + ';box-shadow:inset 0 0 0 1px rgba(127,140,166,.35)' + (on ? ';transform:scale(1.12)' : '') + '">' + (i === 0 ? '✋' : '') + '</button>';
        }).join('') +
      '</div>';
    }
    function paintPane() {
      const pane = $('oneEmoPane');
      if (!pane) return;
      const rail = body.querySelector('.oneEmoCatRail');
      const tones = $('oneEmoTones');
      const q = String(emoQuery || '').trim().toLowerCase();
      const clr = $('oneEmoClear');
      if (clr) clr.style.display = q ? 'block' : 'none';
      if (rail) {
        rail.style.display = q ? 'none' : 'flex';
        /* Coming back from a search the rail is shown again — and it lost its
           offset while hidden, so it is put back here. */
        if (!q && emojiRailX > 0 && rail.scrollLeft === 0) rail.scrollLeft = emojiRailX;
      }
      if (tones) tones.style.display = q ? 'none' : 'flex';
      if (q) {
        const hits = searchEmoji(q);
        pane.innerHTML = head('Results · ' + hits.length + (hits.length >= 320 ? '+' : '')) +
          (hits.length ? gridHtml(hits)
            : '<div style="text-align:center;padding:30px 12px;color:var(--text3)"><div style="font-size:32px;margin-bottom:8px">🔎</div><div style="font-size:13px;font-weight:700;color:var(--text2)">Nothing for “' + esc(q) + '”</div><div style="font-size:11.5px;margin-top:5px;line-height:1.55">Try love, money, flag, food, sad, party, africa…</div></div>');
      } else {
        const recents = recentEmoji();
        const grid = EMOJI_CATS[cat][2].split(' ').filter(Boolean);
        pane.innerHTML = (recents.length ? head('Recent') + gridHtml(recents) : '') +
          head(esc(EMOJI_CATS[cat][1]) + ' · ' + grid.length + ' of ' + EMOJI_TOTAL.toLocaleString()) +
          gridHtml(grid);
      }
      Array.prototype.forEach.call(pane.querySelectorAll('.oneEmoBtn'), function (b) {
        b.onclick = function () { insertEmoji(b.dataset.e); };
      });
    }
    function paintEmoji() {
      const rail = body.querySelector('.oneEmoCatRail');
      if (!rail) {
        body.innerHTML = searchHtml() + toneHtml() + railHtml() + '<div id="oneEmoPane"></div>';
        bindEmoji();
        const s = $('oneEmoSearch');
        if (s) s.value = emoQuery;
        const go = $('oneEmoGo');
        if (go) go.onclick = function () {
          const hits = searchEmoji(String(emoQuery || '').trim().toLowerCase());
          if (hits.length) { insertEmoji(hits[0]); toast('Added ' + hits[0], 'ok'); }
        };
        const rail2 = body.querySelector('.oneEmoCatRail');
        if (rail2 && emojiRailX > 0) rail2.scrollLeft = emojiRailX;
      } else {
        // Second+ paint: patch the chips in place, keep the rail's offset. A
        // rail hidden by a search reports scrollLeft 0, so it must not be allowed
        // to overwrite the offset we are holding for it.
        if (rail.style.display !== 'none') emojiRailX = rail.scrollLeft;
        Array.prototype.forEach.call(rail.querySelectorAll('.oneEmoCat'), function (b) {
          const on = Number(b.dataset.i) === cat;
          b.style.border = '1px solid ' + (on ? '#16C79A' : 'var(--bg4)');
          b.style.background = on ? 'rgba(22,199,154,.14)' : 'transparent';
        });
      }
      paintPane();
    }
    function paintStickers() {
      body.innerHTML = '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin:4px 2px 10px">🎭 Tap a sticker to send it</div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:11px;align-content:start">' +
        STICKER_PRESETS.map(function (s, i) {
          return '<button data-i="' + i + '" class="oneSticker" style="background:none;border:none;cursor:pointer;padding:0;border-radius:18px;transition:transform .15s" onmouseover="this.style.transform=\'scale(1.07)\'" onmouseout="this.style.transform=\'\'"><img src="' + stickerDataUrl(s.e, s.c, s.l) + '" style="width:100%;aspect-ratio:1;border-radius:18px;box-shadow:0 6px 18px -6px rgba(0,0,0,.55)" alt="' + esc(s.l) + '"></button>';
        }).join('') + '</div>' +
        '<div style="font-size:10px;color:var(--text3);text-align:center;margin-top:14px;line-height:1.6">Stickers send as images — both sides see them, even offline.</div>';
      Array.prototype.forEach.call(body.querySelectorAll('.oneSticker'), function (b) {
        b.onclick = function () { const s = STICKER_PRESETS[Number(b.dataset.i) || 0]; sendStickerNow(stickerDataUrl(s.e, s.c, s.l), s.l); };
      });
    }
    function paintCreate() {
      body.innerHTML =
        '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin:4px 2px 10px">🎨 Make your own sticker</div>' +
        '<div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap">' +
          '<canvas id="mkStickerCv" width="180" height="180" style="width:138px;height:138px;border-radius:20px;box-shadow:0 10px 26px -10px rgba(0,0,0,.6);display:block;flex-shrink:0"></canvas>' +
          '<div style="flex:1;min-width:180px">' +
            '<div style="font-size:10px;font-weight:900;color:var(--text3);text-transform:uppercase;margin-bottom:6px">Emoji</div>' +
            '<div style="display:grid;grid-template-columns:repeat(8,1fr);gap:2px;margin-bottom:12px">' +
              CREATE_EMOJIS.map(function (e) {
                return '<button class="mkEmoBtn" data-e="' + e + '" style="background:none;border:none;font-size:21px;cursor:pointer;padding:2px 0;border-radius:9px">' + e + '</button>';
              }).join('') + '</div>' +
            '<div style="font-size:10px;font-weight:900;color:var(--text3);text-transform:uppercase;margin-bottom:6px">Background</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">' +
              CREATE_BGS.map(function (c, i) {
                return '<button class="mkBgBtn" data-i="' + i + '" style="width:28px;height:28px;border-radius:50%;background:' + c + ';border:2.5px solid ' + (c === mk.bg ? '#fff' : 'transparent') + ';cursor:pointer;box-shadow:0 3px 10px -3px rgba(0,0,0,.5)"></button>';
              }).join('') + '</div>' +
            '<input id="mkStickerTx" class="fi" placeholder="Text on sticker (optional)" maxlength="10" style="width:100%;border-radius:13px;font-size:13.5px;margin-bottom:12px" value="' + esc(mk.text) + '">' +
            '<button id="mkStickerSend" class="oneChip" style="width:100%;justify-content:center;border:none;background:linear-gradient(135deg,#16C79A,#128C7E);color:#fff;font-size:13.5px;padding:14px">🎭 Create &amp; send sticker</button>' +
          '</div>' +
        '</div>';
      const cv = $('mkStickerCv');
      const draw = function () {
        const x = cv.getContext('2d');
        x.clearRect(0, 0, 180, 180);
        const g = x.createLinearGradient(0, 0, 180, 180); g.addColorStop(0, mk.bg); g.addColorStop(1, mk.bg + 'AA');
        x.fillStyle = g; x.fillRect(0, 0, 180, 180);
        x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.arc(30, 30, 36, 0, Math.PI * 2); x.fill();
        x.font = '92px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(mk.e, 90, mk.text ? 76 : 90);
        if (mk.text) { x.font = '800 20px Inter, sans-serif'; x.fillStyle = '#fff'; x.fillText(mk.text.slice(0, 10), 90, 140); }
      };
      draw();
      Array.prototype.forEach.call(body.querySelectorAll('.mkEmoBtn'), function (b) { b.onclick = function () { mk.e = b.dataset.e; draw(); }; });
      Array.prototype.forEach.call(body.querySelectorAll('.mkBgBtn'), function (b) {
        b.onclick = function () {
          mk.bg = CREATE_BGS[Number(b.dataset.i) || 0];
          Array.prototype.forEach.call(body.querySelectorAll('.mkBgBtn'), function (x) { x.style.borderColor = 'transparent'; });
          b.style.borderColor = '#fff';
          draw();
        };
      });
      const tx = $('mkStickerTx');
      if (tx) tx.oninput = function () { mk.text = tx.value; draw(); };
      $('mkStickerSend').onclick = async function () {
        const btn = $('mkStickerSend');
        if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
        const ok = await sendStickerNow(stickerDataUrl(mk.e, mk.bg, mk.text), mk.text || 'Sticker', true);
        /* The sheet stays up, so the button has to report the result instead of
           vanishing: the user sees their sticker was delivered and can make
           the next one without reopening the studio. */
        const live = $('mkStickerSend');
        if (live) { live.disabled = false; live.textContent = ok ? '✓ Sent — make another' : '🎭 Create & send sticker'; }
        if (ok && window.toast) try { toast('Sticker sent', 'ok'); } catch (e) {}
      };
    }
    function insertEmoji(e) {
      const input = $('pinInput');
      if (!input) return;
      const g = toneIt(e, emoTone);
      input.value = (input.value || '') + g;
      try { window.pinInputVal = input.value; } catch (err) {}
      try { if (typeof pinInputGrow === 'function') pinInputGrow(); } catch (err) {}
      try { if (typeof showTypingToOther === 'function') showTypingToOther(); } catch (err) {}
      try { input.focus(); } catch (err) {}
      rememberEmoji(g);
    }
    function paint() {
      if (tab === 'emoji') paintEmoji();
      else if (tab === 'stickers') paintStickers();
      else paintCreate();
    }
    Array.prototype.forEach.call(sheet.querySelectorAll('.oneEmoTab'), function (b) {
      b.onclick = function () {
        tab = b.dataset.t;
        Array.prototype.forEach.call(sheet.querySelectorAll('.oneEmoTab'), function (x) {
          const on = x.dataset.t === tab;
          x.style.borderColor = on ? '#16C79A' : 'var(--bg4)';
          x.style.background = on ? 'rgba(22,199,154,.15)' : 'var(--bg3)';
        });
        paint();
      };
    });
    paint();
    // Close on a real outside tap. composedPath() lists the ancestors the event
    // travelled through, so a node that was repainted mid-click still counts as
    // "inside" and the sheet stays open (the old bug).
    setTimeout(function () {
      document.addEventListener('click', function handler(ev) {
        const path = (ev.composedPath && ev.composedPath()) || [];
        const inside = path.indexOf(sheet) > -1 || (sheet.parentNode && sheet.contains(ev.target));
        const keep = inside || (ev.target && ev.target.id === 'pinInput');
        if (!keep) { sheet.remove(); document.removeEventListener('click', handler); back2Tools(); }
      });
    }, 80);
    return sheet;
  }
  /* The polished picker owns this name and re-asserts it (see §12): a later
     declaration of `chatEmojiRow` by any other script must not bring the old
     library back. */
  assertEmojiSheet();
  window.chatEmojiInsert = function (e) {
    const input = $('pinInput');
    if (!input) return;
    input.value = (input.value || '') + e;
    try { window.pinInputVal = input.value; } catch (err) {}
    rememberEmoji(e);
  };

  /* ====================================================================== *
   * 4d-bis · ONE LEARN — ONE page for the Academy, the free-course catalogue
   *     and the paid-training routes. They used to be three separate screens
   *     with three different layouts and no way to move between them; now they
   *     are three views of a single page, sharing one header, one tab strip and
   *     one visual language. Every original view still does its job — the
   *     Academy keeps its course/live/drill pages, the catalogue keeps its
   *     filters and search, and the paid routes keep their checklist.
   * ====================================================================== */
  function learnStyles() {
    if ($('oneLearnStyles')) return;
    const s = document.createElement('style');
    s.id = 'oneLearnStyles';
    s.textContent = [
      '.olPage{max-width:1180px;margin:0 auto}',
      '.olHead{display:flex;align-items:center;gap:15px;padding:17px 18px;border-radius:22px;border:1px solid var(--bg4);background:var(--card);margin-bottom:14px}',
      '.olHead h2{margin:0;font-size:21px;font-weight:900;letter-spacing:-.5px}',
      '.olHead p{margin:4px 0 0;font-size:12.5px;color:var(--text3);line-height:1.5}',
      '.olTabs{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;padding:2px 0 12px}',
      '.olTabs::-webkit-scrollbar{display:none}',
      '.olTab{display:inline-flex;align-items:center;gap:8px;padding:11px 17px;border-radius:100px;border:1px solid var(--bg4);background:transparent;color:var(--text2);font-size:13px;font-weight:800;font-family:inherit;cursor:pointer;white-space:nowrap;flex-shrink:0}',
      '.olTab.on{background:var(--accent);border-color:transparent;color:#fff}',
      '.olTab i{font-style:normal;font-size:10px;font-weight:800;opacity:.72}',
      '.olLoading{padding:34px 16px;text-align:center;color:var(--text3);font-size:13px}',
      '@media(max-width:420px){.olHead{padding:14px}.olHead h2{font-size:19px}.olTab{padding:10px 14px;font-size:12.5px}}',
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }

  function learnTabs() {
    const tab = window.__oneLearnTab || 'courses';
    /* Small Talk gets its own tab: it is ONE Academy's flagship programme (three
       stages, eighteen lessons, its own scored quiz) rather than a filter inside
       the catalogue, and learners reach for it by name. Every other course stays
       a course in the catalogue, all of them delivered as advanced classes. */
    const t = [['academy', 'graduation', 'Academy', 'courses, live classes, drills'],
              ['smalltalk', '💬', 'Small Talk', 'flagship programme + quiz'],
              ['courses', 'book', 'Free courses', 'certified, $0 forever'],
              ['paid', 'briefcase', 'Paid training', 'earn while you learn']];
    return '<div class="olTabs">' + t.map(function (x) {
      const glyph = x[1].length <= 2
        ? '<span style="font-size:15px;line-height:1">' + x[1] + '</span>'
        : ic(x[1], 17, 'currentColor', 2);
      return '<button class="olTab' + (tab === x[0] ? ' on' : '') + '" data-t="' + x[0] + '" onclick="ONE_POLISH.learnTab(\'' + x[0] + '\')">' +
        glyph + '<span>' + x[2] + '</span><i>' + x[3] + '</i></button>';
    }).join('') + '</div>';
  }

  /** Render the Academy home INSIDE the ONE Learn page. Its renderer paints into
   *  #C by design, so the host temporarily takes that id — then the real #C gets
   *  its id back, which keeps every other screen (and the Back button) intact. */
  /** Tell the Academy where to paint while ONE Learn is hosting it. Asking for
   *  the destination at paint time (one-academy paintTarget()) is what keeps the
   *  Academy's own background re-renders inside the pane; when the pane is not
   *  hosting, they are parked on a detached element so a repaint that resolves
   *  after the learner moved on can never land on the dashboard. */
  function installAcademyHost() {
    window.oneAcademyHost = function () {
      // Not on ONE Learn: the Academy owns the content pane exactly as before.
      if (String(typeof cur !== 'undefined' ? cur : '') !== 'one-courses') return null;
      if (window.__oneLearnTab === 'academy' || window.__oneLearnTab === 'smalltalk') return $('olLearnView');
      return window.__oneLearnParked || (window.__oneLearnParked = document.createElement('div'));
    };
  }

  /** Render one Academy view into the pane. `inPane` marks the render as ours so
   *  the route wrapper (installLearnNav) does not mistake it for a user move. */
  function academyPaint(A, host, R) {
    window.__oneLearnInPane = true;
    try { A.go(R, true); }
    catch (e) { host.innerHTML = '<div class="card" style="padding:22px">This Academy view could not be opened. Tap one of the other tabs.</div>'; }
    finally { window.__oneLearnInPane = false; }
  }

  function academyInline(host, route) {
    const A = window.ONE_ACADEMY;
    const R = route || 'one-academy';
    // Remember WHICH Academy page the pane is showing, so Back can return to it
    // and a tab switch knows where the tab left off. The Academy's own home is
    // stored as "no route", which is what the tab means by its home.
    if (!learnQuiet) window.__oneLearnPaneRoute = (R === 'one-academy' && window.__oneLearnTab === 'academy') ? null : R;
    if (!A || typeof A.go !== 'function') {
      host.innerHTML = '<div class="card" style="text-align:center;padding:26px"><div style="font-size:15px;font-weight:800">The Academy is still loading…</div><div style="font-size:12px;color:var(--text3);margin-top:6px">Tap the Academy tab again in a moment.</div></div>';
      return;
    }
    academyPaint(A, host, R);
  }

  /* ── ONE Learn is several pages worn as one ─────────────────────────────────
     The merge folded the Academy, the catalogue, the live rail, Small Talk and
     Learn & Earn into a SINGLE route, so the shell's history holds one entry for
     all of them. Back therefore left the page from any depth — from a course,
     from a lesson, from a live room — and dropped the learner on the dashboard,
     skipping every page they had walked through to get there. So the pane keeps
     its own stack: each internal move records where it came from, Back unwinds
     them one rung at a time, and only when the stack is empty does the shell's
     Back (to the menu, or the dashboard) take over. */
  let learnQuiet = false;          // true while WE restore, false while the user moves
  function learnSnap() {
    const A = window.ONE_ACADEMY || {};
    return { tab: window.__oneLearnTab || 'courses', route: window.__oneLearnPaneRoute || null, slug: A.slug || null };
  }
  function learnKey(s) { return s.tab + '|' + (s.route || '') + '|' + (s.slug || ''); }
  function learnPush() {
    if (learnQuiet) return;
    const st = (window.__oneLearnHist = window.__oneLearnHist || []);
    const now = learnSnap();
    if (st.length && learnKey(st[st.length - 1]) === learnKey(now)) return;   // no duplicate rungs
    st.push(now);
    if (st.length > 60) st.shift();
  }
  function learnRestore(s) {
    window.__oneLearnTab = s.tab;
    window.__oneLearnPaneRoute = s.route;
    const A = window.ONE_ACADEMY;
    if (A && s.slug) A.slug = s.slug;
    learnQuiet = true;
    try { paintLearn(); } finally { learnQuiet = false; }
  }
  /** Back inside ONE Learn: close what is open on top, else step one page back. */
  function learnBack() {
    if (String(typeof cur !== 'undefined' ? cur : '') !== 'one-courses') return false;
    const A = window.ONE_ACADEMY || {};
    // A lesson or a live room sits ON TOP of the pane, so Back closes it first —
    // which is what a person means by back while they are reading one.
    if ($('acLessonPage')) { learnQuiet = true; try { A.closeLesson ? A.closeLesson() : $('acLessonPage').remove(); } catch (e) {} learnQuiet = false; return true; }
    if ($('acRoomPage')) { learnQuiet = true; try { A.leaveLive ? A.leaveLive() : $('acRoomPage').remove(); } catch (e) {} learnQuiet = false; return true; }
    const st = window.__oneLearnHist || [];
    const now = learnSnap();
    let s = st.pop();
    while (s && learnKey(s) === learnKey(now)) s = st.pop();   // skip rungs already underfoot
    if (!s) return false;
    learnRestore(s);
    return true;
  }

  /** Wire Back, and keep every Academy page INSIDE the pane. */
  function installLearnNav() {
    try { installAcademyHost(); } catch (e) {}
    const gb = window.goBack;
    if (typeof gb === 'function' && !gb.__oneLearn) {
      const wrapped = function () { if (learnBack()) return; return gb.apply(this, arguments); };
      wrapped.__oneLearn = true;
      window.goBack = wrapped;
      try { goBack = wrapped; } catch (e) {}
    }
    /* Every Academy view announces itself through one-academy's paintTarget(),
       including the ones the Academy starts on its own in the background (its
       internal go() calls its public API, but not the other way round). This is
       therefore the only signal that catches all of them — and it is what keeps
       the pane's Back stack honest about the page the learner is actually on. */
    window.oneAcademyPainted = function (route, host) {
      const pane = $('olLearnView');
      if (!pane || host !== pane) return;              // painted somewhere else entirely
      const next = (route === 'one-academy' && window.__oneLearnTab === 'academy') ? null : (route || null);
      if (window.__oneLearnInPane || learnQuiet) { window.__oneLearnPaneRoute = next; return; }
      if (String(window.__oneLearnPaneRoute || '') !== String(next || '')) learnPush();
      window.__oneLearnPaneRoute = next;
    };
  }

  function paintLearn() {
    const host = $('olLearnView');
    if (!host) return;
    learnStyles();
    const tabs = $('olTabsHost');
    if (tabs) tabs.innerHTML = learnTabs();
    const tab = window.__oneLearnTab || 'courses';
    host.innerHTML = '<div class="olLoading">Loading ' + (tab === 'academy' ? 'the Academy' : tab === 'smalltalk' ? 'the Small Talk programme' : tab === 'paid' ? 'paid training routes' : 'the course catalogue') + '…</div>';
    const U = window.ONE_UP || {};
    const run = function (fn) {
      try {
        const r = fn(host);
        if (r && r.catch) r.catch(function (e) { host.innerHTML = '<div class="card" style="padding:20px;text-align:center"><div style="font-weight:800">Could not load this view</div><div style="font-size:12px;color:var(--text3);margin-top:6px">' + esc(String(e && e.message || e || '')) + '</div></div>'; });
      } catch (e) {
        host.innerHTML = '<div class="card" style="padding:20px;text-align:center"><div style="font-weight:800">Could not load this view</div><div style="font-size:12px;color:var(--text3);margin-top:6px">' + esc(String(e && e.message || e || '')) + '</div></div>';
      }
    };
    if (tab === 'academy') { academyInline(host, window.__oneLearnPaneRoute || 'one-academy'); return; }
    if (tab === 'smalltalk') { academyInline(host, 'one-academy-smalltalk'); return; }
    if (tab === 'paid' && typeof (U.rLearnEarnRaw || U.rLearnEarn) === 'function') { run(U.rLearnEarnRaw || U.rLearnEarn); return; }
    if (typeof (U.rCoursesRaw || U.rCourses) === 'function') { run(U.rCoursesRaw || U.rCourses); return; }
    host.innerHTML = '<div class="card" style="padding:20px;text-align:center">This view is still loading — try again in a moment.</div>';
  }

  /** ONE page means ONE look. The Academy pane arrived wearing its own hero (a
   *  blue/violet gradient with glass stat chips) and the catalogue pane arrived
   *  wearing another (purple/cyan, different radius, different title scale), so
   *  switching tabs visibly changed the personality of the page — two designs
   *  stapled together, which is exactly what "merge these into one page" is
   *  asking us to stop. This normalises whichever hero the pane brought onto the
   *  shared surface: same card background, same accent hairline, same radius,
   *  same title scale, same stat chip. The panes keep their own content,
   *  filters and renderers — only the shell they sit in is unified. */
  function mergeLookStyles() {
    if ($('oneMergeLook')) return;
    const s = document.createElement('style');
    s.id = 'oneMergeLook';
    s.textContent = [
      '.olPage .ac-hero,.olPage .ol-hero{background:linear-gradient(135deg,rgba(10,80,180,.16),rgba(34,211,238,.07))!important;border:1px solid rgba(10,80,180,.30)!important;box-shadow:none!important;color:var(--text)!important;border-radius:22px!important;padding:20px 18px 18px!important}',
      '.olPage .ac-hero:after,.olPage .ol-hero:after,.olPage .ol-hero-glow,.olPage .ol-liveGlow{display:none!important}',
      '.olPage .ac-h1,.olPage .ol-h1{color:var(--text)!important;font-size:clamp(20px,4.2vw,30px)!important;letter-spacing:-.8px!important;line-height:1.12!important;margin:11px 0 7px!important}',
      '.olPage .ac-h1 em,.olPage .ol-h1 em{background:var(--accent)!important;color:#fff!important;padding:0 7px!important;border-radius:8px!important;font-style:normal!important}',
      '.olPage .ac-lede,.olPage .ol-lede{color:var(--text2)!important;font-size:13px!important;line-height:1.6!important;max-width:68ch}',
      '.olPage .ac-kicker,.olPage .ol-kicker{background:var(--bg3)!important;border:1px solid var(--bg4)!important;color:var(--text2)!important;font-size:10px!important;padding:5px 11px!important;border-radius:100px!important}',
      '.olPage .ac-stats,.olPage .ol-stat-row{margin-top:16px!important;gap:9px!important}',
      '.olPage .ac-stat,.olPage .ol-stat{background:var(--bg3)!important;border:1px solid var(--bg4)!important;backdrop-filter:none!important;border-radius:14px!important;padding:10px 12px!important}',
      '.olPage .ac-stat b,.olPage .ol-stat-v{color:var(--accent)!important;font-size:19px!important;letter-spacing:-.5px!important}',
      '.olPage .ac-stat span,.olPage .ol-stat-l{color:var(--text3)!important;letter-spacing:.9px!important}',
      /* Section headings and the card language are the same on both panes. */
      '.olPage .ac-sec h3{font-size:15.5px!important}',
      '.olPage .ac-card,.olPage .ol-livePanel{border-radius:18px!important;background:var(--card)!important;border:1px solid var(--bg4)!important}',
      '.olPage .ol-liveTitle,.olPage .ac-sec h3{letter-spacing:-.3px}',
      /* The live-classroom cards carry white text on their own dark gradient —
         keep that explicit inside the merged page, so no light-theme rule can
         turn a title into white-on-white. */
      '.olPage .ac-room,.olPage .ac-room b,.olPage .ac-room small,.olPage .ac-livepill,.olPage .ac-seg b,.olPage .ac-seg div,.olPage .ac-quick button{color:#fff!important}',
      '.olPage .ac-livepill{background:rgba(0,0,0,.45)!important;border-color:rgba(255,255,255,.35)!important}',
      '.olPage .ac-seg div{opacity:.92}',
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }

  function rOneLearn(el) {
    if (!el) return;
    learnStyles();
    mergeLookStyles();
    window.__oneLearnTab = window.__oneLearnTab || 'courses';
    el.innerHTML = '<div class="olPage">' +
      '<div class="olHead"><span style="color:var(--accent);display:flex">' + ic('graduation', 30, 'currentColor', 1.85) + '</span>' +
        '<div style="min-width:0"><h2>ONE Learn</h2>' +
        '<p>The ONE Academy, thousands of free certified courses, and paid apprenticeships — one page, one place to start.</p></div></div>' +
      '<div id="olTabsHost"></div><div id="olLearnView"></div></div>';
    paintLearn();
  }
  window.rOneLearn = rOneLearn;
  window.ONE_POLISH.learnTab = function (t) {
    // Switching tab is navigation too, and Back must be able to come back to the
    // tab the learner was on before.
    learnPush();
    window.__oneLearnTab = t || 'courses';
    // Choosing a tab by hand resets any deep Academy view onto the tab's home.
    window.__oneLearnPaneRoute = null;
    // Switching tabs is navigation too — a boot nudge must not sit over it.
    try {
      document.querySelectorAll('.modal-bg.on[data-nudge]').forEach(function (b) { b.classList.remove('on'); delete b.dataset.nudge; });
      document.body.style.overflow = '';
    } catch (e) {}
    paintLearn();
  };

  /** Fold THREE screens into ONE: the dashboard renders one-courses / one-learn-
   *  earn through ONE_UP, so re-pointing those two exports is enough for every
   *  entry point (menu tile, dashboard quick action, wizard shortcut, deep link)
   *  to land on the single merged page. */
  function installLearnMerge() {
    const U = window.ONE_UP;
    if (!U || U.__learnMerged || typeof U.rCourses !== 'function') return;
    U.rCoursesRaw = U.rCourses;
    U.rLearnEarnRaw = U.rLearnEarn;
    U.rCourses = function () { if (!window.__oneLearnTab) window.__oneLearnTab = 'courses'; rOneLearn($('C')); };
    U.rLearnEarn = function () { window.__oneLearnTab = 'paid'; rOneLearn($('C')); };
    U.__learnMerged = true;
    U.learnTab = window.ONE_POLISH.learnTab;
    // `titles` is a top-level const in dashboard.html — a global LEXICAL
    // binding, not a window property, so it must be read by its bare name.
    try {
      if (typeof titles === 'object' && titles) {
        titles['one-courses'] = 'ONE Learn';
        titles['one-learn-earn'] = 'ONE Learn';
        titles['academy'] = 'ONE Learn';
      }
    } catch (e) {}
    // Alias so a link that says "academy" or "learn" opens the same page.
    const _s = window.show;
    if (typeof _s === 'function' && !_s.__oneLearn) {
      const wrapped = function (s) {
        /* A NUDGE must never own the screen. The boot prompt ("Complete your ONE
           profile") opens a full-screen backdrop at z-index 10045 that every
           tap lands on: on the light theme the Academy and the live classrooms
           showed through it as washed-out text, and a tap on a class card hit
           the backdrop instead of the card. Nudges are tagged by their opener;
           the moment the user navigates anywhere they are gone — and any stray
           drag offset left on the shared modal box is cleared so the next real
           modal opens centred. */
        try {
          const nudges = document.querySelectorAll('.modal-bg.on[data-nudge]');
          if (nudges.length) {
            nudges.forEach(function (b) { b.classList.remove('on'); delete b.dataset.nudge; });
            try { document.body.style.overflow = ''; } catch (e) {}
          }
          const box = document.getElementById('mC');
          if (box && box.style.transform) { box.style.transform = ''; box.style.left = ''; box.style.top = ''; }
        } catch (e) {}
        // ONE Academy was still a top-level screen of its own: the menu tile (and
        // every old deep link) opened it as a SEPARATE page while the merged page
        // sat behind one-courses. Any route that means "learning" now lands on
        // the one page, on the tab it names.
        if (s === 'learn' || s === 'academy' || s === 'one-academy' || s === 'one-academy-home') { window.__oneLearnTab = 'academy'; window.__oneLearnPaneRoute = null; return _s.call(this, 'one-courses'); }
        // The flagship programme has its own tab, so naming it by its own route
        // ('smalltalk') lands there directly.
        if (s === 'smalltalk' || s === 'small-talk' || s === 'one-academy-smalltalk') { window.__oneLearnTab = 'smalltalk'; window.__oneLearnPaneRoute = null; return _s.call(this, 'one-courses'); }
        // Drills, live rooms, quizzes and a single course all belong to the
        // Academy pane — they must open INSIDE the ONE page, not paint over it.
        if (s === 'one-academy-drills' || s === 'one-academy-live' || s === 'one-academy-quiz' || s === 'one-academy-course') {
          window.__oneLearnTab = 'academy'; window.__oneLearnPaneRoute = s; return _s.call(this, 'one-courses');
        }
        if (s === 'one-learn' || s === 'one-learn-earn') { window.__oneLearnTab = (s === 'one-learn-earn' ? 'paid' : 'courses'); window.__oneLearnPaneRoute = null; return _s.call(this, 'one-courses'); }
        return _s.apply(this, arguments);
      };
      wrapped.__oneLearn = true;
      window.show = wrapped;
    }
  }

  /* ====================================================================== *
   * 4e · MOBILE — the rules that make every screen behave on a real phone:
   *      no iOS zoom jump when a field is focused, safe-area aware padding,
   *      content that can never spill sideways, and sheets that fit the small
   *      and the short (landscape) screen alike.
   * ====================================================================== */
  function mobileStyles() {
    if ($('oneMobileStyles')) return;
    const s = document.createElement('style');
    s.id = 'oneMobileStyles';
    s.textContent = [
      'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}',
      /* iOS Safari zooms the whole page when a field below 16px is focused —
         then the layout looks zoomed, cropped and "messy" until the user
         pinches back out. Every text field is 16px on phones. */
      '@media(max-width:820px){#pinInput{font-size:16px!important}.modal input,.modal textarea,.modal select,#onePageHost input,#onePageHost textarea,.oneSearch input{font-size:16px}}',
      /* A sheet child can never push the sheet wider than the screen. */
      '#mC>*{max-width:100%;box-sizing:border-box}',
      '#onePageHost{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}',
      /* Contact info and every other full page: comfortable gutters on a small
         phone, generous tap rows, nothing clipped by the home indicator. */
      '@media(max-width:400px){#ctInfoHost{padding:16px 11px calc(26px + env(safe-area-inset-bottom))!important}}',
      '#ctInfoHost{padding-left:max(11px,env(safe-area-inset-left));padding-right:max(11px,env(safe-area-inset-right))}',
      /* Touch devices: no hover states that stick after a tap. */
      '@media(hover:none){.oneTool:hover{background:var(--raise-2,var(--bg3));border-color:var(--bg4)}.oneTB:hover{background:var(--bg3)}}',
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }
  window.oneMobileStyles = mobileStyles;

  /* ====================================================================== *
   * 5 · BOOT — keep the upgraded pieces applied as the dashboard re-renders.
   * ====================================================================== */
  function boot() {
    polishStyles();
    sheetStyles();
    mobileStyles();
    /* ONE_UP boots asynchronously and is often not on window yet when this
       script runs, which used to leave the merge entirely uninstalled (one
       retry, then silence) — so 'ONE Learn' could render as three unrelated
       screens again. Poll until it is genuinely in place. */
    try { installLearnMerge(); } catch (e) {}
    let lmTries = 0;
    const lmTimer = setInterval(function () {
      lmTries++;
      try { installLearnMerge(); } catch (e) {}
      let done = false;
      try { done = !!(window.ONE_UP && window.ONE_UP.__learnMerged); } catch (e) {}
      if (done || lmTries > 80) clearInterval(lmTimer);
    }, 250);
    /* The pane's Back stack must be reapplied until BOTH the Academy and the
       shell's Back button are on the page: ONE_ACADEMY boots after this script,
       and wrapping goBack before it exists would leave the stack unwired. */
    try { installLearnNav(); } catch (e) {}
    let lnTries = 0;
    const lnTimer = setInterval(function () {
      lnTries++;
      try { installLearnNav(); } catch (e) {}
      let done = false;
      try { done = !!(window.goBack && window.goBack.__oneLearn); } catch (e) {}
      if (done || lnTries > 120) clearInterval(lnTimer);
    }, 250);
    try { if (typeof titles === 'object' && titles) titles['pinping'] = 'Chats'; } catch (e) {}
    // Every sheet the app opens gets the safe-area cap and the drag handle.
    const _openM = window.openM;
    if (typeof _openM === 'function' && !_openM.__oneSheet) {
      const wrapped = function () {
        sheetStyles();
        const r = _openM.apply(this, arguments);
        /* Bind synchronously: the card is in the DOM as soon as openM returns,
           and the binding is idempotent (guarded by dataset.dragBound). */
        enableSheetDrag();
        setTimeout(function () { sheetStyles(); enableSheetDrag(); }, 0);
        return r;
      };
      wrapped.__oneSheet = true;
      window.openM = wrapped;
    }
    // The dashboard's own backdrop click already closes; make sure the sheet is
    // reset when it does, so the next open animates up from the bottom again.
    const bg = $('mBg');
    if (bg && bg.dataset.sheetBound !== '1') {
      bg.dataset.sheetBound = '1';
      bg.addEventListener('click', function (e) {
        if (e.target === bg) {
          const card = $('mC');
          if (card) { card.classList.remove('oneDragging'); card.style.transform = ''; }
        }
      });
    }
    // The chat list is rebuilt on every poll tick by the original code path;
    // observation is cheap and guarantees the polished rows survive.
    try {
      const host = $('C');
      if (!host) return;
      const obs = new MutationObserver(function () {
        if ($('chatComposer')) patchComposer();
        const list = $('pinChatListHost');
        if (list && !list.classList.contains('waList')) { list.className = 'waList'; }
      });
      obs.observe(host, { childList: true, subtree: true });
    } catch (e) {}
  }

  /* ====================================================================== *
   * 6 · DEEP LINKS — dashboard.html#money, #chats, #academy, #jobs …
   *     Lets the admin console, emails and shared links open the right
   *     screen instead of always dumping the user on the landing page.
   * ====================================================================== */
  const HASH_ROUTES = {
    home: 'home', money: 'money', banking: 'money', wallet: 'money', 'one-cash': 'money',
    crypto: 'crypto', chats: 'pinping', chat: 'pinping', messages: 'pinping', pinping: 'pinping', ping: 'pinping',
    calls: 'calls', contacts: 'contacts', people: 'people', email: 'email', tasks: 'tasks',
    calendar: 'calendar', journal: 'journal', passport: 'passport', family: 'family', medical: 'medical',
    legal: 'legal', insurance: 'insurance', travel: 'travel', tv: 'tv', radio: 'radio', soundboost: 'soundboost',
    profile: 'profile', social: 'social', ai: 'ai', settings: 'settings', premium: 'premium',
    jobs: 'one-jobs', learn: 'one-courses', 'learn-earn': 'one-learn-earn', network: 'one-network',
    pro: 'one-pro', identity: 'one-identity', tracked: 'one-jobs-tracked', employer: 'one-employer',
    sos: 'one-sos', services: 'one-services', intel: 'one-intel',
  };
  const HASH_ACADEMY = { academy: 'one-academy', 'academy-live': 'one-academy-live', 'academy-drills': 'one-academy-drills', drills: 'one-academy-drills', live: 'one-academy-live' };

  let deepLinked = false;
  function applyHash(force) {
    const h = String(location.hash || '').replace(/^#!?\/?/, '').trim().toLowerCase();
    if (!h) return;
    if (deepLinked && !force) return;
    deepLinked = true;
    setTimeout(function () {
      try {
        // Boot can capture a hash just before a dock tap changes it. A delayed
        // deep link must never reopen the abandoned screen or refill Back.
        if (String(location.hash || '').replace(/^#!?\/?/, '').trim().toLowerCase() !== h) return;
        if (HASH_ACADEMY[h] && window.ONE_ACADEMY) { window.ONE_ACADEMY.go(HASH_ACADEMY[h]); return; }
        const route = HASH_ROUTES[h];
        if (route && typeof window.show === 'function') { if (typeof cur === 'undefined' || cur !== route) window.show(route); return; }
      } catch (e) {}
    }, 700);
  }
  window.addEventListener('hashchange', function () { applyHash(true); });

  /* ====================================================================== *
   * 6b · THE RAIL RULE — a re-render must never teleport a selection rail
   *      Every picker in ONE is a horizontally scrolling rail: the chat-list
   *      filter chips (All · Unread · Online · Key contacts · Starred), the
   *      app panel, the online row, the emoji category rail, the TV/Music
   *      genre chips. Picking one of them re-renders the whole screen, and a
   *      rebuilt rail starts at scrollLeft 0 — so tapping "Starred" from the
   *      far right of the Chats page snapped the chips back to the left edge
   *      under the finger. Fixed once, here, instead of in twenty renderers:
   *      every scrollable rail's offset is remembered before a screen render
   *      and put back after it — and the PAGE scroll comes back too when the
   *      render is the same screen refreshing itself.
   * ====================================================================== */
  (function railMemory() {
    if (window.__oneRailMemory) return;
    window.__oneRailMemory = true;
    const RAIL_SEL = '.waChips,.waPanel,.waOnline,.oneEmoCatRail,.tvCatRail,.ch-rail,[data-rail]';
    function sig(el) {
      const cls = String(el.className || '').trim().replace(/\s+/g, '.');
      const rail = el.getAttribute ? String(el.getAttribute('data-rail') || '') : '';
      return (el.id ? '#' + el.id + '|' : '') + cls + (rail ? '|' + rail : '');
    }
    /* Only rails that are actually scrollable are tracked — a rail that fits
       its container has nowhere to be teleported to. */
    function rails(root) {
      const out = [];
      try {
        (root || document).querySelectorAll(RAIL_SEL).forEach(function (el) {
          if (el.scrollWidth - el.clientWidth > 4) out.push(el);
        });
      } catch (e) {}
      return out;
    }
    function snapshot() {
      const map = {}; const seen = {};
      rails().forEach(function (el) {
        const k = sig(el); seen[k] = (seen[k] || 0) + 1;
        if (el.scrollLeft > 0) map[k + '@' + seen[k]] = el.scrollLeft;
      });
      return map;
    }
    function restore(map) {
      if (!map) return;
      const seen = {};
      rails().forEach(function (el) {
        const k = sig(el); seen[k] = (seen[k] || 0) + 1;
        const want = map[k + '@' + seen[k]];
        /* Moved only when the render just threw this rail back to its start:
           this can never fight the user's own finger. */
        if (want > 0 && el.scrollLeft === 0) { try { el.scrollLeft = want; } catch (e) {} }
      });
    }
    const orig = window.show;
    if (typeof orig !== 'function' || orig.__oneRail) return;
    const wrapped = function (s) {
      let before = null; try { before = cur; } catch (e) {}
      const pageY = window.pageYOffset || 0;
      const map = snapshot();
      const settle = function () {
        restore(map);
        try {
          if (before === cur && pageY > 40 && Math.abs((window.pageYOffset || 0) - pageY) > 40) window.scrollTo(0, pageY);
        } catch (e) {}
      };
      const r = orig.apply(this, arguments);
      /* Moving to a screen is leaving any full-page host (Contact info) behind:
         otherwise the hardware Back button navigated the app UNDER an overlay
         that stayed on top, which reads as "Back did nothing" and then
         "Back threw me out". */
      try { if ($('onePageHost') && typeof window.oneClosePage === 'function') window.oneClosePage(); } catch (e) {}
      settle();
      try { requestAnimationFrame(settle); } catch (e) {}
      setTimeout(settle, 150);
      setTimeout(settle, 480);
      /* A screen whose rows arrive from the network paints later than any of
         the above; the last settle is one more look, still only ever moving a
         rail that is sitting at its start. */
      setTimeout(settle, 900);
      return r;
    };
    wrapped.__oneRail = true;
    window.show = wrapped;
  })();

  /* ====================================================================== *
   * 12 · ONE SET OF EMOJI ARTWORK, ON EVERY DEVICE
   * ----------------------------------------------------------------------
   * The picker printed the glyph and let the DEVICE pick the artwork: Apple's
   * set on an iPhone (an OLDER Apple set on an older iOS, which is the "old
   * emoji style" that shows up there), Google's on Android, the browser's on a
   * desktop. Same chat, three libraries. The picker now draws Twemoji SVG —
   * identical on every platform and every OS version — and falls back to the
   * device glyph only when an image cannot load (offline, a blocked CDN), so a
   * cell is never blank.
   * ====================================================================== */
  const ONE_EMOJI_CDN = 'https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/';
  function oneEmojiCode(e) {
    const cps = [];
    for (const ch of String(e)) cps.push(ch.codePointAt(0).toString(16));
    let s = cps.join('-');
    /* Twemoji filenames drop the emoji-presentation selector unless a ZWJ holds
       the sequence together (❤️ is 2764.svg, 🧑‍💻 keeps its 200d). */
    if (cps.length > 1 && s.indexOf('200d') < 0) s = s.replace(/-fe0f/g, '');
    return s;
  }
  function oneEmojiArt(glyph, px) {
    const g = String(glyph == null ? '' : glyph);
    if (!g) return '';
    const size = px || 30;
    return '<img class="oneEmoImg" src="' + ONE_EMOJI_CDN + oneEmojiCode(g) + '.svg" alt="' + esc(g) + '" title="' + esc(g) + '"' +
      ' width="' + size + '" height="' + size + '" loading="lazy" decoding="async" draggable="false"' +
      ' style="width:' + size + 'px;height:' + size + 'px;object-fit:contain;display:block;margin:0 auto">';
  }
  window.oneEmojiArt = oneEmojiArt;
  /* A capture-phase error listener beats an inline onerror: the emoji set is
     built from strings with quotes in them, and this never has to escape one. */
  if (!window.__oneEmoFallbackBound) {
    window.__oneEmoFallbackBound = true;
    document.addEventListener('error', function (ev) {
      const t = ev.target;
      if (!t || !t.classList || !t.classList.contains('oneEmoImg')) return;
      const span = document.createElement('span');
      span.className = 'oneEmoFallback';
      span.textContent = t.getAttribute('alt') || '';
      span.setAttribute('style', 'font-size:' + (t.getAttribute('width') || 30) + 'px;line-height:1;display:block;text-align:center');
      if (t.parentNode) t.parentNode.replaceChild(span, t);
    }, true);
  }

  /* ── THE EMOJI SHEET OWNS ITS OWN NAME ────────────────────────────────────
     The tray button calls the global `chatEmojiRow(pin)`. If anything declares
     that name AFTER this file — a deferred script, a cached older bundle, an
     in-app WebView that re-runs the shell — the tap silently reopened the OLD
     picker, which is exactly the "old emoji style, only after I start typing"
     symptom on iOS. The polished sheet therefore claims the name at load and
     re-asserts it over the first seconds of the session. */
  function assertEmojiSheet() {
    try {
      if (window.chatEmojiRow && window.chatEmojiRow.__onePolish) return true;
      const forward = function (pin) { return chatEmojiSheet(pin); };
      forward.__onePolish = true;
      window.chatEmojiRow = forward;
      window.ONE_EMOJI_ART = 'twemoji';
      return true;
    } catch (e) { return false; }
  }
  window.assertEmojiSheet = assertEmojiSheet;
  assertEmojiSheet();

  /* ====================================================================== *
   * 13 · GLASS — ONE TRANSPARENCY NUMBER FOR EVERY TRANSPARENT SURFACE
   * ----------------------------------------------------------------------
   * The header, the dock, the sheets and the panels all read ONE value, set by
   * the user in Settings → Appearance and stored on the account (ONE_STORE, so
   * it follows them to every device). 0 = clear glass, 100 = solid. The header
   * itself never blurs: it is glass because the page shows THROUGH it, and its
   * icons carry just enough shadow to stay legible over anything that scrolls
   * under. The default is 50% opacity; previous user-selected levels migrate
   * forward so each account keeps its chosen appearance.
   * ====================================================================== */
  const ONE_GLASS_DEFAULT = 50;
  /* A 50% default is installed for this release; migrate saved choices to the
     current preference key without carrying forward the old default itself. */
  const GLASS_KEY = 'one_glass_v3';
  const LEGACY_GLASS_KEY = 'one_glass_v2';
  const ACCOUNT_GLASS_KEY = 'one_glass';
  function migrateGlassPreference() {
    try {
      const current = ONE_STORE.getItem(GLASS_KEY);
      if (current !== null && current !== undefined && current !== '') return;
      const legacy = ONE_STORE.getItem(LEGACY_GLASS_KEY);
      const account = ONE_STORE.getItem(ACCOUNT_GLASS_KEY);
      const saved = legacy !== null && legacy !== undefined && legacy !== '' && Number(legacy) !== 60 ? legacy : account;
      /* Don't preserve the rollout's former default of 72 as if it were a
         user choice; a genuine saved setting (including 0) still migrates. */
      if (saved !== null && saved !== undefined && saved !== '' && Number(saved) !== 72) {
        ONE_STORE.setItem(GLASS_KEY,String(Math.max(0,Math.min(100,Number(saved)||0))));
      }
    } catch (e) {}
  }
  migrateGlassPreference();
  function oneGlassPct() {
    try {
      const v = ONE_STORE.getItem(GLASS_KEY);
      if (v === null || v === undefined || v === '') return ONE_GLASS_DEFAULT;
      const n = Number(v);
      return isNaN(n) ? ONE_GLASS_DEFAULT : Math.max(0, Math.min(100, n));
    } catch (e) { return ONE_GLASS_DEFAULT; }
  }
  /* Keep the theme's glass ink but map the UI's transparency value directly to
     fill alpha: 50 means exactly 50% alpha on dock/header capsule materials. */
  let _dockBase = '';
  function oneDockGlass(alpha) {
    let base = '';
    try { base = (getComputedStyle(document.documentElement).getPropertyValue('--dock-glass') || '').trim(); } catch (e) {}
    if (base && base.indexOf('var(') < 0) _dockBase = base;
    const m = (_dockBase || '').match(/rgba?\(([^)]+)\)/);
    if (!m) return 'rgba(12,16,26,' + alpha + ')';
    const c = m[1].split(/[\s,\/]+/).filter(function (x) { return !!x; });
    if (c.length < 3) return 'rgba(12,16,26,' + alpha + ')';
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + alpha + ')';
  }
  function oneGlassApply(pct) {
    const p = Math.max(0, Math.min(100, Number(pct == null ? oneGlassPct() : pct) || 0));
    const a = p / 100;
    const root = document.documentElement;
    /* The user's transparency value maps directly to alpha. The only exception
       is the header's visual cap: keep controls readable at the opaque extreme. */
    const chromeA = a.toFixed(3);
    const dockA = a.toFixed(3);
    /* ── THE HEADER NEVER PAINTS A LINE ────────────────────────────────────
       "The top panel should never have a line under it and should be fully
       transparent, as it's on WhatsApp" — there is no border under the bar at
       any value, ever. The capsules inside carry the page's solid surface
       colour, so the items stay razor sharp. The transparency control still
       governs the DOCK, the sheets and the panels — the one place a fill is
       wanted. */
    /* The header strip itself is 100% transparent like WhatsApp; only the two
       floating control capsules (--one-glass-cap) carry the liquid-glass fill. */
    const hdrA = '0.000';
    /* ── THE CAPSULE KEEPS A CONTRAST FLOOR ────────────────────────────────
       The strip may go as thin as the slider asks — it is atmosphere. A
       capsule holds the Back glyph, the page title and four controls, so it
       has to be legible at every value: at the default 50% the glyphs sat on
       a half-empty pane over whatever was scrolling behind, which is exactly
       what reads as "blurred / unclear like a shadow". 0.78 keeps the plate
       readable on every theme without going fully opaque; the slider still
       owns the strip, the dock and the sheets. */
    const capA = Math.max(0.78, a).toFixed(3);
    /* ── THE HEADER CAPSULES ARE LIQUID GLASS TOO ──────────────────────────
       They used to wear the page's SOLID surface colour, and the reason is on
       the record: "a translucent capsule put an inner shadow on the top panel
       items — the complaint". That complaint was real, and it was caused by the
       FILL alone: a see-through capsule let the page scroll past UNCLEARED, so
       a card's edge landed on a glyph as a hard inner shadow.
       The capsule now owns a backdrop BLUR as well as a translucent fill (see
       header.top .top-grp in one-dash.css). That is the difference: whatever
       passes behind a capsule is softened before it reaches the glyph, so the
       sharp edge that caused the complaint cannot be painted. The fill is the
       DOCK's own opacity, so the two ends of the chrome read as ONE material.
       At slider 0 it paints nothing, exactly like the strip and the dock. */
    /* PURE LIQUID GLASS: the tint is a NEUTRAL smoke on the theme's own axis
       (dark themes: near-black; light themes: deep slate) — NO theme hue, no
       solid colour. A colourless glass must still shade the page a whisper or
       it stops existing; at slider 0 both bars vanish entirely. The theme
       colour is probed only to pick the axis, never painted. */
    /* The tint is a smoke on the theme's OWN axis: near-black glass on a dark
       theme, near-WHITE glass on a light one. It cannot be a fixed colour — the
       dock's own ink is dark on a light theme, so a dark tint there would hide
       the very labels the bar exists to show (verified: at 72% smoke the Ping /
       Calls / TV labels went unreadable). The material follows the theme; the
       colour is never painted from the page behind it. */
    let _gR = 8, _gG = 11, _gB = 20, _light = false;
    try {
      const m = oneDockGlass(chromeA).match(/rgba\((\d+),\s*(\d+),\s*(\d+)/);
      if (m && ((+m[1]) + (+m[2]) + (+m[3])) / 3 > 140) { _gR = 250; _gG = 251; _gB = 253; _light = true; }
    } catch (e) {}
    /* ── THE MATERIAL, not just the tint ────────────────────────────────────
       A flat translucent fill reads as cling film. Glass reads as glass because
       of its LIGHT: a bright bevel along the top edge (--one-glass-spec), a
       shade gathering at the bottom (--one-glass-inner), and a hairline rim
       that separates it from the page (--one-glass-edge). All three follow the
       theme's own axis — on a near-white fill a white rim would vanish, so the
       rim is the page's hairline while the bevel stays bright. Painted, never
       filtered: no backdrop blur anywhere, so scrolling still cannot flicker. */
    root.style.setProperty('--one-glass-spec', _light ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.30)');
    root.style.setProperty('--one-glass-inner', _light ? 'rgba(3,7,20,0.10)' : 'rgba(0,0,0,0.42)');
    root.style.setProperty('--one-glass-edge', _light ? 'rgba(15,18,40,0.16)' : 'rgba(255,255,255,0.22)');
    const chrome = 'rgba(' + _gR + ',' + _gG + ',' + _gB + ',' + chromeA + ')';
    root.style.setProperty('--one-glass', String(Math.round(p)));
    root.style.setProperty('--one-glass-a', a.toFixed(3));
    root.style.setProperty('--one-glass-chrome', chrome);
    root.style.setProperty('--one-glass-dock', 'rgba(' + _gR + ',' + _gG + ',' + _gB + ',' + dockA + ')');
    /* The header veil takes the SAME theme axis as the dock (near-white on a
       light theme, near-black on a dark one) — painting it from a fixed dark
       colour is what made a light theme wear a grey band across its top. */
    root.style.setProperty('--one-glass-hdr', 'rgba(' + _gR + ',' + _gG + ',' + _gB + ',' + hdrA + ')');
    /* The capsules take the dock's own opacity: a control's glass should be the
       SAME glass as the bar at the other end of the screen. Published here, not
       hard-coded, so the transparency slider stays the single owner of how
       see-through the top panel is. */
    root.style.setProperty('--one-glass-cap', 'rgba(' + _gR + ',' + _gG + ',' + _gB + ',' + capA + ')');
    root.style.setProperty('--one-glass-bar', 'rgba(8,11,20,' + (a * 0.88).toFixed(3) + ')');
    root.style.setProperty('--one-panel', 'rgba(15,20,34,' + (a * 0.94).toFixed(3) + ')');
    try { document.body.classList.toggle('one-glass-clear', p <= 3); } catch (e) {}
    return Math.round(p);
  }
  /* A theme switch rewrites --dock-glass under us; when it really changed, the
     dock's own colour is recomputed. The guard (only a CHANGED base re-applies)
     is what keeps this from looping on its own attribute writes. */
  let _glassThemeWatch = false;
  function oneGlassWatchTheme() {
    if (_glassThemeWatch || !window.MutationObserver) return;
    _glassThemeWatch = true;
    try {
      new MutationObserver(function () {
        let now = '';
        try { now = (getComputedStyle(document.documentElement).getPropertyValue('--dock-glass') || '').trim(); } catch (e) {}
        if (now && now !== _dockBase) { try { oneGlassApply(); } catch (e) {} }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });
    } catch (e) {}
  }
  function oneGlassSet(pct) {
    const p = Math.round(Math.max(0, Math.min(100, Number(pct) || 0)));
    try { ONE_STORE.setItem(GLASS_KEY, String(p)); ONE_STORE.setItem(ACCOUNT_GLASS_KEY, String(p)); } catch (e) {}
    oneGlassApply(p);
    return p;
  }
  window.oneGlassApply = oneGlassApply;
  window.oneGlassSet = oneGlassSet;
  window.oneGlassPct = oneGlassPct;
  window.oneGlassTest = {
    migrate: migrateGlassPreference,
    read: oneGlassPct,
    defaults: function () { return { key: GLASS_KEY, value: ONE_GLASS_DEFAULT }; }
  };

  /* Settings → Appearance. Injected when the settings screen paints, so it does
     not matter which renderer drew it or how it was reached. */
  function oneGlassSettingsCard() {
    const p = Math.round(oneGlassPct());
    return '<h4 style="font-size:14px;font-weight:600;margin-bottom:4px">🫧 Transparency</h4>' +
      /* Label describes the opacity control in direct terms. */
      '<div style="font-size:11px;color:var(--text3);margin-bottom:10px">How transparent the header, dock, sheets and panels are. <b>50%</b> opacity is the default. Saved to your account.</div>' +
      '<input id="oneGlassRange" type="range" min="0" max="100" step="1" value="' + p + '" style="width:100%;accent-color:var(--accent,#16C79A)" ' +
        'oninput="oneGlassSet(this.value);var v=document.getElementById(\'oneGlassVal\');if(v)v.textContent=this.value+\'%\'">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">' +
        '<span style="font-size:10.5px;color:var(--text3)">Thin glass</span>' +
        '<b id="oneGlassVal" style="font-size:12.5px">' + p + '%</b>' +
        '<span style="font-size:10.5px;color:var(--text3)">Glassy</span></div>';
  }
  let _glassWatch = null;
  function oneGlassBoot() {
    migrateGlassPreference();
    oneGlassApply();
    oneGlassWatchTheme();
    if (_glassWatch) return;
    const inject = function () {
      const anchor = document.getElementById('stPrivacy') || document.getElementById('stStyle') || document.getElementById('stTheme');
      if (!anchor || !anchor.parentNode) return false;
      if (document.getElementById('stGlass')) return true;
      const card = document.createElement('div');
      card.className = 'card';
      card.id = 'stGlass';
      card.style.marginBottom = '12px';
      card.innerHTML = oneGlassSettingsCard();
      anchor.parentNode.insertBefore(card, anchor);
      oneGlassApply();
      return true;
    };
    let queued = false;
    _glassWatch = new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; try { inject(); } catch (e) {} });
    });
    try { _glassWatch.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    inject();
  }
  window.oneGlassBoot = oneGlassBoot;

  /* ------------------------------------------------- the floating header ---
   * The header strip lifts out of the layout so the page can scroll BEHIND the
   * two glass capsules (a transparent bar over a page that never passes behind
   * it is just a white slab). The scroller then has to be given the bar's
   * height back — measured, never guessed: a notch inset, a wrapped capsule or
   * a longer title all change it, and a hard-coded 56 leaves every screen 4px
   * off under the glass on the devices that have a taller strip. */
  let _hdrH = 0;
  function oneHeaderMeasure() {
    try {
      const h = document.querySelector('header.top');
      if (!h) return;
      const px = Math.round(h.getBoundingClientRect().height);
      if (px > 0 && px !== _hdrH) {
        _hdrH = px;
        document.documentElement.style.setProperty('--one-hdr-h', px + 'px');
      }
    } catch (e) {}
  }
  let _hdrWatch = false;
  function oneHeaderBoot() {
    oneHeaderMeasure();
    if (_hdrWatch) return;
    _hdrWatch = true;
    try { window.addEventListener('resize', oneHeaderMeasure, { passive: true }); } catch (e) {}
    try { window.addEventListener('orientationchange', oneHeaderMeasure, { passive: true }); } catch (e) {}
    // A screen can restyle the header (a longer title, a hidden bell), so the
    // measurement follows the header itself rather than a one-off read.
    try {
      if (window.ResizeObserver) {
        const h = document.querySelector('header.top');
        if (h) new ResizeObserver(oneHeaderMeasure).observe(h);
      }
    } catch (e) {}
    setTimeout(oneHeaderMeasure, 400);
    setTimeout(oneHeaderMeasure, 1500);
  }
  window.oneHeaderBoot = oneHeaderBoot;

  /* ------------------------------------------------- the bottom clearance --
   * The dock is welded to the bottom edge, so the ONLY thing that can leave a
   * gap between the last thing on a page and the top of the dock is the
   * page's own bottom padding. Guess it too large (it was 96px against a 57px
   * dock) and every page ends with a band of empty background the height of the
   * difference — the "gap above the dock" that was being reported on the profile
   * page. Guess it too small and the last card hides under the bar.
   *
   * So it is MEASURED, never guessed: the dock's own height, published as
   * --one-dock-h and consumed as the scroller's padding-bottom. One number,
   * always exactly the panel's height, so the page bottom and the dock top meet
   * with nothing between them. */
  let _dockH = 0, _dockWatch = false;
  function oneDockMeasure() {
    try {
      const d = document.getElementById('mTabbar');
      const p = (d && (d.querySelector('.dock-glass') || d)) || null;
      if (!p) return;
      /* ── NEVER measure a dock that is not on the screen ───────────────────
         A bar that is display:none, hidden, or mid-rebuild has NO box at all:
         getBoundingClientRect() answers {0,0,0,0}, so `innerHeight - bottom`
         becomes the whole height of the screen and the page is handed
         padding-bottom:844px — a screen-tall band of empty background under
         every page that never goes away. That is the "solid plain gap like a
         panel" that appears the moment the dock is momentarily absent (which
         is exactly what opening the menu does: it re-renders the dock's avatar
         and swaps the button), and it stays because nothing re-measures after.
         Measuring ONLY a dock that is really laid out is the whole cure. */
      const dcs = getComputedStyle(d);
      if (dcs.display === 'none' || dcs.visibility === 'hidden') return;
      const panel = p.getBoundingClientRect();
      if (panel.height < 1) return;
      /* Chat's full-screen header is hidden; its dock is still present for
         navigation, but the page's ordinary content scroller must not reserve
         dock height while the composer itself sits above that dock. */
      if (document.body.classList.contains('chat-open')) return;
      /* ── AND NEVER read the daylight off the viewport ────────────────────
         The clearance is EVERYTHING the dock occupies at the bottom: its own
         height PLUS the daylight it floats above the floor. That daylight is
         `--one-dock-gap` — the very value the bar's own `bottom` is set from —
         so read THAT, never `innerHeight - rect.bottom`: the viewport height
         moves while a URL bar, a keyboard or the menu sheet animates, and a
         reading caught mid-animation became a permanent band on the page.
         A CSS value cannot move behind our back. */
      const daylight = Math.max(0, parseFloat(dcs.bottom) || 0);
      const lift = Math.max(0, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--onex-lift')) || 0);
      const px = Math.round(panel.height) + Math.max(0, Math.round(daylight - lift));
      /* ── AND NEVER PUBLISH A CLEARANCE NO DOCK COULD NEED ─────────────────
         A clamp is the last line of defence. Everything above refuses the
         obvious bad readings, but a dock caught mid-rebuild, mid-rotation or
         behind a stale viewport can still hand back a box that is taller than
         the whole panel should ever be. No bottom dock is ever 40% of the
         screen (that would be ~340px on an iPhone): a value that large is a
         measurement fault, not a layout, and publishing it paints the
         screen-tall band of empty background under every page that has been
         reported again and again. Refusing it leaves the last good value (or
         the 56px fallback in CSS) in place — a dock that is a few pixels off
         for one frame is invisible; a band is not. */
      const cap = Math.max(120, Math.round((window.innerHeight || 800) * 0.4));
      if (px > 0 && px <= cap && px !== _dockH) {
        _dockH = px;
        document.documentElement.style.setProperty('--one-dock-h', px + 'px');
        document.documentElement.style.setProperty('--onex-dock-h', px + 'px');
      }
    } catch (e) {}
  }
  /* ── MENU STATE HYGIENE ────────────────────────────────────────────────
     The menu sheet is opened by togSide(), which remembers TWO things beyond
     the sheet's own class: `body.side-open` (it keeps the dock visible under
     the sheet) and `overflow:hidden` on <html> (so the page behind the sheet
     cannot scroll). Every close path has to undo BOTH — and that is where it
     broke. `show()` and the popstate handler only removed `.open` / `.on` from
     the sheet itself, so navigating from the menu (menu → Settings → back to
     the dashboard) left `body.side-open` and `html{overflow:hidden}` set for
     the REST OF THE SESSION. A frozen root scroll plus a dock forced visible
     is exactly the kind of stuck state that reads on a phone as a band under
     the dock or under the menu avatar, and it survives every navigation, so
     it looks like "it never got fixed".
     Rather than patch each close path in the inlined core, one invariant is
     enforced here: if the sheet is NOT open, the two flags it owns must not be
     set either. This is idempotent, cheap, and heals a leak from ANY path.
     The modal (#mBg) drives `document.body.style.overflow`, never the root, so
     clearing the root here can never interfere with an open sheet or modal. */
  function oneMenuStateHygiene() {
    try {
      const side = document.getElementById('side');
      if (side && !side.classList.contains('open')) {
        if (document.body.classList.contains('side-open')) document.body.classList.remove('side-open');
        if (document.documentElement.style.overflow === 'hidden') document.documentElement.style.overflow = '';
      }
      /* ── THE UPDATE NOTICE OWNS A PADDING CLASS TOO ──────────────────────
         While the strip is on screen it holds body.one-update-open, which pads
         the page's bottom by 120px so the strip cannot cover the last card. If
         the strip is gone — dismissed, or gone because its own update reloaded
         the page — and the class stays, the padding stays with it, and the page
         ends in a band of empty background at the bottom: the same "solid gap
         at the bottom" the sheet flags used to leave, from the other owner.
         Same invariant, applied to the second owner: no strip in the DOM means
         the class the strip owns must not be set either. */
      if (!document.getElementById('one-update-panel') && document.body.classList.contains('one-update-open')) {
        document.body.classList.remove('one-update-open');
      }
    } catch (e) {}
  }
  window.oneMenuStateHygiene = oneMenuStateHygiene;
  /* ── THE LAST THING ON A SCREEN ENDS AT THE DOCK ────────────────────────
     A page's trailing margin-bottom is invisible while you scroll and becomes
     a blank strip the moment the scroller bottoms out: the ONE Learn grid
     leaves 14px under its last card, the ONE TV shelf 18px. That strip is the
     "space between the dock and the page" — the clearance (#C's padding) is
     already exactly the dock's own box, so the trailing margin is the one
     remaining owner of that band.

     It is trimmed down the LAST-CHILD CHAIN — the last element of the last
     element of the page — which by definition has nothing after it, so no
     spacing between two visible things can change. Runs again on every
     render: the shell replaces #C's children per screen. */
  function oneTrimBottom() {
    try {
      const C = document.getElementById('C');
      if (!C) return;
      let el = C.lastElementChild, guard = 0;
      while (el && guard++ < 12) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none') break;
        if ((parseFloat(cs.marginBottom) || 0) > 0) el.style.marginBottom = '0px';
        let kid = null;
        for (let i = el.children.length - 1; i >= 0; i--) {
          const k = el.children[i], ks = getComputedStyle(k);
          if (ks.display === 'none' || ks.position === 'absolute' || ks.position === 'fixed') continue;
          kid = k;
          break;
        }
        el = kid;
      }
    } catch (e) {}
  }
  window.oneTrimBottom = oneTrimBottom;

  function oneShellSettle() { oneMenuStateHygiene(); oneTrimBottom(); oneDockMeasure(); }
  function oneDockBoot() {
    oneMenuStateHygiene();
    oneTrimBottom();
    oneDockMeasure();
    try { window.addEventListener('resize', oneDockMeasure, { passive: true }); } catch (e) {}
    try { window.addEventListener('orientationchange', oneDockMeasure, { passive: true }); } catch (e) {}
    /* Every landing that can leave the shell half-closed re-asserts it: the
       hash changes on every screen switch, pageshow fires when iOS restores a
       page from its back/forward cache (where it can hand back whatever inline
       state was frozen), and popstate is the menu's own back gesture. */
    try { window.addEventListener('hashchange', oneShellSettle, { passive: true }); } catch (e) {}
    try { window.addEventListener('pageshow', oneShellSettle, { passive: true }); } catch (e) {}
    try { window.addEventListener('popstate', oneShellSettle, { passive: true }); } catch (e) {}
    try { document.addEventListener('visibilitychange', oneShellSettle, { passive: true }); } catch (e) {}
    try { setInterval(oneMenuStateHygiene, 1500); } catch (e) {}
    try {
      if (window.ResizeObserver) {
        const d = document.getElementById('mTabbar');
        const p = d && (d.querySelector('.dock-glass') || d);
        if (p) new ResizeObserver(oneDockMeasure).observe(p);
      }
    } catch (e) {}
    /* The dock is built by the section module, which on a signed-in load can
       arrive long AFTER boot. A one-off measurement taken before it exists
       would leave the page clearing 57px against a panel that is 91px tall on a
       notched phone — the gap, back. So the measurement also watches for the
       dock turning up, and re-reads whenever it does. */
    if (!_dockWatch) {
      _dockWatch = true;
      try {
        let queued = false;
        const obs = new MutationObserver(function () {
          if (queued) return;
          queued = true;
          requestAnimationFrame(function () { queued = false; oneMenuStateHygiene(); oneTrimBottom(); oneDockMeasure(); });
        });
        obs.observe(document.body, { childList: true, subtree: true });
      } catch (e) {}
    }
    setTimeout(oneDockMeasure, 400);
    setTimeout(oneTrimBottom, 400);
    setTimeout(oneTrimBottom, 1500);
    setTimeout(oneDockMeasure, 1500);
    setTimeout(oneDockMeasure, 4000);
  }
  window.oneDockBoot = oneDockBoot;
  window.oneDockMeasure = oneDockMeasure;

  /* ------------------------------------------------- SETTINGS → EMAIL ------
   * Outbound mail leaves through a queue that an offsite sender drains, so
   * "we emailed you a code" is a promise, not a delivery. This card shows the
   * queue's own verdict — the latest row of each kind — so a rejected code
   * email, or a sender that quietly stopped draining the queue, is visible
   * where the user already looks instead of vanishing into an empty inbox. */
  function oneMailEsc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function oneMailAgo(m) {
    if (m === null || m === undefined || isNaN(m)) return '';
    if (m < 1) return 'just now';
    if (m < 60) return m + 'm ago';
    if (m < 1440) return Math.round(m / 60) + 'h ago';
    return Math.round(m / 1440) + 'd ago';
  }
  /* A backlog age has to read as an age: 23922 minutes is a month, and a chip
     that prints raw minutes hides exactly the failure it exists to show. */
  function oneMailDur(m) {
    if (m === null || m === undefined || isNaN(m)) return '';
    if (m < 60) return m + 'm';
    if (m < 1440) return Math.round(m / 60) + 'h';
    return Math.round(m / 1440) + 'd';
  }
  /* A rejection older than a day is history, not a live fault. The reaper closes
     those rows with a reason, and printing them in the same voice as a fresh
     rejection is how a healthy relay reads as a broken one — which is exactly
     what happened: 57 rows of closed history made the chip say "Delivery
     failing" minutes after a real code landed. */
  function oneMailKindLine(k) {
    const stale = k.status === 'failed' && (k.mins === null || k.mins === undefined || k.mins >= 1440);
    const tone = k.status === 'sent' ? 'var(--green,#067A45)' : (k.status === 'failed' ? (stale ? 'var(--text3,#8B93A7)' : 'var(--red,#E21836)') : 'var(--orange,#FFB300)');
    const mark = k.status === 'sent' ? '✓' : (k.status === 'failed' ? '✗' : '…');
    const word = k.status === 'sent' ? 'delivered' : (k.status === 'failed' ? (stale ? 'closed' : 'rejected') : 'queued');
    const ago = oneMailAgo(k.mins);
    return '<div style="display:flex;gap:8px;align-items:flex-start;margin-top:7px">' +
      '<span style="color:' + tone + ';font-weight:800;flex-shrink:0">' + mark + '</span>' +
      '<span style="flex:1;min-width:0"><b>' + oneMailEsc(k.kind) + '</b> — ' + word + (ago ? ' ' + ago : '') +
      (k.attempts ? ' · ' + k.attempts + ' attempt' + (k.attempts === 1 ? '' : 's') : '') +
      (k.error ? '<br><span style="color:var(--text3);word-break:break-word">' + oneMailEsc(k.error) + '</span>' : '') +
      '</span></div>';
  }
  function oneMailPaint(h) {
    const chip = document.getElementById('oneMailChip');
    if (!chip) return;
    const detail = document.getElementById('oneMailDetail');
    const dot = function (c) { return '<span style="width:9px;height:9px;border-radius:50%;background:' + c + ';display:inline-block;flex-shrink:0"></span>'; };
    if (!h || h.ok === false) {
      chip.innerHTML = dot('var(--text3,#8B93A7)') + '<span>Mail status unavailable' + (h && h.note ? ' — ' + oneMailEsc(h.note) : '') + '</span>';
      if (detail) detail.innerHTML = '';
      return;
    }
    const kinds = h.kinds || [];
    /* "Rejected" may only describe the last 24 hours. A kind whose latest row
       failed three days ago is not a rejection "in 24h" — it is closed history,
       and the old count (every kind that had ever failed) is what let a chip
       with one stale row claim four rejections in a window that had one. */
    const isFresh = function (k) { return k.mins !== null && k.mins !== undefined && k.mins < 1440; };
    const fresh = kinds.filter(function (k) { return k.status === 'failed' && isFresh(k); });
    const stale = kinds.filter(function (k) { return k.status === 'failed' && !isFresh(k); });
    const stuck = h.pending > 0 && h.oldestPendingMins !== null && h.oldestPendingMins >= 10;
    /* Six hours of un-drained queue is not a busy sender, it is a stopped one:
       that is the state behind "I never got the code" and it reads red. */
    const stalled = h.pending > 0 && h.oldestPendingMins !== null && h.oldestPendingMins >= 360;
    let tone, text;
    if (stalled) {
      tone = 'var(--red,#E21836)';
      text = 'Sender stalled — ' + h.pending + ' queued, oldest ' + oneMailDur(h.oldestPendingMins);
    } else if (h.failed24h > 0 || fresh.length) {
      tone = 'var(--red,#E21836)';
      const n = h.failed24h > 0 ? h.failed24h : fresh.length;
      text = 'Delivery failing — ' + n + ' rejected in 24h' + (fresh.length && fresh[0].kind ? ' (' + oneMailEsc(fresh[0].kind) + ')' : '');
    } else if (stuck) {
      tone = 'var(--orange,#FFB300)';
      text = h.pending + ' queued — oldest ' + oneMailDur(h.oldestPendingMins);
    } else if (h.pending > 0) {
      tone = 'var(--accent,#0A50B4)';
      text = 'Sending — ' + h.pending + ' in the queue';
    } else {
      tone = 'var(--green,#067A45)';
      text = (h.lastSentMins === null || h.lastSentMins === undefined) ? 'No mail sent yet' : 'Mail healthy — last email sent ' + oneMailAgo(h.lastSentMins);
      // Green must not silently hide a failure count: say that the older a row
      // gets, the less it says about now.
      if (stale.length) text += ' · ' + stale.length + ' older rejection' + (stale.length === 1 ? '' : 's') + ' closed';
    }
    chip.innerHTML = dot(tone) + '<span>' + text + '</span>';
    if (detail) {
      detail.innerHTML = '<div style="color:var(--text3)">' + (h.pending || 0) + ' waiting' + (h.oldestPendingMins !== null && h.oldestPendingMins !== undefined ? ' (oldest ' + oneMailDur(h.oldestPendingMins) + ')' : '') + ' · ' + (h.sent24h || 0) + ' delivered / ' + (h.failed24h || 0) + ' rejected in 24h · ' + (h.scope === 'relay' ? 'whole relay' : 'this account') + '</div>' +
        (kinds.length ? kinds.map(oneMailKindLine).join('') : '<div style="margin-top:7px;color:var(--text3)">No email has been queued yet.</div>');
    }
  }
  function oneMailHealthRefresh() {
    try {
      const chip = document.getElementById('oneMailChip');
      if (chip) chip.innerHTML = '<span style="opacity:.7">Checking…</span>';
      if (!window.apiFetch) throw new Error('apiFetch missing');
      window.apiFetch('/mail/health', { timeout: 9000 }).then(function (h) {
        oneMailPaint(h);
      })["catch"](function () {
        oneMailPaint({ ok: false, note: 'the app could not read it' });
      });
    } catch (e) {
      oneMailPaint({ ok: false, note: 'the app could not read it' });
    }
  }
  window.oneMailHealthRefresh = oneMailHealthRefresh;
  function oneMailSettingsCard() {
    return '<h4 style="font-size:14px;font-weight:600;margin-bottom:4px">📬 Email delivery</h4>' +
      '<div style="font-size:11px;color:var(--text3);margin-bottom:10px">Live verdict from the ONE mail queue — the last verification email of each kind, and whether the offsite sender is keeping up.</div>' +
      '<div id="oneMailChip" style="display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700"><span style="width:9px;height:9px;border-radius:50%;background:var(--text3,#8B93A7);display:inline-block;flex-shrink:0"></span><span>Checking…</span></div>' +
      '<div id="oneMailDetail" style="margin-top:10px;font-size:11px;color:var(--text2);line-height:1.6"></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn btn-sm btn-outline" onclick="oneMailHealthRefresh()">↻ Re-check</button></div>';
  }
  function oneMailHealthBoot() {
    if (window.__oneMailWatch) return;
    const inject = function () {
      const anchor = document.getElementById('stGlass') || document.getElementById('stPrivacy') || document.getElementById('stStyle') || document.getElementById('stTheme');
      if (!anchor || !anchor.parentNode) return false;
      if (document.getElementById('oneMailCard')) return true;
      const card = document.createElement('div');
      card.className = 'card';
      card.id = 'oneMailCard';
      card.style.marginBottom = '12px';
      card.innerHTML = oneMailSettingsCard();
      anchor.parentNode.insertBefore(card, anchor);
      oneMailHealthRefresh();
      return true;
    };
    let queued = false;
    const obs = new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; try { inject(); } catch (e) {} });
    });
    try { obs.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    window.__oneMailWatch = obs;
    inject();
  }
  window.oneMailHealthBoot = oneMailHealthBoot;

  /* ------------------------------------------------- BUILD & LAYOUT CHECK --
   * Every fault this pass closes — a band under the dock, a gap under the menu
   * avatar, a soft top edge — is one that only ever showed on a REAL handset,
   * and could never be reproduced in a desktop preview (which has no notch
   * inset and a different device pixel ratio). That is exactly what made "did it
   * actually change on my iPhone?" unanswerable from the outside: the page
   * measured 0 everywhere it could be checked and could still look wrong in the
   * hand. So the page now measures ITSELF and prints the result where the owner
   * already looks — Settings — together with the exact build it is running. If a
   * number is wrong on the phone, the number IS the bug report. */
  let _diagSeen = { avatarGap: null, maxClearance: 0, maxPagePad: 0, maxDaylight: 0 };
  function oneDiagAttr(n) {
    try { const m = document.querySelector('meta[name="' + n + '"]'); return m ? (m.getAttribute('content') || '') : ''; } catch (e) { return ''; }
  }
  function oneDiagRead() {
    const vh = Math.round(window.innerHeight || 0);
    const out = { vh: vh, version: oneDiagAttr('one-version') || '?', build: (oneDiagAttr('one-build') || '').slice(0, 10) || '?' };
    try {
      const d = document.getElementById('mTabbar');
      const g = d && (d.querySelector('.dock-glass') || d);
      if (d && g) {
        const dcs = getComputedStyle(d);
        out.dockShown = dcs.display !== 'none' && dcs.visibility !== 'hidden';
        out.daylight = Math.max(0, Math.round(parseFloat(dcs.bottom) || 0));
        const box = g.getBoundingClientRect();
        out.dockH = Math.round(box.height);
      }
      out.clearance = Math.round(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--one-dock-h')) || 0);
      const c = document.querySelector('.content');
      out.pagePad = c ? Math.round(parseFloat(getComputedStyle(c).paddingBottom) || 0) : null;
      out.sideOpen = document.body.classList.contains('side-open');
    } catch (e) {}
    try {
      const p = document.createElement('div');
      p.style.cssText = 'position:fixed;bottom:0;left:0;width:0;height:env(safe-area-inset-bottom,0px);pointer-events:none;visibility:hidden';
      document.body.appendChild(p);
      out.safeBottom = Math.max(0, Math.round(p.getBoundingClientRect().height || 0));
      p.remove();
    } catch (e) { out.safeBottom = 0; }
    try {
      const h = document.querySelector('header.top');
      if (h) {
        const hcs = getComputedStyle(h);
        out.hdrLine = Math.round(parseFloat(hcs.borderBottomWidth) || 0);
        out.hdrAlpha = 1;
        const m = String(hcs.backgroundColor || '').match(/rgba?\(([^)]+)\)/);
        if (m) { const p = m[1].split(/[,\s\/]+/).filter(Boolean); out.hdrAlpha = p.length >= 4 ? parseFloat(p[3]) : 1; }
        if (hcs.backgroundColor === 'transparent') out.hdrAlpha = 0;
        let soft = 0;
        h.querySelectorAll('.top-grp *').forEach(function (el) {
          const cs = getComputedStyle(el);
          if (cs.boxShadow !== 'none' || (cs.filter && cs.filter !== 'none') || (cs.backdropFilter && cs.backdropFilter !== 'none')) soft++;
        });
        out.hdrSoft = soft;
      }
    } catch (e) {}
    try {
      const side = document.getElementById('side');
      const av = side && side.classList.contains('open') && side.querySelector('.side-av');
      if (av) { const box = av.getBoundingClientRect(); if (box.height > 0) out.avatarGap = Math.round(vh - box.bottom); }
    } catch (e) {}
    return out;
  }
  function oneDiagSample() {
    const r = oneDiagRead();
    /* The avatar gap is only measurable WHILE the drawer is open, so it is kept
       rather than re-read: the moment the user opens the menu, this card is
       behind the sheet. The maxima catch a fault that flashes by on a screen
       change and is gone again by the time the card is looked at. */
    if (r.avatarGap !== undefined) _diagSeen.avatarGap = r.avatarGap;
    if (r.clearance) _diagSeen.maxClearance = Math.max(_diagSeen.maxClearance, r.clearance);
    if (r.pagePad) _diagSeen.maxPagePad = Math.max(_diagSeen.maxPagePad, r.pagePad);
    if (r.daylight) _diagSeen.maxDaylight = Math.max(_diagSeen.maxDaylight, r.daylight);
    return r;
  }
  function oneDiagRow(label, value, ok, note) {
    const tone = ok === true ? 'var(--green,#067A45)' : (ok === false ? 'var(--red,#E21836)' : 'var(--text2)');
    const mark = ok === true ? '\u2713' : (ok === false ? '\u2717' : '\u2022');
    return '<div style="display:flex;gap:8px;align-items:baseline;margin-top:5px;font-size:11.5px">' +
      '<span style="color:' + tone + ';font-weight:800;flex-shrink:0;width:12px">' + mark + '</span>' +
      '<span style="flex:1;min-width:0;color:var(--text2)">' + label + (note ? ' <span style="color:var(--text3)">' + note + '</span>' : '') + '</span>' +
      '<b style="color:' + tone + ';white-space:nowrap">' + value + '</b></div>';
  }
  function oneDiagBody() {
    const r = oneDiagSample();
    /* The same clamp oneDockMeasure guards itself with: no bottom dock is ever
       40% of the screen, so a page padding that large is the screen-tall band
       reported over and over, not a layout. */
    const cap = Math.max(120, Math.round((r.vh || 800) * 0.4));
    const avatarOk = _diagSeen.avatarGap === null ? null : (_diagSeen.avatarGap <= 1);
    const clearanceOk = r.clearance > 0 && r.clearance <= cap;
    const padOk = r.pagePad !== null && r.pagePad <= cap && Math.abs(r.pagePad - r.clearance) <= 2;
    let html = '<div style="font-size:11.5px;color:var(--text2);line-height:1.6">Running <b>' + r.version + '</b> · build <b>' + r.build + '</b>. Every number below is measured live on THIS device.</div>';
    html += '<div style="margin-top:9px;font-size:10.5px;letter-spacing:.08em;color:var(--text3);font-weight:800">BOTTOM DOCK</div>' +
      oneDiagRow('Dock on screen', (r.dockShown ? r.dockH + 'px tall' : 'not shown'), r.dockShown === true) +
      oneDiagRow('Daylight under the dock', (r.daylight || 0) + 'px', (r.daylight || 0) <= Math.max(1, r.safeBottom || 0), '(0px — flush with screen edge)') +
      oneDiagRow('Page clearance', r.clearance + 'px', clearanceOk, '(--one-dock-h)') +
      oneDiagRow('Page bottom padding', (r.pagePad === null ? 'n/a' : r.pagePad + 'px'), padOk, 'must equal the clearance');
    html += '<div style="margin-top:11px;font-size:10.5px;letter-spacing:.08em;color:var(--text3);font-weight:800">TOP PANEL</div>' +
      oneDiagRow('Line under the bar', (r.hdrLine || 0) + 'px', (r.hdrLine || 0) === 0) +
      oneDiagRow('Bar fill', ((r.hdrAlpha || 0) === 0 ? 'fully transparent' : Math.round((r.hdrAlpha || 0) * 100) + '% opaque'), (r.hdrAlpha || 0) === 0) +
      oneDiagRow('Blur / shadow on top items', String(r.hdrSoft || 0), (r.hdrSoft || 0) === 0);
    html += '<div style="margin-top:11px;font-size:10.5px;letter-spacing:.08em;color:var(--text3);font-weight:800">MENU AVATAR</div>' +
      oneDiagRow('Gap below the avatar', (_diagSeen.avatarGap === null ? '—' : _diagSeen.avatarGap + 'px'), avatarOk,
        (_diagSeen.avatarGap === null ? '(open the menu once to record it)' : '(0 is correct)'));
    html += '<div style="margin-top:11px;font-size:10.5px;color:var(--text3);line-height:1.6">Worst seen this session — clearance ' + _diagSeen.maxClearance + 'px · padding ' + _diagSeen.maxPagePad + 'px · daylight ' + _diagSeen.maxDaylight + 'px' + (r.sideOpen ? ' · menu open' : '') + '</div>';
    return html;
  }
  function oneDiagPaint() {
    const el = document.getElementById('oneDiagBody');
    if (!el) return;
    try { el.innerHTML = oneDiagBody(); } catch (e) {}
  }
  window.oneDiagRefresh = oneDiagPaint;
  function oneDiagSettingsCard() {
    return '<h4 id="oneDiagTitle" style="font-size:14px;font-weight:600;margin-bottom:4px">\uD83E\uDDEA Build &amp; layout check</h4>' +
      '<div style="font-size:11px;color:var(--text3);margin-bottom:6px">Confirm what this phone is really running, and that the dock, the page bottom and the menu avatar have no gaps. Updates live as you use the app.</div>' +
      '<div id="oneDiagBody"></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn btn-sm btn-outline" onclick="oneDiagRefresh()">\u21BB Re-check</button></div>';
  }
  function oneDiagBoot() {
    if (!window.__oneDiagWatch) {
      const inject = function () {
        const anchor = document.getElementById('oneMailCard') || document.getElementById('stGlass') || document.getElementById('stPrivacy') || document.getElementById('stStyle') || document.getElementById('stTheme');
        if (!anchor || !anchor.parentNode) return false;
        if (document.getElementById('oneDiagCard')) return true;
        const card = document.createElement('div');
        card.className = 'card';
        card.id = 'oneDiagCard';
        card.style.marginBottom = '12px';
        card.innerHTML = oneDiagSettingsCard();
        anchor.parentNode.insertBefore(card, anchor);
        oneDiagPaint();
        return true;
      };
      let queued = false;
      const obs = new MutationObserver(function () {
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () { queued = false; try { inject(); } catch (e) {} });
      });
      try { obs.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
      window.__oneDiagWatch = obs;
      inject();
    }
    /* The sampler runs whether or not the card is on screen: the menu avatar
       can only be read while the drawer is open, and the card is behind it
       then — so the reading is taken on a timer and kept, never read only when
       the card happens to be looked at. */
    if (!window.__oneDiagTimer) {
      window.__oneDiagTimer = setInterval(function () { try { oneDiagSample(); oneDiagPaint(); } catch (e) {} }, 700);
    }
  }
  window.oneDiagBoot = oneDiagBoot;

  /* ------------------------------------------------- DEVICE DIAGNOSTICS ----
   * The Settings card prints the dock, the header and the avatar — but the two
   * faults that kept surviving every fix were the ones only a REAL handset can
   * see: env(safe-area-inset-*) reads 0 in every desktop preview and non-zero
   * only under a notch, and 100dvh answers differently in iOS Safari and in the
   * installed app than innerHeight does. The page could measure clean everywhere
   * it can be reached and still band at the bottom in the hand.
   * So there is a second, HIDDEN readout: a small panel that floats above ANY
   * screen (the fault may be on the menu, on Settings, anywhere) and prints the
   * phone's own numbers — the safe-area insets as iOS actually serves them,
   * 100dvh / 100svh / 100vh against innerHeight, the dock's full box with its
   * real computed padding, the published --one-dock-h, the sheet geometry.
   * Summoned three ways — open the app with ?diag=1, tap the 🧪 Build & layout
   * check title three times in Settings, or call ONE_DIAG.toggle() — and it
   * re-opens by itself after a reload (sessionStorage), because the self-heal
   * reloads the page in the middle of a debugging session. A screenshot of this
   * panel IS the bug report: every number on it is measured on that phone. */
  function oneDiagInsets() {
    try {
      let p = document.getElementById('oneDiagProbe');
      if (!p) {
        p = document.createElement('div');
        p.id = 'oneDiagProbe';
        p.setAttribute('aria-hidden', 'true');
        (document.body || document.documentElement).appendChild(p);
      }
      p.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);';
      const cs = getComputedStyle(p);
      const n = function (k) { return Math.round(parseFloat(cs[k]) || 0); };
      return { top: n('paddingTop'), right: n('paddingRight'), bottom: n('paddingBottom'), left: n('paddingLeft') };
    } catch (e) { return { top: 0, right: 0, bottom: 0, left: 0 }; }
  }
  function oneDiagVh() {
    try {
      let p = document.getElementById('oneDiagProbeVh');
      if (!p) {
        p = document.createElement('div');
        p.id = 'oneDiagProbeVh';
        p.setAttribute('aria-hidden', 'true');
        (document.body || document.documentElement).appendChild(p);
      }
      p.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;';
      const read = function (unit) { p.style.height = '100' + unit; return Math.round(p.getBoundingClientRect().height) || 0; };
      return { vh: read('vh'), dvh: read('dvh'), svh: read('svh') };
    } catch (e) { return { vh: 0, dvh: 0, svh: 0 }; }
  }
  function oneDiagDeep() {
    const r = {};
    try {
      r.insets = oneDiagInsets();
      const v = oneDiagVh();
      r.innerH = Math.round(window.innerHeight || 0);
      r.innerW = Math.round(window.innerWidth || 0);
      r.clientH = Math.round(document.documentElement.clientHeight || 0);
      r.vh100 = v.vh; r.dvh = v.dvh; r.svh = v.svh;
      r.vv = window.visualViewport ? { h: Math.round(window.visualViewport.height), top: Math.round(window.visualViewport.offsetTop) } : null;
      r.standalone = !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
      r.dpr = window.devicePixelRatio || 1;
      const mv = document.querySelector('meta[name="viewport"]');
      r.viewportFit = mv && /viewport-fit\s*=\s*cover/.test(mv.getAttribute('content') || '') ? 'cover' : 'MISSING';
      r.screen = Math.round(window.screen.width) + 'x' + Math.round(window.screen.height);
    } catch (e) {}
    try {
      const d = document.getElementById('mTabbar');
      const g = d && (d.querySelector('.dock-glass') || d);
      if (d && g) {
        const dcs = getComputedStyle(d);
        if (dcs.display !== 'none' && dcs.visibility !== 'hidden') {
          const gcs = getComputedStyle(g);
          const b = g.getBoundingClientRect();
          r.dock = {
            h: Math.round(b.height), top: Math.round(b.top), bottom: Math.round(b.bottom),
            gapBelow: Math.round((window.innerHeight || 0) - b.bottom),
            cssBottom: (parseFloat(dcs.bottom) || 0).toFixed(1) + 'px',
            padding: gcs.paddingTop + ' ' + gcs.paddingRight + ' ' + gcs.paddingBottom + ' ' + gcs.paddingLeft
          };
        } else r.dock = { hidden: true };
      }
      r.dockHVar = Math.round(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--one-dock-h')) || 0) || null;
      const side = document.getElementById('side');
      if (side) {
        r.sheet = { open: side.classList.contains('open'), h: Math.round(side.getBoundingClientRect().height), cssH: getComputedStyle(side).height };
      }
    } catch (e) {}
    try {
      const h = document.querySelector('header.top');
      if (h) {
        const hb = h.getBoundingClientRect();
        r.header = { h: Math.round(hb.height), top: Math.round(hb.top), padTop: getComputedStyle(h).paddingTop };
      }
    } catch (e) {}
    r.avatarGap = _diagSeen.avatarGap;
    r.version = oneDiagAttr('one-version') || '?';
    r.build = (oneDiagAttr('one-build') || '').slice(0, 10) || '?';
    return r;
  }
  function oneDiagOverlayBody() {
    const r = oneDiagDeep();
    const i = r.insets || { top: 0, right: 0, bottom: 0, left: 0 };
    let html = oneDiagRow('Running', r.version + ' \u00b7 ' + r.build, null) +
      oneDiagRow('Standalone app', r.standalone ? 'yes' : 'no', null) +
      oneDiagRow('viewport-fit', r.viewportFit || '?', r.viewportFit === 'cover') +
      oneDiagRow('Screen / DPR', (r.screen || '?') + ' @' + r.dpr, null);
    html += '<div style="margin-top:9px;font-size:9.5px;letter-spacing:.08em;color:var(--text3);font-weight:800">SAFE-AREA INSETS (this phone)</div>' +
      oneDiagRow('top', i.top + 'px', null) +
      oneDiagRow('bottom', i.bottom + 'px', null) +
      oneDiagRow('left / right', i.left + ' / ' + i.right + 'px', null);
    const dv = (r.dvh || 0) - (r.innerH || 0);
    html += '<div style="margin-top:9px;font-size:9.5px;letter-spacing:.08em;color:var(--text3);font-weight:800">VIEWPORT</div>' +
      oneDiagRow('innerHeight', r.innerH + 'px', null) +
      oneDiagRow('100dvh', r.dvh + 'px', null, dv !== 0 ? '(' + (dv > 0 ? '+' : '') + dv + ' vs innerHeight)' : '(= innerHeight)') +
      oneDiagRow('100svh / 100vh', r.svh + ' / ' + r.vh100 + 'px', null) +
      oneDiagRow('doc clientHeight', r.clientH + 'px', null) +
      (r.vv ? oneDiagRow('visualViewport', r.vv.h + 'px @' + r.vv.top, null) : '') +
      oneDiagRow('header.top', r.header ? r.header.h + 'px tall, pad-top ' + r.header.padTop : 'not found', null);
    html += '<div style="margin-top:9px;font-size:9.5px;letter-spacing:.08em;color:var(--text3);font-weight:800">DOCK</div>';
    if (r.dock && !r.dock.hidden) {
      html += oneDiagRow('panel height', r.dock.h + 'px', null) +
        oneDiagRow('panel padding', r.dock.padding, r.dock.padding === '4px 8px 4px 8px') +
        oneDiagRow('container bottom (daylight)', r.dock.cssBottom, null) +
        oneDiagRow('gap below panel', r.dock.gapBelow + 'px', r.dock.gapBelow === Math.round(parseFloat(r.dock.cssBottom))) +
        oneDiagRow('--one-dock-h', (r.dockHVar === null ? '\u2014' : r.dockHVar + 'px'), null);
    } else if (r.dock && r.dock.hidden) html += oneDiagRow('dock', 'hidden on this screen', null);
    else html += oneDiagRow('dock', 'not in DOM here', null);
    if (r.sheet) html += oneDiagRow('menu sheet', r.sheet.open ? ('open, ' + r.sheet.h + 'px (css ' + r.sheet.cssH + ')') : 'closed', null);
    if (r.avatarGap !== null && r.avatarGap !== undefined) html += oneDiagRow('avatar gap (menu)', r.avatarGap + 'px', r.avatarGap <= 1);
    return html;
  }
  let _diagOvTimer = null;
  function oneDiagOvPaint() {
    const b = document.getElementById('oneDiagOvBody');
    if (!b) return;
    try { b.innerHTML = oneDiagOverlayBody(); } catch (e) {}
  }
  function oneDiagShow() {
    let ov = document.getElementById('oneDiagOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'oneDiagOverlay';
      ov.style.cssText = 'position:fixed;z-index:2147483000;top:calc(env(safe-area-inset-top,0px) + 6px);left:6px;max-width:320px;max-height:min(72vh,560px);overflow:auto;-webkit-overflow-scrolling:touch;background:rgba(8,11,18,.9);color:#EAF0FA;border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:9px 12px 10px;box-shadow:0 10px 30px rgba(0,0,0,.5);font:10.5px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;';
      ov.innerHTML = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:2px"><b style="font-size:10px;letter-spacing:.1em">ONE \u00b7 DEVICE DIAGNOSTICS</b>' +
        '<span style="flex:1"></span><button id="oneDiagOvX" aria-label="Close diagnostics" style="appearance:none;border:1px solid rgba(255,255,255,.3);background:transparent;color:#EAF0FA;border-radius:8px;width:22px;height:22px;font:700 12px/1 inherit;cursor:pointer">\u2715</button></div>' +
        '<div id="oneDiagOvBody"></div>' +
        '<div style="margin-top:8px;color:var(--text3);font-size:9px;line-height:1.5">Live \u00b7 close with \u2715 \u00b7 summon: Settings \u2192 tap \uD83E\uDDEA title \u00d73, or ?diag=1</div>';
      (document.body || document.documentElement).appendChild(ov);
      const x = ov.querySelector('#oneDiagOvX');
      if (x) x.addEventListener('click', oneDiagHide);
    }
    ov.style.display = 'block';
    oneDiagOvPaint();
    try { sessionStorage.setItem('oneDiagOpen', '1'); } catch (e) {}
    if (!_diagOvTimer) _diagOvTimer = setInterval(oneDiagOvPaint, 1000);
  }
  function oneDiagHide() {
    const ov = document.getElementById('oneDiagOverlay');
    if (ov) ov.style.display = 'none';
    try { sessionStorage.removeItem('oneDiagOpen'); } catch (e) {}
    if (_diagOvTimer) { clearInterval(_diagOvTimer); _diagOvTimer = null; }
  }
  function oneDiagToggle() {
    const ov = document.getElementById('oneDiagOverlay');
    if (ov && ov.style.display !== 'none') oneDiagHide(); else oneDiagShow();
  }
  window.ONE_DIAG = { show: oneDiagShow, hide: oneDiagHide, toggle: oneDiagToggle, read: oneDiagDeep };
  /* Summon wiring, inside the boot so every extras pass re-asserts it (all of
     it idempotent): the url flag and the remembered open state, and a triple
     tap on the Settings card's own title — the one spot on the card that has
     no other function. */
  function oneDiagSummon() {
    try {
      const q = String(location.search || '');
      const h = String(location.hash || '');
      let remembered = false;
      try { remembered = sessionStorage.getItem('oneDiagOpen') === '1'; } catch (e) {}
      if (q.indexOf('diag=1') >= 0 || h.indexOf('diag') >= 0 || remembered) oneDiagShow();
    } catch (e) {}
    if (!window.__oneDiagTap) {
      window.__oneDiagTap = true;
      let taps = [];
      document.addEventListener('click', function (ev) {
        const t = ev.target && ev.target.closest ? ev.target.closest('#oneDiagTitle') : null;
        if (!t) return;
        const now = Date.now();
        taps.push(now);
        taps = taps.filter(function (ts) { return now - ts <= 1500; });
        if (taps.length >= 3) { taps = []; oneDiagToggle(); }
      }, true);
    }
  }

  /* ---------------------------------------------------------- PRELOAD ------
   * Every stylesheet on this page used to be injected by the renderer that
   * needed it — which means the first paint of the Learn page, the Academy and
   * the course catalogue arrived UNSTYLED and then snapped into shape a frame
   * later. That is the "scattered mid-load" look: real content, real CSS, but
   * not at the same time. The sheets are small and none of them depend on the
   * page existing, so they are all installed at boot instead. Opening a view is
   * now a paint, not a reconstruction. */
  function preloadStyles() {
    [polishStyles, composerStyles, toolsStyles, sheetStyles, learnStyles, mergeLookStyles, mobileStyles].forEach(function (f) {
      try { f(); } catch (e) {}
    });
    /* The composer/toolbar sheet is built in one-app-core (the composer lives
       there) and used to arrive only when a chat was opened. */
    try { if (window.onePerfStyles) window.onePerfStyles(); } catch (e) {}
  }
  preloadStyles();

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { preloadStyles(); boot(); });
  else setTimeout(function () { preloadStyles(); boot(); }, 0);
  setTimeout(function () { preloadStyles(); boot(); }, 1500);
  setTimeout(applyHash, 2200);

  /* The emoji sheet and the glass value are re-asserted over the first seconds
     of the session: whichever script order or cached shell the device boots
     with, the picker that opens is THIS one and the header wears the user's
     transparency. Both calls are idempotent. */
  function oneExtras() {
    try { assertEmojiSheet(); } catch (e) {}
    try { oneGlassBoot(); } catch (e) {}
    try { oneHeaderBoot(); } catch (e) {}
    try { oneDockBoot(); } catch (e) {}
    try { oneMailHealthBoot(); } catch (e) {}
    try { oneDiagBoot(); } catch (e) {}
    try { oneDiagSummon(); } catch (e) {}
    try { oneToolsHook(); } catch (e) {}
  }
  oneExtras();
  setTimeout(oneExtras, 700);
  setTimeout(oneExtras, 2600);
  setTimeout(oneExtras, 6000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', oneExtras);
  else oneExtras();
  window.addEventListener('load', oneExtras);

  try { console.log('%c ONE Polish ready ','background:#128C7E;color:#fff;border-radius:4px'); } catch (e) {}
})();
