/* ==========================================================================
   SiraDomains Lightbox & Centered Secure Checkout Popup (v4.0)
   - Top-Left Close Button (NEVER closes on outside click or Escape!)
   - Safari & Desktop Focus Guard: clicking the main browser behind the popup
     NEVER closes the order modal or popup — it immediately focuses the popup
     back to the front AND displays the unmistakable top-left Close notice!
   - Works natively with Sir A Browser (siraOS floating modal popup) & Safari.
   - Pure Sir A / SiraHost / SiraDomains branding (zero 3rd-party panel names).
   ========================================================================== */
(function () {
  'use strict';

  if (window.SiraDomainsLightbox && window.SiraDomainsLightbox.__v === 4) return;

  const STYLE_ID = 'sira-domains-lightbox-css-v4';
  const MODAL_ID = 'siraDomainsLightboxBackdrop';
  const RESELLER_RE = /^https?:\/\/(?:www\.)?(?:secureserver\.net|domains\.siraosstudio\.com)\//i;

  function isResellerOrderUrl(href) {
    if (!href) return false;
    if (!RESELLER_RE.test(href)) return false;
    if (/dcc\.secureserver\.net|email\.secureserver\.net/i.test(href)) return false;
    return true;
  }

  function getLogoSrc() {
    const p = location.pathname || '/';
    const segs = p.split('/').filter(Boolean);
    const hasRepoPrefix = segs[0] && segs[0].toLowerCase() === 'siraos';
    const depth = Math.max(0, segs.length - (hasRepoPrefix ? 1 : 0) - (p.endsWith('.html') ? 1 : 0));
    return (depth > 0 ? '../'.repeat(Math.min(depth, 3)) : './') + 'media/brand/sira-os-mark-white.svg?v=10.16';
  }

  function inferOrderMeta(url, fallback) {
    let title = String(fallback || '').replace(/[↗→🛒🔁📋✉⚡🌐🔒]/g, '').trim();
    let badge = 'SiraDomains Official Checkout · PLID 603012';
    let desc = 'Complete your live domain registration, cloud hosting plan, or Microsoft 365 order inside the secure SiraDomains window.';
    try {
      const u = new URL(url);
      const dom = u.searchParams.get('domainToCheck');
      if (dom) {
        const isTr = u.pathname.includes('transfer');
        title = isTr ? `Transfer Domain: ${dom}` : `Register Domain: ${dom}`;
        badge = isTr ? 'Domain Transfer (+1 Free Yr) · PLID 603012' : 'ICANN Live Domain Registration · PLID 603012';
        desc = isTr
          ? `Transfer ${dom} securely to SiraHost Cloud & SiraDomains with zero downtime and an automatic 1-year extension.`
          : `Secure ${dom} with instant ICANN registration, WHOIS privacy protection, DNSSEC, and SiraHost Cloud readiness.`;
      } else if (u.pathname.includes('microsoft-365')) {
        title = 'Microsoft 365 Custom Domain Email & Office';
        badge = 'Microsoft 365 Exchange · PLID 603012';
        desc = 'Order domain-branded Exchange Online email (@yourdomain.com), Microsoft Teams, 1 TB OneDrive, and Office apps.';
      } else if (u.pathname.includes('professional-email')) {
        title = 'Professional Business Email';
        badge = 'Custom @Domain Mail · PLID 603012';
        desc = 'Order lightweight custom-domain email with mobile IMAP/SMTP sync, calendars, contacts, and anti-spam protection.';
      } else if (u.pathname.includes('cpanel')) {
        title = 'SiraCloud Linux Web Hosting';
        badge = 'NVMe Linux Cloud Hosting · PLID 603012';
        desc = 'Launch turnkey Linux NVMe web hosting with 1-click apps, MySQL databases, and automatic SSL.';
      } else if (u.pathname.includes('wordpress')) {
        title = 'Managed WordPress Hosting';
        badge = 'Managed WordPress · PLID 603012';
        desc = 'High-speed managed WordPress with automated updates, daily backups, staging, and built-in CDN.';
      } else if (u.pathname.includes('business')) {
        title = 'Web Hosting Plus (Business)';
        badge = 'Dedicated Power Hosting · PLID 603012';
        desc = 'Dedicated CPU & RAM performance paired with SiraPanel simplicity for growing e-commerce and agency sites.';
      } else if (u.pathname.includes('vps')) {
        title = 'KVM VPS Hosting Servers';
        badge = 'Full Root KVM VPS · PLID 603012';
        desc = 'Scalable NVMe virtual private servers with full root SSH access, dedicated IPv4, and on-demand snapshots.';
      } else if (u.pathname.includes('website-builder')) {
        title = 'Website Builder + Online Store';
        badge = 'No-Code Website Builder · PLID 603012';
        desc = 'Create a responsive business website, appointment scheduler, and online store in minutes.';
      } else if (u.pathname.includes('ssl')) {
        title = u.pathname.includes('managed') ? 'Managed SSL Service' : 'SSL Certificates (256-Bit TLS)';
        badge = '256-Bit HTTPS Security · PLID 603012';
        desc = 'Protect visitor data with trusted single, wildcard, or multi-domain SSL certificates.';
      } else if (u.pathname.includes('website-security')) {
        title = 'Website Security (WAF & Malware Shield)';
        badge = 'Cloud WAF & Cleanup · PLID 603012';
        desc = 'Daily malware scans, cloud Web Application Firewall (WAF), DDoS mitigation, and automated cleanup.';
      } else if (u.pathname.includes('website-backup')) {
        title = 'Automated Website Backup';
        badge = 'Daily Cloud Snapshots · PLID 603012';
        desc = 'Automated daily cloud backups for site files and SQL databases with instant 1-click recovery.';
      } else if (!title || /^(buy(\s+now)?|order(\s+live)?|get started|deploy now|complete order)$/i.test(title)) {
        title = 'SiraHost Cloud & SiraDomains Storefront';
      }
    } catch (_) {
      if (!title) title = 'SiraHost Cloud & SiraDomains Storefront';
    }
    return { title, badge, desc };
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    ['sira-domains-lightbox-css-v2', 'sira-domains-lightbox-css-v3'].forEach((id) => {
      const old = document.getElementById(id);
      if (old) old.remove();
    });
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .sdlb-backdrop {
        position: fixed; inset: 0; z-index: 99998;
        background: rgba(6, 14, 34, 0.78);
        -webkit-backdrop-filter: blur(14px) saturate(160%);
        backdrop-filter: blur(14px) saturate(160%);
        display: none; align-items: center; justify-content: center;
        padding: 18px;
        box-sizing: border-box;
        animation: sdlbFade .16s ease-out;
      }
      .sdlb-backdrop.is-open { display: flex; }
      @keyframes sdlbFade { from { opacity: 0; } to { opacity: 1; } }
      @keyframes sdlbPop { from { opacity: 0; transform: translateY(12px) scale(0.975); } to { opacity: 1; transform: translateY(0) scale(1); } }
      @keyframes sdlbNudge {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        50% { transform: translateX(5px); }
        75% { transform: translateX(-3px); }
      }
      @keyframes sdlbClosePulse {
        0% { box-shadow: 0 0 0 0 rgba(251, 191, 36, 0.94), 0 0 20px rgba(251, 191, 36, 0.65); }
        70% { box-shadow: 0 0 0 13px rgba(251, 191, 36, 0), 0 0 24px rgba(251, 191, 36, 0.35); }
        100% { box-shadow: 0 0 0 0 rgba(251, 191, 36, 0); }
      }
      .sdlb-card {
        width: min(590px, 100%);
        background: #ffffff;
        color: #18212c;
        border-radius: 24px;
        border: 1.5px solid rgba(255, 255, 255, 0.72);
        box-shadow: 0 36px 90px -18px rgba(4, 10, 28, 0.66), 0 0 0 1px rgba(15, 23, 42, 0.08);
        overflow: hidden;
        animation: sdlbPop .2s cubic-bezier(.22, 1, .36, 1);
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        position: relative;
      }
      .sdlb-card.is-nudged { animation: sdlbNudge .32s ease; }
      .sdlb-head {
        background: linear-gradient(125deg, #06163a 0%, #0f2d6e 52%, #0066ff 100%);
        color: #ffffff;
        padding: 16px 20px;
        display: flex; align-items: center; justify-content: flex-start; gap: 14px;
      }
      .sdlb-close-left {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 7px 14px; border-radius: 999px;
        border: 1.5px solid rgba(255, 255, 255, 0.45);
        background: rgba(255, 255, 255, 0.16);
        color: #ffffff; cursor: pointer; font-size: 0.81rem; font-weight: 850;
        flex-shrink: 0; font-family: inherit;
        transition: background .15s ease, transform .15s ease, border-color .15s ease;
      }
      .sdlb-close-left:hover { background: #ef4444; border-color: #fca5a5; transform: scale(1.03); }
      .sdlb-close-left.is-highlighted {
        background: #f59e0b; color: #091224; border-color: #fef08a;
        animation: sdlbClosePulse 1.1s ease-out 2;
      }
      .sdlb-brand { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
      .sdlb-brand img { width: 30px; height: 30px; object-fit: contain; flex-shrink: 0; }
      .sdlb-head-title { font-weight: 850; font-size: 0.96rem; color: #ffffff; line-height: 1.25; }
      .sdlb-head-sub { font-size: 0.71rem; color: rgba(219, 234, 254, 0.92); margin-top: 2px; }
      .sdlb-outside-notice {
        display: none;
        align-items: center; gap: 10px;
        padding: 12px 18px;
        background: linear-gradient(90deg, #fffbeb 0%, #fef3c7 100%);
        border-bottom: 1.5px solid #f59e0b;
        color: #78350f;
        font-size: 0.82rem; font-weight: 780; line-height: 1.44;
      }
      .sdlb-outside-notice.is-visible { display: flex; }
      .sdlb-outside-arrow {
        display: inline-grid; place-items: center;
        width: 26px; height: 26px; border-radius: 999px;
        background: #f59e0b; color: #ffffff; font-size: 0.95rem; font-weight: 900; flex-shrink: 0;
      }
      .sdlb-body { padding: 22px 24px 20px; }
      .sdlb-badge {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 4px 12px; border-radius: 999px;
        background: #ecfdf5; border: 1px solid #a7f3d0;
        color: #047857; font-size: 0.72rem; font-weight: 820;
        margin-bottom: 10px; max-width: 100%;
      }
      .sdlb-item-title {
        font-family: 'Outfit', 'Inter', sans-serif;
        font-size: 1.32rem; font-weight: 880; color: #0f172a;
        margin: 0 0 8px; line-height: 1.24; word-break: break-word;
      }
      .sdlb-desc { font-size: 0.86rem; color: #475569; line-height: 1.58; margin: 0 0 16px; }
      .sdlb-status-box {
        display: flex; align-items: center; gap: 12px;
        padding: 13px 15px; border-radius: 14px;
        background: #f4f7fb; border: 1px solid #dbe4ef;
        margin-bottom: 18px; font-size: 0.82rem; color: #1e293b; line-height: 1.48;
      }
      .sdlb-pulse {
        width: 11px; height: 11px; border-radius: 50%; background: #10b981; flex-shrink: 0;
        box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.22);
      }
      .sdlb-pulse.blocked { background: #f59e0b; box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.22); }
      .sdlb-actions { display: flex; flex-direction: column; gap: 9px; }
      .sdlb-btn-primary {
        width: 100%; border: 0; border-radius: 13px; padding: 13px 18px;
        background: linear-gradient(135deg, #059669, #10b981); color: #ffffff;
        font-size: 0.9rem; font-weight: 840; cursor: pointer; font-family: inherit;
        box-shadow: 0 12px 26px -10px rgba(5, 150, 105, 0.55);
        transition: filter .15s ease, transform .15s ease;
      }
      .sdlb-btn-primary:hover { filter: brightness(1.06); transform: translateY(-1px); }
      .sdlb-btn-row { display: flex; gap: 9px; flex-wrap: wrap; }
      .sdlb-btn-sec {
        flex: 1 1 180px; border: 1.5px solid #cbd5e1; background: #ffffff; color: #0f172a;
        border-radius: 12px; padding: 10px 14px; font-size: 0.82rem; font-weight: 760;
        cursor: pointer; font-family: inherit; text-align: center; text-decoration: none;
      }
      .sdlb-btn-sec:hover { border-color: #0066ff; color: #0066ff; background: #f4f8ff; }
      .sdlb-foot {
        padding: 12px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0;
        display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
        font-size: 0.74rem; color: #64748b;
      }
    `;
    document.head.appendChild(style);
  }

  let currentUrl = '';
  let popupWin = null;
  let pollTimer = null;
  let noticeTimer = null;
  let openedAtMs = 0;

  function refocusPopupIfAlive() {
    if (popupWin && !popupWin.closed) {
      try {
        popupWin.focus();
        return true;
      } catch (_) {}
    }
    return false;
  }

  function showTopLeftCloseNotice(customHtml) {
    const notice = document.getElementById('sdlbOutsideNotice');
    const noticeTxt = document.getElementById('sdlbOutsideNoticeText');
    const closeBtn = document.getElementById('sdlbCloseBtn');
    const card = document.querySelector('#' + MODAL_ID + ' .sdlb-card');
    if (noticeTxt && customHtml) {
      noticeTxt.innerHTML = customHtml;
    } else if (noticeTxt) {
      noticeTxt.innerHTML = 'To close this order popup, please click the <strong>"✕ Close"</strong> button in the <strong>top-left corner</strong> of this window (or use your popup window\'s top-left close button).';
    }
    if (notice) notice.classList.add('is-visible');
    if (closeBtn) {
      closeBtn.classList.remove('is-highlighted');
      void closeBtn.offsetWidth;
      closeBtn.classList.add('is-highlighted');
    }
    if (card) {
      card.classList.remove('is-nudged');
      void card.offsetWidth;
      card.classList.add('is-nudged');
    }
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      if (closeBtn) closeBtn.classList.remove('is-highlighted');
    }, 2800);
  }

  function ensureMarkup() {
    injectStyles();
    let el = document.getElementById(MODAL_ID);
    if (el) return el;
    el = document.createElement('div');
    el.id = MODAL_ID;
    el.className = 'sdlb-backdrop';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'SiraDomains Secure Checkout');
    el.innerHTML = `
      <div class="sdlb-card">
        <div class="sdlb-head">
          <button type="button" class="sdlb-close-left" id="sdlbCloseBtn" aria-label="Close Order Window">✕ Close</button>
          <div class="sdlb-brand">
            <img src="${getLogoSrc()}" alt="siraOS">
            <div style="min-width:0;">
              <div class="sdlb-head-title">SiraDomains Secure Order Window</div>
              <div class="sdlb-head-sub">domains.siraosstudio.com · Official Branded Checkout · 256-Bit SSL</div>
            </div>
          </div>
        </div>
        <div class="sdlb-outside-notice" id="sdlbOutsideNotice" role="status" aria-live="polite">
          <span class="sdlb-outside-arrow" aria-hidden="true">↖</span>
          <span id="sdlbOutsideNoticeText">To close this order popup, please click the <strong>"✕ Close"</strong> button in the <strong>top-left corner</strong> of this window (or use your popup window's top-left close button).</span>
        </div>
        <div class="sdlb-body">
          <div class="sdlb-badge" id="sdlbBadge">● SiraDomains Official Checkout · PLID 603012</div>
          <h3 class="sdlb-item-title" id="sdlbTitle">SiraHost Cloud &amp; SiraDomains</h3>
          <p class="sdlb-desc" id="sdlbDesc"></p>
          <div class="sdlb-status-box">
            <span class="sdlb-pulse" id="sdlbPulse"></span>
            <div id="sdlbStatusText">Your centered SiraDomains cart &amp; checkout window is open. Complete payment there to activate your domain, hosting, or Microsoft 365 instantly.</div>
          </div>
          <div class="sdlb-actions">
            <button type="button" class="sdlb-btn-primary" id="sdlbLaunchBtn" data-no-lightbox="1">🔒 Bring Checkout Popup to Front / Open ↗</button>
            <div class="sdlb-btn-row">
              <a class="sdlb-btn-sec" id="sdlbTabFallback" href="#" target="_blank" rel="noopener" data-no-lightbox="1">Open in Full Browser Tab ↗</a>
              <button type="button" class="sdlb-btn-sec" id="sdlbDoneBtn">✓ Done · Return to Page</button>
            </div>
          </div>
        </div>
        <div class="sdlb-foot">
          <span>🔒 PCI-DSS L1 Checkout · Protected Order Modal</span>
          <span>Powered by <strong>SiraHost Cloud</strong></span>
        </div>
      </div>
    `;
    document.body.appendChild(el);
    // NEVER close when clicking outside the popup card — bring the checkout popup back to front & show top-left Close notice!
    el.addEventListener('click', (e) => {
      if (e.target === el) {
        e.preventDefault();
        e.stopPropagation();
        const refocused = refocusPopupIfAlive();
        showTopLeftCloseNotice(
          refocused
            ? 'Your SiraDomains checkout popup is still open and has been brought back to front. To close this order modal, click <strong>"✕ Close"</strong> in the <strong>top-left corner</strong>.'
            : 'To close this order popup, please click the <strong>"✕ Close"</strong> button in the <strong>top-left corner</strong> of this window (or use your browser window\'s top-left close control).'
        );
      }
    });
    document.getElementById('sdlbCloseBtn').addEventListener('click', closeLightbox);
    document.getElementById('sdlbDoneBtn').addEventListener('click', closeLightbox);
    document.getElementById('sdlbLaunchBtn').addEventListener('click', () => {
      if (!refocusPopupIfAlive()) {
        launchCenteredPopup(currentUrl);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.classList.contains('is-open')) {
        e.preventDefault();
        showTopLeftCloseNotice();
      }
    });
    // Safari & Desktop Guard: if the user clicks the main browser window behind the open checkout popup,
    // NEVER close the popup or modal — bring the popup back to front (where permitted) and show the clear notice!
    window.addEventListener('focus', () => {
      if (!el.classList.contains('is-open')) return;
      if (Date.now() - openedAtMs < 650) return;
      if (popupWin && !popupWin.closed) {
        refocusPopupIfAlive();
        showTopLeftCloseNotice(
          'Your SiraDomains order popup is still active! Click the green button below to bring it to the front, or click <strong>"✕ Close"</strong> in the <strong>top-left corner</strong> when finished.'
        );
      }
    });
    return el;
  }

  function launchCenteredPopup(url) {
    if (!url) return false;
    const w = Math.min(1120, Math.max(820, Math.round(window.screen.availWidth * 0.78)));
    const h = Math.min(820, Math.max(640, Math.round(window.screen.availHeight * 0.82)));
    const left = Math.max(0, Math.round((window.screen.availWidth - w) / 2));
    const top = Math.max(0, Math.round((window.screen.availHeight - h) / 2));
    openedAtMs = Date.now();
    const win = window.open(
      url,
      'SiraDomainsSecureCheckout',
      `popup=yes,width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes,status=yes`
    );
    const pulse = document.getElementById('sdlbPulse');
    const stText = document.getElementById('sdlbStatusText');
    if (win) {
      popupWin = win;
      try { win.focus(); } catch (_) {}
      if (pulse) pulse.classList.remove('blocked');
      if (stText) stText.innerHTML = '<strong>Centered SiraDomains Cart &amp; Checkout Window Active.</strong> Complete your selection and payment in the popup window — clicking outside will never close it; use <strong>✕ Close</strong> in the top-left corner when done.';
      clearInterval(pollTimer);
      pollTimer = setInterval(() => {
        if (!popupWin || popupWin.closed) {
          clearInterval(pollTimer);
          if (stText) stText.innerHTML = '<strong>Checkout window closed.</strong> Need to continue or add another item? Click the green button below, or click <strong>✕ Close</strong> in the top-left corner to return.';
        }
      }, 700);
      return true;
    } else {
      if (pulse) pulse.classList.add('blocked');
      if (stText) stText.innerHTML = '<strong>Your browser paused the automatic popup window.</strong> Click the green button below to open your live SiraDomains Cart &amp; Checkout window directly.';
      return false;
    }
  }

  function openLightbox(url, titleHint) {
    if (!url) return;
    const el = ensureMarkup();
    currentUrl = url;
    const meta = inferOrderMeta(url, titleHint);
    const bEl = document.getElementById('sdlbBadge');
    const tEl = document.getElementById('sdlbTitle');
    const dEl = document.getElementById('sdlbDesc');
    const fbEl = document.getElementById('sdlbTabFallback');
    const notice = document.getElementById('sdlbOutsideNotice');
    const closeBtn = document.getElementById('sdlbCloseBtn');
    if (bEl) bEl.textContent = '● ' + meta.badge;
    if (tEl) tEl.textContent = meta.title;
    if (dEl) dEl.textContent = meta.desc;
    if (fbEl) fbEl.href = url;
    if (notice) notice.classList.remove('is-visible');
    if (closeBtn) closeBtn.classList.remove('is-highlighted');
    el.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    launchCenteredPopup(url);
  }

  function closeLightbox() {
    clearInterval(pollTimer);
    clearTimeout(noticeTimer);
    const el = document.getElementById(MODAL_ID);
    if (el) el.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    if (a.getAttribute('data-no-lightbox') === '1') return;
    const href = a.href || a.getAttribute('href') || '';
    if (!isResellerOrderUrl(href)) return;
    e.preventDefault();
    const cardTitle = a.closest('article, .dom-res-card, .dom-exact-banner, .plan-card, .dom-svc-card, .dom-email-tile, .m365-plan-tile, .dom-host-card')?.querySelector('h3, .dom-res-name, .dom-res-fqdn, strong')?.textContent;
    openLightbox(href, cardTitle || a.textContent);
  }, true);

  window.SiraDomainsLightbox = {
    __v: 4,
    open: openLightbox,
    openPopup: launchCenteredPopup,
    close: closeLightbox
  };
})();
