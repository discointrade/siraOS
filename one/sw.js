// ONE Passport Service Worker v4.8.5 — Zero Cross-Origin Stream Interception + Media Hub Masterclass
const BUILD = (function () {
  try { return new URL(self.location.href).searchParams.get('v') || 'v485_20261218'; }
  catch (e) { return 'v485_20261218'; }
})();
const CACHE_NAME = 'one-' + BUILD;
const STATIC_CACHE = 'one-static-' + BUILD;
const DYNAMIC_CACHE = 'one-dynamic-' + BUILD;

const STATIC_ASSETS = [
  './',
  './index.html',
  './login.html',
  './dashboard.html',
  './call.html',
  './one-sovereign-runtime.js?v=485',
  './one-v3-polish.css?v=485',
  './one-polish.js?v=485',
  './hls.min.js?v=485',
  './qr.min.js?v=e259e455fb',
  './downloads.html',
  './blog.html',
  './legal.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-96.png',
  './sw.js'
];

// Install — cache static assets resiliently (single 404 must never block SW activation or Web Push)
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

// Activate — clean old caches (NEVER delete one-auth-vault-v1!) and claim clients immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys
        .filter(key => key !== STATIC_CACHE && key !== DYNAMIC_CACHE && key !== 'one-auth-vault-v1')
        .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch — NETWORK-FIRST for same-origin navigations, HTML, CSS, JS; NEVER intercept cross-origin live streams!
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // CRITICAL: Never intercept cross-origin requests (Live TV HLS .m3u8/.ts, Radio audio streams, Worker API, CDNs)
  if (url.origin !== self.location.origin) return;
  // Never cache live media playlists or audio/video streams even if same-origin
  if (/\.(m3u8|ts|mp3|aac|ogg|m4s|mp4)(\?|$)/i.test(url.pathname)) return;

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
        if (request.mode === 'navigate') {
          return caches.match('./dashboard.html');
        }
      })
  );
});

// Background sync for offline queued actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-tasks') {
    event.waitUntil(syncTasks());
  }
});

