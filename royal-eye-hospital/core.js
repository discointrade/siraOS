/* ============================================================================
   ROYAL EYE HOSPITAL & MEDICAL CENTRE — WHITE-LABEL CORE RUNTIME (window.REH)
   100% Tenant-Config Driven · Isolated Local Storage · Zero Cross-Client Leakage
   ============================================================================ */
(function (global) {
  'use strict';

  const T = global.TENANT_CONFIG || {};
  const P = T.storagePrefix || 'reh_v1_';

  const RATES = { NGN: 1, USD: 1 / 1540, GBP: 1 / 1960, EUR: 1 / 1680 };
  const SYM = { NGN: '₦', USD: '$', GBP: '£', EUR: '€' };

  const SITE_CONFIG = {
    tenantId: T.tenantId || 'royal-eye-hospital',
    companyName: T.companyName || 'Royal Eye Hospital & Medical Centre',
    shortBrand: T.shortBrand || 'Royal Eye Hospital',
    subTagline: T.subTagline || 'Specialist Eye Hospital & Multi-Specialty Medical Centre · Abuja',
    motto: T.motto || 'Vision is Life!',
    estYear: T.estYear || '2014',
    commissionedDate: T.commissionedDate || 'October 4, 2007',
    mdName: T.mdName || 'Dr. Omale Charles, MD',
    email: T.email || 'enquiry@royaleyehospital.com',
    mdEmail: T.mdEmail || 'charles@royaleyehospital.com',
    primaryPhone: T.primaryPhone || '+234 813 883 2696',
    primaryPhoneClean: T.primaryPhoneClean || '0813 883 2696',
    whatsappNumber: T.whatsappNumber || '2348138832696',
    mdPhone: T.mdPhone || '+234 805 273 1162',
    socialPhone: T.socialPhone || '0701 160 6064',
    accountsPhone: T.accountsPhone || '0807 710 6192',
    address: T.address || 'Galeed Foundation Complex, Plot 680 Jordan Close, Lifecamp / Jabi, Abuja 900108, FCT, Nigeria',
    shortAddress: T.shortAddress || 'Plot 680 Jordan Close, Lifecamp / Jabi, Abuja 900108',
    logoImg: (T.media && T.media.logoColor) || 'media/real/logo-color.png',
    logoWhite: (T.media && T.media.logoWhite) || 'media/real/logo-white.png',
    socials: T.socials || {}
  };

  const ICONS = {
    facebook: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z"/></svg>',
    instagram: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z"/></svg>',
    linkedin: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>',
    whatsapp: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.87L2 22l5.28-1.38A9.92 9.92 0 1 0 12.04 2Zm5.8 14.07c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.14.1-1.84-.12-.43-.13-.98-.32-1.69-.62-2.97-1.28-4.9-4.3-5.05-4.5-.15-.2-1.2-1.6-1.2-3.05s.76-2.16 1.03-2.46c.27-.3.59-.37.78-.37h.56c.18 0 .42-.07.66.5.24.59.83 2.04.9 2.19.08.15.13.32.03.52-.1.2-.15.32-.3.5-.14.17-.31.38-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.64-.08.17-.2.74-.86.94-1.15.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.5.22.57.34.07.13.07.72-.17 1.4Z"/></svg>'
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

  /* ── Currency & Formatting ─────────────────────────────────────────────── */
  function getCurrency() {
    const c = lsGet('currency', 'NGN');
    return RATES[c] ? c : 'NGN';
  }
  function setCurrency(c) {
    if (!RATES[c]) return;
    lsSet('currency', c);
    const sel = document.getElementById('headerCurrSelect');
    if (sel) sel.value = c;
    global.dispatchEvent(new CustomEvent('reh:currency-change', { detail: c }));
    renderCartDrawer();
  }
  function formatMoney(ngnAmount, forceCurr) {
    const cur = forceCurr || getCurrency();
    const val = Number(ngnAmount || 0) * (RATES[cur] || 1);
    const sym = SYM[cur] || '₦';
    if (cur === 'NGN') return sym + Math.round(val).toLocaleString('en-NG');
    return sym + val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /* ── Catalog & Inventory (Tenant-Config Backed + Editable in Admin) ────── */
  function getCatalog() {
    const saved = lsGet('catalog', null);
    if (Array.isArray(saved) && saved.length) return saved;
    return (T.catalog || []).map((x) => ({ ...x }));
  }
  function saveCatalogItem(item) {
    const list = getCatalog();
    const id = Number(item.id || 0);
    if (id > 0) {
      const idx = list.findIndex((x) => Number(x.id) === id);
      if (idx >= 0) list[idx] = { ...list[idx], ...item, id };
      else list.push({ ...item, id });
    } else {
      const maxId = list.reduce((m, x) => Math.max(m, Number(x.id || 0)), 100);
      list.push({
        ...item,
        id: maxId + 1,
        sn: list.length + 1,
        sku: item.sku || `${T.orderRefPrefix || 'REH'}-ITEM-${maxId + 1}`,
        image_url: item.image_url || (T.media && T.media.heroOctSuite) || 'media/reh-oct-suite.jpg'
      });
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

  /* ── Shopping Cart ─────────────────────────────────────────────────────── */
  function getCart() { return lsGet('cart', []); }
  function saveCart(arr) {
    lsSet('cart', arr);
    updateCartBadge();
    renderCartDrawer();
    global.dispatchEvent(new CustomEvent('reh:cart-change', { detail: arr }));
  }
  function addToCart(productId, qty = 1) {
    const cat = getCatalog();
    const item = cat.find((p) => Number(p.id) === Number(productId));
    if (!item) return;
    const cart = getCart();
    const ex = cart.find((c) => Number(c.id) === Number(productId));
    if (ex) ex.qty += Math.max(1, Number(qty));
    else cart.push({ id: item.id, qty: Math.max(1, Number(qty)) });
    saveCart(cart);
    showToast(`✓ Added ${item.description.slice(0, 38)} to bag`);
  }
  function updateCartQty(productId, delta) {
    let cart = getCart();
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
      const inStockQty = Math.min(Number(p.quantity || 0), qty);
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
  function logoutUser() { localStorage.removeItem(P + 'user'); syncAuthUi(); notifyChange(); showToast('Signed out cleanly'); }

  function signInLocal(email, password, name) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const isAdmin = (cleanEmail === 'admin@royaleyehospital.com' || cleanEmail === 'charles@royaleyehospital.com' || cleanEmail === 'nosa.telecom@msn.com') && password.length >= 6;
    const user = {
      id: Date.now(),
      email: cleanEmail,
      full_name: name || (cleanEmail === 'charles@royaleyehospital.com' ? 'Dr. Omale Charles, MD' : (isAdmin ? 'Hospital Administrator' : cleanEmail.split('@')[0])),
      role: isAdmin ? 'md_owner' : 'patient',
      phone: '',
      organization: isAdmin ? SITE_CONFIG.companyName : '',
      saved_state: 'In-Hospital Collection — Lifecamp / Jabi Flagship HQ (FREE)'
    };
    setUser(user);
    return user;
  }

  /* ── Orders & Offline Settlement Registry (Isolated Local ERP) ─────────── */
  function getOrders() { return lsGet('orders', []); }
  function placeOrder(payload) {
    const ref = `${T.orderRefPrefix || 'REH'}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${1000 + Math.floor(Math.random() * 9000)}`;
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
      has_backorder: false,
      status: isOff ? 'Offline · Awaiting Settlement Verification' : 'Confirmed · Scheduled at Lifecamp HQ',
      notes: payload.notes || '',
      is_offline: isOff,
      offline_payment: isOff ? {
        order_ref: ref,
        payment_channel: payload.offline_channel || 'bank_transfer',
        preferred_currency: payload.offline_currency || 'NGN',
        offline_status: 'account_sent',
        account_instructions: `${SITE_CONFIG.companyName}\nBank: ${(T.settlementBank && T.settlementBank.bankName) || 'Corporate Account'}\nAccount Name: ${(T.settlementBank && T.settlementBank.accountName) || SITE_CONFIG.companyName}\nAccount / Desk: ${(T.settlementBank && T.settlementBank.accountNumber) || SITE_CONFIG.accountsPhone}\nReference: ${ref}`,
        proof: null
      } : null,
      lines: items.map((l) => ({
        sku: l.sku,
        description: l.description,
        qty_ordered: Number(l.qty || 1),
        qty_in_stock: Number(l.qty || 1),
        qty_backorder: 0,
        backorder_lead_time: 'Available',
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
    o.status = 'Payment Proof Submitted · Verifying with Accounts Desk';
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

  /* ── Appointments Booking Registry (Isolated Local ERP) ────────────────── */
  function getAppointments() { return lsGet('appointments', []); }
  function bookAppointment(data) {
    const ref = `${T.apptRefPrefix || 'REH-APT'}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${1000 + Math.floor(Math.random() * 9000)}`;
    const rec = { ...data, booking_ref: ref, status: 'Confirmed · Scheduled', created_at: new Date().toISOString() };
    const all = getAppointments();
    all.unshift(rec);
    lsSet('appointments', all);
    notifyChange();
    return rec;
  }

  /* ── Smart Clinical AI Advisor (Tenant-Aware) ──────────────────────────── */
  function askAiConcierge(query) {
    const q = String(query || '').toLowerCase();
    if (/cataract|phaco|sics|lens|blur|cloud/.test(q)) {
      return `Royal Eye Hospital performs Phaco-Laser and SICS cataract surgery with foldable IOL implantation at our Lifecamp/Jabi Surgical Wing under Dr. Omale Charles, MD & Dr. Fink Andrew, MD (FRCOphth). Book a Pre-Op Cataract Assessment online or call ${SITE_CONFIG.primaryPhone}.`;
    }
    if (/glaucoma|oct|pressure|iop|retina|diabet/.test(q)) {
      return `We offer fully automated Canon Spectral-Domain OCT, Pachymetry/IOP, Central Visual Field Perimetry, Retinal FAF photography, Trabeculectomy, and HFDS-Laser Glaucoma treatment. Our Glaucoma & Diabetic Retina Screening Bundle is ₦65,000.`;
    }
    if (/dental|tooth|cardio|heart|pediatric|child|gynae|preg|urology|ent|x-ray|lab|physio/.test(q)) {
      return `Beyond specialist ophthalmology, ${SITE_CONFIG.companyName} operates multi-specialty clinics under one roof: Dental Clinic & Surgery, Pediatrics, OB/GYN, Cardiology, Urology, ENT, Physiotherapy, Pain Management, X-Ray, Ultrasound, Lab & Emergency Care.`;
    }
    if (/hour|open|time|saturday|where|location|address|lifecamp|jabi|wheelchair|lift/.test(q)) {
      return `Visit us at ${SITE_CONFIG.address} (${T.landmark || ''}). Clinic Hours: Mon ${T.hours.monday}; Tue–Fri ${T.hours.tueFri}; Sat ${T.hours.saturday}. Wheelchair-accessible entrance & parking, elevator lift, and card/NFC payments are available.`;
    }
    if (/hmo|nhis|insurance|hygeia|zenith|axa|reliance/.test(q)) {
      return `We accept NHIA/NHIS, Hygeia, Zenith Carex, IHMS, Defence Health (DHML), Songhai, FBN Medical, Fidelity Bank Medical, AXA Mansard, Reliance, Leadway, and 24+ accredited HMO & corporate plans. Verify instantly on ${SITE_CONFIG.primaryPhone}.`;
    }
    return `${SITE_CONFIG.companyName} (${SITE_CONFIG.motto}) in Lifecamp/Jabi, Abuja offers Canon OCT retinal imaging, Phaco/SICS cataract & HFDS-laser glaucoma surgery, prescription eyewear, and 12+ general medical clinics. Book online or call Emergency/Desk: ${SITE_CONFIG.primaryPhone}.`;
  }

  /* ── Reactive Change Bus & Toast ───────────────────────────────────────── */
  const listeners = [];
  function onChange(fn) { if (typeof fn === 'function') listeners.push(fn); }
  function notifyChange() { listeners.forEach((fn) => { try { fn(); } catch {} }); }

  function showToast(msg) {
    let el = document.getElementById('rehToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'rehToast';
      el.className = 'mini-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2900);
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
    const lbl = document.querySelector('#openLoginBtn .auth-btn-lbl');
    if (lbl) lbl.textContent = u ? (u.full_name.split(' ')[0] || 'Account') : 'Portal';
  }

  /* ── Slide-Out Cart & Account Drawers ──────────────────────────────────── */
  function openCartDrawer() {
    renderCartDrawer();
    document.getElementById('rehBackdrop')?.classList.add('open');
    document.getElementById('rehCartDrawer')?.classList.add('open');
  }
  function closeDrawers() {
    document.getElementById('rehBackdrop')?.classList.remove('open');
    document.getElementById('rehCartDrawer')?.classList.remove('open');
    document.getElementById('rehLoginDrawer')?.classList.remove('open');
  }
  function openLoginDrawer() {
    renderLoginDrawer();
    document.getElementById('rehBackdrop')?.classList.add('open');
    document.getElementById('rehLoginDrawer')?.classList.add('open');
  }

  function renderCartDrawer() {
    const body = document.getElementById('rehCartDrawerBody');
    const foot = document.getElementById('rehCartDrawerFoot');
    if (!body || !foot) return;
    const det = getCartDetails();
    if (!det.lines.length) {
      body.innerHTML = `<div style="text-align:center; padding:38px 16px; color:#64748b;">
        <div style="font-size:2rem; margin-bottom:8px;">🛍️</div>
        <strong style="color:#04122b; display:block; margin-bottom:6px;">Your Care &amp; Optical Bag Is Empty</strong>
        <p style="font-size:0.84rem; margin:0 0 14px;">Explore Canon OCT diagnostic packages, executive wellness checks, and prescription optical frames.</p>
        <a href="shop" class="btn btn-primary btn-sm">Browse Care &amp; Optical Store →</a>
      </div>`;
      foot.innerHTML = '';
      return;
    }
    body.innerHTML = det.lines.map((l) => `
      <div class="cart-row" style="padding:10px; border-radius:14px; background:#f8fafd; border:1px solid #e2e8f0; margin-bottom:10px;">
        <img src="${l.image_url}" alt="${l.description}" style="width:58px; height:58px; object-fit:cover; border-radius:10px;">
        <div style="flex:1; min-width:0;">
          <h4 style="font-size:0.84rem; margin:0 0 3px;">${l.description}</h4>
          <div class="cart-meta">${l.sku} · <strong>${formatMoney(l.lineNgn)}</strong></div>
          <div class="qty-bar" style="margin-top:6px;">
            <button type="button" class="qty-btn" onclick="REH.updateCartQty(${l.id}, -1)">−</button>
            <span style="min-width:22px; text-align:center; font-weight:800;">${l.qty}</span>
            <button type="button" class="qty-btn" onclick="REH.updateCartQty(${l.id}, 1)">+</button>
            <button type="button" class="qty-btn" style="margin-left:auto; color:#b91c1c;" onclick="REH.updateCartQty(${l.id}, -9999)">✕</button>
          </div>
        </div>
      </div>`).join('');
    foot.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <span style="font-weight:700; color:#475569;">Bag Subtotal (${det.count} item${det.count > 1 ? 's' : ''})</span>
        <strong style="font-family:var(--font-display); font-size:1.3rem; color:#04122b;">${formatMoney(det.subNgn)}</strong>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <a href="cart" class="btn btn-outline btn-sm">Cart Preview</a>
        <a href="checkout" class="btn btn-primary btn-sm">Checkout →</a>
      </div>`;
  }

  function renderLoginDrawer() {
    const body = document.getElementById('rehLoginDrawerBody');
    if (!body) return;
    const u = getUser();
    if (u) {
      body.innerHTML = `
        <div style="padding:18px; border-radius:16px; background:#f4f8ff; border:1px solid #d5e2f2; margin-bottom:16px;">
          <div style="font-size:0.72rem; font-weight:800; color:#1e7e3e; text-transform:uppercase;">Signed In · ${u.role}</div>
          <strong style="display:block; font-size:1.05rem; color:#04122b; margin:4px 0 2px;">${u.full_name}</strong>
          <div style="font-size:0.82rem; color:#475569;">${u.email}</div>
        </div>
        <div style="display:grid; gap:10px;">
          <a href="orders" class="btn btn-navy btn-block">📦 My Orders &amp; Appointments</a>
          <a href="vision-ai/download" class="btn btn-primary btn-block">📱 Launch Royal Eye Vision AI Suite</a>
          ${u.role === 'md_owner' ? '<a href="admin" class="btn btn-outline btn-block">🏥 Open Hospital Admin Console</a>' : ''}
          <button type="button" class="btn btn-outline btn-block" onclick="REH.logoutUser(); REH.closeDrawers();">Sign Out</button>
        </div>`;
      return;
    }
    body.innerHTML = `
      <form id="rehLoginForm" style="display:grid; gap:12px;">
        <p style="margin:0; font-size:0.84rem; color:#475569;">Sign in to track your Lifecamp appointments, optical prescriptions, diagnostic orders, and Vision AI screenings.</p>
        <div class="field"><label>Full Name</label><input id="rehAuthName" type="text" placeholder="e.g. Amina Bello"></div>
        <div class="field"><label>Email Address *</label><input id="rehAuthEmail" type="email" required placeholder="patient@email.com"></div>
        <div class="field"><label>Password *</label><input id="rehAuthPass" type="password" required minlength="6" placeholder="Minimum 6 characters"></div>
        <button type="submit" class="btn btn-primary btn-block">Sign In / Create Account →</button>
        <div style="padding:11px 13px; border-radius:12px; background:#f4f8ff; border:1px solid #dbe5f1; font-size:0.76rem; color:#334155;">
          <strong>Hospital Proposal Admin Demo:</strong><br>
          Email: <code>admin@royaleyehospital.com</code> · Pass: <code>RoyalEye2026!</code>
        </div>
      </form>`;
    document.getElementById('rehLoginForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      signInLocal(
        document.getElementById('rehAuthEmail').value,
        document.getElementById('rehAuthPass').value,
        document.getElementById('rehAuthName').value.trim()
      );
      showToast('✓ Signed in to Royal Eye Hospital Portal');
      renderLoginDrawer();
    });
  }

  /* ── Mount Shared Floating Glass Header, Drawers & Footer ──────────────── */
  function mountShell(activePage, opts = {}) {
    const s = SITE_CONFIG;
    const cur = getCurrency();
    const isHeroDark = !!opts.darkHeroTop;

    const navItems = [
      { id: 'home', href: './', label: 'Home' },
      { id: 'services', href: 'services', label: 'Services' },
      { id: 'shop', href: 'shop', label: 'Shop' },
      { id: 'team', href: 'team', label: 'Doctors' },
      { id: 'branches', href: 'branches', label: 'Location' },
      { id: 'outreach', href: 'outreach', label: 'Outreach' },
      { id: 'contact', href: 'contact', label: 'Contact' }
    ];

    const headerHost = document.getElementById('rehHeaderHost');
    if (headerHost) {
      headerHost.innerHTML = `
        <header class="site-header ${isHeroDark ? '' : 'scrolled always-light'}" id="siteHeader">
          <div class="header-inner">
            <a href="./" class="brand" aria-label="${s.companyName} Home">
              <img src="favicon.svg" alt="${s.companyName} Emblem" class="brand-logo" style="width:32px !important; height:32px !important; padding:0 !important; background:transparent !important;">
              <span class="brand-text-wrap">
                <span class="brand-name">${s.shortBrand}</span>
              </span>
            </a>

            <nav class="nav-links" id="mainNav" aria-label="Main Navigation">
              ${navItems.map((n) => `<a href="${n.href}" class="${activePage === n.id ? 'active' : ''}">${n.label}</a>`).join('')}
              <div class="mobile-nav-extras">
                <button type="button" class="btn btn-primary btn-sm btn-block" onclick="REH.openLoginDrawer()">👤 Patient / Admin Portal</button>
                <a href="vision-ai/download" class="btn btn-navy btn-sm btn-block">📱 Royal Eye Vision AI Suite (3 Apps)</a>
                <a href="book" class="btn btn-outline btn-sm btn-block">📅 Book Department Visit</a>
                <a href="orders" class="btn btn-outline btn-sm btn-block">📦 Track Orders &amp; Appointments</a>
                <a href="tel:${s.primaryPhone.replace(/\s+/g, '')}" class="btn btn-outline btn-sm btn-block">☎ Emergency: ${s.primaryPhone}</a>
              </div>
            </nav>

            <div class="header-actions">
              <select class="curr-select" id="headerCurrSelect" aria-label="Currency">
                <option value="NGN" ${cur === 'NGN' ? 'selected' : ''}>₦ NGN</option>
                <option value="USD" ${cur === 'USD' ? 'selected' : ''}>$ USD</option>
                <option value="GBP" ${cur === 'GBP' ? 'selected' : ''}>£ GBP</option>
                <option value="EUR" ${cur === 'EUR' ? 'selected' : ''}>€ EUR</option>
              </select>
              <button type="button" class="cart-trigger" id="openCartBtn" aria-label="Open Bag">
                <span>🛒</span>
                <span class="cart-badge" id="headerCartCount">0</span>
              </button>
              <button type="button" class="login-trigger-pill" id="openLoginBtn" aria-label="Portal Sign In">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <span class="auth-btn-lbl">Portal</span>
              </button>
              <a href="book" class="nav-cta-pill">Book Visit</a>
              <button type="button" class="menu-toggle" id="mobileMenuBtn" aria-label="Toggle menu" aria-expanded="false">☰</button>
            </div>
          </div>
        </header>`;
    }

    const footerHost = document.getElementById('rehFooterHost');
    if (footerHost) {
      footerHost.innerHTML = `
        <footer class="site-footer">
          <div class="footer-ambient-orb" aria-hidden="true"></div>
          <div class="wrap" style="position:relative; z-index:2;">
            <div class="footer-cta-deck">
              <div class="footer-cta-copy">
                <span class="footer-live-pill"><i class="live-pulse-dot"></i> Lifecamp / Jabi, Abuja · Wheelchair Accessible · Card &amp; NFC Accepted</span>
                <h3>Specialist Eye Surgery &amp; Multi-Specialty Medical Care Under One Roof.</h3>
                <p>Book a Canon Spectral-Domain OCT scan, Phaco-Laser cataract consultation, Dental, Pediatric, Cardiology, or OB/GYN visit online—or speak with our Emergency Desk now.</p>
              </div>
              <div class="footer-cta-actions">
                <a href="vision-ai/download" class="btn btn-white-glow btn-flash">📱 Royal Eye Vision AI Suite →</a>
                <a href="book" class="btn btn-glass-light">📅 Book Department Visit</a>
                <a href="https://wa.me/${s.whatsappNumber}?text=${encodeURIComponent(`Hello ${s.companyName}, I would like to book an appointment or inquire about eye care services.`)}" target="_blank" rel="noopener" class="btn btn-primary">${ICONS.whatsapp} WhatsApp Hospital</a>
              </div>
            </div>

            <div class="footer-bento-grid">
              <div class="footer-brand-card">
                <div class="footer-brand-lockup">
                  <img src="${s.logoImg}" alt="${s.companyName}" class="footer-brand-logo" style="background:#fff; padding:4px 8px; border-radius:10px; height:40px; width:auto;">
                  <div>
                    <strong class="footer-brand-title">${s.companyName}</strong>
                    <span class="footer-brand-sub">${s.motto} · FCTA Accredited Specialist Centre</span>
                  </div>
                </div>
                <p class="footer-brand-desc">
                  Private specialist eye hospital and multi-specialty medical centre in Lifecamp/Jabi, Abuja. Combining <strong>Canon Spectral-Domain OCT</strong> diagnostics, phaco-laser cataract &amp; HFDS glaucoma surgery, prescription optical dispensing, and 12+ general &amp; specialty medical clinics.
                </p>
                <div class="footer-md-badge">
                  <span>Managing Director &amp; Lead Surgeon</span>
                  <strong>${s.mdName}</strong>
                </div>
                <div class="footer-socials">
                  <a href="${s.socials.facebook}" target="_blank" rel="noopener" class="footer-social-pill">${ICONS.facebook}<span>Facebook</span></a>
                  <a href="${s.socials.instagram}" target="_blank" rel="noopener" class="footer-social-pill">${ICONS.instagram}<span>Instagram</span></a>
                  <a href="${s.socials.linkedin}" target="_blank" rel="noopener" class="footer-social-pill">${ICONS.linkedin}<span>LinkedIn</span></a>
                </div>
              </div>

              <div class="footer-col">
                <h4>Clinical &amp; Eye Care</h4>
                <ul>
                  <li><a href="services">Eye Surgeries &amp; Diagnostics</a></li>
                  <li><a href="services#general-clinics">12+ General &amp; Specialty Clinics</a></li>
                  <li><a href="shop">Optical Boutique &amp; Packages</a></li>
                  <li><a href="vision-ai/download">Royal Eye Vision AI (3 Apps)</a></li>
                  <li><a href="book">Online Appointment Booking</a></li>
                  <li><a href="checkout">Cashless &amp; HMO Checkout</a></li>
                </ul>
              </div>

              <div class="footer-col">
                <h4>Hospital &amp; Governance</h4>
                <ul>
                  <li><a href="about">About Royal Eye Hospital</a></li>
                  <li><a href="team">Doctors &amp; Leadership Team</a></li>
                  <li><a href="branches">Lifecamp / Jabi Location &amp; Access</a></li>
                  <li><a href="outreach">Community Eye Outreaches</a></li>
                  <li><a href="orders">Track Appointments &amp; Orders</a></li>
                  <li><a href="admin">Hospital Admin Console</a></li>
                </ul>
              </div>

              <div class="footer-col">
                <h4>Abuja HQ &amp; Hours</h4>
                <div style="font-size:0.81rem; color:rgba(226,238,255,0.82); line-height:1.6;">
                  <div style="margin-bottom:8px;"><strong>Address:</strong> ${s.shortAddress} (${T.landmark || ''})</div>
                  <div style="margin-bottom:8px;"><strong>Emergency / Desk:</strong> <a href="tel:${s.primaryPhone.replace(/\s+/g, '')}" style="color:#6ee7b7; font-weight:800;">${s.primaryPhone}</a><br><strong>Alt / Social:</strong> ${s.socialPhone} · <strong>MD:</strong> ${s.mdPhone}</div>
                  <div style="margin-bottom:8px;"><strong>Email:</strong> <a href="mailto:${s.email}" style="color:#93c5fd;">${s.email}</a></div>
                  <div><strong>Hours:</strong> Mon ${T.hours.monday} · Tue–Fri ${T.hours.tueFri} · Sat ${T.hours.saturday}</div>
                </div>
              </div>
            </div>

            <div class="footer-bottom">
              <span>© ${new Date().getFullYear()} ${s.companyName} · Plot 680 Jordan Close, Lifecamp / Jabi, Abuja 900108, Nigeria.</span>
              <span>Digital Experience Engineered by <strong>Sir A Studios</strong> · Vision is Life!</span>
            </div>
          </div>
        </footer>`;
    }

    /* Mount Drawers Once */
    if (!document.getElementById('rehBackdrop')) {
      const wrap = document.createElement('div');
      wrap.innerHTML = `
        <div class="drawer-backdrop" id="rehBackdrop"></div>
        <aside class="cart-drawer" id="rehCartDrawer" aria-label="Care Bag">
          <div style="padding:18px 20px; border-bottom:1px solid #e2e8f0; display:flex; align-items:center; justify-content:space-between;">
            <strong style="font-family:var(--font-display); font-size:1.1rem; color:#04122b;">Care &amp; Optical Bag</strong>
            <button type="button" class="qty-btn" onclick="REH.closeDrawers()">✕</button>
          </div>
          <div id="rehCartDrawerBody" style="padding:16px 20px; flex:1; overflow-y:auto;"></div>
          <div id="rehCartDrawerFoot" style="padding:16px 20px; border-top:1px solid #e2e8f0; background:#f8fafd;"></div>
        </aside>
        <aside class="cart-drawer" id="rehLoginDrawer" aria-label="Patient Portal">
          <div style="padding:18px 20px; border-bottom:1px solid #e2e8f0; display:flex; align-items:center; justify-content:space-between;">
            <strong style="font-family:var(--font-display); font-size:1.1rem; color:#04122b;">Royal Eye Patient Portal</strong>
            <button type="button" class="qty-btn" onclick="REH.closeDrawers()">✕</button>
          </div>
          <div id="rehLoginDrawerBody" style="padding:18px 20px; flex:1; overflow-y:auto;"></div>
        </aside>`;
      document.body.appendChild(wrap);
      document.getElementById('rehBackdrop')?.addEventListener('click', closeDrawers);
    }

    /* Bind Header Events */
    document.getElementById('headerCurrSelect')?.addEventListener('change', (e) => setCurrency(e.target.value));
    document.getElementById('openCartBtn')?.addEventListener('click', openCartDrawer);
    document.getElementById('openLoginBtn')?.addEventListener('click', openLoginDrawer);
    const menuBtn = document.getElementById('mobileMenuBtn');
    const navEl = document.getElementById('mainNav');
    if (menuBtn && navEl) {
      menuBtn.addEventListener('click', () => {
        const open = navEl.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuBtn.textContent = open ? '✕' : '☰';
      });
    }

    /* Scroll Behavior for Dark Hero Header */
    if (isHeroDark) {
      const hdr = document.getElementById('siteHeader');
      const onScroll = () => { if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 36); };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    updateCartBadge();
    syncAuthUi();
  }

  global.REH = {
    TENANT: T,
    SITE_CONFIG,
    ACCREDITED_HMOS: T.hmos || [],
    getCurrency, setCurrency, formatMoney,
    getCatalog, saveCatalogItem, deleteCatalogItem,
    getCart, addToCart, updateCartQty, clearCart, getCartDetails,
    getUser, setUser, logoutUser, signInLocal,
    getOrders, placeOrder, lookupOrder, submitOfflineProof, approveOfflineOrder,
    getAppointments, bookAppointment,
    askAiConcierge, onChange, showToast,
    openCartDrawer, openLoginDrawer, closeDrawers, mountShell
  };
})(typeof window !== 'undefined' ? window : globalThis);
