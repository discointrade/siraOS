// ONE Service Worker — Offline Support & Caching
// The cache generation now comes from the PAGE: it registers this worker as
// /sw.js?v=<build id>, where the build id is the md5 of the page it is about to
// serve. Two things fall out of that, both of which the old constant could only
// approximate:
//   • a deploy changes the id, so the worker's URL becomes one nothing has
//     cached — the browser fetches and installs a genuinely new worker. With a
//     fixed /sw.js URL the browser is allowed to keep serving the old script for
//     up to 24 h, and a device could sit on last week's shell that whole time.
//   • activate() deletes every cache that is not the incoming generation, so the
//     old shell, the old scripts and the old icon set all go at once.
// The literal below is only the fallback for a bare /sw.js registration.
const BUILD = (function () {
  try { return new URL(self.location.href).searchParams.get('v') || 'v415_20261217'; }
  catch (e) { return 'v415_20261217'; }
})();
const CACHE_NAME = 'one-' + BUILD;
const STATIC_CACHE = 'one-static-' + BUILD;
const DYNAMIC_CACHE = 'one-dynamic-' + BUILD;

const STATIC_ASSETS = [
  '/',
  './index.html',
  './login.html',
  './dashboard.html',
  '/one-store.js',      // account-state store: every module reads through it
  '/one-app-core.js',   // the dashboard shell's extracted core — without it, nothing boots
  /* no '/one-dash.css' here: it 404s in production (the deployed dashboard.html
     is the built monolith, which INLINES that stylesheet) and the shell that
     links it is a development artefact. Precaching it only spent an 8 s request
     warm nothing — it is a build input, not a served file. */
  '/one-elite.js',      // the visual layer — without it every screen loses its pass
  '/one-upgrade.js',    // section module — the lazy ones (one-life.js, calls-engine.js)
                        // cache themselves on first use via the dynamic cache below
  '/downloads.html',
  '/blog.html',
  '/manifest.json',
  '/sw.js',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap'
];

// Install — cache static assets RESILIENTLY: one missing/404 asset must never
// reject the whole install (addAll is all-or-nothing) or the SW never activates
// and Web Push silently dies. Cache each asset individually, tolerate failures.
self.addEventListener('install', (event) => {
  const withTimeout = (p, ms) => Promise.race([p, new Promise(res => setTimeout(res, ms))]);
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => Promise.all(STATIC_ASSETS.map(url =>
        withTimeout(cache.add(new Request(url, { cache: 'reload' })).catch(() => {}), 8000)
      )))
      .then(() => self.skipWaiting())
  );
});

// Activate — clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys
        .filter(key => key !== STATIC_CACHE && key !== DYNAMIC_CACHE)
        .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch — NETWORK-FIRST for navigations, cache-first for static, network-first for API
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return; // never intercept writes
  const url = new URL(request.url);

  /* ── NAVIGATIONS ARE NETWORK-FIRST, AND THIS IS NOT OPTIONAL ──────────────
     Every other route below is cache-first, which is correct for assets: a
     `?v=` stamp makes the URL itself the version, so a cache hit IS the right
     bytes. A navigation has no such stamp. The dashboard is served from the
     SAME URL every time, and its stylesheet is INLINED in the page, so a
     cache-first navigation pins the device to whatever build it first cached —
     a deployed fix never arrives, no matter how many times it is uploaded.

     That is not theoretical: it is why the header fix shipped and the phone
     showed the old bar indefinitely. The cache still serves the offline case
     below, so nothing is lost when the network is genuinely gone — the only
     thing given up is the millisecond saved by not revalidating the shell. */
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(STATIC_CACHE).then(cache => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request).then(cached => cached || caches.match('./dashboard.html')))
    );
    return;
  }

  // API requests (/server/api.php) — network first, cache fallback
  if (url.pathname.includes('/server/') || url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(DYNAMIC_CACHE).then(cache => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Pages (HTML) — NETWORK FIRST; the cache is only an offline fallback.
  // This was stale-while-revalidate, and that is exactly how a bad deploy
  // outlives its own fix on a device: the cached copy answers first, so the
  // user keeps seeing a page the server has already corrected, and the
  // background refresh only pays off on the *next* load. A shell page is small
  // — taking it from the network is not something a user can perceive, and it
  // guarantees that what the server serves is what is on screen. Offline still
  // works: the last good copy is in DYNAMIC_CACHE. (The stylesheets a page may
  // briefly miss are preloaded at boot by one-polish.js, so there is no
  // flash-of-unstyled-content to trade away here.)
  if (request.destination === 'document' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok) {
          const clone = response.clone();
          caches.open(DYNAMIC_CACHE).then(cache => cache.put(request, clone));
        }
        return response;
      }).catch(() => caches.match(request).then(cached => cached || caches.match('./dashboard.html')))
    );
    return;
  }

  // CSS and JS assets — NETWORK FIRST so iPhone Safari/PWA ALWAYS receives
  // layout/CSS fixes immediately on refresh (cache is offline fallback only).
  if (url.pathname.endsWith('.css') || url.pathname.endsWith('.js') || url.pathname.endsWith('.json')) {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(DYNAMIC_CACHE).then(cache => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Other static assets (images/icons/fonts) — stale-while-revalidate
  event.respondWith(
    caches.match(request)
      .then(cached => {
        const net = fetch(request).then(response => {
          if (response.status === 200) {
            const clone = response.clone();
            caches.open(DYNAMIC_CACHE).then(cache => cache.put(request, clone));
          }
          return response;
        }).catch(() => cached);
        return cached || net;
      })
      .catch(() => {
        // Return offline page for navigation requests
        if (request.mode === 'navigate') {
          return caches.match('./dashboard.html');
        }
      })
  );
});

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-tasks') {
    event.waitUntil(syncTasks());
  }
});

