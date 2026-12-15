/* ==========================================================================
   Unique Eye Centre Limited — Flagship Motion, Scroll Choreography & Store v2.0
   ========================================================================== */

const UEC_PRODUCTS = [
  {
    id: 'keeler-psl-portable-slit-lamp',
    name: 'Keeler PSL Classic Portable Handheld Slit Lamp',
    brand: 'Keeler',
    cat: 'diagnostics',
    catLabel: 'Diagnostic Instruments',
    badge: '★ Keeler Major Partner',
    badgeClass: 'crimson',
    priceNgn: 4850000,
    priceUsd: 3150,
    unit: 'With Charging Base & Case',
    img: 'media/equip-diagnostics.jpg',
    desc: 'Machined aluminum UK-engineered handheld slit lamp from Keeler—ideal for ward rounds, pediatric screening, elderly domiciliary care, and multi-state vision outreaches.',
    specs: [
      '10× and 16× crisp British optical magnification',
      'Precision-machined aluminum chassis built for clinical longevity',
      '1 mm square illumination patch for anterior chamber flare grading',
      'Direct Keeler warranty, rechargeable lithium handle & carry case'
    ]
  },
  {
    id: 'slit-lamp-digital-5step',
    name: 'Digital 5-Step LED Clinical Slit Lamp Biomicroscope',
    brand: 'Grafton Optical',
    cat: 'diagnostics',
    catLabel: 'Diagnostic Instruments',
    badge: 'Flagship Best-Seller',
    badgeClass: 'crimson',
    priceNgn: 5400000,
    priceUsd: 3500,
    unit: 'Complete Unit + Table',
    img: 'media/hero-showroom.jpg',
    desc: 'High-resolution Galilean 5-step drum magnification (6×–40×) LED slit lamp with crisp coaxial illumination, yellow barrier filter, and applanation tonometer mount.',
    specs: [
      '5-step Galilean optical drum (6×, 10×, 16×, 25×, 40×)',
      'Cool high-CRI LED illumination with 50,000-hr service life',
      'Optional digital imaging beam splitter & camera adapter',
      'Includes installation, calibration & 12-month servicing guarantee'
    ]
  },
  {
    id: 'icare-ic100-tonometer',
    name: 'iCare IC100 Rebound Tonometer (Zero-Drop IOP)',
    brand: 'iCare',
    cat: 'diagnostics',
    catLabel: 'Diagnostic Instruments',
    badge: 'Top Clinical Demand',
    badgeClass: 'emerald',
    priceNgn: 3950000,
    priceUsd: 2560,
    unit: 'Device + 100 Sterile Probes',
    img: 'media/equip-diagnostics.jpg',
    desc: 'Fast, painless intraocular pressure (IOP) screening requiring zero anesthetic drops or air puffs—trusted for glaucoma screening across all ages.',
    specs: [
      'Patented iCare rebound technology — no corneal anesthesia required',
      'iCare AMS intelligent positioning light indicator (green/red)',
      'Instant digital display with 6-measurement automatic average',
      'Includes starter box of 100 single-use disposable probes'
    ]
  },
  {
    id: 'heine-beta200-diag-set',
    name: 'Heine BETA 200 LED Retinoscope & Ophthalmoscope Set',
    brand: 'Heine',
    cat: 'diagnostics',
    catLabel: 'Diagnostic Instruments',
    badge: 'German Optics',
    badgeClass: '',
    priceNgn: 1480000,
    priceUsd: 960,
    unit: 'Dual-Head Diagnostic Kit',
    img: 'media/equip-diagnostics.jpg',
    desc: 'Dustproof aluminum-framed German diagnostic duo featuring Heine ParaStop streak retinoscope and BETA 200 LED ophthalmoscope with rechargeable handle.',
    specs: [
      'Aspherical optical system eliminates corneal and iris reflexes',
      'ParaStop precise parallel beam control for fast cylinder axis detection',
      'Maintenance-free LEDHQ illumination (CRI > 97)',
      'USB-C rechargeable BETA4 handle & hard clinical case'
    ]
  },
  {
    id: 'welch-allyn-panoptic-kit',
    name: 'Welch Allyn PanOptic Plus LED Ophthalmoscope Kit',
    brand: 'Welch Allyn',
    cat: 'diagnostics',
    catLabel: 'Diagnostic Instruments',
    badge: 'Wide-View Optics',
    badgeClass: '',
    priceNgn: 1250000,
    priceUsd: 810,
    unit: 'Head + Lithium Handle',
    img: 'media/equip-diagnostics.jpg',
    desc: 'Delivers up to 20× larger viewing area of the fundus than standard ophthalmoscopes, speeding up diabetic retinopathy and optic disc exams.',
    specs: [
      'Quick Eye alignment lights direct patient gaze effortlessly',
      'Long-life SureColor LED lamp with consistent color temperature',
      'Compatible with smartphone digital retinal capture adapter',
      'Supplied with rechargeable lithium-ion power handle'
    ]
  },
  {
    id: 'canon-cr10-fundus-camera',
    name: 'Canon CR-10 Non-Mydriatic Digital Retinal Fundus Camera',
    brand: 'Canon',
    cat: 'imaging',
    catLabel: 'Imaging & Refraction',
    badge: 'Hospital Flagship',
    badgeClass: 'gold',
    priceNgn: 16800000,
    priceUsd: 10900,
    unit: 'Camera + Capture Software',
    img: 'media/equip-imaging.jpg',
    desc: 'Ultra-sharp 45° non-mydriatic retinal photography with low-flash patient comfort, automated alignment guidance, and seamless DICOM clinical reporting.',
    specs: [
      '45° field of view capturing macula & optic nerve in one frame',
      'Small-pupil mode down to 3.3 mm without pharmacological dilation',
      'High-resolution EOS digital sensor & anterior segment mode',
      'Includes on-site installation & operator workflow training'
    ]
  },
  {
    id: 'sonomed-pacscan-pachymeter',
    name: 'Sonomed Escalon PacScan Plus A-Scan & Pachymeter',
    brand: 'Sonomed',
    cat: 'imaging',
    catLabel: 'Imaging & Refraction',
    badge: 'Surgical Essential',
    badgeClass: 'crimson',
    priceNgn: 6200000,
    priceUsd: 4020,
    unit: 'Main Console + Probes',
    img: 'media/equip-imaging.jpg',
    desc: 'High-precision ophthalmic ultrasound biometer and corneal pachymeter with built-in IOL power calculation formulas for cataract & glaucoma practices.',
    specs: [
      'Dual A-Scan axial length biometry + 20 MHz corneal pachymetry',
      'Built-in modern IOL formulas (SRK/T, Hoffer Q, Holladay, Haigis)',
      'IOP correction calculation based on central corneal thickness (CCT)',
      'Touchscreen clinical display with thermal/PDF patient export'
    ]
  },
  {
    id: 'sun-kingdom-ark-pro',
    name: 'Sun Kingdom Auto-Refractometer / Keratometer (ARK Pro)',
    brand: 'Sun Kingdom',
    cat: 'imaging',
    catLabel: 'Imaging & Refraction',
    badge: 'Clinic Workhorse',
    badgeClass: 'emerald',
    priceNgn: 5800000,
    priceUsd: 3760,
    unit: 'Complete Unit + Printer',
    img: 'media/equip-imaging.jpg',
    desc: 'Fast motorized auto-tracking refractometer and keratometer with Hartmann-Shack wavefront accuracy, IOL mode, and high-speed built-in thermal printer.',
    specs: [
      'Rapid 0.3-second sphere, cylinder, axis & corneal curvature readings',
      'Motorized chinrest & tilting 7-inch color TFT clinical screen',
      'Cataract / dense media IOL measurement mode + PD auto-measure',
      'Nationwide setup & 1-year technical calibration warranty'
    ]
  },
  {
    id: 'gmedics-refraction-unit',
    name: 'Complete Motorized Refraction Chair & Phoropter Stand Unit',
    brand: 'G-medics',
    cat: 'imaging',
    catLabel: 'Imaging & Refraction',
    badge: 'Turnkey Exam Lane',
    badgeClass: 'gold',
    priceNgn: 11500000,
    priceUsd: 7450,
    unit: 'Chair + Stand + Phoropter',
    img: 'media/equip-imaging.jpg',
    desc: 'All-in-one ergonomic ophthalmic examination lane featuring motorized reclining patient chair, dual-instrument sliding tabletop, overhead lamp, and phoropter arm.',
    specs: [
      'Quiet heavy-duty hydraulic/motorized chair elevation & recline',
      'Dual sliding table supports Slit Lamp + Auto-Refractometer simultaneously',
      'Integrated charging wells for retinoscope & ophthalmoscope handles',
      'Includes Victoria Island or nationwide biomedical installation'
    ]
  },
  {
    id: 'volk-90d-78d-lens-duo',
    name: 'Volk 90D & 78D Double Aspheric Diagnostic Lens Duo',
    brand: 'Volk',
    cat: 'consumables',
    catLabel: 'Lenses & Consumables',
    badge: 'USA Optical Gold',
    badgeClass: '',
    priceNgn: 680000,
    priceUsd: 440,
    unit: '2-Lens Velvet Case Set',
    img: 'media/equip-diagnostics.jpg',
    desc: 'Authentic Volk double-aspheric non-contact slit lamp lenses delivering razor-sharp stereoscopic views of the posterior pole, macula, and optic nerve head.',
    specs: [
      'Volk 90D (0.76× mag, 74°/89° FOV) — ideal for small pupils',
      'Volk 78D (0.93× mag, 81°/97° FOV) — high-detail macular & disc exam',
      'Patented double-aspheric optical glass with anti-reflective coating',
      'Supplied in genuine protective leatherette presentation case'
    ]
  },
  {
    id: 'grafton-trial-lens-266',
    name: '266-Piece Precision Metal Rim Trial Lens Set & Trial Frame',
    brand: 'Grafton Optical',
    cat: 'consumables',
    catLabel: 'Lenses & Consumables',
    badge: 'Optometry Standard',
    badgeClass: '',
    priceNgn: 365000,
    priceUsd: 238,
    unit: 'Full Case + Adjustable Frame',
    img: 'media/equip-diagnostics.jpg',
    desc: 'Full-aperture optical glass trial lens set housed in a lockable leatherette/aluminum presentation case with universal titanium-alloy adjustable trial frame.',
    specs: [
      '266 precision-ground glass spheres, cylinders, prisms & accessories',
      'Color-coded anodized metal rims (red minus / silver-black plus)',
      'Includes ergonomic 4-cell PD-adjustable clinical trial frame',
      'Available in both Full-Aperture Metal Rim and Reduced-Aperture kits'
    ]
  },
  {
    id: 'sun-kingdom-auto-lensmeter',
    name: 'Automated Digital Lensmeter with UV & PD Tester',
    brand: 'Sun Kingdom',
    cat: 'consumables',
    catLabel: 'Lenses & Consumables',
    badge: 'Optical Lab Essential',
    badgeClass: 'emerald',
    priceNgn: 920000,
    priceUsd: 595,
    unit: 'Unit + Built-In Printer',
    img: 'media/equip-imaging.jpg',
    desc: 'Instant auto-recognition of single vision, bifocal, progressive multifocal, and contact lenses with green-LED wavelength accuracy and UV transmittance gauge.',
    specs: [
      'Auto-detects progressive lenses with live target-alignment crosshair',
      'Measures UV protection, blue-light attenuation & interpupillary PD',
      'Zero Abbe-number manual compensation needed',
      'Compact benchtop footprint with integrated thermal receipt printer'
    ]
  },
  {
    id: 'clinical-consumables-pack',
    name: 'Clinic Consumables Restock Pack (iCare Probes, Fluorescein & Papers)',
    brand: 'iCare',
    cat: 'consumables',
    catLabel: 'Lenses & Consumables',
    badge: 'Fast Restock',
    badgeClass: 'emerald',
    priceNgn: 95000,
    priceUsd: 62,
    unit: 'Monthly Clinic Bundle',
    img: 'media/equip-diagnostics.jpg',
    desc: 'Essential everyday clinical consumables bundled for busy eye practices: 100 genuine iCare tonometer probes, 100 sterile fluorescein strips, Schirmer tear strips, and 500 chinrest papers.',
    specs: [
      '100× authentic individually sealed iCare single-use tonometer probes',
      '100× sterile Fluorescein Sodium ophthalmic diagnostic strips',
      '100× Schirmer Tear Test calibrated strips + 500× slit lamp chinrest papers',
      'Same-day Victoria Island pickup or next-day multi-state dispatch'
    ]
  },
  {
    id: 'areds2-eye-supplements',
    name: 'AREDS2 Ocular Defense (Lutein, Zeaxanthin & Omega-3) — 60 Softgels',
    brand: 'Unique Eye Care',
    cat: 'optical',
    catLabel: 'Optical & Supplements',
    badge: 'Doctor Recommended',
    badgeClass: 'emerald',
    priceNgn: 28500,
    priceUsd: 19,
    unit: '60-Day Supply Bottle',
    img: 'media/optical-boutique.jpg',
    desc: 'Clinically balanced macular and retinal nutrition formulated with Lutein (10 mg), Zeaxanthin (2 mg), Zinc, Vitamin C & E to help protect aging eyes and reduce screen fatigue.',
    specs: [
      'Evidence-based AREDS2 nutrient profile supporting macular health',
      'Antioxidant blue-light defense for heavy computer & phone users',
      'Easy-to-swallow softgels sourced through verified clinical channels',
      'Available in single bottles or clinic wholesale cartons'
    ]
  },
  {
    id: 'dry-eye-lubricant-kit',
    name: 'Preservative-Free Lubricating Eye Drops & Lid Hygiene Relief Kit',
    brand: 'Unique Eye Care',
    cat: 'optical',
    catLabel: 'Optical & Supplements',
    badge: 'Daily Comfort',
    badgeClass: '',
    priceNgn: 18500,
    priceUsd: 12,
    unit: 'Drops + Lid Wipes Pack',
    img: 'media/optical-boutique.jpg',
    desc: 'Soothing sodium hyaluronate preservative-free artificial tears paired with gentle ophthalmologist-tested eyelid cleansing wipes for dry eyes and digital eye strain.',
    specs: [
      'Safe for daily long-term use & contact lens wearers',
      'Relieves burning, gritty dryness from A/C offices & long screen hours',
      'Includes 30 gentle sterile eyelid hygiene wipes',
      'Fast Lagos doorstep delivery or showroom pickup'
    ]
  },
  {
    id: 'designer-optical-bluelight',
    name: 'Executive Titanium Optical Frame + Blue-Light Anti-Glare Rx Lenses',
    brand: 'Unique Eye Care',
    cat: 'optical',
    catLabel: 'Optical & Supplements',
    badge: 'Bespoke Optical',
    badgeClass: 'gold',
    priceNgn: 85000,
    priceUsd: 55,
    unit: 'Frame + Custom Lenses',
    img: 'media/optical-boutique.jpg',
    desc: 'Featherweight hypoallergenic titanium or sculpted tortoise-shell frame fitted with crisp anti-reflective, blue-light-filtering single-vision or photochromic lenses.',
    specs: [
      'Choice of Executive Titanium, Tortoise Acetate, or Rimless designs',
      'Anti-reflective, scratch-resistant & UV400 digital screen filter coating',
      'Custom fitted to your valid prescription or our in-clinic exam',
      'Includes rigid protective case & microfiber lens care kit'
    ]
  },
  {
    id: 'svc-comprehensive-eye-exam',
    name: 'Comprehensive Clinical Eye Examination & Glaucoma IOP Screening',
    brand: 'Unique Eye Care',
    cat: 'services',
    catLabel: 'Clinical & Repair Services',
    badge: 'Bookable Visit',
    badgeClass: 'crimson',
    priceNgn: 25000,
    priceUsd: 16,
    unit: 'Per Patient Consultation',
    img: 'media/team-unique-eye.jpg',
    desc: 'Thorough specialist eye evaluation including digital autorefraction, slit-lamp anterior exam, painless iCare intraocular pressure check, and retinal health counseling.',
    specs: [
      'Visual acuity, refraction & digital eye-strain assessment',
      'Glaucoma screening (IOP) & systemic eye-health early detection',
      'Written optical prescription & personalized vision care plan',
      'Appointments recommended — call 0803 346 6876 to confirm slot'
    ]
  },
  {
    id: 'svc-biomed-audit',
    name: 'Biomedical Equipment Calibration, Repair Audit & Clinic Setup Consult',
    brand: 'Unique Eye Care',
    cat: 'services',
    catLabel: 'Clinical & Repair Services',
    badge: 'Nationwide Engineers',
    badgeClass: '',
    priceNgn: 120000,
    priceUsd: 78,
    unit: 'Clinic Visit / Bench Service',
    img: 'media/catalog-equipment-2.jpg',
    desc: 'Certified biomedical inspection, optical alignment calibration, bulb/LED diagnostics, and turnkey exam-lane planning for eye hospitals and optometry practices.',
    specs: [
      'Diagnostic audit for up to 5 ophthalmic instruments per visit',
      'Slit lamp optical alignment, tonometer accuracy & power-supply test',
      'Detailed spare-parts quotation or turnkey new-clinic procurement blueprint',
      'Available across Lagos, Abuja FCT & nationwide by schedule'
    ]
  }
];

