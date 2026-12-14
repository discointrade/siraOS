/* ==========================================================================
   siraOS 10.0.0 LTS — Shared Live Commerce, Multi-Currency, Cart,
   Dedicated Split-Screen Checkout Routing, Scroll Animations & Partner Engine
   ========================================================================== */
(function () {
  const WORKER_ORIGIN = 'https://sir-a-studio-payments.discointrade-378.workers.dev';
  const PAYPAL_LIVE_CLIENT_ID = 'AT0qwFYSEt_bnxjRJMq3m7WXGyqh4Gk65zh9fvFh9Wcc4MhQ9X3IX99uVPEPNtlG8dol7ww1Z3fwxkjQ';

  const IS_SAME_ORIGIN_WORKER =
    location.hostname === 'sechvault.com' ||
    location.hostname === 'www.sechvault.com' ||
    location.hostname.endsWith('.workers.dev') ||
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1';
  const API_BASE = IS_SAME_ORIGIN_WORKER ? '' : WORKER_ORIGIN;

  // Smart site root resolution (works on /siraOS/ GitHub Pages AND custom root domains!)
  function getSiteRoot() {
    const p = location.pathname;
    if (/\/(pricing|partners|deck|checkout|founder|siraos)\/?/i.test(p)) {
      return '../';
    }
    return './';
  }

  const CATALOG = {
    'siraos-pro': {
      id: 'siraos-pro',
      cat: 'os',
      name: 'siraOS 10.0.0 LTS Pro Edition',
      unit: 'one-time · 10.x LTS',
      priceUsd: 39,
      badge: 'Flagship OS',
      desc: 'Commercial license, Pro workspace packs (PulseStudio, SiraWork, siraTrade, SiraChronos), priority setup & zero-downtime migration support.'
    },
    'siraos-enterprise-seat': {
      id: 'siraos-enterprise-seat',
      cat: 'enterprise',
      name: 'siraOS Enterprise & Sovereign Seat',
      unit: '/ seat / year',
      priceUsd: 99,
      badge: 'B2B / Gov',
      desc: 'Managed Windows/macOS migration, SQOV-1024 post-quantum compliance, LUKS2 + TPM 2.0 fleet policy, and 24/7 SLA via NT Network Solutions.'
    },
    'siraos-enterprise-pilot': {
      id: 'siraos-enterprise-pilot',
      cat: 'enterprise',
      name: 'Enterprise 90-Day Sovereign Pilot (Up to 100 Seats)',
      unit: 'flat 90-day pilot',
      priceUsd: 15000,
      badge: 'Turnkey Pilot',
      desc: 'Full office/bank/ministry deployment with migration, security attestation report, and executive ROI review.'
    },
    'siraos-oem-starter': {
      id: 'siraos-oem-starter',
      cat: 'enterprise',
      name: 'Hardware OEM Factory Certification & Preload Pack',
      unit: 'pilot SKU certification',
      priceUsd: 2500,
      badge: 'Hardware OEM',
      desc: 'Custom UEFI Secure Boot MOK signing, unattended oem-autoinstall.yaml calibration, and x86_64/ARM64 driver certification for 1 hardware SKU.'
    },
    'sirabox-mini-pc': {
      id: 'sirabox-mini-pc',
      cat: 'hardware',
      name: 'SiraBox Sovereign AI Mini-PC (16 GB / 512 GB NVMe)',
      unit: 'ready to ship',
      priceUsd: 499,
      badge: 'Best Value Hardware',
      desc: 'Ultra-quiet 15W Intel N100/N97 desktop pre-installed with siraOS 10.0.0 LTS Pro, offline llama.cpp AI & dual 4K HDMI.'
    },
    'sirabook-pro-14': {
      id: 'sirabook-pro-14',
      cat: 'hardware',
      name: 'SiraBook Pro 14" Sovereign Laptop (16 GB / 512 GB)',
      unit: 'ready to ship',
      priceUsd: 699,
      badge: 'Flagship Laptop',
      desc: 'Enterprise metal-chassis laptop certified for siraOS 10.0.0 LTS with TPM 2.0 + LUKS2 sealing, Wi-Fi 6/7, Vulkan GPU & siraOS Pro.'
    },
    'sirastation-pro-32gb': {
      id: 'sirastation-pro-32gb',
      cat: 'hardware',
      name: 'SiraStation Pro 32 GB / 1 TB AI Workstation',
      unit: 'custom calibrated',
      priceUsd: 1199,
      badge: 'Pro AI & 4K',
      desc: 'Ryzen 7 / Core Ultra workstation calibrated for 7B–14B offline LLMs, 4K 60fps PulseStudio mastering & Vulkan 1.4 gaming.'
    },
    'sira-ecosystem-bundle': {
      id: 'sira-ecosystem-bundle',
      cat: 'apps',
      name: 'Sir A Complete Sovereign Ecosystem Bundle',
      unit: 'all-access license',
      priceUsd: 129,
      badge: 'Best Bundle',
      desc: 'siraOS Pro + PulseStudio Pro + SoundBooster 6ch DSP + SiraWork Enterprise + SQOV-1024 Quantum Vault + Sir A. GPS Lifetime.'
    },
    'pulsestudio-pro': {
      id: 'pulsestudio-pro',
      cat: 'apps',
      name: 'PulseStudio 4K Video & Audio DAW Pro',
      unit: 'one-time license',
      priceUsd: 29,
      badge: 'Creative Studio',
      desc: 'Native C++20/GTK4 4K non-linear editor and multi-track studio DAW with hardware-accelerated export.'
    },
    'soundbooster-pro': {
      id: 'soundbooster-pro',
      cat: 'apps',
      name: 'SoundBooster 6ch 32-Bit Float Studio DSP',
      unit: 'one-time license',
      priceUsd: 19,
      badge: 'Audio Mastering',
      desc: '6-channel parametric EQ, spatial imaging, and low-latency PipeWire acoustic mastering engine.'
    },
    'sqov-enterprise': {
      id: 'sqov-enterprise',
      cat: 'apps',
      name: 'SQOV-1024 Post-Quantum OmniVault Pro',
      unit: 'one-time license',
      priceUsd: 59,
      badge: 'Post-Quantum',
      desc: 'NIST FIPS 203 ML-KEM-1024 + X25519 hybrid encryption, Shamir 3-of-5 recovery & SHA3-512 Merkle audit ledger.'
    },
    'sirawork-enterprise': {
      id: 'sirawork-enterprise',
      cat: 'apps',
      name: 'SiraWork Office & SiraVaultDB Pro Suite',
      unit: 'one-time license',
      priceUsd: 29,
      badge: 'Productivity',
      desc: 'Complete local-first Office suite (Quill, Ledger, Stage, Canvas, Sira PDF) + encrypted SQLite WAL relational workspace.'
    },
    'trade-starter-monthly': {
      id: 'trade-starter-monthly',
      cat: 'apps',
      name: 'siraTrade AI Stock Trade — Starter (Monthly)',
      unit: '/ month',
      priceUsd: 49,
      badge: 'Quant Trading',
      desc: '13-agent risk-gated quantitative research & live paper/broker workspace with deterministic risk guardrails.'
    },
    'gps-lifetime': {
      id: 'gps-lifetime',
      cat: 'apps',
      name: 'Sir A. GPS Sovereign Navigation — Lifetime',
      unit: 'one-time license',
      priceUsd: 79,
      badge: 'Mobile & GPS',
      desc: 'Private live family map, offline vector routing, and Location Lab with zero ad tracking.'
    }
  };

  const CURRENCIES = {
    USD: { sym: '$', rate: 1, code: 'USD' },
    NGN: { sym: '₦', rate: 1580, code: 'NGN' },
    EUR: { sym: '€', rate: 0.92, code: 'EUR' },
    GBP: { sym: '£', rate: 0.79, code: 'GBP' },
    CAD: { sym: 'CA$', rate: 1.38, code: 'CAD' },
    AED: { sym: 'AED ', rate: 3.67, code: 'AED' }
  };

  let currency = localStorage.getItem('siraos_currency') || 'USD';
  if (!CURRENCIES[currency]) currency = 'USD';

  let cart = [];
  try {
    const saved = JSON.parse(localStorage.getItem('siraos_cart_v1') || '[]');
    if (Array.isArray(saved)) cart = saved.filter(i => CATALOG[i.id] && i.qty > 0);
  } catch (_) {}

  function saveCart() {
    try { localStorage.setItem('siraos_cart_v1', JSON.stringify(cart)); } catch (_) {}
  }

  function formatMoney(usdAmount, currCode = currency) {
    const c = CURRENCIES[currCode] || CURRENCIES.USD;
    const val = Number(usdAmount) * c.rate;
    const isWhole = Math.abs(val - Math.round(val)) < 0.005 || c.rate > 100;
    return c.sym + (isWhole ? Math.round(val).toLocaleString('en-US') : val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  }

  function formatUsdExact(usdAmount) {
    return '$' + Number(usdAmount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function showToast(msg) {
    let t = document.getElementById('siraToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'siraToast';
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(window.__siraToastTimer);
    window.__siraToastTimer = setTimeout(() => t.classList.remove('show'), 3200);
  }

  function cartCount() { return cart.reduce((s, i) => s + i.qty, 0); }
  function cartSubtotalUsd() { return cart.reduce((s, i) => s + (CATALOG[i.id]?.priceUsd || 0) * i.qty, 0); }

  function updateCartBadges() {
    const cnt = cartCount();
    document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = String(cnt); });
  }

  function refreshAllPrices() {
    document.querySelectorAll('[data-price-usd]').forEach(el => {
      const usd = Number(el.getAttribute('data-price-usd'));
      if (Number.isFinite(usd)) el.textContent = usd === 0 ? 'Free' : formatMoney(usd);
    });
    document.querySelectorAll('.curr-select').forEach(sel => { sel.value = currency; });
    renderMiniCart();
    if (typeof window.onSiraCartChange === 'function') window.onSiraCartChange();
  }

  function addToCart(id, openDrawer = false) {
    const prod = CATALOG[id];
    if (!prod) return;
    const existing = cart.find(i => i.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ id, qty: 1 });
    saveCart();
    updateCartBadges();
    renderMiniCart();
    if (typeof window.onSiraCartChange === 'function') window.onSiraCartChange();
    if (openDrawer) openMiniCart();
    else showToast(`Added "${prod.name}" to cart`);
  }

  // Buy Now routes directly into our dedicated bright split-screen Live Checkout page!
  function buyNow(id) {
    const prod = CATALOG[id];
    if (!prod) return;
    if (!cart.find(i => i.id === id)) {
      cart.push({ id, qty: 1 });
      saveCart();
      updateCartBadges();
    }
    window.location.href = `${getSiteRoot()}checkout/?sku=${encodeURIComponent(id)}`;
  }

  function goToCheckout() {
    window.location.href = `${getSiteRoot()}checkout/`;
  }

  function changeQty(id, delta) {
    const idx = cart.findIndex(i => i.id === id);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCart();
    updateCartBadges();
    renderMiniCart();
    if (typeof window.onSiraCartChange === 'function') window.onSiraCartChange();
  }

  function clearCart() {
    cart = [];
    saveCart();
    updateCartBadges();
    renderMiniCart();
    if (typeof window.onSiraCartChange === 'function') window.onSiraCartChange();
  }

  function getCart() { return cart.slice(); }
  function getCurrency() { return currency; }

  // Lightweight slide-over Cart preview drawer (proceeds straight to dedicated /checkout/ page)
  function ensureDrawerMarkup() {
    if (document.getElementById('siraCartDrawer')) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="drawer-backdrop" id="siraDrawerBackdrop"></div>
      <aside class="drawer" id="siraCartDrawer" role="dialog" aria-modal="true" aria-label="Shopping Cart">
        <div class="drawer-head">
          <div>
            <h3>Your Order Cart</h3>
            <div style="font-size:0.78rem; color:var(--muted);">Live PayPal · Credit/Debit Card · Apple/Google Pay · Crypto</div>
          </div>
          <button class="icon-close" id="siraDrawerClose" aria-label="Close cart">×</button>
        </div>
        <div class="drawer-body" id="siraDrawerBody"></div>
        <div class="drawer-foot" id="siraDrawerFoot"></div>
      </aside>
    `;
    document.body.appendChild(wrap);
    document.getElementById('siraDrawerBackdrop').addEventListener('click', closeMiniCart);
    document.getElementById('siraDrawerClose').addEventListener('click', closeMiniCart);
  }

  function openMiniCart() {
    if (location.pathname.includes('/checkout/')) return;
    ensureDrawerMarkup();
    renderMiniCart();
    document.getElementById('siraDrawerBackdrop').classList.add('open');
    document.getElementById('siraCartDrawer').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMiniCart() {
    const bd = document.getElementById('siraDrawerBackdrop');
    const dr = document.getElementById('siraCartDrawer');
    if (bd) bd.classList.remove('open');
    if (dr) dr.classList.remove('open');
    document.body.style.overflow = '';
  }

  function renderMiniCart() {
    if (location.pathname.includes('/checkout/')) return;
    ensureDrawerMarkup();
    const body = document.getElementById('siraDrawerBody');
    const foot = document.getElementById('siraDrawerFoot');
    if (!body || !foot) return;

    if (!cart.length) {
      body.innerHTML = `
        <div style="text-align:center; padding:48px 14px;">
          <div style="font-size:2.5rem; margin-bottom:10px;">🛒</div>
          <h4 style="margin-bottom:8px;">Your order cart is empty</h4>
          <p style="color:var(--muted); font-size:0.9rem; margin-bottom:22px;">
            Explore <strong>siraOS Editions</strong>, turnkey <strong>Sovereign AI Hardware</strong>, and the complete <strong>Sir A Product Suite</strong> to place your live online order.
          </p>
          <a class="btn btn-primary btn-sm" href="${getSiteRoot()}pricing/">Enter siraOS Store &amp; Product Suite →</a>
        </div>
      `;
      foot.innerHTML = `<button class="btn btn-outline btn-block" onclick="SiraCommerce.closeCheckout()">Continue Browsing</button>`;
      return;
    }

    const totalUsd = cartSubtotalUsd();
    body.innerHTML = cart.map(item => {
      const p = CATALOG[item.id];
      return `
        <div class="cart-item">
          <div style="flex:1; min-width:0;">
            <div style="font-weight:700; font-size:0.94rem; color:var(--ink);">${p.name}</div>
            <div style="font-size:0.8rem; color:var(--muted);">${formatMoney(p.priceUsd)} · ${p.unit}</div>
          </div>
          <div style="display:flex; flex-direction:column; align-items:flex-end; gap:6px;">
            <div style="font-weight:800; font-size:0.96rem; color:var(--paypal-navy);">${formatMoney(p.priceUsd * item.qty)}</div>
            <div class="qty-box">
              <button type="button" onclick="SiraCommerce.changeQty('${item.id}', -1)" aria-label="Decrease">−</button>
              <span style="font-size:0.84rem; font-weight:700; min-width:16px; text-align:center;">${item.qty}</span>
              <button type="button" onclick="SiraCommerce.changeQty('${item.id}', 1)" aria-label="Increase">+</button>
            </div>
          </div>
        </div>
      `;
    }).join('') + `
      <div style="text-align:right; margin-top:6px;">
        <button type="button" onclick="SiraCommerce.clearCart()" style="border:none; background:none; color:var(--danger); font-weight:700; font-size:0.8rem; cursor:pointer;">Clear cart</button>
      </div>
    `;

    foot.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:14px;">
        <div>
          <span style="font-size:0.86rem; color:var(--muted); font-weight:600;">Subtotal</span>
          ${currency !== 'USD' ? `<div style="font-size:0.75rem; color:var(--muted);">USD Total: <strong>${formatUsdExact(totalUsd)}</strong></div>` : ''}
        </div>
        <strong style="font-size:1.5rem; color:var(--ink);">${formatMoney(totalUsd)}</strong>
      </div>
      <button type="button" class="btn btn-primary btn-block btn-lg" onclick="SiraCommerce.goToCheckout()">
        Proceed to Live Secure Checkout →
      </button>
      <div style="text-align:center; font-size:0.75rem; color:var(--muted); margin-top:8px;">
        🔒 Live PayPal Minimal SDK · Credit &amp; Debit Card · Apple/Google Pay · Crypto
      </div>
    `;
  }

  // Partner / Investor / Shareholder Online Application Submission
  async function submitPartnershipApplication(formEl, resultEl) {
    const fd = new FormData(formEl);
    const data = Object.fromEntries(fd.entries());
    const track = data.track || 'investor-shareholder';
    const prefixMap = {
      'investor-shareholder': 'SIRA-SHR',
      'hardware-oem': 'SIRA-OEM',
      'enterprise-pilot': 'SIRA-ENT',
      'reseller-partner': 'SIRA-PRT'
    };
    const appRef = `${prefixMap[track] || 'SIRA-APP'}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const btn = formEl.querySelector('button[type="submit"]');
    const origBtnTxt = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Submitting Application Securely…'; }

    try {
      await fetch(`${API_BASE}/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          services: [track, 'other'],
          projectType: data.trackLabel || track,
          name: data.fullName,
          email: data.email,
          company: data.organization || '',
          phone: data.phone || '',
          country: data.country || '',
          budget: data.commitment || '',
          timeline: data.timeline || '',
          description: `[${appRef}] ${data.entityType || ''} | ${data.instrument || ''} | ${data.orgUrl || ''} | ${data.notes || ''}`
        })
      });
    } catch (_) {}

    try {
      await fetch('https://formsubmit.co/ajax/nosausiomoifo@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `[${appRef}] New ${data.trackLabel || track} — ${data.organization || data.fullName}`,
          _template: 'table',
          applicationRef: appRef,
          ...data
        })
      });
    } catch (_) {}

    try {
      const prev = JSON.parse(localStorage.getItem('siraos_partner_apps') || '[]');
      prev.unshift({ appRef, ...data, submittedAt: new Date().toISOString() });
      localStorage.setItem('siraos_partner_apps', JSON.stringify(prev.slice(0, 10)));
    } catch (_) {}

    if (btn) { btn.disabled = false; btn.textContent = origBtnTxt; }
    formEl.style.display = 'none';
    resultEl.style.display = 'block';
    resultEl.innerHTML = `
      <div class="confirm-card">
        <div style="font-size:0.78rem; font-weight:800; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:6px;">✓ Application Received &amp; Logged</div>
        <h3 style="margin:0 0 8px; color:#064e3b;">Thank you, ${String(data.fullName || '').replace(/</g, '&lt;')} — Reference <code style="background:#fff; padding:2px 8px; border-radius:6px;">${appRef}</code></h3>
        <p style="margin:0 0 14px; font-size:0.94rem;">
          Your <strong>${String(data.trackLabel || track).replace(/</g, '&lt;')}</strong> dossier has been submitted directly to <strong>Nosakhare Alex Usiomoifo (Sir A)</strong>. You have immediate access to the Investor Data Room and Signed ISO evaluation bundle below.
        </p>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <a class="btn btn-primary btn-sm" href="${getSiteRoot()}deck/">Open 12-Slide Investor Deck →</a>
          <a class="btn btn-outline btn-sm" href="https://github.com/discointrade/siraOS/releases/tag/v10.0-lts" target="_blank" rel="noopener">Download Signed ISO &amp; SBOM</a>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.print()">Print Confirmation</button>
          <a class="btn btn-soft btn-sm" href="${getSiteRoot()}">← Return to siraOS Home</a>
        </div>
      </div>
    `;
    showToast(`Application ${appRef} submitted!`);
  }

  // PayPal-Style Scroll Choreography, Animated Counters & Header Polish
  function initMotionAndUI() {
    updateCartBadges();
    refreshAllPrices();

    // Inject scroll progress ribbon
    if (!document.getElementById('siraScrollProgress')) {
      const bar = document.createElement('div');
      bar.id = 'siraScrollProgress';
      bar.className = 'scroll-progress';
      document.body.prepend(bar);
    }

    const header = document.querySelector('.site-header');
    const progBar = document.getElementById('siraScrollProgress');
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        if (progBar) progBar.style.width = `${Math.min(100, (y / max) * 100)}%`;
        if (header) header.classList.toggle('scrolled', y > 24);
        ticking = false;
      });
    }, { passive: true });

    // Currency switcher
    document.querySelectorAll('.curr-select').forEach(sel => {
      sel.value = currency;
      sel.addEventListener('change', (e) => {
        currency = e.target.value;
        try { localStorage.setItem('siraos_currency', currency); } catch (_) {}
        refreshAllPrices();
        showToast(`Display currency switched to ${currency}`);
      });
    });

    document.querySelectorAll('[data-open-cart]').forEach(btn => {
      btn.addEventListener('click', openMiniCart);
    });

    const toggle = document.getElementById('menuToggle');
    const nav = document.getElementById('mainNav');
    if (toggle && nav) toggle.addEventListener('click', () => nav.classList.toggle('open'));

    // Directional Scroll Reveals + Count-Up KPI Numbers
    const revealEls = document.querySelectorAll('.reveal, [data-reveal]');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            // Trigger any animated counters inside
            en.target.querySelectorAll('[data-count-to]').forEach(animateCounter);
            if (en.target.hasAttribute('data-count-to')) animateCounter(en.target);
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach(el => io.observe(el));
    } else {
      revealEls.forEach(el => el.classList.add('in'));
    }
  }

  function animateCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const target = parseFloat(el.getAttribute('data-count-to') || '0');
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    const dur = 1100;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      const val = target * eased;
      el.textContent = prefix + (decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-US')) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  window.SiraCommerce = {
    WORKER_ORIGIN,
    PAYPAL_LIVE_CLIENT_ID,
    CATALOG,
    getCart,
    getCurrency,
    cartSubtotalUsd,
    addToCart,
    buyNow,
    goToCheckout,
    changeQty,
    clearCart,
    openCheckout: openMiniCart,
    closeCheckout: closeMiniCart,
    submitPartnershipApplication,
    formatMoney,
    formatUsdExact,
    showToast
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMotionAndUI);
  else initMotionAndUI();
})();
