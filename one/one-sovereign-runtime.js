/* ============================================================================
 * ONE Passport v4.0.0 ("Sovereign Flagship") — Live Cloudflare D1 + Durable
 * Objects WebSocket Bridge (STRICT AUTH — Zero Unauthenticated Auto-Login)
 * Connects Web, Android & iOS to ONE unified siraOS Central Users Database
 * at https://one-passport-realtime.discointrade-378.workers.dev
 * Founder PIN: ON-1111-1111 (1111 1111)
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__ONE_SOVEREIGN_RUNTIME__) return;
  window.__ONE_SOVEREIGN_RUNTIME__ = '4.1.0';
  window.ONE_APP_VERSION = '4.1.0';

  const CLOUD_API = 'https://one-passport-realtime.discointrade-378.workers.dev/api/one';
  const CLOUD_WS = 'wss://one-passport-realtime.discointrade-378.workers.dev/api/one/ws';
  const TOKEN_KEY = 'one_v4_session_token';
  window.ONE_CLOUD_API = CLOUD_API;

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

  function getSessionToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }
  function setSessionToken(tok) {
    try {
      if (tok) localStorage.setItem(TOKEN_KEY, String(tok));
      else localStorage.removeItem(TOKEN_KEY);
    } catch (e) {}
  }

  function jsonResp(obj, status) {
    return new Response(JSON.stringify(obj), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  async function loadTvChannels() {
    if (tvChannelsCache) return tvChannelsCache;
    if (!tvPackPromise) {
      tvPackPromise = nativeFetch(BASE_URL + 'tv-verified-pack.json')
        .then(r => r.ok ? r.json() : { channels: [] })
        .then(data => {
          const list = Array.isArray(data) ? data : (data.channels || []);
          tvChannelsCache = list.map((c, idx) => ({
            ...c,
            id: c.id || (idx + 1),
            stream_url: c.stream_url || c.streamUrl || '',
            streamUrl: c.streamUrl || c.stream_url || ''
          }));
          return tvChannelsCache;
        })
        .catch(() => { tvChannelsCache = []; return tvChannelsCache; });
    }
    return tvPackPromise;
  }

  // ── Persistent Cloudflare Durable Objects WebSocket (<50ms Live Push) ──
  function connectRealtimeRelay() {
    const tok = getSessionToken();
    if (!tok || typeof WebSocket === 'undefined') return;
    if (liveSocket && (liveSocket.readyState === WebSocket.OPEN || liveSocket.readyState === WebSocket.CONNECTING)) return;
    try {
      const ws = new WebSocket(`${CLOUD_WS}?token=${encodeURIComponent(tok)}&device=web`);
      liveSocket = ws;
      ws.onopen = function () {
        window.__oneRelayConnected = true;
        clearInterval(wsHeartbeatTimer);
        wsHeartbeatTimer = setInterval(() => {
          try { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'ping' })); } catch (e) {}
        }, 25000);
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
                conv = { id: m.from, pin: m.from, name: m.fromName || m.from, avatar: '🛡️', photoUrl: null, online: true, unread: 0, time: m.time, lastMsg: m.text, messages: [] };
                window.D.pinMessages.unshift(conv);
              }
              if (!conv.messages.find(x => x.id === m.id)) {
                conv.messages.push({ id: m.id, from: 'other', text: m.text, msgType: m.msgType || 'text', time: m.time, created_at: m.created_at, status: 'delivered' });
                conv.lastMsg = m.text;
                conv.time = 'Just now';
                conv.unread = (conv.unread || 0) + 1;
                if (typeof window.show === 'function' && window.cur === 'pinping') window.show('pinping');
                if (typeof window.toast === 'function') window.toast(`💬 ${conv.name}: ${String(m.text).slice(0, 60)}`);
              }
            }
          } else if (data.type === 'call_ring' && typeof window.toast === 'function') {
            window.toast(`📞 Incoming Quantum-Sealed ${data.callType || 'HD'} Call from ${data.fromName || data.fromPin} [${data.quantumSeal || 'POH'}]`);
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
          wsReconnectTimer = setTimeout(connectRealtimeRelay, 4000);
        }
      };
    } catch (e) {}
  }

  window.ONE_RELAY_SEND = function (obj) {
    try {
      if (liveSocket && liveSocket.readyState === WebSocket.OPEN) {
        liveSocket.send(JSON.stringify(obj));
        return true;
      }
    } catch (e) {}
    return false;
  };

  if (getSessionToken()) {
    setTimeout(connectRealtimeRelay, 600);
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

  // ── Route /server/api.php/* to Live Cloudflare Worker + D1 ──
  window.fetch = function (input, init) {
    try {
      const urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
      if (urlStr) {
        const parsed = new URL(urlStr, window.location.href);

        // Silence offline legacy Freehostia IONOS relay ping
        if (parsed.hostname.includes('discoinbuy.com') && parsed.pathname.includes('one-mail')) {
          return Promise.resolve(jsonResp({ ok: true, mode: 'cloudflare-durable-objects' }));
        }

        // Intercept ONE API routes -> Live Cloudflare Worker (siraOS Central D1 + Durable Objects)
        const apiIdx = parsed.pathname.indexOf('/server/api.php');
        if (apiIdx !== -1) {
          const subPath = parsed.pathname.slice(apiIdx + '/server/api.php'.length) || '/';

          // Local 996-channel verified IPTV/Radio pack
          if (subPath === '/tv/channels' || subPath === '/tv/channels/') {
            return loadTvChannels().then(channels => {
              const cat = (parsed.searchParams.get('category') || '').toLowerCase();
              let out = channels;
              if (cat && cat !== 'all') out = out.filter(c => String(c.category || '').toLowerCase() === cat);
              return jsonResp({ ok: true, count: out.length, channels: out });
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
            // Capture real session token on login/register/device-login; clear on logout/401
            if (subPath.startsWith('/auth/logout')) {
              setSessionToken('');
              try { if (liveSocket) liveSocket.close(); } catch (e) {}
              return resp;
            }
            if (resp.ok && (subPath.startsWith('/auth/login') || subPath.startsWith('/auth/register') || subPath === '/auth/device-login')) {
              try {
                const clone = resp.clone();
                const d = await clone.json();
                if (d && d.token) {
                  setSessionToken(d.token);
                  connectRealtimeRelay();
                }
              } catch (e) {}
            } else if (resp.status === 401 && subPath === '/sync/all') {
              setSessionToken('');
            }
            return resp;
          });
        }

        // Subpath rewrites on GitHub Pages (/siraOS/one/)
        if (parsed.origin === window.location.origin) {
          if (parsed.pathname === '/version.json' || parsed.pathname === '/app-version.json') return nativeFetch(BASE_URL + 'version.json', init);
          if (parsed.pathname === '/android-version.json') return nativeFetch(BASE_URL + 'android-version.json', init);
          if (parsed.pathname === '/tv-verified-pack.json') return nativeFetch(BASE_URL + 'tv-verified-pack.json', init);
          if (parsed.pathname === '/hls.min.js') return nativeFetch(BASE_URL + 'hls.min.js', init);
          if (parsed.pathname.startsWith('/crypto/')) return nativeFetch(BASE_URL + parsed.pathname.slice(1), init);
          if (parsed.pathname === '/downloads/ONE-latest.apk' || parsed.pathname.endsWith('/one/downloads/ONE-latest.apk')) {
            return nativeFetch(new URL('../downloads/OnePassport-Native-v4.0.0.apk', BASE_URL).href, init);
          }
        }
      }
    } catch (e) {}
    return nativeFetch(input, init);
  };
})();