const state = {
  currency: 'NGN',
  category: 'ALL',
  brand: 'ALL',
  search: '',
  sort: 'featured',
  cart: [],
  paymentMethod: 'Debit / Credit Card (Visa · Mastercard · Verve)'
};

try {
  const saved = JSON.parse(localStorage.getItem('uec_cart_v2') || '[]');
  if (Array.isArray(saved)) state.cart = saved;
} catch {}

function saveCart() {
  try { localStorage.setItem('uec_cart_v2', JSON.stringify(state.cart)); } catch {}
}

function formatMoney(ngn, usd) {
  return state.currency === 'USD'
    ? '$' + Number(usd).toLocaleString('en-US')
    : '₦' + Number(ngn).toLocaleString('en-NG');
}

function showToast(msg) {
  const el = document.getElementById('miniToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2800);
}

/* ---------- 1. HERO 4-SLIDE CINEMATIC CONTROLLER ---------- */
let heroIdx = 0;
let heroTimer = null;

window.goHeroSlide = function (idx) {
  const slides = Array.from(document.querySelectorAll('#heroSlider .hero-slide'));
  const pills = Array.from(document.querySelectorAll('#heroSlider .slider-pill'));
  if (!slides.length) return;
  heroIdx = (idx + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle('active', i === heroIdx));
  pills.forEach((p, i) => p.classList.toggle('active', i === heroIdx));
  restartHeroAuto();
};

window.stepHeroSlide = function (delta) {
  window.goHeroSlide(heroIdx + delta);
};

function restartHeroAuto() {
  clearInterval(heroTimer);
  heroTimer = setInterval(() => window.goHeroSlide(heroIdx + 1), 5200);
}

/* ---------- 2. STICKY SPLIT-SCROLL STORY SYNC ---------- */
let activeStoryIdx = 0;
window.setStoryStep = function (idx) {
  const steps = Array.from(document.querySelectorAll('#storySteps .story-step'));
  const layers = Array.from(document.querySelectorAll('#storyDeck .story-layer'));
  const titleEl = document.getElementById('storyFrameTitle');
  if (idx < 0 || idx >= steps.length) return;
  activeStoryIdx = idx;
  steps.forEach((s, i) => s.classList.toggle('active', i === idx));
  layers.forEach((l, i) => l.classList.toggle('active', i === idx));
  if (titleEl) titleEl.textContent = steps[idx].getAttribute('data-step-title') || '';
};

/* ---------- 3. BRAND JUMP & SHOP ENGINE ---------- */
window.jumpBrand = function (brandName) {
  state.brand = brandName;
  state.category = 'ALL';
  const sel = document.getElementById('brandSelect');
  if (sel) sel.value = brandName;
  syncFilterButtons();
  renderProducts();
  document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
  showToast(`Filtered Online Shop to ${brandName}`);
};

function getFilteredProducts() {
  const q = state.search.trim().toLowerCase();
  let list = UEC_PRODUCTS.filter((p) => {
    if (state.category !== 'ALL' && p.cat !== state.category) return false;
    if (state.brand !== 'ALL' && p.brand !== state.brand) return false;
    if (q) {
      const hay = `${p.name} ${p.brand} ${p.catLabel} ${p.desc} ${p.specs.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  if (state.sort === 'price-asc') list = [...list].sort((a, b) => a.priceNgn - b.priceNgn);
  if (state.sort === 'price-desc') list = [...list].sort((a, b) => b.priceNgn - a.priceNgn);
  return list;
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const countEl = document.getElementById('shopResultCount');
  const items = getFilteredProducts();

  if (countEl) {
    const brandNote = state.brand !== 'ALL' ? ` · Brand: <strong>${state.brand}</strong>` : '';
    countEl.innerHTML = `Showing <strong>${items.length}</strong> verified ophthalmic items &amp; services${brandNote}`;
  }

  if (!items.length) {
    grid.innerHTML = `
      <div style="grid-column:1/-1; background:#fff; border:1px solid var(--line); border-radius:22px; padding:42px 24px; text-align:center;">
        <h3 style="margin:0 0 8px;">No matching equipment found</h3>
        <p style="margin:0 0 16px; color:var(--muted);">Reset filters or contact our Victoria Island desk for special OEM ophthalmic models.</p>
        <button type="button" class="btn btn-navy btn-sm" onclick="resetShopFilters()">Reset All Filters</button>
      </div>`;
    return;
  }

  grid.innerHTML = items.map((p) => `
    <article class="product-card" data-specular>
      <div class="prod-img-wrap" style="cursor:pointer;" onclick="openQuickView('${p.id}')">
        <img src="${p.img}" alt="${p.name}" decoding="async">
        <span class="prod-badge ${p.badgeClass}">${p.badge}</span>
        <span class="prod-brand-pill">${p.brand}</span>
      </div>
      <div class="prod-body">
        <div class="prod-cat">${p.catLabel}</div>
        <h3 class="prod-title" style="cursor:pointer;" onclick="openQuickView('${p.id}')">${p.name}</h3>
        <p class="prod-desc">${p.desc}</p>
        <div class="prod-price-row">
          <span class="prod-price">${formatMoney(p.priceNgn, p.priceUsd)}</span>
          <span class="prod-unit">${p.unit}</span>
        </div>
        <div class="prod-actions">
          <button type="button" class="btn btn-primary btn-sm" onclick="addProductById('${p.id}', false)">+ Add to Cart</button>
          <button type="button" class="btn-quote-icon" onclick="openQuickView('${p.id}')">Specs</button>
        </div>
      </div>
    </article>
  `).join('');
  attachSpecular();
}

window.resetShopFilters = function () {
  state.category = 'ALL';
  state.brand = 'ALL';
  state.search = '';
  state.sort = 'featured';
  document.getElementById('shopSearch').value = '';
  document.getElementById('brandSelect').value = 'ALL';
  document.getElementById('sortSelect').value = 'featured';
  syncFilterButtons();
  renderProducts();
};

window.filterFromFooter = function (cat) {
  state.category = cat;
  state.brand = 'ALL';
  document.getElementById('brandSelect').value = 'ALL';
  syncFilterButtons();
  renderProducts();
};

function syncFilterButtons() {
  document.querySelectorAll('#catTabs .cat-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.cat === state.category);
  });
  document.querySelectorAll('#brandsBar .brand-chip').forEach((b) => {
    b.classList.toggle('active', b.dataset.brand === state.brand);
  });
}

/* ---------- 4. CART & CHECKOUT ENGINE ---------- */
window.addProductById = function (id, openImmediately = false) {
  const prod = UEC_PRODUCTS.find((p) => p.id === id);
  if (!prod) return;
  const existing = state.cart.find((c) => c.id === id);
  if (existing) existing.qty += 1;
  else state.cart.push({ id: prod.id, qty: 1 });
  saveCart();
  renderCart();
  const badge = document.getElementById('headerCartCount');
  if (badge) {
    badge.classList.add('bump');
    setTimeout(() => badge.classList.remove('bump'), 260);
  }
  showToast(`✓ Added "${prod.name}" to your cart`);
  if (openImmediately) openCart();
};

window.updateCartQty = function (id, delta) {
  const item = state.cart.find((c) => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter((c) => c.id !== id);
  saveCart();
  renderCart();
};

function getDeliveryFee() {
  const sel = document.getElementById('deliveryMethod');
  if (!sel || state.cart.length === 0) return { ngn: 0, usd: 0, label: 'Victoria Island Showroom Pickup' };
  const opt = sel.options[sel.selectedIndex];
  return { ngn: Number(opt.dataset.ngn || 0), usd: Number(opt.dataset.usd || 0), label: opt.textContent };
}

function getCartTotals() {
  let subNgn = 0, subUsd = 0, count = 0;
  const detailed = state.cart.map((entry) => {
    const p = UEC_PRODUCTS.find((x) => x.id === entry.id);
    if (!p) return null;
    subNgn += p.priceNgn * entry.qty;
    subUsd += p.priceUsd * entry.qty;
    count += entry.qty;
    return { ...p, qty: entry.qty };
  }).filter(Boolean);
  const ship = getDeliveryFee();
  return {
    items: detailed, count, subNgn, subUsd,
    shipNgn: ship.ngn, shipUsd: ship.usd, shipLabel: ship.label,
    totalNgn: subNgn + ship.ngn, totalUsd: subUsd + ship.usd
  };
}

function renderCart() {
  const totals = getCartTotals();
  document.getElementById('headerCartCount').textContent = String(totals.count);
  const listEl = document.getElementById('cartItemsList');

  if (!totals.items.length) {
    listEl.innerHTML = `
      <div class="cart-empty">
        <div style="font-size:2.4rem; margin-bottom:10px;">🛒</div>
        <strong style="color:#000; display:block; margin-bottom:6px; font-family:var(--font-display); font-size:1.15rem;">Your cart is empty</strong>
        <p style="font-size:0.86rem; margin:0 0 16px;">Add Keeler instruments, consumables, eye supplements, or clinical consultations to check out or generate a Hospital Pro-Forma Invoice.</p>
        <button type="button" class="btn btn-navy btn-sm" onclick="closeCart()">Browse Online Shop</button>
      </div>`;
  } else {
    listEl.innerHTML = totals.items.map((item) => `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.name}">
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-meta">${item.brand} · ${formatMoney(item.priceNgn, item.priceUsd)} each</div>
          <div class="cart-item-foot">
            <div class="qty-stepper">
              <button type="button" onclick="updateCartQty('${item.id}', -1)" aria-label="Decrease">−</button>
              <span>${item.qty}</span>
              <button type="button" onclick="updateCartQty('${item.id}', 1)" aria-label="Increase">+</button>
            </div>
            <strong style="font-size:0.9rem; color:#000;">${formatMoney(item.priceNgn * item.qty, item.priceUsd * item.qty)}</strong>
          </div>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('cartSubtotal').textContent = formatMoney(totals.subNgn, totals.subUsd);
  document.getElementById('cartShipping').textContent = totals.shipNgn === 0 ? 'Free' : formatMoney(totals.shipNgn, totals.shipUsd);
  document.getElementById('cartTotal').textContent = formatMoney(totals.totalNgn, totals.totalUsd);
}

function openCart() {
  document.getElementById('cartBackdrop').classList.add('open');
  document.getElementById('cartDrawer').classList.add('open');
}

window.closeCart = function () {
  document.getElementById('cartBackdrop').classList.remove('open');
  document.getElementById('cartDrawer').classList.remove('open');
};

window.openQuickView = function (id) {
  const p = UEC_PRODUCTS.find((x) => x.id === id);
  if (!p) return;
  document.getElementById('qvBrand').textContent = `${p.brand} · ${p.catLabel}`;
  document.getElementById('qvTitle').textContent = p.name;
  document.getElementById('qvBody').innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px,1fr)); gap:22px; align-items:start;">
      <div style="border-radius:18px; overflow:hidden; border:1px solid var(--line); background:#f4f7fc;">
        <img src="${p.img}" alt="${p.name}" style="width:100%; aspect-ratio:4/3; object-fit:cover;">
      </div>
      <div>
        <div style="font-family:var(--font-display); font-size:1.75rem; font-weight:900; color:#000; margin-bottom:4px;">${formatMoney(p.priceNgn, p.priceUsd)}</div>
        <div style="font-size:0.82rem; color:var(--emerald); font-weight:800; margin-bottom:12px;">✓ ${p.unit} · Genuine OEM Warranty &amp; Nationwide Delivery</div>
        <p style="font-size:0.9rem; color:var(--muted); margin:0 0 14px;">${p.desc}</p>
        <ul class="bento-checks" style="margin-bottom:18px;">
          ${p.specs.map((s) => `<li>${s}</li>`).join('')}
        </ul>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-flash" onclick="addProductById('${p.id}', true); closeQuickView();">Add to Cart &amp; Checkout</button>
          <a href="https://wa.me/2348033466876?text=${encodeURIComponent(`Hello Unique Eye Centre Ltd, I would like to order or request a quote for: ${p.name} (${p.brand}).`)}" target="_blank" rel="noopener" class="btn btn-whatsapp">WhatsApp Inquiry</a>
        </div>
      </div>
    </div>`;
  document.getElementById('quickViewModal').classList.add('open');
};

window.closeQuickView = function () {
  document.getElementById('quickViewModal').classList.remove('open');
};

window.openCheckout = function (preferQuote = false) {
  const totals = getCartTotals();
  if (!totals.items.length && !preferQuote) {
    showToast('Add an item to your cart first to check out.');
    return;
  }
  closeCart();
  document.getElementById('checkoutFormWrap').style.display = 'block';
  document.getElementById('checkoutSuccessWrap').style.display = 'none';

  if (preferQuote) {
    state.paymentMethod = 'Institutional Pro-Forma Invoice / LPO';
    document.querySelectorAll('#payMethods .pay-opt').forEach((b) => {
      b.classList.toggle('active', b.dataset.pay === state.paymentMethod);
    });
  }

  const mini = document.getElementById('checkoutSummaryMini');
  if (totals.items.length) {
    mini.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <strong style="color:#000;">Order Summary (${totals.count} item${totals.count > 1 ? 's' : ''})</strong>
        <strong style="color:var(--crimson); font-family:var(--font-display); font-size:1.18rem;">${formatMoney(totals.totalNgn, totals.totalUsd)}</strong>
      </div>
      <div style="color:var(--muted); font-size:0.83rem; display:grid; gap:4px;">
        ${totals.items.map((i) => `<div>• ${i.qty}× ${i.name} (${formatMoney(i.priceNgn * i.qty, i.priceUsd * i.qty)})</div>`).join('')}
        <div style="margin-top:4px; color:#000;"><strong>Fulfillment:</strong> ${totals.shipLabel}</div>
      </div>`;
  } else {
    mini.innerHTML = `
      <strong style="color:#000; display:block; margin-bottom:4px;">Institutional Pro-Forma / Multi-State Hospital Quotation</strong>
      <span style="color:var(--muted); font-size:0.83rem;">List your desired Keeler / ophthalmic instruments or clinic setup scope below and our Victoria Island HQ desk will issue an official Pro-Forma Invoice promptly.</span>`;
  }

  document.getElementById('checkoutModal').classList.add('open');
};

