/* ==========================================================================
   UNIQUE SIGHT & HOPE FOUNDATION — Registered & Established NGO
   Giving Sight. Restoring Hope. Transforming Lives.
   Interactive Online Donation Platform, Live Impact Engine & Patient Triage
   Backed by Unique Eye Centre Limited Cloudflare Edge D1 API
   ========================================================================== */
(function () {
  'use strict';

  const FX_TO_NGN = { NGN: 1, USD: 1540, GBP: 1960, EUR: 1680 };
  const SYM = { NGN: '₦', USD: '$', GBP: '£', EUR: '€' };

  const CAUSES = [
    {
      id: 'comprehensive_exam',
      icon: '👁️',
      title: 'Free Eye Exam & Glaucoma Screening',
      desc: 'Funds a full dilated optometry evaluation, autorefraction & painless iCare glaucoma pressure check for 1 less-privileged patient.',
      ngn: 10000,
      badge: '1 Full Clinical Screening'
    },
    {
      id: 'reading_glasses',
      icon: '👓',
      title: 'Complete Prescription Eyeglasses',
      desc: 'Provides an eye exam, durable optical frame, and custom anti-glare prescription lenses for an underserved adult.',
      ngn: 25000,
      badge: 'Exam + Rx Frame & Lenses'
    },
    {
      id: 'child_glasses',
      icon: '🎒',
      title: 'Schoolchild Clear-Vision Kit',
      desc: 'Restores classroom sight for a child from a low-income family with a pediatric exam & impact-resistant flexible myopia frame.',
      ngn: 35000,
      badge: '1 Student Clear-Sight Pack'
    },
    {
      id: 'glaucoma_care',
      icon: '💧',
      title: '6-Month Silent Glaucoma Rescue',
      desc: 'Protects optic nerve sight with ongoing IOP monitoring, optic nerve checkups, and 6 months of sight-preserving eye drops.',
      ngn: 75000,
      badge: '6 Months Sight Protection'
    },
    {
      id: 'cataract_surgery',
      icon: '✨',
      title: 'Sight-Restoring Cataract Sponsorship',
      desc: 'Sponsors full pre-op biometry, intraocular lens (IOL), surgical consumables, and post-op care for 1 indigent senior.',
      ngn: 250000,
      badge: 'Restores 1 Blindness Case'
    },
    {
      id: 'community_outreach',
      icon: '🚐',
      title: 'Community Free Eye-Care Outreach Camp',
      desc: 'Deploys our mobile optometry team, Keeler slit lamps, iCare tonometers & 40+ glasses to an underserved Nigerian community.',
      ngn: 500000,
      badge: '80+ Screenings · 40+ Glasses'
    }
  ];

  const RAILS = [
    {
      id: 'Fidelity Bank Transfer (4011143531 · Unique Eye Centre Ltd)',
      key: 'fidelity',
      title: 'Fidelity Bank / NIBSS Transfer',
      badge: '0% Fee · Instant',
      zero: true,
      sub: 'Direct bank transfer to Fidelity Bank 4011143531 (Unique Eye Centre Ltd) — 100% reaches patient care.'
    },
    {
      id: 'Paystack / Flutterwave / OPay (Nigeria Instant)',
      key: 'local',
      title: 'Paystack · Flutterwave · OPay',
      badge: 'NGN Cards & USSD',
      zero: false,
      sub: 'Instant Verve, Visa, Mastercard, Apple Pay, USSD, or OPay wallet settlement in Nigeria.'
    },
    {
      id: 'PayPal & Stripe Global (Diaspora USD/GBP/EUR)',
      key: 'global',
      title: 'PayPal & Stripe Global Cards',
      badge: 'Diaspora · Global',
      zero: false,
      sub: 'For UK, US, Canada, and EU diaspora donors sponsoring free eye care in Nigeria.'
    },
    {
      id: 'Corporate CSR / Alumni / Church Sponsorship Pledge',
      key: 'csr',
      title: 'Corporate / Alumni CSR Pledge',
      badge: 'Stamped Letter',
      zero: true,
      sub: 'Generates an official Foundation Sponsorship Acknowledgement & Invoice for organizational approval.'
    }
  ];

  const QUICK_AMOUNTS = {
    NGN: [10000, 25000, 50000, 100000, 250000, 500000],
    USD: [10, 25, 50, 100, 200, 500],
    GBP: [10, 20, 50, 100, 200, 500],
    EUR: [10, 25, 50, 100, 200, 500]
  };

  const state = {
    currency: 'NGN',
    frequency: 'once',
    causeId: 'reading_glasses',
    amountInput: 25000,
    railKey: 'fidelity',
    summary: null,
    lastDonation: null
  };

  function fmtCur(amount, curr) {
    const c = curr || state.currency;
    const n = Number(amount || 0);
    const sym = SYM[c] || '₦';
    if (c === 'NGN') return sym + Math.round(n).toLocaleString('en-US');
    return sym + (n >= 100 ? Math.round(n).toLocaleString('en-US') : n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }));
  }

  function ngnToCur(ngn, curr) {
    const c = curr || state.currency;
    const rate = FX_TO_NGN[c] || 1;
    const val = Number(ngn || 0) / rate;
    return c === 'NGN' ? Math.round(val) : Math.max(5, Math.round(val));
  }

  function curToNgn(amt, curr) {
    const c = curr || state.currency;
    return Math.round(Number(amt || 0) * (FX_TO_NGN[c] || 1));
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function computeImpactPreview(amountNgn, causeId) {
    const n = Math.max(0, Number(amountNgn || 0));
    if (causeId === 'cataract_surgery' && n >= 250000) {
      const s = Math.floor(n / 250000);
      const rem = n - s * 250000;
      return {
        exams: s * 2 + Math.floor(rem / 10000),
        glasses: s + Math.floor(rem / 25000),
        surgeries: s,
        headline: `${s} Sight-Restoring Cataract ${s === 1 ? 'Surgery' : 'Surgeries'}`
      };
    }
    if (causeId === 'community_outreach' && n >= 500000) {
      const c = Math.floor(n / 500000);
      return {
        exams: c * 80,
        glasses: c * 40,
        surgeries: c,
        headline: `${c} Full Community Outreach ${c === 1 ? 'Camp' : 'Camps'} (80+ patients each)`
      };
    }
    const exams = Math.max(1, Math.floor(n / 10000));
    const glasses = Math.floor(n / 25000);
    const schoolKits = Math.floor(n / 35000);
    const surgeries = Math.floor(n / 250000);
    let headline = `${exams} Free Comprehensive Eye ${exams === 1 ? 'Exam' : 'Exams'}`;
    if (causeId === 'child_glasses' && schoolKits >= 1) headline = `${schoolKits} Schoolchild Clear-Vision ${schoolKits === 1 ? 'Kit' : 'Kits'}`;
    else if (causeId === 'reading_glasses' && glasses >= 1) headline = `${glasses} Complete Prescription ${glasses === 1 ? 'Pair' : 'Pairs'} of Glasses`;
    else if (causeId === 'glaucoma_care' && n >= 75000) {
      const g = Math.floor(n / 75000);
      headline = `${g} Six-Month Glaucoma Rescue ${g === 1 ? 'Pack' : 'Packs'}`;
    }
    return { exams, glasses, schoolKits, surgeries, headline };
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
     LANDING PAGE ANIMATED BANNER INITIALIZER (index.html)
     ======================================================================== */
  function initLandingBanner() {
    const banner = document.getElementById('ushfLandingBanner');
    if (!banner) return;

    const rotEl = document.getElementById('ushfRotatorText');
    const msgs = [
      '₦10,000 funds a full dilated eye exam & painless glaucoma pressure screening',
      '₦25,000 provides custom prescription eyeglasses for a less-privileged adult',
      '₦35,000 restores clear classroom vision for a child from a low-income family',
      '₦250,000 sponsors sight-restoring cataract surgery for an indigent senior',
      '100% Direct Clinical Allocation — Optometrists & Equipment Co-Funded by Unique Eye Centre'
    ];
    let idx = 0;
    if (rotEl) {
      setInterval(() => {
        rotEl.classList.add('fading');
        setTimeout(() => {
          idx = (idx + 1) % msgs.length;
          rotEl.textContent = msgs[idx];
          rotEl.classList.remove('fading');
        }, 320);
      }, 4200);
    }

    function paintBannerStats(payload) {
      if (!payload || !payload.summary) return;
      const s = payload.summary;
      const goal = Number(payload.campaign_goal_ngn || 25000000);
      const curr = (window.UEC && UEC.getCurrency) ? UEC.getCurrency() : 'NGN';
      const raisedEl = document.getElementById('ushfBannerRaised');
      const benEl = document.getElementById('ushfBannerBeneficiaries');
      const pctEl = document.getElementById('ushfBannerPct');
      const fillEl = document.getElementById('ushfBannerFill');
      const goalEl = document.getElementById('ushfBannerGoal');
      const pct = Math.min(100, Math.max(0, Math.round((s.total_raised_ngn / goal) * 100)));
      if (raisedEl) raisedEl.textContent = window.UEC ? UEC.formatMoney(s.total_raised_ngn, curr) : fmtCur(s.total_raised_ngn, 'NGN');
      if (benEl) benEl.textContent = String(Math.max(0, s.exams_funded + s.glasses_funded + s.surgeries_funded));
      if (pctEl) pctEl.textContent = pct + '% of 2026 Goal';
      if (goalEl) goalEl.textContent = 'Target: ' + (window.UEC ? UEC.formatMoney(goal, curr) : fmtCur(goal, 'NGN'));
      if (fillEl) fillEl.style.width = Math.max(8, pct) + '%';
    }

    apiCall('foundation/summary').then((data) => {
      state.summary = data;
      paintBannerStats(data);
    }).catch(() => {});

    window.addEventListener('uec:currency-change', () => {
      if (state.summary) paintBannerStats(state.summary);
    });
  }

  /* ========================================================================
     FULL ONLINE DONATION PLATFORM INITIALIZER (outreach.html)
     ======================================================================== */
  function initDonationPlatform() {
    const root = document.getElementById('sight-hope-foundation');
    if (!root) return;

    if (window.UEC && typeof UEC.getCurrency === 'function') {
      state.currency = UEC.getCurrency() || 'NGN';
      state.amountInput = ngnToCur(25000, state.currency);
    }

    function renderCauses() {
      const host = document.getElementById('ushfCauseGrid');
      if (!host) return;
      host.innerHTML = CAUSES.map((c) => {
        const displayPrice = fmtCur(ngnToCur(c.ngn, state.currency), state.currency);
        return `
          <button type="button" class="ushf-cause-card ${state.causeId === c.id ? 'active' : ''}" data-cause-id="${c.id}">
            <div class="ushf-cause-top">
              <span class="ushf-cause-ico" aria-hidden="true">${c.icon}</span>
              <span class="ushf-cause-price">${displayPrice}</span>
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
          state.amountInput = ngnToCur(c.ngn, state.currency);
          const inp = document.getElementById('ushfAmountInput');
          if (inp) inp.value = String(state.amountInput);
          renderCauses();
          renderAmountChips();
          renderImpactPanel();
        });
      });
    }

    function renderAmountChips() {
      const host = document.getElementById('ushfAmountChips');
      const symEl = document.getElementById('ushfCurrencySym');
      if (symEl) symEl.textContent = SYM[state.currency] || '₦';
      if (!host) return;
      const list = QUICK_AMOUNTS[state.currency] || QUICK_AMOUNTS.NGN;
      host.innerHTML = list.map((v) => `
        <button type="button" class="ushf-amt-chip ${Number(state.amountInput) === v ? 'active' : ''}" data-amt="${v}">
          ${fmtCur(v, state.currency)}
        </button>`).join('');
      host.querySelectorAll('[data-amt]').forEach((b) => {
        b.addEventListener('click', () => {
          state.amountInput = Number(b.getAttribute('data-amt'));
          const inp = document.getElementById('ushfAmountInput');
          if (inp) inp.value = String(state.amountInput);
          renderAmountChips();
          renderImpactPanel();
        });
      });
    }

    function renderRails() {
      const host = document.getElementById('ushfRailGrid');
      const bankBox = document.getElementById('ushfBankDetailsBox');
      const submitBtn = document.getElementById('ushfSubmitBtn');
      if (!host) return;
      host.innerHTML = RAILS.map((r) => `
        <button type="button" class="ushf-rail-opt ${state.railKey === r.key ? 'active' : ''}" data-rail-key="${r.key}">
          <div class="ushf-rail-opt-head">
            <strong>${r.title}</strong>
            <span class="ushf-rail-badge ${r.zero ? 'zero' : ''}">${r.badge}</span>
          </div>
          <span class="sub">${r.sub}</span>
        </button>`).join('');
      host.querySelectorAll('[data-rail-key]').forEach((b) => {
        b.addEventListener('click', () => {
          state.railKey = b.getAttribute('data-rail-key');
          renderRails();
        });
      });
      if (bankBox) {
        bankBox.style.display = (state.railKey === 'fidelity' || state.railKey === 'csr') ? 'block' : 'none';
      }
      if (submitBtn) {
        const amtStr = fmtCur(state.amountInput, state.currency);
        const freqLbl = state.frequency === 'once' ? '' : ` / ${state.frequency}`;
        if (state.railKey === 'fidelity') submitBtn.textContent = `🏦 Lock ${amtStr}${freqLbl} Gift & Generate Certificate →`;
        else if (state.railKey === 'csr') submitBtn.textContent = `🏛️ Confirm ${amtStr}${freqLbl} CSR Pledge & Official Letter →`;
        else submitBtn.textContent = `❤️ Complete ${amtStr}${freqLbl} Sight-Saving Donation →`;
      }
    }

    function renderImpactPanel() {
      const ngn = curToNgn(state.amountInput, state.currency);
      const imp = computeImpactPreview(ngn, state.causeId);
      const causeObj = CAUSES.find((c) => c.id === state.causeId) || CAUSES[0];
      const freqText = {
        once: 'One-Time Philanthropic Gift',
        monthly: 'Monthly Sight Guardian Commitment',
        quarterly: 'Quarterly Outreach Sponsorship',
        annual: 'Annual Foundation Patron Gift'
      }[state.frequency] || 'One-Time Gift';

      const amtBig = document.getElementById('ushfImpactAmt');
      const eqEl = document.getElementById('ushfImpactEquiv');
      const freqEl = document.getElementById('ushfImpactFreq');
      const causeEl = document.getElementById('ushfImpactCause');
      const listEl = document.getElementById('ushfImpactBreakdown');

      if (amtBig) amtBig.textContent = fmtCur(state.amountInput, state.currency);
      if (eqEl) {
        eqEl.textContent = state.currency === 'NGN'
          ? `≈ ${fmtCur(ngnToCur(ngn, 'USD'), 'USD')} USD · ${fmtCur(ngnToCur(ngn, 'GBP'), 'GBP')} GBP`
          : `Direct Nigerian Clinical Value: ₦${ngn.toLocaleString('en-US')}`;
      }
      if (freqEl) freqEl.textContent = freqText;
      if (causeEl) causeEl.textContent = `${causeObj.icon} ${causeObj.title}`;
      if (listEl) {
        listEl.innerHTML = `
          <div class="ushf-impact-row">
            <span class="ushf-impact-num">${imp.exams}</span>
            <div>
              <strong>Free Comprehensive Eye Exams</strong>
              <small>Dilated optometry &amp; painless iCare glaucoma IOP screenings</small>
            </div>
          </div>
          <div class="ushf-impact-row">
            <span class="ushf-impact-num">${Math.max(imp.glasses, Math.floor(ngn / 25000))}</span>
            <div>
              <strong>Complete Prescription Glasses Funded</strong>
              <small>Custom prescription lenses + durable frames for indigent patients</small>
            </div>
          </div>
          <div class="ushf-impact-row">
            <span class="ushf-impact-num">${imp.surgeries > 0 ? imp.surgeries : Math.max(1, Math.round((ngn / 250000) * 100)) + '%'}</span>
            <div>
              <strong>${imp.surgeries > 0 ? 'Sight-Restoring Cataract Surgeries' : 'Toward 1 Indigent Cataract Surgery'}</strong>
              <small>${imp.surgeries > 0 ? 'Full pre-op biometry, IOL lens & surgical care' : 'Pooled directly into the Cataract Restoration Reserve'}</small>
            </div>
          </div>`;
      }
      renderRails();
    }

    function renderSummaryStats(data) {
      if (!data || !data.summary) return;
      state.summary = data;
      const s = data.summary;
      const goal = Number(data.campaign_goal_ngn || 25000000);
      const pct = Math.min(100, Math.max(0, Math.round((s.total_raised_ngn / goal) * 100)));

      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      setTxt('ushfStatRaised', fmtCur(ngnToCur(s.total_raised_ngn, state.currency), state.currency));
      setTxt('ushfStatGoal', '2026 Goal: ' + fmtCur(ngnToCur(goal, state.currency), state.currency) + ` (${pct}%)`);
      const fill = document.getElementById('ushfStatFill');
      if (fill) fill.style.width = Math.max(6, pct) + '%';

      setTxt('ushfKpiDonations', String(s.total_donations));
      setTxt('ushfKpiExams', String(s.exams_funded));
      setTxt('ushfKpiGlasses', String(s.glasses_funded));
      setTxt('ushfKpiNominations', String(s.patients_nominated));

      const wall = document.getElementById('ushfSupportersWall');
      if (wall) {
        const list = data.supporters || [];
        if (!list.length) {
          wall.innerHTML = `
            <div style="grid-column:1/-1; padding:26px 20px; text-align:center; border-radius:18px; background:linear-gradient(145deg,#fff5f5,#f8fafd); border:1.5px dashed rgba(200,30,37,0.28);">
              <strong style="display:block; font-family:var(--font-display); font-size:1.05rem; color:#071430; margin-bottom:6px;">Be Among the Founding Online Sight Guardians of 2026</strong>
              <p style="margin:0; font-size:0.84rem; color:#4b5a73;">Every verified donation logged on this platform appears here in real time (or privately as Anonymous Sight Guardian) with a cryptographic Cloudflare D1 audit seal.</p>
            </div>`;
        } else {
          wall.innerHTML = list.map((d) => `
            <div class="ushf-supporter-item">
              <div class="ushf-supporter-top">
                <strong>${escHtml(d.display_name)}${d.organization ? ` · <span style="font-weight:600;color:#475569;">${escHtml(d.organization)}</span>` : ''}</strong>
                <span class="ushf-supporter-amt">${fmtCur(d.amount_input, d.currency)}</span>
              </div>
              <div style="font-size:0.76rem; color:#475569;">${escHtml(d.cause_title)}</div>
              ${d.tribute_name ? `<div style="font-size:0.74rem; color:#9f1219; font-weight:700;">🎗️ ${d.tribute_type === 'in_memory' ? 'In Loving Memory of' : 'In Honor of'} ${escHtml(d.tribute_name)}</div>` : ''}
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:0.7rem; color:#64748b; margin-top:2px;">
                <span>${escHtml(d.country)} · ${d.exams_funded} exam${d.exams_funded === 1 ? '' : 's'} funded</span>
                <code style="font-size:0.68rem;">${escHtml(d.donation_ref)}</code>
              </div>
            </div>`).join('');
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
      setTxt('certAmount', `${fmtCur(don.amount_input, don.currency)}${don.currency !== 'NGN' ? ' (₦' + Number(don.amount_ngn).toLocaleString('en-US') + ')' : ''}`);
      setTxt('certCause', don.cause_title);
      setTxt('certFreq', don.frequency.toUpperCase());
      setTxt('certRail', don.payment_rail);
      setTxt('certStatus', don.status);
      setTxt('certSeal', don.receipt_hash || 'VERIFIED-USHF-D1');
      setTxt('certDate', new Date(don.created_at || Date.now()).toLocaleString('en-GB', { hour12: false }) + ' WAT');
      setTxt('certImpactLine', `${don.exams_funded} Free Eye Exam(s) · ${don.glasses_funded} Prescription Glasses · ${don.surgeries_funded} Cataract Surgery Allocation`);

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
        proofCard.style.display = /fidelity|bank|transfer|wire|pledge|csr/i.test(don.payment_rail || '') ? 'block' : 'none';
        const pRef = document.getElementById('certProofRefInput');
        if (pRef) pRef.value = '';
      }

      const waNum = (window.UEC && UEC.SITE_CONFIG && UEC.SITE_CONFIG.whatsappNumber) ? UEC.SITE_CONFIG.whatsappNumber : '2348033466876';
      const waText = `Hello Unique Sight & Hope Foundation (Unique Eye Centre Ltd),\nOfficial Donation Reference: ${don.donation_ref}\nDonor: ${don.donor_name}\nAmount: ${fmtCur(don.amount_input, don.currency)} (${don.frequency})\nProgram: ${don.cause_title}\nPayment Rail: ${don.payment_rail}\nVerification Seal: ${don.receipt_hash}`;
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
      if (!FX_TO_NGN[newCurr]) return;
      const oldNgn = curToNgn(state.amountInput, state.currency);
      state.currency = newCurr;
      state.amountInput = ngnToCur(oldNgn, newCurr);
      const inp = document.getElementById('ushfAmountInput');
      if (inp) inp.value = String(state.amountInput);
      document.querySelectorAll('[data-ushf-curr]').forEach((x) => x.classList.toggle('active', x.getAttribute('data-ushf-curr') === newCurr));
      renderCauses();
      renderAmountChips();
      renderImpactPanel();
      if (state.summary) renderSummaryStats(state.summary);
    }

    document.querySelectorAll('[data-ushf-curr]').forEach((b) => {
      b.addEventListener('click', () => syncCurrency(b.getAttribute('data-ushf-curr')));
    });

    window.addEventListener('uec:currency-change', () => {
      if (window.UEC && UEC.getCurrency) syncCurrency(UEC.getCurrency());
    });

    // Custom amount input
    const amtInput = document.getElementById('ushfAmountInput');
    if (amtInput) {
      amtInput.value = String(state.amountInput);
      amtInput.addEventListener('input', () => {
        const val = Math.max(0, Number(amtInput.value || 0));
        state.amountInput = val;
        renderAmountChips();
        renderImpactPanel();
      });
    }

    // Tribute toggle
    const tribCheck = document.getElementById('ushfTributeToggle');
    const tribFields = document.getElementById('ushfTributeFields');
    if (tribCheck && tribFields) {
      tribCheck.addEventListener('change', () => {
        tribFields.style.display = tribCheck.checked ? 'grid' : 'none';
      });
    }

    // Copy Fidelity Bank Account button
    document.getElementById('ushfCopyFidelityBtn')?.addEventListener('click', () => {
      navigator.clipboard?.writeText('4011143531').then(() => {
        toast('✓ Copied Fidelity Bank Account: 4011143531 (Unique Eye Centre Ltd)');
      }).catch(() => toast('Fidelity Bank: 4011143531 · Unique Eye Centre Ltd'));
    });

    // Main Donation Form Submit
    document.getElementById('ushfDonationForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('ushfFormError');
      if (errBox) errBox.style.display = 'none';

      const ngn = curToNgn(state.amountInput, state.currency);
      if (!ngn || ngn < 1000) {
        if (errBox) {
          errBox.textContent = 'Please enter a donation of at least ₦1,000 (or equivalent in USD/GBP/EUR).';
          errBox.style.display = 'block';
        }
        return;
      }

      const causeObj = CAUSES.find((c) => c.id === state.causeId) || CAUSES[0];
      const railObj = RAILS.find((r) => r.key === state.railKey) || RAILS[0];
      const tribOn = Boolean(document.getElementById('ushfTributeToggle')?.checked);

      const payload = {
        donor_name: document.getElementById('ushfDonorName').value.trim(),
        organization: document.getElementById('ushfDonorOrg').value.trim(),
        email: document.getElementById('ushfDonorEmail').value.trim(),
        phone: document.getElementById('ushfDonorPhone').value.trim(),
        country: document.getElementById('ushfDonorCountry').value.trim() || 'Nigeria',
        is_anonymous: Boolean(document.getElementById('ushfAnonToggle')?.checked),
        frequency: state.frequency,
        cause_id: causeObj.id,
        cause_title: causeObj.title,
        currency: state.currency,
        amount_input: Number(state.amountInput),
        payment_rail: railObj.id,
        tribute_type: tribOn ? (document.getElementById('ushfTributeType').value || 'in_honor') : 'none',
        tribute_name: tribOn ? document.getElementById('ushfTributeName').value.trim() : '',
        tribute_message: tribOn ? document.getElementById('ushfTributeMsg').value.trim() : '',
        donor_note: document.getElementById('ushfDonorNote').value.trim()
      };

      const btn = document.getElementById('ushfSubmitBtn');
      const prevLabel = btn.textContent;
      btn.disabled = true;
      btn.textContent = '⏳ Logging Gift & Sealing Certificate in Cloudflare D1...';

      try {
        const res = await apiCall('foundation/donations', { method: 'POST', body: payload });
        toast(`✓ Thank you! Foundation Receipt ${res.donation.donation_ref} verified & sealed.`);
        showCertificate(res.donation);
        refreshLiveSummary();
      } catch (err) {
        if (errBox) {
          errBox.textContent = '⚠️ ' + (err.message || 'Could not log donation right now. Please check your details and try again.');
          errBox.style.display = 'block';
        }
      } finally {
        btn.disabled = false;
        btn.textContent = prevLabel;
      }
    });

    // Submit Bank Transfer Proof inside Certificate View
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
            proof_bank: bankInput.value.trim() || 'Fidelity Bank Transfer',
            proof_sender: state.lastDonation.donor_name
          }
        });
        document.getElementById('certStatus').textContent = r.status;
        if (msgEl) {
          msgEl.style.display = 'block';
          msgEl.textContent = '✓ ' + (r.message || 'Transfer reference logged!');
        }
        toast('✓ Bank transfer reference verified and logged!');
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
      document.getElementById('ushfDonationStudioWrap').style.display = 'block';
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

    // If URL hash is #nominate-care, auto-switch to Nominate tab and scroll cleanly!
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
      out.innerHTML = '<span style="color:#475569;">Checking Cloudflare Edge D1 Foundation Ledger…</span>';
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

    // Beneficiary Nomination Form Submit
    document.getElementById('ushfNominationForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = document.getElementById('ushfNomMsg');
      const btn = document.getElementById('ushfNomSubmitBtn');
      btn.disabled = true;
      btn.textContent = '⏳ Logging Patient Nomination...';
      if (msg) msg.style.display = 'none';

      const payload = {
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
      };

      try {
        const res = await apiCall('foundation/nominations', { method: 'POST', body: payload });
        if (msg) {
          msg.style.display = 'block';
          msg.style.background = '#ecfdf5';
          msg.style.borderColor = 'rgba(5,150,105,0.32)';
          msg.style.color = '#065f46';
          msg.innerHTML = `✓ <strong>Nomination Logged (${escHtml(res.nomination_ref)})</strong> — Our clinical triage team at <strong>${escHtml(payload.branch_pref)}</strong> has received the free eye-care referral for <strong>${escHtml(payload.patient_name)}</strong> and will reach out on <strong>${escHtml(payload.nominator_phone)}</strong>.`;
        }
        e.target.reset();
        toast(`✓ Free eye-care nomination ${res.nomination_ref} submitted!`);
        refreshLiveSummary();
      } catch (err) {
        if (msg) {
          msg.style.display = 'block';
          msg.style.background = '#fef2f2';
          msg.style.borderColor = '#fecaca';
          msg.style.color = '#991b1b';
          msg.textContent = '⚠️ ' + err.message;
        }
      } finally {
        btn.disabled = false;
        btn.textContent = '🤲 Submit Free Eye-Care Nomination →';
      }
    });

    // Prefill signed-in user info if available
    function prefillUser() {
      if (!window.UEC || typeof UEC.getUser !== 'function') return;
      const u = UEC.getUser();
      if (!u) return;
      const setIfEmpty = (id, v) => { const el = document.getElementById(id); if (el && !el.value && v) el.value = v; };
      setIfEmpty('ushfDonorName', u.full_name);
      setIfEmpty('ushfDonorEmail', u.email);
      setIfEmpty('ushfDonorPhone', u.phone);
      setIfEmpty('ushfDonorOrg', u.organization);
    }

    // Initial render
    document.querySelectorAll('[data-ushf-curr]').forEach((x) => x.classList.toggle('active', x.getAttribute('data-ushf-curr') === state.currency));
    renderCauses();
    renderAmountChips();
    renderImpactPanel();
    refreshLiveSummary();
    if (window.UEC && UEC.ready) UEC.ready.then(prefillUser);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initLandingBanner();
    initDonationPlatform();
  });
})();
