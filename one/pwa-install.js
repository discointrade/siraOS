// ONE PWA — Install Prompt Banner (all browsers, all platforms)
// Chromium desktop/Android → real one-tap install prompt. iOS Safari/Chrome/
// Firefox and every other browser → platform-aware "Add to Home Screen"
// guidance with offline note.
// The panel is pinned flush to the bottom of the page and STAYS there until the
// visitor deals with it — no timer hides it mid-scroll, because a bar that
// vanishes on its own is how a page ends up looking like nothing was offered.
// "Later" parks it for the rest of this browser session (it returns next visit),
// the ✕ parks it for 30 days, and installing retires it for a year.
(function() {
  // Detect ANY installed native app / Android WebView / iOS standalone / WebClip — NEVER show install banner inside an installed app!
  const isInstalledApp = () => {
    try {
      const ua = navigator.userAgent || '';
      const q = location.search || '';
      if (window.OneAndroid || window.UniqueEyeBridge || window.PulseAndroidBridge) return true;
      if (/OnePassportAndroid|UniqueEyeVisionAI|PulseStudio|; wv\)/i.test(ua)) return true;
      if (/[?&](platform=android|platform=ios|source=pwa|app=1)/i.test(q)) return true;
      if (document.referrer && document.referrer.startsWith('android-app://')) return true;
      if (window.navigator.standalone === true) return true;
      if (window.matchMedia && (
        window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.matchMedia('(display-mode: minimal-ui)').matches
      )) return true;
      if (localStorage.getItem('one_installed_native') === '1') return true;
    } catch (e) {}
    return false;
  };
  if (isInstalledApp()) {
    try {
      localStorage.setItem('one_installed_native', '1');
      document.documentElement.classList.add('one-native-app', 'pwa-installed');
    } catch (e) {}
    return;
  }

  const LATER_KEY = 'oneInstallLater';
  const HIDE_KEY = 'oneInstallHiddenUntil';
  const DAY_MS = 24 * 60 * 60 * 1000;
  const readStore = (store, key) => { try { return store.getItem(key); } catch (e) { return null; } };
  const writeStore = (store, key, value) => { try { store.setItem(key, value); } catch (e) {} };
  let dismissedUntil = (() => {
    const v = Number(readStore(localStorage, HIDE_KEY));
    return Number.isFinite(v) && v > 0 ? v : 0;
  })();
  let parkedThisSession = readStore(sessionStorage, LATER_KEY) === '1';

  let deferredPrompt = null;

  /* Android can install the real app from a file, so the panel offers that
     first: a browser "install this site" shortcut is not the same product as
     the APK, which runs full-screen, works offline and updates itself on every
     release. The manifest CI rewrites on every build is the source of truth —
     with no sha256 published yet there is nothing to download, and the button
     falls back to the normal install flow rather than pointing at a 404. */
  const APK_URL = '../downloads/OnePassport-Native-v4.6.0.apk';
  const APK_MANIFEST = './android-version.json';
  const canInstallApk = () => /android/i.test(navigator.userAgent || '');

  // Listen for beforeinstallprompt (Chromium — the only browser that fires it)
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    showInstallBanner();
  });

  function getPlatform() {
    const ua = navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); // iPadOS 13+
    if (ios) return 'ios';
    if (ua.includes('android')) return 'android';
    if (ua.includes('win')) return 'windows';
    if (ua.includes('mac')) return 'macos';
    if (ua.includes('linux')) return 'linux';
    return 'other';
  }

  const isStandalone = () => isInstalledApp();

  // Never show install guidance inside an installed app or on dashboard.html when native
  function maybeShowGuidance() {
    if (deferredPrompt || isStandalone()) return;
    if (parkedThisSession || Date.now() < dismissedUntil) return;
    showInstallBanner();
  }
  setTimeout(maybeShowGuidance, 2500);

  /* ?install=1 — the download page's "Install ONE as an app" button lands here,
     so an explicit request for the panel opens it at once instead of after the
     2.5s beat. Any other ONE page can do the same through window.ONE_INSTALL. */
  if (/[?&]install=1/.test(location.search || '')) setTimeout(showInstallBanner, 40);
  window.ONE_INSTALL = { show: showInstallBanner, isStandalone: () => isStandalone() };
  setInterval(maybeShowGuidance, 30000);

  function showInstallBanner() {
    if (document.getElementById('pwa-install-banner')) return;
    const platform = getPlatform();
    const banner = document.createElement('div');
    banner.id = 'pwa-install-banner';
    banner.innerHTML = `
      <style>
        /* Pinned flush to the bottom of the page — viewport-fixed, so it stays
           there while the page scrolls, until the visitor installs, taps Later
           or closes it. */
        #pwa-install-banner {
          position: fixed; bottom: 0; left: 0; right: 0; z-index: 9997;
          background: rgba(10, 17, 34, 0.96);
          border-top: 1px solid var(--bg4, rgba(255,255,255,0.08));
          color: #F8FAFC;
          padding: 13px 22px calc(13px + env(safe-area-inset-bottom, 0px));
          display: flex; align-items: center; justify-content: space-between; gap: 16px;
          box-shadow: 0 -10px 44px rgba(0,0,0,0.22);
          animation: slideUpPwa 0.5s cubic-bezier(0.16, 1, 0.3, 1);
          font-family: 'Inter', -apple-system, sans-serif;
        }
        #pwa-install-banner .pwa-banner-close { position: absolute; top: 8px; right: 10px; width: 26px; height: 26px; border-radius: 50%; border: none; background: transparent; color: #CBD5E1; font-size: 15px; line-height: 1; cursor: pointer; transition: background .2s, color .2s; font-family: inherit; }
        #pwa-install-banner .pwa-banner-close:hover { background: rgba(255,255,255,0.14); color: #FFFFFF; }
        @keyframes slideUpPwa { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        #pwa-install-banner .pwa-banner-content { display: flex; align-items: center; gap: 16px; flex: 1; }
        #pwa-install-banner .pwa-banner-icon { width: 42px; height: 42px; border-radius: 12px; background: linear-gradient(135deg, #4F46E5, #7C3AED); display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; color: #fff; }
        #pwa-install-banner .pwa-banner-text h3 { font-size: 15px; font-weight: 700; margin-bottom: 2px; color: #FFFFFF; }
        #pwa-install-banner .pwa-banner-text p { font-size: 13px; color: #CBD5E1; margin: 0; }
        #pwa-install-banner .pwa-banner-actions { display: flex; gap: 8px; flex-shrink: 0; }
        #pwa-install-banner .pwa-btn-install { padding: 10px 24px; border-radius: 100px; background: #4F46E5; color: white; border: none; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.2s; font-family: inherit; }
        #pwa-install-banner .pwa-btn-install:hover { background: #7C3AED; transform: translateY(-1px); }
        #pwa-install-banner .pwa-btn-dismiss { padding: 10px 16px; border-radius: 100px; background: rgba(255,255,255,0.14); color: #F1F5F9; border: 1px solid rgba(255,255,255,0.28); font-size: 14px; cursor: pointer; transition: all 0.2s; font-family: inherit; }
        #pwa-install-banner .pwa-btn-dismiss:hover { border-color: var(--accent, #7C3AED); color: #FFFFFF; }
        /* A slim bar even on a phone: stacked, it ate a third of the screen and
           covered whatever was at the bottom of the page. */
        @media (max-width: 640px) {
          #pwa-install-banner { gap: 10px; padding: 11px 14px calc(11px + env(safe-area-inset-bottom, 0px)); }
          #pwa-install-banner .pwa-banner-icon { width: 36px; height: 36px; font-size: 18px; }
          #pwa-install-banner .pwa-banner-text h3 { font-size: 13.5px; }
          #pwa-install-banner .pwa-banner-text p { font-size: 11.5px; }
          #pwa-install-banner .pwa-btn-install { padding: 9px 16px; font-size: 13px; }
          #pwa-install-banner .pwa-btn-dismiss { padding: 9px 12px; font-size: 13px; }
        }
        /* While the bar is pinned it owns the bottom band of the screen: give the
           content the same clearance, or the last stretch of every screen (a
           class card in ONE Learn, a task, a contact, the site footer) stays
           behind it and taps there land on the bar instead of the page. */
        body.pwa-banner-open .content {
          padding-bottom: calc(160px + env(safe-area-inset-bottom, 0px)) !important;
        }
        body.pwa-banner-open .footer { padding-bottom: calc(120px + env(safe-area-inset-bottom, 0px)); }
      </style>
      <div class="pwa-banner-content">
        <div class="pwa-banner-icon" style="background:none;padding:0;overflow:hidden"><svg viewBox="0 0 42 42" width="42" height="42" aria-hidden="true" style="display:block;border-radius:12px"><defs><linearGradient id="onePwaBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#071024"/><stop offset="55%" stop-color="#0C2D6B"/><stop offset="100%" stop-color="#0A1633"/></linearGradient></defs><rect width="42" height="42" rx="11" fill="url(#onePwaBg)"/><circle cx="21" cy="21" r="12" fill="none" stroke="#38BDF8" stroke-width="2.6"/><rect x="19.3" y="14" width="3.4" height="14" rx="1.7" fill="#F8FAFC"/></svg></div>
        <div class="pwa-banner-text">
          <h3>Install ONE System App</h3>
          <p>Full-screen OS integration, device contacts sync &amp; offline access.</p>
        </div>
      </div>
      <button class="pwa-banner-close" id="pwa-close-btn" aria-label="Close install panel" title="Don't ask again for 30 days">✕</button>
      <div class="pwa-banner-actions">
        <button class="pwa-btn-install" id="pwa-install-btn">Install App</button>
        <button class="pwa-btn-dismiss" id="pwa-dismiss-btn">Later</button>
      </div>
    `;
    document.body.appendChild(banner);
    document.body.classList.add('pwa-banner-open');
    const dropBanner = () => {
      document.body.classList.remove('pwa-banner-open');
      banner.remove();
    };

    const installBtn = document.getElementById('pwa-install-btn');
    if (canInstallApk()) {
      fetch(APK_MANIFEST, { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : null))
        .then(m => {
          if (!m || !m.sha256) return;   // no build published yet
          // The APK is served with a 4-hour cache window, so a new build reuses
          // the old URL. Key the download on the published hash instead: a fresh
          // release always produces a URL no proxy has ever cached.
          const base = m.apk || APK_URL;
          const stamp = String(m.sha256).slice(0, 10);
          installBtn.dataset.apk = base + (base.indexOf('?') < 0 ? '?' : '&') + 'v=' + stamp;
          installBtn.textContent = 'Download APK';
          installBtn.title = (m.name || 'ONE') + ' for Android'
            + (m.version ? ' v' + m.version : '') + ' — offline, self-updating';
        })
        .catch(() => {});
    }

    installBtn.addEventListener('click', async () => {
      const apk = installBtn.dataset.apk;
      if (apk) {
        // A real download, not window.open: the visitor keeps the page, and the
        // panel leaves as soon as the file is on its way.
        const a = document.createElement('a');
        a.href = apk;
        a.download = 'OnePassport-Native-v4.6.0.apk';
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
        droppedAfterApk();
        dropBanner();
        return;
      }
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        deferredPrompt = null;
        dropBanner();
        // Installed (or the prompt was used up): stop asking for a year.
        dismissedUntil = Date.now() + 365 * DAY_MS;
        writeStore(localStorage, HIDE_KEY, String(dismissedUntil));
        if (outcome === 'accepted') showInstallSuccess();
      } else {
        showManualInstall(platform);
        dropBanner();
      }
    });

    // They have the file; asking again for a year is noise.
    const droppedAfterApk = () => {
      dismissedUntil = Date.now() + 365 * DAY_MS;
      writeStore(localStorage, HIDE_KEY, String(dismissedUntil));
    };

    const animateOut = () => {
      document.body.classList.remove('pwa-banner-open');
      banner.style.animation = 'slideUpPwa 0.3s ease reverse';
      setTimeout(() => banner.remove(), 300);
    };

    // "Later" parks the bar for the rest of this browsing session only.
    document.getElementById('pwa-dismiss-btn').addEventListener('click', () => {
      parkedThisSession = true;
      writeStore(sessionStorage, LATER_KEY, '1');
      animateOut();
    });

    // The ✕ is the "stop asking" route: 30 days of quiet, then one reminder.
    const closeBtn = document.getElementById('pwa-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', () => {
      dismissedUntil = Date.now() + 30 * DAY_MS;
      writeStore(localStorage, HIDE_KEY, String(dismissedUntil));
      animateOut();
    });
  }

  function showInstallSuccess() {
    const toast = document.createElement('div');
    toast.style.cssText = `position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); padding: 14px 28px; border-radius: 100px; background: #10B981; color: white; font-size: 14px; font-weight: 600; z-index: 10001; box-shadow: 0 8px 30px rgba(16,185,129,0.3); animation: slideUpPwa 0.3s ease; font-family: 'Inter', sans-serif;`;
    toast.textContent = '✅ ONE installed! Find it on your home screen.';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
  }

  function showManualInstall(platform) {
    // Beautiful in-page walkthrough (no ugly alert) — per browser, incl. iOS
    const steps = {
      ios: [
        'Tap the <b>Share</b> button <span style="font-size:16px">⬆︎</span> at the bottom of Safari',
        'Scroll and tap <b>Add to Home Screen</b>',
        'Tap <b>Add</b> — ONE installs with full offline support'
      ],
      android: [
        'Tap the <b>⋮</b> menu (top right of your browser)',
        'Tap <b>Add to Home screen</b> or <b>Install app</b>',
        'Confirm — ONE installs with full offline support'
      ],
      macos: [
        '<b>Safari:</b> File menu → <b>Add to Dock</b>',
        '<b>Chrome/Edge:</b> click the <b>⊕ install</b> icon in the address bar'
      ],
      windows: [
        'Click the <b>⊕ install</b> icon in the address bar (Chrome/Edge)',
        'Or menu <b>⋮</b> → <b>Install ONE</b>'
      ],
      linux: [
        'Click the <b>⊕ install</b> icon in the address bar',
        'Or browser menu → <b>Install ONE</b>'
      ],
      other: [
        'Open your browser menu and choose <b>Add to Home Screen</b> or <b>Install</b>'
      ]
    };
    const list = (steps[platform] || steps.other).map((s, i) =>
      `<div style="display:flex;gap:12px;align-items:flex-start;margin-bottom:10px"><div style="min-width:22px;height:22px;border-radius:50%;background:#4F46E5;color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center">${i + 1}</div><div style="font-size:13px;color:var(--text2,rgba(255,255,255,0.85));line-height:1.5">${s}</div></div>`
    ).join('');
    const overlay = document.createElement('div');
    overlay.id = 'pwa-install-modal';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:10001;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(6px)';
    overlay.onclick = e => { if (e.target === overlay) overlay.remove(); };
    overlay.innerHTML = `
      <div style="background:var(--bg2,#1A1A2E);border:1px solid var(--bg4,rgba(255,255,255,0.12));border-radius:22px;padding:28px;max-width:400px;width:100%;font-family:'Inter',-apple-system,sans-serif;color:var(--text,#fff)">
        <div style="text-align:center;margin-bottom:16px"><div style="width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#4F46E5,#7C3AED);display:flex;align-items:center;justify-content:center;font-size:30px;margin:0 auto 12px">📲</div><h3 style="font-size:18px;font-weight:800">Install ONE</h3><p style="font-size:12px;color:var(--text3,rgba(255,255,255,0.55));margin-top:4px">Full-screen app · instant loading · ${platform === 'ios' ? 'works offline once added' : 'full offline support'}</p></div>
        ${list}
        <button onclick="document.getElementById('pwa-install-modal').remove()" style="width:100%;padding:13px;border:none;border-radius:100px;background:#4F46E5;color:#fff;font-size:14px;font-weight:700;cursor:pointer;margin-top:8px;font-family:inherit">Got it</button>
      </div>`;
    document.body.appendChild(overlay);
  }

  // App installed natively or via prompt → stop prompting for good.
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    dismissedUntil = Infinity;
    if (rearmTimer) { clearInterval(rearmTimer); rearmTimer = null; }
    const b = document.getElementById('pwa-install-banner');
    if (b) b.remove();
    if (navigator.clearAppBadge) try { navigator.clearAppBadge(); } catch (e) {}
  });

  // Standalone can flip without an appinstalled event (some browsers):
  // stop the loop the moment the app runs installed.
  rearmTimer = setInterval(() => { if (isStandalone()) window.dispatchEvent(new Event('appinstalled')); }, 15000);
})();
