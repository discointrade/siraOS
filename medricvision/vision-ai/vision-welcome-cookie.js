/* ==========================================================================
   SIR A STUDIOS & MEDRICVISION — Unified Serene Welcome Preloader
   (First-Visit / 24h Window / New-IP Detection) & Luxury Cookie Consent
   ========================================================================== */

(function () {
  'use strict';

  const DAY_MS = 24 * 60 * 60 * 1000;
  const WELCOME_MS = 6800; // Calm, comfortable reading time while main site preloads

  function detectSiteProfile() {
    const path = (location.pathname || '').toLowerCase();
    const isVisionAI =
      location.hostname === 'visionai.medricvision.local' ||
      path.includes('/vision-ai');
    const isMedricVision = !isVisionAI && path.includes('/medricvision');

    if (isVisionAI) {
      return {
        scope: 'vision_ai',
        icon: './icon-192.png',
        eyebrow: 'MEDRICVISION AI · PRELOADING WORKSPACE',
        title: 'MedricVision AI',
        intro:
          'Welcome to the world’s first AI Vision Digital Twin™, live quality-gated Smart Eye Scan, 3D Digital Eye Model, Digital Eye Lab, Emergency Triage, Telemedicine, and Multi-Clinic Optician SaaS platform.',
        devName: 'Nosakhare Alex Usiomoifo (Sir A)',
        company: 'Sir A Studios & NT Network Solutions',
        partner: 'MedricVision Ophthalmic Practice & Diagnostic Medical Centre · Osapa London, Lekki, Lagos (Dr. Loretta O. Ekechukwu)',
        siteUrl: 'https://discointrade.github.io/siraOS/',
        email: 'nosa.telecom@msn.com',
        accentA: '#002991',
        accentB: '#008cff',
        hasBottomDock: true
      };
    }

    if (isMedricVision) {
      return {
        scope: 'medricvision',
        icon: './vision-ai/icon-192.png',
        eyebrow: 'MEDRICVISION OPHTHALMIC PRACTICE · LEKKI · LAGOS',
        title: 'MedricVision Ophthalmic Practice & Diagnostic Medical Centre',
        intro:
          'Welcome to Lekki’s premier ophthalmic practice & computerized diagnostic medical centre offering comprehensive eye exams, OCT/CVF glaucoma workups, cataract & vitreoretinal surgery, 32+ HMOs, First-Friday free screenings (G06–08 Triangle Business Place, Osapa London, Lekki), and the MedricVision AI mobile ecosystem.',
        devName: 'Nosakhare Alex Usiomoifo (Sir A)',
        company: 'Sir A Studios & NT Network Solutions',
        partner: 'MedricVision Ophthalmic Practice & Diagnostic Medical Centre · Medical Director: Dr. Loretta O. Ekechukwu',
        siteUrl: 'https://discointrade.github.io/siraOS/',
        email: 'nosa.telecom@msn.com',
        accentA: '#002991',
        accentB: '#008cff',
        hasBottomDock: false
      };
    }

    // Default: siraOS Official Website (resolve root icon cleanly)
    const root =
      window.SiraCommerce && typeof window.SiraCommerce.getSiteRoot === 'function'
        ? window.SiraCommerce.getSiteRoot()
        : './';
    return {
      scope: 'siraos',
      icon: root + 'media/brand/sira-os-mark-white.svg',
      eyebrow: 'SIRAOS SOVEREIGN ECOSYSTEM · PRELOADING',
      title: 'siraOS · Sir A Studios',
      intro:
        'Welcome to the official platform for siraOS 10 Kibo (10.0.7 LTS), 106 native offline-AI desktop apps, SQOV-1024 post-quantum security, ONE Passport, PulseStudio, and MedricVision AI.',
      devName: 'Nosakhare Alex Usiomoifo (Sir A)',
      company: 'Sir A Studios & NT Network Solutions',
      partner: 'United States & Global Sovereign Software Operations',
      siteUrl: 'https://discointrade.github.io/siraOS/',
      email: 'nosa.telecom@msn.com',
      accentA: '#2563eb',
      accentB: '#0ea5e9',
      hasBottomDock: false
    };
  }

  function injectStyles(cfg) {
    if (document.getElementById('siraWelcomeCookieStyles')) return;
    const style = document.createElement('style');
    style.id = 'siraWelcomeCookieStyles';
    style.textContent = `
      /* ---- SERENE MINIMALIST WELCOME & PRELOADER CURTAIN ---- */
      #siraWelcomeVeil {
        position: fixed;
        inset: 0;
        z-index: 99998;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background:
          radial-gradient(circle at 20% 15%, rgba(14, 165, 233, 0.14) 0%, transparent 48%),
          radial-gradient(circle at 82% 85%, rgba(0, 180, 204, 0.12) 0%, transparent 46%),
          linear-gradient(160deg, #040917 0%, #07122b 52%, #040a1a 100%);
        color: #f4f8ff;
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, Inter, system-ui, sans-serif;
        opacity: 1;
        transition: opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.55s ease;
        -webkit-font-smoothing: antialiased;
      }
      #siraWelcomeVeil.leaving {
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
      }
      .sw-card {
        width: 100%;
        max-width: 540px;
        background: rgba(11, 22, 48, 0.72);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border: 1px solid rgba(148, 194, 255, 0.18);
        border-radius: 28px;
        padding: 34px 30px 26px;
        box-shadow: 0 32px 84px rgba(0, 0, 0, 0.58);
        text-align: center;
      }
      .sw-logo {
        width: 68px;
        height: 68px;
        object-fit: contain;
        border-radius: 18px;
        padding: 4px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.14);
        margin: 0 auto 18px;
        display: block;
      }
      .sw-eyebrow {
        font-size: 0.68rem;
        font-weight: 800;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #7dd3fc;
        margin-bottom: 10px;
      }
      .sw-title {
        margin: 0 0 12px;
        font-size: clamp(1.48rem, 3.8vw, 2.02rem);
        font-weight: 850;
        letter-spacing: -0.03em;
        line-height: 1.16;
        color: #ffffff !important;
      }
      .sw-intro {
        margin: 0 auto 22px;
        font-size: 0.91rem;
        line-height: 1.62;
        color: rgba(218, 232, 255, 0.86);
        max-width: 460px;
      }
      .sw-meta {
        text-align: left;
        background: rgba(4, 10, 24, 0.52);
        border: 1px solid rgba(148, 184, 255, 0.14);
        border-radius: 16px;
        padding: 14px 16px;
        margin-bottom: 20px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 0.79rem;
      }
      .sw-meta-row {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .sw-meta-k {
        color: #8aa3cc;
        font-weight: 600;
      }
      .sw-meta-v {
        color: #f8fbff;
        font-weight: 750;
        text-align: right;
      }
      .sw-prog-track {
        width: 100%;
        height: 4px;
        border-radius: 999px;
        background: rgba(148, 184, 255, 0.16);
        overflow: hidden;
        margin-bottom: 12px;
      }
      .sw-prog-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: linear-gradient(90deg, ${cfg.accentA}, ${cfg.accentB});
        transition: width 0.25s linear;
      }
      .sw-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        font-size: 0.74rem;
        color: #8aa3cc;
      }
      .sw-skip {
        background: transparent;
        border: 1px solid rgba(148, 184, 255, 0.24);
        color: #e2eeff;
        border-radius: 999px;
        padding: 5px 13px;
        font: inherit;
        font-size: 0.74rem;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.16s ease, border-color 0.16s ease;
      }
      .sw-skip:hover {
        background: rgba(255, 255, 255, 0.10);
        border-color: rgba(148, 184, 255, 0.45);
      }

      /* ---- STYLISH LUXURY GLASS COOKIE CONSENT BAR & MODAL ---- */
      #siraCookieBanner {
        position: fixed;
        left: 16px;
        bottom: 16px;
        z-index: 9500;
        width: min(470px, calc(100% - 32px));
        background: rgba(9, 19, 44, 0.92);
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
        border: 1px solid rgba(148, 194, 255, 0.24);
        border-radius: 22px;
        padding: 18px 18px 16px;
        color: #f4f8ff;
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, Inter, system-ui, sans-serif;
        box-shadow: 0 22px 58px rgba(2, 6, 20, 0.56), 0 0 0 1px rgba(255, 255, 255, 0.05) inset;
        transform: translateY(20px);
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease, visibility 0.35s ease;
      }
      #siraCookieBanner.open {
        transform: translateY(0);
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
      }
      @media (max-width: 960px) {
        #siraCookieBanner.dock-lift {
          bottom: calc(82px + env(safe-area-inset-bottom, 0px));
        }
      }
      @media (max-width: 520px) {
        #siraCookieBanner {
          left: 12px;
          right: 12px;
          width: auto;
          padding: 15px 14px 14px;
          border-radius: 18px;
        }
        .sw-card {
          padding: 24px 18px 20px;
          border-radius: 22px;
        }
        .sw-meta-row {
          flex-direction: column;
          gap: 1px;
        }
        .sw-meta-v {
          text-align: left;
        }
      }
      .sc-head {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 8px;
      }
      .sc-badge-ico {
        width: 34px;
        height: 34px;
        border-radius: 11px;
        background: linear-gradient(135deg, ${cfg.accentA}, ${cfg.accentB});
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 1.05rem;
        flex-shrink: 0;
        box-shadow: 0 6px 16px rgba(14, 165, 233, 0.28);
      }
      .sc-title {
        font-size: 0.93rem;
        font-weight: 800;
        letter-spacing: -0.015em;
        margin: 0;
        color: #ffffff;
      }
      .sc-sub {
        font-size: 0.72rem;
        color: #7dd3fc;
        font-weight: 700;
      }
      .sc-desc {
        margin: 0 0 13px;
        font-size: 0.79rem;
        line-height: 1.52;
        color: rgba(216, 230, 252, 0.85);
      }
      .sc-actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        align-items: center;
      }
      .sc-btn {
        border-radius: 11px;
        padding: 9px 14px;
        font: inherit;
        font-size: 0.77rem;
        font-weight: 800;
        cursor: pointer;
        border: 1px solid rgba(148, 194, 255, 0.24);
        background: rgba(255, 255, 255, 0.07);
        color: #f4f8ff;
        transition: all 0.16s ease;
        flex: 1;
        min-width: 96px;
        text-align: center;
      }
      .sc-btn:hover {
        background: rgba(255, 255, 255, 0.14);
        border-color: rgba(148, 194, 255, 0.44);
      }
      .sc-btn.accept {
        background: linear-gradient(135deg, ${cfg.accentA}, ${cfg.accentB});
        border-color: transparent;
        color: #ffffff;
        box-shadow: 0 8px 22px rgba(14, 165, 233, 0.28);
      }
      .sc-btn.accept:hover {
        filter: brightness(1.08);
      }

      /* Cookie Preferences Modal */
      #siraCookieModal {
        position: fixed;
        inset: 0;
        z-index: 99990;
        background: rgba(3, 8, 22, 0.76);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, Inter, system-ui, sans-serif;
      }
      #siraCookieModal.open {
        display: flex;
      }
      .scm-box {
        width: 100%;
        max-width: 480px;
        max-height: 90dvh;
        overflow-y: auto;
        background: #0a1634;
        color: #f4f8ff;
        border: 1px solid rgba(148, 194, 255, 0.28);
        border-radius: 24px;
        padding: 22px;
        box-shadow: 0 28px 72px rgba(0, 0, 0, 0.62);
      }
      .scm-box h2, #siraCookieBanner h3 {
        color: #ffffff !important;
      }
      .scm-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 13px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(148, 184, 255, 0.14);
        margin-bottom: 9px;
      }
      .scm-row strong { display: block; font-size: 0.85rem; color: #fff; }
      .scm-row span { display: block; font-size: 0.75rem; color: #9eb3d9; margin-top: 2px; }
      .scm-switch {
        position: relative;
        width: 44px;
        height: 25px;
        flex-shrink: 0;
      }
      .scm-switch input {
        opacity: 0;
        width: 0;
        height: 0;
      }
      .scm-slider {
        position: absolute;
        inset: 0;
        border-radius: 999px;
        background: rgba(148, 184, 255, 0.25);
        cursor: pointer;
        transition: background 0.2s ease;
      }
      .scm-slider::before {
        content: "";
        position: absolute;
        width: 19px;
        height: 19px;
        left: 3px;
        top: 3px;
        border-radius: 50%;
        background: #ffffff;
        transition: transform 0.2s ease;
      }
      .scm-switch input:checked + .scm-slider {
        background: linear-gradient(135deg, #10b981, #0ea5e9);
      }
      .scm-switch input:checked + .scm-slider::before {
        transform: translateX(19px);
      }
      .scm-switch input:disabled + .scm-slider {
        opacity: 0.72;
        cursor: not-allowed;
      }
    `;
    document.head.appendChild(style);
  }

  async function fetchPublicIp() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return '';
    const endpoints = [
      { url: 'https://api.ipify.org?format=json', pick: (d) => d && d.ip },
      { url: 'https://ipwho.is/', pick: (d) => d && d.success && d.ip }
    ];
    for (const ep of endpoints) {
      try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 2400);
        const r = await fetch(ep.url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
        clearTimeout(tid);
        if (!r.ok) continue;
        const data = await r.json();
        const ip = ep.pick(data);
        if (ip && typeof ip === 'string' && ip.length >= 6) return ip.trim();
      } catch (_) {}
    }
    return '';
  }

  function showWelcomeCurtain(cfg, onComplete) {
    if (document.getElementById('siraWelcomeVeil')) return;
    const veil = document.createElement('div');
    veil.id = 'siraWelcomeVeil';
    veil.setAttribute('role', 'dialog');
    veil.setAttribute('aria-modal', 'true');
    veil.setAttribute('aria-label', `Welcome to ${cfg.title}`);

    veil.innerHTML = `
      <div class="sw-card">
        <img src="${cfg.icon}" alt="${cfg.title}" class="sw-logo" onerror="this.style.display='none'" />
        <div class="sw-eyebrow">${cfg.eyebrow}</div>
        <h1 class="sw-title">${cfg.title}</h1>
        <p class="sw-intro">${cfg.intro}</p>
        <div class="sw-meta">
          <div class="sw-meta-row"><span class="sw-meta-k">Developer &amp; Architect</span><span class="sw-meta-v">${cfg.devName}</span></div>
          <div class="sw-meta-row"><span class="sw-meta-k">Technology Company</span><span class="sw-meta-v">${cfg.company}</span></div>
          <div class="sw-meta-row"><span class="sw-meta-k">Clinical / Network Partner</span><span class="sw-meta-v">${cfg.partner}</span></div>
          <div class="sw-meta-row"><span class="sw-meta-k">Official Contact</span><span class="sw-meta-v">${cfg.email}</span></div>
        </div>
        <div class="sw-prog-track"><div class="sw-prog-fill" id="swProgFill"></div></div>
        <div class="sw-foot">
          <span id="swStatusTxt">Preloading workspace into local cache…</span>
          <button type="button" class="sw-skip" id="swSkipBtn">Continue →</button>
        </div>
      </div>
    `;
    document.body.appendChild(veil);

    const fill = document.getElementById('swProgFill');
    const status = document.getElementById('swStatusTxt');
    const start = Date.now();
    let closed = false;

    function finish() {
      if (closed) return;
      closed = true;
      clearInterval(tick);
      if (fill) fill.style.width = '100%';
      if (status) status.textContent = 'Ready · Cached for 24 hours';
      veil.classList.add('leaving');
      setTimeout(() => {
        veil.remove();
        if (typeof onComplete === 'function') onComplete();
      }, 560);
    }

    const tick = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / WELCOME_MS) * 100));
      const rem = Math.max(1, Math.ceil((WELCOME_MS - elapsed) / 1000));
      if (fill) fill.style.width = pct + '%';
      if (status) {
        status.textContent =
          pct >= 96
            ? 'Workspace preloaded & cached…'
            : `Preloading experience into local cache… (${rem}s)`;
      }
      if (elapsed >= WELCOME_MS) finish();
    }, 120);

    document.getElementById('swSkipBtn').addEventListener('click', finish);
  }

  function mountCookieSystem(cfg, delayMs) {
    const CONSENT_KEY = 'mv_cookie_consent_v1_' + cfg.scope;

    function readConsent() {
      try {
        return JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null');
      } catch (_) {
        return null;
      }
    }

    function saveConsent(prefs) {
      const payload = {
        essential: true,
        analytics: !!prefs.analytics,
        personalization: !!prefs.personalization,
        updatedAt: new Date().toISOString(),
        scope: cfg.scope
      };
      try {
        localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
      } catch (_) {}
      const banner = document.getElementById('siraCookieBanner');
      const modal = document.getElementById('siraCookieModal');
      if (banner) banner.classList.remove('open');
      if (modal) modal.classList.remove('open');
      if (window.MVVision && typeof window.MVVision.toast === 'function') {
        window.MVVision.toast('Cookie & privacy preferences saved ✓');
      } else if (window.SiraCommerce && typeof window.SiraCommerce.showToast === 'function') {
        window.SiraCommerce.showToast('Cookie & privacy preferences saved ✓');
      }
    }

    function ensureCookieDom() {
      if (!document.getElementById('siraCookieBanner')) {
        const b = document.createElement('aside');
        b.id = 'siraCookieBanner';
        if (cfg.hasBottomDock) b.className = 'dock-lift';
        b.setAttribute('role', 'region');
        b.setAttribute('aria-label', 'Cookie and Privacy Consent');
        b.innerHTML = `
          <div class="sc-head">
            <span class="sc-badge-ico">🛡️</span>
            <div>
              <h3 class="sc-title">Privacy &amp; Cookie Consent</h3>
              <div class="sc-sub">${cfg.title} · Zero-Trust Local Vault</div>
            </div>
          </div>
          <p class="sc-desc">
            We use essential storage to cache your preloaded workspace, secure sessions, currency, and accessibility settings—plus optional analytics to continuously optimize speed.
          </p>
          <div class="sc-actions">
            <button type="button" class="sc-btn accept" id="scAcceptAll">Accept All</button>
            <button type="button" class="sc-btn" id="scEssentialOnly">Essential Only</button>
            <button type="button" class="sc-btn" id="scCustomize">Customize</button>
          </div>
        `;
        document.body.appendChild(b);

        document.getElementById('scAcceptAll').addEventListener('click', () =>
          saveConsent({ analytics: true, personalization: true })
        );
        document.getElementById('scEssentialOnly').addEventListener('click', () =>
          saveConsent({ analytics: false, personalization: false })
        );
        document.getElementById('scCustomize').addEventListener('click', openCookieSettings);
      }

      if (!document.getElementById('siraCookieModal')) {
        const m = document.createElement('div');
        m.id = 'siraCookieModal';
        m.setAttribute('role', 'dialog');
        m.setAttribute('aria-modal', 'true');
        m.setAttribute('aria-label', 'Cookie Preferences');
        m.innerHTML = `
          <div class="scm-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
              <div>
                <h2 style="margin:0;font-size:1.08rem;font-weight:850;">🛡️ Cookie &amp; Storage Preferences</h2>
                <div style="font-size:0.75rem;color:#7dd3fc;">${cfg.company} · GDPR &amp; NDPR Compliant</div>
              </div>
              <button type="button" id="scmCloseBtn" aria-label="Close" style="background:rgba(255,255,255,0.08);border:1px solid rgba(148,184,255,0.22);color:#fff;width:32px;height:32px;border-radius:10px;cursor:pointer;font-size:0.95rem;">✕</button>
            </div>
            <p style="margin:0 0 14px;font-size:0.8rem;color:#b8cceb;line-height:1.5;">
              Manage how ${cfg.title} uses local storage and cookies on this device. You can update your choices anytime.
            </p>
            <div class="scm-row">
              <div><strong>Essential &amp; Security Storage</strong><span>Always active · Preload cache, Zero-Trust PIN vault, cart, and core functionality.</span></div>
              <label class="scm-switch"><input type="checkbox" checked disabled /><span class="scm-slider"></span></label>
            </div>
            <div class="scm-row">
              <div><strong>Performance &amp; Speed Diagnostics</strong><span>Helps measure page responsiveness and detect rendering errors without ad tracking.</span></div>
              <label class="scm-switch"><input type="checkbox" id="scmAnalytics" checked /><span class="scm-slider"></span></label>
            </div>
            <div class="scm-row">
              <div><strong>Personalization &amp; Workspace Memory</strong><span>Remembers Dark/Light mode, language, Low-Vision accessibility scale, and preferred clinic/currency.</span></div>
              <label class="scm-switch"><input type="checkbox" id="scmPersonal" checked /><span class="scm-slider"></span></label>
            </div>
            <div class="sc-actions" style="margin-top:16px;">
              <button type="button" class="sc-btn accept" id="scmSaveBtn">Save Preferences</button>
              <button type="button" class="sc-btn" id="scmAcceptAllBtn">Accept All</button>
            </div>
          </div>
        `;
        document.body.appendChild(m);

        document.getElementById('scmCloseBtn').addEventListener('click', () => m.classList.remove('open'));
        m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('open'); });
        document.getElementById('scmSaveBtn').addEventListener('click', () => {
          saveConsent({
            analytics: document.getElementById('scmAnalytics').checked,
            personalization: document.getElementById('scmPersonal').checked
          });
        });
        document.getElementById('scmAcceptAllBtn').addEventListener('click', () =>
          saveConsent({ analytics: true, personalization: true })
        );
      }
    }

    function openCookieSettings() {
      ensureCookieDom();
      const cur = readConsent();
      if (cur) {
        const a = document.getElementById('scmAnalytics');
        const p = document.getElementById('scmPersonal');
        if (a) a.checked = !!cur.analytics;
        if (p) p.checked = !!cur.personalization;
      }
      document.getElementById('siraCookieModal').classList.add('open');
    }

    ensureCookieDom();
    if (!readConsent()) {
      setTimeout(() => {
        const b = document.getElementById('siraCookieBanner');
        if (b && !readConsent()) b.classList.add('open');
      }, delayMs);
    }

    window.SiraWelcomeCookie = window.SiraWelcomeCookie || {};
    window.SiraWelcomeCookie.openCookieSettings = openCookieSettings;
    window.SiraWelcomeCookie.previewWelcome = () => showWelcomeCurtain(cfg);
  }

  function boot() {
    // NEVER show website preload welcome veil or cookie banner inside ANY installed mobile app, Android APK, iOS standalone app, or Vision AI edition app!
    try {
      const ua = navigator.userAgent || '';
      const q = location.search || '';
      const host = (location.hostname || '').toLowerCase();
      if (
        host.endsWith('.medricvision.local') ||
        window.MedricVisionBridge ||
        window.OneAndroid ||
        window.PulseAndroidBridge ||
        document.documentElement.hasAttribute('data-edition') ||
        /MedricVisionVisionAI|OnePassportAndroid|PulseStudio|; wv\)/i.test(ua) ||
        /[?&](app=1|platform=android|platform=ios|source=pwa)/i.test(q) ||
        window.navigator.standalone === true ||
        (window.matchMedia && (
          window.matchMedia('(display-mode: standalone)').matches ||
          window.matchMedia('(display-mode: fullscreen)').matches
        ))
      ) {
        return;
      }
    } catch (_) {}
    const cfg = detectSiteProfile();
    injectStyles(cfg);

    const GATE_KEY = 'sira_welcome_gate_v1_' + cfg.scope;
    const SESS_KEY = 'sira_welcome_sess_v1_' + cfg.scope;
    const params = new URLSearchParams(location.search || '');
    const forcePreview = params.get('preview_welcome') === '1';

    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(GATE_KEY) || 'null');
    } catch (_) {}

    const now = Date.now();
    const within24h = !!(saved && typeof saved.firstVisitTs === 'number' && (now - saved.firstVisitTs) < DAY_MS);
    const seenThisSession = !!sessionStorage.getItem(SESS_KEY);

    function writeGate(ipValue) {
      const rec = {
        firstVisitTs: Date.now(),
        lastIp: ipValue || (saved && saved.lastIp) || 'cached-offline',
        preloaded: true
      };
      try {
        localStorage.setItem(GATE_KEY, JSON.stringify(rec));
        sessionStorage.setItem(SESS_KEY, '1');
      } catch (_) {}
      return rec;
    }

    if (forcePreview || !saved || (!within24h && !seenThisSession)) {
      // First-time visit OR closed & reopened after 24 hours: show serene Welcome while main site preloads
      writeGate(saved && saved.lastIp ? saved.lastIp : 'cached-offline');
      fetchPublicIp().then((ip) => {
        if (ip) {
          try {
            const cur = JSON.parse(localStorage.getItem(GATE_KEY) || '{}');
            cur.lastIp = ip;
            localStorage.setItem(GATE_KEY, JSON.stringify(cur));
          } catch (_) {}
        }
      });
      showWelcomeCurtain(cfg, () => mountCookieSystem(cfg, 350));
    } else {
      // Reload or revisit within 24h: NEVER flash Welcome! Mount cookie consent smoothly right away
      mountCookieSystem(cfg, 700);

      // Silently verify IP location in the background: ONLY show if user arrived from a genuinely NEW public IP within 24h!
      fetchPublicIp().then((liveIp) => {
        if (!liveIp) return;
        if (!saved.lastIp || saved.lastIp === 'cached-offline') {
          saved.lastIp = liveIp;
          try { localStorage.setItem(GATE_KEY, JSON.stringify(saved)); } catch (_) {}
          return;
        }
        if (liveIp !== saved.lastIp) {
          writeGate(liveIp);
          showWelcomeCurtain(cfg);
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
