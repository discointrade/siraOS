/* ==========================================================================
   UNIQUE SIGHT & HOPE FOUNDATION — Registered & Established Global NGO
   Giving Sight. Restoring Hope. Transforming Lives.
   Global USD Default · PayPal Express Default · Interactive Vision Simulator
   Live Impact Multiplier Slider · 2x Employer Match · Cloudflare D1 Ledger
   ========================================================================== */
(function () {
  'use strict';

  // Rates relative to USD (Global Default)
  const CAMPAIGN_GOAL_USD = 1000000;
  const FX_FROM_USD = { USD: 1, GBP: 0.79, EUR: 0.92, CAD: 1.37, NGN: 1540 };
  const SYM = { USD: '$', GBP: '£', EUR: '€', CAD: 'CA$', NGN: '₦' };

  const CAUSES = [
    {
      id: 'comprehensive_exam',
      icon: '👁️',
      title: 'Free Eye Exam & Glaucoma Screening',
      desc: 'Funds a full dilated optometry evaluation, autorefraction & painless iCare glaucoma pressure check for 1 underserved patient.',
      usd: 10,
      badge: '1 Full Clinical Screening'
    },
    {
      id: 'reading_glasses',
      icon: '👓',
      title: 'Complete Prescription Eyeglasses',
      desc: 'Provides a clinical refraction, durable optical frame, and custom anti-glare prescription lenses for an adult in need.',
      usd: 25,
      badge: 'Exam + Custom Rx Glasses'
    },
    {
      id: 'child_glasses',
      icon: '🎒',
      title: 'Schoolchild Clear-Vision Kit',
      desc: 'Restores classroom sight for a child from a low-income family with a pediatric exam & impact-resistant flexible myopia frame.',
      usd: 35,
      badge: '1 Child Back to Learning'
    },
    {
      id: 'glaucoma_care',
      icon: '💧',
      title: '6-Month Silent Glaucoma Rescue',
      desc: 'Protects optic nerve sight with ongoing IOP monitoring, specialist follow-ups, and 6 months of sight-preserving eye drops.',
      usd: 75,
      badge: '6 Months Sight Protection'
    },
    {
      id: 'cataract_surgery',
      icon: '✨',
      title: 'Sight-Restoring Cataract Surgery',
      desc: 'Sponsors full pre-op biometry, foldable intraocular lens (IOL), surgical consumables, and post-op care for 1 blind senior.',
      usd: 180,
      badge: 'Restores 1 Blindness Case'
    },
    {
      id: 'community_outreach',
      icon: '🌍',
      title: 'Global Mobile Eye Outreach Camp',
      desc: 'Deploys certified optometrists, Keeler handheld slit lamps, iCare tonometers & 40+ glasses to an underserved community.',
      usd: 500,
      badge: '80+ Screenings · 40+ Glasses'
    }
  ];

  const RAILS = [
    {
      id: 'PayPal Global Express (USD Default · 200+ Countries)',
      key: 'paypal',
      title: 'PayPal Global Giving',
      badge: 'Global Default · 200+ Countries',
      badgeType: 'paypal',
      isPaypal: true,
      logos: [
        { src: 'media/brand/paypal-pill.svg', alt: 'PayPal' },
        { src: 'media/brand/visa.svg', alt: 'Visa' },
        { src: 'media/brand/mastercard.svg', alt: 'Mastercard' }
      ],
      sub: 'Instant global donation in USD, GBP, EUR, or CAD via PayPal Balance, Pay Later, or any Debit/Credit card — no PayPal account needed.'
    },
    {
      id: 'Stripe 3DS Global Cards · Apple Pay · Google Pay',
      key: 'stripe',
      title: 'Global Cards & Apple / Google Pay',
      badge: 'Instant · Worldwide',
      badgeType: '',
      logos: [
        { src: 'media/brand/stripe.svg', alt: 'Stripe' },
        { src: 'media/brand/apple_pay.svg', alt: 'Apple Pay' },
        { src: 'media/brand/google_pay.svg', alt: 'Google Pay' },
        { src: 'media/brand/american_express.svg', alt: 'Amex' }
      ],
      sub: 'Visa, Mastercard, American Express, Discover, Apple Pay & Google Pay with 256-bit 3D-Secure verification.'
    },
    {
      id: 'International SWIFT Wire & Fidelity Bank (4011143531 · 0% Fee)',
      key: 'wire',
      title: 'SWIFT Wire & Direct Bank (0% Fee)',
      badge: '0% Fee · 100% Net',
      badgeType: 'zero',
      logos: [
        { src: 'media/brand/bank_wire.svg', alt: 'Bank Wire' },
        { src: 'media/brand/sepa.svg', alt: 'SEPA / SWIFT' }
      ],
      sub: 'USD/GBP/EUR international wire or direct 0%-fee NIBSS transfer to Fidelity Bank 4011143531 (Unique Eye Centre Ltd).'
    },
    {
      id: 'Paystack & Flutterwave (Africa Instant Cards · Mobile Money)',
      key: 'africa',
      title: 'Paystack · Flutterwave · OPay',
      badge: 'Africa Instant',
      badgeType: '',
      logos: [
        { src: 'media/brand/paystack.svg', alt: 'Paystack' },
        { src: 'media/brand/flutterwave.svg', alt: 'Flutterwave' },
        { src: 'media/brand/opay.svg', alt: 'OPay' }
      ],
      sub: 'Instant pan-African Visa, Mastercard, Verve, Mobile Money, USSD & OPay local settlement.'
    },
    {
      id: 'Corporate CSR / NGO / Church / Alumni Grant Pledge',
      key: 'csr',
      title: 'Corporate / Foundation CSR Grant',
      badge: 'Stamped Letter',
      badgeType: 'zero',
      logos: [],
      sub: 'Generates an official Foundation Sponsorship Letter & Tax-Ready Acknowledgment for corporate, church, or NGO approval.'
    }
  ];

  const QUICK_AMOUNTS = {
    USD: [10, 25, 50, 100, 180, 500],
    GBP: [10, 20, 40, 80, 150, 400],
    EUR: [10, 25, 50, 100, 170, 450],
    CAD: [15, 35, 70, 140, 250, 680],
    NGN: [15000, 38500, 75000, 150000, 275000, 750000]
  };

  const state = {
    currency: 'USD',
    frequency: 'once',
    causeId: 'reading_glasses',
    amountInput: 25,
    coverFees: false,
    railKey: 'paypal',
    programRegion: 'Global Relief Pool (Where Most Needed)',
    summary: null,
    lastDonation: null,
    payConfig: null
  };

  function getLivePayCfg() {
    return state.payConfig || (window.UEC && typeof UEC.getPaymentConfig === 'function' ? UEC.getPaymentConfig() : null);
  }
  function getLiveBankInfo() {
    const b = (getLivePayCfg()?.gateways?.bank_transfer) || {};
    return {
      enabled: b.enabled !== false,
      bankName: b.bank_name || 'Fidelity Bank',
      acctNo: b.account_number || '4011143531',
      acctName: b.account_name || 'Unique Eye Centre Ltd',
      swift: b.swift_bic || '',
      usd: b.usd_domiciliary_account || '',
      gbp: b.gbp_domiciliary_account || '',
      eur: b.eur_domiciliary_account || ''
    };
  }

  function usdToCur(usd, curr) {
    const c = curr || state.currency;
    const raw = Number(usd || 0) * (FX_FROM_USD[c] || 1);
    if (raw <= 0) return 0;
    if (c === 'NGN') return raw >= 10000 ? Math.round(raw / 500) * 500 : Math.round(raw / 50) * 50;
    return raw >= 10 ? Math.round(raw) : Math.round(raw * 100) / 100;
  }

  function curToUsd(amt, curr) {
    const c = curr || state.currency;
    return Number(amt || 0) / (FX_FROM_USD[c] || 1);
  }

  function getLocalCurr() {
    try {
      const c = (window.UEC && typeof UEC.getVisitorLocalCurrency === 'function')
        ? UEC.getVisitorLocalCurrency()
        : (window.UEC && typeof UEC.getCurrency === 'function' ? UEC.getCurrency() : 'USD');
      return FX_FROM_USD[c] ? c : 'USD';
    } catch { return 'USD'; }
  }

  function formatEquivSub(usdAmount, verbose = false) {
    const u = Math.max(0, Number(usdAmount || 0));
    const local = getLocalCurr();
    if (state.currency === 'USD') {
      if (local !== 'USD' && FX_FROM_USD[local]) {
        const val = fmtCur(usdToCur(u, local), local);
        return verbose ? `≈ ${val} ${local} (Your Local Currency)` : `≈ ${val} ${local}`;
      }
      const gbp = fmtCur(usdToCur(u, 'GBP'), 'GBP');
      const eur = fmtCur(usdToCur(u, 'EUR'), 'EUR');
      const ngn = fmtCur(usdToCur(u, 'NGN'), 'NGN');
      return verbose ? `≈ ${gbp} GBP · ${eur} EUR · ${ngn} NGN` : `≈ ${gbp} · ${eur}`;
    }
    const usdStr = fmtCur(u, 'USD');
    return verbose ? `≈ ${usdStr} USD (Global USD Base)` : `≈ ${usdStr} USD`;
  }

  function fmtCur(amount, curr) {
    const c = curr || state.currency;
    const n = Number(amount || 0);
    const sym = SYM[c] || '$';
    if (c === 'NGN') return sym + Math.round(n).toLocaleString('en-US');
    const hasCents = Math.abs(n % 1) > 0.005;
    return sym + n.toLocaleString('en-US', {
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: 2
    });
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function effectiveAmountInput() {
    const base = Math.max(0, Number(state.amountInput || 0));
    if (!state.coverFees) return base;
    return state.currency === 'NGN' ? Math.round(base * 1.03) : Math.round(base * 1.03 * 100) / 100;
  }

  function computeImpactPreview(amountUsd, causeId) {
    const u = Math.max(0, Number(amountUsd || 0));
    if (causeId === 'cataract_surgery' && u >= 180) {
      const s = Math.floor(u / 180);
      const rem = u - s * 180;
      return {
        exams: s * 2 + Math.floor(rem / 10),
        glasses: s + Math.floor(rem / 25),
        children: Math.floor(u / 35),
        surgeries: s
      };
    }
    if (causeId === 'community_outreach' && u >= 500) {
      const c = Math.floor(u / 500);
      return {
        exams: c * 80,
        glasses: c * 40,
        children: c * 25,
        surgeries: c
      };
    }
    return {
      exams: Math.max(1, Math.floor(u / 10)),
      glasses: Math.floor(u / 25),
      children: Math.floor(u / 35),
      surgeries: Math.floor(u / 180)
    };
  }

  async function apiCall(route, opts = {}) {
    if (window.UEC && typeof window.UEC.api === 'function') {
      return await window.UEC.api(route, opts);
    }
    const basePart = route.split('?')[0];
    const qsPart = route.includes('?') ? '&' + route.split('?')[1] : '';
    const url = 'https://unique-eye-api.discointrade-378.workers.dev/api/index.php?route=' + encodeURIComponent(basePart) + qsPart;
    const res = await fetch(url, {
      method: opts.method || 'GET',
      headers: opts.body ? { 'Content-Type': 'application/json' } : undefined,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    const data = await res.json();
    if (!res.ok || data.ok === false) throw new Error(data.error || 'Request failed');
    return data;
  }

  function toast(msg) {
    if (window.UEC && typeof window.UEC.showToast === 'function') window.UEC.showToast(msg);
  }

  /* ========================================================================
     1. ANIMATED LANDING PAGE BANNER INITIALIZER (index.html)
     ======================================================================== */
  function initLandingBanner() {
    const banner = document.getElementById('ushfLandingBanner');
    if (!banner) return;

    const rotEl = document.getElementById('ushfRotatorText');
    const rotItems = [
      { usd: 10, text: 'funds a full dilated eye exam & painless glaucoma screening for a patient in need' },
      { usd: 25, text: 'provides custom prescription eyeglasses to restore daily work & independence' },
      { usd: 35, text: 'equips a schoolchild with a clear-vision kit to see the classroom board again' },
      { usd: 180, text: 'sponsors complete sight-restoring cataract surgery for an indigent senior' },
      { usd: 0, text: 'Give from 200+ countries in USD (with live local currency equivalent) via PayPal Global Express' }
    ];
    let idx = 0;
    function renderRotator() {
      if (!rotEl) return;
      const item = rotItems[idx];
      if (item.usd > 0) {
        rotEl.innerHTML = `<strong>$${item.usd} USD</strong> <small style="opacity:0.86;font-weight:700;">(${formatEquivSub(item.usd, false)})</small> ${item.text}`;
      } else {
        rotEl.textContent = item.text;
      }
    }
    if (rotEl) {
      renderRotator();
      setInterval(() => {
        rotEl.classList.add('fading');
        setTimeout(() => {
          idx = (idx + 1) % rotItems.length;
          renderRotator();
          rotEl.classList.remove('fading');
        }, 320);
      }, 4200);
    }

    function paintBannerStats(payload) {
      const goalUsd = Math.max(CAMPAIGN_GOAL_USD, Number((payload && payload.campaign_goal_usd) || 0));
      const s = (payload && payload.summary) || {};
      const raisedUsd = Number(s.total_raised_usd ?? (Number(s.total_raised_ngn || 0) / 1540));
      const raisedEl = document.getElementById('ushfBannerRaised');
      const benEl = document.getElementById('ushfBannerBeneficiaries');
      const pctEl = document.getElementById('ushfBannerPct');
      const fillEl = document.getElementById('ushfBannerFill');
      const goalEl = document.getElementById('ushfBannerGoal');
      const pct = Math.min(100, Math.max(0, Math.round((raisedUsd / goalUsd) * 100)));
      const local = getLocalCurr();
      const raisedEq = formatEquivSub(raisedUsd, false);
      const goalEq = formatEquivSub(goalUsd, false);
      if (raisedEl) raisedEl.innerHTML = `${fmtCur(raisedUsd, 'USD')} USD<small class="ushf-bm-equiv">${raisedEq}</small>`;
      if (benEl && payload && payload.summary) benEl.textContent = String(Math.max(0, Number(s.exams_funded || 0) + Number(s.glasses_funded || 0) + Number(s.surgeries_funded || 0)));
      if (pctEl) pctEl.textContent = `2026-2027 Global Goal (${pct}%)`;
      if (goalEl) goalEl.innerHTML = `<span>${fmtCur(goalUsd, 'USD')} USD</span><small class="ushf-banner-goal-sub">${goalEq}</small>`;
      if (fillEl && payload && payload.summary) fillEl.style.width = Math.max(10, pct) + '%';
      renderRotator();

      // Update homepage quick-give pills with USD primary + local equivalent sub-text
      document.querySelectorAll('.ushf-qg-chip[data-qg-usd]').forEach((chip) => {
        const u = Number(chip.getAttribute('data-qg-usd') || 0);
        const lbl = chip.getAttribute('data-qg-lbl') || '';
        const eq = local !== 'USD' ? `≈ ${fmtCur(usdToCur(u, local), local)} ${local}` : `≈ ${fmtCur(usdToCur(u, 'GBP'), 'GBP')} GBP`;
        chip.innerHTML = `<span><strong>$${u} USD</strong> <small>${lbl}</small></span><span class="ushf-qg-equiv">${eq}</span>`;
      });
    }

    paintBannerStats(null);
    apiCall('foundation/summary').then((data) => {
      state.summary = data;
      paintBannerStats(data);
    }).catch(() => {});

    window.addEventListener('uec:currency-change', () => paintBannerStats(state.summary));
    window.addEventListener('uec:geo-ready', () => paintBannerStats(state.summary));
    if (window.UEC && UEC.geoReady) UEC.geoReady.then(() => paintBannerStats(state.summary));
  }

  /* ========================================================================
     2. INTERACTIVE VISION CLARITY SIMULATOR ("See What Your Gift Restores")
     ======================================================================== */
  function initVisionClaritySimulator() {
    const stage = document.getElementById('ushfVisionSimStage');
    const range = document.getElementById('ushfVisionSimRange');
    const impaired = document.getElementById('ushfVisionImpaired');
    const divider = document.getElementById('ushfVisionDivider');
    const leftLbl = document.getElementById('ushfVsimLeftLbl');
    if (!stage || !range || !impaired || !divider) return;

    const modeLabels = {
      cataract: 'Untreated Cataract Cloudiness',
      myopia: 'Uncorrected Severe Myopia (-5.50D)',
      glaucoma: 'Silent Glaucoma Tunnel Loss'
    };

    function applyPos(val) {
      const pct = Math.max(4, Math.min(96, Number(val)));
      impaired.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      divider.style.left = pct + '%';
    }

    range.addEventListener('input', () => applyPos(range.value));
    applyPos(50);

    document.querySelectorAll('[data-vsim-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.getAttribute('data-vsim-mode');
        stage.setAttribute('data-mode', m);
        document.querySelectorAll('[data-vsim-mode]').forEach((b) => b.classList.toggle('active', b === btn));
        if (leftLbl) leftLbl.textContent = modeLabels[m] || modeLabels.cataract;
      });
    });
  }

  /* ========================================================================
     3. FULL GLOBAL ONLINE DONATION PLATFORM (outreach.html)
     ======================================================================== */
  function initDonationPlatform() {
    const root = document.getElementById('sight-hope-foundation');
    if (!root) return;

    initVisionClaritySimulator();

    // Donations ALWAYS default to USD ($) worldwide — visitor's local currency is shown as sub-text underneath!
    state.currency = 'USD';
    const urlParams = new URLSearchParams(window.location.search);
    const presetUsd = Number(urlParams.get('donate') || 0);
    const presetCause = urlParams.get('cause') || '';
    if (presetCause && CAUSES.some((c) => c.id === presetCause)) {
      state.causeId = presetCause;
    }
    if (presetUsd >= 5) {
      state.amountInput = usdToCur(presetUsd, state.currency);
      const matchCause = CAUSES.find((c) => c.usd === presetUsd);
      if (matchCause) state.causeId = matchCause.id;
    } else {
      const cObj = CAUSES.find((c) => c.id === state.causeId) || CAUSES[1];
      state.amountInput = usdToCur(cObj.usd, state.currency);
    }

    function syncCurrencyPillsUI() {
      document.querySelectorAll('[data-ushf-curr]').forEach((x) => {
        x.classList.toggle('active', x.getAttribute('data-ushf-curr') === state.currency);
      });
    }

    function renderCauses() {
      const host = document.getElementById('ushfCauseGrid');
      if (!host) return;
      host.innerHTML = CAUSES.map((c) => {
        const displayPrice = fmtCur(usdToCur(c.usd, state.currency), state.currency);
        const equivSub = formatEquivSub(c.usd, false);
        return `
          <button type="button" class="ushf-cause-card ${state.causeId === c.id ? 'active' : ''}" data-cause-id="${c.id}">
            <div class="ushf-cause-top">
              <span class="ushf-cause-ico" aria-hidden="true">${c.icon}</span>
              <span class="ushf-cause-price-stack">
                <span class="ushf-cause-price">${displayPrice} ${state.currency}</span>
                <span class="ushf-cause-equiv">${equivSub}</span>
              </span>
            </div>
            <h4 class="ushf-cause-title">${c.title}</h4>
            <p class="ushf-cause-desc">${c.desc}</p>
            <span class="ushf-cause-tag">✓ ${c.badge}</span>
          </button>`;
      }).join('');
      host.querySelectorAll('[data-cause-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cid = btn.getAttribute('data-cause-id');
          const c = CAUSES.find((x) => x.id === cid);
          if (!c) return;
          state.causeId = cid;
          state.amountInput = usdToCur(c.usd, state.currency);
          syncAmountControls();
          renderCauses();
          renderAmountChips();
          renderImpactPanel();
        });
      });
    }

    function renderVisionSimPrices() {
      document.querySelectorAll('[data-vsim-mode][data-vsim-usd]').forEach((btn) => {
        const u = Number(btn.getAttribute('data-vsim-usd') || 0);
        const lbl = btn.getAttribute('data-vsim-label') || '';
        const mainAmt = fmtCur(usdToCur(u, state.currency), state.currency);
        btn.innerHTML = `<span>${lbl} · <strong>${mainAmt} ${state.currency}</strong></span><small class="ushf-vsim-equiv">${formatEquivSub(u, false)}</small>`;
      });
    }

    function renderSliderTicks() {
      document.querySelectorAll('#ushfSliderTicks [data-tick-usd]').forEach((el) => {
        const u = Number(el.getAttribute('data-tick-usd') || 0);
        const lbl = el.getAttribute('data-tick-lbl') || '';
        const mainAmt = fmtCur(usdToCur(u, state.currency), state.currency);
        el.innerHTML = `<strong>${mainAmt} ${state.currency}</strong> <span>${lbl}</span><small class="ushf-tick-equiv">${formatEquivSub(u, false)}</small>`;
      });
    }

    function syncAmountControls() {
      const inp = document.getElementById('ushfAmountInput');
      if (inp) inp.value = String(state.amountInput);
      const slider = document.getElementById('ushfImpactSlider');
      if (slider) {
        const usdVal = Math.max(10, Math.min(2500, Math.round(curToUsd(state.amountInput, state.currency))));
        slider.value = String(usdVal);
      }
      const sliderReadout = document.getElementById('ushfSliderReadout');
      const usdValEq = curToUsd(state.amountInput, state.currency);
      if (sliderReadout) sliderReadout.innerHTML = `<span class="ushf-sr-main">${fmtCur(state.amountInput, state.currency)} ${state.currency}</span><small class="ushf-sr-sub">${formatEquivSub(usdValEq, false)}</small>`;
      const customEq = document.getElementById('ushfCustomEquivLine');
      if (customEq) customEq.textContent = `Local equivalent: ${formatEquivSub(usdValEq, true)}`;
      renderSliderTicks();
      renderVisionSimPrices();
    }

    function renderAmountChips() {
      const host = document.getElementById('ushfAmountChips');
      const symEl = document.getElementById('ushfCurrencySym');
      if (symEl) symEl.textContent = SYM[state.currency] || '$';
      if (!host) return;
      const list = QUICK_AMOUNTS[state.currency] || QUICK_AMOUNTS.USD;
      host.innerHTML = list.map((v) => {
        const vUsd = curToUsd(v, state.currency);
        return `
        <button type="button" class="ushf-amt-chip ${Math.abs(Number(state.amountInput) - v) < 0.01 ? 'active' : ''}" data-amt="${v}">
          <span>${fmtCur(v, state.currency)} <em class="ushf-chip-code">${state.currency}</em></span>
          <small class="ushf-chip-equiv">${formatEquivSub(vUsd, false)}</small>
        </button>`;
      }).join('');
      host.querySelectorAll('[data-amt]').forEach((b) => {
        b.addEventListener('click', () => {
          state.amountInput = Number(b.getAttribute('data-amt'));
          syncAmountControls();
          renderAmountChips();
          renderImpactPanel();
        });
      });
    }

    function renderRails() {
      const host = document.getElementById('ushfRailGrid');
      const ppBox = document.getElementById('ushfPaypalShowcaseBox');
      const bankBox = document.getElementById('ushfBankDetailsBox');
      const submitBtn = document.getElementById('ushfSubmitBtn');
      if (!host) return;

      const gw = getLivePayCfg()?.gateways || {};
      const bk = getLiveBankInfo();
      const visibleRails = RAILS.filter((r) => {
        if (r.key === 'paypal') return gw.paypal?.enabled !== false;
        if (r.key === 'stripe') return gw.stripe?.enabled !== false;
        if (r.key === 'wire') return gw.bank_transfer?.enabled !== false;
        if (r.key === 'africa') return (gw.paystack?.enabled !== false) || (gw.flutterwave?.enabled !== false);
        return true;
      });
      if (visibleRails.length && !visibleRails.some((r) => r.key === state.railKey)) {
        state.railKey = visibleRails[0].key;
      }

      // Sync dynamic Bank details inside Donations UI & Certificate Proof card
      const bnEl = document.getElementById('ushfBankNameVal');
      const baEl = document.getElementById('ushfBankAcctVal');
      const anEl = document.getElementById('ushfBankAcctNameVal');
      const cpBtn = document.getElementById('ushfCopyFidelityBtn');
      const extraWire = document.getElementById('ushfBankExtraWire');
      const certBankP = document.getElementById('certBankInstrText');
      if (bnEl) bnEl.textContent = `${bk.bankName} (SWIFT / NIBSS)`;
      if (baEl) baEl.textContent = bk.acctNo;
      if (anEl) anEl.textContent = bk.acctName;
      if (cpBtn) cpBtn.textContent = `📋 Copy ${bk.acctNo}`;
      if (extraWire) {
        const parts = [
          bk.swift ? `SWIFT/BIC: <code>${escHtml(bk.swift)}</code>` : '',
          bk.usd ? `USD Wire: <code>${escHtml(bk.usd)}</code>` : '',
          bk.gbp ? `GBP Wire: <code>${escHtml(bk.gbp)}</code>` : '',
          bk.eur ? `EUR IBAN: <code>${escHtml(bk.eur)}</code>` : ''
        ].filter(Boolean);
        extraWire.innerHTML = parts.length
          ? `International Wire Details: ${parts.join(' · ')} — Lock your <code>USHF-…</code> Certificate ID below.`
          : `Lock your <code>USHF-…</code> Certificate ID below — for USD/GBP/EUR SWIFT domiciliary routing instructions, our Global Treasury Desk sends official wire details instantly upon confirmation.`;
      }
      if (certBankP) {
        certBankP.innerHTML = `Transfer your contribution to <strong>${escHtml(bk.bankName)} · ${escHtml(bk.acctNo)} · ${escHtml(bk.acctName)}</strong>, then paste your bank transfer reference below so our Accounts Desk marks your certificate <strong>Verified</strong> immediately:`;
      }

      host.innerHTML = visibleRails.map((r) => {
        const subTxt = r.key === 'wire'
          ? `USD/GBP/EUR international wire or direct 0%-fee NIBSS transfer to ${bk.bankName} ${bk.acctNo} (${bk.acctName}).`
          : r.sub;
        const logosHtml = r.logos && r.logos.length
          ? `<div class="ushf-rail-logos">${r.logos.map((l) => `<img src="${l.src}" alt="${l.alt}">`).join('')}</div>`
          : `<span style="font-size:1.1rem;">🏛️</span>`;
        return `
          <button type="button" class="ushf-rail-opt ${r.isPaypal ? 'paypal-opt' : ''} ${state.railKey === r.key ? 'active' : ''}" data-rail-key="${r.key}">
            <div class="ushf-rail-opt-head">
              ${logosHtml}
              <span class="ushf-rail-badge ${r.badgeType || ''}">${r.badge}</span>
            </div>
            <strong>${r.title}</strong>
            <span class="sub">${subTxt}</span>
          </button>`;
      }).join('');

      host.querySelectorAll('[data-rail-key]').forEach((b) => {
        b.addEventListener('click', () => {
          state.railKey = b.getAttribute('data-rail-key');
          renderRails();
        });
      });

      if (ppBox) ppBox.style.display = state.railKey === 'paypal' ? 'block' : 'none';
      if (bankBox) bankBox.style.display = (state.railKey === 'wire' || state.railKey === 'csr') ? 'block' : 'none';

      // Mount real PayPal Smart Donation Buttons when Client ID is configured in Admin!
      const ppMount = document.getElementById('ushfPaypalSmartMount');
      if (ppMount && state.railKey === 'paypal' && gw.paypal?.client_id) {
        ppMount.style.display = 'block';
        if (ppMount.dataset.clientId !== gw.paypal.client_id) {
          ppMount.dataset.clientId = gw.paypal.client_id;
          const sc = document.createElement('script');
          sc.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(gw.paypal.client_id)}&currency=USD`;
          sc.onload = () => {
            if (!window.paypal || !window.paypal.Buttons) return;
            ppMount.innerHTML = '';
            window.paypal.Buttons({
              style: { layout: 'horizontal', color: 'gold', shape: 'pill', label: 'donate', height: 42 },
              createOrder: (d, actions) => actions.order.create({
                purchase_units: [{ amount: { currency_code: 'USD', value: Math.max(1, curToUsd(effectiveAmountInput(), state.currency)).toFixed(2) }, description: 'Unique Sight & Hope Foundation Global Eye-Care Donation' }]
              }),
              onApprove: async (d, actions) => {
                await actions.order.capture();
                document.getElementById('ushfDonationForm')?.requestSubmit();
              }
            }).render('#ushfPaypalSmartMount');
          };
          document.head.appendChild(sc);
        }
      } else if (ppMount) {
        ppMount.style.display = 'none';
      }

      const ckMain = document.getElementById('ushfCheckoutUsdMain');
      const ckEquiv = document.getElementById('ushfCheckoutEquivSub');
      if (ckMain || ckEquiv) {
        const effAmt = effectiveAmountInput();
        const effUsd = curToUsd(effAmt, state.currency);
        const freqLbl = state.frequency === 'once' ? '' : ` / ${state.frequency}`;
        if (ckMain) ckMain.textContent = `${fmtCur(effAmt, state.currency)} ${state.currency}${freqLbl}`;
        if (ckEquiv) ckEquiv.textContent = `${formatEquivSub(effUsd, true)}${state.coverFees ? ' · incl. +3% fee coverage' : ''}`;
      }

      if (submitBtn) {
        const effAmt = effectiveAmountInput();
        const amtStr = fmtCur(effAmt, state.currency);
        const freqLbl = state.frequency === 'once' ? '' : ` / ${state.frequency}`;
        submitBtn.classList.toggle('paypal-mode', state.railKey === 'paypal');

        if (state.railKey === 'paypal') {
          submitBtn.innerHTML = `<span>Donate ${amtStr} ${state.currency}${freqLbl} with</span><img src="media/brand/paypal-full.svg" alt="PayPal" style="height:21px;width:auto;"><span>→</span>`;
        } else if (state.railKey === 'wire') {
          submitBtn.textContent = `🏦 Lock ${amtStr} ${state.currency}${freqLbl} Wire / Bank Gift & Certificate →`;
        } else if (state.railKey === 'csr') {
          submitBtn.textContent = `🏛️ Confirm ${amtStr} ${state.currency}${freqLbl} Corporate CSR Grant →`;
        } else if (state.railKey === 'stripe') {
          submitBtn.textContent = `💳 Donate ${amtStr} ${state.currency}${freqLbl} via Global Card / Apple Pay →`;
        } else {
          submitBtn.textContent = `❤️ Complete ${amtStr} ${state.currency}${freqLbl} Sight-Saving Gift →`;
        }
      }
    }

    function renderImpactPanel() {
      const baseInput = Math.max(0, Number(state.amountInput || 0));
      const effInput = effectiveAmountInput();
      const baseUsd = curToUsd(baseInput, state.currency);
      const imp = computeImpactPreview(baseUsd, state.causeId);
      const causeObj = CAUSES.find((c) => c.id === state.causeId) || CAUSES[1];
      const freqMeta = {
        once: { label: 'One-Time Global Philanthropic Gift', mult: 1 },
        monthly: { label: 'Monthly Sight Guardian Membership', mult: 12 },
        quarterly: { label: 'Quarterly Global Outreach Sponsorship', mult: 4 },
        annual: { label: 'Annual Foundation Patron Gift', mult: 1 }
      }[state.frequency] || { label: 'One-Time Gift', mult: 1 };

      const amtBig = document.getElementById('ushfImpactAmt');
      const eqEl = document.getElementById('ushfImpactEquiv');
      const freqEl = document.getElementById('ushfImpactFreq');
      const causeEl = document.getElementById('ushfImpactCause');
      const annEl = document.getElementById('ushfAnnualImpactPill');
      const listEl = document.getElementById('ushfImpactBreakdown');
      const feeNoteEl = document.getElementById('ushfFeeCalcLabel');

      const effUsd = curToUsd(effInput, state.currency);
      if (amtBig) amtBig.textContent = `${fmtCur(effInput, state.currency)} ${state.currency}`;
      if (eqEl) {
        const feeTag = state.coverFees ? ' (incl. +3% fee coverage)' : '';
        eqEl.textContent = `${formatEquivSub(effUsd, true)}${feeTag}`;
      }
      const customEq = document.getElementById('ushfCustomEquivLine');
      if (customEq) customEq.textContent = `Local equivalent: ${formatEquivSub(effUsd, true)}`;
      if (feeNoteEl) {
        const feeDiff = Math.max(0, effInput - baseInput);
        const estFee = state.currency === 'NGN' ? Math.round(baseInput * 0.03) : Math.round(baseInput * 3) / 100;
        const feeUsd = curToUsd(state.coverFees ? feeDiff : estFee, state.currency);
        const feeEq = formatEquivSub(feeUsd, false);
        feeNoteEl.innerHTML = state.coverFees
          ? `Added <strong>${fmtCur(feeDiff, state.currency)} ${state.currency}</strong> <small style="color:#047857;font-weight:800;">(${feeEq})</small> so 100.0% of your ${fmtCur(baseInput, state.currency)} ${state.currency} reaches free eye care`
          : `Add +3% (<strong>${fmtCur(estFee, state.currency)} ${state.currency}</strong> <small style="color:#126fac;font-weight:800;">${feeEq}</small>) to cover gateway processing fees`;
      }
      if (freqEl) freqEl.textContent = freqMeta.label;
      if (causeEl) causeEl.textContent = `${causeObj.icon} ${causeObj.title}`;

      if (annEl) {
        if (freqMeta.mult > 1) {
          const annUsd = baseUsd * freqMeta.mult;
          const annImp = computeImpactPreview(annUsd, state.causeId);
          annEl.style.display = 'block';
          annEl.innerHTML = `✨ <strong>12-Month Impact:</strong> ${fmtCur(baseInput * freqMeta.mult, state.currency)} ${state.currency}/yr <small style="opacity:0.9;">(${formatEquivSub(annUsd, false)}/yr)</small> funds <strong>${annImp.exams} exams</strong> &amp; <strong>${Math.max(annImp.glasses, Math.floor(annUsd / 25))} prescription glasses</strong>!`;
        } else {
          annEl.style.display = 'none';
        }
      }

      if (listEl) {
        const examUnit = `${fmtCur(usdToCur(10, state.currency), state.currency)} ${state.currency} · ${formatEquivSub(10, false)}`;
        const glassUnit = `${fmtCur(usdToCur(25, state.currency), state.currency)} ${state.currency} · ${formatEquivSub(25, false)}`;
        const surgUnit = `${fmtCur(usdToCur(180, state.currency), state.currency)} ${state.currency} · ${formatEquivSub(180, false)}`;
        listEl.innerHTML = `
          <div class="ushf-impact-row">
            <span class="ushf-impact-num">${imp.exams}</span>
            <div class="ushf-impact-row-body">
              <strong>Free Comprehensive Eye Exams</strong>
              <small>Dilated optometry &amp; painless iCare glaucoma IOP screenings</small>
              <span class="ushf-impact-unit-tag">${examUnit} / exam</span>
            </div>
          </div>
          <div class="ushf-impact-row">
            <span class="ushf-impact-num">${Math.max(imp.glasses, Math.floor(baseUsd / 25))}</span>
            <div class="ushf-impact-row-body">
              <strong>Custom Prescription Eyeglasses</strong>
              <small>Durable optical frames + anti-glare Rx lenses for patients in need</small>
              <span class="ushf-impact-unit-tag">${glassUnit} / pair</span>
            </div>
          </div>
          <div class="ushf-impact-row">
            <span class="ushf-impact-num">${imp.surgeries > 0 ? imp.surgeries : Math.min(99, Math.max(1, Math.round((baseUsd / 180) * 100))) + '%'}</span>
            <div class="ushf-impact-row-body">
              <strong>${imp.surgeries > 0 ? 'Sight-Restoring Cataract Surgeries' : 'Toward 1 Indigent Cataract Surgery'}</strong>
              <small>${imp.surgeries > 0 ? 'Full pre-op biometry, foldable IOL lens & surgical care' : 'Pooled directly into the Global Cataract Restoration Reserve'}</small>
              <span class="ushf-impact-unit-tag">${surgUnit} / surgery</span>
            </div>
          </div>`;
      }
      renderRails();
    }

    function renderSummaryStats(data) {
      if (data && data.summary) state.summary = data;
      const s = (state.summary && state.summary.summary) || {};
      const goalUsd = Math.max(CAMPAIGN_GOAL_USD, Number((state.summary && state.summary.campaign_goal_usd) || 0));
      const raisedUsd = Number(s.total_raised_usd ?? (Number(s.total_raised_ngn || 0) / 1540));
      const pct = Math.min(100, Math.max(0, Math.round((raisedUsd / goalUsd) * 100)));

      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      const raisedEl = document.getElementById('ushfStatRaised');
      const goalEl = document.getElementById('ushfStatGoal');
      const raisedMain = `${fmtCur(usdToCur(raisedUsd, state.currency), state.currency)} ${state.currency}`;
      const goalMain = `2026-2027 Global Goal: ${fmtCur(usdToCur(goalUsd, state.currency), state.currency)} ${state.currency} (${pct}%)`;
      const raisedEq = formatEquivSub(raisedUsd, false);
      const goalEq = formatEquivSub(goalUsd, false);
      if (raisedEl) raisedEl.innerHTML = `<span>${raisedMain}</span><small class="ushf-camp-sub">${raisedEq}</small>`;
      if (goalEl) goalEl.innerHTML = `<span>${goalMain}</span><small class="ushf-camp-goal-sub">${goalEq}</small>`;
      const fill = document.getElementById('ushfStatFill');
      if (fill) fill.style.width = Math.max(8, pct) + '%';

      setTxt('ushfKpiDonations', String(s.total_donations || 0));
      setTxt('ushfKpiExams', String(s.exams_funded || 0));
      setTxt('ushfKpiGlasses', String(s.glasses_funded || 0));
      setTxt('ushfKpiNominations', String(s.patients_nominated || 0));

      const wall = document.getElementById('ushfSupportersWall');
      if (wall && state.summary) {
        const list = state.summary.supporters || [];
        if (!list.length) {
          wall.innerHTML = `
            <div style="grid-column:1/-1; padding:28px 20px; text-align:center; border-radius:18px; background:linear-gradient(145deg,#f0f9ff,#eef6ff); border:1.5px dashed rgba(18,111,172,0.34);">
              <strong style="display:block; font-family:var(--font-display); font-size:1.08rem; color:#071430; margin-bottom:6px;">Be Among the Founding 2026–2027 Global Sight Guardians</strong>
              <p style="margin:0; font-size:0.84rem; color:#4b5a73;">Every verified PayPal, Global Card, SWIFT Wire, or CSR donation logged on this platform appears here in real time (or privately as Anonymous Sight Guardian) with a cryptographic Cloudflare D1 audit seal.</p>
            </div>`;
        } else {
          wall.innerHTML = list.map((d) => {
            const dUsd = Number(d.amount_usd || curToUsd(d.amount_input, d.currency));
            return `
            <div class="ushf-supporter-item">
              <div class="ushf-supporter-top">
                <strong>${escHtml(d.display_name)}${d.organization ? ` · <span style="font-weight:600;color:#475569;">${escHtml(d.organization)}</span>` : ''}</strong>
                <span class="ushf-supporter-amt"><span>${fmtCur(dUsd, 'USD')} USD</span><small style="display:block;font-size:0.68rem;font-weight:700;color:#047857;">${formatEquivSub(dUsd, false)}</small></span>
              </div>
              <div style="font-size:0.76rem; color:#475569;">${escHtml(d.cause_title)}</div>
              ${d.employer_match ? `<div style="font-size:0.73rem; color:#003087; font-weight:800;">🏢 2× Match Requested: ${escHtml(d.employer_match)}</div>` : ''}
              ${d.tribute_name ? `<div style="font-size:0.74rem; color:#9f1219; font-weight:700;">🎗️ ${d.tribute_type === 'in_memory' ? 'In Loving Memory of' : 'In Honor of'} ${escHtml(d.tribute_name)}</div>` : ''}
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:0.7rem; color:#64748b; margin-top:2px;">
                <span>🌍 ${escHtml(d.country)} · ${d.exams_funded} exam${d.exams_funded === 1 ? '' : 's'} funded</span>
                <code style="font-size:0.68rem;">${escHtml(d.donation_ref)}</code>
              </div>
            </div>`;
          }).join('');
        }
      }
    }

    function refreshLiveSummary() {
      apiCall('foundation/summary').then(renderSummaryStats).catch(() => {});
    }

    function showCertificate(don) {
      state.lastDonation = don;
      const formWrap = document.getElementById('ushfDonationStudioWrap');
      const certWrap = document.getElementById('ushfCertificateView');
      if (formWrap) formWrap.style.display = 'none';
      if (certWrap) certWrap.style.display = 'block';

      const setTxt = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
      setTxt('certRef', don.donation_ref);
      setTxt('certDonorName', don.donor_name + (don.organization ? ` (${don.organization})` : ''));
      const usdNum = Number(don.amount_usd || curToUsd(don.amount_input, don.currency));
      const localSub = formatEquivSub(usdNum, true);
      setTxt('certAmount', `${fmtCur(don.amount_input, don.currency)} ${don.currency} (${localSub})`);
      setTxt('certCause', don.cause_title + (don.program_region ? ` · ${don.program_region}` : ''));
      setTxt('certFreq', (don.frequency || 'once').toUpperCase());
      setTxt('certRail', don.payment_rail);
      setTxt('certStatus', don.status);
      setTxt('certSeal', don.receipt_hash || 'VERIFIED-USHF-D1');
      setTxt('certDate', new Date(don.created_at || Date.now()).toUTCString());
      setTxt('certImpactLine', `${don.exams_funded} Free Eye Exam(s) · ${don.glasses_funded} Prescription Glasses · ${don.surgeries_funded} Cataract Surgery Allocation`);

      const ppBadge = document.getElementById('certPaypalLogoWrap');
      if (ppBadge) ppBadge.style.display = /paypal/i.test(don.payment_rail || '') ? 'inline-flex' : 'none';

      const matchBox = document.getElementById('certMatchBox');
      if (matchBox) {
        if (don.employer_match) {
          matchBox.style.display = 'block';
          matchBox.innerHTML = `🏢 <strong>2× Corporate Employer Gift Match Requested:</strong> ${escHtml(don.employer_match)} — Present this sealed receipt to your HR / Benevity / YourCause portal to double your sight-saving impact!`;
        } else {
          matchBox.style.display = 'none';
        }
      }

      const tribBox = document.getElementById('certTributeBox');
      if (tribBox) {
        if (don.tribute_type && don.tribute_type !== 'none' && don.tribute_name) {
          tribBox.style.display = 'block';
          tribBox.innerHTML = `🎗️ <strong>${don.tribute_type === 'in_memory' ? 'Dedicated in Loving Memory of' : 'Dedicated in Honor of'} ${escHtml(don.tribute_name)}</strong>${don.tribute_message ? `<div style="margin-top:4px;font-style:italic;">“${escHtml(don.tribute_message)}”</div>` : ''}`;
        } else {
          tribBox.style.display = 'none';
        }
      }

      const proofCard = document.getElementById('certBankProofCard');
      if (proofCard) {
        proofCard.style.display = /fidelity|bank|transfer|wire|pledge|csr|swift/i.test(don.payment_rail || '') ? 'block' : 'none';
        const pRef = document.getElementById('certProofRefInput');
        if (pRef) pRef.value = '';
      }

      const waNum = (window.UEC && UEC.SITE_CONFIG && UEC.SITE_CONFIG.whatsappNumber) ? UEC.SITE_CONFIG.whatsappNumber : '2348033466876';
      const waText = `Hello Unique Sight & Hope Foundation,\nOfficial Donation Reference: ${don.donation_ref}\nDonor: ${don.donor_name} (${don.country})\nAmount: ${fmtCur(don.amount_input, don.currency)} (${don.frequency})\nProgram: ${don.cause_title}\nRegion: ${don.program_region || 'Global Relief Pool'}\nPayment Method: ${don.payment_rail}\nVerification Seal: ${don.receipt_hash}`;
      const waBtn = document.getElementById('certWaBtn');
      if (waBtn) waBtn.href = `https://wa.me/${waNum}?text=${encodeURIComponent(waText)}`;

      certWrap?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Bind Frequency buttons
    document.querySelectorAll('[data-ushf-freq]').forEach((b) => {
      b.addEventListener('click', () => {
        state.frequency = b.getAttribute('data-ushf-freq');
        document.querySelectorAll('[data-ushf-freq]').forEach((x) => x.classList.toggle('active', x === b));
        renderImpactPanel();
      });
    });

    // Bind Currency pills
    function syncCurrency(newCurr) {
      if (!FX_FROM_USD[newCurr]) return;
      const oldUsd = curToUsd(state.amountInput, state.currency);
      state.currency = newCurr;
      state.amountInput = usdToCur(oldUsd, newCurr);
      syncCurrencyPillsUI();
      syncAmountControls();
      renderCauses();
      renderAmountChips();
      renderImpactPanel();
      if (state.summary) renderSummaryStats(state.summary);
    }

    document.querySelectorAll('[data-ushf-curr]').forEach((b) => {
      b.addEventListener('click', () => {
        const c = b.getAttribute('data-ushf-curr');
        syncCurrency(c);
      });
    });

    function refreshLocalEquivViews() {
      syncAmountControls();
      renderCauses();
      renderAmountChips();
      renderImpactPanel();
      renderSummaryStats(state.summary);
    }

    // Keep Donations in USD by default — update local equivalent sub-text whenever header currency or geo resolves!
    window.addEventListener('uec:currency-change', refreshLocalEquivViews);
    window.addEventListener('uec:geo-ready', refreshLocalEquivViews);
    if (window.UEC && UEC.geoReady) UEC.geoReady.then(refreshLocalEquivViews);

    // Interactive Impact Multiplier Slider
    const sliderEl = document.getElementById('ushfImpactSlider');
    if (sliderEl) {
      sliderEl.addEventListener('input', () => {
        const usdVal = Number(sliderEl.value || 25);
        state.amountInput = usdToCur(usdVal, state.currency);
        const inp = document.getElementById('ushfAmountInput');
        if (inp) inp.value = String(state.amountInput);
        const readout = document.getElementById('ushfSliderReadout');
        if (readout) readout.innerHTML = `<span class="ushf-sr-main">${fmtCur(state.amountInput, state.currency)} ${state.currency}</span><small class="ushf-sr-sub">${formatEquivSub(usdVal, false)}</small>`;
        renderAmountChips();
        renderImpactPanel();
      });
    }

    // Custom amount input
    const amtInput = document.getElementById('ushfAmountInput');
    if (amtInput) {
      amtInput.addEventListener('input', () => {
        state.amountInput = Math.max(0, Number(amtInput.value || 0));
        const readout = document.getElementById('ushfSliderReadout');
        const usdEq = curToUsd(state.amountInput, state.currency);
        if (readout) readout.innerHTML = `<span class="ushf-sr-main">${fmtCur(state.amountInput, state.currency)} ${state.currency}</span><small class="ushf-sr-sub">${formatEquivSub(usdEq, false)}</small>`;
        renderAmountChips();
        renderImpactPanel();
      });
    }

    // Cover +3% Processing Fee Toggle
    document.getElementById('ushfCoverFeeToggle')?.addEventListener('change', (e) => {
      state.coverFees = Boolean(e.target.checked);
      renderImpactPanel();
    });

    // Global Region Allocation Select
    document.getElementById('ushfProgramRegion')?.addEventListener('change', (e) => {
      state.programRegion = e.target.value;
    });

    // Employer Corporate Gift Match Toggle + Quick Chips
    const matchToggle = document.getElementById('ushfMatchToggle');
    const matchFields = document.getElementById('ushfMatchFields');
    if (matchToggle && matchFields) {
      matchToggle.addEventListener('change', () => {
        matchFields.style.display = matchToggle.checked ? 'block' : 'none';
      });
    }
    document.querySelectorAll('[data-emp-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const empInp = document.getElementById('ushfEmployerName');
        if (empInp) empInp.value = btn.getAttribute('data-emp-pick');
      });
    });

    // Tribute toggle
    const tribCheck = document.getElementById('ushfTributeToggle');
    const tribFields = document.getElementById('ushfTributeFields');
    if (tribCheck && tribFields) {
      tribCheck.addEventListener('change', () => {
        tribFields.style.display = tribCheck.checked ? 'grid' : 'none';
      });
    }

    // Copy Live Corporate Bank Account button
    document.getElementById('ushfCopyFidelityBtn')?.addEventListener('click', () => {
      const bk = getLiveBankInfo();
      navigator.clipboard?.writeText(bk.acctNo).then(() => {
        toast(`✓ Copied ${bk.bankName} Account: ${bk.acctNo} (${bk.acctName})`);
      }).catch(() => toast(`${bk.bankName}: ${bk.acctNo} · ${bk.acctName}`));
    });

    // Social Share & Copy Giving Link
    const shareUrl = window.location.origin + window.location.pathname + '#sight-hope-foundation';
    const shareMsg = 'Join me in giving free eye care to less-privileged children & adults worldwide through the Unique Sight & Hope Foundation (Giving Sight. Restoring Hope. Transforming Lives.): ';
    const setHref = (id, href) => { const el = document.getElementById(id); if (el) el.href = href; };
    setHref('ushfShareWa', `https://wa.me/?text=${encodeURIComponent(shareMsg + shareUrl)}`);
    setHref('ushfShareX', `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMsg)}&url=${encodeURIComponent(shareUrl)}`);
    setHref('ushfShareLi', `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`);
    setHref('ushfShareFb', `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`);
    document.getElementById('ushfCopyShareLink')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(shareUrl).then(() => toast('✓ Foundation Giving Link copied to clipboard!')).catch(() => {});
    });

    // Main Donation Form Submit
    document.getElementById('ushfDonationForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('ushfFormError');
      if (errBox) errBox.style.display = 'none';

      const effAmt = effectiveAmountInput();
      const usdAmt = curToUsd(effAmt, state.currency);
      if (!usdAmt || usdAmt < 1) {
        if (errBox) {
          errBox.textContent = 'Please enter a donation of at least $1 USD (or equivalent in GBP/EUR/CAD/NGN).';
          errBox.style.display = 'block';
        }
        return;
      }

      const causeObj = CAUSES.find((c) => c.id === state.causeId) || CAUSES[1];
      const railObj = RAILS.find((r) => r.key === state.railKey) || RAILS[0];
      const tribOn = Boolean(document.getElementById('ushfTributeToggle')?.checked);
      const matchOn = Boolean(document.getElementById('ushfMatchToggle')?.checked);

      const payload = {
        donor_name: document.getElementById('ushfDonorName').value.trim(),
        organization: document.getElementById('ushfDonorOrg').value.trim(),
        email: document.getElementById('ushfDonorEmail').value.trim(),
        phone: document.getElementById('ushfDonorPhone').value.trim(),
        country: document.getElementById('ushfDonorCountry').value.trim() || 'United States',
        is_anonymous: Boolean(document.getElementById('ushfAnonToggle')?.checked),
        frequency: state.frequency,
        cause_id: causeObj.id,
        cause_title: causeObj.title,
        program_region: state.programRegion,
        employer_match: matchOn ? (document.getElementById('ushfEmployerName')?.value.trim() || '') : '',
        cover_fees: state.coverFees,
        currency: state.currency,
        amount_input: effAmt,
        payment_rail: railObj.id,
        tribute_type: tribOn ? (document.getElementById('ushfTributeType').value || 'in_honor') : 'none',
        tribute_name: tribOn ? document.getElementById('ushfTributeName').value.trim() : '',
        tribute_message: tribOn ? document.getElementById('ushfTributeMsg').value.trim() : '',
        donor_note: document.getElementById('ushfDonorNote').value.trim()
      };

      const btn = document.getElementById('ushfSubmitBtn');
      const prevHtml = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = state.railKey === 'paypal'
        ? '⏳ Securing PayPal Global Gift & Sealing Certificate in Cloudflare D1...'
        : '⏳ Logging Global Gift & Sealing Certificate in Cloudflare D1...';

      try {
        const res = await apiCall('foundation/donations', { method: 'POST', body: payload });
        toast(`✓ Thank you! Foundation Receipt ${res.donation.donation_ref} verified & sealed.`);
        showCertificate(res.donation);
        refreshLiveSummary();
      } catch (err) {
        if (errBox) {
          errBox.textContent = '⚠️ ' + (err.message || 'Could not log donation right now. Please verify your details and try again.');
          errBox.style.display = 'block';
        }
      } finally {
        btn.disabled = false;
        btn.innerHTML = prevHtml;
      }
    });

    // Submit Bank/Wire Proof inside Certificate View
    document.getElementById('certProofForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!state.lastDonation) return;
      const refInput = document.getElementById('certProofRefInput');
      const bankInput = document.getElementById('certProofBankInput');
      const msgEl = document.getElementById('certProofMsg');
      const btn = document.getElementById('certProofSubmitBtn');
      btn.disabled = true;
      btn.textContent = 'Submitting...';
      try {
        const r = await apiCall('foundation/donations/proof', {
          method: 'POST',
          body: {
            donation_ref: state.lastDonation.donation_ref,
            proof_reference: refInput.value.trim(),
            proof_bank: bankInput.value.trim() || 'International Wire / Fidelity Bank',
            proof_sender: state.lastDonation.donor_name
          }
        });
        document.getElementById('certStatus').textContent = r.status;
        if (msgEl) {
          msgEl.style.display = 'block';
          msgEl.textContent = '✓ ' + (r.message || 'Transfer reference logged!');
        }
        toast('✓ Transfer reference verified and logged!');
        refreshLiveSummary();
      } catch (err) {
        if (msgEl) {
          msgEl.style.display = 'block';
          msgEl.style.color = '#991b1b';
          msgEl.textContent = '⚠️ ' + err.message;
        }
      } finally {
        btn.disabled = false;
        btn.textContent = 'Submit Transfer Reference →';
      }
    });

    // Make another donation button
    document.getElementById('certNewGiftBtn')?.addEventListener('click', () => {
      document.getElementById('ushfCertificateView').style.display = 'none';
      document.getElementById('ushfDonationStudioWrap').style.display = 'grid';
      document.getElementById('sight-hope-foundation')?.scrollIntoView({ behavior: 'smooth' });
    });

    // 3-Tab Community Hub Switching
    function activateHubTab(tabKey) {
      document.querySelectorAll('[data-ushf-hub]').forEach((b) => b.classList.toggle('active', b.getAttribute('data-ushf-hub') === tabKey));
      document.querySelectorAll('[data-ushf-pane]').forEach((p) => {
        p.style.display = p.getAttribute('data-ushf-pane') === tabKey ? 'block' : 'none';
      });
    }
    document.querySelectorAll('[data-ushf-hub]').forEach((b) => {
      b.addEventListener('click', () => activateHubTab(b.getAttribute('data-ushf-hub')));
    });

    function handleHash() {
      if (window.location.hash === '#nominate-care') {
        activateHubTab('nominate');
        setTimeout(() => document.getElementById('nominate-care')?.scrollIntoView({ behavior: 'smooth' }), 150);
      }
    }
    window.addEventListener('hashchange', handleHash);
    handleHash();

    // Receipt Verification Lookup
    document.getElementById('ushfVerifyForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const q = document.getElementById('ushfVerifyInput').value.trim().toUpperCase();
      const out = document.getElementById('ushfVerifyResult');
      if (!q || !out) return;
      out.innerHTML = '<span style="color:#475569;">Checking Cloudflare Edge D1 Global Foundation Ledger…</span>';
      try {
        const res = await apiCall('foundation/donations?ref=' + encodeURIComponent(q));
        const d = res.donation;
        out.innerHTML = `
          <div style="padding:14px 16px; border-radius:14px; background:#ecfdf5; border:1px solid rgba(5,150,105,0.3); color:#065f46; font-size:0.84rem; line-height:1.55;">
            <strong>✓ Official Verified Foundation Receipt · ${escHtml(d.donation_ref)}</strong><br>
            Donor: <strong>${escHtml(d.is_anonymous ? 'Anonymous Sight Guardian' : d.donor_name)}</strong> · Gift: <strong>${fmtCur(d.amount_input, d.currency)}</strong> (${escHtml(d.cause_title)})<br>
            Status: <strong>${escHtml(d.status)}</strong> · Impact: <strong>${d.exams_funded} exam(s), ${d.glasses_funded} glasses</strong> · Seal: <code>${escHtml(String(d.receipt_hash || '').slice(0, 16))}</code>
          </div>`;
      } catch (err) {
        out.innerHTML = `<div style="padding:12px 14px; border-radius:12px; background:#fef2f2; border:1px solid #fecaca; color:#991b1b; font-size:0.83rem; font-weight:700;">⚠️ ${escHtml(err.message)}</div>`;
      }
    });

    // Global Beneficiary Nomination Form
    document.getElementById('ushfNominationForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('ushfNomSubmitBtn');
      const msg = document.getElementById('ushfNomMsg');
      btn.disabled = true;
      btn.textContent = 'Submitting Global Care Nomination...';
      if (msg) msg.style.display = 'none';
      try {
        const res = await apiCall('foundation/nominations', {
          method: 'POST',
          body: {
            patient_name: document.getElementById('nomPatientName').value.trim(),
            patient_age: document.getElementById('nomPatientAge').value.trim(),
            patient_location: document.getElementById('nomPatientLoc').value.trim(),
            branch_pref: document.getElementById('nomBranchPref').value,
            care_needed: document.getElementById('nomCareNeeded').value,
            urgency: document.getElementById('nomUrgency').value,
            condition_summary: document.getElementById('nomSummary').value.trim(),
            nominator_name: document.getElementById('nomYourName').value.trim(),
            nominator_phone: document.getElementById('nomYourPhone').value.trim(),
            nominator_email: document.getElementById('nomYourEmail').value.trim(),
            relationship: document.getElementById('nomRelation').value
          }
        });
        if (msg) {
          msg.style.display = 'block';
          msg.style.background = '#ecfdf5';
          msg.style.color = '#065f46';
          msg.style.borderColor = 'rgba(5,150,105,0.3)';
          msg.innerHTML = `✓ <strong>Nomination Logged · Ref: <code>${escHtml(res.nomination_ref)}</code></strong> — Our Global Clinical Triage Desk has received this referral and will coordinate free care promptly.`;
        }
        e.target.reset();
        toast(`✓ Free eye-care nomination ${res.nomination_ref} logged!`);
        refreshLiveSummary();
      } catch (err) {
        if (msg) {
          msg.style.display = 'block';
          msg.style.background = '#fef2f2';
          msg.style.color = '#991b1b';
          msg.style.borderColor = '#fecaca';
          msg.textContent = '⚠️ ' + (err.message || 'Could not submit nomination.');
        }
      } finally {
        btn.disabled = false;
        btn.textContent = '🤲 Submit Free Eye-Care Nomination →';
      }
    });

    // Initial render + Live Payment Gateway Config Sync
    syncCurrencyPillsUI();
    syncAmountControls();
    renderCauses();
    renderAmountChips();
    renderImpactPanel();
    renderSummaryStats(null);
    refreshLiveSummary();
    apiCall('public/payment-config').then((cfg) => {
      if (cfg && cfg.ok) {
        state.payConfig = cfg;
        renderRails();
      }
    }).catch(() => {});
    window.addEventListener('uec:payment-config-updated', (e) => {
      if (e && e.detail) { state.payConfig = e.detail; renderRails(); }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initLandingBanner();
    initDonationPlatform();
  });
})();
