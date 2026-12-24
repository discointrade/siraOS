/* ==========================================================================
   SiraDomains Lightbox & Floating Secure Checkout Popup (v1.0)
   Keeps visitors seamlessly inside siraOS when clicking any Order / Buy Now /
   Transfer / Microsoft 365 / SiraDomains (PLID 603012) storefront action.
   ========================================================================== */
(function () {
  'use strict';

  if (window.SiraDomainsLightbox) return;

  const STYLE_ID = 'sira-domains-lightbox-css';
  const MODAL_ID = 'siraDomainsLightboxBackdrop';
  const RESELLER_RE = /^https?:\/\/(?:www\.)?(?:secureserver\.net|domains\.siraosstudio\.com)\//i;

  function isResellerOrderUrl(href) {
    if (!href) return false;
    if (!RESELLER_RE.test(href)) return false;
    // Domain Control Center (dcc.secureserver.net) & external webmail stay native tabs
    if (/dcc\.secureserver\.net|email\.secureserver\.net|cart\.secureserver\.net/i.test(href)) return false;
    return true;
  }

  function getLogoSrc() {
    const p = location.pathname || '/';
    const depth = p.split('/').filter(Boolean).length;
    const isSub = depth >= 1 && !p.endsWith('index.html') && !/\/siraOS\/?$/i.test(p)
      ? (p.includes('/siraOS/') ? depth - 1 : depth)
      : 0;
    const prefix = isSub > 0 ? '../'.repeat(Math.min(isSub, 3)) : './';
    return prefix + 'media/brand/sira-os-mark-white.svg?v=10.16';
  }

  function inferTitle(url, fallback) {
    const t = String(fallback || '').replace(/[↗→🛒🔁📋✉⚡🌐🔒]/g, '').trim();
    if (t && t.length > 3 && !/^buy(\s+now)?$/i.test(t) && !/^order(\s+live)?$/i.test(t) && !/^get started$/i.test(t)) {
      return t;
    }
    try {
      const u = new URL(url);
      const dom = u.searchParams.get('domainToCheck');
      if (dom) {
        return u.pathname.includes('transfer') ? `Transfer Domain: ${dom}` : `Register Domain: ${dom}`;
      }
      if (u.pathname.includes('microsoft-365')) return 'Microsoft 365 Custom Domain Email & Office';
      if (u.pathname.includes('professional-email')) return 'Professional Business Email';
      if (u.pathname.includes('cpanel')) return 'cPanel Web Hosting';
      if (u.pathname.includes('wordpress')) return 'Managed WordPress Hosting';
      if (u.pathname.includes('business')) return 'Web Hosting Plus (Business)';
      if (u.pathname.includes('vps')) return 'KVM VPS Hosting Servers';
      if (u.pathname.includes('website-builder')) return 'Website Builder + Online Store';
      if (u.pathname.includes('ssl-managed')) return 'Managed SSL Service';
      if (u.pathname.includes('ssl')) return 'SSL Certificates (256-Bit TLS)';
      if (u.pathname.includes('website-security')) return 'Website Security (WAF & Malware Shield)';
      if (u.pathname.includes('website-backup')) return 'Automated Website Backup';
      if (u.pathname.includes('email-marketing')) return 'Email Marketing Studio';
      if (u.pathname.includes('seo')) return 'Search Engine Visibility (SEO)';
      if (u.pathname.includes('bulk-domain')) return 'Bulk Domain Search & Registration';
      if (u.pathname.includes('domain-transfer')) return 'Domain Transfer';
      if (u.pathname.includes('domain-registration')) return 'Domain Search & Registration';
    } catch (_) {}
    return 'SiraHost Cloud & SiraDomains Storefront';
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .sdlb-backdrop {
        position: fixed; inset: 0; z-index: 99998;
        background: rgba(2, 11, 34, 0.72);
        -webkit-backdrop-filter: blur(12px);
        backdrop-filter: blur(12px);
        display: none; align-items: center; justify-content: center;
        padding: clamp(10px, 2vw, 24px);
        box-sizing: border-box;
        animation: sdlbFade .18s ease-out;
      }
      .sdlb-backdrop.is-open { display: flex; }
      @keyframes sdlbFade { from { opacity: 0; } to { opacity: 1; } }
      @keyframes sdlbPop { from { opacity: 0; transform: translateY(14px) scale(0.975); } to { opacity: 1; transform: translateY(0) scale(1); } }
      .sdlb-modal {
        width: min(1180px, 100%);
        height: min(88vh, 860px);
        background: #ffffff;
        border-radius: 26px;
        border: 1px solid rgba(255, 255, 255, 0.24);
        box-shadow: 0 36px 96px -18px rgba(0, 12, 42, 0.65), 0 0 0 1px rgba(0, 82, 255, 0.22);
        display: flex; flex-direction: column; overflow: hidden;
        animation: sdlbPop .22s cubic-bezier(.22, 1, .36, 1);
      }
      .sdlb-header {
        background: linear-gradient(125deg, #020b24 0%, #051e54 56%, #0052ff 100%);
        color: #ffffff;
        padding: 13px 18px;
        display: flex; align-items: center; justify-content: space-between;
        gap: 12px; flex-wrap: wrap;
        border-bottom: 1px solid rgba(255, 255, 255, 0.14);
        flex-shrink: 0;
      }
      .sdlb-brand {
        display: flex; align-items: center; gap: 11px; min-width: 0; flex: 1 1 260px;
      }
      .sdlb-brand img { width: 32px; height: 32px; object-fit: contain; flex-shrink: 0; }
      .sdlb-title {
        font-family: 'Outfit', 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
        font-size: 0.98rem; font-weight: 800; color: #ffffff;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.2;
      }
      .sdlb-sub {
        font-size: 0.72rem; color: rgba(219, 234, 254, 0.88); font-weight: 600;
        display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 2px;
      }
      .sdlb-dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; display: inline-block; }
      .sdlb-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .sdlb-btn {
        border: 1px solid rgba(255, 255, 255, 0.24);
        background: rgba(255, 255, 255, 0.12);
        color: #ffffff; border-radius: 999px;
        padding: 7px 14px; font-size: 0.77rem; font-weight: 800;
        cursor: pointer; text-decoration: none;
        display: inline-flex; align-items: center; gap: 6px;
        font-family: inherit; transition: all .15s ease; white-space: nowrap;
      }
      .sdlb-btn:hover { background: rgba(255, 255, 255, 0.22); border-color: rgba(255, 255, 255, 0.45); }
      .sdlb-btn-emerald {
        background: linear-gradient(135deg, #059669, #10b981);
        border-color: transparent; color: #ffffff;
        box-shadow: 0 8px 20px -8px rgba(16, 185, 129, 0.65);
      }
      .sdlb-btn-emerald:hover { filter: brightness(1.06); }
      .sdlb-btn-close {
        width: 34px; height: 34px; padding: 0; justify-content: center; font-size: 1rem;
      }
      .sdlb-stage {
        position: relative; flex: 1 1 auto; min-height: 0; background: #f5f7f8; overflow: hidden;
      }
      .sdlb-iframe {
        width: 100%; height: 100%; border: 0; display: block; background: #ffffff;
      }
      .sdlb-loader {
        position: absolute; inset: 0; z-index: 3;
        background: linear-gradient(180deg, #f8fbff 0%, #eef4ff 100%);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        gap: 12px; text-align: center; padding: 24px;
        transition: opacity .25s ease;
      }
      .sdlb-loader.is-hidden { opacity: 0; pointer-events: none; }
      .sdlb-spinner {
        width: 36px; height: 36px; border-radius: 50%;
        border: 3.5px solid rgba(0, 82, 255, 0.16);
        border-top-color: #0052ff;
        animation: sdlbSpin .75s linear infinite;
      }
      @keyframes sdlbSpin { to { transform: rotate(360deg); } }
      .sdlb-footer {
        background: #f8fafd;
        border-top: 1px solid rgba(0, 20, 53, 0.08);
        padding: 10px 18px;
        display: flex; align-items: center; justify-content: space-between;
        gap: 10px; flex-wrap: wrap; flex-shrink: 0;
        font-size: 0.76rem; color: #475569;
      }
      .sdlb-footer strong { color: #001435; }
      .sdlb-foot-btn {
        border: 1px solid rgba(0, 82, 255, 0.24);
        background: #eff6ff; color: #0038b8;
        border-radius: 999px; padding: 6px 13px;
        font-size: 0.75rem; font-weight: 800; cursor: pointer;
        font-family: inherit; transition: all .15s ease;
      }
      .sdlb-foot-btn:hover { background: #0052ff; color: #ffffff; border-color: #0052ff; }
      @media (max-width: 640px) {
        .sdlb-backdrop { padding: 6px; }
        .sdlb-modal { height: 94vh; border-radius: 18px; }
        .sdlb-header { padding: 11px 13px; }
        .sdlb-footer { padding: 9px 13px; }
      }
    `;
    document.head.appendChild(style);
  }

  let currentUrl = '';
  let loadTimer = null;

  function ensureMarkup() {
    injectStyles();
    let el = document.getElementById(MODAL_ID);
    if (el) return el;
    el = document.createElement('div');
    el.id = MODAL_ID;
    el.className = 'sdlb-backdrop';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'SiraDomains Secure Order Lightbox');
    el.innerHTML = `
      <div class="sdlb-modal">
        <div class="sdlb-header">
          <div class="sdlb-brand">
            <img src="${getLogoSrc()}" alt="siraOS">
            <div style="min-width:0;">
              <div class="sdlb-title" id="sdlbTitle">SiraHost Cloud &amp; SiraDomains</div>
              <div class="sdlb-sub">
                <span class="sdlb-dot"></span>
                <span>domains.siraosstudio.com · Official Branded Storefront (PLID 603012) · 256-Bit SSL</span>
              </div>
            </div>
          </div>
          <div class="sdlb-actions">
            <button type="button" class="sdlb-btn sdlb-btn-emerald" id="sdlbPopupBtn" data-no-lightbox="1">🔒 Checkout in Secure Popup ↗</button>
            <button type="button" class="sdlb-btn" id="sdlbReloadBtn" title="Reload Storefront">↻</button>
            <button type="button" class="sdlb-btn sdlb-btn-close" id="sdlbCloseBtn" aria-label="Close Order Window">✕</button>
          </div>
        </div>
        <div class="sdlb-stage">
          <div class="sdlb-loader" id="sdlbLoader">
            <div class="sdlb-spinner"></div>
            <div style="font-weight:800;color:#001435;font-size:0.95rem;" id="sdlbLoaderTitle">Opening SiraDomains Secure Order Window…</div>
            <div style="font-size:0.79rem;color:#475569;max-width:440px;line-height:1.5;">
              Loading your branded <strong>SiraHost Cloud &amp; SiraDomains</strong> catalog right inside siraOS.
            </div>
          </div>
          <iframe class="sdlb-iframe" id="sdlbIframe" title="SiraDomains Branded Storefront" allow="payment; clipboard-read; clipboard-write; accelerometer" referrerpolicy="strict-origin-when-cross-origin"></iframe>
        </div>
        <div class="sdlb-footer">
          <div>
            <strong>✓ Instant ICANN, Hosting &amp; Microsoft 365 Provisioning</strong> · Ready for final card/PayPal checkout? Use the centered secure popup if prompted.
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <button type="button" class="sdlb-foot-btn" id="sdlbFootPopupBtn" data-no-lightbox="1">Open Centered Payment Popup ↗</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(el);

    el.addEventListener('click', (e) => {
      if (e.target === el) closeLightbox();
    });
    document.getElementById('sdlbCloseBtn').addEventListener('click', closeLightbox);
    document.getElementById('sdlbReloadBtn').addEventListener('click', () => {
      if (!currentUrl) return;
      const fr = document.getElementById('sdlbIframe');
      const ld = document.getElementById('sdlbLoader');
      if (ld) ld.classList.remove('is-hidden');
      if (fr) fr.src = currentUrl;
    });
    const launchPopup = () => openCenteredPopup(currentUrl);
    document.getElementById('sdlbPopupBtn').addEventListener('click', launchPopup);
    document.getElementById('sdlbFootPopupBtn').addEventListener('click', launchPopup);

    document.getElementById('sdlbIframe').addEventListener('load', () => {
      clearTimeout(loadTimer);
      const ld = document.getElementById('sdlbLoader');
      if (ld) ld.classList.add('is-hidden');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.classList.contains('is-open')) closeLightbox();
    });
    return el;
  }

  function openCenteredPopup(url) {
    if (!url) return;
    const w = Math.min(1100, Math.max(760, Math.round(window.screen.availWidth * 0.82)));
    const h = Math.min(820, Math.max(640, Math.round(window.screen.availHeight * 0.86)));
    const left = Math.round((window.screen.availWidth - w) / 2);
    const top = Math.round((window.screen.availHeight - h) / 2);
    const win = window.open(
      url,
      'SiraDomainsSecureCheckout',
      `popup=yes,width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes,status=yes`
    );
    if (win && typeof win.focus === 'function') win.focus();
  }

  function openLightbox(url, titleHint) {
    if (!url) return;
    const el = ensureMarkup();
    currentUrl = url;
    const title = inferTitle(url, titleHint);
    const titleEl = document.getElementById('sdlbTitle');
    const loadTitle = document.getElementById('sdlbLoaderTitle');
    const ld = document.getElementById('sdlbLoader');
    const fr = document.getElementById('sdlbIframe');
    if (titleEl) titleEl.textContent = title;
    if (loadTitle) loadTitle.textContent = `Loading ${title}…`;
    if (ld) ld.classList.remove('is-hidden');
    el.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    // Load live branded SiraDomains storefront directly inside the lightbox modal
    if (fr) fr.src = url;
    clearTimeout(loadTimer);
    loadTimer = setTimeout(() => {
      if (ld) ld.classList.add('is-hidden');
    }, 3200);
  }

  function closeLightbox() {
    const el = document.getElementById(MODAL_ID);
    if (!el) return;
    el.classList.remove('is-open');
    document.body.style.overflow = '';
    const fr = document.getElementById('sdlbIframe');
    if (fr) fr.src = 'about:blank';
  }

  // Global click delegation: intercept ALL SiraDomains / GoDaddy Reseller order links cleanly into Lightbox!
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
    open: openLightbox,
    openPopup: openCenteredPopup,
    close: closeLightbox
  };
})();