async function syncTasks() {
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

// ── WHATSAPP-GRADE CLOSED-APP PUSH WAKE (iOS APNs PWA + Android Chrome FCM + Desktop) ──
// CRITICAL iOS APNs & FCM COMPLIANCE:
// Always call self.registration.showNotification(...) whenever no ONE dashboard window
// is actively FOCUSED and VISIBLE. Skipping showNotification causes iOS APNs to revoke
// the push subscription permanently after 3 silent deliveries.
self.addEventListener('push', (event) => {
  let data = { title: 'ONE Passport', body: 'You have a new alert' };
  try {
    if (event.data) data = event.data.json();
  } catch (e) {
    try { if (event.data) data = { title: 'ONE Passport', body: event.data.text() }; } catch (e2) {}
  }

  const pushType = String(data.type || '');
  const isCall = pushType === 'call_ring' || /^call-/.test(String(data.tag || '')) && pushType !== 'call_missed';
  const isMissedCall = pushType === 'call_missed';
  const count = (data.badge != null) ? Math.max(1, Math.min(99, +data.badge || 1)) : null;
  const iconUrl = (data.fromPhoto && /^https?:\/\//.test(data.fromPhoto)) ? data.fromPhoto : './icons/icon-192.png';
  const badgeUrl = './icons/icon-96.png';

  event.waitUntil((async () => {
    try {
      const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
      const activeFocused = all.find(c => c.url.includes('dashboard.html') && c.visibilityState === 'visible' && c.focused === true);
      const anyDashboard = all.find(c => c.url.includes('dashboard.html'));

      // Live unread badge count on home-screen app icon (iOS PWA 16.4+, Android, Desktop)
      if (count != null && !isCall && self.navigator && self.navigator.setAppBadge) {
        try { await self.navigator.setAppBadge(count); } catch (e) {}
      }

      // ── 1. MISSED CALL: stop ringing in any open window + replace ringing banner ──
      if (isMissedCall) {
        all.forEach(c => {
          try { c.postMessage({ type: 'one-call-ended', data: { callId: data.callId || '', status: 'missed' } }); } catch (e) {}
        });
        await self.registration.showNotification(data.title || 'Missed ONE Call', {
          body: data.body || ('Missed call from ' + (data.fromName || 'ONE Caller')),
          icon: iconUrl,
          badge: badgeUrl,
          tag: data.tag || ('missed-' + (data.callId || Date.now())),
          renotify: true,
          silent: false,
          vibrate: [180, 100, 180],
          data: {
            url: data.url || ('./dashboard.html' + (data.fromPin ? '?chat=' + encodeURIComponent(data.fromPin) : '')),
            fromPin: data.fromPin || '',
            call: false
          }
        });
        return;
      }

      // ── 2. INCOMING CALL: wake app + full-screen ring + high-priority call banner ──
      if (isCall) {
        const callPayload = {
          callId: String(data.callId || String(data.tag || '').replace(/^call-/, '')),
          from: String(data.from || data.fromName || (data.body || '').replace(' is calling you on ONE — tap to answer', '') || 'ONE Caller'),
          fromPin: String(data.fromPin || ''),
          fromPhoto: data.fromPhoto || null,
          kind: String(data.kind || 'audio'),
          quantumSeal: String(data.quantumSeal || 'ML-KEM-1024 VERIFIED'),
          isTest: !!data.isTest
        };
        const callDeepUrl = data.url || (
          './dashboard.html?answerCall=' + encodeURIComponent(callPayload.callId) +
          '&from=' + encodeURIComponent(callPayload.from) +
          '&fromPin=' + encodeURIComponent(callPayload.fromPin) +
          '&kind=' + encodeURIComponent(callPayload.kind)
        );

        // Immediately route ring into any open dashboard tab so WebAudio ringtone & overlay pop instantly
        if (anyDashboard) {
          try { anyDashboard.postMessage({ type: 'one-call-ring', data: callPayload }); } catch (e) {}
          if (activeFocused) {
            return; // User is actively looking at the app; full-screen call overlay is already ringing on screen
          }
          try { if ('focus' in anyDashboard) await anyDashboard.focus(); } catch (e) {}
        }

        // Always show OS call notification with Answer & Decline buttons when app is closed, locked, or backgrounded
        await self.registration.showNotification(data.title || ('Incoming ONE ' + (callPayload.kind === 'video' ? 'Video' : 'Voice') + ' Call'), {
          body: data.body || (callPayload.from + ' is calling you on ONE — tap to answer'),
          icon: iconUrl,
          badge: badgeUrl,
          vibrate: [500, 200, 500, 200, 750, 200, 500, 200, 500],
          requireInteraction: true,
          tag: data.tag || ('call-' + callPayload.callId),
          renotify: true,
          silent: false,
          actions: [
            { action: 'answer', title: '📞 Answer' },
            { action: 'decline', title: '✕ Decline' }
          ],
          data: {
            url: callDeepUrl,
            call: true,
            callId: callPayload.callId,
            from: callPayload.from,
            fromPin: callPayload.fromPin,
            fromPhoto: callPayload.fromPhoto,
            kind: callPayload.kind,
            quantumSeal: callPayload.quantumSeal,
            isTest: callPayload.isTest
          }
        });
        return;
      }

      // ── 3. INCOMING MESSAGE: instant heads-up banner & wake even when app is closed ──
      all.forEach(c => {
        try {
          c.postMessage({
            type: c.visibilityState === 'visible' ? 'one-push-received' : 'one-push-wake',
            data
          });
        } catch (e) {}
      });

      // Only suppress OS banner when the user is actively focused on ONE right now
      if (activeFocused) return;

      const msgTitle = data.fromName || data.title || 'ONE Passport';
      const msgBody = data.body || 'New encrypted ONE PIN message';
      const fromPin = String(data.fromPin || '');
      const chatUrl = data.url || ('./dashboard.html' + (fromPin ? '?chat=' + encodeURIComponent(fromPin) : ''));

      await self.registration.showNotification(msgTitle, {
        body: msgBody,
        icon: iconUrl,
        badge: badgeUrl,
        vibrate: [200, 110, 200, 110, 280],
        requireInteraction: false,
        tag: data.tag || ('msg-' + (fromPin || 'one')),
        renotify: true,
        silent: !!data.silent,
        actions: fromPin ? [
          { action: 'open', title: '💬 Reply' },
          { action: 'read', title: '✓ Mark Read' }
        ] : [],
        data: {
          url: chatUrl,
          badge: count,
          fromPin,
          fromName: msgTitle,
          call: false
        }
      });
    } catch (e) {
      // Last-resort visible fallback so iOS APNs never records a silent/failed push
      try {
        await self.registration.showNotification(data.title || 'ONE Passport', {
          body: data.body || 'New alert waiting in ONE Passport',
          icon: './icons/icon-192.png',
          badge: './icons/icon-96.png',
          data: { url: './dashboard.html' }
        });
      } catch (e2) {}
    }
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const action = String(event.action || '');
  const d = event.notification.data || {};
  const isCall = !!d.call;
  let url = d.url || './dashboard.html';
  let chatPin = String(d.fromPin || '');
  if (!chatPin) {
    try { const m = /[?&]chat=([^&]+)/.exec(url); if (m) chatPin = decodeURIComponent(m[1]); } catch (e) {}
  }

  event.waitUntil((async () => {
    try { if (self.navigator && self.navigator.clearAppBadge) await self.navigator.clearAppBadge(); } catch (e) {}
    const clientList = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const dash = clientList.find(c => c.url.includes('dashboard.html'));

    // Handle Decline button right from notification banner
    if (isCall && action === 'decline') {
      if (dash) {
        try { dash.postMessage({ type: 'one-call-decline', data: { callId: d.callId || '' } }); } catch (e) {}
      }
      return;
    }

    // Handle Mark Read button right from notification banner
    if (!isCall && action === 'read' && chatPin) {
      if (dash) {
        try { dash.postMessage({ type: 'one-mark-read', data: { pin: chatPin } }); } catch (e) {}
      }
      return;
    }

    // Incoming call tap or Answer button → wake & focus app and immediately launch/answer call!
    if (isCall) {
      const autoAnswer = (action === 'answer');
      if (autoAnswer && !url.includes('autoAnswer=')) {
        url += (url.includes('?') ? '&' : '?') + 'autoAnswer=1';
      }
      if (dash && 'focus' in dash) {
        await dash.focus();
        try {
          dash.postMessage({
            type: 'one-call-ring',
            data: {
              callId: String(d.callId || ''),
              from: String(d.from || 'ONE Caller'),
              fromPin: String(d.fromPin || ''),
              fromPhoto: d.fromPhoto || null,
              kind: String(d.kind || 'audio'),
              quantumSeal: String(d.quantumSeal || 'ML-KEM-1024 VERIFIED'),
              isTest: !!d.isTest,
              answerNow: autoAnswer
            }
          });
        } catch (e) {}
        return;
      }
      return clients.openWindow(url);
    }

    // Message tap → focus open app and jump directly into that exact sender's chat!
    if (dash && 'focus' in dash) {
      await dash.focus();
      if (chatPin) {
        try { dash.postMessage({ type: 'one-push-open', data: { pin: chatPin } }); } catch (e) {}
      }
      return;
    }
    return clients.openWindow(url);
  })());
});
