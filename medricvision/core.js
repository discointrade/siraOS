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

  const CURRENCY_RATES = {
    NGN: { symbol: '₦', rate: 1, label: 'NGN (₦)' },
    USD: { symbol: '$', rate: 1 / 1540, label: 'USD ($)' },
    GBP: { symbol: '£', rate: 1 / 1960, label: 'GBP (£)' },
    EUR: { symbol: '€', rate: 1 / 1680, label: 'EUR (€)' }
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

  /* ── Crisp Vector Brand Social & Classic Envelope Icons ────────────────── */
  const ICONS = {
    facebook: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z"/></svg>',
    instagram: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z"/></svg>',
    linkedin: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>',
    whatsapp: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.87L2 22l5.28-1.38A9.92 9.92 0 1 0 12.04 2Zm5.8 14.07c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.14.1-1.84-.12-.43-.13-.98-.32-1.69-.62-2.97-1.28-4.9-4.3-5.05-4.5-.15-.2-1.2-1.6-1.2-3.05s.76-2.16 1.03-2.46c.27-.3.59-.37.78-.37h.56c.18 0 .42-.07.66.5.24.59.83 2.04.9 2.19.08.15.13.32.03.52-.1.2-.15.32-.3.5-.14.17-.31.38-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.64-.08.17-.2.74-.86.94-1.15.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.5.22.57.34.07.13.07.72-.17 1.4Z"/></svg>',
    mailEnvelope: '<svg class="ico-svg-lg" style="width:20px;height:17px;border-radius:2px;" viewBox="4 8 56 48" fill="none" aria-hidden="true"><rect x="5.5" y="11" width="53" height="42" rx="3.2" fill="#F0F9FC" stroke="#99D6E4" stroke-width="1.1"/><polygon points="5.5,11 12,11 9.5,14.5 5.5,14.5" fill="#00B4CC"/><polygon points="14,11 20.5,11 18,14.5 11.5,14.5" fill="#1E78E8"/><polygon points="22.5,11 29,11 26.5,14.5 20,14.5" fill="#00B4CC"/><polygon points="31,11 37.5,11 35,14.5 28.5,14.5" fill="#1E78E8"/><polygon points="39.5,11 46,11 43.5,14.5 37,14.5" fill="#00B4CC"/><polygon points="48,11 58.5,11 58.5,14.5 45.5,14.5" fill="#1E78E8"/><rect x="8.8" y="14.5" width="46.4" height="35" rx="1" fill="#F8FDFF"/><rect x="11" y="17" width="14.2" height="7.4" rx="1.2" fill="#1E78E8"/><rect x="42.4" y="16.5" width="10" height="11" fill="#FFFFFF" stroke="#B6DCE8" stroke-width="0.8"/><rect x="43.6" y="17.7" width="7.6" height="8.6" fill="#00B4CC"/></svg>'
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

  /* ── Currency & Money Formatting ───────────────────────────────────────── */
  function getCurrency() {
    const c = lsGet('currency', 'NGN');
    return CURRENCY_RATES[c] ? c : 'NGN';
  }
  function setCurrency(code) {
    if (!CURRENCY_RATES[code]) return;
    lsSet('currency', code);
    const sel = document.getElementById('headerCurrSelect');
    if (sel) sel.value = code;
    global.dispatchEvent(new CustomEvent('clinic:currency-change', { detail: code }));
    renderCartDrawer();
  }
  function formatMoney(amountNgn, currCode) {
    const code = currCode || getCurrency();
    const cfg = CURRENCY_RATES[code] || CURRENCY_RATES.NGN;
    const val = Number(amountNgn || 0) * cfg.rate;
    const decimals = code === 'NGN' ? 0 : 2;
    return cfg.symbol + val.toLocaleString('en-NG', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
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

  /* ── Online Sight-Restoration & Free Eye Care Donation Engine ──────────── */
  function getDonations() { return lsGet('donations', []); }

  function computeImpactBreakdown(amountNgn) {
    const amt = Math.max(0, Number(amountNgn || 0));
    const surgeries = Math.floor(amt / 120000);
    const glaucomaWorkups = Math.floor(amt / 45000);
    const glasses = Math.floor(amt / 15000);
    const screenings = Math.max(1, Math.floor(amt / 5000));
    let headline = '';
    if (amt >= 500000) {
      headline = `Co-sponsors a full First-Friday Community Eye Camp (${screenings}+ patients screened) OR funds ${surgeries} complete sight-restoring cataract surgeries!`;
    } else if (surgeries >= 1) {
      headline = `Funds ${surgeries} complete Cataract Surgery (SICS + Foldable IOL) OR ${glasses} pairs of prescription glasses OR ${screenings} free community eye screenings!`;
    } else if (glaucomaWorkups >= 1) {
      headline = `Funds ${glaucomaWorkups} Glaucoma OCT + Drops Protection Package${glaucomaWorkups > 1 ? 's' : ''} OR ${glasses} pairs of prescription glasses OR ${screenings} free eye screenings!`;
    } else if (glasses >= 1) {
      headline = `Gifts ${glasses} pair${glasses > 1 ? 's' : ''} of custom prescription glasses & eye drops OR funds ${screenings} free First-Friday eye screenings!`;
    } else {
      headline = `Directly supports ${screenings} free community eye screening${screenings > 1 ? 's' : ''} & preventive blindness care in Lagos!`;
    }
    return { amountNgn: amt, surgeries, glaucomaWorkups, glasses, screenings, headline };
  }

  function getDonationStats() {
    const cfg = T.donationConfig || {};
    const list = getDonations();
    const sessionRaised = list.reduce((s, d) => s + Number(d.amount_ngn || 0), 0);
    const raisedNgn = Number(cfg.baselineRaisedNgn || 2180000) + sessionRaised;
    const goalNgn = Number(cfg.monthlyGoalNgn || 3500000);
    const pct = Math.min(100, Math.round((raisedNgn / Math.max(1, goalNgn)) * 100));
    const extraScreenings = list.reduce((s, d) => s + Math.floor(Number(d.amount_ngn || 0) / 5000), 0);
    const extraGlasses = list.reduce((s, d) => s + Math.floor(Number(d.amount_ngn || 0) / 15000), 0);
    const extraSurgeries = list.reduce((s, d) => s + Math.floor(Number(d.amount_ngn || 0) / 120000), 0);
    return {
      raisedNgn,
      goalNgn,
      pct,
      donorCount: 184 + list.length,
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
    const amtNgn = Math.max(1000, Number(payload.amount_ngn || 15000));
    const impact = computeImpactBreakdown(amtNgn);
    const verifyHash = await computeSha256Short(`${ref}|${amtNgn}|${payload.email || ''}|${SITE_CONFIG.tenantId}`);
    const rec = {
      donation_ref: ref,
      verify_hash: verifyHash,
      created_at: new Date().toISOString(),
      donor_name: payload.anonymous ? 'Anonymous Sight Guardian' : (payload.donor_name || 'Compassionate Supporter'),
      donor_legal_name: payload.donor_name || 'Supporter',
      organization: payload.organization || '',
      email: payload.email || '',
      phone: payload.phone || '',
      amount_ngn: amtNgn,
      currency: payload.currency || getCurrency(),
      frequency: payload.frequency || 'once',
      tier_label: payload.tier_label || 'Sight-Restoration Sponsorship',
      dedication: payload.dedication || '',
      anonymous: Boolean(payload.anonymous),
      csr_certificate: Boolean(payload.csr_certificate),
      payment_rail: payload.payment_rail || 'Paystack NG (Cards / Transfer / USSD)',
      transfer_ref: payload.transfer_ref || '',
      status: payload.payment_rail && payload.payment_rail.includes('Bank Transfer') ? 'Pledged · Awaiting Transfer Verification' : 'Verified · Allocated to Free Eye Care Fund',
      impact_summary: impact.headline
    };
    const all = getDonations();
    all.unshift(rec);
    lsSet('donations', all);
    notifyChange();
    global.dispatchEvent(new CustomEvent('clinic:donation-change', { detail: rec }));
    return rec;
  }

  /* ── Smart Clinical AI Advisor (MedricVision Lekki Tuned) ──────────────── */
  function askAiConcierge(query) {
    const q = String(query || '').toLowerCase();
    if (/donat|charit|sponsor|free eye|less privileg|first friday|outreach|poor|blind/.test(q)) {
      return `MedricVision hosts FREE Community Eye Screenings on the FIRST FRIDAY of every month and operates the MedricVision Sight-Restoration Fund. You can sponsor 1 free screening (₦5,000), custom prescription glasses (₦15,000), a glaucoma OCT + drops kit (₦45,000), or a full cataract surgery (₦120,000) online on our Outreach & Donation page!`;
    }
    if (/glaucoma|oct|cvf|visual field|pachymetry|gonioscopy|pressure|iop|optic nerve/.test(q)) {
      return `Our Lekki Diagnostic Unit performs complete computerized glaucoma workups—Optical Coherence Tomography (OCT), Central Visual Field Analysis (CVF), Corneal Pachymetry, and Gonioscopy—plus medical & surgical glaucoma care (Trabeculectomy). Book the Complete Glaucoma Workup (₦68,000) or call 0706 831 1670.`;
    }
    if (/cataract|sics|iol|surgery|vitreo|retina|pterygium|eyelid|plastic|emergenc|trauma|chemical/.test(q)) {
      return `Under Consultant Ophthalmologist & Medical Director Dr. Loretta O. Ekechukwu, MedricVision delivers Small Incision Cataract Surgery (SICS + IOL), Trabeculectomy, Vitreoretinal care, Pterygium excision with conjunctival autograft, Ophthalmic Plastic Surgery, and emergency trauma/chemical eye care. Call our clinical line: 0803 474 9972.`;
    }
    if (/frame|glass|optical|contact lens|sunglass|lens|optometr|kids|child|amblyopia/.test(q)) {
      return `MedricVision’s Lekki Optical Boutique dispenses titanium rimless frames, acetate couture frames, polarized UV400 sunglasses, Blue-Shield digital lenses, progressive varifocals, and clinical contact lens fittings—plus Paediatric Eye Care & Amblyopia management. Browse our Illuminated Optical Frames Rack or book a free fitting!`;
    }
    if (/hmo|insurance|hygeia|bastion|axa|reliance|leadway|tht|clearline/.test(q)) {
      return `MedricVision accepts over 32 accredited HMOs (including Hygeia HMO, Bastion Health, AXA Mansard, Reliance, Leadway, THT, Avon, Clearline & more). Please confirm your specific HMO plan tier before booking by calling 0705 565 9622 or clicking your HMO on our homepage.`;
    }
    if (/hour|open|time|saturday|sunday|where|location|address|lekki|osapa|agungi|circle mall|triangle/.test(q)) {
      return `Visit MedricVision at ${SITE_CONFIG.address}. Opening Hours: Monday–Friday 9:00 AM – 5:00 PM · Saturday 10:00 AM – 3:00 PM · Sunday Closed. Direct lines: 0705 565 9622 · 0706 831 1670 · 0803 474 9972.`;
    }
    return `Welcome to ${SITE_CONFIG.companyName} (${SITE_CONFIG.tagline}) at G06–08 Triangle Business Place (Beside Circle Mall), 58 Lekki-Epe Expressway, Lekki, Lagos. Ask me about OCT/CVF/Pachymetry glaucoma workups, cataract/vitreoretinal surgery, 32+ HMOs, optical frames, First-Friday free screenings, or sponsoring free eye care for the less privileged!`;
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
      { id: 'shop', href: 'shop', label: 'Optical & Care' },
      { id: 'team', href: 'team', label: 'Team' },
      { id: 'branches', href: 'branches', label: 'Lekki Clinic' },
      { id: 'outreach', href: 'outreach', label: 'Outreach & Donate' },
      { id: 'contact', href: 'contact', label: 'Contact' }
    ];

    const headerHost = document.getElementById('clinicHeaderHost');
    if (headerHost) {
      headerHost.innerHTML = `
        <header class="site-header ${isHeroDark ? '' : 'scrolled always-light'}" id="siteHeader">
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
                <button type="button" class="btn btn-primary btn-sm btn-block" onclick="CLINIC.openLoginDrawer()">👤 Sign In / Patient Portal</button>
                <a href="outreach#donate-sight" class="btn btn-navy btn-sm btn-block">💝 Sponsor Free Eye Care (Donate)</a>
                <a href="vision-ai/download" class="btn btn-outline btn-sm btn-block">📱 ${s.shortBrand} Vision AI Suite (3 Apps)</a>
                <a href="book" class="btn btn-outline btn-sm btn-block">📅 Book Lekki Eye Appointment</a>
                <a href="orders" class="btn btn-outline btn-sm btn-block">📦 Track Orders &amp; Donations</a>
                <a href="tel:+234${s.primaryPhone.replace(/\D/g, '').replace(/^0/, '')}" class="btn btn-outline btn-sm btn-block">☎ Call: ${s.primaryPhone}</a>
              </div>
            </nav>

            <div class="header-actions">
              <select class="curr-select" id="headerCurrSelect" aria-label="Currency">
                <option value="NGN" ${cur === 'NGN' ? 'selected' : ''}>₦ NGN</option>
                <option value="USD" ${cur === 'USD' ? 'selected' : ''}>$ USD</option>
                <option value="GBP" ${cur === 'GBP' ? 'selected' : ''}>£ GBP</option>
                <option value="EUR" ${cur === 'EUR' ? 'selected' : ''}>€ EUR</option>
              </select>
              <button type="button" class="cart-trigger" id="openCartBtn" aria-label="Open Cart">
                <span>🛒</span>
                <span class="cart-badge" id="headerCartCount">0</span>
              </button>
              <button type="button" class="login-trigger-pill" id="openLoginBtn" aria-label="Account Sign In">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <span class="auth-btn-lbl">Login</span>
              </button>
              <a href="book" class="nav-cta-pill">Book Visit</a>
              <button type="button" class="menu-toggle" id="mobileMenuBtn" aria-label="Toggle menu" aria-expanded="false">☰</button>
            </div>
          </div>
        </header>`;
    }

    const footerHost = document.getElementById('clinicFooterHost');
    if (footerHost) {
      const cleanDial = (ph) => '+234' + ph.replace(/\D/g, '').replace(/^0/, '');
      footerHost.innerHTML = `
        <footer class="site-footer">
          <div class="footer-ambient-orb" aria-hidden="true"></div>
          <div class="wrap" style="position:relative; z-index:2;">
            <div class="footer-cta-deck">
              <div class="footer-cta-copy">
                <span class="footer-live-pill"><i class="live-pulse-dot"></i> G06–08 Triangle Business Place (Beside Circle Mall), Osapa London, Lekki · 32+ HMOs</span>
                <h3>Redefining Eye Care Delivery &amp; Preventing Avoidable Blindness in Lagos.</h3>
                <p>Schedule a computerized OCT &amp; glaucoma workup, cataract or vitreoretinal surgical consultation, bespoke optical frame fitting—or sponsor free eye care for the less privileged.</p>
              </div>
              <div class="footer-cta-actions">
                <a href="outreach#donate-sight" class="btn btn-white-glow btn-flash">💝 Donate to Free Eye Care →</a>
                <a href="vision-ai/download" class="btn btn-glass-light">📱 Vision AI Suite (3 Apps)</a>
                <a href="https://wa.me/${s.whatsappNumber}?text=${encodeURIComponent(`Hello ${s.companyName}, I would like to book an appointment or inquire about eye care services in Lekki.`)}" target="_blank" rel="noopener" class="btn btn-primary">${ICONS.whatsapp} WhatsApp Clinic</a>
              </div>
            </div>

            <div class="footer-bento-grid">
              <div class="footer-brand-card">
                <div class="footer-brand-lockup">
                  <img src="${s.logoImg}" alt="${s.companyName}" class="footer-brand-logo" style="background:#ffffff; padding:5px 10px; border-radius:10px; height:38px; width:auto; max-width:165px;">
                </div>
                <p class="footer-brand-desc" style="margin-top:10px;">
                  <strong>${s.legalName}</strong> — delivering personalized medical and surgical ophthalmology, computerized OCT / CVF / pachymetry diagnostics, optometry, luxury optical dispensing, and monthly First-Friday free community screenings in Lekki, Lagos.
                </p>
                <div class="footer-md-badge">
                  <span>Medical Director &amp; Consultant Ophthalmologist</span>
                  <strong>${s.mdName}</strong>
                </div>
                <div class="footer-socials">
                  <a href="${s.socials.facebook}" target="_blank" rel="noopener" class="footer-social-pill">${ICONS.facebook}<span>Facebook</span></a>
                  <a href="${s.socials.instagram}" target="_blank" rel="noopener" class="footer-social-pill">${ICONS.instagram}<span>Instagram</span></a>
                  <a href="${s.socials.linkedin}" target="_blank" rel="noopener" class="footer-social-pill">${ICONS.linkedin}<span>LinkedIn</span></a>
                </div>
              </div>

              <div class="footer-col">
                <h4>Clinical &amp; Optical</h4>
                <ul>
                  <li><a href="services">Ophthalmology &amp; Eye Surgery</a></li>
                  <li><a href="services#diagnostics-suite">OCT, CVF &amp; Glaucoma Workups</a></li>
                  <li><a href="shop">Diagnostic Packages &amp; Eyewear</a></li>
                  <li><a href="./#framesRackSection">Optical Boutique Frames Rack</a></li>
                  <li><a href="./#hmoPartnersSection">Over 32 Accredited HMOs</a></li>
                  <li><a href="checkout">Multi-Gateway Checkout</a></li>
                </ul>
              </div>

              <div class="footer-col">
                <h4>Clinic, Outreach &amp; AI</h4>
                <ul>
                  <li><a href="./">Flagship Home</a></li>
                  <li><a href="outreach">Community Outreaches &amp; Training</a></li>
                  <li><a href="outreach#donate-sight" style="color:#67e8f9;font-weight:800;">💝 Online Free Eye Care Donation</a></li>
                  <li><a href="team">Medical Director &amp; Specialists</a></li>
                  <li><a href="branches">Lekki Location &amp; Clinic Wings</a></li>
                  <li><a href="about">About MedricVision &amp; Values</a></li>
                  <li><a href="vision-ai/download">MedricVision AI Suite (3 Apps)</a></li>
                  <li><a href="book">Online Appointment Calendar</a></li>
                </ul>
              </div>

              <div class="footer-hq-card">
                <div class="footer-hq-eyebrow">★ LEKKI FLAGSHIP CLINIC</div>
                <p class="footer-hq-addr">${s.address}</p>
                <div class="footer-hq-hours">
                  <div><span>Mon – Fri</span><strong>${s.hoursWeekday}</strong></div>
                  <div><span>Saturday</span><strong>${s.hoursSaturday}</strong></div>
                </div>
                <div class="footer-hq-phones">
                  ${s.contactDirectory.map((entry) => `<a href="tel:${cleanDial(entry.phone)}" class="footer-phone-chip primary" title="${entry.label}: ${entry.phone}"><span>☎ ${entry.label}</span><strong>${entry.phone}</strong></a>`).join('')}
                </div>
                <div class="footer-hq-links">
                  <a href="mailto:${s.email}">${ICONS.mailEnvelope}<span>${s.email}</span></a>
                  <a href="${s.mapsUrl}" target="_blank" rel="noopener" style="color:#67e8f9;">📍 Google Maps Directions ↗</a>
                </div>
              </div>
            </div>

            <div class="footer-trust-ribbon">
              <span class="trust-label">Verified Payments, Insurance &amp; Care</span>
              <div class="trust-pills">
                <span class="trust-pill ng">Paystack NG</span>
                <span class="trust-pill ng">Flutterwave</span>
                <span class="trust-pill ng">OPay / NIBSS</span>
                <span class="trust-pill">PayPal Global</span>
                <span class="trust-pill">Stripe 3DS</span>
                <span class="trust-pill ng">32+ Accredited HMOs</span>
                <span class="trust-pill oem">✦ First-Friday Free Screening</span>
                <span class="trust-pill oem">💝 Sight-Restoration Fund</span>
              </div>
            </div>

            <div class="footer-bottom">
              <div class="footer-legal">
                <span>© ${new Date().getFullYear()} <strong>${s.companyName}</strong> · Triangle Business Place, Lekki, Lagos. All rights reserved.</span>
                <span class="footer-dot">·</span>
                <span>Engineered by <strong>Nosakhare Alex Usiomoifo (Sir A)</strong></span>
              </div>
              <div class="footer-bottom-actions">
                <a href="orders" class="sira-credit">📦 Orders &amp; Donations</a>
                <button type="button" class="sira-credit" style="cursor:pointer;" onclick="CLINIC.openLoginDrawer()">👤 Account Portal</button>
                <a href="admin" class="sira-credit">🏥 Clinic Admin Demo</a>
                <button type="button" class="sira-credit" style="cursor:pointer;" onclick="window.SiraWelcomeCookie && window.SiraWelcomeCookie.openCookieSettings()">🛡️ Cookie Preferences</button>
                <a href="https://discointrade.github.io/siraOS/founder/" target="_blank" rel="noopener" class="sira-credit">✦ Sir A Studios</a>
              </div>
            </div>
          </div>
        </footer>`;
    }

    /* Mount Overlays: Floating AI Concierge, WhatsApp Pill, Cart Drawer & Account Drawer */
    if (!document.getElementById('mvAuthDrawer')) {
      const overlayRoot = document.createElement('div');
      const fabMarkup = opts.hideFab ? '' : `
        <button type="button" id="mvAiFab" aria-label="Open ${s.companyName} AI Advisor" style="position:fixed;right:20px;bottom:78px;z-index:940;display:inline-flex;align-items:center;gap:8px;padding:11px 16px;border-radius:999px;border:1px solid rgba(56,232,245,0.48);background:linear-gradient(135deg,#041628,#0b3c68);color:#fff;font-weight:800;font-size:0.82rem;cursor:pointer;box-shadow:0 14px 34px rgba(4,22,40,0.42);">
          <span>🧠</span><span>Vision AI Advisor</span>
        </button>
        <div id="mvAiPanel" style="display:none;position:fixed;right:20px;bottom:132px;z-index:960;width:min(380px,calc(100vw - 28px));max-height:72vh;background:#041628;color:#fff;border:1px solid rgba(56,232,245,0.38);border-radius:22px;box-shadow:0 28px 70px rgba(4,22,40,0.62);overflow:hidden;flex-direction:column;">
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
              <a href="cart" class="btn btn-primary btn-flash btn-block">🔍 Review Cart Overview →</a>
              <a href="checkout" class="btn btn-navy btn-sm btn-block">🔒 Geo-Smart Checkout →</a>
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
      if (header && isHeroDark) header.classList.toggle('scrolled', sy > 52);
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
    CAT_LABELS,
    ACCREDITED_HMOS: T.hmos || [],
    FACILITIES: T.facilities || [],
    getCurrency, setCurrency, formatMoney,
    getCatalog, saveCatalogItem, deleteCatalogItem, resetCatalogToDefaults,
    getCart, addToCart, updateCartQty, clearCart, getCartDetails,
    getUser, setUser, logoutUser, signInLocal,
    getOrders, placeOrder, lookupOrder, submitOfflineProof, approveOfflineOrder,
    getAppointments, bookAppointment, buildCalendarLinks, downloadIcs,
    getDonations, recordDonation, getDonationStats, computeImpactBreakdown,
    askAiConcierge, onChange, showToast,
    openCartDrawer, closeCartDrawer, openLoginDrawer, closeLoginDrawer, closeDrawers, mountShell
  };

  global.CLINIC = API_OBJ;
  global.MV = API_OBJ;

  // Load First-Visit Welcome Preloader & Luxury Cookie Consent cleanly from local vision-ai/
  if (!document.getElementById('siraWelcomeCookieScript')) {
    const sws = document.createElement('script');
    sws.id = 'siraWelcomeCookieScript';
    sws.src = 'vision-ai/vision-welcome-cookie.js?v=2.0';
    sws.defer = true;
    document.head.appendChild(sws);
  }
})(typeof window !== 'undefined' ? window : globalThis);
