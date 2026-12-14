/* ==========================================================================
   siraOS 10.0.0 LTS — Live Commerce, Multi-Currency, Shopping Cart,
   Live Payment Gateway Checkout (Square / PayPal / Stripe / Authorize.Net /
   Crypto via sir-a-studio-payments Worker) & Partner / Shareholder Engine
   ========================================================================== */
(function () {
  const WORKER_ORIGIN = 'https://sir-a-studio-payments.discointrade-378.workers.dev';
  const IS_SAME_ORIGIN_WORKER =
    location.hostname === 'sechvault.com' ||
    location.hostname === 'www.sechvault.com' ||
    location.hostname.endsWith('.workers.dev') ||
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1';
  const API_BASE = IS_SAME_ORIGIN_WORKER ? '' : WORKER_ORIGIN;

  // Complete siraOS + Sir A Ecosystem Buyable Catalog (OS leads #1!)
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
      desc: 'Full office/bank/ministry deployment with on-site or remote migration, security attestation report, and executive ROI review.'
    },
    'siraos-oem-starter': {
      id: 'siraos-oem-starter',
      cat: 'enterprise',
      name: 'Hardware OEM Factory Certification & Preload Pack',
      unit: 'pilot SKU certification',
      priceUsd: 2500,
      badge: 'Hardware OEM',
      desc: 'Custom UEFI Secure Boot MOK signing, unattended oem-autoinstall.yaml calibration, and x86_64/ARM64 driver certification for 1 laptop or mini-PC SKU.'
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
      desc: 'Native C++20/GTK4 4K non-linear editor and multi-track studio DAW with hardware-accelerated export and zero Electron lag.'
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
      workerCheckout: { product: 'trade', plan: 'trade-starter-monthly' },
      badge: 'Quant Trading',
      desc: '13-agent risk-gated quantitative research & live paper/broker workspace with strict risk guardrails.'
    },
    'gps-lifetime': {
      id: 'gps-lifetime',
      cat: 'apps',
      name: 'Sir A. GPS Sovereign Navigation — Lifetime',
      unit: 'one-time license',
      priceUsd: 79,
      workerCheckout: { product: 'gps', plan: 'lifetime' },
      badge: 'Mobile & GPS',
      desc: 'Private live family map, offline vector routing, and Location Lab with zero ad tracking.'
    },
    'studio-plus-monthly': {
      id: 'studio-plus-monthly',
      cat: 'apps',
      name: 'Sir A. Studio Plus — Enterprise AI Workbench',
      unit: '/ month',
      priceUsd: 574.75,
      workerCheckout: { product: 'studio', plan: 'premium-monthly' },
      badge: 'Enterprise Lab',
      desc: 'Full multi-model AI engineering workbench with deep research pipelines and team workspace.'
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

  let liveGatewayConfig = {
    defaultGateway: 'square',
    secondGateway: 'paypal',
    thirdGateway: 'crypto',
    gateways: {
      square: { enabled: true, mode: 'live' },
      paypal: { enabled: true, mode: 'live' },
      crypto: { enabled: true, mode: 'live' }
    },
    inlineAllowed: IS_SAME_ORIGIN_WORKER
  };
  let selectedMethod = 'card';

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

  function refreshAllPrices() {
    document.querySelectorAll('[data-price-usd]').forEach(el => {
      const usd = Number(el.getAttribute('data-price-usd'));
      if (Number.isFinite(usd)) {
        el.textContent = usd === 0 ? 'Free' : formatMoney(usd);
      }
    });
    document.querySelectorAll('.curr-select').forEach(sel => { sel.value = currency; });
    renderCartDrawer();
  }

  function cartCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }
  function cartSubtotalUsd() {
    return cart.reduce((sum, item) => sum + (CATALOG[item.id]?.priceUsd || 0) * item.qty, 0);
  }

  function updateCartBadges() {
    const cnt = cartCount();
    document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = String(cnt); });
  }

  function addToCart(id, openAfter = false) {
    const prod = CATALOG[id];
    if (!prod) return;
    const existing = cart.find(i => i.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ id, qty: 1 });
    saveCart();
    updateCartBadges();
    renderCartDrawer();
    if (openAfter) openCheckoutDrawer();
    else showToast(`Added "${prod.name}" to your order cart`);
  }

  function buyNow(id) {
    const prod = CATALOG[id];
    if (!prod) return;
    if (!cart.find(i => i.id === id)) {
      cart.push({ id, qty: 1 });
      saveCart();
      updateCartBadges();
    }
    renderCartDrawer();
    openCheckoutDrawer();
  }

  function changeQty(id, delta) {
    const idx = cart.findIndex(i => i.id === id);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCart();
    updateCartBadges();
    renderCartDrawer();
  }

  function clearCart() {
    cart = [];
    saveCart();
    updateCartBadges();
    renderCartDrawer();
  }

  // Probe live payment gateway settings (auto-syncs with OS / Admin Payment Gateway Settings)
  async function probeLiveGateway() {
    try {
      const res = await fetch(`${API_BASE}/api/pay/config`, { cache: 'no-store', headers: { Accept: 'application/json' } });
      if (res.ok) {
        const cfg = await res.json();
        if (cfg && cfg.ok) {
          liveGatewayConfig = { ...cfg, inlineAllowed: true };
          renderGatewayPills();
        }
      }
    } catch (_) {
      // Cross-origin pre-CORS fallback: we STILL route straight to live same-origin gateway terminal
      liveGatewayConfig.inlineAllowed = false;
      renderGatewayPills();
    }
  }

  function activeGatewaySummary() {
    const g = liveGatewayConfig.gateways || {};
    const names = [];
    const primary = liveGatewayConfig.cardGateway || liveGatewayConfig.defaultGateway || 'square';
    const labelMap = { square: 'Square Live Cards + Apple/Google Pay', stripe: 'Stripe Live Cards', authorizeNet: 'Authorize.Net Live' };
    if (g[primary]?.enabled !== false) names.push(labelMap[primary] || 'Card Gateway Live');
    if (g.paypal?.enabled !== false) names.push('PayPal Live');
    if (g.crypto?.enabled !== false) names.push('Crypto Live');
    return names.join(' · ') || 'Square Live · PayPal Live · Crypto Live';
  }

  function renderGatewayPills() {
    const el = document.getElementById('gwLivePillText');
    if (el) el.textContent = 'Live Gateway Active: ' + activeGatewaySummary();
  }

  function ensureDrawerMarkup() {
    if (document.getElementById('siraCartDrawer')) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="drawer-backdrop" id="siraDrawerBackdrop"></div>
      <aside class="drawer" id="siraCartDrawer" role="dialog" aria-modal="true" aria-label="Online Order Checkout">
        <div class="drawer-head">
          <div>
            <h3>Online Order &amp; Checkout</h3>
            <div style="font-size:0.78rem; color:var(--muted);">Instant encrypted checkout via Sir A Payment Gateway</div>
          </div>
          <button class="icon-close" id="siraDrawerClose" aria-label="Close checkout">×</button>
        </div>
        <div class="drawer-body" id="siraDrawerBody"></div>
        <div class="drawer-foot" id="siraDrawerFoot"></div>
      </aside>
    `;
    document.body.appendChild(wrap);
    document.getElementById('siraDrawerBackdrop').addEventListener('click', closeCheckoutDrawer);
    document.getElementById('siraDrawerClose').addEventListener('click', closeCheckoutDrawer);
  }

  function openCheckoutDrawer() {
    ensureDrawerMarkup();
    renderCartDrawer();
    document.getElementById('siraDrawerBackdrop').classList.add('open');
    document.getElementById('siraCartDrawer').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCheckoutDrawer() {
    const bd = document.getElementById('siraDrawerBackdrop');
    const dr = document.getElementById('siraCartDrawer');
    if (bd) bd.classList.remove('open');
    if (dr) dr.classList.remove('open');
    document.body.style.overflow = '';
  }

  function renderCartDrawer() {
    ensureDrawerMarkup();
    const body = document.getElementById('siraDrawerBody');
    const foot = document.getElementById('siraDrawerFoot');
    if (!body || !foot) return;

    if (!cart.length) {
      body.innerHTML = `
        <div style="text-align:center; padding:42px 12px;">
          <div style="font-size:2.4rem; margin-bottom:10px;">🛒</div>
          <h4 style="margin-bottom:8px;">Your order cart is empty</h4>
          <p style="color:var(--muted); font-size:0.9rem; margin-bottom:20px;">
            Select <strong>siraOS Pro</strong>, turnkey <strong>Sovereign Hardware</strong>, <strong>Enterprise / OEM licenses</strong>, or any Sir A Studios app to check out online right away.
          </p>
          <button class="btn btn-primary btn-sm" onclick="SiraCommerce.addToCart('siraos-pro', true)">Add siraOS 10.0.0 LTS Pro (${formatMoney(39)})</button>
        </div>
      `;
      foot.innerHTML = `<button class="btn btn-outline btn-block" onclick="SiraCommerce.closeCheckout()">Continue Browsing Products</button>`;
      return;
    }

    const totalUsd = cartSubtotalUsd();
    const itemsHtml = cart.map(item => {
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
    }).join('');

    const hasHardware = cart.some(i => CATALOG[i.id]?.cat === 'hardware');
    const savedName = localStorage.getItem('siraos_buyer_name') || '';
    const savedEmail = localStorage.getItem('siraos_buyer_email') || '';

    body.innerHTML = `
      <div class="gw-live-pill"><span>●</span> <span id="gwLivePillText">Live Gateway Active: ${activeGatewaySummary()}</span></div>
      ${itemsHtml}
      <div style="display:flex; justify-content:space-between; font-size:0.8rem; color:var(--muted); margin:6px 0 18px;">
        <span>Instant digital license delivery &amp; order tracking</span>
        <button type="button" onclick="SiraCommerce.clearCart()" style="border:none; background:none; color:var(--danger); font-weight:700; cursor:pointer; padding:0;">Clear cart</button>
      </div>

      <div style="font-size:0.86rem; font-weight:800; color:var(--ink); margin-bottom:6px;">1. Select Live Payment Method</div>
      <div class="gw-selector">
        <button type="button" class="gw-opt ${selectedMethod === 'card' ? 'active' : ''}" onclick="SiraCommerce.setMethod('card')">
          💳 Card / Apple &amp; Google Pay<br><span style="font-weight:500; font-size:0.72rem; color:var(--muted);">Square / Stripe Live</span>
        </button>
        <button type="button" class="gw-opt ${selectedMethod === 'paypal' ? 'active' : ''}" onclick="SiraCommerce.setMethod('paypal')">
          🅿️ PayPal<br><span style="font-weight:500; font-size:0.72rem; color:var(--muted);">Account or Card</span>
        </button>
        <button type="button" class="gw-opt ${selectedMethod === 'crypto' ? 'active' : ''}" onclick="SiraCommerce.setMethod('crypto')">
          ₿ Web3 Crypto<br><span style="font-weight:500; font-size:0.72rem; color:var(--muted);">USDT · USDC · BTC · SOL</span>
        </button>
      </div>

      <form id="siraCheckoutForm" onsubmit="SiraCommerce.processOnlineOrder(event)">
        <div style="font-size:0.86rem; font-weight:800; color:var(--ink); margin-bottom:10px;">2. Customer &amp; Delivery Information</div>
        <div class="form-grid" style="gap:11px;">
          <div class="field full">
            <label for="coName">Full Name / Company</label>
            <input id="coName" type="text" required value="${savedName.replace(/"/g, '&quot;')}" placeholder="e.g., David Okafor / Horizon Tech Ltd">
          </div>
          <div class="field full">
            <label for="coEmail">Receipt &amp; License Email</label>
            <input id="coEmail" type="email" required value="${savedEmail.replace(/"/g, '&quot;')}" placeholder="you@company.com">
          </div>
          ${hasHardware ? `
          <div class="field full">
            <label for="coAddress">Hardware Shipping Address (City, State, Country &amp; Phone)</label>
            <input id="coAddress" type="text" required placeholder="Street address, City, Country + Phone for DHL/FedEx">
          </div>` : ''}
          <div class="field full">
            <label for="coNote">Order Note (Optional — Hardware Arch / Custom SKU / Seat Count)</label>
            <input id="coNote" type="text" placeholder="e.g., x86_64 Intel laptop, NGN billing info, or PO ref">
          </div>
        </div>
        <div id="coInlineError" style="display:none; margin-top:12px; padding:10px 12px; border-radius:10px; background:#fef2f2; border:1px solid #fecaca; color:#b91c1c; font-size:0.84rem; font-weight:600;"></div>
      </form>
    `;

    foot.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:12px;">
        <div>
          <span style="font-size:0.86rem; color:var(--muted); font-weight:600;">Order Total</span>
          ${currency !== 'USD' ? `<div style="font-size:0.75rem; color:var(--muted);">Settled in USD: <strong>${formatUsdExact(totalUsd)}</strong></div>` : ''}
        </div>
        <strong style="font-size:1.5rem; color:var(--ink); letter-spacing:-0.02em;">${formatMoney(totalUsd)}</strong>
      </div>
      <button type="submit" form="siraCheckoutForm" id="coPayBtn" class="btn btn-primary btn-block btn-lg">
        Complete Order &amp; Pay ${formatUsdExact(totalUsd)} Online →
      </button>
      <div style="text-align:center; font-size:0.75rem; color:var(--muted); margin-top:9px;">
        🔒 256-bit TLS 1.3 · PCI-DSS Level 1 · Real-Time Gateway Settlement (Square · PayPal · Crypto)
      </div>
    `;
  }

  function setMethod(m) {
    selectedMethod = m;
    renderCartDrawer();
  }

  async function processOnlineOrder(e) {
    e.preventDefault();
    if (!cart.length) return;
    const name = (document.getElementById('coName')?.value || '').trim();
    const email = (document.getElementById('coEmail')?.value || '').trim();
    const address = (document.getElementById('coAddress')?.value || '').trim();
    const noteExtra = (document.getElementById('coNote')?.value || '').trim();

    try {
      localStorage.setItem('siraos_buyer_name', name);
      localStorage.setItem('siraos_buyer_email', email);
    } catch (_) {}

    const totalUsd = Number(cartSubtotalUsd().toFixed(2));
    const orderCode = 'SIRA-' + Date.now().toString(36).toUpperCase().slice(-6);
    const itemsSummary = cart.map(i => `${i.qty}x ${CATALOG[i.id].id}`).join(', ');
    const fullNote = `${orderCode}: ${itemsSummary}${noteExtra ? ' | ' + noteExtra : ''}`.slice(0, 80);

    // Check if single-item native subscription plan exists on worker /checkout
    if (cart.length === 1 && cart[0].qty === 1 && CATALOG[cart[0].id]?.workerCheckout) {
      const wc = CATALOG[cart[0].id].workerCheckout;
      const qs = new URLSearchParams({
        product: wc.product,
        plan: wc.plan,
        method: selectedMethod === 'paypal' ? 'paypal' : (selectedMethod === 'crypto' ? 'crypto' : 'card')
      });
      const targetUrl = `${WORKER_ORIGIN}/checkout?${qs.toString()}`;
      showToast('Opening encrypted live checkout terminal…');
      window.location.href = targetUrl;
      return;
    }

    // Record hardware shipping / customer manifest asynchronously via live FormSubmit if shipping address included (non-blocking)
    if (address || name) {
      try {
        fetch('https://formsubmit.co/ajax/nosausiomoifo@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            _subject: `New Online Checkout Started: ${orderCode} ($${totalUsd.toFixed(2)})`,
            orderCode,
            customerName: name,
            customerEmail: email,
            shippingAddress: address || 'Digital Delivery',
            items: cart.map(i => `${i.qty} x ${CATALOG[i.id].name} ($${CATALOG[i.id].priceUsd})`).join('; '),
            totalUsd: `$${totalUsd.toFixed(2)}`,
            paymentMethod: selectedMethod,
            note: noteExtra || 'None'
          }),
          keepalive: true
        }).catch(() => {});
      } catch (_) {}
    }

    // Launch the user's LIVE production encrypted payment terminal pre-filled with exact cart amount & order reference!
    // Supports Square Live (Visa/MC/Amex/Apple Pay/Google Pay), PayPal Live, Stripe/Authorize.Net Live & Crypto Live!
    const qs = new URLSearchParams({
      amount: totalUsd.toFixed(2),
      note: fullNote
    });
    const payTerminalUrl = `${WORKER_ORIGIN}/paybill?${qs.toString()}`;
    showToast(`Launching live encrypted payment gateway for ${formatUsdExact(totalUsd)}…`);
    window.location.href = payTerminalUrl;
  }

  // Partner / Investor / Shareholder Online Application Submission Engine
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

    let workerSaved = false;
    // 1. Attempt direct D1 storage on live Cloudflare Worker (/api/projects)
    try {
      const r = await fetch(`${API_BASE}/api/projects`, {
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
          description: `[${appRef}] Role/Type: ${data.entityType || ''} | Track: ${data.trackLabel || track} | Instrument/Scope: ${data.instrument || ''} | Website: ${data.orgUrl || ''} | Notes: ${data.notes || ''}`
        })
      });
      if (r.ok) {
        const j = await r.json().catch(() => ({}));
        if (j.ok) workerSaved = true;
      }
    } catch (_) {}

    // 2. Always deliver structured HTTPS AJAX submission to Founder inbox (nosausiomoifo@gmail.com)
    let formSubmitOk = false;
    try {
      const r2 = await fetch('https://formsubmit.co/ajax/nosausiomoifo@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `[${appRef}] New ${data.trackLabel || track} Application — ${data.organization || data.fullName}`,
          _template: 'table',
          applicationRef: appRef,
          track: data.trackLabel || track,
          fullName: data.fullName,
          email: data.email,
          organization: data.organization || 'Individual',
          entityType: data.entityType || '',
          country: data.country || '',
          phone: data.phone || '',
          commitmentOrVolume: data.commitment || '',
          instrumentOrScope: data.instrument || '',
          timeline: data.timeline || '',
          websiteOrLinkedIn: data.orgUrl || '',
          notes: data.notes || ''
        })
      });
      if (r2.ok) formSubmitOk = true;
    } catch (_) {}

    // Persist local receipt so user can review/print anytime
    try {
      const prev = JSON.parse(localStorage.getItem('siraos_partner_apps') || '[]');
      prev.unshift({ appRef, ...data, submittedAt: new Date().toISOString(), workerSaved, formSubmitOk });
      localStorage.setItem('siraos_partner_apps', JSON.stringify(prev.slice(0, 10)));
    } catch (_) {}

    if (btn) { btn.disabled = false; btn.textContent = origBtnTxt; }
    formEl.style.display = 'none';
    resultEl.style.display = 'block';
    resultEl.innerHTML = `
      <div class="confirm-card">
        <div style="font-size:0.78rem; font-weight:800; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:6px;">✓ Application Received &amp; Logged</div>
        <h3 style="margin:0 0 8px; color:#064e3b;">Thank you, ${data.fullName.replace(/</g, '&lt;')} — Reference <code style="background:#fff; padding:2px 8px; border-radius:6px;">${appRef}</code></h3>
        <p style="margin:0 0 14px; font-size:0.94rem;">
          Your <strong>${(data.trackLabel || track).replace(/</g, '&lt;')}</strong> dossier has been submitted directly to <strong>Nosakhare Alex Usiomoifo (Sir A)</strong> at Sir A Studios &amp; NT Network Solutions. You now have immediate access to the Investor Data Room and Signed ISO evaluation bundle below.
        </p>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <a class="btn btn-primary btn-sm" href="${location.pathname.includes('/partners/') ? '../deck/' : './deck/'}">Open 12-Slide Investor Deck →</a>
          <a class="btn btn-outline btn-sm" href="https://github.com/discointrade/siraOS/releases/tag/v10.0-lts" target="_blank" rel="noopener">Download Signed ISO &amp; SBOM</a>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.print()">Print Confirmation Dossier</button>
          <button type="button" class="btn btn-soft btn-sm" onclick="location.reload()">Submit Another Application</button>
        </div>
      </div>
    `;
    showToast(`Application ${appRef} submitted successfully!`);
  }

  // Reveal animations & nav wiring
  function initUI() {
    updateCartBadges();
    refreshAllPrices();
    probeLiveGateway();

    document.querySelectorAll('.curr-select').forEach(sel => {
      sel.value = currency;
      sel.addEventListener('change', (e) => {
        currency = e.target.value;
        try { localStorage.setItem('siraos_currency', currency); } catch (_) {}
        refreshAllPrices();
        showToast(`Display currency updated to ${currency}`);
      });
    });

    document.querySelectorAll('[data-open-cart]').forEach(btn => {
      btn.addEventListener('click', openCheckoutDrawer);
    });

    const toggle = document.getElementById('menuToggle');
    const nav = document.getElementById('mainNav');
    if (toggle && nav) {
      toggle.addEventListener('click', () => nav.classList.toggle('open'));
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.08 });
      document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    } else {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
    }
  }

  window.SiraCommerce = {
    CATALOG,
    addToCart,
    buyNow,
    changeQty,
    clearCart,
    openCheckout: openCheckoutDrawer,
    closeCheckout: closeCheckoutDrawer,
    setMethod,
    processOnlineOrder,
    submitPartnershipApplication,
    formatMoney,
    showToast
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUI);
  else initUI();
})();