window.closeCheckout = function () {
  document.getElementById('checkoutModal').classList.remove('open');
};

/* ---------- 5. SPECULAR MOUSE-FOLLOW GLOW ---------- */
function attachSpecular() {
  document.querySelectorAll('[data-specular]').forEach((card) => {
    if (card._specBound) return;
    card._specBound = true;
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    }, { passive: true });
  });
}

/* ---------- 6. ANIMATED KPI COUNT-UP + SCROLL REVEALS + SCROLL CHOREOGRAPHY ---------- */
function initScrollEffects() {
  const header = document.getElementById('siteHeader');
  const progress = document.getElementById('scrollProgress');
  const expandEl = document.getElementById('expandStage');
  const storySteps = Array.from(document.querySelectorAll('#storySteps .story-step'));
  const navLinks = Array.from(document.querySelectorAll('#mainNav > a[href^="#"]'));
  const sections = navLinks.map((a) => {
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('#') || href.length < 2) return null;
    try { return document.querySelector(href); } catch { return null; }
  }).filter(Boolean);

  // Progressive Scroll Reveal Observer (NEVER hides content permanently!)
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const revealVisibleNow = () => {
    const vh = window.innerHeight || 900;
    revealEls.forEach((el) => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 1.08) el.classList.add('in');
    });
  };

  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal-ready');
    const revObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          revObs.unobserve(en.target);
        }
      });
    }, { threshold: 0.02, rootMargin: '80px 0px 80px 0px' });
    revealEls.forEach((el) => revObs.observe(el));
    revealVisibleNow();
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  // Animated Count-Up KPI Numbers
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      countObs.unobserve(el);
      const target = parseFloat(el.dataset.countTo || '0');
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const dur = 1150;
      const start = performance.now();
      function step(now) {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = target * eased;
        el.textContent = prefix + (decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-US')) + suffix;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.35 });
  document.querySelectorAll('[data-count-to]').forEach((el) => countObs.observe(el));

  // Unified 60/120fps rAF Scroll Handler
  let ticking = false;
  function onScrollFrame() {
    const sy = window.scrollY || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    // 1. Scroll progress bar + reveal sweep safety
    if (progress) progress.style.transform = `scaleX(${Math.min(1, sy / maxScroll)})`;
    revealVisibleNow();

    // 2. Transparent-to-frosted floating liquid glass header
    if (header) header.classList.toggle('scrolled', sy > 60);

    // 3. Nearest-to-center Pinned Story Step sync
    if (storySteps.length) {
      const targetY = window.innerHeight * 0.44;
      let bestIdx = activeStoryIdx;
      let bestDist = Infinity;
      for (let i = 0; i < storySteps.length; i++) {
        const rect = storySteps[i].getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
        const dist = Math.abs((rect.top + rect.height * 0.5) - targetY);
        if (dist < bestDist) { bestDist = dist; bestIdx = i; }
      }
      if (bestIdx !== activeStoryIdx) window.setStoryStep(bestIdx);
    }

    // 4. Center-to-Full-Width Scroll-Expanding Community Stage
    if (expandEl) {
      const r = expandEl.getBoundingClientRect();
      const vis = 1 - Math.min(1, Math.max(0, Math.abs(r.top + r.height * 0.35 - window.innerHeight * 0.55) / (window.innerHeight * 0.7)));
      expandEl.style.setProperty('--expand-scale', (0.955 + vis * 0.045).toFixed(4));
    }

    // 5. Active section nav highlight
    let currentId = '';
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 160) currentId = '#' + sec.id;
    }
    if (currentId) {
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === currentId));
    }

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScrollFrame);
    }
  }, { passive: true });
  onScrollFrame();
}

