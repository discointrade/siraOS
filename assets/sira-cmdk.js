/* siraOS Universal ✦ Search ⌘K Command Palette (Standalone, Zero Side-Effects) */
(() => {
  'use strict';

  function getSiteRoot() {
    if (window.location.hostname.endsWith('.github.io')) {
      const p = (window.location.pathname || '/').replace(/\/index\.html$/i, '/');
      const m = p.match(/^(\/siraOS\/)/);
      if (m) return m[1];
    }
    const scripts = document.getElementsByTagName('script');
    for (let i = 0; i < scripts.length; i++) {
      const src = scripts[i].getAttribute('src') || '';
      if (src.includes('assets/sira-cmdk.js?v=13.29')) {
        return src.split('assets/sira-cmdk.js?v=13.29')[0] || './';
      }
    }
    return './';
  }

  function injectStyles() {
    if (document.getElementById('siraCmdkStandaloneCss') || document.querySelector('link[href*="siraos-bright.css"]')) return;
    const style = document.createElement('style');
    style.id = 'siraCmdkStandaloneCss';
    style.textContent = `
.sira-cmdk-trigger{display:inline-flex;align-items:center;justify-content:center;gap:5px;height:34px;padding:0 11px;border-radius:999px;border:1px solid rgba(0,20,53,0.16);background:rgba(0,20,53,0.06);color:#001435;font-family:Inter,-apple-system,BlinkMacSystemFont,'SF Pro Text',sans-serif;font-size:12.5px;font-weight:700;letter-spacing:0.01em;cursor:pointer;white-space:nowrap;flex-shrink:0;transition:background .18s ease,border-color .18s ease,color .18s ease,transform .15s ease;line-height:1;text-decoration:none}
.sira-cmdk-trigger:hover{background:rgba(0,82,255,0.10);border-color:rgba(0,82,255,0.36);color:#0052FF;transform:translateY(-1px)}
.sira-cmdk-kbd{font-family:ui-monospace,'SF Mono','JetBrains Mono',monospace;font-size:11px;font-weight:800;padding:2px 5px;border-radius:6px;background:rgba(0,20,53,0.08);border:1px solid rgba(0,20,53,0.14);color:inherit}
.sira-cmdk-trigger.sira-cmdk-on-dark{background:rgba(255,255,255,0.14);border-color:rgba(255,255,255,0.28);color:#FFFFFF}
.sira-cmdk-trigger.sira-cmdk-on-dark:hover{background:rgba(255,255,255,0.24);border-color:rgba(125,211,252,0.62);color:#FFFFFF}
.sira-cmdk-trigger.sira-cmdk-on-dark .sira-cmdk-kbd{background:rgba(255,255,255,0.18);border-color:rgba(255,255,255,0.28);color:#FFFFFF}
@media(max-width:760px){.sira-cmdk-trigger .sira-cmdk-lbl{display:none}.sira-cmdk-trigger{padding:0 8px;height:32px}}
#siraCmdkOverlay{position:fixed;inset:0;z-index:2147483000;display:none;align-items:flex-start;justify-content:center;padding:clamp(56px,10vh,110px) 16px 24px;background:rgba(4,9,20,0.84);font-family:Inter,-apple-system,BlinkMacSystemFont,'SF Pro Text',sans-serif}
#siraCmdkOverlay.open{display:flex}
.sira-cmdk-modal{width:min(680px,100%);max-height:min(560px,80vh);display:flex;flex-direction:column;border-radius:22px;background:#0B1120;background-image:linear-gradient(160deg,rgba(20,29,48,0.99) 0%,rgba(10,15,28,1) 100%);border:1px solid rgba(148,163,184,0.32);box-shadow:0 32px 84px -18px rgba(0,0,0,0.85),inset 0 1px 0 rgba(255,255,255,0.14);color:#F8FAFC;overflow:hidden}
.sira-cmdk-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 16px 8px;font-size:12.5px;font-weight:700;color:#93C5FD}
.sira-cmdk-esc{padding:4px 10px;border-radius:9px;border:1px solid rgba(255,255,255,0.20);background:rgba(255,255,255,0.10);color:#F8FAFC;font-size:12px;font-weight:700;cursor:pointer}
.sira-cmdk-esc:hover{background:rgba(255,255,255,0.20)}
.sira-cmdk-searchwrap{margin:4px 14px 10px;padding:0 14px;border-radius:14px;background:rgba(255,255,255,0.07);border:1.5px solid rgba(148,163,184,0.28);display:flex;align-items:center;gap:10px}
.sira-cmdk-searchwrap:focus-within{border-color:#38BDF8;background:rgba(255,255,255,0.10)}
#siraCmdkInput{width:100%;height:44px;background:transparent;border:0;outline:0;color:#FFFFFF;font-size:15px;font-weight:500;font-family:inherit}
#siraCmdkInput::placeholder{color:#94A3B8}
.sira-cmdk-list{overflow-y:auto;padding:4px 10px 10px;display:flex;flex-direction:column;gap:4px}
.sira-cmdk-item{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 12px;border-radius:13px;border:1px solid transparent;background:transparent;color:#F8FAFC;cursor:pointer;font-family:inherit}
.sira-cmdk-item.is-active,.sira-cmdk-item:hover{background:rgba(56,189,248,0.14);border-color:rgba(56,189,248,0.34)}
.sira-cmdk-ic{font-size:19px;width:28px;text-align:center;flex-shrink:0}
.sira-cmdk-copy{min-width:0;flex:1}
.sira-cmdk-title{font-size:13.5px;font-weight:700;color:#FFFFFF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sira-cmdk-sub{font-size:11.8px;color:#94A3B8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.sira-cmdk-tag{font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:999px;background:rgba(148,163,184,0.16);color:#BAE6FD;flex-shrink:0}
.sira-cmdk-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px;border-top:1px solid rgba(148,163,184,0.18);font-size:11.5px;color:#94A3B8}
`;
    document.head.appendChild(style);
  }

  function isDarkElement(el) {
    let cur = el;
    for (let depth = 0; cur && depth < 6; depth++) {
      const bg = getComputedStyle(cur).backgroundColor || '';
      const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (m) {
        const a = m[4] === undefined ? 1 : parseFloat(m[4]);
        if (a > 0.25) {
          const lum = (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]);
          return lum < 140;
        }
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function init() {
    if (document.getElementById('siraCmdkOverlay')) return;
    injectStyles();
    const root = getSiteRoot();
    const ITEMS = [
      { ic: '⚡', title: 'siraOS 10 Kibo (10.0.7 LTS) — Official Flagship Home', sub: 'Sovereign bare-metal OS, live benchmarks & zero-loss migration', tag: 'Page', href: root },
      { ic: '🧩', title: '106 Native Built-In Apps Showcase', sub: 'Explore pure C++20/GTK4 apps + 65,950+ AppBridge runtime', tag: 'Page', href: root + 'apps/' },
      { ic: '🛍️', title: 'siraOS Store, Software Suites & SiraDomains', sub: 'siraOS Home, Pro, Workstations, Enterprise 24/7 SLA & Sir A Suites', tag: 'Store', href: root + 'pricing/' },
      { ic: '📐', title: 'Technical Specification & Original vs. Inherited Diagrams (10.0.7 LTS)', sub: 'Linux 7.0 + siraos_platform.ko, SiraEngine™ 2.0 Tri-Engine, SQOV-1024 & 40/40 QA', tag: 'Specs', href: root + 'siraos/#architecture-provenance' },
      { ic: '🛂', title: 'ONE Passport — Personal OS, PIN Messenger & Live TV', sub: 'Encrypted P2P Voice/Video, eIDAS 2.0 Digital ID & Life+ Toolkit', tag: 'App', href: root + 'one/' },
      { ic: '🤝', title: 'Partner, OEM Preload & Equity Shareholder Portal', sub: 'Apply as a hardware OEM, enterprise reseller, or strategic investor', tag: 'Partner', href: root + 'partners/' },
      { ic: '👤', title: 'Founder Profile — Nosakhare Alex Usiomoifo (Sir A)', sub: 'Chief Operating System Architect · Sir A Studios & NT Network Solutions', tag: 'Founder', href: root + 'founder/' },
      { ic: '💳', title: 'Live Secure Checkout (Square · Apple/Google Pay · Crypto · PayPal)', sub: 'Instant online settlement across all siraOS editions & suites', tag: 'Checkout', href: root + 'checkout/' },
      { ic: '🔐', title: 'My Sir A Account Dashboard', sub: 'Manage licenses, subscriptions, orders, downloads & renewals', tag: 'Account', href: root + 'account/' },
      { ic: '📊', title: 'Interactive 12-Slide Investor Pitch Deck', sub: 'Valuation, TAM, OEM roadmap & sovereign revenue streams', tag: 'Deck', href: root + 'deck/' },
      { ic: '👁️', title: 'Unique Eye Vision AI — Android APK, iOS & Optician SaaS', sub: 'AI Vision Digital Twin™ & 18-module clinical eye screening', tag: 'Health AI', href: root + 'unique-eye-centre/vision-ai/' },
      { ic: '🎬', title: 'PulseStudio 4K Mobile Pro (Signed APK & Desktop)', sub: 'Cinema 4K multi-track editing & native hardware acceleration', tag: 'App', href: root + 'pulse-mobile/' },
      { ic: '🌐', title: 'siraOS Global Ecosystem Directory', sub: 'Complete directory of Sir A Studios platforms & technologies', tag: 'Directory', href: root + 'ecosystem/' },
      { ic: '💿', title: 'Order siraOS 10 Kibo (10.0.7 LTS · Build r325) Proprietary Commercial License ($120.99+)', sub: 'Home ($120.99), Pro ($199.99), Workstation ($219.99) & Enterprise 24/7 SLA', tag: 'Store', href: root + 'pricing/#os-plans' },
      { ic: '💬', title: 'Direct Contact & Live WhatsApp Support (Sir A)', sub: 'Email info@siraosstudio.com or open WhatsApp +234 803 448 4045', tag: 'Support', action: 'whatsapp' }
    ];

    const overlay = document.createElement('div');
    overlay.id = 'siraCmdkOverlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'SiraQuantum Quick Navigator');
    overlay.innerHTML = `
      <div class="sira-cmdk-modal">
        <div class="sira-cmdk-head">
          <span>✦ SiraQuantum Web Navigator · siraOS 10 Kibo (10.0.7 LTS) Ecosystem</span>
          <button type="button" class="sira-cmdk-esc" id="siraCmdkClose">Esc</button>
        </div>
        <div class="sira-cmdk-searchwrap">
          <span style="color:#7DD3FC;font-size:1.05rem;">⌕</span>
          <input id="siraCmdkInput" type="search" autocomplete="off" placeholder="Jump to any page, app, benchmark, ISO download, or suite…">
        </div>
        <div class="sira-cmdk-list" id="siraCmdkList"></div>
        <div class="sira-cmdk-foot">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <span>Direct: info@siraosstudio.com</span>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const input = document.getElementById('siraCmdkInput');
    const list = document.getElementById('siraCmdkList');
    const closeBtn = document.getElementById('siraCmdkClose');
    let activeIdx = 0;
    let filtered = ITEMS.slice();

    function execItem(item) {
      closeCmdk();
      if (!item) return;
      if (item.action === 'whatsapp') {
        window.open('https://wa.me/2348034484045?text=' + encodeURIComponent('Hello Sir A, I am exploring siraOS 10 Kibo (10.0.7 LTS) on the official site.'), '_blank', 'noopener');
      } else if (item.href) {
        window.location.href = item.href;
      }
    }

    function renderList() {
      const q = (input.value || '').trim().toLowerCase();
      filtered = q
        ? ITEMS.filter(it => (it.title + ' ' + it.sub + ' ' + it.tag).toLowerCase().includes(q))
        : ITEMS;
      activeIdx = Math.min(activeIdx, Math.max(0, filtered.length - 1));
      if (!filtered.length) {
        list.innerHTML = '<div style="padding:24px;text-align:center;color:#94A3B8;font-size:0.88rem;">No matching destinations. Press Esc or try "ISO", "ONE", "Store", or "Apps".</div>';
        return;
      }
      list.innerHTML = filtered.map((it, idx) => `
        <button type="button" class="sira-cmdk-item${idx === activeIdx ? ' is-active' : ''}" data-cmdk-idx="${idx}">
          <span class="sira-cmdk-ic">${it.ic}</span>
          <span class="sira-cmdk-copy">
            <div class="sira-cmdk-title">${it.title}</div>
            <div class="sira-cmdk-sub">${it.sub}</div>
          </span>
          <span class="sira-cmdk-tag">${it.tag}</span>
        </button>`).join('');
      list.querySelectorAll('[data-cmdk-idx]').forEach(el => {
        el.addEventListener('click', () => execItem(filtered[Number(el.getAttribute('data-cmdk-idx'))]));
        el.addEventListener('mouseenter', () => {
          activeIdx = Number(el.getAttribute('data-cmdk-idx'));
          list.querySelectorAll('.sira-cmdk-item').forEach((n, i) => n.classList.toggle('is-active', i === activeIdx));
        });
      });
    }

    function openCmdk() {
      overlay.classList.add('open');
      input.value = '';
      activeIdx = 0;
      renderList();
      setTimeout(() => input.focus(), 30);
    }
    function closeCmdk() { overlay.classList.remove('open'); }

    const mount =
      document.querySelector('.header-actions') ||
      document.querySelector('.co-topbar-inner > div:last-child') ||
      document.querySelector('.deck-controls') ||
      document.querySelector('.op-top-actions') ||
      document.querySelector('header.suite-topbar > div:last-child') ||
      document.querySelector('header.topbar .nav-links') ||
      document.querySelector('header.topbar .topbar-right') ||
      document.querySelector('header.topbar') ||
      document.querySelector('nav.nav .nav-right') ||
      document.querySelector('header .hdr-in nav .nav') ||
      document.querySelector('.nav-actions') ||
      document.querySelector('.topbar') ||
      document.querySelector('header');

    if (mount && !document.getElementById('siraCmdkTrigger')) {
      const btn = document.createElement('button');
      btn.id = 'siraCmdkTrigger';
      btn.type = 'button';
      btn.className = 'sira-cmdk-trigger' + (isDarkElement(mount) ? ' sira-cmdk-on-dark' : '');
      btn.title = 'Quick Navigator & Search (⌘K)';
      btn.setAttribute('aria-label', 'Open SiraQuantum Quick Navigator');
      btn.innerHTML = '<span>✦</span><span class="sira-cmdk-lbl">Search</span><span class="sira-cmdk-kbd">⌘K</span>';
      btn.addEventListener('click', openCmdk);
      if (mount.tagName === 'UL') {
        const li = document.createElement('li');
        li.style.display = 'inline-flex';
        li.style.alignItems = 'center';
        li.appendChild(btn);
        mount.insertBefore(li, mount.firstChild);
      } else {
        mount.insertBefore(btn, mount.firstChild);
      }
    }

    closeBtn.addEventListener('click', closeCmdk);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeCmdk(); });
    input.addEventListener('input', () => { activeIdx = 0; renderList(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); activeIdx = (activeIdx + 1) % Math.max(1, filtered.length); renderList(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx = (activeIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length); renderList(); }
      else if (e.key === 'Enter') { e.preventDefault(); execItem(filtered[activeIdx]); }
      else if (e.key === 'Escape') { e.preventDefault(); closeCmdk(); }
    });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        overlay.classList.contains('open') ? closeCmdk() : openCmdk();
      } else if (e.key === 'Escape' && overlay.classList.contains('open')) {
        closeCmdk();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
