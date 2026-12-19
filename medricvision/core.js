/* ============================================================================
   MEDRICVISION — ISOLATED WHITE-LABEL CLINICAL & DONATION CORE ENGINE
   100% Driven by window.TENANT_CONFIG · Isolated Storage · Zero Leakage
   Exposes window.CLINIC (canonical neutral API) + window.MV (alias)
   ============================================================================ */
(function (global) {
  'use strict';

  // Strip .html or /index.html from the browser address bar while preserving query + hash
  if (typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:' && window.history && window.history.replaceState) {
    const p = window.location.pathname;
    if (/\/index\.html$/i.test(p)) {
      window.history.replaceState(null, '', p.replace(/index\.html$/i, '') + window.location.search + window.location.hash);
    } else if (/\.html$/i.test(p)) {
      window.history.replaceState(null, '', p.replace(/\.html$/i, '') + window.location.search + window.location.hash);
    }
  }

  const T = global.TENANT_CONFIG || {};
  const P = T.storagePrefix || 'mv_v1_';

  const USD_TO_NGN = 1540;
  const CURRENCY_RATES = {
    NGN: { symbol: '₦', rate: 1, usdRate: USD_TO_NGN, label: 'NGN (₦)', name: 'Nigerian Naira', locale: 'en-NG' },
    USD: { symbol: '$', rate: 1 / USD_TO_NGN, usdRate: 1, label: 'USD ($)', name: 'US Dollar', locale: 'en-US' },
    GBP: { symbol: '£', rate: 1 / 1960, usdRate: 1540 / 1960, label: 'GBP (£)', name: 'British Pound', locale: 'en-GB' },
    EUR: { symbol: '€', rate: 1 / 1680, usdRate: 1540 / 1680, label: 'EUR (€)', name: 'Euro', locale: 'en-IE' },
    CAD: { symbol: 'CA$', rate: 1 / 1120, usdRate: 1540 / 1120, label: 'CAD (CA$)', name: 'Canadian Dollar', locale: 'en-CA' }
  };

  const PAYPAL_LOGOS = {
    full: 'media/brand/paypal-full.svg',
    pill: 'media/brand/paypal-pill.svg',
    mark: 'media/brand/paypal-mark.svg'
  };

  const CAT_LABELS = {
    diagnostics: 'Computerized Diagnostics & OCT',
    surgical_care: 'Ophthalmic Surgery & Retina',
    clinical_care: 'Paediatric & Clinical Care',
    optical_frames: 'Optical Boutique Frames',
    eye_pharmacy: 'Contact Lenses & Eye Pharmacy'
  };

  const SITE_CONFIG = {
    tenantId: T.tenantId || 'medricvision',
    companyName: T.companyName || 'MedricVision',
    legalName: T.legalName || 'MedricVision Ophthalmic Practice & Diagnostic Medical Centre',
    shortBrand: T.shortBrand || 'MedricVision',
    headerBadge: T.headerBadge || 'Lekki · Lagos',
    tagline: T.tagline || 'Redefining Eye Care Delivery',
    subTagline: T.subTagline || 'Ophthalmic Practice & Diagnostic Medical Centre · Lekki, Lagos',
    mdName: T.mdName || 'Dr. Loretta O. Ekechukwu',
    mdCredentials: T.mdCredentials || 'Consultant Ophthalmologist · Medical Director',
    mdTitle: T.mdTitle || 'Consultant Ophthalmologist & Medical Director',
    address: T.address || 'G06–08, Triangle Business Place (Beside Circle Mall), 58 Lekki-Epe Expressway, Osapa London / Agungi, Lekki, Lagos',
    shortAddress: T.shortAddress || 'G06–08, Triangle Business Place (Beside Circle Mall), 58 Lekki-Epe Expressway, Osapa London, Lekki, Lagos',
    landmark: T.landmark || 'Beside Circle Mall · Osapa London / Agungi Axis, Lekki-Epe Expressway',
    mapsUrl: T.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=MedricVision+Triangle+Business+Place+Lekki+Lagos',
    email: T.email || 'info@medricvision.com',
    primaryPhone: T.primaryPhone || '0705 565 9622',
    secondaryPhone: T.secondaryPhone || '0706 831 1670',
    hotlinePhone: T.hotlinePhone || '0803 474 9972',
    whatsappNumber: T.whatsappNumber || '2347055659622',
    hoursWeekday: T.hoursWeekday || '9:00 AM – 5:00 PM',
    hoursSaturday: T.hoursSaturday || '10:00 AM – 3:00 PM',
    hoursSunday: T.hoursSunday || 'Closed',
    ratingText: T.ratingText || '4.9 / 5.0',
    logoImg: (T.media && T.media.logoColor) || 'media/real/logo-color.png',
    logoWhite: (T.media && T.media.logoWhite) || 'media/real/logo-white.png',
    contactDirectory: T.contactDirectory || [],
    announcementMarquee: T.announcementMarquee || [],
    heroSlides: T.heroSlides || [],
    socials: T.socials || {}
  };

  /* ── Crisp Vector Brand Social, Natural Multi-Tone Clinical & UI Icons ─── */
  const ICONS = {
    facebook: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z"/></svg>',
    instagram: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z"/></svg>',
    linkedin: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>',
    whatsapp: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.87L2 22l5.28-1.38A9.92 9.92 0 1 0 12.04 2Zm5.8 14.07c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.14.1-1.84-.12-.43-.13-.98-.32-1.69-.62-2.97-1.28-4.9-4.3-5.05-4.5-.15-.2-1.2-1.6-1.2-3.05s.76-2.16 1.03-2.46c.27-.3.59-.37.78-.37h.56c.18 0 .42-.07.66.5.24.59.83 2.04.9 2.19.08.15.13.32.03.52-.1.2-.15.32-.3.5-.14.17-.31.38-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.64-.08.17-.2.74-.86.94-1.15.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.5.22.57.34.07.13.07.72-.17 1.4Z"/></svg>',
    mailEnvelope: '<svg width="18" height="15" viewBox="0 0 24 20" fill="none" aria-hidden="true" style="flex-shrink:0;display:inline-block;"><rect x="1" y="1" width="22" height="18" rx="3.5" fill="#EBF5FF" stroke="#008CFF" stroke-width="1.8"/><path d="M2.5 3.5L12 11.2L21.5 3.5" stroke="#002991" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eyeScan: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M2.5 14C5.2 8.8 9.2 6.2 14 6.2c4.8 0 8.8 2.6 11.5 7.8-2.7 5.2-6.7 7.8-11.5 7.8-4.8 0-8.8-2.6-11.5-7.8Z" fill="#008CFF" fill-opacity=".16" stroke="#002991" stroke-width="2" stroke-linejoin="round"/><circle cx="14" cy="14" r="4.5" fill="#008CFF"/><circle cx="14" cy="14" r="2" fill="#001435"/><circle cx="15.4" cy="12.5" r=".9" fill="#5FCDFD"/><path d="M6 14h2.5M19.5 14H22" stroke="#5FCDFD" stroke-width="1.8" stroke-linecap="round"/></svg>',
    glaucomaLab: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="3" y="4" width="22" height="16" rx="4" fill="#5FCDFD" fill-opacity=".2" stroke="#002991" stroke-width="2"/><path d="M6.5 14.5c2-4 3.5-5.5 5-1.5s2.8 3.2 4.5-2.5c1-3.2 2.2-1 5.5 3" stroke="#008CFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 23.5h9M14 20v3.5" stroke="#002991" stroke-width="2" stroke-linecap="round"/></svg>',
    surgerySpark: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="14" cy="14" r="9.5" fill="#635BFF" fill-opacity=".14" stroke="#635BFF" stroke-width="2"/><path d="M14 7.5v13M7.5 14h13" stroke="#002991" stroke-width="2" stroke-linecap="round"/><circle cx="14" cy="14" r="3" fill="#008CFF"/><path d="M21.5 5l.9 2.1L24.5 8l-2.1.9-.9 2.1-.9-2.1L18.5 8l2.1-.9.9-2.1Z" fill="#FFD140"/></svg>',
    framesBoutique: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="2.5" y="10" width="9.5" height="7.5" rx="3.4" fill="#FFD140" fill-opacity=".28" stroke="#002991" stroke-width="2"/><rect x="16" y="10" width="9.5" height="7.5" rx="3.4" fill="#5FCDFD" fill-opacity=".28" stroke="#002991" stroke-width="2"/><path d="M12 13.4c.7-.8 3.3-.8 4 0" stroke="#002991" stroke-width="2" stroke-linecap="round"/><path d="M2.5 12.2l1.8-4.2M25.5 12.2l-1.8-4.2" stroke="#008CFF" stroke-width="2" stroke-linecap="round"/></svg>',
    hmoShield: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M14 3.2L22.5 6.8v6.4c0 5.5-3.6 9.5-8.5 11.6-4.9-2.1-8.5-6.1-8.5-11.6V6.8L14 3.2Z" fill="#00CF92" fill-opacity=".22" stroke="#007A57" stroke-width="2" stroke-linejoin="round"/><path d="M10.2 14.2l2.6 2.7 5.2-5.4" stroke="#002991" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    heartSight: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M14 23.6S4.2 17.5 4.2 10.6c0-3.2 2.4-5.6 5.4-5.6 1.8 0 3.4.9 4.4 2.4 1-1.5 2.6-2.4 4.4-2.4 3 0 5.4 2.4 5.4 5.6 0 6.9-9.8 13-9.8 13Z" fill="#FF3B7F" fill-opacity=".18" stroke="#E11D62" stroke-width="2" stroke-linejoin="round"/><circle cx="14" cy="12.6" r="2.7" fill="#FFD140" stroke="#002991" stroke-width="1.6"/></svg>',
    mobileAi: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="7" y="2.8" width="14" height="22.4" rx="3.4" fill="#008CFF" fill-opacity=".16" stroke="#002991" stroke-width="2"/><circle cx="14" cy="12.5" r="3.4" fill="#00CF92"/><circle cx="14" cy="12.5" r="1.4" fill="#001435"/><path d="M11.5 21h5" stroke="#008CFF" stroke-width="2" stroke-linecap="round"/></svg>',
    calendarClock: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="3.5" y="5.5" width="21" height="19" rx="4" fill="#008CFF" fill-opacity=".14" stroke="#002991" stroke-width="2"/><path d="M3.5 11.2h21M9.2 3.2v4.4M18.8 3.2v4.4" stroke="#002991" stroke-width="2" stroke-linecap="round"/><circle cx="14" cy="17.5" r="3.2" fill="#00CF92"/><path d="M14 16v1.6l1.2.8" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/></svg>',
    globeUsd: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="14" cy="14" r="10" fill="#5FCDFD" fill-opacity=".22" stroke="#002991" stroke-width="2"/><ellipse cx="14" cy="14" rx="4.6" ry="10" stroke="#008CFF" stroke-width="1.8"/><path d="M4.5 14h19M6.2 9.5h15.6M6.2 18.5h15.6" stroke="#008CFF" stroke-width="1.5"/></svg>'
  };

  function lsGet(k, fallback) {
    try {
      const v = localStorage.getItem(P + k);
      return v ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  }
  function lsSet(k, val) {
    try { localStorage.setItem(P + k, JSON.stringify(val)); } catch {}
  }

  /* ── Geo-Adaptive Country Currency Engine (Shop = Visitor Country; Donations = USD Default) ── */
  const CURR_KEY = P + 'curr_v7';
  const CURR_MANUAL_KEY = P + 'curr_manual_v7';
  const GEO_CACHE_KEY = P + 'geo_cache_v7';
  const EURO_COUNTRIES = new Set(['AT','BE','CY','DE','EE','ES','FI','FR','GR','HR','IE','IT','LT','LU','LV','MT','NL','PT','SI','SK','EU']);

  function countryToCurrency(cc) {
    const c = String(cc || '').toUpperCase().trim();
    if (c === 'NG') return 'NGN';
    if (c === 'GB' || c === 'UK') return 'GBP';
    if (c === 'CA') return 'CAD';
    if (EURO_COUNTRIES.has(c)) return 'EUR';
    return 'USD';
  }

  function guessGeoFromBrowser() {
    try {
      const cached = JSON.parse(sessionStorage.getItem(GEO_CACHE_KEY) || 'null');
      if (cached && cached.country && CURRENCY_RATES[cached.currency]) return cached;
    } catch {}
    let tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
    const lang = (navigator.language || '').toLowerCase();
    if (/africa\/lagos/i.test(tz) || lang === 'en-ng') {
      return { country: 'NG', countryName: 'Nigeria', city: 'Lagos', region: 'Lagos', currency: 'NGN', source: 'tz' };
    }
    if (/europe\/london/i.test(tz) || lang === 'en-gb') {
      return { country: 'GB', countryName: 'United Kingdom', city: 'London', region: 'UK', currency: 'GBP', source: 'tz' };
    }
    if (/america\/(toronto|vancouver|montreal|edmonton|winnipeg|halifax|regina|st_johns)/i.test(tz) || lang === 'en-ca' || lang === 'fr-ca') {
      return { country: 'CA', countryName: 'Canada', city: 'Toronto', region: 'Canada', currency: 'CAD', source: 'tz' };
    }
    if (/europe\/(paris|berlin|madrid|rome|amsterdam|brussels|vienna|dublin|lisbon|helsinki|athens|luxembourg|valletta|nicosia|ljubljana|bratislava|tallinn|riga|vilnius|zagreb)/i.test(tz)) {
      return { country: 'EU', countryName: 'Europe', city: '', region: 'Eurozone', currency: 'EUR', source: 'tz' };
    }
    return { country: 'US', countryName: 'United States', city: '', region: 'United States', currency: 'USD', source: 'tz' };
  }

  let detectedGeo = guessGeoFromBrowser();

  function getDetectedGeo() {
    return { ...detectedGeo };
  }

  function isCurrencyManuallySet() {
    try { return sessionStorage.getItem(CURR_MANUAL_KEY) === '1'; } catch { return false; }
  }

  function getCurrency() {
    try {
      const saved = sessionStorage.getItem(CURR_KEY);
      if (saved && CURRENCY_RATES[saved]) return saved;
    } catch {}
    return CURRENCY_RATES[detectedGeo.currency] ? detectedGeo.currency : 'USD';
  }

  function getVisitorLocalCurrency() {
    return getCurrency();
  }

  function setCurrency(code, isManual = true) {
    if (!CURRENCY_RATES[code]) return;
    try {
      sessionStorage.setItem(CURR_KEY, code);
      if (isManual) sessionStorage.setItem(CURR_MANUAL_KEY, '1');
    } catch {}
    const sel = document.getElementById('headerCurrSelect');
    if (sel && sel.value !== code) sel.value = code;
    renderCartDrawer();
    global.dispatchEvent(new CustomEvent('clinic:currency-change', { detail: code }));
  }

  async function detectVisitorGeo() {
    if (detectedGeo && detectedGeo.source === 'ip') return detectedGeo;
    const applyGeo = (raw) => {
      if (!raw || !raw.country) return null;
      const cc = String(raw.country).toUpperCase().slice(0, 2);
      const curr = countryToCurrency(cc);
      detectedGeo = {
        country: cc,
        countryName: raw.countryName || raw.country_name || cc,
        city: raw.city || '',
        region: raw.region || '',
        currency: curr,
        source: 'ip'
      };
      try { sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify(detectedGeo)); } catch {}
      if (!isCurrencyManuallySet()) {
        const prev = getCurrency();
        try { sessionStorage.setItem(CURR_KEY, curr); } catch {}
        const sel = document.getElementById('headerCurrSelect');
        if (sel && sel.value !== curr) sel.value = curr;
        if (prev !== curr) {
          renderCartDrawer();
          global.dispatchEvent(new CustomEvent('clinic:currency-change', { detail: curr }));
        }
      }
      global.dispatchEvent(new CustomEvent('clinic:geo-ready', { detail: detectedGeo }));
      return detectedGeo;
    };
    try {
      const r = await fetch('https://ipwho.is/?fields=success,country,country_code,city,region');
      if (r.ok) {
        const j = await r.json();
        if (j && j.success !== false && j.country_code) {
          return applyGeo({ country: j.country_code, countryName: j.country, city: j.city, region: j.region });
        }
      }
    } catch {}
    try {
      const r2 = await fetch('https://ipapi.co/json/');
      if (r2.ok) {
        const j2 = await r2.json();
        if (j2 && j2.country_code) {
          return applyGeo({ country: j2.country_code, countryName: j2.country_name, city: j2.city, region: j2.region });
        }
      }
    } catch {}
    global.dispatchEvent(new CustomEvent('clinic:geo-ready', { detail: detectedGeo }));
    return detectedGeo;
  }

  const geoReady = detectVisitorGeo();

  function usdToNgn(amountUsd) { return Math.round(Number(amountUsd || 0) * USD_TO_NGN); }
  function ngnToUsd(amountNgn) { return Number(amountNgn || 0) / USD_TO_NGN; }
  function formatMoney(amountNgn, currCode) {
    const code = currCode || getCurrency();
    const cfg = CURRENCY_RATES[code] || CURRENCY_RATES.USD;
    const val = Number(amountNgn || 0) * cfg.rate;
    const decimals = code === 'NGN' ? 0 : 2;
    return cfg.symbol + val.toLocaleString(cfg.locale || 'en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }
  function formatUsd(amountUsd, currCode, cleanWhole = false) {
    const code = currCode || getCurrency();
    const cfg = CURRENCY_RATES[code] || CURRENCY_RATES.USD;
    const val = Number(amountUsd || 0) * cfg.usdRate;
    const isWhole = Math.abs(val - Math.round(val)) < 0.005;
    const decimals = code === 'NGN' ? 0 : (cleanWhole && isWhole ? 0 : 2);
    return cfg.symbol + val.toLocaleString(cfg.locale || 'en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  /* ── Catalog & Inventory Engine ────────────────────────────────────────── */
  function normalizeProduct(row) {
    const qty = Number(row.quantity ?? row.stock ?? 0);
    const price = Number(row.unit_price ?? row.priceNgn ?? 0);
    const desc = String(row.description ?? row.name ?? '').trim();
    const cat = String(row.category ?? row.cat ?? 'diagnostics');
    const brand = String(row.brand ?? SITE_CONFIG.companyName);
    const sku = String(row.sku ?? (`${T.orderRefPrefix || 'MV'}-` + String(row.sn || row.id || 0).padStart(3, '0')));
    return {
      ...row,
      id: Number(row.id ?? row.sn ?? 0),
      sn: Number(row.sn ?? row.id ?? 0),
      sku,
      description: desc,
      name: desc,
      quantity: qty,
      stock: qty,
      unit_price: price,
      priceNgn: price,
      line_total: Math.round(qty * price),
      category: cat,
      cat,
      catLabel: CAT_LABELS[cat] || 'Ophthalmic Care',
      brand,
      image_url: row.image_url || row.img || (T.media && T.media.heroOctSuite) || 'media/real/mv-oct-glaucoma-suite.jpg',
      img: row.image_url || row.img || (T.media && T.media.heroOctSuite) || 'media/real/mv-oct-glaucoma-suite.jpg',
      short_desc: row.short_desc || row.desc || `${brand} · ${SITE_CONFIG.city}`,
      allow_backorder: row.allow_backorder !== false && row.allow_backorder !== 0,
      backorder_lead_time: row.backorder_lead_time || 'Same-Day / 3–5 Days',
      featured: Boolean(row.featured)
    };
  }

  function getCatalog() {
    const saved = lsGet('catalog', null);
    if (Array.isArray(saved) && saved.length) return saved.map(normalizeProduct);
    return (T.catalog || []).map(normalizeProduct);
  }
  function saveCatalogItem(item) {
    const list = getCatalog();
    const id = Number(item.id || 0);
    if (id > 0) {
      const idx = list.findIndex((x) => Number(x.id) === id);
      if (idx >= 0) list[idx] = normalizeProduct({ ...list[idx], ...item, id });
      else list.push(normalizeProduct({ ...item, id }));
    } else {
      const maxId = list.reduce((m, x) => Math.max(m, Number(x.id || 0)), 200);
      list.push(normalizeProduct({
        ...item,
        id: maxId + 1,
        sn: list.length + 1,
        sku: item.sku || `${T.orderRefPrefix || 'MV'}-ITEM-${maxId + 1}`
      }));
    }
    lsSet('catalog', list);
    notifyChange();
    return list;
  }
  function deleteCatalogItem(id) {
    const list = getCatalog().filter((x) => Number(x.id) !== Number(id));
    lsSet('catalog', list);
    notifyChange();
  }
  function resetCatalogToDefaults() {
    try { localStorage.removeItem(P + 'catalog'); } catch {}
    notifyChange();
  }

  /* ── Shopping Cart with Backorder Awareness ────────────────────────────── */
  function getCart() { return lsGet('cart', []); }
  function saveCart(arr) {
    lsSet('cart', arr);
    updateCartBadge();
    renderCartDrawer();
    global.dispatchEvent(new CustomEvent('clinic:cart-change', { detail: arr }));
  }
  function addToCart(productIdOrSku, qty = 1, silent = false) {
    const cat = getCatalog();
    const item = cat.find((p) => String(p.id) === String(productIdOrSku) || p.sku === String(productIdOrSku));
    if (!item) { showToast('Item not found in clinic catalog.'); return; }
    const cart = getCart();
    const ex = cart.find((c) => Number(c.id) === Number(item.id));
    if (ex) ex.qty += Math.max(1, Number(qty));
    else cart.push({ id: item.id, qty: Math.max(1, Number(qty)) });
    saveCart(cart);
    const totalReq = (cart.find((c) => Number(c.id) === Number(item.id)) || {}).qty || 1;
    if (item.quantity <= 0) {
      showToast(`⏳ Added ${item.description.slice(0, 38)} on Backorder (${item.backorder_lead_time})`);
    } else if (totalReq > item.quantity) {
      showToast(`✓ Added ${item.description.slice(0, 34)} (${item.quantity} In Stock + Backorder)`);
    } else {
      showToast(`✓ Added ${item.description.slice(0, 40)} to Cart`);
    }
    if (!silent) openCartDrawer();
  }
  function updateCartQty(productId, delta) {
    const cart = getCart();
    const idx = cart.findIndex((c) => Number(c.id) === Number(productId));
    if (idx < 0) return;
    cart[idx].qty += Number(delta);
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCart(cart);
  }
  function clearCart() { saveCart([]); }

  function getCartDetails() {
    const cat = getCatalog();
    const cart = getCart();
    let subNgn = 0, count = 0, hasBackorder = false;
    const lines = [];
    for (const c of cart) {
      const p = cat.find((x) => Number(x.id) === Number(c.id));
      if (!p) continue;
      const qty = Math.max(1, Number(c.qty || 1));
      const inStockQty = Math.min(Math.max(0, Number(p.quantity || 0)), qty);
      const backorderQty = Math.max(0, qty - inStockQty);
      if (backorderQty > 0) hasBackorder = true;
      const lineNgn = qty * Number(p.unit_price || 0);
      subNgn += lineNgn;
      count += qty;
      lines.push({ ...p, qty, inStockQty, backorderQty, lineNgn });
    }
    return { lines, subNgn, count, hasBackorder };
  }

  /* ── Account / Patient & Proposal Admin Session (Isolated Local) ───────── */
  function getUser() { return lsGet('user', null); }
  function setUser(u) { lsSet('user', u); syncAuthUi(); notifyChange(); }
  function logoutUser() {
    try { localStorage.removeItem(P + 'user'); } catch {}
    syncAuthUi();
    notifyChange();
    showToast('Signed out cleanly.');
  }

  function signInLocal(email, password, name, accountType) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const isAdmin = (cleanEmail === 'admin@medricvision.com' || cleanEmail === 'info@medricvision.com' || cleanEmail === 'nosa.telecom@msn.com') && password.length >= 6;
    const user = {
      id: Date.now(),
      email: cleanEmail,
      full_name: name || (cleanEmail === 'admin@medricvision.com' ? `${SITE_CONFIG.mdName} (Clinic Admin)` : (isAdmin ? 'MedricVision Executive' : cleanEmail.split('@')[0])),
      role: isAdmin ? 'md_owner' : (accountType || 'patient'),
      phone: '',
      organization: isAdmin ? SITE_CONFIG.companyName : '',
      saved_state: `In-Clinic Visit / Collection — Triangle Business Place, Osapa London, Lekki (FREE)`
    };
    setUser(user);
    return user;
  }

  /* ── Orders & Offline Settlement Registry ──────────────────────────────── */
  function getOrders() { return lsGet('orders', []); }
  function placeOrder(payload) {
    const ref = `${T.orderRefPrefix || 'MV'}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${1000 + Math.floor(Math.random() * 9000)}`;
    const isOff = Boolean(payload.offline_payment);
    const items = payload.items || [];
    const sub = items.reduce((s, l) => s + Number(l.qty || 1) * Number(l.unit_price || 0), 0);
    const ship = Number(payload.shipping_ngn || 0);
    const vat = Number(payload.vat_ngn || 0);
    const tot = sub + ship + vat;
    const order = {
      order_ref: ref,
      created_at: new Date().toISOString(),
      customer_name: payload.customer,
      organization: payload.org || '',
      email: payload.email,
      phone: payload.phone,
      address: payload.address,
      delivery_state: payload.state,
      gateway: payload.gateway,
      currency: payload.currency || 'NGN',
      subtotal_ngn: sub,
      shipping_ngn: ship,
      vat_ngn: vat,
      total_ngn: tot,
      has_backorder: items.some((l) => Number(l.backorderQty || 0) > 0),
      status: isOff ? 'Offline · Awaiting Settlement Verification' : 'Confirmed · Scheduled at MedricVision Lekki',
      notes: payload.notes || '',
      is_offline: isOff,
      offline_payment: isOff ? {
        order_ref: ref,
        payment_channel: payload.offline_channel || 'bank_transfer',
        preferred_currency: payload.offline_currency || 'NGN',
        offline_status: 'account_sent',
        account_instructions: `${SITE_CONFIG.legalName}\nBank: ${(T.settlementBank && T.settlementBank.bankName) || 'Corporate Clinic Account'}\nAccount Name: ${(T.settlementBank && T.settlementBank.accountName) || SITE_CONFIG.companyName}\nDesk / Account: ${(T.settlementBank && T.settlementBank.accountNumber) || SITE_CONFIG.primaryPhone}\nReference: ${ref}`,
        proof: null
      } : null,
      lines: items.map((l) => ({
        sku: l.sku,
        description: l.description,
        qty_ordered: Number(l.qty || 1),
        qty_in_stock: Number(l.inStockQty ?? l.qty ?? 1),
        qty_backorder: Number(l.backorderQty || 0),
        backorder_lead_time: l.backorder_lead_time || 'Available',
        unit_price: Number(l.unit_price || 0),
        line_total: Number(l.qty || 1) * Number(l.unit_price || 0)
      }))
    };
    const all = getOrders();
    all.unshift(order);
    lsSet('orders', all);
    notifyChange();
    return order;
  }

  function lookupOrder(ref) {
    const q = String(ref || '').trim().toUpperCase();
    return getOrders().find((o) => String(o.order_ref || '').toUpperCase() === q) || null;
  }

  function submitOfflineProof(orderRef, proofData) {
    const all = getOrders();
    const o = all.find((x) => String(x.order_ref).toUpperCase() === String(orderRef).toUpperCase());
    if (!o) throw new Error('Order reference not found in this browser session.');
    o.offline_payment = o.offline_payment || { order_ref: o.order_ref, preferred_currency: o.currency || 'NGN' };
    o.offline_payment.offline_status = 'payment_proof_submitted';
    o.offline_payment.proof = { ...proofData, submitted_at: new Date().toISOString() };
    o.status = 'Payment Proof Submitted · Verifying with Clinic Desk';
    lsSet('orders', all);
    notifyChange();
    return o;
  }

  function approveOfflineOrder(orderRef) {
    const all = getOrders();
    const o = all.find((x) => String(x.order_ref).toUpperCase() === String(orderRef).toUpperCase());
    if (!o) return null;
    if (o.offline_payment) o.offline_payment.offline_status = 'paid_verified';
    o.status = 'Paid · Confirmed for Immediate Care / Dispatch';
    lsSet('orders', all);
    notifyChange();
    return o;
  }

  /* ── Appointments & Calendar (.ICS / Google / Outlook) Generator ───────── */
  function getAppointments() { return lsGet('appointments', []); }
  function bookAppointment(data) {
    const ref = `${T.apptRefPrefix || 'MV-APT'}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${1000 + Math.floor(Math.random() * 9000)}`;
    const rec = { ...data, booking_ref: ref, status: 'Confirmed · Scheduled', created_at: new Date().toISOString() };
    const all = getAppointments();
    all.unshift(rec);
    lsSet('appointments', all);
    notifyChange();
    return rec;
  }

  function parseDateTimeToUtcStrings(dateStr, timeLabel, durationMin = 60) {
    const [y, m, d] = (dateStr || new Date().toISOString().slice(0, 10)).split('-').map(Number);
    let hours = 10, mins = 0;
    const tm = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(timeLabel || '10:00 AM');
    if (tm) {
      hours = parseInt(tm[1], 10);
      mins = parseInt(tm[2], 10);
      const ap = tm[3].toUpperCase();
      if (ap === 'PM' && hours !== 12) hours += 12;
      if (ap === 'AM' && hours === 12) hours = 0;
    }
    const startUtc = new Date(Date.UTC(y, (m || 1) - 1, d || 1, hours - 1, mins, 0));
    const endUtc = new Date(startUtc.getTime() + durationMin * 60000);
    const fmt = (dt) => dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    return { start: fmt(startUtc), end: fmt(endUtc), startIso: startUtc.toISOString(), endIso: endUtc.toISOString() };
  }

  function buildCalendarLinks(apt) {
    const dt = parseDateTimeToUtcStrings(apt.date, apt.time_slot || apt.time, 60);
    const title = `${SITE_CONFIG.companyName}: ${apt.department || apt.service || 'Eye Care Consultation'}`;
    const location = SITE_CONFIG.address;
    const desc = `Ref: ${apt.booking_ref}\nPatient: ${apt.patient_name}\nPhone: ${apt.phone}\nClinic Hotline: ${SITE_CONFIG.primaryPhone}`;
    const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${dt.start}/${dt.end}&details=${encodeURIComponent(desc)}&location=${encodeURIComponent(location)}`;
    const outlookUrl = `https://outlook.live.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(title)}&startdt=${encodeURIComponent(dt.startIso)}&enddt=${encodeURIComponent(dt.endIso)}&body=${encodeURIComponent(desc)}&location=${encodeURIComponent(location)}`;
    const icsContent = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${SITE_CONFIG.companyName}//EN`, 'BEGIN:VEVENT', `UID:${apt.booking_ref}@${SITE_CONFIG.tenantId}.com`, `DTSTAMP:${dt.start}`, `DTSTART:${dt.start}`, `DTEND:${dt.end}`, `SUMMARY:${title}`, `LOCATION:${location}`, 'STATUS:CONFIRMED', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return { googleUrl, outlookUrl, icsContent };
  }

  function downloadIcs(apt) {
    const { icsContent } = buildCalendarLinks(apt);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${apt.booking_ref}-${SITE_CONFIG.shortBrand.replace(/\s+/g, '-')}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ── Global Online Sight-Restoration & Free Eye Care Donation Engine ───── */
  function getDonations() { return lsGet('donations', []); }

  function computeImpactBreakdownUsd(amountUsd, matchMultiplier = 1, frequency = 'once') {
    const baseUsd = Math.max(1, Number(amountUsd || 0));
    const effectiveUsd = baseUsd * Math.max(1, Number(matchMultiplier || 1));
    const annualUsd = frequency === 'monthly' ? effectiveUsd * 12 : effectiveUsd;
    const surgeries = Math.floor(effectiveUsd / 150);
    const glaucomaWorkups = Math.floor(effectiveUsd / 65);
    const glasses = Math.floor(effectiveUsd / 25);
    const screenings = Math.max(1, Math.floor(effectiveUsd / 5));
    const annualLives = Math.max(1, Math.floor(annualUsd / 25));
    let headline = '';
    if (effectiveUsd >= 500) {
      headline = `Co-sponsors a complete Community Sight Camp (${screenings}+ free eye screenings) OR funds ${surgeries} full sight-restoring cataract surgeries (SICS + IOL)!`;
    } else if (surgeries >= 1) {
      headline = `Funds ${surgeries} complete Sight-Restoring Cataract Surger${surgeries > 1 ? 'ies' : 'y'} (SICS + Foldable IOL) OR ${glasses} pairs of custom glasses OR ${screenings} free screenings!`;
    } else if (glaucomaWorkups >= 1) {
      headline = `Sponsors ${glaucomaWorkups} Glaucoma OCT + 3-Month Drops Shield${glaucomaWorkups > 1 ? 's' : ''} OR ${glasses} pairs of prescription eyeglasses OR ${screenings} free community screenings!`;
    } else if (glasses >= 1) {
      headline = `Gifts ${glasses} pair${glasses > 1 ? 's' : ''} of custom prescription eyeglasses & UV protection OR funds ${screenings} free First-Friday eye screenings!`;
    } else {
      headline = `Directly funds ${screenings} free community eye screening${screenings > 1 ? 's' : ''} & preventive blindness care for underserved families!`;
    }
    if (matchMultiplier > 1) {
      headline = `🔥 2× EMPLOYER MATCH ACTIVE ($${effectiveUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })} Total Impact): ` + headline;
    }
    return {
      amountUsd: baseUsd,
      effectiveUsd,
      annualUsd,
      amountNgn: usdToNgn(baseUsd),
      surgeries,
      glaucomaWorkups,
      glasses,
      screenings,
      annualLives,
      headline
    };
  }

  function computeImpactBreakdown(amountNgn) {
    return computeImpactBreakdownUsd(ngnToUsd(amountNgn), 1, 'once');
  }

  function getDonationStats() {
    const cfg = T.donationConfig || {};
    const list = getDonations();
    const sessionUsd = list.reduce((s, d) => {
      const u = Number(d.effective_usd || d.amount_usd || ngnToUsd(d.amount_ngn || 0));
      return s + u;
    }, 0);
    const raisedUsd = Number(cfg.baselineRaisedUsd || 14850) + sessionUsd;
    const goalUsd = Number(cfg.monthlyGoalUsd || 25000);
    const pct = Math.min(100, Math.round((raisedUsd / Math.max(1, goalUsd)) * 100));
    const extraScreenings = list.reduce((s, d) => s + Math.floor(Number(d.effective_usd || d.amount_usd || ngnToUsd(d.amount_ngn || 0)) / 5), 0);
    const extraGlasses = list.reduce((s, d) => s + Math.floor(Number(d.effective_usd || d.amount_usd || ngnToUsd(d.amount_ngn || 0)) / 25), 0);
    const extraSurgeries = list.reduce((s, d) => s + Math.floor(Number(d.effective_usd || d.amount_usd || ngnToUsd(d.amount_ngn || 0)) / 150), 0);
    return {
      raisedUsd,
      goalUsd,
      raisedNgn: usdToNgn(raisedUsd),
      goalNgn: usdToNgn(goalUsd),
      pct,
      donorCount: Number(cfg.baselineDonorCount || 218) + list.length,
      patientsScreened: Number(cfg.baselinePatientsScreened || 1420) + extraScreenings,
      glassesDispensed: Number(cfg.baselineGlassesDispensed || 486) + extraGlasses,
      surgeriesFunded: Number(cfg.baselineSurgeriesFunded || 64) + extraSurgeries,
      recentDonations: list
    };
  }

  async function computeSha256Short(str) {
    try {
      if (global.crypto && global.crypto.subtle) {
        const buf = await global.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16).toUpperCase();
      }
    } catch {}
    return 'MV' + Math.abs(str.split('').reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0)).toString(16).toUpperCase().padStart(10, '0');
  }

  async function recordDonation(payload) {
    const ref = `${T.donationRefPrefix || 'MV-GIFT'}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${1000 + Math.floor(Math.random() * 9000)}`;
    const amtUsd = Math.max(1, Number(payload.amount_usd != null ? payload.amount_usd : ngnToUsd(payload.amount_ngn || 38500)));
    const matchMult = payload.employer_match ? 2 : 1;
    const effectiveUsd = amtUsd * matchMult;
    const amtNgn = usdToNgn(amtUsd);
    const impact = computeImpactBreakdownUsd(amtUsd, matchMult, payload.frequency || 'once');
    const verifyHash = await computeSha256Short(`${ref}|${amtUsd}|${payload.email || ''}|${SITE_CONFIG.tenantId}`);
    const rec = {
      donation_ref: ref,
      verify_hash: verifyHash,
      created_at: new Date().toISOString(),
      donor_name: payload.anonymous ? 'Anonymous Sight Guardian' : (payload.donor_name || 'Global Sight Guardian'),
      donor_legal_name: payload.donor_name || 'Supporter',
      country: payload.country || 'United States',
      flag: payload.flag || '🌍',
      organization: payload.organization || '',
      employer_match: Boolean(payload.employer_match),
      employer_name: payload.employer_name || '',
      email: payload.email || '',
      phone: payload.phone || '',
      amount_usd: amtUsd,
      effective_usd: effectiveUsd,
      amount_ngn: amtNgn,
      currency: payload.currency || getCurrency(),
      frequency: payload.frequency || 'once',
      tier_label: payload.tier_label || 'Global Sight-Restoration Sponsorship',
      dedication: payload.dedication || '',
      honoree_name: payload.honoree_name || '',
      anonymous: Boolean(payload.anonymous),
      csr_certificate: Boolean(payload.csr_certificate),
      payment_rail: payload.payment_rail || 'PayPal Global Express (USD · 200+ Countries)',
      transfer_ref: payload.transfer_ref || '',
      status: payload.payment_rail && payload.payment_rail.includes('Wire / Bank') ? 'Pledged · Awaiting Wire Confirmation' : 'Verified · Allocated 100% to Global Sight Fund',
      impact_summary: impact.headline
    };
    const all = getDonations();
    all.unshift(rec);
    lsSet('donations', all);
    notifyChange();
    global.dispatchEvent(new CustomEvent('clinic:donation-change', { detail: rec }));
    return rec;
  }

  /* ── Smart Clinical AI Advisor (MedricVision Global & Lekki Tuned) ─────── */
  function askAiConcierge(query) {
    const q = String(query || '').toLowerCase();
    if (/paypal|usd|dollar|pay|card|stripe|global|diaspora|abroad|uk|usa|canada/.test(q)) {
      return `MedricVision displays all prices in USD ($) by default with PayPal Global Express (200+ countries) as our #1 payment method—alongside Visa, Mastercard, Amex, Apple Pay, Google Pay (Stripe 3DS), plus Nigeria local rails (Paystack, Flutterwave, OPay, Bank Transfer) and 32+ HMOs. You can also sponsor a loved one’s care or donate to our Sight-Restoration Fund from anywhere in the world!`;
    }
    if (/donat|charit|sponsor|free eye|less privileg|first friday|outreach|poor|blind|match/.test(q)) {
      return `Our Global Sight-Restoration Fund accepts PayPal Global (USD), cards, and employer 2× gift matching! Sponsor 2 free screenings ($10), custom prescription eyeglasses ($25), a Glaucoma OCT + 3-month drops shield ($65), or a complete sight-restoring cataract surgery ($150) — and receive an instant SHA-256 verified impact certificate.`;
    }
    if (/glaucoma|oct|cvf|visual field|pachymetry|gonioscopy|pressure|iop|optic nerve/.test(q)) {
      return `Our Lekki Diagnostic Unit performs complete computerized glaucoma workups—Optical Coherence Tomography (OCT), Central Visual Field Analysis (CVF), Corneal Pachymetry, and Gonioscopy—plus medical & surgical glaucoma care (Trabeculectomy). Book online in USD via PayPal or call +234 706 831 1670.`;
    }
    if (/cataract|sics|iol|surgery|vitreo|retina|pterygium|eyelid|plastic|emergenc|trauma|chemical/.test(q)) {
      return `Under Consultant Ophthalmologist & Medical Director Dr. Loretta O. Ekechukwu, MedricVision delivers Small Incision Cataract Surgery (SICS + IOL), Trabeculectomy, Vitreoretinal care, Pterygium excision with conjunctival autograft, Ophthalmic Plastic Surgery, and emergency trauma/chemical eye care. Call +234 803 474 9972.`;
    }
    if (/frame|glass|optical|contact lens|sunglass|lens|optometr|kids|child|amblyopia/.test(q)) {
      return `MedricVision’s Lekki Optical Boutique dispenses titanium rimless frames, acetate couture frames, polarized UV400 sunglasses, Blue-Shield digital lenses, progressive varifocals, and clinical contact lens fittings—with DHL international delivery or Lekki pickup!`;
    }
    if (/hmo|insurance|hygeia|bastion|axa|reliance|leadway|tht|clearline/.test(q)) {
      return `MedricVision accepts over 32 accredited HMOs (including Hygeia HMO, Bastion Health, AXA Mansard, Reliance, Leadway, THT, Avon, Clearline & more). Confirm your specific plan tier on +234 705 565 9622 or click your HMO on our homepage.`;
    }
    if (/hour|open|time|saturday|sunday|where|location|address|lekki|osapa|agungi|circle mall|triangle/.test(q)) {
      return `Visit MedricVision at ${SITE_CONFIG.address}. Opening Hours: Monday–Friday 9:00 AM – 5:00 PM · Saturday 10:00 AM – 3:00 PM · Sunday Closed. Hotlines: 0705 565 9622 · 0706 831 1670 · 0803 474 9972.`;
    }
    return `Welcome to ${SITE_CONFIG.companyName} (${SITE_CONFIG.tagline}). All services and our Global Sight-Restoration Fund support USD ($) pricing & PayPal Global Express (200+ countries) plus 32+ HMOs. Ask me about OCT glaucoma workups, cataract surgery, PayPal checkout, frames, or sponsoring free eye care!`;
  }

  /* ── Reactive Bus & Toast ──────────────────────────────────────────────── */
  const listeners = new Set();
  function onChange(fn) { if (typeof fn === 'function') listeners.add(fn); }
  function notifyChange() { listeners.forEach((fn) => { try { fn(); } catch {} }); }

  function showToast(msg, isError = false) {
    let el = document.getElementById('mvToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mvToast';
      el.className = 'mv-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.background = isError ? '#991b1b' : '#041628';
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function updateCartBadge() {
    const det = getCartDetails();
    const b = document.getElementById('headerCartCount');
    if (b) {
      b.textContent = String(det.count);
      b.classList.remove('bump');
      void b.offsetWidth;
      b.classList.add('bump');
    }
  }

  function syncAuthUi() {
    const u = getUser();
    const btn = document.getElementById('openLoginBtn');
    const lbl = document.querySelector('#openLoginBtn .auth-btn-lbl');
    if (lbl) lbl.textContent = u ? (u.full_name.split(' ')[0] || 'Account') : 'Login';
    if (btn) btn.classList.toggle('signed-in', Boolean(u));
  }

  /* ── Slide-Out Cart & Account Drawers ──────────────────────────────────── */
  function openCartDrawer() {
    closeLoginDrawer();
    renderCartDrawer();
    document.getElementById('mvCartBackdrop')?.classList.add('open');
    document.getElementById('mvCartDrawer')?.classList.add('open');
  }
  function closeCartDrawer() {
    document.getElementById('mvCartBackdrop')?.classList.remove('open');
    document.getElementById('mvCartDrawer')?.classList.remove('open');
  }
  function openLoginDrawer() {
    closeCartDrawer();
    renderLoginDrawer();
    document.getElementById('mvAuthBackdrop')?.classList.add('open');
    document.getElementById('mvAuthDrawer')?.classList.add('open');
  }
  function closeLoginDrawer() {
    document.getElementById('mvAuthBackdrop')?.classList.remove('open');
    document.getElementById('mvAuthDrawer')?.classList.remove('open');
  }
  function closeDrawers() { closeCartDrawer(); closeLoginDrawer(); }

  function renderCartDrawer() {
    const listEl = document.getElementById('cartItemsList');
    const subEl = document.getElementById('cartSubtotal');
    const totEl = document.getElementById('cartTotal');
    const boEl = document.getElementById('cartBackorderNotice');
    if (!listEl) return;
    const det = getCartDetails();
    if (!det.lines.length) {
      listEl.innerHTML = `<div class="cart-empty-state">
        <div style="font-size:2.1rem;margin-bottom:8px;">🛍️</div>
        <strong style="color:#041628;">Your Care &amp; Optical Cart Is Empty</strong>
        <p style="font-size:0.84rem;color:var(--muted);margin:6px 0 14px;">Explore computerized OCT &amp; glaucoma screening packages, surgical consultations, and curated Lekki optical frames.</p>
        <a href="shop" class="btn btn-primary btn-sm" onclick="CLINIC.closeDrawers()">Browse Care &amp; Optical →</a>
      </div>`;
    } else {
      listEl.innerHTML = det.lines.map((l) => `
        <div class="cart-row">
          <a href="product?id=${l.id}" style="display:block;flex-shrink:0;">
            <img src="${l.image_url}" alt="${l.description}" style="background:#fff;object-fit:${l.category==='optical_frames'?'contain':'cover'};padding:${l.category==='optical_frames'?'3px':'0'};">
          </a>
          <div>
            <h4><a href="product?id=${l.id}" style="color:inherit;text-decoration:none;">${l.description}</a></h4>
            <div class="cart-meta">${l.brand} · ${l.sku} · <strong>${formatMoney(l.lineNgn)}</strong></div>
            ${l.backorderQty > 0
              ? `<div class="bo-split-pill">⏳ ${l.inStockQty > 0 ? `${l.inStockQty} Ready + ` : ''}${l.backorderQty} Backorder · ${l.backorder_lead_time}</div>`
              : `<div class="stock-ok-pill">✓ Available at Lekki Clinic</div>`}
            <div class="qty-bar">
              <button type="button" class="qty-btn" onclick="CLINIC.updateCartQty(${l.id}, -1)">−</button>
              <span style="min-width:22px;text-align:center;font-weight:800;">${l.qty}</span>
              <button type="button" class="qty-btn" onclick="CLINIC.updateCartQty(${l.id}, 1)">+</button>
              <button type="button" class="qty-btn" style="margin-left:auto;color:#00768a;" onclick="CLINIC.updateCartQty(${l.id}, -9999)" title="Remove">✕</button>
            </div>
          </div>
        </div>`).join('');
    }
    if (subEl) subEl.textContent = formatMoney(det.subNgn);
    if (totEl) totEl.textContent = formatMoney(det.subNgn);
    if (boEl) boEl.style.display = det.hasBackorder ? 'block' : 'none';
  }

  function renderLoginDrawer() {
    const host = document.getElementById('mvAuthBody');
    if (!host) return;
    const u = getUser();
    if (u) {
      const isAdmin = u.role === 'md_owner' || u.role === 'admin';
      host.innerHTML = `
        <div class="auth-profile-card">
          <div class="auth-profile-avatar" style="background:linear-gradient(135deg,#00a3ba,#1e78e8);">${(u.full_name || 'M').slice(0, 2).toUpperCase()}</div>
          <div>
            <strong>${u.full_name}</strong>
            <div style="font-size:0.78rem;color:#64748b;">${u.email}</div>
            <span class="auth-role-pill ${isAdmin ? 'gold' : ''}">${isAdmin ? 'Medical Director / Clinic Admin' : 'Verified Patient / Member'}</span>
          </div>
        </div>
        <div style="display:grid;gap:10px;margin-top:16px;">
          ${isAdmin ? `<a href="admin" class="btn btn-primary btn-block">👑 Open MedricVision Clinic Admin Console →</a>` : ''}
          <a href="orders" class="btn btn-navy btn-block">📦 My Orders, Donations &amp; Appointments</a>
          <a href="book" class="btn btn-outline btn-block">📅 Book Lekki Eye Examination</a>
          <a href="outreach#donate-sight" class="btn btn-outline btn-block">💝 Sponsor Free Eye Care (Donate)</a>
          <a href="vision-ai/download" class="btn btn-outline btn-block">📱 Launch MedricVision AI Mobile Suite</a>
          <button type="button" class="btn btn-sm" style="margin-top:6px;background:#fee2e2;color:#991b1b;border:1px solid #fecaca;" onclick="CLINIC.logoutUser(); CLINIC.closeDrawers();">Sign Out Securely</button>
        </div>`;
      return;
    }
    host.innerHTML = `
      <form id="mvLoginForm" class="auth-form">
        <p class="auth-subcopy">Sign in with your ${SITE_CONFIG.companyName} patient, partner clinic, donor, or staff account email.</p>
        <div class="field"><label for="mvAuthName">Full Name (for new accounts)</label><input id="mvAuthName" type="text" placeholder="e.g. Chidinma Adeyemi"></div>
        <div class="field"><label for="mvAuthEmail">Email Address *</label><input id="mvAuthEmail" type="email" required placeholder="you@email.com"></div>
        <div class="field"><label for="mvAuthPass">Password *</label><input id="mvAuthPass" type="password" required minlength="6" placeholder="Minimum 6 characters"></div>
        <div class="field">
          <label for="mvAuthType">Account Category</label>
          <select id="mvAuthType">
            <option value="patient">Patient / Family Vision Member</option>
            <option value="donor">Sight-Restoration Donor / Corporate CSR</option>
            <option value="partner_clinic">3rd-Party Partner Clinic (Vision AI Pro)</option>
          </select>
        </div>
        <button type="submit" class="btn btn-primary btn-flash btn-block">Sign In / Create Account →</button>
        <div class="auth-info-box" style="margin-top:8px;">
          <strong>Proposal Executive Preview Login:</strong><br>
          Email: <code>admin@medricvision.com</code> · Pass: <code>Medric2026!</code>
        </div>
      </form>`;
    document.getElementById('mvLoginForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      signInLocal(
        document.getElementById('mvAuthEmail').value,
        document.getElementById('mvAuthPass').value,
        document.getElementById('mvAuthName').value.trim(),
        document.getElementById('mvAuthType').value
      );
      showToast(`✓ Welcome to ${SITE_CONFIG.companyName} Portal`);
      renderLoginDrawer();
    });
  }

  /* ── Mount Shared Floating Glass Capsule Header, Drawers, AI & Footer ──── */
  function mountShell(activePage, opts = {}) {
    const s = SITE_CONFIG;
    const cur = getCurrency();
    const isHeroDark = !!opts.darkHeroTop;

    if (!document.getElementById('scrollProgress')) {
      const bar = document.createElement('div');
      bar.id = 'scrollProgress';
      bar.className = 'scroll-progress';
      document.body.prepend(bar);
    }

    const navItems = [
      { id: 'home', href: './', label: 'Home' },
      { id: 'services', href: 'services', label: 'Services' },
      { id: 'shop', href: 'shop', label: 'Shop' },
      { id: 'team', href: 'team', label: 'Team' },
      { id: 'branches', href: 'branches', label: 'Clinic' },
      { id: 'outreach', href: 'outreach', label: 'Outreach' },
      { id: 'contact', href: 'contact', label: 'Contact' }
    ];

    const headerHost = document.getElementById('clinicHeaderHost');
    if (headerHost) {
      headerHost.innerHTML = `
        <header class="site-header scrolled always-light pp-nav-shell" id="siteHeader">
          <div class="header-inner">
            <a href="./" class="brand" aria-label="${s.companyName} Home">
              <img src="${s.logoImg}" alt="${s.companyName} Official Logo" class="brand-logo">
              <span class="brand-text-wrap">
                <span class="brand-name sr-visual-hide">${s.shortBrand}</span>
                <span class="brand-est">${s.headerBadge}</span>
              </span>
            </a>

            <nav class="nav-links" id="mainNav" aria-label="Main Navigation">
              ${navItems.map((n) => `<a href="${n.href}" class="${activePage === n.id ? 'active' : ''}">${n.label}</a>`).join('')}
              <div class="mobile-nav-extras">
                <button type="button" class="btn btn-primary btn-sm btn-block" onclick="CLINIC.openLoginDrawer()">Sign In / Patient Portal</button>
                <a href="outreach#donate-sight" class="btn btn-paypal btn-sm btn-block" style="display:inline-flex;align-items:center;justify-content:center;gap:6px;"><span>Donate with</span><img src="${PAYPAL_LOGOS.full}" alt="PayPal" style="height:16px;width:auto;"></a>
                <a href="vision-ai/download" class="btn btn-outline btn-sm btn-block">${s.shortBrand} Vision AI Suite (3 Apps)</a>
                <a href="book" class="btn btn-navy btn-sm btn-block">Book Eye Appointment</a>
                <a href="orders" class="btn btn-outline btn-sm btn-block">Track Orders &amp; Donations</a>
                <a href="tel:+234${s.primaryPhone.replace(/\D/g, '').replace(/^0/, '')}" class="btn btn-outline btn-sm btn-block">Call: ${s.primaryPhone}</a>
              </div>
            </nav>

            <div class="header-actions">
              <select class="curr-select" id="headerCurrSelect" aria-label="Currency">
                <option value="NGN" ${cur === 'NGN' ? 'selected' : ''}>₦ NGN</option>
                <option value="USD" ${cur === 'USD' ? 'selected' : ''}>$ USD</option>
                <option value="GBP" ${cur === 'GBP' ? 'selected' : ''}>£ GBP</option>
                <option value="EUR" ${cur === 'EUR' ? 'selected' : ''}>€ EUR</option>
                <option value="CAD" ${cur === 'CAD' ? 'selected' : ''}>CA$ CAD</option>
              </select>
              <button type="button" class="cart-trigger" id="openCartBtn" aria-label="Open Cart">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                <span class="cart-badge" id="headerCartCount">0</span>
              </button>
              <button type="button" class="login-trigger-pill" id="openLoginBtn" aria-label="Account Sign In">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <span class="auth-btn-lbl">Log In</span>
              </button>
              <a href="book" class="nav-cta-pill ${activePage === 'book' ? 'active' : ''}">Book Visit</a>
              <button type="button" class="menu-toggle" id="mobileMenuBtn" aria-label="Toggle menu" aria-expanded="false">☰</button>
            </div>
          </div>
        </header>`;
    }

    const footerHost = document.getElementById('clinicFooterHost');
    if (footerHost) {
      const cleanDial = (ph) => '+234' + ph.replace(/\D/g, '').replace(/^0/, '');
      footerHost.innerHTML = `
        <footer class="mv-bright-footer">
          <div class="mv-bf-top-accent" aria-hidden="true"></div>
          <div class="wrap" style="position:relative; z-index:2;">

            <!-- BRIGHT ELECTRIC PAYPAL-SKY CURVED CALLOUT RIBBON -->
            <div class="mv-bf-cta-banner">
              <div class="mv-bf-cta-copy">
                <span class="mv-bf-live-badge"><i class="live-pulse-dot"></i> Global USD ($) · PayPal 200+ Countries · Lekki Flagship Clinic Open</span>
                <h3>Clearer Sight, Brighter Lives — From Lekki to the World.</h3>
                <p>Book a computerized OCT glaucoma workup, designer optical frame fitting, or sponsor free community eye screenings &amp; cataract surgeries worldwide.</p>
              </div>
              <div class="mv-bf-cta-btns">
                <a href="outreach#donate-sight" class="btn btn-paypal btn-flash" style="display:inline-flex;align-items:center;gap:7px;"><span>Donate with</span><img src="${PAYPAL_LOGOS.full}" alt="PayPal" style="height:18px;width:auto;"><span>→</span></a>
                <a href="book" class="btn btn-white-glow">Book Eye Visit →</a>
                <a href="vision-ai/download" class="btn btn-glass-light">Vision AI 3 Apps</a>
              </div>
            </div>

            <!-- UNIQUE BRIGHT DAYLIGHT 3-CARD MODULAR FOOTER LAYOUT -->
            <div class="mv-bf-grid">
              <!-- Card 1: Brand & Leadership Porcelain Card -->
              <div class="mv-bf-card mv-bf-brand">
                <a href="./" style="display:inline-flex;align-items:center;gap:10px;margin-bottom:12px;">
                  <img src="${s.logoImg}" alt="${s.companyName}" style="height:40px;width:auto;max-width:170px;">
                </a>
                <span class="mv-bf-tagline-pill">${s.tagline}</span>
                <p class="mv-bf-desc">
                  <strong>${s.legalName}</strong> — personalized medical &amp; surgical ophthalmology, computerized OCT/CVF/pachymetry diagnostics, designer eyewear boutique, and monthly First-Friday free community screenings.
                </p>
                <div class="mv-bf-md-box">
                  <small>Medical Director &amp; Consultant Ophthalmologist</small>
                  <strong>${s.mdName}</strong>
                </div>
                <div class="mv-bf-socials">
                  <a href="${s.socials.facebook}" target="_blank" rel="noopener" class="mv-bf-soc fb" aria-label="MedricVision Facebook">${ICONS.facebook}<span>Facebook</span></a>
                  <a href="${s.socials.instagram}" target="_blank" rel="noopener" class="mv-bf-soc ig" aria-label="MedricVision Instagram">${ICONS.instagram}<span>Instagram</span></a>
                  <a href="${s.socials.linkedin}" target="_blank" rel="noopener" class="mv-bf-soc li" aria-label="MedricVision LinkedIn">${ICONS.linkedin}<span>LinkedIn</span></a>
                  <a href="https://wa.me/${s.whatsappNumber}?text=${encodeURIComponent(`Hello ${s.companyName}, I would like to book an appointment or inquire about eye care services.`)}" target="_blank" rel="noopener" class="mv-bf-soc wa" aria-label="MedricVision WhatsApp">${ICONS.whatsapp}<span>WhatsApp</span></a>
                </div>
              </div>

              <!-- Card 2: Bright Crisp 2-Column Navigation Directory -->
              <div class="mv-bf-card mv-bf-navcard">
                <div class="mv-bf-navcols">
                  <div>
                    <h4><i class="mv-bf-dot" style="background:#008cff;"></i>Clinical &amp; Optical</h4>
                    <ul>
                      <li><a href="services">Ophthalmology &amp; Eye Surgery</a></li>
                      <li><a href="services#diagnostics-suite">OCT, CVF &amp; Glaucoma Lab</a></li>
                      <li><a href="shop">Optical &amp; Care Storefront</a></li>
                      <li><a href="./#framesRackSection">Optical Boutique Gallery</a></li>
                      <li><a href="./#visionSimulator">Live Eye Vision Simulator</a></li>
                      <li><a href="./#hmoPartnersSection">Over 32 Accredited HMOs</a></li>
                      <li><a href="checkout">Geo-Smart Secure Checkout</a></li>
                    </ul>
                  </div>
                  <div>
                    <h4><i class="mv-bf-dot" style="background:#00cf92;"></i>Outreach, Team &amp; AI</h4>
                    <ul>
                      <li><a href="./">Flagship Home</a></li>
                      <li><a href="outreach">Community Outreaches &amp; Training</a></li>
                      <li><a href="outreach#donate-sight" style="color:#002991;font-weight:900;">Global Sight Donation Platform ↗</a></li>
                      <li><a href="team">Medical Director &amp; Specialists</a></li>
                      <li><a href="branches">Lekki Location &amp; Clinic Wings</a></li>
                      <li><a href="about">About MedricVision &amp; Values</a></li>
                      <li><a href="vision-ai/download">MedricVision AI Suite (3 Apps)</a></li>
                      <li><a href="book">Online Appointment Calendar</a></li>
                    </ul>
                  </div>
                </div>
              </div>

              <!-- Card 3: Bright Mint-Sky Lekki Clinic Contact Card -->
              <div class="mv-bf-card mv-bf-contact">
                <span class="mv-bf-eyebrow">LEKKI FLAGSHIP CLINIC · LAGOS</span>
                <p class="mv-bf-addr">${s.address}</p>
                <div class="mv-bf-hours">
                  <div><span>Mon – Fri</span><strong>${s.hoursWeekday}</strong></div>
                  <div><span>Saturday</span><strong>${s.hoursSaturday}</strong></div>
                </div>
                <div class="mv-bf-phones">
                  ${s.contactDirectory.map((entry) => `<a href="tel:${cleanDial(entry.phone)}" class="mv-bf-phone"><span>${entry.label}</span><strong>${entry.phone}</strong></a>`).join('')}
                </div>
                <div class="mv-bf-contact-foot">
                  <a href="mailto:${s.email}" class="mv-bf-email">${ICONS.mailEnvelope}<span>${s.email}</span></a>
                  <a href="${s.mapsUrl}" target="_blank" rel="noopener" class="mv-bf-map-link">Google Maps ↗</a>
                </div>
              </div>
            </div>

            <!-- ELEVATED PURE-WHITE GLOBAL PAYMENT & TRUST DOCK -->
            <div class="mv-bf-pay-bar">
              <div class="mv-bf-pay-title">
                <span class="mv-bf-pay-kicker">Verified Local &amp; Global Payments</span>
                <strong>Auto-Detected Currency · PayPal Default for Donations</strong>
              </div>
              <div class="mv-bf-pay-logos">
                <img src="media/brand/paystack.svg" alt="Paystack" style="height:17px;width:auto;">
                <img src="media/brand/flutterwave.svg" alt="Flutterwave" style="height:17px;width:auto;">
                <img src="media/brand/visa.svg" alt="Visa" style="height:18px;width:auto;">
                <img src="media/brand/mastercard.svg" alt="Mastercard" style="height:20px;width:auto;">
                <img src="media/brand/american_express.svg" alt="American Express" style="height:20px;width:auto;">
                <img src="media/brand/apple_pay.svg" alt="Apple Pay" style="height:20px;width:auto;">
                <a href="outreach#donate-sight" title="PayPal Global — Default for Free Sight Donations"><img src="${PAYPAL_LOGOS.full}" alt="PayPal Official Logo" style="height:21px;width:auto;"></a>
                <span class="mv-bf-trust-chip mint">✓ 32+ Accredited HMOs</span>
                <span class="mv-bf-trust-chip gold">★ 0% Admin Sight Fund (USD)</span>
              </div>
            </div>

            <!-- CLEAN DAYLIGHT BOTTOM LEGAL & PORTAL BAR -->
            <div class="mv-bf-bottom">
              <div class="mv-bf-legal">
                <span>© ${new Date().getFullYear()} <strong>${s.companyName}</strong> · Triangle Business Place, Lekki, Lagos.</span>
                <span>·</span>
                <span>Engineered by <strong>Nosakhare Alex Usiomoifo (Sir A)</strong></span>
              </div>
              <div class="mv-bf-actions">
                <a href="orders" class="mv-bf-pill-btn">Orders &amp; Donations</a>
                <button type="button" class="mv-bf-pill-btn" onclick="CLINIC.openLoginDrawer()">Account Portal</button>
                <a href="admin" class="mv-bf-pill-btn">Clinic Admin Demo</a>
                <button type="button" class="mv-bf-pill-btn" onclick="window.SiraWelcomeCookie && window.SiraWelcomeCookie.openCookieSettings()">Cookie Settings</button>
                <a href="https://discointrade.github.io/siraOS/founder/" target="_blank" rel="noopener" class="mv-bf-pill-btn accent">Sir A Studios ↗</a>
              </div>
            </div>
          </div>
        </footer>`;
    }

    /* Mount Overlays: Floating AI Concierge, WhatsApp Pill, Cart Drawer & Account Drawer */
    if (!document.getElementById('mvAuthDrawer')) {
      const overlayRoot = document.createElement('div');
      const fabMarkup = opts.hideFab ? '' : `
        <button type="button" id="mvAiFab" class="mv-ai-fab" aria-label="Open ${s.companyName} AI Advisor" title="${s.companyName} Vision AI Advisor">
          <span class="ai-fab-ico" aria-hidden="true">🧠</span><span class="ai-fab-lbl">AI Advisor</span>
        </button>
        <div id="mvAiPanel" style="display:none;position:fixed;right:20px;bottom:132px;z-index:960;width:min(380px,calc(100% - 28px));max-height:72vh;background:#041628;color:#fff;border:1px solid rgba(56,232,245,0.38);border-radius:22px;box-shadow:0 28px 70px rgba(4,22,40,0.62);overflow:hidden;flex-direction:column;">
          <div style="padding:14px 16px;background:linear-gradient(135deg,#041628,#0d4a7a);display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.12);">
            <div><strong style="font-size:0.92rem;display:block;">🧠 ${s.companyName} AI Advisor</strong><small style="color:#67e8f9;font-size:0.72rem;">OCT · Glaucoma · Surgery · 32+ HMOs · Donations</small></div>
            <button type="button" id="mvAiClose" style="background:rgba(255,255,255,0.14);border:0;color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-weight:800;">✕</button>
          </div>
          <div id="mvAiChatLog" style="padding:14px;overflow-y:auto;flex:1;display:grid;gap:10px;font-size:0.83rem;line-height:1.5;max-height:340px;">
            <div style="background:rgba(255,255,255,0.08);border-radius:14px;padding:10px 12px;color:#e0f7fc;">Hello! Ask me about MedricVision eye exams, OCT/CVF glaucoma workups, cataract/vitreoretinal surgery, 32+ HMOs, First-Friday free screenings, or donating to restore sight.</div>
          </div>
          <form id="mvAiChatForm" style="display:flex;gap:8px;padding:10px 12px;background:#03101e;border-top:1px solid rgba(255,255,255,0.10);">
            <input id="mvAiChatInput" type="text" required placeholder="Ask about OCT, HMOs, cataract, frames, donations…" style="flex:1;min-width:0;padding:9px 12px;border-radius:999px;border:1px solid rgba(103,232,249,0.34);background:rgba(255,255,255,0.08);color:#fff;font-size:0.82rem;">
            <button type="submit" class="btn btn-primary btn-sm" style="padding:8px 14px;">Send</button>
          </form>
        </div>
        <a class="wa-fab" href="https://wa.me/${s.whatsappNumber}?text=${encodeURIComponent(`Hello ${s.companyName}, I visited your online platform and would like assistance.`)}" target="_blank" rel="noopener" aria-label="Chat with ${s.companyName} on WhatsApp">
          <i class="live-pulse-dot"></i><span>${ICONS.whatsapp} WhatsApp</span>
        </a>`;
      overlayRoot.innerHTML = `${fabMarkup}
        <div class="drawer-backdrop" id="mvAuthBackdrop"></div>
        <aside class="auth-drawer" id="mvAuthDrawer" aria-label="Account Sign In">
          <div class="drawer-head">
            <div>
              <h3>👤 ${s.companyName} Account Portal</h3>
              <small>Patients · Sight Donors · Partner Clinics · Staff</small>
            </div>
            <button type="button" class="icon-close" id="closeAuthBtn" aria-label="Close">✕</button>
          </div>
          <div class="auth-drawer-body" id="mvAuthBody"></div>
        </aside>

        <div class="drawer-backdrop" id="mvCartBackdrop"></div>
        <aside class="cart-drawer" id="mvCartDrawer" aria-label="Care & Optical Cart">
          <div class="drawer-head">
            <div>
              <h3>🛒 Care &amp; Optical Cart</h3>
              <small>${s.companyName} · Lekki Pickup &amp; Insured Delivery</small>
            </div>
            <button type="button" class="icon-close" id="closeCartBtn" aria-label="Close">✕</button>
          </div>
          <div id="cartBackorderNotice" style="display:none;padding:10px 16px;background:#fef3c7;color:#92400e;font-size:0.78rem;font-weight:800;border-bottom:1px solid #fde68a;">
            ⏳ One or more eyewear items include custom glazing / backorder fulfillment — timelines shown on your receipt.
          </div>
          <div class="drawer-items" id="cartItemsList"></div>
          <div class="drawer-foot">
            <div class="summary-row"><span>Items Subtotal</span><strong id="cartSubtotal">₦0</strong></div>
            <div class="summary-row total"><span>Estimated Total</span><span id="cartTotal">₦0</span></div>
            <div style="display:grid;gap:8px;">
              <a href="checkout" class="btn btn-primary btn-flash btn-block" style="text-align:center;">🔒 Proceed to Secure Checkout →</a>
              <a href="cart" class="btn btn-navy btn-sm btn-block">🔍 Full Cart &amp; Multi-Gateway Overview →</a>
              <a href="orders" class="btn btn-outline btn-sm btn-block">📦 Orders, Appointments &amp; Donations</a>
            </div>
          </div>
        </aside>`;
      document.body.appendChild(overlayRoot);
    }

    document.getElementById('headerCurrSelect')?.addEventListener('change', (e) => {
      setCurrency(e.target.value);
      showToast(`Display currency updated to ${e.target.value}`);
    });
    document.getElementById('openCartBtn')?.addEventListener('click', openCartDrawer);
    document.getElementById('closeCartBtn')?.addEventListener('click', closeCartDrawer);
    document.getElementById('mvCartBackdrop')?.addEventListener('click', closeCartDrawer);
    document.getElementById('openLoginBtn')?.addEventListener('click', openLoginDrawer);
    document.getElementById('closeAuthBtn')?.addEventListener('click', closeLoginDrawer);
    document.getElementById('mvAuthBackdrop')?.addEventListener('click', closeLoginDrawer);

    const aiPanel = document.getElementById('mvAiPanel');
    document.getElementById('mvAiFab')?.addEventListener('click', () => {
      if (!aiPanel) return;
      aiPanel.style.display = aiPanel.style.display === 'flex' ? 'none' : 'flex';
    });
    document.getElementById('mvAiClose')?.addEventListener('click', () => { if (aiPanel) aiPanel.style.display = 'none'; });
    document.getElementById('mvAiChatForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('mvAiChatInput');
      const log = document.getElementById('mvAiChatLog');
      const q = (inp?.value || '').trim();
      if (!q || !log) return;
      inp.value = '';
      const esc = q.replace(/</g, '&lt;');
      log.innerHTML += `<div style="background:linear-gradient(135deg,#00a3ba,#1e78e8);border-radius:14px;padding:9px 12px;margin-left:24px;color:#fff;">${esc}</div>`;
      const ans = askAiConcierge(q).replace(/</g, '&lt;');
      log.innerHTML += `<div style="background:rgba(255,255,255,0.09);border-radius:14px;padding:10px 12px;color:#e0f7fc;">${ans}</div>`;
      log.scrollTop = log.scrollHeight;
    });

    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mainNav = document.getElementById('mainNav');
    window.closeMobileMenu = function () {
      mainNav?.classList.remove('open');
      if (mobileBtn) { mobileBtn.setAttribute('aria-expanded', 'false'); mobileBtn.textContent = '☰'; }
    };
    if (mobileBtn && mainNav) {
      mobileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = mainNav.classList.toggle('open');
        mobileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        mobileBtn.textContent = open ? '✕' : '☰';
      });
      document.addEventListener('click', (e) => {
        if (mainNav.classList.contains('open') && !mainNav.contains(e.target) && e.target !== mobileBtn) {
          window.closeMobileMenu();
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDrawers();
        window.closeMobileMenu && window.closeMobileMenu();
      }
    });

    updateCartBadge();
    syncAuthUi();
    initMotionAndReveals(isHeroDark);
  }

  function initMotionAndReveals(isHeroDark) {
    const header = document.getElementById('siteHeader');
    const progress = document.getElementById('scrollProgress');
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
    const countEls = Array.from(document.querySelectorAll('[data-count-to]'));

    const runCount = (el) => {
      if (el.dataset.counted) return;
      el.dataset.counted = '1';
      const target = Number(el.dataset.countTo || 0);
      const suffix = el.dataset.suffix || '';
      const dur = 1100;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased).toLocaleString() + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const revealNow = () => {
      const vh = window.innerHeight || 900;
      revealEls.forEach((el) => {
        if (!el.classList.contains('in') && el.getBoundingClientRect().top < vh * 1.15) el.classList.add('in');
      });
      countEls.forEach((el) => {
        if (!el.dataset.counted && el.getBoundingClientRect().top < vh * 1.10) runCount(el);
      });
    };

    if ('IntersectionObserver' in window && revealEls.length) {
      document.documentElement.classList.add('js-reveal-ready');
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            en.target.querySelectorAll('[data-count-to]').forEach(runCount);
            obs.unobserve(en.target);
          }
        });
      }, { threshold: 0.01, rootMargin: '100px 0px 100px 0px' });
      revealEls.forEach((el) => obs.observe(el));
      revealNow();
    } else {
      revealEls.forEach((el) => el.classList.add('in'));
      countEls.forEach(runCount);
    }

    let ticking = false;
    function onFrame() {
      const sy = window.scrollY || 0;
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progress) progress.style.transform = `scaleX(${Math.min(1, sy / maxS)})`;
      if (header && !header.classList.contains('always-light') && isHeroDark) header.classList.toggle('scrolled', sy > 52);
      if (header && header.classList.contains('pp-nav-shell')) header.classList.toggle('is-stuck', sy > 36);
      revealNow();
      ticking = false;
    }
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }, { passive: true });
    onFrame();
  }

  const API_OBJ = {
    TENANT: T,
    SITE_CONFIG,
    ICONS,
    CURRENCY_RATES,
    PAYPAL_LOGOS,
    CAT_LABELS,
    ACCREDITED_HMOS: T.hmos || [],
    FACILITIES: T.facilities || [],
    getCurrency, setCurrency, getDetectedGeo, getVisitorLocalCurrency, geoReady, formatMoney, formatUsd, usdToNgn, ngnToUsd,
    getCatalog, saveCatalogItem, deleteCatalogItem, resetCatalogToDefaults,
    getCart, addToCart, updateCartQty, clearCart, getCartDetails,
    getUser, setUser, logoutUser, signInLocal,
    getOrders, placeOrder, lookupOrder, submitOfflineProof, approveOfflineOrder,
    getAppointments, bookAppointment, buildCalendarLinks, downloadIcs,
    getDonations, recordDonation, getDonationStats, computeImpactBreakdown, computeImpactBreakdownUsd,
    askAiConcierge, onChange, showToast,
    openCartDrawer, closeCartDrawer, openLoginDrawer, closeLoginDrawer, closeDrawers, mountShell
  };

  global.CLINIC = API_OBJ;
  global.MV = API_OBJ;

  // Load First-Visit Welcome Preloader & Luxury Cookie Consent cleanly from local vision-ai/
  if (!document.getElementById('siraWelcomeCookieScript')) {
    const sws = document.createElement('script');
    sws.id = 'siraWelcomeCookieScript';
    sws.src = 'vision-ai/vision-welcome-cookie.js?v=2.1';
    sws.defer = true;
    document.head.appendChild(sws);
  }
})(typeof window !== 'undefined' ? window : globalThis);

/* Sir A Sovereign Anti-Clone Shield Auto-Loader (applies automatically to every future update) */
(function(){try{if(window.__SIRA_SHIELD__||document.querySelector('script[src*="sira-shield.js"]'))return;var cs=document.currentScript,u='sira-shield.js?v=2.0';if(cs&&cs.src){try{u=new URL('sira-shield.js?v=2.0',cs.src).href;}catch(e){}}var s=document.createElement('script');s.src=u;s.async=false;(document.head||document.documentElement).appendChild(s);}catch(e){}})();