async function syncTasks() {
  // Sync pending tasks when back online
  const cache = await caches.open('one-pending');
  const requests = await cache.keys();
  for (const request of requests) {
    const response = await cache.match(request);
    const data = await response.json();
    await fetch(request, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    await cache.delete(request);
  }
}

// Push notifications — reach users even with ONE fully closed.
// Blackberry-style alert: wake the device with a strong vibration pattern,
// app-icon badge carrying the live unread COUNT, and a heads-up notification
// that re-alerts on every new message (renotify) like old BBM did.
self.addEventListener('push', (event) => {
  let data = { title: 'ONE', body: 'You have a new alert' };
  try { if (event.data) data = event.data.json(); } catch (e) {}
  const isCall = /^call-/.test(String(data.tag || ''));
  const count = (data.badge != null) ? Math.max(1, Math.min(99, +data.badge || 1)) : null;
  const countBody = count && !isCall ? ((count === 1 ? '1 new message' : count + ' new messages') + (data.body ? ' · ' + data.body : '')) : (data.body || '');
  event.waitUntil((async () => {
    try {
      const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
      // Test hook: let any VISIBLE page know the push arrived (used by E2E).
      // Hidden pages are woken further down via one-push-wake — never both,
      // or the page would chime/vibrate twice for one message.
      all.forEach(c => { if (c.visibilityState === 'visible') { try { c.postMessage({ type: 'one-push-received', data }); } catch (e) {} } });
      // Live unread badge on the app icon (Android/desktop; iOS PWA where supported)
      if (count != null && !isCall && navigator.setAppBadge) {
        try { await navigator.setAppBadge(count); } catch (e) {}
      }
      // ── INCOMING CALL: wake the phone into a full-screen call UI ──
      // Even if a ONE window is open but hidden (or on another tab), route the
      // call through the page so the full-screen ringing overlay + looping
      // ringtone + vibration start immediately — like the built-in dialer.
      if (isCall) {
        const target = all.find(c => c.url.includes('dashboard.html'));
        if (target) {
          try { target.postMessage({ type: 'one-call-ring', data: {
            callId: data.callId || (String(data.tag || '').replace('call-', '')),
            from: data.from || (data.body || '').replace(' is calling you on ONE — tap to answer', ''),
            fromPin: data.fromPin || '', kind: data.kind || 'audio' } }); } catch (e) {}
          try { if (target.focused !== true && 'focus' in target) await target.focus(); } catch (e) {}
          return; // the page now runs the call UI — skip the OS banner
        }
        // No open window: AUTO-OPEN THE APP (like the built-in dialer waking
        // the phone), then post the loud backup notification.
        try { await clients.openWindow(data.url || './dashboard.html'); } catch (e) {}
        await self.registration.showNotification(data.title || '📞 Incoming call', {
          body: data.body || 'Someone is calling you on ONE',
          icon: '/icons/icon-192.png',
          badge: '/icons/icon-96.png',
          vibrate: [500, 200, 500, 200, 750, 200, 500, 200, 500],
          requireInteraction: true,
          tag: data.tag || 'one',
          renotify: true,
          silent: false,
          data: { url: data.url || './dashboard.html', call: true }
        });
        return;
      }
      // If the app is visible, the in-app alert already fired — stay quiet
      if (all.some(c => c.visibilityState === 'visible')) return;
      // Hidden-but-open ONE windows: route the wake through the page so the
      // heads-up alert banner + chime fire even when hidden.
      const hidden = all.find(c => c.visibilityState === 'hidden');
      if (hidden) {
        try { hidden.postMessage({ type: 'one-push-wake', data }); } catch (e) {}
      }
      // No ONE window at all: auto-open the app so the alert + pending count
      // show immediately — messages wake the device like regular SMS.
      if (!all.length) { try { await clients.openWindow(data.url || './dashboard.html'); } catch (e) {} }
      await self.registration.showNotification(data.title || 'ONE', {
        body: countBody,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-96.png',
        vibrate: [200, 120, 200, 120, 300],
        requireInteraction: false,
        tag: data.tag || 'one',
        renotify: data.renotify !== false,
        silent: !!data.silent,
        data: { url: data.url || './dashboard.html', badge: count }
      });
    } catch (e) {}
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const d = event.notification.data || {};
  const isCall = !!d.call;
  const url = d.url || './dashboard.html';
  // Chat deep links: the server stamps every new-message push with
  // url '/dashboard.html?chat=<senderPin>'. An ALREADY-OPEN app is focused
  // (never re-navigated), so without this the URL was silently dropped and
  // tapping a message notification merely woke the app. Extract the pin and
  // hand it to the page; when no window exists, openWindow(url) boots the
  // dashboard with ?chat= and the page-side handler opens the thread.
  let chatPin = '';
  try { const m = /[?&]chat=([^&]+)/.exec(url); if (m) chatPin = decodeURIComponent(m[1]); } catch (e) {}
  event.waitUntil((async () => {
    try { if (navigator.clearAppBadge) await navigator.clearAppBadge(); } catch (e) {}
    const clientList = await clients.matchAll({ type: 'window' });
    for (const client of clientList) {
      if (client.url.includes('dashboard.html') && 'focus' in client) {
        await client.focus();
        if (isCall) {
          try { client.postMessage({ type: 'one-call-ring', data: { callId: d.callId || '', from: 'ONE User', fromPin: '', kind: 'audio', answerNow: true } }); } catch (e) {}
        }
        if (chatPin) {
          try { client.postMessage({ type: 'one-push-open', data: { pin: chatPin } }); } catch (e) {}
        }
        return;
      }
    }
    return clients.openWindow(url);
  })());
});

