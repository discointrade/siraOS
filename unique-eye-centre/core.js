/* ==========================================================================
   UNIQUE EYE CENTRE LIMITED — UNIFIED DATABASE & JWT CORE ENGINE (v5.0)
   100% MySQL 8.4 + PHP 8.2 HS256 JWT Driven · Zero localStorage Auth/Mock Data
   4 Official Branches · Exact 74-Row Excel Inventory + Backorder Lead Times
   Unified Stealth Slide-Out Account Login · Auto-Generated Product Images
   ========================================================================== */

(function () {
  'use strict';

  // Immediately strip any legacy .html or /index.html from the browser address bar (preserves query + hash)
  if (typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:' && window.history && window.history.replaceState) {
    const p = window.location.pathname;
    if (/\/index\.html$/i.test(p)) {
      window.history.replaceState(null, '', p.replace(/index\.html$/i, '') + window.location.search + window.location.hash);
    } else if (/\.html$/i.test(p)) {
      window.history.replaceState(null, '', p.replace(/\.html$/i, '') + window.location.search + window.location.hash);
    }
  }

  const TOKEN_KEY       = 'uec_jwt_ephemeral_v5';
  const CART_KEY        = 'uec_session_cart_v5';
  const CURR_KEY        = 'uec_curr_v7';
  const CURR_MANUAL_KEY = 'uec_curr_manual_v7';
  const GEO_CACHE_KEY   = 'uec_geo_cache_v7';

  // Auto-resolve live production Cloudflare Edge D1 + Workers AI API URL (always-on everywhere)
  const CLOUDFLARE_EDGE_API = 'https://unique-eye-api.discointrade-378.workers.dev/api/index.php';
  function resolveApiBase() {
    return CLOUDFLARE_EDGE_API;
  }
  const API_BASE = resolveApiBase();

  const CURRENCY_RATES = {
    USD: { symbol: '$', rate: 1 / 1540, label: 'USD ($)', locale: 'en-US' },
    GBP: { symbol: '£', rate: 1 / 1960, label: 'GBP (£)', locale: 'en-GB' },
    EUR: { symbol: '€', rate: 1 / 1680, label: 'EUR (€)', locale: 'en-IE' },
    CAD: { symbol: 'CA$', rate: 1 / 1120, label: 'CAD (CA$)', locale: 'en-CA' },
    NGN: { symbol: '₦', rate: 1, label: 'NGN (₦)', locale: 'en-NG' }
  };

  // Static Company Identity & Exact 4 Official Branches (Palm Groove & Abuja REMOVED)
  const SITE_CONFIG = {
    companyName: 'Unique Eye Centre Limited',
    shortBrand: 'Unique Eye Centre',
    estYear: '1987',
    tagline: '...Your Vision, Our Priority',
    subTagline: 'Medical and Optical Supplies Ltd.',
    mdName: 'Dr. Joe Owie, OD, FNOA',
    mdTitle: 'Managing Director & Chief Executive Officer',
    mdPortrait: 'media/dr-joe-owie.jpg',
    hqAddress: 'Suite 101, Edo House (Edo State Liaison Office), Plot 1225, Ahmadu Bello Way / Bishop Oluwole St., Victoria Island, Lagos 106104',
    hoursWeekday: '8:30 AM – 5:30 PM',
    hoursSaturday: '9:30 AM – 3:30 PM',
    hoursSunday: 'Closed (Online Store & Backorders Open 24/7)',
    primaryPhone: '0803 346 6876',
    frontDeskPhone: '0805 619 9083',
    whatsappNumber: '2348033466876',
    email: 'uniqueeyecustomerservice@gmail.com',
    domainEmail: 'info@uniqueeyecentres.com',
    ratingText: '4.2 / 5.0',
    facebookUrl: 'https://www.facebook.com/p/Unique-Eye-Centre-Ltd-100075623210430/',
    instagramUrl: 'https://www.instagram.com/uniqueeyecentrecares/reels/',
    linkedinUrl: 'https://ng.linkedin.com/company/unique-eye-centre-ltd',
    mapsUrl: 'https://maps.google.com/?q=Suite+101+Edo+House+Ahmadu+Bello+Way+Victoria+Island+Lagos',
    logoImg: 'media/uec-logo.svg',
    teamImg: 'media/team-unique-eye.jpg',
    outreachImg: 'media/outreach-iccoba-2026.jpg',
    flyer1Img: 'media/catalog-equipment-1.jpg',
    flyer2Img: 'media/catalog-equipment-2.jpg',
    contactDirectory: [
      { label: 'Front Desk / Retail', phone: '0805 619 9083', category: 'desk', primary: true },
      { label: 'MD — Unique Eye Centre Ltd.', phone: '0803 346 6876', category: 'executive', primary: true },
      { label: 'Marketing', phone: '0805 619 9086', category: 'marketing' },
      { label: 'Marketing', phone: '0805 619 9078', category: 'marketing' },
      { label: 'Fola Agoro Branch', phone: '0805 619 9070', category: 'branch' },
      { label: 'Shomolu Branch', phone: '0805 619 9072', category: 'branch' },
      { label: 'Ajah Branch', phone: '0805 619 9077', category: 'branch' }
    ],
    announcementMarquee: [
      'UNIQUE EYE CENTRE LIMITED · EST. 1987 (39+ YEARS) · AUTO-DETECTED LOCAL CURRENCY & WORLDWIDE DELIVERY',
      'FIDELITY BANK (0% FEE NIBSS) · PAYSTACK · FLUTTERWAVE · VISA · MASTERCARD · APPLE PAY · PAYPAL · SWIFT WIRE',
      'UNIQUE SIGHT & HOPE FOUNDATION — GIVING SIGHT. RESTORING HOPE. TRANSFORMING LIVES. DONATE WORLDWIDE IN USD VIA PAYPAL',
      'MAJOR AUTHORIZED DISTRIBUTOR FOR KEELER (UK) · HEINE · WELCH ALLYN · ICARE · VOLK · CANON · SONOMED · LABOMED · ZEISS',
      'WORLDWIDE DHL AIR EXPORT + 4 OFFICIAL LAGOS CLINICAL HUBS (VICTORIA ISLAND HQ · FOLA AGORO · SHOMOLU · AJAH)',
      '49 ACCREDITED HMOs ACCEPTED · LIVE CLOUDFLARE EDGE STOCK & GUARANTEED OEM BACKORDER FULFILLMENT',
      'GLOBAL CONCIERGE & FRONT DESK: +234 805 619 9083 · MARKETING: +234 805 619 9086 · MD: +234 803 346 6876'
    ],
    heroSlides: [
      {
        eyebrow: 'Est. 1987 · Live Multi-Currency Pricing · Authorized Distributor for Keeler (UK) & Worldwide OEMs',
        title: 'Precision Ophthalmic Instruments & Clinical Vision Care.',
        highlight: 'Ophthalmic Instruments',
        highlightClass: 'hl-crimson',
        lead: 'Equipping eye hospitals, private optometry practices, and global vision missions with factory-authentic Keeler UK, iCare, Labomed, SK Med, Heine, Volk, Zeiss & G-Medics systems — automatically priced in your local currency with regional & global checkout.',
        img: 'media/hero-showroom.jpg',
        cta1Text: 'Shop Live Inventory →',
        cta1Href: 'shop',
        cta2Text: 'Book Consultation / Demo',
        cta2Href: 'book',
        pillLabel: 'Keeler & OEM Equipment'
      },
      {
        eyebrow: 'Live Global Stock · Nationwide Freight, Worldwide DHL Export & Guaranteed OEM Backorders',
        title: 'Turnkey Eye Clinic Setup, Biomedical Repairs & Global Supply.',
        highlight: 'Biomedical Repairs',
        highlightClass: 'hl-cyan',
        lead: 'Order capital ophthalmic systems like Keeler IntelliPuff, Labomed OPM, and Zeiss Autorefractors via 0%-fee Fidelity Bank NIBSS, Paystack, International Cards, SWIFT Wire, or Hospital LPO — with transparent delivery and backorder lead times.',
        img: 'media/equip-imaging.jpg',
        cta1Text: 'Explore Optical Frames Rack',
        cta1Href: '#framesRackSection',
        cta2Text: 'Book Biomedical Engineer',
        cta2Href: 'book?type=biomed',
        pillLabel: 'Backorders & Biomed'
      },
      {
        eyebrow: 'Unique Sight & Hope Foundation · 4 Flagship Clinical Hubs · 49 Accredited HMOs',
        title: 'Clinical Excellence Since 1987 & Bespoke Luxury Eyewear Boutique.',
        highlight: 'Luxury Eyewear',
        highlightClass: 'hl-gold',
        lead: 'Led by Dr. Joe Owie, OD, FNOA, delivering comprehensive glaucoma & retinal diagnostics, designer titanium eyewear, Vision AI mobile telemedicine, and global charitable free eye care through Unique Sight & Hope Foundation.',
        img: 'media/optical-boutique.jpg',
        cta1Text: 'Meet Leadership & Team →',
        cta1Href: 'team',
        cta2Text: 'Book Medical Eye Checkup',
        cta2Href: 'book?type=eye-exam',
        pillLabel: 'Leadership & Optical'
      }
    ]
  };

  const OFFICIAL_4_BRANCHES = [
    {
      id: 'vi-hq',
      name: 'Victoria Island Flagship HQ',
      state: 'Lagos State',
      tag: '★ Flagship Headquarters',
      isHq: true,
      address: 'Suite 101, Edo House (Edo State Liaison Office), Plot 1225, Ahmadu Bello Way / Bishop Oluwole St., Victoria Island, Lagos 106104',
      mapsUrl: 'https://maps.google.com/?q=Suite+101+Edo+House+Ahmadu+Bello+Way+Victoria+Island+Lagos',
      phone: '0805 619 9083 (Front Desk / Retail) · 0803 346 6876 (MD)',
      directPhones: [
        { label: 'Front Desk / Retail', phone: '0805 619 9083' },
        { label: 'Marketing', phone: '0805 619 9086' },
        { label: 'Marketing', phone: '0805 619 9078' },
        { label: 'MD — Unique Eye Centre Ltd.', phone: '0803 346 6876' }
      ],
      hours: 'Mon–Fri: 8:30 AM – 5:30 PM · Sat: 9:30 AM – 3:30 PM',
      services: ['Keeler & Global OEM Equipment Showroom', 'Comprehensive Optometry & Glaucoma Checkups', 'Luxury Optical Frames Rack & Dispensing', 'Biomedical Calibration & Hospital LPO Desk']
    },
    {
      id: 'fola-agoro',
      name: 'Fola Agoro Branch',
      state: 'Lagos State',
      tag: 'Lagos Mainland Hub',
      isHq: false,
      address: '1 Fola Agoro St, Shomolu, Lagos',
      mapsUrl: 'https://maps.google.com/?q=1+Fola+Agoro+St+Shomolu+Lagos+Nigeria',
      phone: '0805 619 9070',
      directPhones: [{ label: 'Fola Agoro Branch', phone: '0805 619 9070' }],
      hours: 'Mon–Fri: 8:30 AM – 5:30 PM · Sat: 9:30 AM – 3:30 PM',
      services: ['Clinical Optometry & Eye Examinations', 'Prescription Frames & Anti-Glare Lenses', '49 Accredited HMOs Accepted', 'Mainland Order Pickup & Consultations']
    },
    {
      id: 'shomolu',
      name: 'Shomolu Branch',
      state: 'Lagos State',
      tag: 'Lagos Mainland Hub',
      isHq: false,
      address: '33 Shipeolu St, Palm Grove, Lagos 102216, Lagos, Nigeria',
      mapsUrl: 'https://maps.google.com/?q=33+Shipeolu+St+Palm+Grove+Lagos+102216+Nigeria',
      phone: '0805 619 9072',
      directPhones: [{ label: 'Shomolu Branch', phone: '0805 619 9072' }],
      hours: 'Mon–Fri: 8:30 AM – 5:30 PM · Sat: 9:30 AM – 3:30 PM',
      services: ['Routine Eye Screening & Refraction', 'Designer Frames & Blue-Shield Lenses', '49 Accredited HMOs Accepted', 'Ophthalmic Consumables & Contact Solutions']
    },
    {
      id: 'ajah-lagos',
      name: 'Ajah Branch',
      state: 'Lagos State',
      tag: 'Lekki / Ajah Corridor',
      isHq: false,
      address: 'Addo Rd, Eti-Osa, Lekki 106104, Lagos',
      mapsUrl: 'https://maps.google.com/?q=Addo+Rd+Eti-Osa+Lekki+106104+Lagos+Nigeria',
      phone: '0805 619 9077',
      directPhones: [{ label: 'Ajah Branch', phone: '0805 619 9077' }],
      hours: 'Mon–Fri: 8:30 AM – 5:30 PM · Sat: 9:30 AM – 3:30 PM',
      services: ['Family & Pediatric Eye Checkups', 'Designer Frames & Prescription Fitting', '49 Accredited HMOs Accepted', 'Lekki-Ajah Express Dispatch Hub']
    }
  ];

  // Official 49 Accredited Eye Care HMOs Accepted Across Unique Eye Centre Limited
  const ACCREDITED_HMOS = [
    { no: '01', name: 'ALLY' },
    { no: '02', name: 'ALTU HEALTH' },
    { no: '03', name: 'AMAN' },
    { no: '04', name: 'ANCHOR' },
    { no: '05', name: 'ASHMED' },
    { no: '06', name: 'ASPIRE' },
    { no: '07', name: 'AXA MANSARD', alias: 'axamansard' },
    { no: '08', name: 'BASTION' },
    { no: '09', name: 'CENTURY MEDICAID' },
    { no: '10', name: 'CLEARLINE' },
    { no: '11', name: 'CROWN JEWEL' },
    { no: '12', name: 'DIVINE MEDICAL' },
    { no: '13', name: 'DOHEEC' },
    { no: '14', name: 'DOT' },
    { no: '15', name: 'FIRST MARINA' },
    { no: '16', name: 'GNI HEALTHCARE' },
    { no: '17', name: 'GREENSHIELD' },
    { no: '18', name: 'GROOMING' },
    { no: '19', name: 'HEALTHCARE PROFESSIONALS' },
    { no: '20', name: 'HALLMARK' },
    { no: '21', name: 'HEALTH SPRING' },
    { no: '22', name: 'HEALTHCARE INTERNATIONAL' },
    { no: '23', name: 'HYGEIA HMO', alias: 'hygela hygeia' },
    { no: '24', name: 'IHMS' },
    { no: '25', name: 'INTEGRATED HEALTHCARE' },
    { no: '26', name: 'IVES' },
    { no: '27', name: 'LEADWAY' },
    { no: '28', name: 'LIFE WORTH' },
    { no: '29', name: 'MASSLIFE' },
    { no: '30', name: 'MB & O' },
    { no: '31', name: 'MEDIPLAN' },
    { no: '32', name: 'METROHEALTH' },
    { no: '33', name: 'NEM' },
    { no: '34', name: 'NOOR' },
    { no: '35', name: 'NOVO' },
    { no: '36', name: 'OCEANIC' },
    { no: '37', name: 'PLATFORM PETROLEUM / CONSOLIDATED' },
    { no: '38', name: 'PRECIOUS' },
    { no: '39', name: 'PRINCETON' },
    { no: '40', name: 'PROHEALTH' },
    { no: '41', name: 'RELIANCE' },
    { no: '42', name: 'ROTHAUGE' },
    { no: '43', name: 'ROYAL CROSS MEDICAL' },
    { no: '44', name: 'SERENE' },
    { no: '45', name: 'TOTAL HEALTH TRUST (THT)' },
    { no: '46', name: 'UNITED HEALTHCARE' },
    { no: '47', name: 'VENUS' },
    { no: '48', name: 'VEO' },
    { no: '49', name: 'WOOT' }
  ];

  // Instant-render showcase of the 8 real clinic optical frames (overridden automatically by live MySQL / catalog)
  const INITIAL_CLINIC_FRAMES = [
    { id: 75, sn: 75, sku: 'FRM-TIT-01', description: 'Sovereign Pure Titanium Rimless Frame + 1.67 Blue-Shield', quantity: 18, unit_price: 125000, category: 'optical_frames', brand: 'Unique Eye Optical', backorder_lead_time: '5–7 Days', featured: true, image_url: 'media/frames/frame-01-titanium-rimless.jpg', short_desc: 'Featherweight Japanese beta-titanium rimless architectural frame with blue-light anti-glare prescription lenses.' },
    { id: 76, sn: 76, sku: 'FRM-ACE-02', description: 'Victoria Island Heritage Tortoise Acetate Frame', quantity: 24, unit_price: 95000, category: 'optical_frames', brand: 'Unique Eye Optical', backorder_lead_time: '5–7 Days', featured: true, image_url: 'media/frames/frame-02-tortoise-acetate.jpg', short_desc: 'Hand-polished Italian Mazzucchelli cellulose acetate with five-barrel spring hinges & UV400 lenses.' },
    { id: 77, sn: 77, sku: 'FRM-PRO-03', description: 'Executive Progressive Varifocal Photochromic Frame', quantity: 14, unit_price: 165000, category: 'optical_frames', brand: 'Unique Eye Optical', backorder_lead_time: '7–10 Days', featured: true, image_url: 'media/frames/frame-03-progressive-gunmetal.jpg', short_desc: 'Seamless distance-to-reading progressive lens package in gunmetal titanium that darkens automatically outdoors.' },
    { id: 78, sn: 78, sku: 'FRM-AVI-04', description: 'Gilded Matte-Gold Clinical Aviator + Polarized UV400', quantity: 11, unit_price: 110000, category: 'optical_frames', brand: 'Unique Eye Optical', backorder_lead_time: '5–7 Days', featured: true, image_url: 'media/frames/frame-04-gold-aviator.jpg', short_desc: 'Precision brushed gold double-bridge eyewear engineered for prescription sun or clear anti-reflective wear.' },
    { id: 79, sn: 79, sku: 'FRM-KID-05', description: 'Pediatric Myopia-Control Flexible Polycarbonate Frame', quantity: 22, unit_price: 68000, category: 'optical_frames', brand: 'Unique Eye Kids', backorder_lead_time: '5–7 Days', featured: true, image_url: 'media/frames/frame-05-kids-flex-blue.jpg', short_desc: 'Impact-resistant ultra-bendable kids frame with soft silicone bridge for school-age vision protection.' },
    { id: 80, sn: 80, sku: 'FRM-MIN-06', description: 'Obsidian Matte Carbon Fiber Slim Rectangular Frame', quantity: 9, unit_price: 138000, category: 'optical_frames', brand: 'Unique Eye Optical', backorder_lead_time: '7–10 Days', featured: true, image_url: 'media/frames/frame-06-obsidian-carbon.jpg', short_desc: 'Aerospace carbon temples with matte obsidian finish — built for 12-hour digital executive comfort.' },
    { id: 81, sn: 81, sku: 'FRM-GLD-07', description: 'Rose-Gold Cat-Eye Couture Optical Frame + Anti-Glare', quantity: 15, unit_price: 108000, category: 'optical_frames', brand: 'Unique Eye Optical', backorder_lead_time: '5–7 Days', featured: true, image_url: 'media/frames/frame-07-rosegold-cateye.jpg', short_desc: 'Refined ultra-thin stainless rose-gold silhouette tailored for single-vision or bifocal prescription lenses.' },
    { id: 82, sn: 82, sku: 'FRM-SEN-08', description: 'Senior Low-Vision Contrast-Boost Magnifying Frame', quantity: 0, unit_price: 88000, category: 'optical_frames', brand: 'Unique Eye Care', backorder_lead_time: '10–14 Days', featured: true, image_url: 'media/frames/frame-08-senior-amber-reader.jpg', short_desc: 'High-contrast amber-filter comfort frame designed for post-cataract glare defense & effortless reading.' }
  ];

  // In-memory reactive store populated strictly from live MySQL API (no localStorage DB!)
  const runtime = {
    apiConnected: false,
    loaded: false,
    user: null,
    branches: OFFICIAL_4_BRANCHES.slice(),
    inventory: INITIAL_CLINIC_FRAMES.map((r) => ({ ...r, name: r.description, stock: r.quantity, priceNgn: r.unit_price, line_total: r.quantity * r.unit_price, cat: r.category, catLabel: 'Optical Boutique Frames', img: r.image_url, desc: r.short_desc, allow_backorder: true, active: true })),
    directory: [],
    listeners: new Set(),
    authTab: 'login',
    pendingVerifyEmail: ''
  };

  function getToken() {
    try { return sessionStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
  }
  function setToken(tok) {
    try {
      if (!tok) sessionStorage.removeItem(TOKEN_KEY);
      else sessionStorage.setItem(TOKEN_KEY, tok);
    } catch {}
  }

  async function api(route, opts = {}) {
    const method = (opts.method || 'GET').toUpperCase();
    const isForm = opts.body instanceof FormData;
    const headers = Object.assign({}, opts.headers || {});
    const tok = getToken();
    if (tok) headers['Authorization'] = 'Bearer ' + tok;
    if (!isForm && opts.body && typeof opts.body !== 'string') {
      headers['Content-Type'] = 'application/json';
    }
    const sep = route.includes('?') ? '&' : '?';
    const url = `${API_BASE}?route=${encodeURIComponent(route.split('?')[0])}${route.includes('?') ? '&' + route.split('?')[1] : ''}${method === 'GET' ? '&_t=' + Date.now() : ''}`;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const isCrossOrigin = API_BASE.startsWith('http');
    const timer = ctrl && isCrossOrigin && route === 'bootstrap' ? setTimeout(() => ctrl.abort(), 2400) : null;
    let res;
    try {
      res = await fetch(url, {
        method,
        headers,
        credentials: 'include',
        signal: ctrl ? ctrl.signal : undefined,
        body: isForm ? opts.body : (opts.body ? (typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body)) : undefined)
      });
    } finally {
      if (timer) clearTimeout(timer);
    }
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {
      throw new Error(`API returned non-JSON (HTTP ${res.status}). Please retry in a moment.`);
    }
    if (!res.ok || (json && json.ok === false)) {
      const err = new Error((json && json.error) || `Request failed (${res.status})`);
      err.status = res.status;
      err.payload = json;
      throw err;
    }
    return json;
  }

  const CAT_LABELS = {
    diagnostics: 'Diagnostic Instruments',
    imaging: 'Imaging & Biometry',
    surgical: 'Surgical Sets & Kits',
    consumables: 'Consumables & Charts',
    optical_frames: 'Optical Boutique Frames',
    optical_lab: 'Optical Lab & Workshop',
    services: 'Clinical & Biomed Services'
  };

  function resolveAutoProductPhotoUrl(name, brand, cat, sku) {
    return `${API_BASE}?route=product-image&sku=${encodeURIComponent(sku || name)}&name=${encodeURIComponent(name || 'Ophthalmic Equipment')}&brand=${encodeURIComponent(brand || '')}&cat=${encodeURIComponent(cat || '')}`;
  }

  function resolveProductImage(rawUrl, desc, brand, cat, sku) {
    const u = String(rawUrl || '').trim();
    if (!u || u.endsWith('.svg') || u.includes('api/product-image.php')) {
      return resolveAutoProductPhotoUrl(desc, brand, cat, sku);
    }
    return u;
  }

  function normalizeProduct(row) {
    const qty = Number(row.quantity ?? row.stock ?? 0);
    const price = Number(row.unit_price ?? row.priceNgn ?? 0);
    const desc = String(row.description ?? row.name ?? '').trim();
    const cat = String(row.category ?? row.cat ?? 'diagnostics');
    const brand = String(row.brand ?? 'Unique Eye Supply');
    const sku = String(row.sku ?? ('UEC-' + String(row.sn || row.id || 0).padStart(3, '0')));
    const resolvedImg = resolveProductImage(row.image_url || row.img, desc, brand, cat, sku);
    return {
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
      catLabel: CAT_LABELS[cat] || 'Ophthalmic Stock',
      brand,
      image_url: resolvedImg,
      img: resolvedImg,
      short_desc: row.short_desc || row.desc || `${brand} clinical stock · Backorder lead time: ${row.backorder_lead_time || '2–3 Weeks'}.`,
      desc: row.short_desc || row.desc || `${brand} clinical stock · Backorder lead time: ${row.backorder_lead_time || '2–3 Weeks'}.`,
      allow_backorder: row.allow_backorder !== false && row.allow_backorder !== 0,
      backorder_lead_time: row.backorder_lead_time || '2–3 Weeks',
      lowStockAt: Number(row.low_stock_at ?? 2),
      featured: Boolean(row.featured),
      active: row.active !== 0 && row.active !== false
    };
  }

  // Client-side crisp SVG studio generator (zero broken images even offline or for newly imported items!)
  function generateProductImageDataUri(name, brand, cat, sku) {
    const palettes = {
      diagnostics: ['#06132f', '#102a63', '#0ea5e9', '#38bdf8'],
      imaging: ['#071228', '#1f164a', '#8b5cf6', '#38bdf8'],
      surgical: ['#140a1a', '#3b0f26', '#d41e28', '#fbbf24'],
      consumables: ['#051f24', '#0b4546', '#10b981', '#5eead4'],
      optical_frames: ['#0c1224', '#291c3a', '#f59e0b', '#fde68a'],
      optical_lab: ['#08192c', '#183b5c', '#0284c7', '#7dd3fc']
    };
    const [b1, b2, a1, a2] = palettes[cat] || palettes.diagnostics;
    const escSvg = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const shortN = escSvg(String(name || 'Ophthalmic Product').slice(0, 32));
    const shortB = escSvg(String(brand || 'UNIQUE EYE').toUpperCase().slice(0, 22));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="420" viewBox="0 0 600 420"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${b1}"/><stop offset="100%" stop-color="${b2}"/></linearGradient></defs><rect width="600" height="420" fill="url(#g)"/><circle cx="300" cy="182" r="76" fill="rgba(255,255,255,0.06)" stroke="${a2}" stroke-width="4"/><path d="M210,182 Q300,118 390,182 Q300,246 210,182 Z" fill="rgba(255,255,255,0.09)" stroke="${a1}" stroke-width="4"/><circle cx="300" cy="182" r="26" fill="${a2}" opacity="0.9"/><rect x="0" y="314" width="600" height="106" fill="rgba(4,11,29,0.8)"/><text x="26" y="344" font-family="Arial,sans-serif" font-weight="800" font-size="12" fill="${a2}">${shortB} · ${escSvg(sku)}</text><text x="26" y="378" font-family="Arial,sans-serif" font-weight="900" font-size="21" fill="#fff">${shortN}</text></svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function notifyListeners() {
    runtime.listeners.forEach((fn) => { try { fn(getSnapshot()); } catch (e) { console.error(e); } });
  }

  function getSnapshot() {
    return {
      apiConnected: runtime.apiConnected,
      loaded: runtime.loaded,
      user: runtime.user,
      site: SITE_CONFIG,
      branches: runtime.branches,
      departments: runtime.departments || [],
      products: runtime.inventory,
      inventory: runtime.inventory,
      directory: runtime.directory,
      paymentConfig: runtime.paymentConfig || null
    };
  }

  function applyLivePaymentConfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return;
    runtime.paymentConfig = cfg;
    const sp = cfg.site_profile;
    if (sp && typeof sp === 'object') {
      if (sp.company_name) SITE_CONFIG.companyName = sp.company_name;
      if (sp.front_desk_phone) SITE_CONFIG.frontDeskPhone = sp.front_desk_phone;
      if (sp.invoice_phone) SITE_CONFIG.invoicePhone = sp.invoice_phone;
      if (sp.md_phone) SITE_CONFIG.primaryPhone = sp.md_phone;
      if (sp.support_email) SITE_CONFIG.email = sp.support_email;
      if (sp.domain_email) SITE_CONFIG.domainEmail = sp.domain_email;
      const waRaw = String((cfg.gateways && cfg.gateways.bank_transfer && cfg.gateways.bank_transfer.whatsapp_confirmation_phone) || sp.md_phone || '').replace(/[^\d]/g, '');
      if (waRaw.length >= 10) {
        SITE_CONFIG.whatsappNumber = waRaw.startsWith('0') ? ('234' + waRaw.slice(1)) : waRaw;
      }
      // Live Maintenance / Site-Wide Announcement Banner when configured by Admin
      const bannerTxt = String(sp.maintenance_banner || '').trim();
      let bEl = document.getElementById('uecLiveSiteNoticeBar');
      if (bannerTxt && !/[?&]embed=sirahost/i.test(window.location.search)) {
        if (!bEl && document.body) {
          bEl = document.createElement('div');
          bEl.id = 'uecLiveSiteNoticeBar';
          bEl.style.cssText = 'position:relative;z-index:999;background:linear-gradient(90deg,#0848a0,#126fac,#0e7c7b);color:#ffffff;text-align:center;padding:8px 16px;font-size:0.8rem;font-weight:800;letter-spacing:0.01em;border-bottom:1px solid rgba(255,255,255,0.2);';
          document.body.prepend(bEl);
        }
        if (bEl) bEl.textContent = '📢 ' + bannerTxt;
      } else if (bEl) {
        bEl.remove();
      }
    }
    try { window.dispatchEvent(new CustomEvent('uec:payment-config-updated', { detail: cfg })); } catch (_) {}
  }

  async function refreshPaymentConfig() {
    try {
      const res = await api('public/payment-config');
      if (res && res.ok) {
        applyLivePaymentConfig(res);
        return res;
      }
    } catch (_) {}
    return runtime.paymentConfig || null;
  }

  async function refreshBootstrap() {
    try {
      const res = await api('bootstrap');
      runtime.apiConnected = true;
      runtime.loaded = true;
      runtime.user = res.user || null;
      if (res.payment_config) applyLivePaymentConfig(res.payment_config);
      if (Array.isArray(res.branches) && res.branches.length) {
        runtime.branches = res.branches.map((b) => {
          const fallback = OFFICIAL_4_BRANCHES.find((x) => x.id === b.id) || {};
          return { ...fallback, ...b, mapsUrl: b.mapsUrl || fallback.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(b.address || b.name)}` };
        });
      }
      if (Array.isArray(res.departments)) {
        runtime.departments = res.departments;
      }
      runtime.inventory = (res.inventory || []).map(normalizeProduct);
      runtime.directory = res.directory || [];
      updateAuthHeaderUI();
      refreshCartUI();
      notifyListeners();
      return getSnapshot();
    } catch (_) {
      // Static catalog fallback while DNS propagates — zero fake accounts, zero localStorage!
      runtime.apiConnected = false;
      try {
        const r = await fetch('inventory-catalog.json?_t=' + Date.now());
        if (r.ok) {
          const arr = await r.json();
          runtime.inventory = (arr || []).map(normalizeProduct);
        }
      } catch {}
      runtime.loaded = true;
      updateAuthHeaderUI();
      refreshCartUI();
      notifyListeners();
      return getSnapshot();
    }
  }

  const readyPromise = refreshBootstrap();

  /* ---------- Geo-Adaptive Country Currency Engine (Shop = Visitor Country; Donations = USD Default) ---------- */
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
    refreshCartUI();
    window.dispatchEvent(new CustomEvent('uec:currency-change', { detail: code }));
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
        suggested_shipping: raw.suggested_shipping || '',
        source: 'ip'
      };
      try { sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify(detectedGeo)); } catch {}
      if (!isCurrencyManuallySet()) {
        const prev = getCurrency();
        try { sessionStorage.setItem(CURR_KEY, curr); } catch {}
        const sel = document.getElementById('headerCurrSelect');
        if (sel && sel.value !== curr) sel.value = curr;
        if (prev !== curr) {
          refreshCartUI();
          window.dispatchEvent(new CustomEvent('uec:currency-change', { detail: curr }));
        }
      }
      window.dispatchEvent(new CustomEvent('uec:geo-ready', { detail: detectedGeo }));
      return detectedGeo;
    };
    try {
      const g = await api('geo');
      if (g && g.country && g.country !== 'GLOBAL') return applyGeo(g);
    } catch {}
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
    window.dispatchEvent(new CustomEvent('uec:geo-ready', { detail: detectedGeo }));
    return detectedGeo;
  }

  const geoReady = detectVisitorGeo();

  function formatMoney(amountNgn, currCode) {
    const code = currCode || getCurrency();
    const cfg = CURRENCY_RATES[code] || CURRENCY_RATES.USD;
    const val = Number(amountNgn || 0) * cfg.rate;
    const decimals = code === 'NGN' ? 0 : 2;
    return cfg.symbol + val.toLocaleString(cfg.locale || 'en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  /* ---------- Toast Feedback ---------- */
  function showToast(msg, isError = false) {
    let t = document.getElementById('uecToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'uecToast';
      t.className = 'uec-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.background = isError ? '#991b1b' : '#040d24';
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 3400);
  }

  /* ---------- Ephemeral Backorder-Aware Cart Engine ---------- */
  function loadCart() {
    try { return JSON.parse(sessionStorage.getItem(CART_KEY) || '[]'); } catch { return []; }
  }
  function saveCart(cart) {
    try { sessionStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
  }

  function addToCart(productIdOrSku, qty = 1, silent = false) {
    const prod = runtime.inventory.find((p) => String(p.id) === String(productIdOrSku) || p.sku === String(productIdOrSku));
    if (!prod) { showToast('Item is still loading — try again in a moment.'); return; }
    const cart = loadCart();
    const existing = cart.find((c) => String(c.id) === String(prod.id));
    const snapItem = {
      id: prod.id,
      sku: prod.sku,
      description: prod.description,
      brand: prod.brand,
      category: prod.category,
      unit_price: prod.unit_price,
      quantity: prod.quantity,
      backorder_lead_time: prod.backorder_lead_time,
      image_url: prod.image_url
    };
    if (existing) {
      Object.assign(existing, snapItem, { qty: existing.qty + Math.max(1, Number(qty) || 1) });
    } else {
      cart.push({ ...snapItem, qty: Math.max(1, Number(qty) || 1) });
    }
    saveCart(cart);
    refreshCartUI();

    const totalRequested = (cart.find((c) => String(c.id) === String(prod.id)) || {}).qty || 1;
    if (prod.quantity <= 0) {
      showToast(`⏳ Added ${prod.description} on Backorder (Est. ${prod.backorder_lead_time})`);
    } else if (totalRequested > prod.quantity) {
      const bo = totalRequested - prod.quantity;
      showToast(`✓ Added ${prod.description} (${prod.quantity} In Stock + ${bo} Backorder · Est. ${prod.backorder_lead_time})`);
    } else {
      showToast(`✓ Added ${prod.description} to Cart`);
    }
    if (!silent) {
      openCartSheet();
    }
  }

  function setCartQty(productId, newQty) {
    const cart = loadCart();
    const idx = cart.findIndex((c) => String(c.id) === String(productId));
    if (idx === -1) return;
    if (Number(newQty) <= 0) cart.splice(idx, 1);
    else cart[idx].qty = Number(newQty);
    saveCart(cart);
    refreshCartUI();
  }

  function removeFromCart(productId) {
    setCartQty(productId, 0);
  }

  function getCartDetailed() {
    return getCartDetails().lines;
  }

  function updateCartQty(productId, delta) {
    const cart = loadCart();
    const idx = cart.findIndex((c) => String(c.id) === String(productId));
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCart(cart);
    refreshCartUI();
  }

  function clearCart() {
    saveCart([]);
    refreshCartUI();
  }

  function getCartDetails() {
    const cart = loadCart();
    const lines = [];
    let subNgn = 0;
    let count = 0;
    let hasBackorder = false;

    cart.forEach((c) => {
      const liveProd = runtime.inventory.find((p) => String(p.id) === String(c.id) || p.sku === c.sku);
      const prod = liveProd || (c.description ? normalizeProduct(c) : null);
      if (!prod) return;
      const qty = Math.max(1, Number(c.qty) || 1);
      const inStockQty = Math.min(Math.max(0, prod.quantity), qty);
      const backorderQty = Math.max(0, qty - Math.max(0, prod.quantity));
      if (backorderQty > 0) hasBackorder = true;
      const lineNgn = prod.unit_price * qty;
      subNgn += lineNgn;
      count += qty;
      lines.push({
        ...prod,
        qty,
        inStockQty,
        backorderQty,
        lineNgn
      });
    });
    return { lines, subNgn, count, hasBackorder };
  }

  function openCartSheet() {
    closeLoginDrawer();
    document.getElementById('cartDrawer')?.classList.add('open');
    document.getElementById('cartBackdrop')?.classList.add('open');
    refreshCartUI();
  }
  function closeCartSheet() {
    document.getElementById('cartDrawer')?.classList.remove('open');
    document.getElementById('cartBackdrop')?.classList.remove('open');
  }

  function refreshCartUI() {
    const det = getCartDetails();
    const badge = document.getElementById('headerCartCount');
    if (badge) badge.textContent = String(det.count);

    const listEl = document.getElementById('cartItemsList');
    if (listEl) {
      if (!det.lines.length) {
        listEl.innerHTML = `<div class="cart-empty-state">
          <div style="font-size:2.2rem;margin-bottom:8px;">🛒</div>
          <strong style="color:#0a1633;">Your order cart is empty</strong>
          <p style="font-size:0.84rem;color:var(--muted);margin:6px 0 14px;">Browse our live MySQL inventory (74+ ophthalmic instruments &amp; designer frames). Out-of-stock &amp; bulk backorders supported!</p>
          <a href="shop" class="btn btn-primary btn-sm" onclick="UEC.closeCartSheet()">Browse Live Stock →</a>
        </div>`;
      } else {
        listEl.innerHTML = det.lines.map((l) => {
          const boBadge = l.backorderQty > 0
            ? `<div class="bo-split-pill">⏳ ${l.inStockQty > 0 ? `${l.inStockQty} In Stock + ` : ''}${l.backorderQty} Backorder · Est. ${l.backorder_lead_time}</div>`
            : `<div class="stock-ok-pill">✓ ${l.qty} In Warehouse Stock</div>`;
          return `
            <div class="cart-row">
              <a href="product?id=${l.id}&sku=${encodeURIComponent(l.sku)}" style="display:block;flex-shrink:0;">
                <img src="${l.image_url}" alt="${l.description}" style="background:#fff;object-fit:contain;padding:3px;" onerror="if(!this.dataset.ai){this.dataset.ai='1';this.src=UEC.resolveAutoProductPhotoUrl('${l.description.replace(/'/g, '')}','${l.brand.replace(/'/g, '')}','${l.category}','${l.sku}');}">
              </a>
              <div>
                <h4><a href="product?id=${l.id}&sku=${encodeURIComponent(l.sku)}" style="color:inherit;text-decoration:none;">${l.description}</a></h4>
                <div class="cart-meta">${l.brand} · ${l.sku} · <strong>${formatMoney(l.lineNgn)}</strong></div>
                ${boBadge}
                <div class="qty-bar">
                  <button type="button" class="qty-btn" onclick="UEC.updateCartQty(${l.id}, -1)">−</button>
                  <span style="min-width:22px;text-align:center;font-weight:800;">${l.qty}</span>
                  <button type="button" class="qty-btn" onclick="UEC.updateCartQty(${l.id}, 1)">+</button>
                  <button type="button" class="qty-btn" style="margin-left:auto;color:var(--crimson);" onclick="UEC.updateCartQty(${l.id}, -9999)" title="Remove">✕</button>
                </div>
              </div>
            </div>`;
        }).join('');
      }
    }

    const subEl = document.getElementById('cartSubtotal');
    const totEl = document.getElementById('cartTotal');
    const boAlertEl = document.getElementById('cartBackorderNotice');
    if (subEl) subEl.textContent = formatMoney(det.subNgn);
    if (totEl) totEl.textContent = formatMoney(det.subNgn);
    if (boAlertEl) {
      boAlertEl.style.display = det.hasBackorder ? 'block' : 'none';
    }
    window.dispatchEvent(new CustomEvent('uec:cart-change', { detail: det }));
  }

  /* ---------- Calendar (.ICS / Google / Outlook) Generator ---------- */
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
    const dt = parseDateTimeToUtcStrings(apt.date, apt.time, 60);
    const title = `Unique Eye Centre: ${apt.service}`;
    const matchedBranch = runtime.branches.find((b) => apt.branch && (b.name === apt.branch || apt.branch.includes(b.name)));
    const location = matchedBranch ? `${matchedBranch.name} — ${matchedBranch.address}` : `${apt.branch} — ${SITE_CONFIG.hqAddress}`;
    const desc = `Ref: ${apt.ref}\nClient: ${apt.name}\nPhone: ${apt.phone}\nHotline: ${SITE_CONFIG.frontDeskPhone}`;
    const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${dt.start}/${dt.end}&details=${encodeURIComponent(desc)}&location=${encodeURIComponent(location)}`;
    const outlookUrl = `https://outlook.live.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(title)}&startdt=${encodeURIComponent(dt.startIso)}&enddt=${encodeURIComponent(dt.endIso)}&body=${encodeURIComponent(desc)}&location=${encodeURIComponent(location)}`;
    const icsContent = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Unique Eye Centre Limited//EN', 'BEGIN:VEVENT', `UID:${apt.ref}@uniqueeyecentres.com`, `DTSTAMP:${dt.start}`, `DTSTART:${dt.start}`, `DTEND:${dt.end}`, `SUMMARY:${title}`, `LOCATION:${location}`, 'STATUS:CONFIRMED', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return { googleUrl, outlookUrl, icsContent };
  }

  function downloadIcs(apt) {
    const { icsContent } = buildCalendarLinks(apt);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${apt.ref}-Unique-Eye-Centre.ics`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---------- Unified Slide-Out Account Login Drawer (Stealth RBAC · Zero Demo/Admin Hints) ---------- */
  function openLoginDrawer(tab = 'login') {
    closeCartSheet();
    window.closeMobileMenu && window.closeMobileMenu();
    runtime.authTab = tab;
    renderLoginDrawerBody();
    document.getElementById('uecAuthDrawer')?.classList.add('open');
    document.getElementById('uecAuthBackdrop')?.classList.add('open');
  }

  function closeLoginDrawer() {
    document.getElementById('uecAuthDrawer')?.classList.remove('open');
    document.getElementById('uecAuthBackdrop')?.classList.remove('open');
  }

  function updateAuthHeaderUI() {
    const btn = document.getElementById('openLoginBtn');
    const mobileBtn = document.getElementById('mobileLoginLink');
    const u = runtime.user;
    if (btn) {
      if (u) {
        const initials = (u.full_name || u.email || 'U').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
        const firstName = (u.full_name || 'Account').split(/\s+/)[0];
        btn.innerHTML = `<span class="auth-avatar">${initials}</span><span class="auth-btn-lbl">${firstName}</span>`;
        btn.classList.add('signed-in');
      } else {
        btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg><span class="auth-btn-lbl">Login</span>`;
        btn.classList.remove('signed-in');
      }
    }
    if (mobileBtn) {
      mobileBtn.textContent = u ? `👤 ${u.full_name} (My Account)` : '👤 Sign In / Create Account';
    }
    if (document.getElementById('uecAuthDrawer')?.classList.contains('open')) {
      renderLoginDrawerBody();
    }
  }

  function renderLoginDrawerBody() {
    const host = document.getElementById('uecAuthBody');
    if (!host) return;
    const u = runtime.user;

    if (u) {
      const isWebmaster = u.role === 'webmaster' || u.is_webmaster || u.hidden_root;
      const isMd = u.role === 'md_owner';
      const isStaff = isWebmaster || ['md_owner', 'admin', 'sub_admin', 'staff'].includes(u.role);
      const isPartner = u.role === 'partner_clinic' || u.role === 'agent';
      const roleLabels = {
        webmaster: 'Sir A · Personal Developer & Platform Architect',
        md_owner: 'Managing Director · Executive Root Owner',
        admin: 'System Administrator',
        sub_admin: 'Department Lead / Sub-Admin',
        staff: 'Verified Department Staff',
        partner_clinic: 'Verified 3rd-Party Partner Clinic',
        agent: 'Authorized Sales Sub-Agent',
        customer: 'Verified Customer Account'
      };
      host.innerHTML = `
        <div class="auth-profile-card">
          <div class="auth-profile-avatar" style="${isWebmaster ? 'background:linear-gradient(135deg,#0ea5e9,#6366f1);' : ''}">${isWebmaster ? 'SA' : (u.full_name || 'U').slice(0, 2).toUpperCase()}</div>
          <div>
            <strong>${u.full_name}</strong>
            <div style="font-size:0.78rem;color:#64748b;">${u.email}</div>
            <span class="auth-role-pill ${isMd || isWebmaster ? 'gold' : ''}">${roleLabels[u.role] || 'Verified Member'}</span>
            ${u.department ? `<div style="font-size:0.74rem;color:#475569;margin-top:3px;font-weight:700;">🏢 ${u.department}</div>` : ''}
          </div>
        </div>
        ${u.must_complete_security ? `<div class="auth-msg err" style="display:block;margin-top:12px;">🔐 Mandatory first-login security hardening pending — open your portal to complete setup.</div>` : ''}
        ${u.invite_code ? `<div class="auth-info-box">Clinic Invite Code: <strong>${u.invite_code}</strong></div>` : ''}
        <div style="display:grid;gap:10px;margin-top:16px;">
          ${isWebmaster ? `<a href="admin?view=dev" class="btn btn-primary btn-block">🛠️ Open Sir A Developer &amp; Full Root Console →</a>` : ''}
          ${isMd ? `<a href="admin?view=owner" class="btn btn-primary btn-block">👑 Open MD Owner Executive Suite →</a>` : ''}
          ${isStaff ? `<a href="admin" class="btn btn-navy btn-block">📊 Open Operations, Departments &amp; Security →</a>` : ''}
          ${isPartner ? `<a href="vision-ai/partner" class="btn btn-primary btn-block">🏥 Open Partner Clinic Pro Workspace →</a>` : ''}
          <a href="orders" class="btn btn-outline btn-block">🏠 My Account Dashboard &amp; Activity Log</a>
          <a href="cart" class="btn btn-outline btn-block">🛒 Preview My Cart &amp; AI Check</a>
          <a href="book" class="btn btn-outline btn-block">📅 My Clinic Appointments</a>
          <a href="vision-ai/patient" class="btn btn-outline btn-block">👁️ Launch Vision AI Patient App</a>
          <button type="button" class="btn btn-sm" style="margin-top:8px;background:#fee2e2;color:#991b1b;border:1px solid #fecaca;" id="btnDrawerLogout">Sign Out Securely</button>
        </div>
      `;
      document.getElementById('btnDrawerLogout')?.addEventListener('click', async () => {
        try { await api('auth/logout', { method: 'POST' }); } catch {}
        setToken('');
        runtime.user = null;
        updateAuthHeaderUI();
        notifyListeners();
        showToast('Signed out cleanly.');
      });
      return;
    }

    const tab = runtime.authTab;
    host.innerHTML = `
      <div class="auth-seg-tabs" role="tablist">
        <button type="button" class="${tab === 'login' ? 'active' : ''}" data-atab="login">Sign In</button>
        <button type="button" class="${tab === 'register' ? 'active' : ''}" data-atab="register">Create Account</button>
        <button type="button" class="${tab === 'recover' ? 'active' : ''}" data-atab="recover">Recover</button>
      </div>
      <div id="uecAuthMsg" class="auth-msg" style="display:none;"></div>

      ${tab === 'login' ? `
        <form id="uecUnifiedLoginForm" class="auth-form">
          <p class="auth-subcopy">Sign in with your Unique Eye Centre customer, partner clinic, sub-agent, department staff, or executive account email.</p>
          <div class="field">
            <label for="uLoginEmail">Email Address</label>
            <input id="uLoginEmail" type="email" required autocomplete="username" placeholder="name@domain.com">
          </div>
          <div class="field">
            <label for="uLoginPass">Password</label>
            <input id="uLoginPass" type="password" required autocomplete="current-password" placeholder="Enter your password">
          </div>
          <button type="submit" class="btn btn-primary btn-flash btn-block" id="uLoginSubmit">Sign In Securely →</button>
          <div class="auth-foot-note">
            Protected by Cloudflare Edge D1 · PBKDF2-SHA256 (100k) · Brute-Force Lockout &amp; Device Session Tracking.
          </div>
        </form>
      ` : tab === 'register' ? `
        <form id="uecUnifiedRegForm" class="auth-form">
          <p class="auth-subcopy">Create a verified customer, 3rd-party partner clinic, or sub-agent account with full dashboard, wishlist, order tracking, and security protection.</p>
          <div class="field">
            <label for="uRegType">Account Category</label>
            <select id="uRegType">
              <option value="customer">Customer / Patient / Hospital Buyer</option>
              <option value="partner_clinic">3rd-Party Partner Clinic / Optician (Vision AI SaaS)</option>
              <option value="agent">Authorized Sales Sub-Agent / Distributor</option>
            </select>
          </div>
          <div class="field"><label for="uRegName">Full Name *</label><input id="uRegName" type="text" required placeholder="e.g., Dr. Chinedu Okafor"></div>
          <div class="field"><label for="uRegEmail">Email Address *</label><input id="uRegEmail" type="email" required placeholder="you@clinic.com"></div>
          <div class="field"><label for="uRegPhone">Phone / WhatsApp *</label><input id="uRegPhone" type="tel" required placeholder="e.g., 0803 000 0000"></div>
          <div class="field"><label for="uRegOrg">Clinic / Organization (Optional)</label><input id="uRegOrg" type="text" placeholder="Clinic, Hospital or Optical Practice Name"></div>
          <div class="field" id="uRegLicWrap" style="display:none;"><label for="uRegLic">ODORBN / MDCN / Business License No.</label><input id="uRegLic" type="text" placeholder="e.g., ODORBN-12345"></div>
          <div class="field"><label for="uRegPass">Create Password (min. 8 characters) *</label><input id="uRegPass" type="password" required minlength="8" autocomplete="new-password" placeholder="Strong password"></div>
          <div class="field">
            <label for="uRegSecQ">Security Recovery Question</label>
            <select id="uRegSecQ">
              <option value="What is the name of your first school?">What is the name of your first school?</option>
              <option value="In which city were you born?">In which city were you born?</option>
              <option value="What is your mother's maiden name?">What is your mother's maiden name?</option>
              <option value="What was the name of your first clinic or workplace?">What was the name of your first clinic or workplace?</option>
            </select>
          </div>
          <div class="field"><label for="uRegSecA">Secret Security Answer *</label><input id="uRegSecA" type="text" required minlength="3" placeholder="Used to recover password securely"></div>
          <button type="submit" class="btn btn-primary btn-block" id="uRegSubmit">Create Verified Account &amp; Open Dashboard →</button>
        </form>
      ` : `
        <form id="uecRecoverForm" class="auth-form">
          <p class="auth-subcopy">Reset your password using your configured Security Question and 6-digit Recovery PIN.</p>
          <div class="field">
            <label for="uRecEmail">Account Email *</label>
            <div style="display:flex;gap:6px;">
              <input id="uRecEmail" type="email" required placeholder="you@domain.com" style="flex:1;">
              <button type="button" class="btn btn-outline btn-sm" id="uFetchSecQBtn">Load Q&amp;A</button>
            </div>
          </div>
          <div id="uRecStep2" style="display:none;gap:10px;">
            <div class="auth-info-box" id="uRecQuestionTxt" style="margin:6px 0;">—</div>
            <div class="field"><label for="uRecAnswer">Your Secret Answer *</label><input id="uRecAnswer" type="text" required placeholder="Enter exact answer"></div>
            <div class="field" id="uRecPinWrap"><label for="uRecPin">6-Digit Security Recovery PIN *</label><input id="uRecPin" type="password" maxlength="6" placeholder="000000"></div>
            <div class="field"><label for="uRecNewPass">New Strong Password (10+ chars, upper/lower/num/symbol) *</label><input id="uRecNewPass" type="password" minlength="10" required placeholder="New strong password"></div>
            <button type="submit" class="btn btn-primary btn-block" id="uRecSubmit">🔐 Reset Password &amp; Revoke Old Sessions →</button>
          </div>
        </form>
      `}
    `;

    host.querySelectorAll('[data-atab]').forEach((b) => {
      b.addEventListener('click', () => { runtime.authTab = b.dataset.atab; renderLoginDrawerBody(); });
    });

    const showMsg = (txt, isErr = false) => {
      const box = document.getElementById('uecAuthMsg');
      if (!box) return;
      box.style.display = 'block';
      box.className = 'auth-msg ' + (isErr ? 'err' : 'ok');
      box.textContent = txt;
    };

    const regType = document.getElementById('uRegType');
    if (regType) {
      regType.addEventListener('change', () => {
        const lw = document.getElementById('uRegLicWrap');
        if (lw) lw.style.display = regType.value === 'customer' ? 'none' : 'block';
      });
    }

    document.getElementById('uecUnifiedLoginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('uLoginSubmit');
      btn.disabled = true; btn.textContent = 'Signing in...';
      try {
        const res = await api('auth/login', {
          method: 'POST',
          body: {
            email: document.getElementById('uLoginEmail').value.trim(),
            password: document.getElementById('uLoginPass').value
          }
        });
        if (res.token) setToken(res.token);
        runtime.user = res.user;
        updateAuthHeaderUI();
        notifyListeners();
        closeLoginDrawer();
        if (res.requires_security_setup) {
          showToast('🔐 Mandatory first-login security setup required — redirecting…');
          window.location.href = 'admin?security_setup=1';
          return;
        }
        showToast(`✓ Welcome back, ${res.user.full_name}`);
        if (res.redirect) {
          const cleanRedir = String(res.redirect).replace(/\.html(\?|#|$)/i, '$1');
          const curTail = window.location.pathname.replace(/\/$/, '').split('/').pop() || '';
          if (curTail !== cleanRedir.split('?')[0]) {
            window.location.href = cleanRedir;
          }
        }
      } catch (err) {
        if (err.payload && err.payload.requires_verification) {
          runtime.pendingVerifyEmail = err.payload.email || document.getElementById('uLoginEmail').value.trim();
          runtime.authTab = 'verify';
          renderLoginDrawerBody();
          showMsg('Please verify your email with the 6-digit code sent to your inbox.', true);
        } else {
          showMsg(err.message || 'Sign in failed.', true);
        }
      } finally {
        btn.disabled = false; btn.textContent = 'Sign In Securely →';
      }
    });

    document.getElementById('uecUnifiedRegForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('uRegSubmit');
      btn.disabled = true; btn.textContent = 'Creating account...';
      try {
        const email = document.getElementById('uRegEmail').value.trim();
        const res = await api('auth/register', {
          method: 'POST',
          body: {
            account_type: document.getElementById('uRegType').value,
            full_name: document.getElementById('uRegName').value.trim(),
            email,
            phone: document.getElementById('uRegPhone').value.trim(),
            organization: document.getElementById('uRegOrg').value.trim(),
            license_no: (document.getElementById('uRegLic')?.value || '').trim(),
            password: document.getElementById('uRegPass').value,
            security_question: document.getElementById('uRegSecQ')?.value || '',
            security_answer: (document.getElementById('uRegSecA')?.value || '').trim()
          }
        });
        if (res.token) setToken(res.token);
        if (res.user) {
          runtime.user = res.user;
          updateAuthHeaderUI();
          notifyListeners();
          closeLoginDrawer();
          showToast(`✓ Welcome, ${res.user.full_name}! Opening your dashboard…`);
          window.location.href = res.redirect ? String(res.redirect).replace(/\.html(\?|#|$)/i, '$1') : 'orders';
          return;
        }
        showMsg(res.message || 'Account created! You can now sign in.', false);
      } catch (err) {
        showMsg(err.message || 'Registration failed.', true);
      } finally {
        btn.disabled = false; btn.textContent = 'Create Verified Account & Open Dashboard →';
      }
    });

    document.getElementById('uFetchSecQBtn')?.addEventListener('click', async () => {
      const em = document.getElementById('uRecEmail')?.value.trim();
      if (!em) { showMsg('Enter your account email first.', true); return; }
      try {
        const r = await api('auth/security-question?email=' + encodeURIComponent(em));
        document.getElementById('uRecQuestionTxt').innerHTML = `<strong>Security Question:</strong> ${r.security_question}`;
        document.getElementById('uRecPinWrap').style.display = r.requires_recovery_pin ? 'block' : 'none';
        document.getElementById('uRecPin').required = Boolean(r.requires_recovery_pin);
        document.getElementById('uRecStep2').style.display = 'grid';
        showMsg('Security question loaded. Answer below to reset your password.', false);
      } catch (err) {
        showMsg(err.message || 'Could not load security question for this email.', true);
      }
    });

    document.getElementById('uecRecoverForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('uRecSubmit');
      btn.disabled = true; btn.textContent = 'Resetting...';
      try {
        const r = await api('auth/recover-password', {
          method: 'POST',
          body: {
            email: document.getElementById('uRecEmail').value.trim(),
            security_answer: document.getElementById('uRecAnswer').value.trim(),
            recovery_pin: document.getElementById('uRecPin').value.trim(),
            new_password: document.getElementById('uRecNewPass').value
          }
        });
        runtime.authTab = 'login';
        renderLoginDrawerBody();
        showMsg(r.message || 'Password reset! Sign in with your new password.', false);
      } catch (err) {
        showMsg(err.message || 'Recovery failed.', true);
      } finally {
        btn.disabled = false; btn.textContent = '🔐 Reset Password & Revoke Old Sessions →';
      }
    });
  }

  /* ---------- Crisp Vector Brand Social & Classic Mail Icons ---------- */
  const ICONS = {
    facebook: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z"/></svg>',
    instagram: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z"/></svg>',
    linkedin: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>',
    whatsapp: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.87L2 22l5.28-1.38A9.92 9.92 0 1 0 12.04 2Zm5.8 14.07c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.14.1-1.84-.12-.43-.13-.98-.32-1.69-.62-2.97-1.28-4.9-4.3-5.05-4.5-.15-.2-1.2-1.6-1.2-3.05s.76-2.16 1.03-2.46c.27-.3.59-.37.78-.37h.56c.18 0 .42-.07.66.5.24.59.83 2.04.9 2.19.08.15.13.32.03.52-.1.2-.15.32-.3.5-.14.17-.31.38-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.64-.08.17-.2.74-.86.94-1.15.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.5.22.57.34.07.13.07.72-.17 1.4Z"/></svg>',
    mailEnvelope: '<svg class="ico-svg-lg" style="width:20px;height:17px;border-radius:2px;" viewBox="4 8 56 48" fill="none" aria-hidden="true"><rect x="5.5" y="11" width="53" height="42" rx="3.2" fill="#F7F2E8" stroke="#C8BCA6" stroke-width="1.1"/><polygon points="5.5,11 12,11 9.5,14.5 5.5,14.5" fill="#D92323"/><polygon points="14,11 20.5,11 18,14.5 11.5,14.5" fill="#1B3B9B"/><polygon points="22.5,11 29,11 26.5,14.5 20,14.5" fill="#D92323"/><polygon points="31,11 37.5,11 35,14.5 28.5,14.5" fill="#1B3B9B"/><polygon points="39.5,11 46,11 43.5,14.5 37,14.5" fill="#D92323"/><polygon points="48,11 58.5,11 58.5,14.5 45.5,14.5" fill="#1B3B9B"/><rect x="8.8" y="14.5" width="46.4" height="35" rx="1" fill="#F5EFE2"/><rect x="11" y="17" width="14.2" height="7.4" rx="1.2" fill="#1B45A6"/><rect x="42.4" y="16.5" width="10" height="11" fill="#FFFFFF" stroke="#CFC6B4" stroke-width="0.8"/><rect x="43.6" y="17.7" width="7.6" height="8.6" fill="#82C7E6"/></svg>'
  };

  /* ---------- Mount Shared Header, Slide-Out Login, Cart & Clean Footer ---------- */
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
      { id: 'oems', href: 'oems', label: 'Keeler OEMs' },
      { id: 'shop', href: 'shop', label: 'Shop' },
      { id: 'team', href: 'team', label: 'Team' },
      { id: 'branches', href: 'branches', label: 'Branches' },
      { id: 'outreach', href: 'outreach', label: 'Outreach' },
      { id: 'contact', href: 'contact', label: 'Contact' }
    ];

    const headerHost = document.getElementById('uecHeaderHost');
    if (headerHost) {
      headerHost.innerHTML = `
        <header class="site-header ${isHeroDark ? '' : 'scrolled always-light'}" id="siteHeader">
          <div class="header-inner">
            <a href="./" class="brand" aria-label="${s.companyName} Home">
              <img src="${s.logoImg}" alt="${s.companyName} Emblem" class="brand-logo">
              <span class="brand-text-wrap">
                <span class="brand-name">${s.shortBrand}</span>
                <span class="brand-est">Est. ${s.estYear}</span>
              </span>
            </a>

            <nav class="nav-links" id="mainNav" aria-label="Main Navigation">
              ${navItems.map((n) => `<a href="${n.href}" class="${activePage === n.id ? 'active' : ''}">${n.label}</a>`).join('')}
              <div class="mobile-nav-extras">
                <button type="button" id="mobileLoginLink" class="btn btn-primary btn-sm btn-block" onclick="UEC.openLoginDrawer('login')">👤 Sign In / Create Account</button>
                <a href="vision-ai/download" class="btn btn-navy btn-sm btn-block">📱 Vision AI Mobile Suite (3 Apps)</a>
                <a href="book" class="btn btn-outline btn-sm btn-block">📅 Book Checkup / Equipment Demo</a>
                <a href="orders" class="btn btn-outline btn-sm btn-block">📦 Track My Orders &amp; Backorders</a>
                <a href="tel:+234${s.frontDeskPhone.replace(/\D/g, '').replace(/^0/, '')}" class="btn btn-outline btn-sm btn-block">☎ Front Desk: ${s.frontDeskPhone}</a>
              </div>
            </nav>

            <div class="header-actions">
              <select class="curr-select" id="headerCurrSelect" aria-label="Currency">
                <option value="USD" ${cur === 'USD' ? 'selected' : ''}>$ USD</option>
                <option value="GBP" ${cur === 'GBP' ? 'selected' : ''}>£ GBP</option>
                <option value="EUR" ${cur === 'EUR' ? 'selected' : ''}>€ EUR</option>
                <option value="CAD" ${cur === 'CAD' ? 'selected' : ''}>CA$ CAD</option>
                <option value="NGN" ${cur === 'NGN' ? 'selected' : ''}>₦ NGN</option>
              </select>
              <button type="button" class="cart-trigger" id="openCartBtn" aria-label="Open Cart">
                <span class="cart-ico"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="display:block;"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg></span>
                <span class="cart-badge" id="headerCartCount">0</span>
              </button>
              <button type="button" class="login-trigger-pill" id="openLoginBtn" aria-label="Sign In or Account">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <span class="auth-btn-lbl">Login</span>
              </button>
              <a href="book" class="nav-cta-pill">Book Visit</a>
              <button type="button" class="menu-toggle" id="mobileMenuBtn" aria-label="Toggle menu" aria-expanded="false">☰</button>
            </div>
          </div>
        </header>`;
    }

    const footerHost = document.getElementById('uecFooterHost');
    if (footerHost) {
      const cleanDial = (ph) => '+234' + ph.replace(/\D/g, '').replace(/^0/, '');
      footerHost.innerHTML = `
        <footer class="site-footer">
          <div class="footer-ambient-orb" aria-hidden="true"></div>
          <div class="wrap" style="position:relative; z-index:2;">
            <div class="footer-cta-deck">
              <div class="footer-cta-copy">
                <span class="footer-live-pill"><i class="live-pulse-dot"></i> Live Auto-Detected Currency · Worldwide DHL Export · 4 Flagship Clinical Hubs</span>
                <h3>Equipping Eye Hospitals Worldwide &amp; Protecting Your Family’s Vision.</h3>
                <p>Order authentic Keeler UK &amp; global ophthalmic instruments in your local currency via Bank Transfer, Regional/Global Cards, or Hospital LPO — or donate in USD via PayPal through Unique Sight &amp; Hope Foundation.</p>
              </div>
              <div class="footer-cta-actions">
                <a href="outreach#sight-hope-foundation" class="btn btn-primary btn-flash">❤️ Donate Free Eye Care →</a>
                <a href="vision-ai/download" class="btn btn-white-glow">📱 Vision AI Suite</a>
                <a href="https://wa.me/${s.whatsappNumber}?text=${encodeURIComponent(`Hello ${s.companyName}, I would like assistance from your Global Concierge & Victoria Island HQ desk.`)}" target="_blank" rel="noopener" class="btn btn-glass-light">${ICONS.whatsapp} WhatsApp Desk</a>
              </div>
            </div>

            <div class="footer-bento-grid">
              <div class="footer-brand-card">
                <div class="footer-brand-lockup">
                  <img src="${s.logoImg}" alt="${s.companyName}" class="footer-brand-logo">
                  <div>
                    <strong class="footer-brand-title">${s.companyName}</strong>
                    <span class="footer-brand-sub">${s.subTagline} · Est. ${s.estYear}</span>
                  </div>
                </div>
                <p class="footer-brand-desc">
                  Nearly four decades of authentic British, German, US, Finnish &amp; Japanese ophthalmic engineering—major authorized distributor for <strong>Keeler (UK)</strong> with 4 Lagos clinical branches, certified biomedical repairs, and luxury eyewear dispensing.
                </p>
                <div class="footer-md-badge">
                  <span>Managing Director</span>
                  <strong>${s.mdName}</strong>
                </div>
                <div class="footer-socials">
                  <a href="${s.facebookUrl}" target="_blank" rel="noopener" class="footer-social-pill">${ICONS.facebook}<span>Facebook</span></a>
                  <a href="${s.instagramUrl}" target="_blank" rel="noopener" class="footer-social-pill">${ICONS.instagram}<span>Instagram</span></a>
                  <a href="${s.linkedinUrl}" target="_blank" rel="noopener" class="footer-social-pill">${ICONS.linkedin}<span>LinkedIn</span></a>
                </div>
              </div>

              <div class="footer-col">
                <h4>Shop &amp; Commerce</h4>
                <ul>
                  <li><a href="shop">Live Ophthalmic Inventory</a></li>
                  <li><a href="./#framesRackSection">Optical Boutique Frames Rack</a></li>
                  <li><a href="oems">Keeler &amp; Global Partner OEMs</a></li>
                  <li><a href="./#hmoPartnersSection">49 Accredited HMOs Accepted</a></li>
                  <li><a href="orders">Track Orders &amp; Backorders</a></li>
                  <li><a href="checkout">Secure Multi-Gateway Checkout</a></li>
                </ul>
              </div>

              <div class="footer-col">
                <h4>Company &amp; Clinical</h4>
                <ul>
                  <li><a href="./">Flagship Home</a></li>
                  <li><a href="team">MD, Staffs &amp; Advanced Directory</a></li>
                  <li><a href="about">Heritage Since ${s.estYear} &amp; Repairs</a></li>
                  <li><a href="branches">4 Lagos Branches &amp; Logistics</a></li>
                  <li><a href="outreach#sight-hope-foundation" style="color:#fda4af; font-weight:800;">❤️ Unique Sight &amp; Hope Foundation (Donate)</a></li>
                  <li><a href="outreach">Community CSR Outreach</a></li>
                  <li><a href="vision-ai/download">Vision AI Mobile Suite (Android/iOS)</a></li>
                  <li><a href="book">Calendar Eye Checkup Booking</a></li>
                  <li><a href="contact">Direct Contact &amp; FAQs</a></li>
                </ul>
              </div>

              <div class="footer-hq-card">
                <div class="footer-hq-eyebrow">★ FLAGSHIP HEADQUARTERS</div>
                <p class="footer-hq-addr">${s.hqAddress}</p>
                <div class="footer-hq-hours">
                  <div><span>Mon – Fri</span><strong>${s.hoursWeekday}</strong></div>
                  <div><span>Saturday</span><strong>${s.hoursSaturday}</strong></div>
                </div>
                <div class="footer-hq-phones">
                  ${s.contactDirectory.map((entry) => `<a href="tel:${cleanDial(entry.phone)}" class="footer-phone-chip ${entry.primary ? 'primary' : ''}" title="${entry.label}: ${entry.phone}"><span>☎ ${entry.label}</span><strong>${entry.phone}</strong></a>`).join('')}
                </div>
                <div class="footer-hq-links">
                  <a href="mailto:${s.email}">${ICONS.mailEnvelope}<span>${s.email}</span></a>
                  <a href="${s.mapsUrl}" target="_blank" rel="noopener" style="color:#7dd3fc;">📍 Google Maps Directions ↗</a>
                </div>
              </div>
            </div>

            <div class="footer-trust-ribbon">
              <span class="trust-label">Verified Local &amp; Global Payments · Clinical Standards</span>
              <div class="trust-pills" style="align-items:center;">
                <span class="trust-pill ng">Fidelity Bank NIBSS · Paystack · Flutterwave</span>
                <span class="trust-pill trust-pill-brand"><img src="media/brand/visa.svg" alt="Visa" style="height:18px;width:auto;display:block;border-radius:3px;"></span>
                <span class="trust-pill trust-pill-brand"><img src="media/brand/mastercard.svg" alt="Mastercard" style="height:18px;width:auto;display:block;border-radius:3px;"></span>
                <span class="trust-pill trust-pill-brand"><img src="media/brand/apple_pay.svg" alt="Apple Pay" style="height:18px;width:auto;display:block;border-radius:3px;"></span>
                <span class="trust-pill trust-pill-brand"><img src="media/brand/google_pay.svg" alt="Google Pay" style="height:18px;width:auto;display:block;border-radius:3px;"></span>
                <span class="trust-pill trust-pill-paypal" title="PayPal — Default for Global Donations & Accepted Worldwide">
                  <img src="media/brand/paypal-full.svg" alt="PayPal" style="height:17px;width:auto;display:block;">
                </span>
                <span class="trust-pill">SWIFT Intl Wire</span>
                <span class="trust-pill ng">49 Accredited HMOs</span>
                <span class="trust-pill oem">★ Keeler UK Authorized</span>
              </div>
            </div>

            <!-- Zero Admin Link in Footer — Clean Unified Customer / Partner / Agent Account Portal -->
            <div class="footer-bottom">
              <div class="footer-legal">
                <span>© ${s.estYear}–2026 <strong>${s.companyName}</strong>. All rights reserved.</span>
                <span class="footer-dot">·</span>
                <span>Google Rating ★ ${s.ratingText}</span>
                <span class="footer-dot">·</span>
                <span>Engineered by <strong>Nosakhare Alex Usiomoifo (Sir A)</strong></span>
              </div>
              <div class="footer-bottom-actions">
                <a href="orders" class="sira-credit">📦 Track Orders</a>
                <button type="button" class="sira-credit" style="cursor:pointer;" onclick="UEC.openLoginDrawer('login')">👤 Account Portal (Customers · Partners · Agents)</button>
                <button type="button" class="sira-credit" style="cursor:pointer;" onclick="window.SiraWelcomeCookie && window.SiraWelcomeCookie.openCookieSettings()">🛡️ Cookie Preferences</button>
                <a href="https://discointrade.github.io/siraOS/founder/" target="_blank" rel="noopener" class="sira-credit">✦ Sir A Studios</a>
              </div>
            </div>
          </div>
        </footer>`;
    }

    // Unified Slide-Out Account Login Drawer + Backorder Cart Drawer + WhatsApp Concierge
    if (!document.getElementById('uecAuthDrawer')) {
      const overlayRoot = document.createElement('div');
      const waMarkup = opts.hideFab ? '' : `
        <button type="button" id="uecAiFab" aria-label="Open Unique Eye AI Concierge" style="position:fixed;right:20px;bottom:78px;z-index:940;display:inline-flex;align-items:center;gap:8px;padding:11px 16px;border-radius:999px;border:1px solid rgba(125,211,252,0.45);background:linear-gradient(135deg,#0848a0 0%,#126fac 62%,#00a27c 100%);color:#fff;font-weight:800;font-size:0.82rem;cursor:pointer;box-shadow:0 14px 34px rgba(4,13,36,0.36);">
          <span>🧠</span><span>AI Advisor</span>
        </button>
        <div id="uecAiPanel" style="display:none;position:fixed;right:20px;bottom:132px;z-index:960;width:min(380px,calc(100% - 28px));max-height:72vh;background:#07122b;color:#fff;border:1px solid rgba(125,211,252,0.34);border-radius:22px;box-shadow:0 28px 70px rgba(4,13,36,0.55);overflow:hidden;flex-direction:column;">
          <div style="padding:14px 16px;background:linear-gradient(135deg,#040d24,#122b68);display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.12);">
            <div><strong style="font-size:0.92rem;display:block;">🧠 Unique Eye AI Concierge</strong><small style="color:#93c5fd;font-size:0.72rem;">Live 82-Item Catalog · Clinical &amp; LPO Assistant</small></div>
            <button type="button" id="uecAiClose" style="background:rgba(255,255,255,0.12);border:0;color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-weight:800;">✕</button>
          </div>
          <div id="uecAiChatLog" style="padding:14px;overflow-y:auto;flex:1;display:grid;gap:10px;font-size:0.83rem;line-height:1.5;max-height:340px;">
            <div style="background:rgba(255,255,255,0.08);border-radius:14px;padding:10px 12px;color:#e2eeff;">Hello! Ask me to recommend Keeler/iCare/Zeiss equipment, check live stock or backorder timelines, or guide you to the closest Lagos clinic branch.</div>
          </div>
          <form id="uecAiChatForm" style="display:flex;gap:8px;padding:10px 12px;background:#040b1d;border-top:1px solid rgba(255,255,255,0.10);">
            <input id="uecAiChatInput" type="text" required placeholder="Ask about equipment, prices, eye exams…" style="flex:1;min-width:0;padding:9px 12px;border-radius:999px;border:1px solid rgba(148,194,255,0.3);background:rgba(255,255,255,0.08);color:#fff;font-size:0.82rem;">
            <button type="submit" id="uecAiChatSend" class="btn btn-primary btn-sm" style="padding:8px 14px;">Send</button>
          </form>
        </div>
        <a class="wa-fab" href="https://wa.me/${s.whatsappNumber}?text=${encodeURIComponent(`Hello ${s.companyName}, I visited your online platform and would like assistance.`)}" target="_blank" rel="noopener" aria-label="Chat with Unique Eye Centre on WhatsApp">
          <i class="live-pulse-dot"></i><span>${ICONS.whatsapp} WhatsApp</span>
        </a>`;
      overlayRoot.innerHTML = `${waMarkup}
        <div class="drawer-backdrop" id="uecAuthBackdrop"></div>
        <aside class="auth-drawer" id="uecAuthDrawer" aria-label="Account Sign In and Registration">
          <div class="drawer-head">
            <div>
              <h3>👤 Unique Eye Account Portal</h3>
              <small>Customers · 3rd-Party Partner Clinics · Sub-Agents</small>
            </div>
            <button type="button" class="icon-close" id="closeAuthBtn" aria-label="Close Account Drawer">✕</button>
          </div>
          <div class="auth-drawer-body" id="uecAuthBody"></div>
        </aside>

        <div class="drawer-backdrop" id="cartBackdrop"></div>
        <aside class="cart-drawer" id="cartDrawer" aria-label="Order & Backorder Cart">
          <div class="drawer-head">
            <div>
              <h3>🛒 Cart Preview &amp; Backorders</h3>
              <small>Live Cloudflare Edge Stock · Out-of-Stock Backorders Enabled</small>
            </div>
            <button type="button" class="icon-close" id="closeCartBtn" aria-label="Close Cart">✕</button>
          </div>
          <div id="cartBackorderNotice" style="display:none;padding:10px 16px;background:#fef3c7;color:#92400e;font-size:0.78rem;font-weight:800;border-bottom:1px solid #fde68a;">
            ⏳ One or more items include Backorder quantities — delivery lead times are guaranteed on your invoice.
          </div>
          <div class="drawer-items" id="cartItemsList"></div>
          <div class="drawer-foot">
            <div class="summary-row"><span>Items Subtotal</span><strong id="cartSubtotal">$0.00</strong></div>
            <div class="summary-row total"><span>Estimated Total</span><span id="cartTotal">$0.00</span></div>
            <div style="display:grid;gap:8px;">
              <a href="checkout" class="btn btn-primary btn-flash btn-block" style="text-align:center;">🔒 Proceed to Secure Checkout →</a>
              <a href="cart" class="btn btn-navy btn-sm btn-block">🔍 Review Cart &amp; AI Bundle Check →</a>
              <a href="orders" class="btn btn-outline btn-sm btn-block">📦 Account Dashboard &amp; Orders</a>
            </div>
          </div>
        </aside>`;
      document.body.appendChild(overlayRoot);
    }

    // Bind Controls
    document.getElementById('headerCurrSelect')?.addEventListener('change', (e) => {
      setCurrency(e.target.value);
      refreshCartUI();
      showToast(`Currency updated to ${e.target.value}`);
    });
    document.getElementById('openCartBtn')?.addEventListener('click', openCartSheet);
    document.getElementById('closeCartBtn')?.addEventListener('click', closeCartSheet);
    document.getElementById('cartBackdrop')?.addEventListener('click', closeCartSheet);

    document.getElementById('openLoginBtn')?.addEventListener('click', () => openLoginDrawer('login'));
    document.getElementById('closeAuthBtn')?.addEventListener('click', closeLoginDrawer);
    document.getElementById('uecAuthBackdrop')?.addEventListener('click', closeLoginDrawer);

    // Wire Global AI Concierge Widget
    const aiPanel = document.getElementById('uecAiPanel');
    document.getElementById('uecAiFab')?.addEventListener('click', () => {
      if (!aiPanel) return;
      aiPanel.style.display = aiPanel.style.display === 'flex' ? 'none' : 'flex';
    });
    document.getElementById('uecAiClose')?.addEventListener('click', () => { if (aiPanel) aiPanel.style.display = 'none'; });
    document.getElementById('uecAiChatForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const inp = document.getElementById('uecAiChatInput');
      const log = document.getElementById('uecAiChatLog');
      const btn = document.getElementById('uecAiChatSend');
      const q = (inp?.value || '').trim();
      if (!q || !log) return;
      inp.value = '';
      log.innerHTML += `<div style="background:#1e3a8a;border-radius:14px;padding:9px 12px;margin-left:24px;color:#fff;">${q.replace(/</g,'&lt;')}</div>`;
      const pendingId = 'ai_' + Date.now();
      log.innerHTML += `<div id="${pendingId}" style="background:rgba(255,255,255,0.08);border-radius:14px;padding:10px 12px;color:#93c5fd;">🧠 Checking live catalog &amp; clinical data…</div>`;
      log.scrollTop = log.scrollHeight;
      btn.disabled = true;
      try {
        const res = await api('ai/assist', { method: 'POST', body: { mode: 'concierge', query: q } });
        const recs = (res.recommended || []).slice(0, 2).map((r) => `
          <a href="product?id=${r.id}&sku=${encodeURIComponent(r.sku)}" style="display:flex;gap:8px;align-items:center;margin-top:8px;padding:7px 9px;border-radius:12px;background:rgba(255,255,255,0.10);color:#fff;text-decoration:none;border:1px solid rgba(125,211,252,0.25);">
            <img src="${resolveProductImage(r.image_url, r.description, r.brand, r.category, r.sku)}" style="width:38px;height:38px;object-fit:contain;background:#fff;border-radius:8px;padding:2px;">
            <span style="min-width:0;flex:1;"><strong style="display:block;font-size:0.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.description}</strong><small style="color:#fde68a;">${formatMoney(r.unit_price)} · View Product →</small></span>
          </a>`).join('');
        const target = document.getElementById(pendingId);
        if (target) target.innerHTML = `<div style="white-space:pre-wrap;color:#e2eeff;">${(res.answer || '').replace(/</g,'&lt;')}</div>${recs}`;
      } catch (err) {
        const target = document.getElementById(pendingId);
        if (target) target.textContent = 'AI advisor unavailable right now. Call 0805 619 9083 or browse our Live Shop.';
      } finally {
        btn.disabled = false;
        log.scrollTop = log.scrollHeight;
      }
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
        closeCartSheet();
        closeLoginDrawer();
        window.closeMobileMenu();
        document.querySelectorAll('.modal-wrap.open').forEach((m) => m.classList.remove('open'));
      }
    });

    // Auto-handle clickable verification link from email (?verify_email=...&verify_token=...)
    const params = new URLSearchParams(window.location.search);
    if (params.get('verify_email') && params.get('verify_token')) {
      api('auth/verify-email', {
        method: 'POST',
        body: { email: params.get('verify_email'), verify_token: params.get('verify_token') }
      }).then((res) => {
        if (res.token) setToken(res.token);
        if (res.user) runtime.user = res.user;
        updateAuthHeaderUI();
        showToast('✓ Email verified! Your account is now active.');
      }).catch((err) => {
        runtime.pendingVerifyEmail = params.get('verify_email');
        openLoginDrawer('verify');
        showToast(err.message || 'Verification link expired — enter code or resend.', true);
      });
    }

    updateAuthHeaderUI();
    refreshCartUI();
    initMotionAndReveals(isHeroDark);
  }

  function initMotionAndReveals(isHeroDark) {
    const header = document.getElementById('siteHeader');
    const progress = document.getElementById('scrollProgress');
    const revealNow = () => {
      const vh = window.innerHeight || 900;
      document.querySelectorAll('[data-reveal]:not(.in)').forEach((el) => {
        if (el.getBoundingClientRect().top < vh * 1.35) el.classList.add('in');
      });
    };
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
    setTimeout(revealNow, 300);
    setTimeout(revealNow, 1000);
    setTimeout(() => document.querySelectorAll('[data-reveal]:not(.in)').forEach((el) => { if (el.getBoundingClientRect().top < (window.innerHeight || 900) * 1.8) el.classList.add('in'); }), 1800);
    if ('IntersectionObserver' in window && revealEls.length) {
      document.documentElement.classList.add('js-reveal-ready');
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); obs.unobserve(en.target); } });
      }, { threshold: 0.01, rootMargin: '100px 0px 100px 0px' });
      revealEls.forEach((el) => obs.observe(el));
      revealNow();
    } else {
      revealEls.forEach((el) => el.classList.add('in'));
    }

    let ticking = false;
    function onFrame() {
      const sy = window.scrollY || 0;
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progress) progress.style.transform = `scaleX(${Math.min(1, sy / maxS)})`;
      if (header && isHeroDark) header.classList.toggle('scrolled', sy > 56);
      revealNow();
      ticking = false;
    }
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }, { passive: true });
    onFrame();
  }

  window.UEC = {
    API_BASE,
    ICONS,
    SITE_CONFIG,
    OFFICIAL_4_BRANCHES,
    ACCREDITED_HMOS,
    CURRENCY_RATES,
    CAT_LABELS,
    ready: readyPromise,
    api,
    refreshBootstrap,
    getPaymentConfig: () => runtime.paymentConfig || null,
    refreshPaymentConfig,
    loadData: getSnapshot,
    onChange(fn) { runtime.listeners.add(fn); },
    getUser: () => runtime.user,
    getProducts: () => runtime.inventory,
    getDepartments: () => runtime.departments || [],
    getToken,
    setToken,
    getCurrency,
    setCurrency,
    getDetectedGeo,
    getVisitorLocalCurrency,
    geoReady,
    formatMoney,
    showToast,
    generateProductImageDataUri,
    resolveAutoProductPhotoUrl,
    resolveProductImage,
    addToCart,
    updateCartQty,
    setCartQty,
    removeFromCart,
    clearCart,
    getCartDetails,
    getCartDetailed,
    refreshCartUI,
    openCartSheet,
    closeCartSheet,
    openLoginDrawer,
    closeLoginDrawer,
    buildCalendarLinks,
    downloadIcs,
    mountShell
  };

  // Load Welcome Preloader & Luxury Cookie Consent from local self-contained asset (skip when embedded in SiraHost Control Panel!)
  const isSiraHostEmbed = /[?&]embed=sirahost/i.test(window.location.search || '');
  if (!isSiraHostEmbed && !document.getElementById('siraWelcomeCookieScript')) {
    const sws = document.createElement('script');
    sws.id = 'siraWelcomeCookieScript';
    sws.src = 'vision-ai/vision-welcome-cookie.js?v=2.1';
    sws.defer = true;
    document.head.appendChild(sws);
  }
})();

/* Sir A Sovereign Anti-Clone Shield Auto-Loader (applies automatically to every future update) */
(function(){try{if(window.__SIRA_SHIELD__||document.querySelector('script[src*="sira-shield.js"]'))return;var cs=document.currentScript,u='sira-shield.js?v=2.0';if(cs&&cs.src){try{u=new URL('sira-shield.js?v=2.0',cs.src).href;}catch(e){}}var s=document.createElement('script');s.src=u;s.async=false;(document.head||document.documentElement).appendChild(s);}catch(e){}})();
