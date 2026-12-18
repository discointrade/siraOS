/* ONE updater — tells a returning visitor that a newer build is live instead of
 * letting them keep running yesterday's JavaScript.
 *
 * Two channels, both read from the site itself (no build step):
 *   • /version.json          — the web / PWA release (bumped by a deploy)
 *   • /android-version.json  — the APK channel (sha256 of the published APK)
 *
 * A service worker will happily keep serving a cached bundle, so "the deploy
 * succeeded" is not the same as "this visitor is running it". This panel closes
 * that gap: when the served version differs from the one this browser last ran,
 * the visitor gets a pinned bottom strip with one button that clears the ONE
 * caches, asks the service worker to update, and reloads.
 *
 * It never blocks the page: the strip sits above the install bar, can be
 * dismissed, and simply returns on the next load while the build is stale.
 */
(function () {
  var SEEN_KEY = 'oneSeenBuild';
  var PANEL_ID = 'one-update-panel';
  var readSeen = function () { try { return localStorage.getItem(SEEN_KEY); } catch (e) { return null; } };
  var writeSeen = function (v) { try { localStorage.setItem(SEEN_KEY, v); } catch (e) {} };
  /* ── AN ANSWER THAT OUTLIVES THE TAB ──────────────────────────────────────
     The session flag alone could not stop this panel from coming back: it is
     cleared the moment the page is loaded fresh, and the reload the Update
     button itself performs IS a fresh load — so on a device whose bytes did not
     move, the panel was rebuilt on the very next load, which reads exactly like
     "I clicked Update and it never goes away". The answer is now written to
     localStorage against the exact served signature it was given for, and the
     gate below refuses to raise the panel for a signature that has already been
     answered. A genuinely newer release has a different signature, so a future
     build is still announced — only the one that has been dealt with stays
     dealt with. */
  var ANSWERED_KEY = 'oneUpdateAnswered';
  var AUTO_KEY = 'oneAutoAppliedBuild';
  var readAnswered = function () { try { return localStorage.getItem(ANSWERED_KEY); } catch (e) { return null; } };
  var writeAnswered = function (v) { try { localStorage.setItem(ANSWERED_KEY, v); } catch (e) {} };
  var readAutoApplied = function () { try { return localStorage.getItem(AUTO_KEY); } catch (e) { return null; } };
  var writeAutoApplied = function (v) { try { localStorage.setItem(AUTO_KEY, v); } catch (e) {} };
  var currentServed = '';
  var checkingNow = false;
  var getJSON = function (url) {
    return fetch(url + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  };

  function isPageBusy() {
    try {
      var ae = document.activeElement;
      if (!ae) return false;
      var tag = (ae.tagName || '').toUpperCase();
      if ((tag === 'INPUT' || tag === 'TEXTAREA') && String(ae.value || '').trim().length > 0) return true;
      if (ae.isContentEditable && String(ae.textContent || '').trim().length > 0) return true;
    } catch (e) {}
    return false;
  }

  /* The APK response carries a multi-hour cache window, so the raw URL keeps
   * serving the previous build after a release. Every link therefore carries the
   * published hash — a new build is always a URL nothing has cached yet. */
  function apkHref(apk) {
    var base = (apk && apk.apk) || '../downloads/OnePassport-Mobile-v10.5.0.apk';
    var stamp = apk && apk.sha256 ? String(apk.sha256).slice(0, 10) : '';
    return stamp ? base + (base.indexOf('?') < 0 ? '?' : '&') + 'v=' + stamp : base;
  }

  /* ── THE NOTICE LEAVES THE MOMENT IT IS USED ────────────────────────────
     Clearing caches, updating the worker and reloading takes a second or more
     on a phone. Leaving the notice on screen through that is what makes people
     tap Update twice, so the panel is taken down FIRST and the update happens
     behind it. One owner for "remove the notice": the ✕ and the Update button
     both call this, so the two can never drift apart. */
  function hidePanel() {
    /* ── AND IT STAYS ANSWERED ─────────────────────────────────────────────
       The module's gate runs on every load and the app's own version check on
       a five-minute timer; without a remembered answer a notice that had
       already been used could be built again a few minutes later, which is the
       "I dismissed it and it keeps coming back" report. One flag, cleared only
       when the page is loaded fresh. */
    try { sessionStorage.setItem('oneNoticeAnswered', '1'); } catch (e) {}
    /* The durable half: this exact release has now been dealt with on this
       device, so neither this tab nor the one the update reloads into may
       raise the panel for it again. */
    if (currentServed) writeAnswered(currentServed);
    var bar = document.getElementById(PANEL_ID);
    try { document.body.classList.remove('one-update-open'); } catch (e) {}
    if (!bar) return;
    try { bar.style.transform = 'translateY(100%)'; bar.style.opacity = '0'; } catch (e) {}
    setTimeout(function () { try { bar.remove(); } catch (e) {} }, 180);
  }

  function updateNow(apkUrl) {
    var jobs = [];
    try {
      if (window.caches && caches.keys) {
        jobs.push(caches.keys().then(function (keys) {
          return Promise.all(keys.filter(function (k) { return k !== 'one-auth-vault-v1'; }).map(function (k) { return caches.delete(k); }));
        }));
      }
    } catch (e) {}
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        jobs.push(navigator.serviceWorker.getRegistrations().then(function (regs) {
          return Promise.all(regs.map(function (r) {
            /* The update() PROMISE is what says the new worker is fetched and
               installed. The previous code fired r.update() and dropped the
               promise on the floor, so the reload below raced the install: the
               page came back under the OLD worker, which is the very thing the
               reload was meant to replace. Wait for it, and ask the incoming
               worker to take over instead of merely asking. */
            var updated = Promise.resolve().then(function () { return r.update(); }).catch(function () {});
            return updated.then(function () {
              var waiting = r.waiting || r.installing;
              if (waiting) { try { waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {} }
            });
          }));
        }));
      }
    } catch (e) {}
    Promise.all(jobs).catch(function () {}).then(function () {
      // An APK user cannot be updated by reloading a web page: send them to the
      // published file instead.
      if (apkUrl) { window.location.href = apkUrl; return; }
      window.location.reload();
    });
  }

  function showPanel(web, apk) {
    if (document.getElementById(PANEL_ID)) return;
    var bar = document.createElement('div');
    bar.id = PANEL_ID;
    bar.setAttribute('role', 'status');
    var version = (web && web.version) ? web.version : '';
    var hasApk = !!(apk && apk.sha256);
    var offline = document.getElementById('pwa-install-banner');
    bar.innerHTML = [
      '<style>',
      '#' + PANEL_ID + ' { position: fixed; left: 0; right: 0; bottom: 0; z-index: 9998; display: flex; align-items: center; gap: 14px;',
      '  padding: 12px 20px calc(12px + env(safe-area-inset-bottom, 0px)); background: linear-gradient(135deg, #4F46E5, #7C3AED);',
      '  color: #fff; font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; box-shadow: 0 -10px 40px rgba(79,70,229,.35);',
      '  animation: oneUpdIn .45s cubic-bezier(.16,1,.3,1); }',
      '@keyframes oneUpdIn { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }',
      '#' + PANEL_ID + ' .oup-txt { flex: 1; font-size: 13.5px; line-height: 1.5; }',
      '#' + PANEL_ID + ' .oup-txt b { font-weight: 800; }',
      '#' + PANEL_ID + ' .oup-go { padding: 10px 20px; border-radius: 100px; border: none; background: #fff; color: #4F46E5; font-weight: 800; font-size: 13.5px; cursor: pointer; font-family: inherit; }',
      '#' + PANEL_ID + ' .oup-go:hover { transform: translateY(-1px); }',
      '#' + PANEL_ID + ' .oup-x { width: 28px; height: 28px; border-radius: 50%; border: none; background: rgba(255,255,255,.16); color: #fff; cursor: pointer; font-size: 14px; line-height: 1; font-family: inherit; }',
      'body.one-update-open .footer { padding-bottom: calc(120px + env(safe-area-inset-bottom, 0px)); }',
      'body:has(#mTabbar) #' + PANEL_ID + ' { left: 16px; right: 16px; bottom: calc(var(--one-dock-h, 64px) + 8px); border-radius: 20px; padding-bottom: 12px; }',
      '@media (max-width: 560px) { #' + PANEL_ID + ' { gap: 10px; padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px)); } #' + PANEL_ID + ' .oup-txt { font-size: 12.5px; } }',
      '</style>',
      '<div class="oup-txt">',
      '<b>A newer version of ONE is ready' + (version ? ' (v' + version + ')' : '') + '.</b> Update to load it.',
      '</div>',
      hasApk ? '<a class="oup-go" id="one-update-apk" style="text-decoration:none;display:inline-flex;align-items:center" href="' + apkHref(apk) + '">APK ↗</a>' : '',
      '<button class="oup-go" id="one-update-go">Update now</button>',
      '<button class="oup-x" id="one-update-x" aria-label="Dismiss update notice">✕</button>'
    ].join('');
    document.body.appendChild(bar);
    // Sit above the install bar when both are up, so neither hides the other.
    if (offline) bar.style.bottom = Math.ceil(offline.getBoundingClientRect().height) + 'px';
    document.body.classList.add('one-update-open');

    document.getElementById('one-update-go').addEventListener('click', function () {
      hidePanel();
      /* ── "UPDATE NOW" LOADS THE WEB RELEASE. IT IS NOT THE APK. ───────────
         `hasApk` is true for EVERY release — the Android app is always
         published, so android-version.json always carries a sha256. Passing the
         APK URL here therefore sent a bookmark visitor to a 56 MB download
         instead of loading the web app they were just told about: the page
         stayed on the old shell and nothing on screen changed. That is the
         "I tapped Update and the phone is still the old one" report.
         The APK has its OWN link beside this button ("APK ↗", rendered only
         when a signed build is actually published). This button means "load the
         release I was just told about" — which for a web visitor is the page. */
      updateNow(null);
    });
    document.getElementById('one-update-x').addEventListener('click', hidePanel);
  }

  function checkUpdate() {
    /* On dashboard.html, window.ONE_UPDATER already owns version polling,
       idle-aware auto-reload, ONE_STORE durability, and #oneUpdateBar. */
    if (window.ONE_UPDATER || checkingNow) return;
    checkingNow = true;
    var running = (function () {
      var m = document.querySelector('meta[name="one-version"]');
      return m ? String(m.getAttribute('content') || '') : '';
    })();
    Promise.all([getJSON('./version.json'), getJSON('./android-version.json'), getJSON('./app-version.json')]).then(function (res) {
      checkingNow = false;
      var web = res[0] || {};
      var apk = res[1] || {};
      var appCfg = res[2] || {};
      var webVer = String(web.version || (appCfg.web && appCfg.web.version) || '');
      if (!webVer) return;
      if (!web.version) web.version = webVer;
      var served = webVer + '|' + (apk.sha256 || 'none');
      currentServed = served;

      if (running && running === webVer) {
        writeSeen(served);
        return;
      }

      try { if (sessionStorage.getItem('oneNoticeAnswered') === '1') return; } catch (e) {}
      if (readAnswered() === served) return;
      var seen = readSeen();
      if (!seen && !running) { writeSeen(served); return; }
      if (seen === served && !running) return;
      if (seen === served && running === webVer) return;

      // NEVER force auto-reload on public marketing/landing pages (causes iPhone double-load flash/shaking!).
      // Only silently update the SW in the background and show a quiet dismissible banner if stale.
      var isPublicPage = !/\/dashboard\.html/i.test(location.pathname || '');
      var autoApply = !isPublicPage && !(appCfg && appCfg.update && appCfg.update.autoApplyWeb === false);
      if (autoApply && !isPageBusy() && readAutoApplied() !== served) {
        writeAutoApplied(served);
        writeSeen(served);
        writeAnswered(served);
        updateNow(null);
        return;
      }
      if (isPublicPage) {
        writeSeen(served);
        try {
          if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
            navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { try { r.update(); } catch (e) {} }); }).catch(function () {});
          }
        } catch (e) {}
        return;
      }

      setTimeout(function () { writeSeen(served); showPanel(web, apk); }, 1200);
    }).catch(function () { checkingNow = false; });
  }

  window.addEventListener('load', function () {
    checkUpdate();
    setInterval(checkUpdate, 300000);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') checkUpdate();
  });
  window.addEventListener('online', checkUpdate);
})();
