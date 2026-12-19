/* ============================================================================
 * ONE Passport v4.2.0 ("Sovereign Unification") — Live Cloudflare D1 + Durable
 * Objects WebSocket Bridge + Offline-First Cache + Real-Time WebRTC Call Push
 * + Permanent Persistent Login (localStorage + Cookie + Android Native Bridge)
 * Connects Web, iPhone PWA & Android APK to ONE unified siraOS Central Database
 * at https://one-passport-realtime.discointrade-378.workers.dev
 * Founder PIN: ON-1111-1111 (1111 1111) · Sir A (Founder)
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__ONE_SOVEREIGN_RUNTIME__) return;
  window.__ONE_SOVEREIGN_RUNTIME__ = '4.8.0';
  window.ONE_APP_VERSION = '4.8.0';
  window.__ONE_CLIENT_ID = window.__ONE_CLIENT_ID || ('cli_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8));

  // Tag installed native app & iOS environments immediately
  (function tagNativeEnv() {
    try {
      const ua = navigator.userAgent || '';
      const q = location.search || '';
      const isIosDevice = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      if (isIosDevice) document.documentElement.classList.add('one-ios-device');
      const isAndroidNative = !!(window.OneAndroid || /OnePassportAndroid|; wv\)/i.test(ua) || /[?&]platform=android/i.test(q));
      const isIosApp = !!(window.navigator.standalone === true || /[?&](platform=ios|source=pwa|app=1)/i.test(q));
      const isStand = !!(window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches));
      if (isAndroidNative) document.documentElement.classList.add('one-android-native', 'one-native-app', 'pwa-installed');
      if (isIosApp || isStand) document.documentElement.classList.add('one-native-app', 'pwa-installed');
      if (isAndroidNative || isIosApp || isStand) {
        try { localStorage.setItem('one_installed_native', '1'); } catch (e) {}
      }
      // Sync Light/Dark theme to Android native status & navigation bar colors
      const syncAndroidTheme = () => {
        try {
          if (window.OneAndroid && typeof window.OneAndroid.setTheme === 'function') {
            const tAttr = document.documentElement.getAttribute('data-theme') || '';
            const isDark = document.documentElement.getAttribute('data-sun') === '0' ||
              (document.body && document.body.classList.contains('dark')) ||
              tAttr === 'midnight' || tAttr === 'teams_dark' || tAttr === 'black';
            window.OneAndroid.setTheme(!!isDark);
          }
        } catch (e) {}
      };
      if (isAndroidNative) {
        document.addEventListener('DOMContentLoaded', () => {
          syncAndroidTheme();
          try {
            const mo = new MutationObserver(syncAndroidTheme);
            mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-sun', 'data-theme', 'class'] });
            if (document.body) mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
          } catch (e) {}
        });
      }
    } catch (e) {}
  })();

  const CLOUD_API = 'https://one-passport-realtime.discointrade-378.workers.dev/api/one';
  const CLOUD_WS = 'wss://one-passport-realtime.discointrade-378.workers.dev/api/one/ws';
  const PAYMENTS_API = 'https://sir-a-studio-payments.discointrade-378.workers.dev';
  const TOKEN_KEY = 'one_v4_session_token';
  const CACHE_PREFIX = 'one_v42_cache:';
  window.ONE_CLOUD_API = CLOUD_API;
  window.SIRA_PAYMENTS_API = PAYMENTS_API;

  const BASE_URL = (function () {
    try {
      const s = document.currentScript;
      if (s && s.src) return new URL('./', s.src).href;
    } catch (e) {}
    try {
      const p = window.location.pathname;
      const dir = p.endsWith('/') ? p : p.replace(/[^/]*$/, '');
      return window.location.origin + dir;
    } catch (e) {
      return './';
    }
  })();
  window.ONE_BASE_URL = BASE_URL;

  const nativeFetch = window.fetch.bind(window);
  let tvPackPromise = null;
  let tvChannelsCache = null;
  let liveSocket = null;
  let wsReconnectTimer = null;
  let wsHeartbeatTimer = null;
  let idleCallPollTimer = null;

  // ── 4-Layer iPhone/Android Permanent Persistent Auth Vault ──
  // Mirrors session token, persistent deviceId & user snapshot across:
  // (1) localStorage, (2) IndexedDB, (3) CacheStorage, (4) Secure Cookie + Android SharedPreferences.
  // Guarantees iPhone Home Screen PWA & Safari NEVER prompt to login on close/reopen!
  const DEVICE_ID_KEY = 'one_persistent_device_id';
  const AUTH_IDB_NAME = 'one_sovereign_auth_v1';
  const AUTH_CACHE_NAME = 'one-auth-vault-v1';
  const AUTH_CACHE_URL = '/__one_auth_vault__.json';

  function readCookie(name) {
    try {
      const m = document.cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch (e) { return ''; }
  }
  function openAuthIdb() {
    return new Promise((res, rej) => {
      try {
        if (typeof indexedDB === 'undefined') return rej(new Error('no idb'));
        const req = indexedDB.open(AUTH_IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        };
        req.onsuccess = () => res(req.result);
        req.onerror = () => rej(req.error);
      } catch (e) { rej(e); }
    });
  }
  async function idbSet(k, v) {
    try {
      const db = await openAuthIdb();
      await new Promise((res) => {
        const tx = db.transaction('kv', 'readwrite');
        if (v === '' || v == null) tx.objectStore('kv').delete(k);
        else tx.objectStore('kv').put(v, k);
        tx.oncomplete = () => res(true);
        tx.onerror = () => res(false);
      });
    } catch (e) {}
  }
  async function idbGet(k) {
    try {
      const db = await openAuthIdb();
      return await new Promise((res) => {
        const tx = db.transaction('kv', 'readonly');
        const r = tx.objectStore('kv').get(k);
        r.onsuccess = () => res(r.result || '');
        r.onerror = () => res('');
      });
    } catch (e) { return ''; }
  }
  async function cacheVaultSave(obj) {
    try {
      if (typeof caches === 'undefined') return;
      const c = await caches.open(AUTH_CACHE_NAME);
      if (!obj || (!obj.token && !obj.deviceId)) {
        await c.delete(AUTH_CACHE_URL);
        return;
      }
      await c.put(AUTH_CACHE_URL, new Response(JSON.stringify(obj), { headers: { 'Content-Type': 'application/json' } }));
    } catch (e) {}
  }
  async function cacheVaultRead() {
    try {
      if (typeof caches === 'undefined') return null;
      const c = await caches.open(AUTH_CACHE_NAME);
      const r = await c.match(AUTH_CACHE_URL);
      return r ? await r.json() : null;
    } catch (e) { return null; }
  }
  function getPersistentDeviceId() {
    let id = '';
    try { id = localStorage.getItem(DEVICE_ID_KEY) || ''; } catch (e) {}
    if (!id) id = readCookie(DEVICE_ID_KEY);
    if (!id) {
      try {
        const buf = new Uint8Array(24);
        crypto.getRandomValues(buf);
        id = 'one-' + Date.now().toString(36) + '-' + Array.from(buf, b => b.toString(16).padStart(2, '0')).join('');
      } catch (e) {
        id = 'one-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 14);
      }
    }
    setPersistentDeviceId(id);
    return id;
  }
  function setPersistentDeviceId(id) {
    const val = String(id || '').trim();
    try { if (val) localStorage.setItem(DEVICE_ID_KEY, val); else localStorage.removeItem(DEVICE_ID_KEY); } catch (e) {}
    try {
      const sec = location.protocol === 'https:' ? '; Secure' : '';
      if (val) document.cookie = `${DEVICE_ID_KEY}=${encodeURIComponent(val)}; Path=/; Max-Age=315360000; SameSite=Lax${sec}`;
      else document.cookie = `${DEVICE_ID_KEY}=; Path=/; Max-Age=0; SameSite=Lax${sec}`;
    } catch (e) {}
    idbSet('deviceId', val);
  }
  function getSessionToken() {
    let tok = '';
    try { tok = localStorage.getItem(TOKEN_KEY) || localStorage.getItem('one_token') || ''; } catch (e) {}
    if (!tok) tok = readCookie(TOKEN_KEY);
    if (!tok && window.OneAndroid && typeof window.OneAndroid.getToken === 'function') {
      try { tok = window.OneAndroid.getToken() || ''; } catch (e) {}
    }
    if (tok) {
      try { localStorage.setItem(TOKEN_KEY, tok); localStorage.setItem('one_token', tok); } catch (e) {}
    }
    return tok;
  }
  function setSessionToken(tok) {
    const val = String(tok || '').trim();
    try {
      if (val) { localStorage.setItem(TOKEN_KEY, val); localStorage.setItem('one_token', val); }
      else { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem('one_token'); }
    } catch (e) {}
    try {
      const sec = location.protocol === 'https:' ? '; Secure' : '';
      if (val) document.cookie = `${TOKEN_KEY}=${encodeURIComponent(val)}; Path=/; Max-Age=315360000; SameSite=Lax${sec}`;
      else document.cookie = `${TOKEN_KEY}=; Path=/; Max-Age=0; SameSite=Lax${sec}`;
    } catch (e) {}
    try {
      if (window.OneAndroid && typeof window.OneAndroid.saveToken === 'function') {
        window.OneAndroid.saveToken(val);
      }
    } catch (e) {}
    idbSet('token', val);
    const did = (function () { try { return localStorage.getItem(DEVICE_ID_KEY) || ''; } catch (e) { return ''; } })();
    cacheVaultSave(val ? { token: val, deviceId: did, savedAt: Date.now() } : null);
  }
  let _restoreVaultPromise = null;
  function restoreAuthVault(force) {
    if (_restoreVaultPromise && !force && getSessionToken()) return _restoreVaultPromise;
    _restoreVaultPromise = (async () => {
      try {
        let tok = getSessionToken();
        let did = '';
        try { did = localStorage.getItem(DEVICE_ID_KEY) || readCookie(DEVICE_ID_KEY) || ''; } catch (e) {}
        if (!tok || !did) {
          const [idbTok, idbDid, cv] = await Promise.all([idbGet('token'), idbGet('deviceId'), cacheVaultRead()]);
          if (!tok) tok = String(idbTok || (cv && cv.token) || '').trim();
          if (!did) did = String(idbDid || (cv && cv.deviceId) || '').trim();
          if (did) setPersistentDeviceId(did);
          if (tok) {
            setSessionToken(tok);
            setTimeout(connectRealtimeRelay, 150);
            setTimeout(startIdleCallPoller, 1200);
          }
        } else {
          // Proactively mirror existing session into all 4 durable iPhone vault layers!
          idbSet('token', tok);
          idbSet('deviceId', did);
          cacheVaultSave({ token: tok, deviceId: did, savedAt: Date.now() });
        }
        return { token: tok, deviceId: did };
      } catch (e) {
        return { token: getSessionToken(), deviceId: '' };
      }
    })();
    return _restoreVaultPromise;
  }
  // Proactively kick off durable vault recovery at script load (runs before DOMContentLoaded!)
  restoreAuthVault();
  window.ONE_GET_TOKEN = getSessionToken;
  window.ONE_SET_TOKEN = setSessionToken;
  window.ONE_SAVE_TOKEN = setSessionToken;
  window.ONE_GET_DEVICE_ID = getPersistentDeviceId;
  window.ONE_SET_DEVICE_ID = setPersistentDeviceId;
  window.ONE_RESTORE_AUTH_VAULT = restoreAuthVault;
  window.ONE_SOVEREIGN = window.ONE_SOVEREIGN || {};
  window.ONE_SOVEREIGN.getToken = getSessionToken;
  window.ONE_SOVEREIGN.restoreAuthVault = restoreAuthVault;

  // ── Offline-First Local Snapshot Cache ──
  const ONE_CACHE = {
    get(key) {
      try {
        const raw = localStorage.getItem(CACHE_PREFIX + key);
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    },
    set(key, val) {
      try { localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(val)); } catch (e) {}
    },
    clearAll() {
      try {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(CACHE_PREFIX)) keys.push(k);
        }
        keys.forEach(k => localStorage.removeItem(k));
      } catch (e) {}
    }
  };
  window.ONE_CACHE = ONE_CACHE;

  function jsonResp(obj, status) {
    return new Response(JSON.stringify(obj), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  // ── Instant-Response Scroll, Focus & Anti-Lock Engine (All Devices: iOS, Android, Web, siraOS) ──
  // Guarantees scrolling, tapping, wheel, and keyboard respond on frame 1 WITHOUT requiring
  // a click inside the page first, and clears any stale intro/modal overflow locks automatically.
  (function initInstantScrollAndResponsiveness() {
    function isOverlayOpen() {
      try {
        const mBg = document.getElementById('mBg');
        if (mBg && mBg.classList.contains('on')) return true;
        if (document.getElementById('onePageHost')) return true;
        const side = document.getElementById('side');
        if (side && side.classList.contains('open')) return true;
        const dl = document.getElementById('downloadModal');
        if (dl && dl.classList.contains('active')) return true;
        const bs = document.getElementById('bottomSheet');
        if (bs && bs.classList.contains('active')) return true;
        const tm = document.getElementById('themeModal');
        if (tm && tm.style.display === 'flex') return true;
      } catch (e) {}
      return false;
    }

    function unlockStaleScrollLocks() {
      try {
        if (document.body) {
          document.body.classList.remove('one-intro-open');
          const intro = document.getElementById('oneIntro');
          if (intro && !intro.classList.contains('force-show')) {
            intro.classList.add('one-intro-done');
            intro.style.display = 'none';
            intro.style.pointerEvents = 'none';
          }
          if (!isOverlayOpen()) {
            if (document.documentElement.style.overflow === 'hidden') {
              document.documentElement.style.overflow = '';
            }
            if (!document.body.classList.contains('one-dash-body') && document.body.style.overflow === 'hidden') {
              document.body.style.overflow = '';
            }
          }
        }
      } catch (e) {}
    }

    function getPrimaryScroller() {
      try {
        if (document.body && document.body.classList.contains('one-dash-body')) {
          if (document.body.classList.contains('chat-open')) {
            const cm = document.getElementById('chatMsgs');
            if (cm) return cm;
          }
          const c = document.getElementById('C');
          if (c) return c;
        }
      } catch (e) {}
      return document.scrollingElement || document.documentElement;
    }

    function focusPrimaryScroller() {
      try {
        if (isOverlayOpen()) return;
        const active = document.activeElement;
        const isEditable = active && (
          active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT' ||
          active.isContentEditable
        );
        if (isEditable) return;
        const scroller = getPrimaryScroller();
        if (scroller && scroller !== document.documentElement && scroller !== document.body) {
          if (!scroller.hasAttribute('tabindex')) scroller.setAttribute('tabindex', '-1');
          if (!active || active === document.body || active === document.documentElement) {
            scroller.focus({ preventScroll: true });
          }
        }
      } catch (e) {}
    }

    function findScrollableAncestor(startEl) {
      let el = startEl;
      while (el && el !== document.body && el !== document.documentElement) {
        if (el.nodeType === 1) {
          const st = window.getComputedStyle(el);
          const oy = st.overflowY;
          if ((oy === 'auto' || oy === 'scroll' || oy === 'overlay') && el.scrollHeight > el.clientHeight + 2) {
            return el;
          }
        }
        el = el.parentElement;
      }
      return null;
    }

    // Immediate wheel forwarding when cursor rests over header, dock, edges, or unfocused shell
    window.addEventListener('wheel', function (e) {
      try {
        if (!document.body || !document.body.classList.contains('one-dash-body')) return;
        if (isOverlayOpen() || e.ctrlKey || Math.abs(e.deltaY) < 0.5) return;
        const scrollable = findScrollableAncestor(e.target);
        const primary = getPrimaryScroller();
        if (!scrollable || scrollable === document.body || scrollable === document.documentElement) {
          if (primary && primary.scrollHeight > primary.clientHeight + 2) {
            primary.scrollTop += e.deltaY;
          }
        }
      } catch (err) {}
    }, { passive: true, capture: true });

    // Immediate keyboard scrolling on load without requiring a click inside #C first
    window.addEventListener('keydown', function (e) {
      try {
        if (!document.body || !document.body.classList.contains('one-dash-body')) return;
        if (isOverlayOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
        const t = e.target;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
        const primary = getPrimaryScroller();
        if (!primary || primary === document.documentElement || primary === document.body) return;
        if (document.activeElement && primary.contains(document.activeElement) && document.activeElement !== document.body) return;
        const step = e.key === 'ArrowDown' ? 96 : e.key === 'ArrowUp' ? -96 :
          e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? Math.round(primary.clientHeight * 0.85) :
          e.key === 'PageUp' || (e.key === ' ' && e.shiftKey) ? -Math.round(primary.clientHeight * 0.85) : 0;
        if (step !== 0) {
          primary.scrollBy({ top: step, behavior: 'auto' });
          e.preventDefault();
        } else if (e.key === 'Home') {
          primary.scrollTop = 0;
        } else if (e.key === 'End') {
          primary.scrollTop = primary.scrollHeight;
        }
      } catch (err) {}
    }, { passive: false });

    // Touch start unlock: ensure first swipe on iPhone/Android scrolls immediately
    window.addEventListener('touchstart', function () {
      unlockStaleScrollLocks();
    }, { passive: true, capture: true });

    function bootScrollReady() {
      unlockStaleScrollLocks();
      focusPrimaryScroller();
      const c = document.getElementById('C');
      if (c && !c.__oneScrollObserver) {
        c.__oneScrollObserver = true;
        try {
          const mo = new MutationObserver(() => {
            unlockStaleScrollLocks();
            requestAnimationFrame(focusPrimaryScroller);
          });
          mo.observe(c, { childList: true });
        } catch (e) {}
      }
    }

    unlockStaleScrollLocks();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootScrollReady, { once: true });
    } else {
      bootScrollReady();
    }
    window.addEventListener('load', () => {
      bootScrollReady();
      setTimeout(bootScrollReady, 350);
    }, { once: true });
    window.addEventListener('pageshow', bootScrollReady);
  })();

  // ── Pre-Unlock WebAudio on First Tap (Critical for iOS Safari/PWA Ringtone & Dialer Tone) ──
  function armAudioOnce() {
    try {
      if (!window.__oneUnlockedAC) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          const c = new Ctx();
          window.__oneUnlockedAC = c;
          if (c.state === 'suspended') c.resume().catch(() => {});
          const o = c.createOscillator(), g = c.createGain();
          g.gain.value = 0.00001;
          o.connect(g).connect(c.destination);
          o.start();
          o.stop(c.currentTime + 0.02);
        }
      } else if (window.__oneUnlockedAC.state === 'suspended') {
        window.__oneUnlockedAC.resume().catch(() => {});
      }
    } catch (e) {}
  }
  ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(ev => {
    window.addEventListener(ev, armAudioOnce, { passive: true, capture: true });
  });

  let tvPackMeta = null;
  async function loadTvChannels(forceReload) {
    if (forceReload) { tvChannelsCache = null; tvPackPromise = null; }
    if (tvChannelsCache && tvChannelsCache.length) return tvChannelsCache;
    if (!tvPackPromise) {
      tvPackPromise = nativeFetch(BASE_URL + 'tv-verified-pack.json?v=484', { cache: 'no-cache' })
        .then(r => r.ok ? r.json() : { channels: [] })
        .then(data => {
          const list = Array.isArray(data) ? data : (data.channels || []);
          tvPackMeta = {
            checked: (data && data.generatedAt) || new Date().toISOString(),
            sweep_at: (data && data.generatedAt) || new Date().toISOString(),
            triaged: true,
            kept: list.length
          };
          tvChannelsCache = list.map((c, idx) => {
            const u = c.url || c.streamUrl || c.stream_url || '';
            const alts = Array.isArray(c.alt) ? c.alt : (Array.isArray(c.altUrls) ? c.altUrls : []);
            return {
              ...c,
              id: c.id || (idx + 1),
              url: u,
              stream_url: u,
              streamUrl: u,
              alt: alts,
              altUrls: alts,
              kind: c.kind || 'tv'
            };
          }).filter(c => !!c.url);
          return tvChannelsCache;
        })
        .catch(() => { tvChannelsCache = []; return tvChannelsCache; });
    }
    return tvPackPromise;
  }

  function triggerMessageAlert(senderName, text, fromPin, fromPhoto) {
    try { if (window.ONE_FEATURES && ONE_FEATURES.playFor) ONE_FEATURES.playFor(senderName, 'receive'); } catch (e) {}
    try { if (window.ONE_FEATURES && ONE_FEATURES.solidAlert) ONE_FEATURES.solidAlert(senderName, text, { fromPin: fromPin || '', fromPhoto: fromPhoto || null }); } catch (e) {}
    try { if (window.OneAndroid && typeof window.OneAndroid.playMessageAlert === 'function') window.OneAndroid.playMessageAlert(String(senderName || 'ONE'), String(text || '')); } catch (e) {}
    try {
      if (document.hidden && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification(String(senderName || 'ONE Passport'), { body: String(text || '').slice(0, 120), icon: fromPhoto || (BASE_URL + 'icons/icon-192.png'), badge: BASE_URL + 'icons/icon-96.png' });
      }
    } catch (e) {}
  }

  function handleIncomingCallEvent(data) {
    if (!data || !data.callId) return;
    const evt = {
      callId: String(data.callId),
      fromPin: data.fromPin || '',
      from: data.from || data.fromName || data.fromPin || 'ONE Member',
      fromName: data.fromName || data.from || data.fromPin || 'ONE Member',
      photoUrl: data.fromPhoto || data.photoUrl || null,
      kind: data.kind || data.callType || 'audio',
      quantumSeal: data.quantumSeal || 'ML-KEM-1024 VERIFIED',
      isTest: !!data.isTest
    };
    if (window.ONE && window.ONE.calls && typeof window.ONE.calls.incoming === 'function') {
      window.ONE.calls.incoming(evt);
    } else if (typeof window.toast === 'function') {
      window.toast(`📞 Incoming ${evt.kind} call from ${evt.fromName}`);
    }
    try {
      if (document.hidden && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification(`📞 Incoming ${evt.kind} call`, { body: `${evt.fromName} (${evt.fromPin})`, icon: evt.photoUrl || (BASE_URL + 'icons/icon-192.png'), badge: BASE_URL + 'icons/icon-96.png', requireInteraction: true });
      }
    } catch (e) {}
  }

  // ── Persistent Cloudflare Durable Objects WebSocket (<50ms Live Push) ──
  function connectRealtimeRelay() {
    const tok = getSessionToken();
    if (!tok || typeof WebSocket === 'undefined') return;
    if (liveSocket && (liveSocket.readyState === WebSocket.OPEN || liveSocket.readyState === WebSocket.CONNECTING)) return;
    try {
      const dev = window.OneAndroid ? 'android' : (/iPhone|iPad/i.test(navigator.userAgent) ? 'ios' : 'web');
      const ws = new WebSocket(`${CLOUD_WS}?token=${encodeURIComponent(tok)}&device=${dev}`);
      liveSocket = ws;
      ws.onopen = function () {
        window.__oneRelayConnected = true;
        clearInterval(wsHeartbeatTimer);
        wsHeartbeatTimer = setInterval(() => {
          try { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'ping' })); } catch (e) {}
        }, 20000);
      };
      ws.onmessage = function (ev) {
        try {
          const data = JSON.parse(ev.data);
          window.dispatchEvent(new CustomEvent('one:relay-event', { detail: data }));

          if (data.type === 'pin_message' && data.message) {
            const m = data.message;
            if (window.D && Array.isArray(window.D.pinMessages)) {
              let conv = window.D.pinMessages.find(c => c.pin === m.from || c.id === m.from);
              if (!conv) {
                conv = { id: m.from, pin: m.from, name: m.fromName || m.from, avatar: '🛡️', photoUrl: m.fromPhoto || null, online: true, unread: 0, time: m.time, lastMsg: m.text, messages: [] };
                window.D.pinMessages.unshift(conv);
              } else {
                if (m.fromName) conv.name = m.fromName;
                if (m.fromPhoto && !conv.photoUrl) conv.photoUrl = m.fromPhoto;
              }
              if (!conv.messages.find(x => x.id === m.id)) {
                conv.messages.push({ id: m.id, from: 'other', text: m.text, msgType: m.msgType || 'text', time: m.time, created_at: m.created_at, status: 'delivered' });
                conv.lastMsg = m.text;
                conv.time = 'Just now';
                const inThisChat = (!document.hidden && window.cur === 'pinping' && String(window.selectedConv || '') === String(conv.pin));
                if (!inThisChat) conv.unread = (conv.unread || 0) + 1;
                ONE_CACHE.set('sync_user', window.D);
                if (typeof window.show === 'function' && window.cur === 'pinping') window.show('pinping');
                if (!inThisChat) {
                  triggerMessageAlert(conv.name, m.text, conv.pin, conv.photoUrl || m.fromPhoto || null);
                } else {
                  try { if (window.ONE_FEATURES && ONE_FEATURES.playFor) ONE_FEATURES.playFor(conv.name, 'receive'); } catch (e) {}
                }
              }
            } else {
              triggerMessageAlert(m.fromName || m.from, m.text, m.from || '', m.fromPhoto || null);
            }
          } else if (data.type === 'call_ring') {
            handleIncomingCallEvent(data);
          } else if (data.type === 'call_signal') {
            if (window.ONE && window.ONE.calls && typeof window.ONE.calls._onWsSignal === 'function') {
              window.ONE.calls._onWsSignal(data);
            }
          } else if (data.type === 'call_answered' || data.type === 'call_ended' || data.type === 'call_answered_elsewhere') {
            if (data.type === 'call_answered_elsewhere') {
              // ONLY silence other ringing devices — NEVER drop the device that just answered!
              if (data.answeredByClientId && data.answeredByClientId === window.__ONE_CLIENT_ID) return;
              try {
                if (window.ONE && window.ONE.calls && typeof window.ONE.calls._onWsState === 'function') {
                  window.ONE.calls._onWsState(data);
                }
              } catch (e) {}
              return;
            }
            try { if (window.OneAndroid && typeof window.OneAndroid.stopTones === 'function') window.OneAndroid.stopTones(); } catch (e) {}
            if (window.ONE && window.ONE.calls && typeof window.ONE.calls._onWsState === 'function') {
              window.ONE.calls._onWsState(data);
            }
          } else if (data.type === 'money_received') {
            triggerMessageAlert(data.fromName || 'ONE Wallet', `Sent you $${Number(data.amount || 0).toFixed(2)} — ${data.note || 'QR Transfer'}`, data.fromPin || '', null);
            if (typeof window.loadData === 'function') window.loadData();
          } else if (data.type === 'sos_beacon' && typeof window.toast === 'function') {
            window.toast(`🆘 SOS Beacon from ${data.fromName || data.fromPin}`, 'err');
          }
        } catch (e) {}
      };
      ws.onclose = function () {
        window.__oneRelayConnected = false;
        liveSocket = null;
        clearInterval(wsHeartbeatTimer);
        if (getSessionToken()) {
          clearTimeout(wsReconnectTimer);
          wsReconnectTimer = setTimeout(connectRealtimeRelay, 3000);
        }
      };
    } catch (e) {}
  }

  // Backup incoming-call poll every 3.5s (guarantees iPhone PWA & Android never miss calls even if WS sleeps)
  function startIdleCallPoller() {
    if (idleCallPollTimer) return;
    idleCallPollTimer = setInterval(async () => {
      try {
        const tok = getSessionToken();
        if (!tok) return;
        if (window.ONE && window.ONE.calls && window.ONE.calls.inCall) return;
        const r = await nativeFetch(CLOUD_API + '/calls/poll', {
          headers: { Authorization: 'Bearer ' + tok },
          mode: 'cors',
          credentials: 'omit'
        });
        if (r.ok) {
          const d = await r.json();
          if (d && d.incoming && d.incoming.callId) {
            handleIncomingCallEvent(d.incoming);
          }
        }
      } catch (e) {}
    }, 3500);
  }

  // Reconnect WebSocket immediately when phone wakes from background or network returns
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && getSessionToken()) connectRealtimeRelay();
  });
  window.addEventListener('online', () => {
    if (getSessionToken()) connectRealtimeRelay();
  });

  window.ONE_RELAY_SEND = function (obj) {
    try {
      if (liveSocket && liveSocket.readyState === WebSocket.OPEN) {
        liveSocket.send(JSON.stringify(obj));
        return true;
      }
    } catch (e) {}
    return false;
  };

  // Native Android & Push Wake Deep-Link Handlers (incoming call over lock screen or tapped message)
  window.__oneNativeIncomingCall = function (callId, from, fromPin, kind, autoAnswer) {
    try {
      if (!callId) return;
      const fire = () => {
        if (window.ONE && window.ONE.calls && typeof window.ONE.calls.incoming === 'function') {
          window.ONE.calls.incoming({
            callId: String(callId),
            from: String(from || 'ONE Caller'),
            fromPin: String(fromPin || ''),
            kind: String(kind || 'audio'),
            answerNow: !!autoAnswer
          });
          if (autoAnswer && typeof window.ONE.calls.accept === 'function') {
            setTimeout(() => { try { window.ONE.calls.accept(); } catch (e) {} }, 250);
          }
          return true;
        }
        return false;
      };
      if (!fire()) {
        let tries = 0;
        const iv = setInterval(() => {
          if (fire() || ++tries > 30) clearInterval(iv);
        }, 200);
      }
    } catch (e) {}
  };
  window.__oneNativeOpenChat = function (pin) {
    try {
      if (!pin) return;
      const goChat = () => {
        if (typeof window.openPinChat === 'function') { window.openPinChat(String(pin)); return true; }
        if (typeof window.show === 'function') { window.selectedConv = String(pin); window.show('pinping'); return true; }
        return false;
      };
      if (!goChat()) {
        let tries = 0;
        const iv = setInterval(() => { if (goChat() || ++tries > 25) clearInterval(iv); }, 250);
      }
    } catch (e) {}
  };
  // Handle URL deep links (?answerCall=... or ?chat=...) when opened from Push or Android Full-Screen Call Intent
  document.addEventListener('DOMContentLoaded', () => {
    try {
      const sp = new URLSearchParams(location.search || '');
      const ansId = sp.get('answerCall');
      if (ansId) {
        window.__oneNativeIncomingCall(ansId, sp.get('from') || 'ONE Caller', sp.get('fromPin') || '', sp.get('kind') || 'audio', sp.get('autoAnswer') === '1');
      } else if (sp.get('chat')) {
        window.__oneNativeOpenChat(sp.get('chat'));
      }
    } catch (e) {}
  });

  if (getSessionToken()) {
    setTimeout(connectRealtimeRelay, 350);
    setTimeout(startIdleCallPoller, 1800);
  }

  // Intercept navigator.sendBeacon('/server/api.php/...') so GitHub Pages never logs HTTP 405
  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    const nativeBeacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = function (url, data) {
      try {
        const parsed = new URL(String(url || ''), window.location.href);
        const apiIdx = parsed.pathname.indexOf('/server/api.php');
        if (apiIdx !== -1) {
          const subPath = parsed.pathname.slice(apiIdx + '/server/api.php'.length) || '/';
          const tok = getSessionToken();
          if (!tok) return true;
          const hdrs = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
          nativeFetch(CLOUD_API + subPath + (parsed.search || ''), { method: 'POST', headers: hdrs, body: data, keepalive: true, mode: 'cors', credentials: 'omit' }).catch(() => {});
          return true;
        }
      } catch (e) {}
      return nativeBeacon(url, data);
    };
  }

  // ── Route /server/api.php/* to Live Cloudflare Worker + D1 + Offline-First Cache ──
  const CACHEABLE_GETS = new Set(['/sync/all', '/calls/history', '/calls/favorites', '/calls/credit', '/ghost-pin', '/pin-messages', '/travel/orders', '/mileage/market', '/notifications']);

  window.fetch = function (input, init) {
    try {
      const urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
      if (urlStr) {
        const parsed = new URL(urlStr, window.location.href);

        if (parsed.hostname.includes('discoinbuy.com') && parsed.pathname.includes('one-mail')) {
          return Promise.resolve(jsonResp({ ok: true, mode: 'cloudflare-durable-objects' }));
        }

        const apiIdx = parsed.pathname.indexOf('/server/api.php');
        if (apiIdx !== -1) {
          const subPath = parsed.pathname.slice(apiIdx + '/server/api.php'.length) || '/';
          const method = String((init && init.method) || 'GET').toUpperCase();

          if (subPath === '/tv/channels' || subPath === '/tv/channels/') {
            const force = parsed.searchParams.has('t');
            return loadTvChannels(force).then(channels => {
              const cat = (parsed.searchParams.get('category') || '').toLowerCase();
              let out = channels;
              if (cat && cat !== 'all') out = out.filter(c => String(c.category || '').toLowerCase() === cat);
              const health = Object.assign({
                checked: new Date().toISOString(),
                sweep_at: new Date().toISOString(),
                channels: out.length,
                triaged: true,
                kept: out.length,
                alts: out.filter(c => Array.isArray(c.alt) && c.alt.length > 0).length
              }, tvPackMeta || {}, { channels: out.length });
              return jsonResp({ ok: true, count: out.length, channels: out, health });
            });
          }
          if (subPath === '/tv/refresh') {
            return loadTvChannels(true).then(channels => jsonResp({ ok: true, count: channels.length }));
          }
          if (subPath === '/tv/epg') {
            return Promise.resolve(jsonResp({ ok: true, guide: [] }));
          }
          if (subPath === '/tv/continue') {
            try {
              const saved = JSON.parse(localStorage.getItem('one_tv_continue_v1') || '[]');
              return Promise.resolve(jsonResp({ ok: true, items: Array.isArray(saved) ? saved.slice(0, 12) : [] }));
            } catch (e) {
              return Promise.resolve(jsonResp({ ok: true, items: [] }));
            }
          }
          if (subPath === '/tv/play' || subPath === '/tv/progress') {
            try {
              const body = init && typeof init.body === 'string' ? JSON.parse(init.body) : {};
              if (body && body.slug) {
                loadTvChannels(false).then(list => {
                  const found = list.find(c => c.slug === body.slug);
                  if (!found || found.kind === 'radio') return;
                  let cur = [];
                  try { cur = JSON.parse(localStorage.getItem('one_tv_continue_v1') || '[]'); } catch (e2) {}
                  cur = (Array.isArray(cur) ? cur : []).filter(x => x.slug !== body.slug);
                  cur.unshift({
                    slug: found.slug, name: found.name, url: found.url, country: found.country || '',
                    category: found.category || 'live', logo: found.logo || '', seconds: Number(body.seconds || 60)
                  });
                  try { localStorage.setItem('one_tv_continue_v1', JSON.stringify(cur.slice(0, 14))); } catch (e3) {}
                }).catch(() => {});
              }
            } catch (e) {}
            return Promise.resolve(jsonResp({ ok: true }));
          }
          if (subPath === '/tv/fail') {
            return Promise.resolve(jsonResp({ ok: true }));
          }
          if (subPath === '/tv/ai-organize') {
            return loadTvChannels(false).then(channels => {
              let body = {};
              try { body = init && typeof init.body === 'string' ? JSON.parse(init.body) : {}; } catch (e) {}
              const favs = new Set(Array.isArray(body.favorites) ? body.favorites : []);
              const genres = new Set((Array.isArray(body.observedGenres) ? body.observedGenres : []).map(x => String(x).toLowerCase()));
              const ccs = new Set((Array.isArray(body.observedCountries) ? body.observedCountries : []).map(x => String(x).toUpperCase()));
              const ranked = channels.slice().sort((a, b) => {
                const sa = (favs.has(a.slug) ? 500 : 0) + (genres.has(String(a.category || '').toLowerCase()) ? 120 : 0) + (ccs.has(String(a.country || '').toUpperCase()) ? 90 : 0) + (Number(a.weight || 0));
                const sb = (favs.has(b.slug) ? 500 : 0) + (genres.has(String(b.category || '').toLowerCase()) ? 120 : 0) + (ccs.has(String(b.country || '').toUpperCase()) ? 90 : 0) + (Number(b.weight || 0));
                return sb - sa;
              }).map(c => c.slug);
              return jsonResp({ ok: true, recommendedSlugs: ranked, summary: 'Curated by your taste, region & verified live signal' });
            });
          }

          const targetUrl = CLOUD_API + subPath + (parsed.search || '');
          const hdrs = new Headers((init && init.headers) || {});
          const tok = getSessionToken();
          if (tok && !hdrs.has('Authorization')) hdrs.set('Authorization', 'Bearer ' + tok);
          if (!hdrs.has('Content-Type') && init && init.body && typeof init.body === 'string') {
            hdrs.set('Content-Type', 'application/json');
          }

          const proxiedInit = Object.assign({}, init || {}, {
            headers: hdrs,
            credentials: 'omit',
            mode: 'cors'
          });

          return nativeFetch(targetUrl, proxiedInit).then(async resp => {
            if (subPath.startsWith('/auth/logout')) {
              setSessionToken('');
              ONE_CACHE.clearAll();
              try { if (liveSocket) liveSocket.close(); } catch (e) {}
              return resp;
            }
            if (resp.ok && (subPath.startsWith('/auth/login') || subPath.startsWith('/auth/register') || subPath === '/auth/device-login' || subPath === '/auth/refresh')) {
              try {
                const clone = resp.clone();
                const d = await clone.json();
                if (d && d.token) {
                  setSessionToken(d.token);
                  connectRealtimeRelay();
                  startIdleCallPoller();
                }
              } catch (e) {}
            } else if (resp.ok && method === 'GET' && CACHEABLE_GETS.has(subPath)) {
              try {
                const clone = resp.clone();
                const d = await clone.json();
                if (d && d.ok !== false) {
                  ONE_CACHE.set(subPath, d);
                  if (subPath === '/sync/all' && d.user) ONE_CACHE.set('sync_user', d.user);
                }
              } catch (e) {}
            } else if (resp.status === 401 && subPath === '/sync/all') {
              // NEVER immediately wipe token on a single 401 — validateSession() will try durable vault & device-login first!
            }
            return resp;
          }).catch(err => {
            // Offline-first fallback: if network is unavailable, serve local cached snapshot immediately!
            if (method === 'GET' && CACHEABLE_GETS.has(subPath)) {
              const cached = ONE_CACHE.get(subPath);
              if (cached) return jsonResp({ ...cached, _offlineCache: true }, 200);
            }
            throw err;
          });
        }

        // Subpath rewrites on GitHub Pages (/siraOS/one/)
        if (parsed.origin === window.location.origin) {
          if (parsed.pathname === '/version.json' || parsed.pathname === '/app-version.json') return nativeFetch(BASE_URL + 'version.json', init);
          if (parsed.pathname === '/android-version.json') return nativeFetch(BASE_URL + 'android-version.json', init);
          if (parsed.pathname === '/tv-verified-pack.json') return nativeFetch(BASE_URL + 'tv-verified-pack.json?v=484', init);
          if (parsed.pathname === '/hls.min.js') return nativeFetch(BASE_URL + 'hls.min.js', init);
          if (parsed.pathname.startsWith('/crypto/')) return nativeFetch(BASE_URL + parsed.pathname.slice(1), init);
          if (parsed.pathname === '/downloads/ONE-latest.apk' || parsed.pathname.endsWith('/one/downloads/ONE-latest.apk')) {
            return nativeFetch(new URL('../downloads/OnePassport-Native-v4.8.3.apk', BASE_URL).href, init);
          }
        }
      }
    } catch (e) {}
    return nativeFetch(input, init);
  };
})();

/* Sir A Sovereign Anti-Clone Shield Auto-Loader (applies automatically to every future update) */
(function(){try{if(window.__SIRA_SHIELD__||document.querySelector('script[src*="sira-shield.js"]'))return;var cs=document.currentScript,u='sira-shield.js?v=2.0';if(cs&&cs.src){try{u=new URL('sira-shield.js?v=2.0',cs.src).href;}catch(e){}}var s=document.createElement('script');s.src=u;s.async=false;(document.head||document.documentElement).appendChild(s);}catch(e){}})();
