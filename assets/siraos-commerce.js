/* ==========================================================================
   siraOS 10.0.0 LTS — US-First Global Commerce, Automated IP Geolocation,
   Country-Aware Form Automation (Phone Dial, Postal->City/State Auto-Fill),
   Persistent Cart, Dedicated Checkout & Zero-Lag Scroll Engine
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

  function getSiteRoot() {
    const p = location.pathname.replace(/^\/siraOS/i, '') || '/';
    if (/^\/(pricing|partners|deck|checkout|founder|siraos|os|nosakhare-alex-usiomoifo)(\/|$)/i.test(p)) {
      return '../';
    }
    return './';
  }

  // Comprehensive Global Country Registry (United States Default!)
  const COUNTRIES = [
    { code: 'US', name: 'United States', flag: '🇺🇸', dial: '+1', phoneEx: '(415) 555-0192', stateLabel: 'State', postalLabel: 'ZIP Code', postalEx: '94105', currency: 'USD', zipApi: true },
    { code: 'CA', name: 'Canada', flag: '🇨🇦', dial: '+1', phoneEx: '(416) 555-0148', stateLabel: 'Province', postalLabel: 'Postal Code', postalEx: 'M5V 2T6', currency: 'CAD', zipApi: true },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', dial: '+44', phoneEx: '20 7946 0958', stateLabel: 'County / Region', postalLabel: 'Postcode', postalEx: 'SW1A 1AA', currency: 'GBP', zipApi: true },
    { code: 'DE', name: 'Germany', flag: '🇩🇪', dial: '+49', phoneEx: '30 12345678', stateLabel: 'State (Bundesland)', postalLabel: 'Postal Code (PLZ)', postalEx: '10115', currency: 'EUR', zipApi: true },
    { code: 'FR', name: 'France', flag: '🇫🇷', dial: '+33', phoneEx: '1 42 68 53 00', stateLabel: 'Region', postalLabel: 'Code Postal', postalEx: '75001', currency: 'EUR', zipApi: true },
    { code: 'NL', name: 'Netherlands', flag: '🇳🇱', dial: '+31', phoneEx: '20 794 0100', stateLabel: 'Province', postalLabel: 'Postcode', postalEx: '1012', currency: 'EUR', zipApi: true },
    { code: 'ES', name: 'Spain', flag: '🇪🇸', dial: '+34', phoneEx: '91 123 45 67', stateLabel: 'Province', postalLabel: 'Postal Code', postalEx: '28001', currency: 'EUR', zipApi: true },
    { code: 'IT', name: 'Italy', flag: '🇮🇹', dial: '+39', phoneEx: '06 5550 1234', stateLabel: 'Province', postalLabel: 'CAP', postalEx: '00118', currency: 'EUR', zipApi: true },
    { code: 'CH', name: 'Switzerland', flag: '🇨🇭', dial: '+41', phoneEx: '44 555 01 99', stateLabel: 'Canton', postalLabel: 'Postal Code', postalEx: '8001', currency: 'EUR', zipApi: true },
    { code: 'SE', name: 'Sweden', flag: '🇸🇪', dial: '+46', phoneEx: '8 555 01 23', stateLabel: 'County', postalLabel: 'Postal Code', postalEx: '111 22', currency: 'EUR', zipApi: true },
    { code: 'IE', name: 'Ireland', flag: '🇮🇪', dial: '+353', phoneEx: '1 555 0199', stateLabel: 'County', postalLabel: 'Eircode', postalEx: 'D02 X285', currency: 'EUR', zipApi: false },
    { code: 'AU', name: 'Australia', flag: '🇦🇺', dial: '+61', phoneEx: '2 9374 4000', stateLabel: 'State / Territory', postalLabel: 'Postcode', postalEx: '2000', currency: 'USD', zipApi: true },
    { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', dial: '+64', phoneEx: '9 555 0199', stateLabel: 'Region', postalLabel: 'Postcode', postalEx: '1010', currency: 'USD', zipApi: true },
    { code: 'JP', name: 'Japan', flag: '🇯🇵', dial: '+81', phoneEx: '3-5550-1920', stateLabel: 'Prefecture', postalLabel: 'Postal Code', postalEx: '100-0001', currency: 'USD', zipApi: true },
    { code: 'SG', name: 'Singapore', flag: '🇸🇬', dial: '+65', phoneEx: '6555 0192', stateLabel: 'District', postalLabel: 'Postal Code', postalEx: '018956', currency: 'USD', zipApi: false },
    { code: 'KR', name: 'South Korea', flag: '🇰🇷', dial: '+82', phoneEx: '2-555-0192', stateLabel: 'Province / City', postalLabel: 'Postal Code', postalEx: '04524', currency: 'USD', zipApi: false },
    { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', dial: '+971', phoneEx: '4 555 0192', stateLabel: 'Emirate', postalLabel: 'PO Box / Postal', postalEx: '00000', currency: 'AED', zipApi: false },
    { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', dial: '+966', phoneEx: '11 555 0192', stateLabel: 'Province', postalLabel: 'Postal Code', postalEx: '11564', currency: 'USD', zipApi: false },
    { code: 'IN', name: 'India', flag: '🇮🇳', dial: '+91', phoneEx: '22 5550 1920', stateLabel: 'State', postalLabel: 'PIN Code', postalEx: '400001', currency: 'USD', zipApi: true },
    { code: 'BR', name: 'Brazil', flag: '🇧🇷', dial: '+55', phoneEx: '11 5555-0192', stateLabel: 'State', postalLabel: 'CEP', postalEx: '01001-000', currency: 'USD', zipApi: true },
    { code: 'MX', name: 'Mexico', flag: '🇲🇽', dial: '+52', phoneEx: '55 5555 0192', stateLabel: 'State', postalLabel: 'Código Postal', postalEx: '06600', currency: 'USD', zipApi: true },
    { code: 'ZA', name: 'South Africa', flag: '🇿🇦', dial: '+27', phoneEx: '11 555 0192', stateLabel: 'Province', postalLabel: 'Postal Code', postalEx: '2001', currency: 'USD', zipApi: true },
    { code: 'NG', name: 'Nigeria', flag: '🇳🇬', dial: '+234', phoneEx: '800 555 0192', stateLabel: 'State / FCT', postalLabel: 'Postal Code', postalEx: '900001', currency: 'NGN', zipApi: false },
    { code: 'KE', name: 'Kenya', flag: '🇰🇪', dial: '+254', phoneEx: '20 555 0192', stateLabel: 'County', postalLabel: 'Postal Code', postalEx: '00100', currency: 'USD', zipApi: false },
    { code: 'GH', name: 'Ghana', flag: '🇬🇭', dial: '+233', phoneEx: '30 555 0192', stateLabel: 'Region', postalLabel: 'Digital Address', postalEx: 'GA-183', currency: 'USD', zipApi: false },
    { code: 'PT', name: 'Portugal', flag: '🇵🇹', dial: '+351', phoneEx: '21 555 0192', stateLabel: 'District', postalLabel: 'Código Postal', postalEx: '1100-148', currency: 'EUR', zipApi: true },
    { code: 'PL', name: 'Poland', flag: '🇵🇱', dial: '+48', phoneEx: '22 555 01 92', stateLabel: 'Voivodeship', postalLabel: 'Postal Code', postalEx: '00-001', currency: 'EUR', zipApi: true },
    { code: 'NO', name: 'Norway', flag: '🇳🇴', dial: '+47', phoneEx: '21 55 01 92', stateLabel: 'County', postalLabel: 'Postnummer', postalEx: '0150', currency: 'EUR', zipApi: true },
    { code: 'DK', name: 'Denmark', flag: '🇩🇰', dial: '+45', phoneEx: '32 55 01 92', stateLabel: 'Region', postalLabel: 'Postnummer', postalEx: '1050', currency: 'EUR', zipApi: true },
    { code: 'BE', name: 'Belgium', flag: '🇧🇪', dial: '+32', phoneEx: '2 555 01 92', stateLabel: 'Province', postalLabel: 'Postal Code', postalEx: '1000', currency: 'EUR', zipApi: true },
    { code: 'AT', name: 'Austria', flag: '🇦🇹', dial: '+43', phoneEx: '1 555 0192', stateLabel: 'State', postalLabel: 'PLZ', postalEx: '1010', currency: 'EUR', zipApi: true },
    { code: 'TW', name: 'Taiwan', flag: '🇹🇼', dial: '+886', phoneEx: '2 2555 0192', stateLabel: 'City / County', postalLabel: 'Postal Code', postalEx: '100', currency: 'USD', zipApi: false },
    { code: 'IL', name: 'Israel', flag: '🇮🇱', dial: '+972', phoneEx: '3-555-0192', stateLabel: 'District', postalLabel: 'Postal Code', postalEx: '61000', currency: 'USD', zipApi: false },
    { code: 'TR', name: 'Turkey', flag: '🇹🇷', dial: '+90', phoneEx: '212 555 0192', stateLabel: 'Province', postalLabel: 'Postal Code', postalEx: '34000', currency: 'USD', zipApi: true }
  ];
  const COUNTRY_MAP = Object.fromEntries(COUNTRIES.map(c => [c.code, c]));

  // Live IP Geolocation State (Defaults to United States!)
  let visitorGeo = {
    code: 'US',
    name: 'United States',
    city: '',
    region: '',
    postal: '',
    detected: false
  };
  try {
    const cachedGeo = JSON.parse(sessionStorage.getItem('siraos_geo_v1') || 'null');
    if (cachedGeo && cachedGeo.code && COUNTRY_MAP[cachedGeo.code]) {
      visitorGeo = cachedGeo;
    }
  } catch (_) {}

  async function detectVisitorGeo() {
    if (visitorGeo.detected) {
      broadcastGeoUpdate();
      return visitorGeo;
    }
    const sources = [
      async () => {
        const r = await fetch('https://ipwho.is/', { headers: { Accept: 'application/json' } });
        const d = await r.json();
        if (d && d.success && d.country_code) {
          return { code: String(d.country_code).toUpperCase(), city: d.city || '', region: d.region || '', postal: d.postal || '' };
        }
        return null;
      },
      async () => {
        const r = await fetch('https://ipapi.co/json/', { headers: { Accept: 'application/json' } });
        const d = await r.json();
        if (d && d.country_code) {
          return { code: String(d.country_code).toUpperCase(), city: d.city || '', region: d.region || '', postal: d.postal || '' };
        }
        return null;
      }
    ];
    for (const fn of sources) {
      try {
        const hit = await fn();
        if (hit && COUNTRY_MAP[hit.code]) {
          const meta = COUNTRY_MAP[hit.code];
          visitorGeo = {
            code: hit.code,
            name: meta.name,
            city: hit.city,
            region: hit.region,
            postal: hit.postal,
            detected: true
          };
          try { sessionStorage.setItem('siraos_geo_v1', JSON.stringify(visitorGeo)); } catch (_) {}
          // Auto-set currency ONLY if visitor hasn't manually picked a currency yet
          if (!localStorage.getItem('siraos_currency_manual') && CURRENCIES[meta.currency]) {
            currency = meta.currency;
            refreshAllPrices();
          }
          broadcastGeoUpdate();
          return visitorGeo;
        }
      } catch (_) {}
    }
    visitorGeo.detected = true;
    broadcastGeoUpdate();
    return visitorGeo;
  }

  function broadcastGeoUpdate() {
    const meta = COUNTRY_MAP[visitorGeo.code] || COUNTRY_MAP.US;
    document.querySelectorAll('[data-geo-pill]').forEach(el => {
      el.textContent = `${meta.flag} ${meta.code}`;
      el.title = `Detected region: ${meta.name}`;
    });
    window.dispatchEvent(new CustomEvent('sira-geo-ready', { detail: { ...visitorGeo, meta } }));
  }

  // Populate any <select data-country-select> and wire automatic phone/state/postal/ZIP lookup!
  function bindCountryAutomation({
    countrySelectId,
    dialInputId,
    phoneInputId,
    stateLabelId,
    stateInputId,
    cityInputId,
    postalLabelId,
    postalInputId,
    geoBannerId
  }) {
    const cSel = document.getElementById(countrySelectId);
    if (!cSel) return;

    cSel.innerHTML = COUNTRIES.map(c =>
      `<option value="${c.code}">${c.flag} ${c.name} (${c.dial})</option>`
    ).join('');

    let userTouchedCountry = false;

    function applyCountry(code, isAuto = false) {
      const meta = COUNTRY_MAP[code] || COUNTRY_MAP.US;
      cSel.value = meta.code;
      const dialEl = dialInputId ? document.getElementById(dialInputId) : null;
      const phoneEl = phoneInputId ? document.getElementById(phoneInputId) : null;
      const stLbl = stateLabelId ? document.getElementById(stateLabelId) : null;
      const pLbl = postalLabelId ? document.getElementById(postalLabelId) : null;
      const pInp = postalInputId ? document.getElementById(postalInputId) : null;
      const banner = geoBannerId ? document.getElementById(geoBannerId) : null;

      if (dialEl) dialEl.value = meta.dial;
      if (phoneEl) phoneEl.placeholder = meta.phoneEx;
      if (stLbl) stLbl.textContent = meta.stateLabel;
      if (pLbl) pLbl.textContent = meta.postalLabel;
      if (pInp) pInp.placeholder = meta.postalEx;

      if (banner) {
        const detectedMeta = COUNTRY_MAP[visitorGeo.code] || COUNTRY_MAP.US;
        if (isAuto && visitorGeo.detected) {
          banner.innerHTML = `<span>📍 Auto-detected location: <strong>${detectedMeta.flag} ${detectedMeta.name}</strong>${visitorGeo.city ? ' (' + visitorGeo.city + ')' : ''}</span><span style="color:var(--muted); font-weight:500;">You can change your country below if your residence or company differs.</span>`;
        } else {
          banner.innerHTML = `<span>🌍 Selected Residence / Billing Country: <strong>${meta.flag} ${meta.name} (${meta.dial})</strong></span><span style="color:var(--muted); font-weight:500;">Phone format, state &amp; postal code updated automatically.</span>`;
        }
      }

      const cityEl = cityInputId ? document.getElementById(cityInputId) : null;
      const stEl = stateInputId ? document.getElementById(stateInputId) : null;

      if (isAuto && visitorGeo.code === meta.code) {
        if (cityEl && !cityEl.value && visitorGeo.city) { cityEl.value = visitorGeo.city; cityEl.dataset.geoAuto = '1'; }
        if (stEl && !stEl.value && visitorGeo.region) { stEl.value = visitorGeo.region; stEl.dataset.geoAuto = '1'; }
        if (pInp && !pInp.value && visitorGeo.postal) { pInp.value = visitorGeo.postal; pInp.dataset.geoAuto = '1'; }
      } else if (!isAuto) {
        [cityEl, stEl, pInp].forEach(el => {
          if (el && el.dataset.geoAuto === '1') {
            el.value = '';
            delete el.dataset.geoAuto;
          }
        });
      }
    }

    [cityInputId, stateInputId, postalInputId].forEach(id => {
      const el = id ? document.getElementById(id) : null;
      if (el) el.addEventListener('input', () => { delete el.dataset.geoAuto; });
    });

    cSel.addEventListener('change', () => {
      userTouchedCountry = true;
      applyCountry(cSel.value, false);
    });

    // Automatic Postal/ZIP -> City & State auto-fill (Amazon / PayPal UX!)
    const pInp = postalInputId ? document.getElementById(postalInputId) : null;
    if (pInp) {
      let zipTimer = null;
      pInp.addEventListener('input', () => {
        clearTimeout(zipTimer);
        zipTimer = setTimeout(async () => {
          const code = cSel.value || 'US';
          const meta = COUNTRY_MAP[code];
          const val = pInp.value.trim();
          if (!meta || !meta.zipApi || val.length < 3) return;
          const queryPostal = code === 'CA' || code === 'GB' ? val.split(/\s+/)[0] : val.replace(/\s+/g, '');
          try {
            const r = await fetch(`https://api.zippopotam.us/${code.toLowerCase()}/${encodeURIComponent(queryPostal)}`);
            if (!r.ok) return;
            const d = await r.json();
            const place = d?.places?.[0];
            if (place) {
              const cityEl = cityInputId ? document.getElementById(cityInputId) : null;
              const stEl = stateInputId ? document.getElementById(stateInputId) : null;
              if (cityEl && place['place name']) cityEl.value = place['place name'];
              if (stEl && (place['state abbreviation'] || place['state'])) {
                stEl.value = place['state abbreviation'] || place['state'];
              }
            }
          } catch (_) {}
        }, 420);
      });
    }

    // Apply immediately with US/cached geo, then refine when async IP lookup finishes
    applyCountry(visitorGeo.code || 'US', true);
    window.addEventListener('sira-geo-ready', () => {
      if (!userTouchedCountry) applyCountry(visitorGeo.code || 'US', true);
    });
  }

  const CATALOG = {
    'siraos-pro': {
      id: 'siraos-pro', cat: 'os', name: 'siraOS 10.0.0 LTS Pro Edition',
      unit: 'one-time · 10.x LTS', priceUsd: 39, badge: 'Flagship OS',
      desc: 'Commercial license, Pro workspace packs (PulseStudio, SiraWork, siraTrade, SiraChronos), priority setup & zero-downtime migration support.'
    },
    'siraos-enterprise-seat': {
      id: 'siraos-enterprise-seat', cat: 'enterprise', name: 'siraOS Enterprise & Sovereign Seat',
      unit: '/ seat / year', priceUsd: 99, badge: 'B2B / Gov',
      desc: 'Managed Windows/macOS migration, SQOV-1024 post-quantum compliance, LUKS2 + TPM 2.0 fleet policy, and 24/7 SLA via NT Network Solutions.'
    },
    'siraos-enterprise-pilot': {
      id: 'siraos-enterprise-pilot', cat: 'enterprise', name: 'Enterprise 90-Day Sovereign Pilot (Up to 100 Seats)',
      unit: 'flat 90-day pilot', priceUsd: 15000, badge: 'Turnkey Pilot',
      desc: 'Full office/bank/ministry deployment with migration, security attestation report, and executive ROI review.'
    },
    'siraos-oem-starter': {
      id: 'siraos-oem-starter', cat: 'enterprise', name: 'Hardware OEM Factory Certification & Preload Pack',
      unit: 'pilot SKU certification', priceUsd: 2500, badge: 'Hardware OEM',
      desc: 'Custom UEFI Secure Boot MOK signing, unattended oem-autoinstall.yaml calibration, and x86_64/ARM64 driver certification for 1 hardware SKU.'
    },
    'sirabox-mini-pc': {
      id: 'sirabox-mini-pc', cat: 'hardware', name: 'SiraBox Sovereign AI Mini-PC (16 GB / 512 GB NVMe)',
      unit: 'ready to ship', priceUsd: 499, badge: 'Best Value Hardware',
      desc: 'Ultra-quiet 15W Intel N100/N97 desktop pre-installed with siraOS 10.0.0 LTS Pro, offline llama.cpp AI & dual 4K HDMI.'
    },
    'sirabook-pro-14': {
      id: 'sirabook-pro-14', cat: 'hardware', name: 'SiraBook Pro 14" Sovereign Laptop (16 GB / 512 GB)',
      unit: 'ready to ship', priceUsd: 699, badge: 'Flagship Laptop',
      desc: 'Enterprise metal-chassis laptop certified for siraOS 10.0.0 LTS with TPM 2.0 + LUKS2 sealing, Wi-Fi 6/7, Vulkan GPU & siraOS Pro.'
    },
    'sirastation-pro-32gb': {
      id: 'sirastation-pro-32gb', cat: 'hardware', name: 'SiraStation Pro 32 GB / 1 TB AI Workstation',
      unit: 'custom calibrated', priceUsd: 1199, badge: 'Pro AI & 4K',
      desc: 'Ryzen 7 / Core Ultra workstation calibrated for 7B–14B offline LLMs, 4K 60fps PulseStudio mastering & Vulkan 1.4 gaming.'
    },
    'sira-ecosystem-bundle': {
      id: 'sira-ecosystem-bundle', cat: 'apps', name: 'Sir A Complete Sovereign Ecosystem Bundle',
      unit: 'all-access license', priceUsd: 129, badge: 'Best Bundle',
      desc: 'siraOS Pro + PulseStudio Pro + SoundBooster 6ch DSP + SiraWork Enterprise + SQOV-1024 Quantum Vault + Sir A. GPS Lifetime.'
    },
    'pulsestudio-pro': {
      id: 'pulsestudio-pro', cat: 'apps', name: 'PulseStudio 4K Video & Audio DAW Pro',
      unit: 'one-time license', priceUsd: 29, badge: 'Creative Studio',
      desc: 'Native C++20/GTK4 4K non-linear editor and multi-track studio DAW with hardware-accelerated export.'
    },
    'soundbooster-pro': {
      id: 'soundbooster-pro', cat: 'apps', name: 'SoundBooster 6ch 32-Bit Float Studio DSP',
      unit: 'one-time license', priceUsd: 19, badge: 'Audio Mastering',
      desc: '6-channel parametric EQ, spatial imaging, and low-latency PipeWire acoustic mastering engine.'
    },
    'sqov-enterprise': {
      id: 'sqov-enterprise', cat: 'apps', name: 'SQOV-1024 Post-Quantum OmniVault Pro',
      unit: 'one-time license', priceUsd: 59, badge: 'Post-Quantum',
      desc: 'NIST FIPS 203 ML-KEM-1024 + X25519 hybrid encryption, Shamir 3-of-5 recovery & SHA3-512 Merkle audit ledger.'
    },
    'sirawork-enterprise': {
      id: 'sirawork-enterprise', cat: 'apps', name: 'SiraWork Office & SiraVaultDB Pro Suite',
      unit: 'one-time license', priceUsd: 29, badge: 'Productivity',
      desc: 'Complete local-first Office suite (Quill, Ledger, Stage, Canvas, Sira PDF) + encrypted SQLite WAL relational workspace.'
    },
    'trade-starter-monthly': {
      id: 'trade-starter-monthly', cat: 'apps', name: 'siraTrade AI Stock Trade — Starter (Monthly)',
      unit: '/ month', priceUsd: 49, badge: 'Quant Trading',
      desc: '13-agent risk-gated quantitative research & live paper/broker workspace with deterministic risk guardrails.'
    },
    'gps-lifetime': {
      id: 'gps-lifetime', cat: 'apps', name: 'Sir A. GPS Sovereign Navigation — Lifetime',
      unit: 'one-time license', priceUsd: 79, badge: 'Mobile & GPS',
      desc: 'Private live family map, offline vector routing, and Location Lab with zero ad tracking.'
    }
  };

  const CURRENCIES = {
    USD: { sym: '$', rate: 1, code: 'USD' },
    EUR: { sym: '€', rate: 0.92, code: 'EUR' },
    GBP: { sym: '£', rate: 0.79, code: 'GBP' },
    CAD: { sym: 'CA$', rate: 1.38, code: 'CAD' },
    AED: { sym: 'AED ', rate: 3.67, code: 'AED' },
    NGN: { sym: '₦', rate: 1580, code: 'NGN' }
  };

  let currency = localStorage.getItem('siraos_currency') || 'USD';
  if (!CURRENCIES[currency]) currency = 'USD';

  let cart = [];
  try {
    const saved = JSON.parse(localStorage.getItem('siraos_cart_v1') || '[]');
    if (Array.isArray(saved)) cart = saved.filter(i => CATALOG[i.id] && i.qty > 0);
  } catch (_) {}

  function saveCart() { try { localStorage.setItem('siraos_cart_v1', JSON.stringify(cart)); } catch (_) {} }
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
    if (!t) { t = document.createElement('div'); t.id = 'siraToast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(window.__siraToastTimer);
    window.__siraToastTimer = setTimeout(() => t.classList.remove('show'), 3000);
  }

  function cartCount() { return cart.reduce((s, i) => s + i.qty, 0); }
  function cartSubtotalUsd() { return cart.reduce((s, i) => s + (CATALOG[i.id]?.priceUsd || 0) * i.qty, 0); }
  function updateCartBadges() { const cnt = cartCount(); document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = String(cnt); }); }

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
    saveCart(); updateCartBadges(); renderMiniCart();
    if (typeof window.onSiraCartChange === 'function') window.onSiraCartChange();
    if (openDrawer) openMiniCart();
    else showToast(`Added "${prod.name}" to cart`);
  }

  function buyNow(id) {
    const prod = CATALOG[id];
    if (!prod) return;
    if (!cart.find(i => i.id === id)) { cart.push({ id, qty: 1 }); saveCart(); updateCartBadges(); }
    window.location.href = `${getSiteRoot()}checkout/?sku=${encodeURIComponent(id)}`;
  }

  function goToCheckout() { window.location.href = `${getSiteRoot()}checkout/`; }
  function changeQty(id, delta) {
    const idx = cart.findIndex(i => i.id === id);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCart(); updateCartBadges(); renderMiniCart();
    if (typeof window.onSiraCartChange === 'function') window.onSiraCartChange();
  }
  function clearCart() {
    cart = []; saveCart(); updateCartBadges(); renderMiniCart();
    if (typeof window.onSiraCartChange === 'function') window.onSiraCartChange();
  }

  function ensureDrawerMarkup() {
    if (document.getElementById('siraCartDrawer')) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="drawer-backdrop" id="siraDrawerBackdrop"></div>
      <aside class="drawer" id="siraCartDrawer" role="dialog" aria-modal="true" aria-label="Shopping Cart">
        <div class="drawer-head">
          <div><h3>Your Order Cart</h3><div style="font-size:0.78rem; color:var(--muted);">Live PayPal · Credit/Debit Cards · Square · Crypto</div></div>
          <button class="icon-close" id="siraDrawerClose" aria-label="Close cart">×</button>
        </div>
        <div class="drawer-body" id="siraDrawerBody"></div>
        <div class="drawer-foot" id="siraDrawerFoot"></div>
      </aside>`;
    document.body.appendChild(wrap);
    document.getElementById('siraDrawerBackdrop').addEventListener('click', closeMiniCart);
    document.getElementById('siraDrawerClose').addEventListener('click', closeMiniCart);
  }

  function openMiniCart() {
    if (location.pathname.includes('/checkout/')) return;
    ensureDrawerMarkup(); renderMiniCart();
    document.getElementById('siraDrawerBackdrop').classList.add('open');
    document.getElementById('siraCartDrawer').classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMiniCart() {
    document.getElementById('siraDrawerBackdrop')?.classList.remove('open');
    document.getElementById('siraCartDrawer')?.classList.remove('open');
    document.body.style.overflow = '';
  }

  function renderMiniCart() {
    if (location.pathname.includes('/checkout/')) return;
    ensureDrawerMarkup();
    const body = document.getElementById('siraDrawerBody');
    const foot = document.getElementById('siraDrawerFoot');
    if (!body || !foot) return;

    if (!cart.length) {
      body.innerHTML = `<div style="text-align:center; padding:44px 14px;"><div style="font-size:2.4rem; margin-bottom:10px;">🛒</div><h4 style="margin-bottom:8px;">Your cart is empty</h4><p style="color:var(--muted); font-size:0.9rem; margin-bottom:20px;">Explore siraOS Editions, Sovereign Hardware &amp; the Complete Product Suite.</p><a class="btn btn-primary btn-sm" href="${getSiteRoot()}pricing/">Enter siraOS Store →</a></div>`;
      foot.innerHTML = `<button class="btn btn-outline btn-block" onclick="SiraCommerce.closeCheckout()">Continue Browsing</button>`;
      return;
    }

    const totalUsd = cartSubtotalUsd();
    body.innerHTML = cart.map(item => {
      const p = CATALOG[item.id];
      return `<div class="cart-item"><div style="flex:1; min-width:0;"><div style="font-weight:700; font-size:0.94rem;">${p.name}</div><div style="font-size:0.8rem; color:var(--muted);">${formatMoney(p.priceUsd)} · ${p.unit}</div></div><div style="display:flex; flex-direction:column; align-items:flex-end; gap:6px;"><div style="font-weight:800; color:var(--paypal-navy);">${formatMoney(p.priceUsd * item.qty)}</div><div class="qty-box"><button type="button" onclick="SiraCommerce.changeQty('${item.id}', -1)">−</button><span style="font-size:0.84rem; font-weight:700; min-width:16px; text-align:center;">${item.qty}</span><button type="button" onclick="SiraCommerce.changeQty('${item.id}', 1)">+</button></div></div></div>`;
    }).join('') + `<div style="text-align:right;"><button type="button" onclick="SiraCommerce.clearCart()" style="border:none; background:none; color:var(--danger); font-weight:700; font-size:0.8rem; cursor:pointer;">Clear cart</button></div>`;

    foot.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:14px;">
        <div><span style="font-size:0.86rem; color:var(--muted); font-weight:600;">Subtotal</span>${currency !== 'USD' ? `<div style="font-size:0.75rem; color:var(--muted);">USD Total: <strong>${formatUsdExact(totalUsd)}</strong></div>` : ''}</div>
        <strong style="font-size:1.45rem;">${formatMoney(totalUsd)}</strong>
      </div>
      <button type="button" class="btn btn-primary btn-block btn-lg" onclick="SiraCommerce.goToCheckout()">Proceed to Live Secure Checkout →</button>`;
  }

  async function submitPartnershipApplication(formEl, resultEl) {
    const fd = new FormData(formEl);
    const data = Object.fromEntries(fd.entries());
    const track = data.track || 'investor-shareholder';
    const prefixMap = { 'investor-shareholder': 'SIRA-SHR', 'hardware-oem': 'SIRA-OEM', 'enterprise-pilot': 'SIRA-ENT', 'reseller-partner': 'SIRA-PRT' };
    const appRef = `${prefixMap[track] || 'SIRA-APP'}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const cMeta = COUNTRY_MAP[data.country] || { name: data.country || 'United States', dial: '+1' };
    const fullPhone = data.phone ? `${data.phoneDial || cMeta.dial} ${data.phone}`.trim() : '';

    const btn = formEl.querySelector('button[type="submit"]');
    const orig = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Submitting Application…'; }

    try {
      await fetch(`${API_BASE}/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          services: [track, 'other'], projectType: data.trackLabel || track,
          name: data.fullName, email: data.email, company: data.organization || '',
          phone: fullPhone, country: cMeta.name, budget: data.commitment || '', timeline: data.timeline || '',
          description: `[${appRef}] ${data.entityType || ''} | ${data.city || ''}, ${data.state || ''} ${data.postal || ''} | ${data.instrument || ''} | ${data.notes || ''}`
        })
      });
    } catch (_) {}

    try {
      await fetch('https://formsubmit.co/ajax/nosausiomoifo@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `[${appRef}] New ${data.trackLabel || track} — ${data.organization || data.fullName}`,
          _template: 'table', applicationRef: appRef, countryName: cMeta.name, fullPhone, ...data
        })
      });
    } catch (_) {}

    if (btn) { btn.disabled = false; btn.textContent = orig; }
    formEl.style.display = 'none';
    resultEl.style.display = 'block';
    resultEl.innerHTML = `
      <div class="confirm-card">
        <div style="font-size:0.78rem; font-weight:800; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:6px;">✓ Application Received &amp; Logged</div>
        <h3 style="margin:0 0 8px; color:#064e3b;">Thank you, ${String(data.fullName || '').replace(/</g, '&lt;')} — Reference <code style="background:#fff; padding:2px 8px; border-radius:6px;">${appRef}</code></h3>
        <p style="margin:0 0 14px; font-size:0.94rem;">Your <strong>${String(data.trackLabel || track).replace(/</g, '&lt;')}</strong> dossier (${cMeta.name}) has been submitted to Sir A Studios &amp; NT Network Solutions. You now have immediate access to the Investor Data Room.</p>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <a class="btn btn-primary btn-sm" href="${getSiteRoot()}deck/">Open 12-Slide Investor Deck →</a>
          <a class="btn btn-outline btn-sm" href="https://github.com/discointrade/siraOS/releases/tag/v10.0-lts" target="_blank" rel="noopener">Download Signed ISO &amp; SBOM</a>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.print()">Print Confirmation</button>
          <a class="btn btn-soft btn-sm" href="${getSiteRoot()}">← Return to siraOS Home</a>
        </div>
      </div>`;
    showToast(`Application ${appRef} submitted!`);
  }

  function animateCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const target = parseFloat(el.getAttribute('data-count-to') || '0');
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    const dur = 900;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = prefix + (decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-US')) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function initSite() {
    updateCartBadges();
    refreshAllPrices();
    detectVisitorGeo();

    // Scroll progress bar using GPU scaleX (zero layout reflow!)
    if (!document.getElementById('siraScrollProgress')) {
      const bar = document.createElement('div');
      bar.id = 'siraScrollProgress';
      bar.className = 'scroll-progress';
      document.body.prepend(bar);
    }

    const header = document.querySelector('.site-header');
    const progBar = document.getElementById('siraScrollProgress');
    let scrollTick = false;
    window.addEventListener('scroll', () => {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        if (progBar) progBar.style.transform = `scaleX(${Math.min(1, y / max)})`;
        if (header) header.classList.toggle('scrolled', y > 20);
        scrollTick = false;
      });
    }, { passive: true });

    document.querySelectorAll('.curr-select').forEach(sel => {
      sel.value = currency;
      sel.addEventListener('change', (e) => {
        currency = e.target.value;
        try {
          localStorage.setItem('siraos_currency', currency);
          localStorage.setItem('siraos_currency_manual', '1');
        } catch (_) {}
        refreshAllPrices();
        showToast(`Display currency switched to ${currency}`);
      });
    });

    document.querySelectorAll('[data-open-cart]').forEach(btn => btn.addEventListener('click', openMiniCart));
    const toggle = document.getElementById('menuToggle');
    const nav = document.getElementById('mainNav');
    if (toggle && nav) toggle.addEventListener('click', () => nav.classList.toggle('open'));

    const revealEls = document.querySelectorAll('.reveal, [data-reveal]');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            en.target.querySelectorAll('[data-count-to]').forEach(animateCounter);
            if (en.target.hasAttribute('data-count-to')) animateCounter(en.target);
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.06 });
      revealEls.forEach(el => io.observe(el));
    } else {
      revealEls.forEach(el => el.classList.add('in'));
    }
  }

  window.SiraCommerce = {
    WORKER_ORIGIN, PAYPAL_LIVE_CLIENT_ID, CATALOG, COUNTRIES, COUNTRY_MAP,
    getVisitorGeo: () => ({ ...visitorGeo }),
    detectVisitorGeo, bindCountryAutomation,
    getCart: () => cart.slice(), getCurrency: () => currency,
    cartSubtotalUsd, addToCart, buyNow, goToCheckout, changeQty, clearCart,
    openCheckout: openMiniCart, closeCheckout: closeMiniCart,
    submitPartnershipApplication, formatMoney, formatUsdExact, showToast
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSite);
  else initSite();
})();