document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  renderCart();
  attachSpecular();
  initScrollEffects();

  // Start Hero Auto-Advance with Pause on Hover
  const sliderEl = document.getElementById('heroSlider');
  if (sliderEl) {
    sliderEl.addEventListener('mouseenter', () => clearInterval(heroTimer));
    sliderEl.addEventListener('mouseleave', restartHeroAuto);
    restartHeroAuto();
  }

  // Currency Select (Compact Header Dropdown)
  const currSel = document.getElementById('headerCurrSelect');
  if (currSel) {
    currSel.addEventListener('change', (e) => {
      state.currency = e.target.value;
      renderProducts();
      renderCart();
      showToast(`Prices switched to ${state.currency === 'USD' ? '$ USD' : '₦ NGN'}`);
    });
  }

  // Category Tabs
  document.querySelectorAll('#catTabs .cat-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.category = tab.dataset.cat;
      syncFilterButtons();
      renderProducts();
    });
  });

  // Brand Ribbon Click
  document.querySelectorAll('#brandsBar .brand-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.brand = chip.dataset.brand;
      document.getElementById('brandSelect').value = state.brand;
      syncFilterButtons();
      renderProducts();
      document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Search & Selects
  document.getElementById('brandSelect').addEventListener('change', (e) => {
    state.brand = e.target.value;
    syncFilterButtons();
    renderProducts();
  });
  document.getElementById('sortSelect').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderProducts();
  });
  document.getElementById('shopSearch').addEventListener('input', (e) => {
    state.search = e.target.value;
    renderProducts();
  });

  // Cart Controls
  document.getElementById('openCartBtn').addEventListener('click', openCart);
  document.getElementById('closeCartBtn').addEventListener('click', closeCart);
  document.getElementById('cartBackdrop').addEventListener('click', closeCart);
  document.getElementById('deliveryMethod').addEventListener('change', renderCart);
  document.getElementById('proceedCheckoutBtn').addEventListener('click', () => openCheckout(false));

  // Mobile Menu Toggle + Outside-Click Auto-Close
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mainNav = document.getElementById('mainNav');
  window.closeMobileMenu = function () {
    if (mainNav) mainNav.classList.remove('open');
    if (mobileBtn) {
      mobileBtn.setAttribute('aria-expanded', 'false');
      mobileBtn.textContent = '☰';
    }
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
  document.querySelectorAll('#mainNav a').forEach((a) => {
    a.addEventListener('click', () => window.closeMobileMenu());
  });

  // Escape key dismisses active modals, cart sheet, and mobile drawer
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.closeCart();
      window.closeQuickView();
      window.closeCheckout();
      if (window.closeMobileMenu) window.closeMobileMenu();
    }
  });

  // Payment Method Selector
  document.querySelectorAll('#payMethods .pay-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.paymentMethod = btn.dataset.pay;
      document.querySelectorAll('#payMethods .pay-opt').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  // Checkout Submission
  document.getElementById('checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const totals = getCartTotals();
    const orderRef = 'UEC-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));
    const name = document.getElementById('coName').value.trim();
    const org = document.getElementById('coOrg').value.trim();
    const phone = document.getElementById('coPhone').value.trim();
    const email = document.getElementById('coEmail').value.trim();
    const region = document.getElementById('coState').value;
    const addr = document.getElementById('coAddress').value.trim();
    const note = document.getElementById('coNote').value.trim();

    const itemsText = totals.items.length
      ? totals.items.map((i) => `${i.qty}x ${i.name} (${formatMoney(i.priceNgn * i.qty, i.priceUsd * i.qty)})`).join('\n')
      : 'Institutional Pro-Forma Quote Request';
    const totalStr = totals.items.length ? formatMoney(totals.totalNgn, totals.totalUsd) : 'Per Official Pro-Forma Quote';

    const waBody =
      `Hello Unique Eye Centre Limited,\n\n` +
      `NEW ONLINE ORDER / PRO-FORMA REQUEST\n` +
      `Ref: ${orderRef}\n` +
      `Customer: ${name}${org ? ` (${org})` : ''}\n` +
      `Phone: ${phone}\nEmail: ${email}\n` +
      `Delivery: ${addr}, ${region}\n` +
      `Fulfillment: ${totals.shipLabel}\n` +
      `Payment Method: ${state.paymentMethod}\n\n` +
      `Items:\n${itemsText}\n\n` +
      `Total: ${totalStr}\n` +
      (note ? `Notes: ${note}\n` : '');

    const waUrl = `https://wa.me/2348033466876?text=${encodeURIComponent(waBody)}`;
    const mailUrl = `mailto:uniqueeyecustomerservice@gmail.com?subject=${encodeURIComponent(`Unique Eye Centre Order ${orderRef} — ${name}`)}&body=${encodeURIComponent(waBody)}`;

    document.getElementById('checkoutFormWrap').style.display = 'none';
    const okWrap = document.getElementById('checkoutSuccessWrap');
    okWrap.style.display = 'block';
    okWrap.innerHTML = `
      <div class="order-success-box">
        <div class="success-check">✓</div>
        <h3 style="margin:0 0 6px;">Order Reference ${orderRef} Created!</h3>
        <p style="margin:0; color:var(--muted); font-size:0.9rem;">
          Thank you, <strong>${name}</strong>. Send your summary straight to our Victoria Island &amp; multi-state sales desk via WhatsApp or Email for instant dispatch confirmation, card payment link, or stamped Pro-Forma Invoice.
        </p>
        <div class="receipt-box">
          <div><strong>Reference:</strong> ${orderRef}</div>
          <div><strong>Payment Method:</strong> ${state.paymentMethod}</div>
          <div><strong>Destination:</strong> ${addr}, ${region}</div>
          <div style="margin-top:8px; padding-top:8px; border-top:1px solid var(--line);">
            <strong>Items:</strong><br>${itemsText.replace(/\n/g, '<br>')}
          </div>
          <div style="margin-top:8px; font-family:var(--font-display); font-size:1.1rem; color:var(--crimson);"><strong>Total: ${totalStr}</strong></div>
        </div>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-lg">💬 Confirm Order on WhatsApp (0803 346 6876)</a>
          <a href="${mailUrl}" class="btn btn-navy btn-lg">✉ Email Receipt</a>
          <button type="button" class="btn btn-outline" onclick="window.print()">🖨 Print Receipt</button>
        </div>
      </div>`;

    state.cart = [];
    saveCart();
    renderCart();
  });

  // Appointment Form Submission
  document.getElementById('bookingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('bkName').value.trim();
    const phone = document.getElementById('bkPhone').value.trim();
    const email = document.getElementById('bkEmail').value.trim();
    const type = document.getElementById('bkType').value;
    const branch = document.getElementById('bkBranch').value;
    const date = document.getElementById('bkDate').value || 'Next Available Slot';
    const org = document.getElementById('bkOrg').value.trim();
    const notes = document.getElementById('bkNotes').value.trim();

    const msg =
      `Hello Unique Eye Centre Limited,\n\n` +
      `APPOINTMENT / CONSULTATION REQUEST\n` +
      `Name: ${name}${org ? ` (${org})` : ''}\n` +
      `Phone: ${phone} | Email: ${email}\n` +
      `Purpose: ${type}\n` +
      `Branch: ${branch}\n` +
      `Preferred Date: ${date}\n` +
      (notes ? `Notes: ${notes}` : '');

    const waUrl = `https://wa.me/2348033466876?text=${encodeURIComponent(msg)}`;
    const toast = document.getElementById('bookingSuccess');
    toast.style.display = 'block';
    toast.innerHTML = `
      <strong>✓ Appointment Request Ready for ${name}!</strong><br>
      Purpose: <em>${type}</em> at <em>${branch}</em> (${date}).<br>
      <div style="margin-top:10px; display:flex; gap:10px; flex-wrap:wrap;">
        <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">💬 Send Instant Confirmation on WhatsApp</a>
        <a href="mailto:uniqueeyecustomerservice@gmail.com?subject=${encodeURIComponent(`Appointment Request: ${type} — ${name}`)}&body=${encodeURIComponent(msg)}" class="btn btn-navy btn-sm">✉ Send via Email</a>
      </div>`;
    showToast('✓ Appointment summary prepared!');
  });
});
