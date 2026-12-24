/* ==========================================================================
   SiraDomains Lightbox & Centered Secure Checkout Popup (v2.0)
   PayPal / Apple-style floating centered checkout popup + branded siraOS
   backdrop lightbox. Eliminates blank white pages caused by GoDaddy Cart's
   X-Frame-Options: DENY while keeping visitors seamlessly anchored on siraOS.
   ========================================================================== */
(function () {
  'use strict';

  if (window.SiraDomainsLightbox && window.SiraDomainsLightbox.__v === 2) return;

  const STYLE_ID = 'sira-domains-lightbox-css-v2';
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
    let desc = 'Complete your live domain registration, hosting plan, or Microsoft 365 order inside the secure SiraDomains window.';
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
        title = 'cPanel Web Hosting';
        badge = 'Linux cPanel Hosting · PLID 603012';
        desc = 'Launch turnkey cPanel NVMe web hosting with 1-click apps, MySQL databases, and automatic SSL.';
      } else if (u.pathname.includes('wordpress')) {
        title = 'Managed WordPress Hosting';
        badge = 'Managed WordPress · PLID 603012';
        desc = 'High-speed managed WordPress with automated updates, daily backups, staging, and built-in CDN.';
      } else if (u.pathname.includes('business')) {
        title = 'Web Hosting Plus (Business)';
        badge = 'Dedicated Power Hosting · PLID 603012';
        desc = 'Dedicated CPU & RAM performance paired with simple cPanel management for growing e-commerce and agency sites.';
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
      } else if (!title || /^(buy(\s+now)?|order(\s+live)?|get started|complete order)$/i.test(title)) {
        title = 'SiraHost Cloud & SiraDomains Storefront';
      }
    } catch (_) {
      if (!title) title = 'SiraHost Cloud & SiraDomains Storefront';
    }
    return { title, badge, desc };
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .sdlb-backdrop {
        position: fixed; inset: 0; z-index: 99998;
        background: rgba(15, 23, 36, 0.72);
        -webkit-backdrop-filter: blur(10px);
        backdrop-filter: blur(10px);
        display: none; align-items: center; justify-content: center;
        padding: 18px;
        box-sizing: border-box;
        animation: sdlbFade .16s ease-out;
      }
      .sdlb-backdrop.is-open { display: flex; }
      @keyframes sdlbFade { from { opacity: 0; } to { opacity: 1; } }
      @keyframes sdlbPop { from { opacity: 0; transform: translateY(12px) scale(0.975); } to { opacity: 1; transform: translateY(0) scale(1); } }
      .sdlb-card {
        width: min(560px, 100%);
        background: #ffffff;
        color: #18212c;
        border-radius: 20px;
        border: 1px solid rgba(15, 23, 42, 0.12);
        box-shadow: 0 32px 84px -18px rgba(8, 15, 32, 0.58);
        overflow: hidden;
        animation: sdlbPop .2s cubic-bezier(.22, 1, .36, 1);
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      }
      .sdlb-head {
        background: linear-gradient(125deg, #162231 0%, #1d3557 58%, #0066cc 100%);
        color: #ffffff;
        padding: 18px 22px;
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
      }
      .sdlb-brand { display: flex; align-items: center; gap: 11px; min-width: 0; }
      .sdlb-brand img { width: 32px; height: 32px; object-fit: contain; flex-shrink: 0; }
      .sdlb-head-title { font-weight: 800; font-size: 0.98rem; color: #ffffff; line-height: 1.25; }
      .sdlb-head-sub { font-size: 0.72rem; color: rgba(219, 234, 254, 0.9); margin-top: 2px; }
      .sdlb-close {
        width: 32px; height: 32px; border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.24); background: rgba(255,255,255,0.12);
        color: #ffffff; cursor: pointer; font-size: 0.95rem; font-weight: 700;
        display: grid; place-items: center; flex-shrink: 0;
      }
      .sdlb-close:hover { background: rgba(255,255,255,0.22); }
      .sdlb-body { padding: 22px 24px 20px; }
      .sdlb-badge {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 4px 11px; border-radius: 999px;
        background: #ecfdf5; border: 1px solid #a7f3d0;
        color: #047857; font-size: 0.72rem; font-weight: 800;
        margin-bottom: 10px; max-width: 100%;
      }
      .sdlb-item-title {
        font-family: 'Outfit', 'Inter', sans-serif;
        font-size: 1.28rem; font-weight: 850; color: #0f172a;
        margin: 0 0 8px; line-height: 1.25; word-break: break-word;
      }
      .sdlb-desc { font-size: 0.86rem; color: #475569; line-height: 1.58; margin: 0 0 16px; }
      .sdlb-status-box {
        display: flex; align-items: center; gap: 12px;
        padding: 13px 15px; border-radius: 13px;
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
        width: 100%; border: 0; border-radius: 12px; padding: 13px 18px;
        background: linear-gradient(135deg, #059669, #10b981); color: #ffffff;
        font-size: 0.9rem; font-weight: 800; cursor: pointer; font-family: inherit;
        box-shadow: 0 10px 24px -10px rgba(5, 150, 105, 0.55);
        transition: filter .15s ease, transform .15s ease;
      }
      .sdlb-btn-primary:hover { filter: brightness(1.05); transform: translateY(-1px); }
      .sdlb-btn-row { display: flex; gap: 9px; flex-wrap: wrap; }
      .sdlb-btn-sec {
        flex: 1 1 180px; border: 1px solid #cbd5e1; background: #ffffff; color: #0f172a;
        border-radius: 11px; padding: 10px 14px; font-size: 0.82rem; font-weight: 700;
        cursor: pointer; font-family: inherit; text-align: center; text-decoration: none;
      }
      .sdlb-btn-sec:hover { border-color: #0066cc; color: #0066cc; background: #f8fbff; }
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
          <div class="sdlb-brand">
            <img src="${getLogoSrc()}" alt="siraOS">
            <div style="min-width:0;">
              <div class="sdlb-head-title">SiraDomains Secure Order Window</div>
              <div class="sdlb-head-sub">domains.siraosstudio.com · Official Branded Checkout · 256-Bit SSL</div>
            </div>
          </div>
          <button type="button" class="sdlb-close" id="sdlbCloseBtn" aria-label="Close">✕</button>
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
            <button type="button" class="sdlb-btn-primary" id="sdlbLaunchBtn" data-no-lightbox="1">🔒 Focus / Open SiraDomains Checkout Window ↗</button>
            <div class="sdlb-btn-row">
              <a class="sdlb-btn-sec" id="sdlbTabFallback" href="#" target="_blank" rel="noopener" data-no-lightbox="1">Open in Full Browser Tab ↗</a>
              <button type="button" class="sdlb-btn-sec" id="sdlbDoneBtn">✓ Done · Return to Page</button>
            </div>
          </div>
        </div>
        <div class="sdlb-foot">
          <span>🔒 PCI-DSS L1 Checkout · Live Cart &amp; Payment</span>
          <span>Powered by <strong>SiraHost Cloud</strong></span>
        </div>
      </div>
    `;
    document.body.appendChild(el);
    el.addEventListener('click', (e) => { if (e.target === el) closeLightbox(); });
    document.getElementById('sdlbCloseBtn').addEventListener('click', closeLightbox);
    document.getElementById('sdlbDoneBtn').addEventListener('click', closeLightbox);
    document.getElementById('sdlbLaunchBtn').addEventListener('click', () => launchCenteredPopup(currentUrl));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.classList.contains('is-open')) closeLightbox();
    });
    return el;
  }

  function launchCenteredPopup(url) {
    if (!url) return false;
    const w = Math.min(1120, Math.max(820, Math.round(window.screen.availWidth * 0.80)));
    const h = Math.min(840, Math.max(660, Math.round(window.screen.availHeight * 0.84)));
    const left = Math.max(0, Math.round((window.screen.availWidth - w) / 2));
    const top = Math.max(0, Math.round((window.screen.availHeight - h) / 2));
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
      if (stText) stText.innerHTML = '<strong>Centered SiraDomains Cart &amp; Checkout Window Active.</strong> Complete your selection and payment in the popup window — your siraOS page stays right here.';
      clearInterval(pollTimer);
      pollTimer = setInterval(() => {
        if (!popupWin || popupWin.closed) {
          clearInterval(pollTimer);
          if (stText) stText.innerHTML = '<strong>Checkout window closed.</strong> Need to continue or add another item? Click the green button below, or click <em>Done</em> to return to your dashboard.';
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
    if (bEl) bEl.textContent = '● ' + meta.badge;
    if (tEl) tEl.textContent = meta.title;
    if (dEl) dEl.textContent = meta.desc;
    if (fbEl) fbEl.href = url;
    el.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    // Immediately launch the real top-level centered popup window (guaranteed full Cart + Payment support!)
    launchCenteredPopup(url);
  }

  function closeLightbox() {
    clearInterval(pollTimer);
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
    const cardTitle = a.closest('article, .dom-res-card, .dom-exact-banner, .plan-card, .dom-svc-card, .dom-email-tile, .m365-plan-tile')?.querySelector('h3, .dom-res-name, .dom-res-fqdn, strong')?.textContent;
    openLightbox(href, cardTitle || a.textContent);
  }, true);

  window.SiraDomainsLightbox = {
    __v: 2,
    open: openLightbox,
    openPopup: launchCenteredPopup,
    close: closeLightbox
  };
})();
