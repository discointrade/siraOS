/* ==========================================================================
   MEDRICVISION AI — Digital Eye Lab, Triage, Monitor, Rx/Surgery,
   Family/Child/Elderly, Doctor/Telemedicine, Virtual Clinic, Clinic Command,
   Future Integrations & Multi-Clinic Optician SaaS Subscription Engine
   ========================================================================== */

(function () {
  'use strict';

  const labState = {
    subTab: 'acuity', // acuity | color | contrast | amsler | reaction
    acuityEye: 'OD (Right Eye)',
    acuityStep: 0,
    acuityCorrect: 0,
    acuityDir: 0, // 0=right, 1=down, 2=left, 3=up
    ishiharaIdx: 0,
    ishiharaScore: 0,
    contrastStep: 0,
    contrastScore: 0,
    amslerMarks: new Set(),
    reactState: 'idle', // idle | wait | go
    reactStart: 0,
    reactTimes: [],
    reactTimer: null,
    // 20-20-20 Vision Monitor timer
    breakSec: 1200,
    breakRunning: false,
    breakInterval: null,
    // Clinic sub-tab
    clinicTab: 'inbox', // inbox | triage | appts | analytics | future | security
    // SaaS billing state
    saasBilling: 'annual',
    saasPlanId: 'clinic',
    saasGateway: 'Paystack (NGN Cards / Bank / USSD)',
    // Telemedicine live self-preview
    teleStream: null,
    teleSummary: ''
  };

  const ACUITY_LEVELS = [
    { snellen: '20/100', px: 76 },
    { snellen: '20/70', px: 58 },
    { snellen: '20/50', px: 44 },
    { snellen: '20/40', px: 34 },
    { snellen: '20/30', px: 26 },
    { snellen: '20/25', px: 20 },
    { snellen: '20/20', px: 16 },
    { snellen: '20/15', px: 13 }
  ];

  const ISHIHARA_PLATES = [
    { num: '12', fg: ['#e85d3f', '#f47b4e', '#d94c2c'], bg: ['#5e9e74', '#72b587', '#4e8c63'] },
    { num: '8', fg: ['#e26142', '#ec7c54', '#c94a30'], bg: ['#6aa063', '#84b36f', '#588c52'] },
    { num: '29', fg: ['#d9534f', '#ea7362', '#c83e3b'], bg: ['#73a86b', '#8ab87c', '#5b9255'] },
    { num: '74', fg: ['#569e63', '#6db679', '#448950'], bg: ['#d96a48', '#e8825f', '#c25737'] },
    { num: '6', fg: ['#e3623e', '#f07c55', '#cc4f2d'], bg: ['#649b76', '#79b08a', '#538864'] }
  ];

  const CONTRAST_STEPS = [
    { logCs: '1.05', opacity: 0.92, code: 'H V Z' },
    { logCs: '1.35', opacity: 0.45, code: 'N K C' },
    { logCs: '1.65', opacity: 0.22, code: 'R D O' },
    { logCs: '1.95', opacity: 0.11, code: 'S V H' },
    { logCs: '2.10', opacity: 0.055, code: 'C Z N' }
  ];

  /* ========================================================================
     1. DIGITAL EYE LAB (5 Working Interactive Home Vision Assessments)
     ======================================================================== */

  function renderLabView(container) {
    const V = window.MVVision;
    const prof = V.getActiveProfile();
    const history = V.state.labResults.filter((r) => r.profileId === prof.id);

    container.innerHTML = `
      <section class="hero-banner" style="padding:18px;">
        <div class="eyebrow"><span class="pulse-dot"></span> DIGITAL EYE LAB · STANDARDIZED HOME ASSESSMENTS</div>
        <h1 class="hero-title">Interactive Vision Testing Suite</h1>
        <p class="hero-lead">Perform guided Visual Acuity, Ishihara Color Vision, Contrast Sensitivity, Amsler Grid Macula, and Visual Reaction Speed tests—automatically trended inside ${V.esc(prof.name)}’s Digital Twin™.</p>
      </section>

      <div class="tab-bar">
        ${[
          ['acuity', '👁 Visual Acuity (Snellen)'],
          ['color', '🎨 Color Vision (Ishihara)'],
          ['contrast', '🌗 Contrast Sensitivity'],
          ['amsler', '⊞ Amsler Grid (Macula)'],
          ['reaction', '⚡ Reaction & Reading']
        ].map(([id, lbl]) => `<button class="pill-btn ${labState.subTab === id ? 'active' : ''}" data-lab-tab="${id}">${lbl}</button>`).join('')}
      </div>

      <div class="grid-2">
        <div class="card" id="labInteractiveCard"></div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">📈 Longitudinal Lab Results</h2>
              <p class="card-sub">Recorded for ${V.esc(prof.name)} · Auto-synced for clinician review.</p>
            </div>
            <span class="badge cyan">${history.length} Tests</span>
          </div>
          <div class="stack" style="gap:8px;">
            ${history.length ? history.map((h) => `
              <div class="list-row">
                <div class="list-row-left">
                  <div class="list-row-title">${V.esc(h.test)}</div>
                  <div class="list-row-sub">${V.esc(h.date)} · ${V.esc(h.result)}</div>
                </div>
                <span class="badge ${h.score >= 85 ? 'green' : h.score >= 70 ? 'amber' : 'red'}">${h.score}% · ${V.esc(h.status)}</span>
              </div>
            `).join('') : '<p class="card-sub">Complete any test on the left to log your first lab score.</p>'}
          </div>
          <div class="disclaimer-box" style="margin-top:12px;">
            <span>⚕️</span><div>Home screening calibrated for 40 cm smartphone viewing distance. Confirm refractive changes with an in-clinic exam.</div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-lab-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        labState.subTab = b.dataset.labTab;
        renderLabView(container);
      });
    });

    const card = document.getElementById('labInteractiveCard');
    if (labState.subTab === 'acuity') renderAcuityTest(card, container);
    else if (labState.subTab === 'color') renderIshiharaTest(card, container);
    else if (labState.subTab === 'contrast') renderContrastTest(card, container);
    else if (labState.subTab === 'amsler') renderAmslerTest(card, container);
    else renderReactionReadingTest(card, container);
  }

  function logLabResult(testName, resultText, score, status) {
    const V = window.MVVision;
    const prof = V.getActiveProfile();
    V.state.labResults.unshift({
      id: 'LAB-' + Date.now().toString().slice(-5),
      profileId: prof.id,
      date: new Date().toISOString().slice(0, 10),
      test: testName,
      result: resultText,
      score,
      status
    });
    V.logAudit(prof.name, `Completed Digital Eye Lab: ${testName} (${resultText})`);
    V.emit();
  }

  function renderAcuityTest(card, parent) {
    const V = window.MVVision;
    const lvl = ACUITY_LEVELS[Math.min(labState.acuityStep, ACUITY_LEVELS.length - 1)];
    const rotDeg = labState.acuityDir * 90;
    card.innerHTML = `
      <div class="card-header">
        <div><h2 class="card-title">👁 Tumbling-E Visual Acuity</h2><p class="card-sub">Cover one eye, hold device at 40 cm, and tap which way the “E” legs point.</p></div>
        <select id="acuityEyeSel" style="width:auto;">
          <option ${labState.acuityEye.startsWith('OD') ? 'selected' : ''}>OD (Right Eye)</option>
          <option ${labState.acuityEye.startsWith('OS') ? 'selected' : ''}>OS (Left Eye)</option>
        </select>
      </div>
      <div style="background:#ffffff;color:#050b18;border-radius:16px;padding:34px 16px;text-align:center;margin-bottom:14px;border:2px solid var(--border);">
        <div style="font-size:0.74rem;font-weight:800;color:#475569;margin-bottom:10px;">LEVEL ${labState.acuityStep + 1} / ${ACUITY_LEVELS.length} · SNELLEN ${lvl.snellen}</div>
        <div style="font-size:${lvl.px}px;font-weight:900;line-height:1;display:inline-block;transform:rotate(${rotDeg}deg);user-select:none;font-family:monospace;">E</div>
      </div>
      <div class="grid-4" style="gap:8px;">
        <button class="btn btn-cyan" data-edir="3">↑ Up</button>
        <button class="btn btn-cyan" data-edir="1">↓ Down</button>
        <button class="btn btn-cyan" data-edir="2">← Left</button>
        <button class="btn btn-cyan" data-edir="0">→ Right</button>
      </div>
      <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;">
        <span class="card-sub">Accuracy: ${labState.acuityCorrect} / ${labState.acuityStep}</span>
        <button class="btn btn-sm" id="btnResetAcuity">Reset Test</button>
      </div>
    `;

    document.getElementById('acuityEyeSel').addEventListener('change', (e) => { labState.acuityEye = e.target.value; });
    document.getElementById('btnResetAcuity').addEventListener('click', () => {
      labState.acuityStep = 0; labState.acuityCorrect = 0; labState.acuityDir = Math.floor(Math.random() * 4);
      renderLabView(parent);
    });
    card.querySelectorAll('[data-edir]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = Number(btn.dataset.edir);
        const ok = picked === labState.acuityDir;
        if (ok) labState.acuityCorrect++;
        labState.acuityStep++;
        if (labState.acuityStep >= ACUITY_LEVELS.length) {
          const achieved = ACUITY_LEVELS[Math.max(0, labState.acuityCorrect - 1)].snellen;
          const pct = Math.round((labState.acuityCorrect / ACUITY_LEVELS.length) * 100);
          logLabResult(`Visual Acuity (${labState.acuityEye})`, `Snellen ${achieved} (${labState.acuityCorrect}/${ACUITY_LEVELS.length})`, pct, pct >= 75 ? 'Normal' : 'Review');
          V.toast(`Acuity Complete: ${labState.acuityEye} ≈ ${achieved}`);
          labState.acuityStep = 0; labState.acuityCorrect = 0;
        }
        labState.acuityDir = Math.floor(Math.random() * 4);
        renderLabView(parent);
      });
    });
  }

  function renderIshiharaTest(card, parent) {
    const V = window.MVVision;
    const plate = ISHIHARA_PLATES[labState.ishiharaIdx % ISHIHARA_PLATES.length];
    card.innerHTML = `
      <div class="card-header">
        <div><h2 class="card-title">🎨 Ishihara Color Vision Plate ${labState.ishiharaIdx + 1} / ${ISHIHARA_PLATES.length}</h2><p class="card-sub">Identify the number embedded inside the chromatic mosaic circle.</p></div>
        <span class="badge cyan">Protan / Deutan Screen</span>
      </div>
      <div style="display:flex;justify-content:center;margin:10px 0 14px;">
        <canvas id="ishiharaCanvas" width="240" height="240" style="border-radius:50%;border:2px solid var(--border);background:#f8fafc;"></canvas>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
        ${['12', '8', '29', '74', '6', 'Unsure / None'].map((opt) => `<button class="btn btn-sm" data-ish-ans="${opt}">${opt}</button>`).join('')}
      </div>
    `;

    // Render real mosaic dot plate onto canvas
    const c = document.getElementById('ishiharaCanvas');
    const ctx = c.getContext('2d');
    const maskC = document.createElement('canvas');
    maskC.width = 240; maskC.height = 240;
    const mctx = maskC.getContext('2d');
    mctx.fillStyle = '#000';
    mctx.font = '900 112px sans-serif';
    mctx.textAlign = 'center';
    mctx.textBaseline = 'middle';
    mctx.fillText(plate.num, 120, 126);
    const maskData = mctx.getImageData(0, 0, 240, 240).data;

    let seed = (labState.ishiharaIdx + 1) * 7919;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    for (let i = 0; i < 680; i++) {
      const ang = rnd() * Math.PI * 2;
      const rad = Math.sqrt(rnd()) * 108;
      const x = 120 + Math.cos(ang) * rad;
      const y = 120 + Math.sin(ang) * rad;
      const r = 3.2 + rnd() * 5.2;
      const px = Math.floor(x), py = Math.floor(y);
      const isFg = maskData[(py * 240 + px) * 4 + 3] > 60;
      const pal = isFg ? plate.fg : plate.bg;
      ctx.fillStyle = pal[Math.floor(rnd() * pal.length)];
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    card.querySelectorAll('[data-ish-ans]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.ishAns === plate.num) labState.ishiharaScore++;
        labState.ishiharaIdx++;
        if (labState.ishiharaIdx >= ISHIHARA_PLATES.length) {
          const pct = Math.round((labState.ishiharaScore / ISHIHARA_PLATES.length) * 100);
          logLabResult('Color Vision (Ishihara)', `${labState.ishiharaScore}/${ISHIHARA_PLATES.length} Plates Correct`, pct, pct >= 80 ? 'Normal' : 'Deficiency Screen');
          V.toast(`Color Vision Score: ${labState.ishiharaScore}/${ISHIHARA_PLATES.length}`);
          labState.ishiharaIdx = 0; labState.ishiharaScore = 0;
        }
        renderLabView(parent);
      });
    });
  }

  function renderContrastTest(card, parent) {
    const V = window.MVVision;
    const st = CONTRAST_STEPS[Math.min(labState.contrastStep, CONTRAST_STEPS.length - 1)];
    const options = [st.code, 'K O V', 'D H S', 'Cannot Read Clearly'];
    card.innerHTML = `
      <div class="card-header">
        <div><h2 class="card-title">🌗 Pelli-Robson Contrast Sensitivity</h2><p class="card-sub">Select the matching low-contrast letter triplet (${st.logCs} logCS).</p></div>
        <span class="badge cyan">Step ${labState.contrastStep + 1} / ${CONTRAST_STEPS.length}</span>
      </div>
      <div style="background:#ffffff;border-radius:16px;padding:38px 16px;text-align:center;margin-bottom:14px;">
        <div style="font-size:2.4rem;font-weight:900;letter-spacing:0.24em;color:rgba(15,23,42,${st.opacity});user-select:none;">${st.code}</div>
      </div>
      <div class="grid-2" style="gap:8px;">
        ${options.map((o) => `<button class="btn" data-cs-ans="${o}">${o}</button>`).join('')}
      </div>
    `;
    card.querySelectorAll('[data-cs-ans]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.csAns === st.code) labState.contrastScore++;
        labState.contrastStep++;
        if (labState.contrastStep >= CONTRAST_STEPS.length) {
          const best = CONTRAST_STEPS[Math.max(0, labState.contrastScore - 1)].logCs;
          const pct = Math.round((labState.contrastScore / CONTRAST_STEPS.length) * 100);
          logLabResult('Contrast Sensitivity', `${best} logCS (${labState.contrastScore}/${CONTRAST_STEPS.length})`, pct, pct >= 80 ? 'Normal' : 'Monitor');
          V.toast(`Contrast Sensitivity logged: ${best} logCS`);
          labState.contrastStep = 0; labState.contrastScore = 0;
        }
        renderLabView(parent);
      });
    });
  }

  function renderAmslerTest(card, parent) {
    const V = window.MVVision;
    let cells = '';
    for (let i = 0; i < 121; i++) {
      const isCenter = i === 60;
      const marked = labState.amslerMarks.has(i);
      cells += `<button class="amsler-cell ${isCenter ? 'center' : ''} ${marked ? 'marked' : ''}" data-amsler="${i}" aria-label="Grid square ${i}"></button>`;
    }
    card.innerHTML = `
      <div class="card-header">
        <div><h2 class="card-title">⊞ Interactive Amsler Grid Macula Monitor</h2><p class="card-sub">Focus on the central black dot with one eye. Tap any square where lines look wavy, bent, blurry, or missing.</p></div>
        <span class="badge ${labState.amslerMarks.size ? 'red' : 'green'}">${labState.amslerMarks.size} Marked</span>
      </div>
      <div class="amsler-grid">${cells}</div>
      <div class="cta-row" style="margin-top:14px;justify-content:center;">
        <button class="btn btn-primary" id="btnSaveAmsler">Save Amsler Result to Digital Twin</button>
        <button class="btn" id="btnClearAmsler">Clear Grid</button>
      </div>
    `;
    card.querySelectorAll('[data-amsler]').forEach((c) => {
      c.addEventListener('click', () => {
        const idx = Number(c.dataset.amsler);
        if (idx === 60) return;
        if (labState.amslerMarks.has(idx)) labState.amslerMarks.delete(idx);
        else labState.amslerMarks.add(idx);
        renderLabView(parent);
      });
    });
    document.getElementById('btnClearAmsler').addEventListener('click', () => {
      labState.amslerMarks.clear();
      renderLabView(parent);
    });
    document.getElementById('btnSaveAmsler').addEventListener('click', () => {
      const n = labState.amslerMarks.size;
      const score = Math.max(40, 100 - n * 10);
      logLabResult('Amsler Grid Macula', n === 0 ? '0 Distortions (Straight Grid)' : `${n} Metamorphopsia / Scotoma Zones Marked`, score, n === 0 ? 'Clear' : 'Alert Clinician');
      V.toast(n === 0 ? 'Amsler Grid clear — logged to Digital Twin!' : `Marked ${n} distortion zones — recommend prompt retinal review.`);
      labState.amslerMarks.clear();
      renderLabView(parent);
    });
  }

  function renderReactionReadingTest(card, parent) {
    const V = window.MVVision;
    const avg = labState.reactTimes.length
      ? Math.round(labState.reactTimes.reduce((a, b) => a + b, 0) / labState.reactTimes.length)
      : 0;
    card.innerHTML = `
      <div class="card-header">
        <div><h2 class="card-title">⚡ Visual Reaction Speed & Near Reading</h2><p class="card-sub">Measure visual-motor response latency and near-focus print comfort (N14 → N5).</p></div>
      </div>
      <div id="reactBox" style="padding:32px 16px;border-radius:16px;text-align:center;cursor:pointer;margin-bottom:14px;background:${labState.reactState === 'go' ? '#10b981' : labState.reactState === 'wait' ? '#f59e0b' : 'var(--surface-2)'};color:${labState.reactState === 'idle' ? 'var(--text)' : '#04121d'};border:2px solid var(--border);">
        <div style="font-size:1.25rem;font-weight:900;">
          ${labState.reactState === 'idle' ? 'Tap Here to Start Visual Reaction Trial' : labState.reactState === 'wait' ? 'WAIT FOR GREEN FLASH...' : 'TAP NOW!'}
        </div>
        <div style="font-size:0.82rem;margin-top:6px;">Trials: ${labState.reactTimes.length}/3 ${avg ? '· Avg: ' + avg + ' ms' : ''}</div>
      </div>

      <div class="list-row" style="margin-bottom:10px;flex-direction:column;align-items:stretch;">
        <div style="font-weight:800;font-size:0.86rem;margin-bottom:6px;">📖 Near Reading Print Benchmark (Hold at 35 cm)</div>
        <div style="font-size:14px;">N10: Clear vision safeguards learning, work, and daily independence.</div>
        <div style="font-size:11px;margin-top:4px;">N6: Fine medication label readability indicates healthy near focus.</div>
        <div style="font-size:9.5px;margin-top:4px;">N5: Crisp micro-print acuity confirms sharp presbyopic compensation.</div>
        <div class="cta-row" style="margin-top:10px;">
          <button class="btn btn-sm btn-emerald" data-read-lvl="N5 Sharp">I Can Read N5</button>
          <button class="btn btn-sm btn-cyan" data-read-lvl="N6 Comfortable">Comfortable at N6</button>
          <button class="btn btn-sm" data-read-lvl="N10+ Near Blur">Need Larger (N10+)</button>
        </div>
      </div>
    `;

    document.getElementById('reactBox').addEventListener('click', () => {
      if (labState.reactState === 'idle') {
        labState.reactState = 'wait';
        renderLabView(parent);
        labState.reactTimer = setTimeout(() => {
          labState.reactState = 'go';
          labState.reactStart = performance.now();
          renderLabView(parent);
        }, 1100 + Math.random() * 1400);
      } else if (labState.reactState === 'wait') {
        clearTimeout(labState.reactTimer);
        labState.reactState = 'idle';
        V.toast('Too early — wait for the green visual cue!');
        renderLabView(parent);
      } else if (labState.reactState === 'go') {
        const ms = Math.round(performance.now() - labState.reactStart);
        labState.reactTimes.push(ms);
        labState.reactState = 'idle';
        if (labState.reactTimes.length >= 3) {
          const m = Math.round(labState.reactTimes.reduce((a, b) => a + b, 0) / labState.reactTimes.length);
          const sc = Math.max(50, Math.min(100, Math.round(125 - m * 0.12)));
          logLabResult('Visual Reaction Speed', `${m} ms average (3 trials)`, sc, m < 360 ? 'Optimal' : 'Moderate');
          V.toast(`Visual Reaction Speed logged: ${m} ms`);
          labState.reactTimes = [];
        }
        renderLabView(parent);
      }
    });

    card.querySelectorAll('[data-read-lvl]').forEach((b) => {
      b.addEventListener('click', () => {
        const val = b.dataset.readLvl;
        const sc = val.startsWith('N5') ? 98 : val.startsWith('N6') ? 88 : 68;
        logLabResult('Near Reading Performance', val, sc, sc >= 85 ? 'Normal' : 'Presbyopia Check');
        V.toast(`Logged Near Reading Vision: ${val}`);
        renderLabView(parent);
      });
    });
  }

  /* ========================================================================
     2. AI EMERGENCY TRIAGE (5 Clinical Priority Tiers + Live Clinic Dispatch)
     ======================================================================== */

  function renderTriageView(container) {
    const V = window.MVVision;
    const tenant = V.getActiveTenant();
    const prof = V.getActiveProfile();

    const RED_FLAGS = [
      { id: 'sudden-loss', weight: 100, label: 'Sudden painless or painful loss of vision in one or both eyes' },
      { id: 'chemical', weight: 100, label: 'Chemical splash, alkaline burn, or penetrating eye injury' },
      { id: 'curtain', weight: 90, label: 'Sudden flashes of light, shower of new floaters, or dark curtain shadow' },
      { id: 'acute-pain', weight: 90, label: 'Severe throbbing eye pain with halos around lights, headache, or nausea' },
      { id: 'diplopia', weight: 65, label: 'Sudden new double vision or unequal pupil size' },
      { id: 'postop', weight: 75, label: 'Increasing redness, pain, or cloudiness within 6 weeks of eye surgery' },
      { id: 'red-discharge', weight: 35, label: 'Moderate eye redness with yellow/green discharge or contact lens ache' },
      { id: 'gradual-blur', weight: 18, label: 'Gradual blurriness over weeks or difficulty reading signs' },
      { id: 'dry-itch', weight: 8, label: 'Mild dryness, screen fatigue, or seasonal itching' }
    ];

    container.innerHTML = `
      <section class="hero-banner" style="padding:18px;background:linear-gradient(135deg,#3b0a14 0%,#160e2e 60%,#07142e 100%);">
        <div class="eyebrow"><span class="pulse-dot" style="background:#ef4444;"></span> AI EMERGENCY OPHTHALMIC TRIAGE</div>
        <h1 class="hero-title">Intelligent Symptom Prioritization & Clinic Alerting</h1>
        <p class="hero-lead">Classifies urgent eye symptoms into 5 clinical priority levels and dispatches a structured clinical alert straight to ${V.esc(tenant.shortName)}’s Command Center.</p>
      </section>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">🚨 Select Current Symptoms (${V.esc(prof.name)})</h2><p class="card-sub">Check all symptoms present right now.</p></div>
          </div>
          <div class="stack" style="gap:8px;margin-bottom:14px;">
            ${RED_FLAGS.map((rf) => `
              <label class="list-row" style="cursor:pointer;">
                <span style="display:flex;align-items:center;gap:10px;font-size:0.83rem;font-weight:600;">
                  <input type="checkbox" class="triage-cb" data-weight="${rf.weight}" data-label="${V.esc(rf.label)}" style="width:18px;height:18px;accent-color:#ef4444;" />
                  ${V.esc(rf.label)}
                </span>
              </label>
            `).join('')}
          </div>
          <div class="field" style="margin-bottom:12px;">
            <label>Additional Symptom Onset / Eye Affected</label>
            <input type="text" id="triageNote" placeholder="e.g., Started 2 hours ago in Right Eye after outdoors..." />
          </div>
          <button class="btn btn-danger btn-block" id="btnRunTriage">⚡ Run AI Emergency Triage & Dispatch Clinic Alert</button>
        </div>

        <div class="stack">
          <div class="card" id="triageResultBox">
            <div class="card-header">
              <h2 class="card-title">🩺 Priority Classification</h2>
              <span class="badge">Ready</span>
            </div>
            <p class="card-sub">Select symptoms on the left and run AI Emergency Triage to classify into:</p>
            <div class="stack" style="gap:7px;margin-top:10px;">
              <div class="list-row"><span class="badge red">Tier 1 · Immediate Emergency</span><span class="card-sub">Go to eye ER immediately / wash chemical</span></div>
              <div class="list-row"><span class="badge red">Tier 2 · Same-Day Urgent Review</span><span class="card-sub">Clinician exam required within 4–8 hours</span></div>
              <div class="list-row"><span class="badge amber">Tier 3 · High-Priority Appointment</span><span class="card-sub">Priority slot within 24–48 hours</span></div>
              <div class="list-row"><span class="badge cyan">Tier 4 · Routine Consultation</span><span class="card-sub">Standard outpatient eye checkup</span></div>
              <div class="list-row"><span class="badge green">Tier 5 · Home-Care Guidance</span><span class="card-sub">Lubrication, 20-20-20 breaks & monitoring</span></div>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h2 class="card-title">📞 Direct Clinic Escalation &amp; Branch Lines</h2></div>
            <p class="card-sub" style="margin-bottom:12px;">${V.esc(tenant.name)} · ${V.esc(tenant.city)}</p>
            <div class="cta-row" style="margin-bottom:${Array.isArray(tenant.branchDirectory) && tenant.branchDirectory.length ? '12px' : '0'};">
              <a class="btn btn-danger" href="tel:${V.esc((tenant.frontDeskPhone || tenant.phone).replace(/\s+/g, ''))}">📞 Front Desk: ${V.esc(tenant.frontDeskPhone || tenant.phone)}</a>
              <a class="btn btn-emerald" target="_blank" rel="noopener" href="https://wa.me/${V.esc(tenant.whatsapp)}?text=${encodeURIComponent('URGENT EYE TRIAGE ALERT from MedricVision AI for ' + prof.name)}">💬 WhatsApp Urgent Desk</a>
            </div>
            ${Array.isArray(tenant.branchDirectory) && tenant.branchDirectory.length ? `
              <div class="stack" style="gap:6px;">
                ${tenant.branchDirectory.map((d) => `
                  <a class="list-row" href="tel:${V.esc(d.phone.replace(/\s+/g, ''))}" style="text-decoration:none;color:inherit;">
                    <div class="list-row-left"><div class="list-row-title" style="font-size:0.82rem;">☎ ${V.esc(d.label)}</div></div>
                    <span class="badge cyan">${V.esc(d.phone)}</span>
                  </a>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnRunTriage').addEventListener('click', () => {
      const checked = Array.from(container.querySelectorAll('.triage-cb:checked'));
      const maxW = checked.reduce((m, el) => Math.max(m, Number(el.dataset.weight)), 0);
      const labels = checked.map((el) => el.dataset.label);
      const note = document.getElementById('triageNote').value.trim();

      let level = 'Home-Care Guidance', sev = 'green', guidance = 'Symptoms appear mild. Use preservative-free lubricating drops, follow the 20-20-20 Vision Monitor, and schedule a routine visit if unresolved in 48 hours.';
      if (maxW >= 90) {
        level = 'Immediate Emergency'; sev = 'red';
        guidance = 'CRITICAL OPHTHALMIC RED FLAG. Do not rub eye or drive yourself. Proceed immediately to an emergency eye unit (flush immediately with clean saline/water for 15+ min if chemical exposure) and call clinic hotline NOW.';
      } else if (maxW >= 65) {
        level = 'Same-Day Urgent Review'; sev = 'red';
        guidance = 'Urgent clinician assessment needed TODAY (within 4–6 hours). A structured priority alert has been transmitted to the active clinic command queue.';
      } else if (maxW >= 35) {
        level = 'High-Priority Appointment'; sev = 'amber';
        guidance = 'Remove contact lenses immediately if worn. Book priority slit-lamp assessment within 24–48 hours.';
      } else if (maxW >= 15) {
        level = 'Routine Consultation'; sev = 'cyan';
        guidance = 'Schedule a comprehensive refraction & dilated retinal checkup within the next 2 weeks.';
      }

      const alertItem = {
        id: 'TRG-' + Date.now().toString().slice(-5),
        profileId: prof.id,
        patientName: prof.name,
        tenantId: tenant.id,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        level,
        severity: sev,
        symptoms: labels.length ? labels : ['General preventive symptom inquiry'],
        summary: guidance + (note ? ' Patient note: ' + note : ''),
        status: maxW >= 65 ? 'URGENT DISPATCHED TO CLINIC' : 'Logged in Triage Queue'
      };
      V.state.triageQueue.unshift(alertItem);
      V.logAudit(prof.name, `AI Emergency Triage classified as ${level} (${alertItem.id})`);
      V.emit(`Urgent Triage Alert (${level}) from ${prof.name}`);

      document.getElementById('triageResultBox').innerHTML = `
        <div class="card-header">
          <h2 class="card-title">🩺 Classification Result</h2>
          <span class="badge ${sev}">${V.esc(level)}</span>
        </div>
        <p style="font-size:0.9rem;font-weight:700;margin:0 0 10px;">${V.esc(guidance)}</p>
        <div class="list-row" style="margin-bottom:10px;">
          <div class="list-row-left">
            <div class="list-row-title">Dispatched to ${V.esc(tenant.shortName)} Command Queue</div>
            <div class="list-row-sub">Alert ID: ${alertItem.id} · ${alertItem.symptoms.length} markers recorded</div>
          </div>
          <span class="badge cyan">Synced</span>
        </div>
        <div class="cta-row">
          <button class="btn btn-sm btn-cyan" data-goto="appointments">📅 Book Urgent Visit / Message Doctor</button>
          <button class="btn btn-sm" data-goto="virtual">Ask 24/7 Virtual Clinic</button>
        </div>
      `;
      V.toast(`Triage Alert ${alertItem.id}: ${level}`);
    });
  }

  /* ========================================================================
     3. AI VISION MONITOR & SCREEN HEALTH INTELLIGENCE
     ======================================================================== */

  function renderMonitorView(container) {
    const V = window.MVVision;
    const prof = V.getActiveProfile();
    const sh = prof.screenHealth;
    const mins = String(Math.floor(labState.breakSec / 60)).padStart(2, '0');
    const secs = String(labState.breakSec % 60).padStart(2, '0');

    container.innerHTML = `
      <section class="hero-banner" style="padding:18px;">
        <div class="eyebrow"><span class="pulse-dot"></span> AI VISION MONITOR & SCREEN HEALTH INTELLIGENCE</div>
        <h1 class="hero-title">Continuous Digital Eye Strain Protection</h1>
        <p class="hero-lead">Live 20-20-20 blink/break coaching, viewing distance analysis, guided relaxation routines, and daily symptom journaling.</p>
      </section>

      <div class="grid-2" style="margin-bottom:14px;">
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">⏱ 20-20-20 Blink & Break Coach</h2><p class="card-sub">Every 20 minutes, look 20 feet away for 20 seconds and blink slowly 10×.</p></div>
            <span class="badge ${labState.breakRunning ? 'green' : 'cyan'}">${labState.breakRunning ? 'Active' : 'Ready'}</span>
          </div>
          <div style="text-align:center;padding:22px 12px;border-radius:16px;background:var(--surface-2);border:1px solid var(--border);margin-bottom:12px;">
            <div id="breakTimerReadout" style="font-size:2.7rem;font-weight:900;font-family:var(--font-mono);color:#38bdf8;">${mins}:${secs}</div>
            <div class="card-sub">Breaks completed today: <strong>${sh.breaksToday}</strong> · Avg Blink Rate: <strong>${sh.blinksPerMin}/min</strong></div>
          </div>
          <div class="cta-row" style="justify-content:center;">
            <button class="btn btn-cyan" id="btnToggleBreak">${labState.breakRunning ? '⏸ Pause Coach' : '▶ Start 20-Min Cycle'}</button>
            <button class="btn btn-emerald" id="btnCompleteBreak">✓ Log 20-Sec Rest Now</button>
            <button class="btn" id="btnResetBreak">↺ Reset</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">📱 Screen Exposure Intelligence</h2><p class="card-sub">Adjust your daily screen parameters for AI wellness advice.</p></div>
            <span class="badge ${sh.fatigueScore > 50 ? 'red' : sh.fatigueScore > 30 ? 'amber' : 'green'}">Strain ${sh.fatigueScore}%</span>
          </div>
          <div class="stack" style="gap:10px;">
            <div class="field">
              <label>Daily Screen Exposure: <strong id="lblScreenHrs">${sh.dailyHours} hrs/day</strong></label>
              <input type="range" id="rngScreenHrs" min="1" max="14" step="0.5" value="${sh.dailyHours}" />
            </div>
            <div class="field">
              <label>Average Viewing Distance: <strong id="lblViewCm">${sh.viewingCm} cm</strong> (Optimal ≥ 45 cm)</label>
              <input type="range" id="rngViewCm" min="20" max="80" step="2" value="${sh.viewingCm}" />
            </div>
            <div class="list-row">
              <div class="list-row-left">
                <div class="list-row-title">AI Personalized Eye Wellness Recommendation</div>
                <div class="list-row-sub" id="screenAdviceText">${sh.viewingCm < 40 ? 'Viewing distance too close — pull phone/monitor back to 45–60 cm to reduce accommodative spasm.' : sh.dailyHours > 7 ? 'High daily screen load — enable warm dark mode, increase font size +15%, and take hourly lubricating drops.' : 'Balanced digital ergonomics! Keep maintaining 20-20-20 blink breaks.'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h2 class="card-title">🧘 Guided Eye Relaxation Routines</h2></div>
          <div class="stack" style="gap:9px;">
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">1. Warm Palming Reset (60s)</div><div class="list-row-sub">Rub palms together gently and cup softly over closed eyes without pressure to calm optic fatigue.</div></div><button class="btn btn-sm btn-cyan" data-guide="Warm Palming Reset: Rub palms gently and cup lightly over closed eyes for sixty seconds while breathing slowly.">🔊 Guide</button></div>
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">2. Near-Far Accommodation Shift</div><div class="list-row-sub">Focus on your thumb 25 cm away for 5s, then shift to an object 6 m away for 5s. Repeat 8×.</div></div><button class="btn btn-sm btn-cyan" data-guide="Near Far Focus: Look at your thumb twenty five centimeters away for five seconds, then focus on a distant object across the room.">🔊 Guide</button></div>
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">3. Deliberate Full Blink Exercise</div><div class="list-row-sub">Close eyelids gently for 2 seconds, squeeze lightly for 1 second, open wide. Replenishes meibomian lipid layer.</div></div><button class="btn btn-sm btn-cyan" data-guide="Full Blink Exercise: Close eyelids softly for two seconds, squeeze gently, then open cleanly to spread fresh tears.">🔊 Guide</button></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">📓 Dry Eye & Symptom Journal</h2></div>
          <div class="grid-2" style="gap:8px;margin-bottom:10px;">
            <div class="field"><label>Dryness (1–10)</label><input type="number" id="symDry" min="1" max="10" value="3" /></div>
            <div class="field"><label>Eye Strain (1–10)</label><input type="number" id="symStrain" min="1" max="10" value="3" /></div>
          </div>
          <div class="field" style="margin-bottom:10px;"><label>Context / Trigger Note</label><input type="text" id="symNote" placeholder="e.g., Bright sunlight, AC draft, evening reading..." /></div>
          <button class="btn btn-primary btn-block" id="btnLogSymptom">Log Symptom Entry to Twin</button>
          <div class="stack" style="gap:7px;margin-top:10px;">
            ${prof.symptoms.slice(0, 3).map((s) => `<div class="list-row"><div class="list-row-left"><div class="list-row-title">${V.esc(s.date)} · Dry ${s.dry}/10 · Strain ${s.strain}/10</div><div class="list-row-sub">${V.esc(s.note)}</div></div></div>`).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnToggleBreak').addEventListener('click', () => {
      if (labState.breakRunning) {
        clearInterval(labState.breakInterval);
        labState.breakRunning = false;
      } else {
        labState.breakRunning = true;
        labState.breakInterval = setInterval(() => {
          labState.breakSec--;
          if (labState.breakSec <= 0) {
            labState.breakSec = 1200;
            prof.screenHealth.breaksToday++;
            V.toast('20-20-20 Break Time! Look 20 feet away for 20 seconds and blink slowly.');
            V.speak('Twenty twenty twenty break time. Look twenty feet away for twenty seconds.');
            V.save();
          }
          const rd = document.getElementById('breakTimerReadout');
          if (rd) rd.textContent = `${String(Math.floor(labState.breakSec / 60)).padStart(2, '0')}:${String(labState.breakSec % 60).padStart(2, '0')}`;
        }, 1000);
      }
      renderMonitorView(container);
    });

    document.getElementById('btnCompleteBreak').addEventListener('click', () => {
      prof.screenHealth.breaksToday++;
      prof.screenHealth.fatigueScore = Math.max(8, prof.screenHealth.fatigueScore - 4);
      V.toast('20-second eye rest logged! Fatigue index reduced.');
      V.emit();
    });
    document.getElementById('btnResetBreak').addEventListener('click', () => {
      clearInterval(labState.breakInterval);
      labState.breakRunning = false;
      labState.breakSec = 1200;
      renderMonitorView(container);
    });

    const updateScreen = () => {
      prof.screenHealth.dailyHours = Number(document.getElementById('rngScreenHrs').value);
      prof.screenHealth.viewingCm = Number(document.getElementById('rngViewCm').value);
      prof.screenHealth.fatigueScore = Math.min(95, Math.max(10, Math.round(prof.screenHealth.dailyHours * 5.2 + Math.max(0, 48 - prof.screenHealth.viewingCm) * 1.1 - prof.screenHealth.breaksToday * 2)));
      V.emit();
    };
    document.getElementById('rngScreenHrs').addEventListener('change', updateScreen);
    document.getElementById('rngViewCm').addEventListener('change', updateScreen);

    container.querySelectorAll('[data-guide]').forEach((b) => {
      b.addEventListener('click', () => {
        V.speak(b.dataset.guide);
        V.toast('Playing audio eye wellness guidance...');
      });
    });

    document.getElementById('btnLogSymptom').addEventListener('click', () => {
      const dry = Number(document.getElementById('symDry').value) || 1;
      const strain = Number(document.getElementById('symStrain').value) || 1;
      const note = document.getElementById('symNote').value.trim() || 'Routine daily wellness check';
      prof.symptoms.unshift({ date: new Date().toISOString().slice(0, 10), dry, strain, note });
      V.logAudit(prof.name, `Logged Vision Monitor symptom entry (Dry ${dry}/10, Strain ${strain}/10)`);
      V.toast('Symptom journal saved to Vision Digital Twin™!');
      V.emit();
    });
  }

  /* ========================================================================
     4. SMART PRESCRIPTION MANAGEMENT & DIGITAL SURGERY COMPANION
     ======================================================================== */

  function renderRxSurgeryView(container) {
    const V = window.MVVision;
    const prof = V.getActiveProfile();
    const g = prof.rx.glasses;
    const cl = prof.rx.contacts;
    const sx = prof.surgery;

    container.innerHTML = `
      <section class="hero-banner" style="padding:18px;">
        <div class="eyebrow"><span class="pulse-dot"></span> SMART PRESCRIPTION VAULT & DIGITAL SURGERY COMPANION</div>
        <h1 class="hero-title">Optical Prescriptions, Drop Reminders & Surgical Recovery</h1>
        <p class="hero-lead">Unified eyeglasses, contact lenses, warranty tracking, interactive medication adherence, and guided pre/post-op recovery for ${V.esc(prof.name)}.</p>
      </section>

      <div class="grid-2" style="margin-bottom:14px;">
        <!-- Eyeglasses & Contact Lens Rx -->
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">👓 Smart Spectacle & Contact Lens Rx</h2><p class="card-sub">Issued ${V.esc(g.issued)} · Valid through ${V.esc(g.expires)}</p></div>
            <span class="badge green">Verified Rx</span>
          </div>
          <div class="table-wrap" style="margin-bottom:12px;">
            <table class="data-table">
              <thead><tr><th>Eye</th><th>Sphere</th><th>Cylinder</th><th>Axis</th><th>Add</th></tr></thead>
              <tbody>
                <tr><td><strong>OD (Right)</strong></td><td>${V.esc(g.odSph)}</td><td>${V.esc(g.odCyl)}</td><td>${V.esc(g.odAxis)}°</td><td>${V.esc(g.odAdd)}</td></tr>
                <tr><td><strong>OS (Left)</strong></td><td>${V.esc(g.osSph)}</td><td>${V.esc(g.osCyl)}</td><td>${V.esc(g.osAxis)}°</td><td>${V.esc(g.osAdd)}</td></tr>
              </tbody>
            </table>
          </div>
          <div class="stack" style="gap:7px;">
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">Lens Specification · PD ${V.esc(g.pd)}</div><div class="list-row-sub">${V.esc(g.lensType)} · Warranty: ${V.esc(g.warranty)}</div></div></div>
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">Contact Lens Spec: ${V.esc(cl.brand)}</div><div class="list-row-sub">OD ${V.esc(cl.odPower)} / OS ${V.esc(cl.osPower)} · BC ${V.esc(cl.bc)} · DIA ${V.esc(cl.dia)} · Next Refill: ${V.esc(cl.nextRefill)}</div></div></div>
          </div>
          <div class="cta-row" style="margin-top:12px;">
            <a class="btn btn-sm btn-cyan" href="../shop" target="_blank" rel="noopener">🛍 Order Replacement Lenses / Frames</a>
            <button class="btn btn-sm" id="btnRefillRemind">🔔 Schedule Auto-Refill Alert</button>
          </div>
        </div>

        <!-- Medication Drop Adherence Schedule -->
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">💧 Eye Drop & Medication Schedule</h2><p class="card-sub">Tap Morning / Afternoon / Evening pills to confirm doses.</p></div>
            <span class="badge cyan">${prof.medications.length} Active</span>
          </div>
          <div class="stack" style="gap:9px;">
            ${prof.medications.length ? prof.medications.map((m) => `
              <div class="list-row">
                <div class="list-row-left">
                  <div class="list-row-title">${V.esc(m.name)}</div>
                  <div class="list-row-sub">${V.esc(m.dose)} · ${m.refillDays > 0 ? `Refill in ${m.refillDays} days` : 'Course completed'}</div>
                </div>
                <div style="display:flex;gap:5px;">
                  <button class="btn btn-sm ${m.morning ? 'btn-emerald' : ''}" data-dose="${m.id}:morning">AM ${m.morning ? '✓' : ''}</button>
                  <button class="btn btn-sm ${m.afternoon ? 'btn-emerald' : ''}" data-dose="${m.id}:afternoon">PM ${m.afternoon ? '✓' : ''}</button>
                  <button class="btn btn-sm ${m.evening ? 'btn-emerald' : ''}" data-dose="${m.id}:evening">NT ${m.evening ? '✓' : ''}</button>
                </div>
              </div>
            `).join('') : '<p class="card-sub">No active ocular medications prescribed.</p>'}
          </div>
        </div>
      </div>

      <!-- Digital Surgery Companion -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">🏥 Digital Surgery Companion (Pre-Op & Post-Op Recovery)</h2>
            <p class="card-sub">${V.esc(sx.procedure)} ${sx.enrolled ? '· Surgery Date: ' + V.esc(sx.date) + ' · Recovery Day ' + sx.postOpDay : ''}</p>
          </div>
          <span class="badge ${sx.enrolled ? 'emerald' : 'cyan'}">${sx.enrolled ? 'Active Post-Op Day ' + sx.postOpDay : 'Ready When Needed'}</span>
        </div>

        <div class="grid-2">
          <div>
            <h3 style="margin:0 0 8px;font-size:0.9rem;">Pre-Operative Preparation Checklist</h3>
            <div class="stack" style="gap:7px;">
              ${(sx.preOp && sx.preOp.length ? sx.preOp : [{ id: 'def', text: 'No surgical checklist active for this profile yet', done: false }]).map((item) => `
                <label class="list-row" style="cursor:pointer;">
                  <span style="display:flex;align-items:center;gap:9px;font-size:0.83rem;">
                    <input type="checkbox" data-preop="${item.id}" ${item.done ? 'checked' : ''} style="width:18px;height:18px;accent-color:#10b981;" />
                    <span style="${item.done ? 'text-decoration:line-through;opacity:0.7;' : ''}">${V.esc(item.text)}</span>
                  </span>
                </label>
              `).join('')}
            </div>
          </div>

          <div>
            <h3 style="margin:0 0 8px;font-size:0.9rem;">Post-Operative Healing Tracker</h3>
            <div class="stack" style="gap:7px;margin-bottom:10px;">
              ${(sx.postOpLogs || []).map((l) => `
                <div class="list-row"><div class="list-row-left"><div class="list-row-title">Post-Op Day ${l.day} · Pain: ${V.esc(l.pain)} · Redness: ${V.esc(l.redness)}</div><div class="list-row-sub">${V.esc(l.vision)} — ${V.esc(l.status)}</div></div></div>
              `).join('') || '<p class="card-sub">Switch to Pa Gabriel Okafor (Elderly Profile) to see an active Post-Cataract Day 24 journey, or log a new recovery check below.</p>'}
            </div>
            <div style="display:flex;gap:8px;">
              <input type="text" id="postOpVisionIn" placeholder="Log healing update (e.g., Vision clearer, 0 pain)..." />
              <button class="btn btn-cyan" id="btnAddPostOp">Log Check-In</button>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-dose]').forEach((b) => {
      b.addEventListener('click', () => {
        const [medId, slot] = b.dataset.dose.split(':');
        const med = prof.medications.find((x) => x.id === medId);
        if (med) {
          med[slot] = !med[slot];
          V.toast(`${med.name}: ${slot.toUpperCase()} dose ${med[slot] ? 'confirmed ✓' : 'unchecked'}`);
          V.emit();
        }
      });
    });

    container.querySelectorAll('[data-preop]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const it = (prof.surgery.preOp || []).find((x) => x.id === cb.dataset.preop);
        if (it) { it.done = cb.checked; V.emit(); }
      });
    });

    document.getElementById('btnRefillRemind').addEventListener('click', () => {
      V.toast('Automatic lens & eye-drop refill reminders armed for 7 days prior to expiry!');
    });

    document.getElementById('btnAddPostOp').addEventListener('click', () => {
      const txt = document.getElementById('postOpVisionIn').value.trim();
      if (!txt) return;
      prof.surgery.enrolled = true;
      prof.surgery.postOpDay = (prof.surgery.postOpDay || 0) + 1;
      prof.surgery.postOpLogs = prof.surgery.postOpLogs || [];
      prof.surgery.postOpLogs.unshift({ day: prof.surgery.postOpDay, pain: 'None (0/10)', redness: 'Mild/Resolving', vision: txt, status: 'Transmitted to Surgeon' });
      V.logAudit(prof.name, `Submitted Post-Op Day ${prof.surgery.postOpDay} recovery update`);
      V.toast('Post-operative healing check-in logged & shared with surgical team!');
      V.emit();
    });
  }

  /* ========================================================================
     5. FAMILY EYE HEALTH + CHILD VISION GUARDIAN + ELDERLY VISION CARE
     ======================================================================== */

  function renderFamilyView(container) {
    const V = window.MVVision;
    const prof = V.getActiveProfile();

    container.innerHTML = `
      <section class="hero-banner" style="padding:18px;">
        <div class="eyebrow"><span class="pulse-dot"></span> FAMILY EYE HEALTH · CHILD GUARDIAN & ELDERLY CARE</div>
        <h1 class="hero-title">Lifelong Care Across Every Generation</h1>
        <p class="hero-lead">Unified parent accounts, pediatric myopia coaching, and senior low-vision accessibility with caregiver consent sharing.</p>
      </section>

      <!-- Family Vault Cards -->
      <div class="grid-3" style="margin-bottom:14px;">
        ${V.getScopedProfiles().map((p) => `
          <div class="card" style="${p.id === prof.id ? 'border-color:var(--accent-2);' : ''}">
            <div class="card-header" style="margin-bottom:8px;">
              <div>
                <h3 class="card-title">${p.category === 'child' ? '🧒' : p.category === 'elderly' ? '👴' : '👤'} ${V.esc(p.name)}</h3>
                <p class="card-sub">${V.esc(p.relation)} · Age ${p.age}</p>
              </div>
              <span class="badge ${p.id === prof.id ? 'cyan' : ''}">${p.id === prof.id ? 'Active' : 'Twin ' + p.twinScore}</span>
            </div>
            <p class="card-sub" style="margin-bottom:12px;">${V.esc(p.riskTier)}</p>
            <button class="btn btn-sm ${p.id === prof.id ? 'btn-cyan' : ''} btn-block" data-fam-select="${V.esc(p.id)}">${p.id === prof.id ? 'Currently Viewing Twin' : 'Switch to This Twin'}</button>
          </div>
        `).join('')}
      </div>

      <div class="grid-2" style="margin-bottom:14px;">
        <!-- Child Vision Guardian -->
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">🧒 Child Vision Guardian</h2><p class="card-sub">Pediatric myopia defense, school screening & reading distance coaching.</p></div>
            <span class="badge green">Pediatric Safe</span>
          </div>
          <div class="stack" style="gap:8px;">
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">Outdoor Daylight Target: 120 min / day</div><div class="list-row-sub">Clinically proven to slow pediatric axial myopia progression by up to 40%.</div></div><span class="badge green">On Track</span></div>
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">Reading Distance Rule (≥ 30 cm Elbow Rule)</div><div class="list-row-sub">Keep tablets & schoolbooks at forearm distance with warm overhead room light.</div></div><span class="badge cyan">Active</span></div>
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">School Term Screening Schedule</div><div class="list-row-sub">Next check due before Q1 term · Age milestones verified (Stereoacuity & Amblyopia check).</div></div><button class="btn btn-sm" data-goto="lab">Run Kid Acuity</button></div>
          </div>
        </div>

        <!-- Elderly Vision Care -->
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">👴 Elderly Vision Care & Accessibility</h2><p class="card-sub">Large low-vision interface, voice read-aloud navigation & caregiver alerts.</p></div>
            <span class="badge ${V.state.a11yLarge ? 'green' : 'amber'}">${V.state.a11yLarge ? 'Large Mode ON' : 'Standard Text'}</span>
          </div>
          <div class="stack" style="gap:9px;">
            <div class="list-row">
              <div class="list-row-left"><div class="list-row-title">1-Tap Low-Vision Large Accessibility Mode</div><div class="list-row-sub">Enlarges typography, contrast borders & tap targets (≥ 52 px) across every screen.</div></div>
              <button class="btn btn-sm ${V.state.a11yLarge ? 'btn-emerald' : 'btn-cyan'}" id="btnFamA11y">${V.state.a11yLarge ? 'Enabled ✓' : 'Enable Large Mode'}</button>
            </div>
            <div class="list-row">
              <div class="list-row-left"><div class="list-row-title">Spoken Voice Navigation Assistant</div><div class="list-row-sub">Reads screen confirmations, reminders & alerts aloud via native TTS.</div></div>
              <button class="btn btn-sm ${V.state.voiceNav ? 'btn-emerald' : ''}" id="btnFamVoice">${V.state.voiceNav ? 'Voice ON 🔊' : 'Enable Voice'}</button>
            </div>
            <div class="list-row">
              <div class="list-row-left"><div class="list-row-title">Caregiver Access Sharing (Consent Verified)</div><div class="list-row-sub">Share glaucoma drop adherence & fall-risk lighting alerts with designated family caregiver.</div></div>
              <button class="btn btn-sm" id="btnFamCaregiver">${V.state.consents.caregiverSharing ? 'Shared ✓' : 'Off'}</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Add New Family Member -->
      <div class="card">
        <div class="card-header"><h2 class="card-title">➕ Add Family Member Vision Digital Twin</h2></div>
        <div class="grid-4" style="gap:10px;margin-bottom:12px;">
          <div class="field"><label>Full Name</label><input type="text" id="newFamName" placeholder="e.g., Amaka Okafor" /></div>
          <div class="field"><label>Relationship</label><select id="newFamRel"><option>Spouse</option><option>Child</option><option>Parent (Senior)</option><option>Sibling</option></select></div>
          <div class="field"><label>Age</label><input type="number" id="newFamAge" min="1" max="110" value="36" /></div>
          <div class="field"><label>Known Risk / Notes</label><input type="text" id="newFamRisk" placeholder="e.g., Wears glasses, Diabetes" /></div>
        </div>
        <button class="btn btn-primary" id="btnAddFamily">Create New Family Digital Twin</button>
      </div>
    `;

    container.querySelectorAll('[data-fam-select]').forEach((b) => {
      b.addEventListener('click', () => {
        V.state.activeProfileId = b.dataset.famSelect;
        V.toast(`Switched active Vision Digital Twin to ${V.getActiveProfile().name}`);
        V.emit();
      });
    });
    document.getElementById('btnFamA11y').addEventListener('click', () => {
      V.state.a11yLarge = !V.state.a11yLarge;
      V.toast(V.state.a11yLarge ? 'Elderly Large Low-Vision Accessibility Mode enabled!' : 'Standard display scale restored.');
      V.emit();
    });
    document.getElementById('btnFamVoice').addEventListener('click', () => {
      V.state.voiceNav = !V.state.voiceNav;
      if (V.state.voiceNav) V.speak('Voice navigation enabled for MedricVision Vision A I.');
      V.toast(V.state.voiceNav ? 'Voice Navigation ON' : 'Voice Navigation OFF');
      V.emit();
    });
    document.getElementById('btnFamCaregiver').addEventListener('click', () => {
      V.state.consents.caregiverSharing = !V.state.consents.caregiverSharing;
      V.logAudit('Consent Vault', `Updated Caregiver Sharing consent to ${V.state.consents.caregiverSharing ? 'GRANTED' : 'REVOKED'}`);
      V.emit();
    });
    document.getElementById('btnAddFamily').addEventListener('click', () => {
      const name = document.getElementById('newFamName').value.trim();
      if (!name) { V.toast('Please enter the family member’s full name.'); return; }
      V.addFamilyMember({
        name,
        relation: document.getElementById('newFamRel').value,
        age: document.getElementById('newFamAge').value,
        riskTier: document.getElementById('newFamRisk').value.trim() || 'Baseline Preventive Screening'
      });
      V.toast(`Created Vision Digital Twin for ${name}!`);
    });
  }

  /* ========================================================================
     6. DOCTOR APP: AI CLINICAL ASSISTANT + INTEGRATED TELEMEDICINE PLATFORM
     ======================================================================== */

  function renderDoctorView(container) {
    const V = window.MVVision;
    const prof = V.getActiveProfile();
    const tenant = V.getActiveTenant();
    const latest = prof.timeline[prof.timeline.length - 1];
    const first = prof.timeline[0];
    const scans = V.state.scans.filter((s) => s.profileId === prof.id);

    container.innerHTML = `
      <section class="hero-banner" style="padding:18px;">
        <div class="eyebrow"><span class="pulse-dot"></span> DOCTOR MOBILE APP · AI CLINICAL ASSISTANT & TELEMEDICINE</div>
        <h1 class="hero-title">Pre-Visit AI Clinical Brief & HD Tele-Ophthalmology</h1>
        <p class="hero-lead">Clinician: <strong>${V.esc(tenant.md)}</strong> · Active Patient: <strong>${V.esc(prof.name)} (${prof.age}y)</strong>. AI synthesizes longitudinal Twin trends, imaging, and medications automatically before every consultation.</p>
      </section>

      <div class="grid-2" style="margin-bottom:14px;">
        <!-- AI Clinical Assistant Pre-Visit Brief -->
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">🧠 Auto-Generated Pre-Visit Clinical Brief</h2><p class="card-sub">Assistive synthesis — final clinical diagnosis rests with the doctor.</p></div>
            <span class="badge violet">AI Clinical Copilot</span>
          </div>
          <div class="stack" style="gap:8px;margin-bottom:12px;">
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">Risk Overview & Genetic Context</div><div class="list-row-sub">${V.esc(prof.riskTier)} · ${V.esc(prof.familyHistory)}</div></div></div>
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">Multi-Year Progression Delta (${V.esc(first.label)} → ${V.esc(latest.label)})</div><div class="list-row-sub">Acuity OD ${V.esc(first.acuityOd)} → ${V.esc(latest.acuityOd)} · IOP ${first.iopOd} → ${latest.iopOd} mmHg · Optic C/D ${first.cdRatio} → ${latest.cdRatio} · Lens Opacity ${first.lensOpacity}% → ${latest.lensOpacity}%</div></div></div>
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">Active Meds & Remote Screenings (${scans.length})</div><div class="list-row-sub">${prof.medications.map((m) => m.name).join('; ') || 'None'} · Latest Scan: ${scans[0] ? scans[0].module + ' (' + scans[0].riskLevel + ')' : 'None'}</div></div></div>
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">Suggested Clinical Discussion Topics</div><div class="list-row-sub">1) Confirm drop adherence & preservative-free comfort. 2) Review optic disc C/D stability & schedule OCT RNFL if due. 3) Reconcile near/distance refractive ergonomics.</div></div></div>
          </div>
          <div class="cta-row">
            <button class="btn btn-cyan btn-sm" id="btnGenConsultSummary">✨ Generate AI Consultation Summary</button>
            <button class="btn btn-sm" data-goto="twin">Open 3D Eye Comparison</button>
          </div>
          ${labState.teleSummary ? `<div class="list-row" style="margin-top:10px;border-color:rgba(16,185,129,0.45);"><div class="list-row-left"><div class="list-row-title">AI Post-Visit Consultation Summary (Ready for EHR)</div><div class="list-row-sub">${V.esc(labState.teleSummary)}</div></div></div>` : ''}
        </div>

        <!-- Integrated HD Telemedicine Room + e-Prescription Issuer -->
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">🎥 Telemedicine Consultation Room</h2><p class="card-sub">End-to-End Encrypted · Multi-Specialist Ready</p></div>
            <span class="badge green">E2EE TLS 1.3</span>
          </div>

          <div class="canvas-stage" style="min-height:190px;max-height:230px;margin-bottom:10px;">
            <video id="teleVideo" playsinline autoplay muted style="display:none;"></video>
            <div id="telePlaceholder" style="text-align:center;padding:18px;color:#cbd5e1;">
              <div style="font-size:2rem;margin-bottom:6px;">🩺📹</div>
              <div style="font-weight:800;">HD Video Consult Standby</div>
              <div style="font-size:0.76rem;opacity:0.8;">Connect clinician camera preview, invite retinal/glaucoma specialist, or issue instant e-Rx.</div>
            </div>
            <div class="canvas-hud-top">
              <span class="hud-pill">${V.esc(tenant.md)} ↔ ${V.esc(prof.name)}</span>
              <span class="hud-pill">${V.state.consents.telemedRecording ? '● Rec Consent: ON' : 'Rec Consent: OFF'}</span>
            </div>
          </div>

          <div class="cta-row" style="margin-bottom:12px;">
            <button class="btn btn-sm btn-cyan" id="btnTeleCam">📹 Start HD Video</button>
            <button class="btn btn-sm" id="btnTeleConsent">${V.state.consents.telemedRecording ? '✓ Recording Permitted' : 'Consent Recording'}</button>
            <button class="btn btn-sm" id="btnTeleInvite">👥 Invite Co-Specialist</button>
          </div>

          <!-- Secure Clinical Messaging -->
          <div class="chat-box" id="teleChatBox" style="margin-bottom:10px;">
            ${V.state.telemedMessages.map((m) => `
              <div class="chat-msg ${m.sender === 'user' ? 'user' : 'ai'}">
                <div class="msg-meta">${V.esc(m.name)} · ${V.esc(m.time)}</div>
                <div>${V.esc(m.text)}</div>
              </div>
            `).join('')}
          </div>
          <div style="display:flex;gap:8px;margin-bottom:14px;">
            <input type="text" id="teleMsgIn" placeholder="Send encrypted clinical message..." />
            <button class="btn btn-cyan" id="btnSendTeleMsg">Send</button>
          </div>

          <!-- Electronic Prescription (e-Rx) Issuer -->
          <div style="border-top:1px solid var(--border);padding-top:12px;">
            <div style="font-weight:800;font-size:0.85rem;margin-bottom:8px;">📝 Issue Electronic Prescription (e-Rx) → Syncs to Patient Vault</div>
            <div class="grid-2" style="gap:8px;margin-bottom:8px;">
              <input type="text" id="erxDrug" placeholder="Medication (e.g., Olopatadine 0.2%)" />
              <input type="text" id="erxDose" placeholder="Sig (e.g., 1 drop OU once daily)" />
            </div>
            <button class="btn btn-emerald btn-sm btn-block" id="btnIssueErx">Sign & Send e-Prescription to ${V.esc(prof.name)}</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnGenConsultSummary').addEventListener('click', () => {
      labState.teleSummary = `Consulted ${prof.name} (${prof.age}y) via ${tenant.name} Vision AI. Current VA ${latest.acuityOd}/${latest.acuityOs}, IOP ${latest.iopOd}/${latest.iopOs} mmHg, C/D ${latest.cdRatio}. Plan: Maintain active ocular therapy, repeat home Amsler/acuity in 30 days, and confirm next dilated OCT visit.`;
      V.logAudit(tenant.md, `Generated AI Consultation Summary for ${prof.name}`);
      V.toast('AI Consultation Summary generated and ready for EHR sync!');
      renderDoctorView(container);
    });

    document.getElementById('btnTeleCam').addEventListener('click', async () => {
      const vid = document.getElementById('teleVideo');
      const ph = document.getElementById('telePlaceholder');
      if (labState.teleStream) {
        labState.teleStream.getTracks().forEach((tr) => tr.stop());
        labState.teleStream = null;
        vid.style.display = 'none';
        ph.style.display = 'block';
        V.toast('Telemedicine camera ended.');
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        V.toast('Camera preview unavailable in this browser environment.');
        return;
      }
      try {
        labState.teleStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        vid.srcObject = labState.teleStream;
        vid.style.display = 'block';
        ph.style.display = 'none';
        await vid.play();
        V.toast('Encrypted Telemedicine HD video active!');
      } catch (_) {
        V.toast('Camera permission required for live video preview.');
      }
    });

    document.getElementById('btnTeleConsent').addEventListener('click', () => {
      V.state.consents.telemedRecording = !V.state.consents.telemedRecording;
      V.logAudit(prof.name, `Telemedicine Recording Permission: ${V.state.consents.telemedRecording ? 'GRANTED' : 'REVOKED'}`);
      V.emit();
    });

    document.getElementById('btnTeleInvite').addEventListener('click', () => {
      V.state.telemedMessages.push({ sender: 'doctor', name: 'Multi-Specialist Bridge', time: 'Just now', text: 'Retinal & Glaucoma Co-Specialist room token generated: MV-CONF-' + Math.floor(1000 + Math.random() * 8999) });
      V.toast('Multi-specialist conference link added to secure thread.');
      V.emit();
    });

    document.getElementById('btnSendTeleMsg').addEventListener('click', () => {
      const txt = document.getElementById('teleMsgIn').value.trim();
      if (!txt) return;
      V.state.telemedMessages.push({ sender: V.state.role === 'doctor' ? 'doctor' : 'user', name: V.state.role === 'doctor' ? tenant.md : prof.name, time: 'Just now', text: txt });
      V.emit();
    });

    document.getElementById('btnIssueErx').addEventListener('click', () => {
      const drug = document.getElementById('erxDrug').value.trim();
      const dose = document.getElementById('erxDose').value.trim();
      if (!drug || !dose) { V.toast('Enter both medication name and dosing instructions.'); return; }
      prof.medications.unshift({ id: 'erx-' + Date.now().toString(36), name: drug + ' (e-Rx)', dose, refillDays: 30, morning: false, afternoon: false, evening: false });
      V.logAudit(tenant.md, `Issued e-Prescription "${drug}" to ${prof.name}`);
      V.toast(`Signed & delivered e-Rx "${drug}" directly into ${prof.name}’s Rx Vault!`);
      V.emit();
    });
  }

  /* ========================================================================
     7. 24/7 AI VIRTUAL CLINIC & AI KNOWLEDGE PLATFORM
     ======================================================================== */

  const KNOWLEDGE_ARTICLES = [
    { cat: 'Diseases', title: 'Understanding Glaucoma & Silent IOP Pressure', body: 'Primary open-angle glaucoma gradually narrows peripheral vision without pain. Annual optic nerve C/D assessment, iCare tonometry, and consistent evening prostaglandin drops protect lifelong sight.' },
    { cat: 'Procedures', title: 'Modern Phacoemulsification Cataract Surgery', body: 'A 15-minute micro-incision outpatient procedure replacing the clouded crystalline lens with a clear foldable Intraocular Lens (IOL). Visual recovery typically begins within 24–72 hours.' },
    { cat: 'Nutrition', title: 'AREDS2 Ocular Nutrition & Retinal Defense', body: 'Lutein (10 mg), Zeaxanthin (2 mg), Omega-3 DHA/EPA, Vitamin C, Vitamin E, and Zinc support macular pigment optical density and tear-film stability.' },
    { cat: 'Medications', title: 'Proper Eye Drop Instillation & 5-Minute Spacing Rule', body: 'Wash hands, pull down the lower lid pocket, instill 1 clean drop without touching the tip to eyelashes, close gently for 60s, and wait at least 5 minutes before a second different drop.' },
    { cat: 'Preventive', title: 'Pediatric Myopia Control & Daylight Science', body: 'Children spending 2+ hours daily outdoors in natural daylight alongside 30 cm reading habits show significantly lower rates of progressive nearsightedness.' },
    { cat: 'Diseases', title: 'Diabetic Retinopathy & Annual Fundus Imaging', body: 'High blood sugar weakens delicate retinal micro-vessels before symptoms appear. Annual non-mydriatic Computerized fundus photography and OCT catch treatable changes early.' }
  ];

  function renderVirtualKnowledgeView(container) {
    const V = window.MVVision;
    const tenant = V.getActiveTenant();
    const prof = V.getActiveProfile();

    container.innerHTML = `
      <section class="hero-banner" style="padding:18px;">
        <div class="eyebrow"><span class="pulse-dot"></span> 24/7 AI VIRTUAL CLINIC & CLINICAL KNOWLEDGE PLATFORM</div>
        <h1 class="hero-title">Always-On Intelligent Eye Support & Preventive Library</h1>
        <p class="hero-lead">Book appointments directly into ${V.esc(tenant.shortName)}, ask medication or procedure questions, escalate urgent symptoms, or browse evidence-based eye care guides.</p>
      </section>

      <div class="grid-2">
        <!-- 24/7 AI Virtual Clinic Assistant -->
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">🤖 24/7 AI Virtual Eye Clinic</h2><p class="card-sub">Automated booking, procedure guidance & instant clinic escalation.</p></div>
            <span class="badge green">Online 24/7</span>
          </div>

          <div class="chat-box" id="vcChatBox" style="margin-bottom:10px;">
            ${V.state.virtualClinicChat.map((m) => `
              <div class="chat-msg ${m.sender === 'user' ? 'user' : 'ai'}">
                <div class="msg-meta">${m.sender === 'user' ? V.esc(prof.name) : 'MedricVision AI Concierge'} · ${V.esc(m.time)}</div>
                <div>${V.esc(m.text)}</div>
              </div>
            `).join('')}
          </div>

          <div class="tab-bar" style="margin-bottom:10px;">
            <button class="pill-btn" data-vc-quick="Book an eye checkup next week">📅 Book Eye Checkup</button>
            <button class="pill-btn" data-vc-quick="How should I space two different eye drops?">💧 Eye Drop Spacing</button>
            <button class="pill-btn" data-vc-quick="Explain cataract surgery recovery">🏥 Cataract Recovery</button>
            <button class="pill-btn" data-vc-quick="I see sudden flashes and floaters">🚨 Sudden Flashes</button>
          </div>

          <div style="display:flex;gap:8px;">
            <input type="text" id="vcInput" placeholder="Ask about appointments, drops, scans, or symptoms..." />
            <button class="btn btn-primary" id="btnVcSend">Ask AI</button>
          </div>
        </div>

        <!-- Searchable AI Knowledge Platform -->
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">📚 AI Knowledge Platform</h2><p class="card-sub">Personalized eye disease, nutrition, medication & lifestyle education.</p></div>
          </div>
          <input type="text" id="kbSearch" placeholder="Search glaucoma, cataract, AREDS2, drops, myopia..." style="margin-bottom:12px;" />
          <div class="stack" id="kbList" style="gap:9px;max-height:380px;overflow-y:auto;">
            ${KNOWLEDGE_ARTICLES.map((a) => `
              <div class="list-row" data-kb-item="${V.esc((a.title + ' ' + a.body + ' ' + a.cat).toLowerCase())}">
                <div class="list-row-left">
                  <div class="list-row-title">${V.esc(a.title)} <span class="badge cyan" style="margin-left:6px;">${V.esc(a.cat)}</span></div>
                  <div class="list-row-sub">${V.esc(a.body)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    function handleVirtualReply(q) {
      const low = q.toLowerCase();
      V.state.virtualClinicChat.push({ sender: 'user', time: 'Just now', text: q });
      let reply = '';
      if (low.includes('flash') || low.includes('curtain') || low.includes('pain') || low.includes('loss') || low.includes('chemical')) {
        reply = `⚠️ RED FLAG DETECTED: Sudden flashes, floaters, eye trauma, or severe pain require immediate ophthalmic triage. Please open the AI Emergency Triage tab right now or call ${tenant.shortName} urgently at ${tenant.phone}.`;
      } else if (low.includes('book') || low.includes('appointment') || low.includes('schedule')) {
        const dt = new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10);
        const aptId = 'APT-' + Math.floor(500 + Math.random() * 499);
        V.state.appointments.unshift({
          id: aptId, tenantId: tenant.id, patientName: prof.name,
          type: 'Comprehensive AI-Assisted Eye Checkup', branch: tenant.city.split('(')[0].trim(),
          date: dt, time: '11:00 AM', clinician: tenant.md, status: 'AI Booked · Confirmed'
        });
        V.logAudit('AI Virtual Clinic', `Booked appointment ${aptId} for ${prof.name} on ${dt}`);
        reply = `✅ Done! I scheduled appointment ${aptId} for ${prof.name} with ${tenant.md} at ${tenant.shortName} on ${dt} at 11:00 AM. Your Pre-Visit AI Clinical Brief has been attached automatically.`;
      } else if (low.includes('drop') || low.includes('space') || low.includes('med')) {
        reply = '💧 Drop Rule: Always wait at least 5 minutes between two different eye drops so the first medication is not washed out. Instill clear liquid drops before thicker gels or ointments. Check your Rx Vault to confirm today’s doses.';
      } else if (low.includes('cataract') || low.includes('surgery') || low.includes('recovery')) {
        reply = '🏥 Modern cataract phacoemulsification is painless under local anesthetic drops, takes ~15 minutes, and most patients notice crisper colors within 24–72 hours. Avoid eye rubbing or swimming for 2–4 weeks and follow your Digital Surgery Companion drop taper.';
      } else {
        reply = `I’m synced with ${prof.name}’s Vision Digital Twin (Score ${prof.twinScore}/100) at ${tenant.shortName}. I can book an appointment ("book appointment"), explain medications/procedures, or launch AI Emergency Triage anytime.`;
      }
      V.state.virtualClinicChat.push({ sender: 'ai', time: 'Just now', text: reply });
      V.emit();
    }

    document.getElementById('btnVcSend').addEventListener('click', () => {
      const q = document.getElementById('vcInput').value.trim();
      if (q) handleVirtualReply(q);
    });
    document.getElementById('vcInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = e.target.value.trim();
        if (q) handleVirtualReply(q);
      }
    });
    container.querySelectorAll('[data-vc-quick]').forEach((b) => {
      b.addEventListener('click', () => handleVirtualReply(b.dataset.vcQuick));
    });
    document.getElementById('kbSearch').addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      container.querySelectorAll('[data-kb-item]').forEach((el) => {
        el.style.display = !q || el.dataset.kbItem.includes(q) ? '' : 'none';
      });
    });
  }

  /* ========================================================================
     8. CLINIC COMMAND CENTER, DIAGNOSTIC EQUIPMENT BRIDGE, SECURITY & RESEARCH
     ======================================================================== */

  function renderClinicView(container) {
    const V = window.MVVision;
    const tenant = V.getActiveTenant();
    const pendingScans = V.state.scans.filter((s) => !s.status.includes('Reviewed')).length;

    container.innerHTML = `
      <section class="hero-banner" style="padding:18px;">
        <div class="eyebrow"><span class="pulse-dot"></span> ENTERPRISE CLINIC COMMAND CENTER · ${V.esc(tenant.name)}</div>
        <h1 class="hero-title">Live Operations, Screening Inbox & Future Device Bridge</h1>
        <p class="hero-lead">Invite Code: <strong>${V.esc(tenant.inviteCode)}</strong> · Plan: <strong>${V.esc(tenant.planStatus)}</strong> · Real-time patient triage, remote AI screenings, FHIR/DICOM diagnostic imports, and zero-trust security controls.</p>
      </section>

      <div class="grid-4" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Active Digital Twins</div><div class="kpi-val" style="color:#38bdf8;">${V.state.profiles.length}</div><div class="kpi-note">Synced across devices</div></div>
        <div class="kpi-card"><div class="kpi-label">Remote Screening Inbox</div><div class="kpi-val" style="color:${pendingScans ? '#fbbf24' : '#34d399'};">${V.state.scans.length}</div><div class="kpi-note">${pendingScans} awaiting clinician review</div></div>
        <div class="kpi-card"><div class="kpi-label">AI Priority Queue</div><div class="kpi-val" style="color:#f87171;">${V.state.triageQueue.length}</div><div class="kpi-note">Emergency triage alerts</div></div>
        <div class="kpi-card"><div class="kpi-label">Scheduled Visits</div><div class="kpi-val" style="color:#34d399;">${V.state.appointments.length}</div><div class="kpi-note">${tenant.branches} Active Branch(es)</div></div>
      </div>

      <div class="tab-bar">
        ${[
          ['inbox', `📷 Screening Inbox (${V.state.scans.length})`],
          ['triage', `🚨 AI Priority Queue (${V.state.triageQueue.length})`],
          ['appts', `📅 Appointments (${V.state.appointments.length})`],
          ['analytics', '📊 Operations & Optical'],
          ['future', '🔬 Devices, Wearables & Research'],
          ['security', '🔐 Zero-Trust Security & Audit']
        ].map(([id, lbl]) => `<button class="pill-btn ${labState.clinicTab === id ? 'active' : ''}" data-ctab="${id}">${lbl}</button>`).join('')}
      </div>

      <div id="clinicTabPanel"></div>
    `;

    container.querySelectorAll('[data-ctab]').forEach((b) => {
      b.addEventListener('click', () => {
        labState.clinicTab = b.dataset.ctab;
        renderClinicView(container);
      });
    });

    const panel = document.getElementById('clinicTabPanel');

    if (labState.clinicTab === 'inbox') {
      panel.innerHTML = `
        <div class="card">
          <div class="card-header"><h2 class="card-title">📷 Remote AI Smart Eye Scan Inbox</h2><span class="badge cyan">Clinician Sign-Off Required</span></div>
          <div class="stack" style="gap:10px;">
            ${V.state.scans.map((s) => `
              <div class="list-row">
                <div class="list-row-left">
                  <div class="list-row-title">${V.esc(s.patientName)} — ${V.esc(s.module)} (${V.esc(s.eye)})</div>
                  <div class="list-row-sub">${V.esc(s.date)} · Quality ${s.qualityScore}/100 · Risk: <strong>${V.esc(s.riskLevel)}</strong> · ${V.esc(s.observations)}</div>
                  ${s.clinicianNote ? `<div class="list-row-sub" style="color:#34d399;margin-top:4px;">Clinician Note: ${V.esc(s.clinicianNote)}</div>` : ''}
                </div>
                <div style="display:flex;gap:6px;align-items:center;">
                  <span class="badge ${s.status.includes('Reviewed') ? 'green' : 'amber'}">${V.esc(s.status)}</span>
                  ${!s.status.includes('Reviewed') ? `<button class="btn btn-sm btn-emerald" data-sign-scan="${V.esc(s.id)}">✓ Clinician Sign-Off</button>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      panel.querySelectorAll('[data-sign-scan]').forEach((b) => {
        b.addEventListener('click', () => {
          const sc = V.state.scans.find((x) => x.id === b.dataset.signScan);
          if (sc) {
            sc.status = `Reviewed by ${tenant.md}`;
            sc.clinicianNote = 'Verified via Clinic Command Center — follow-up synced to patient Vision Digital Twin.';
            V.logAudit(tenant.md, `Clinically signed off remote scan ${sc.id} for ${sc.patientName}`);
            V.toast(`Signed off scan ${sc.id}!`);
            V.emit();
          }
        });
      });
    } else if (labState.clinicTab === 'triage') {
      panel.innerHTML = `
        <div class="card">
          <div class="card-header"><h2 class="card-title">🚨 AI Priority Emergency Queue</h2></div>
          <div class="stack" style="gap:10px;">
            ${V.state.triageQueue.map((q) => `
              <div class="list-row">
                <div class="list-row-left">
                  <div class="list-row-title">${V.esc(q.patientName)} · <span class="badge ${V.esc(q.severity)}">${V.esc(q.level)}</span></div>
                  <div class="list-row-sub">${V.esc(q.date)} · ${V.esc(q.symptoms.join(' · '))}</div>
                  <div class="list-row-sub" style="margin-top:3px;">${V.esc(q.summary)}</div>
                </div>
                <button class="btn btn-sm btn-cyan" data-ack-trg="${V.esc(q.id)}">${q.status.includes('Acknowledged') ? '✓ Handled' : 'Acknowledge & Call'}</button>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      panel.querySelectorAll('[data-ack-trg]').forEach((b) => {
        b.addEventListener('click', () => {
          const item = V.state.triageQueue.find((x) => x.id === b.dataset.ackTrg);
          if (item) {
            item.status = 'Acknowledged by Triage Clinician';
            V.logAudit(tenant.md, `Acknowledged triage alert ${item.id} (${item.level})`);
            V.toast(`Triage alert ${item.id} acknowledged!`);
            V.emit();
          }
        });
      });
    } else if (labState.clinicTab === 'appts') {
      panel.innerHTML = `
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">📅 Live Clinic Appointment Schedule</h2>
            <a class="btn btn-sm btn-cyan" href="../book" target="_blank" rel="noopener">Open Full Web Calendar ↗</a>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>ID</th><th>Patient</th><th>Visit Type</th><th>Branch</th><th>Date & Time</th><th>Status</th></tr></thead>
              <tbody>
                ${V.state.appointments.map((a) => `
                  <tr>
                    <td><strong>${V.esc(a.id)}</strong></td>
                    <td>${V.esc(a.patientName)}</td>
                    <td>${V.esc(a.type)}</td>
                    <td>${V.esc(a.branch)}</td>
                    <td>${V.esc(a.date)} · ${V.esc(a.time)}</td>
                    <td><span class="badge green">${V.esc(a.status)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (labState.clinicTab === 'analytics') {
      panel.innerHTML = `
        <div class="grid-2">
          <div class="card">
            <div class="card-header"><h2 class="card-title">📊 Financial & Optical Operations</h2><span class="badge green">Live Workspace</span></div>
            <div class="stack" style="gap:9px;">
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">Remote Screening Conversion Rate</div><div class="list-row-sub">AI home screenings resulting in booked clinical consultations</div></div><strong>68%</strong></div>
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">Optical & Equipment Supply Link</div><div class="list-row-sub">Direct OEM restock for Computerized OCT, Heine, iCare, Volk, Computerized & Sonomed</div></div><a class="btn btn-sm btn-primary" href="../shop" target="_blank" rel="noopener">Restock Hub ↗</a></div>
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">Staff Role-Based Access Control (RBAC)</div><div class="list-row-sub">Managing Director · Ophthalmologists · Optometrists · Opticians · Biomedical Eng.</div></div><span class="badge cyan">Enforced</span></div>
            </div>
          </div>
          <div class="card">
            <div class="card-header"><h2 class="card-title">📈 Patient Cohort Stratification</h2></div>
            <div class="stack" style="gap:10px;">
              <div><div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:4px;"><span>Preventive / Low Risk</span><strong>58%</strong></div><div class="meter-track"><div class="meter-fill" style="width:58%;"></div></div></div>
              <div><div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:4px;"><span>Moderate (Dry Eye / Myopia / Borderline IOP)</span><strong>29%</strong></div><div class="meter-track"><div class="meter-fill warn" style="width:29%;"></div></div></div>
              <div><div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:4px;"><span>Elevated (Glaucoma / Cataract / Post-Op)</span><strong>13%</strong></div><div class="meter-track"><div class="meter-fill danger" style="width:13%;"></div></div></div>
            </div>
          </div>
        </div>
      `;
    } else if (labState.clinicTab === 'future') {
      panel.innerHTML = `
        <div class="grid-2">
          <div class="card">
            <div class="card-header">
              <div><h2 class="card-title">🔬 Diagnostic Equipment Bridge (FHIR R4 / DICOM)</h2><p class="card-sub">Connect Computerized OCT Slit Lamps, Computerized Fundus, OCT, iCare Tonometers, Sonomed Pachymeters & Visual Field Analyzers.</p></div>
              <span class="badge cyan">Modular API</span>
            </div>
            <div class="stack" style="gap:8px;margin-bottom:12px;">
              ${V.state.deviceImports.map((d) => `
                <div class="list-row"><div class="list-row-left"><div class="list-row-title">${V.esc(d.device)}</div><div class="list-row-sub">${V.esc(d.date)} · ${V.esc(d.protocol)} · ${V.esc(d.patientName)}: ${V.esc(d.summary)}</div></div><span class="badge green">Synced</span></div>
              `).join('')}
            </div>
            <div class="cta-row">
              <button class="btn btn-sm btn-cyan" id="btnSimOctImport">⬇ Ingest OCT / Computerized OCT FHIR Observation</button>
              <label class="btn btn-sm" style="cursor:pointer;">📂 Import JSON Device File<input type="file" id="devJsonFile" accept=".json,application/json" style="display:none;" /></label>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div><h2 class="card-title">🧬 Wearables, National EHR & Federated Research</h2><p class="card-sub">Future-proof expansion architecture built for next-decade vision medicine.</p></div>
            </div>
            <div class="stack" style="gap:8px;">
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">Smart Contact Lenses & AR Vision Glasses SDK</div><div class="list-row-sub">BLE / WebBluetooth telemetry schema ready for continuous IOP & blink-rate wearables.</div></div><span class="badge violet">Schema Ready</span></div>
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">National EHR / HIS / Insurance & Pharmacy Gateway</div><div class="list-row-sub">HL7 FHIR R4 Patient, DiagnosticReport & MedicationRequest interoperability bundles.</div></div><span class="badge cyan">FHIR R4</span></div>
              <div class="list-row">
                <div class="list-row-left"><div class="list-row-title">Privacy-Preserving Federated Research Sandbox</div><div class="list-row-sub">Anonymous population epidemiology & clinical trial matching (requires explicit opt-in consent).</div></div>
                <button class="btn btn-sm ${V.state.consents.anonymousResearch ? 'btn-emerald' : ''}" id="btnResearchConsent">${V.state.consents.anonymousResearch ? 'Opted In ✓' : 'Opt In'}</button>
              </div>
            </div>
          </div>
        </div>
      `;
      document.getElementById('btnSimOctImport').addEventListener('click', () => {
        const prof = V.getActiveProfile();
        V.state.deviceImports.unshift({
          id: 'DEV-' + Date.now().toString().slice(-4),
          device: 'Computerized OCT Digital Slit Lamp + Spectral-Domain OCT',
          protocol: 'DICOM / HL7 FHIR R4',
          patientName: prof.name,
          date: new Date().toISOString().slice(0, 10),
          summary: 'RNFL Thickness 98 µm OU · Macular Foveal Contour Intact · Clear Anterior Chamber'
        });
        V.logAudit('Diagnostic Bridge', `Ingested Computerized OCT/OCT FHIR R4 observation for ${prof.name}`);
        V.toast('Diagnostic OCT/Computerized OCT observation synced into Vision Digital Twin™!');
        V.emit();
      });
      document.getElementById('devJsonFile').addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          V.state.deviceImports.unshift({
            id: 'DEV-' + Date.now().toString().slice(-4),
            device: f.name,
            protocol: 'Imported JSON / FHIR File',
            patientName: V.getActiveProfile().name,
            date: new Date().toISOString().slice(0, 10),
            summary: `Imported ${f.size} bytes verified diagnostic payload into Twin ledger.`
          });
          V.toast(`Imported diagnostic file "${f.name}"!`);
          V.emit();
        };
        r.readAsText(f);
      });
      document.getElementById('btnResearchConsent').addEventListener('click', () => {
        V.state.consents.anonymousResearch = !V.state.consents.anonymousResearch;
        V.logAudit('Consent Vault', `Federated Anonymous Research Consent: ${V.state.consents.anonymousResearch ? 'GRANTED' : 'REVOKED'}`);
        V.emit();
      });
    } else {
      panel.innerHTML = `
        <div class="grid-2">
          <div class="card">
            <div class="card-header"><h2 class="card-title">🔐 Zero-Trust Security & Biometric / PIN Lock</h2><span class="badge green">AES-256 Vault</span></div>
            <div class="stack" style="gap:9px;">
              <div class="list-row">
                <div class="list-row-left"><div class="list-row-title">Clinical App PIN / Biometric Lock</div><div class="list-row-sub">Default PIN: <strong>${V.esc(V.state.pinCode)}</strong> (editable below). Locks patient records on demand.</div></div>
                <button class="btn btn-sm ${V.state.pinLockEnabled ? 'btn-emerald' : 'btn-cyan'}" id="btnTogglePin">${V.state.pinLockEnabled ? 'Lock Armed ✓' : 'Enable PIN Lock'}</button>
              </div>
              <div class="list-row">
                <div class="list-row-left"><div class="list-row-title">Offline-First Auto Synchronization</div><div class="list-row-sub">Service Worker + Encrypted Local Vault work without internet and sync on reconnect.</div></div>
                <span class="badge green">Online Ready</span>
              </div>
              <div style="display:flex;gap:8px;">
                <input type="password" id="newPinInput" maxlength="6" placeholder="Set new 4-digit PIN (e.g., 2014)" />
                <button class="btn btn-sm btn-primary" id="btnSavePin">Update PIN</button>
              </div>
            </div>
          </div>
          <div class="card">
            <div class="card-header"><h2 class="card-title">📜 Immutable Clinical Audit Log</h2><span class="badge cyan">${V.state.auditLog.length} Events</span></div>
            <div class="stack" style="gap:6px;max-height:280px;overflow-y:auto;">
              ${V.state.auditLog.slice(0, 15).map((a) => `<div class="list-row"><div class="list-row-left"><div class="list-row-title">${V.esc(a.actor)}</div><div class="list-row-sub">${V.esc(a.time)} · ${V.esc(a.action)}</div></div></div>`).join('')}
            </div>
          </div>
        </div>
      `;
      document.getElementById('btnTogglePin').addEventListener('click', () => {
        V.state.pinLockEnabled = !V.state.pinLockEnabled;
        V.logAudit('Security Engine', `Biometric/PIN Vault Lock ${V.state.pinLockEnabled ? 'ENABLED' : 'DISABLED'}`);
        V.toast(V.state.pinLockEnabled ? 'Clinical PIN Lock enabled! Tap 🔒 in top bar anytime to lock.' : 'Clinical PIN Lock disabled.');
        V.emit();
      });
      document.getElementById('btnSavePin').addEventListener('click', () => {
        const v = document.getElementById('newPinInput').value.trim();
        if (v.length < 4) { V.toast('PIN must be at least 4 digits.'); return; }
        V.state.pinCode = v;
        V.state.pinLockEnabled = true;
        V.logAudit('Security Engine', 'Updated Clinical Vault PIN code');
        V.toast('Vault PIN updated and armed!');
        V.emit();
      });
    }
  }

  /* ========================================================================
     9. MULTI-CLINIC OPTICIAN & EYE HOSPITAL SAAS SUBSCRIPTION PORTAL
     ======================================================================== */

  function renderSaasView(container) {
    const V = window.MVVision;
    const activeTenant = V.getActiveTenant();
    const discount = labState.saasBilling === 'annual' ? 0.8 : 1;

    container.innerHTML = `
      <section class="hero-banner" style="padding:20px;">
        <div class="eyebrow"><span class="pulse-dot"></span> MULTI-CLINIC OPTICIAN & EYE HOSPITAL SAAS PLATFORM</div>
        <h1 class="hero-title">Subscribe Your Optometry Practice or Eye Clinic</h1>
        <p class="hero-lead">Built by <strong>MedricVision Ophthalmic Practice & Diagnostic Medical Centre</strong> for the entire global optical & eye-care industry. Any optician, optometrist, or eye hospital can subscribe, customize their clinic brand, receive an instant <strong>Patient Invite Code</strong>, and run their own AI Vision Intelligence workspace inside this app.</p>
        <div class="cta-row">
          <div style="display:inline-flex;gap:6px;background:rgba(255,255,255,0.1);padding:4px;border-radius:999px;">
            <button class="btn btn-sm ${labState.saasBilling === 'monthly' ? 'btn-cyan' : ''}" data-bill="monthly">Monthly</button>
            <button class="btn btn-sm ${labState.saasBilling === 'annual' ? 'btn-emerald' : ''}" data-bill="annual">Annual (Save 20%)</button>
          </div>
          <select id="saasCurrSel" style="width:auto;background:rgba(4,11,29,0.75);color:#fff;">
            ${Object.keys(V.CURRENCIES).map((c) => `<option value="${c}" ${V.state.currency === c ? 'selected' : ''}>${c} (${V.CURRENCIES[c].symbol})</option>`).join('')}
          </select>
        </div>
      </section>

      <!-- Patient Clinic Invite Code Connector + Active Subscribed Clinics Directory -->
      <div class="grid-2" style="margin-bottom:16px;">
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">🔗 Connect Patient App to Any Subscribed Clinic</h2><p class="card-sub">Patients enter their optician’s Invite Code (try <code>MV-LEKKI</code>, <code>CLV-4021</code>, or <code>LUM-7719</code>).</p></div>
          </div>
          <div style="display:flex;gap:8px;margin-bottom:12px;">
            <input type="text" id="inviteCodeIn" placeholder="Enter Clinic Invite Code (e.g., CLV-4021)" />
            <button class="btn btn-cyan" id="btnJoinCode">Connect</button>
          </div>
          <div class="list-row">
            <div class="list-row-left">
              <div class="list-row-title">Active Workspace: ${V.esc(activeTenant.name)}</div>
              <div class="list-row-sub">Code: <strong>${V.esc(activeTenant.inviteCode)}</strong> · ${V.esc(activeTenant.md)} · ${V.esc(activeTenant.city)}</div>
            </div>
            <span class="badge green">Live Brand</span>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">🏥 Subscribed Clinics Directory (${V.state.tenants.length})</h2><p class="card-sub">Tap any clinic to preview its live white-label theme across the entire app.</p></div>
          </div>
          <div class="stack" style="gap:8px;max-height:200px;overflow-y:auto;">
            ${V.state.tenants.map((tn) => `
              <div class="list-row">
                <div class="list-row-left">
                  <div class="list-row-title"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${V.esc(tn.accent)};margin-right:6px;"></span>${V.esc(tn.name)}</div>
                  <div class="list-row-sub">Code: <strong>${V.esc(tn.inviteCode)}</strong> · ${V.esc(tn.planStatus)} · ${V.esc(tn.city)}</div>
                </div>
                <button class="btn btn-sm ${tn.id === activeTenant.id ? 'btn-emerald' : ''}" data-switch-tn="${V.esc(tn.id)}">${tn.id === activeTenant.id ? 'Active ✓' : 'Switch'}</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Subscription Tiers -->
      <div class="grid-3" style="margin-bottom:16px;">
        ${V.SAAS_PLANS.map((plan) => {
          const price = Math.round(plan.monthlyNgn * discount);
          const selected = labState.saasPlanId === plan.id;
          return `
            <div class="saas-card ${plan.featured ? 'featured' : ''}" style="${selected ? 'border-color:var(--accent);' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <span class="badge ${plan.featured ? 'cyan' : ''}">${V.esc(plan.badge)}</span>
                ${selected ? '<span class="badge green">Selected</span>' : ''}
              </div>
              <h3 style="margin:4px 0 0;font-size:1.12rem;">${V.esc(plan.name)}</h3>
              <div class="saas-price">${V.formatMoney(price)}<span style="font-size:0.78rem;font-weight:600;color:var(--text-muted);"> / mo</span></div>
              <div class="card-sub">${V.esc(plan.branches)} · ${V.esc(plan.clinicians)} · ${V.esc(plan.twins)}</div>
              <ul class="saas-features">${plan.features.map((f) => `<li>${V.esc(f)}</li>`).join('')}</ul>
              <button class="btn ${selected ? 'btn-primary' : 'btn-cyan'} btn-block" data-pick-plan="${plan.id}">${selected ? '✓ Selected — Complete Onboarding Below' : 'Choose ' + V.esc(plan.name)}</button>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Instant White-Label Optician / Clinic Onboarding & Subscription Activation -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">🚀 Onboard & Activate Your Branded Clinic Workspace</h2>
            <p class="card-sub">Fill in your optical practice or eye hospital details to provision a live white-label tenant immediately.</p>
          </div>
          <span class="badge cyan">Instant Provisioning</span>
        </div>

        <div class="grid-3" style="gap:10px;margin-bottom:12px;">
          <div class="field"><label>Clinic / Optometry Practice Name *</label><input type="text" id="obName" placeholder="e.g., Apex Vision Optical & Eye Clinic" /></div>
          <div class="field"><label>Lead Doctor / Optometrist (MD / OD) *</label><input type="text" id="obMd" placeholder="e.g., Dr. Tunde Adeyemi, OD" /></div>
          <div class="field"><label>City & State / Country *</label><input type="text" id="obCity" placeholder="e.g., Ikeja, Lekki, Lagos / London UK" /></div>
          <div class="field"><label>Clinic Hotline / WhatsApp *</label><input type="tel" id="obPhone" placeholder="e.g., 0803 555 0199" /></div>
          <div class="field"><label>Official Clinic Email *</label><input type="email" id="obEmail" placeholder="care@apexvision.com" /></div>
          <div class="field"><label>Medical / Optometry License No.</label><input type="text" id="obLic" placeholder="e.g., ODORBN / MDCN-48210" /></div>
          <div class="field"><label>Brand Tagline</label><input type="text" id="obTag" placeholder="Precision Optical & Retinal Care" /></div>
          <div class="field"><label>Number of Branches</label><input type="number" id="obBranches" min="1" max="50" value="1" /></div>
          <div class="field">
            <label>Payment Gateway</label>
            <select id="obGateway">
              <option>Paystack (NGN Cards / Bank / USSD)</option>
              <option>Flutterwave (Africa Multi-Currency)</option>
              <option>Stripe (Global Cards / Apple Pay)</option>
              <option>PayPal Business Subscription</option>
              <option>Hospital Corporate LPO / Invoice</option>
            </select>
          </div>
        </div>

        <div class="grid-2" style="gap:10px;margin-bottom:14px;">
          <div class="field">
            <label>Primary Clinic Brand Accent Color</label>
            <div style="display:flex;gap:8px;align-items:center;">
              <input type="color" id="obAccent" value="#0d9488" style="width:54px;height:40px;padding:3px;border-radius:10px;cursor:pointer;" />
              <span class="card-sub">Dynamically re-themes your clinic’s buttons, header & badges!</span>
            </div>
          </div>
          <div class="field">
            <label>Secondary Optical Accent Color</label>
            <div style="display:flex;gap:8px;align-items:center;">
              <input type="color" id="obAccent2" value="#0ea5e9" style="width:54px;height:40px;padding:3px;border-radius:10px;cursor:pointer;" />
              <span class="card-sub">Used for AI indicators, telemetry meters & links.</span>
            </div>
          </div>
        </div>

        <button class="btn btn-primary btn-block" id="btnProvisionClinic">✦ Activate Subscription & Launch My Branded Clinic Workspace →</button>
      </div>
    `;

    container.querySelectorAll('[data-bill]').forEach((b) => {
      b.addEventListener('click', () => { labState.saasBilling = b.dataset.bill; renderSaasView(container); });
    });
    document.getElementById('saasCurrSel').addEventListener('change', (e) => {
      V.state.currency = e.target.value;
      V.emit();
    });
    container.querySelectorAll('[data-pick-plan]').forEach((b) => {
      b.addEventListener('click', () => { labState.saasPlanId = b.dataset.pickPlan; renderSaasView(container); });
    });
    container.querySelectorAll('[data-switch-tn]').forEach((b) => {
      b.addEventListener('click', () => {
        V.state.activeTenantId = b.dataset.switchTn;
        V.logAudit('Multi-Clinic Switcher', `Switched live app branding to ${V.getActiveTenant().name}`);
        V.toast(`Switched workspace to ${V.getActiveTenant().name}!`);
        V.emit();
      });
    });
    document.getElementById('btnJoinCode').addEventListener('click', () => {
      const code = document.getElementById('inviteCodeIn').value.trim();
      const found = V.joinClinicByCode(code);
      if (found) V.toast(`Connected to ${found.name} (${found.inviteCode})!`);
      else V.toast('Clinic code not found. Try MV-LEKKI, CLV-4021, or LUM-7719.');
    });
    document.getElementById('btnProvisionClinic').addEventListener('click', () => {
      const name = document.getElementById('obName').value.trim();
      const md = document.getElementById('obMd').value.trim();
      if (!name || !md) { V.toast('Please enter your Clinic Name and Lead Doctor / Optometrist name.'); return; }
      const tn = V.subscribeClinicTenant({
        name,
        md,
        city: document.getElementById('obCity').value,
        phone: document.getElementById('obPhone').value,
        email: document.getElementById('obEmail').value,
        licenseNo: document.getElementById('obLic').value,
        tagline: document.getElementById('obTag').value,
        branches: document.getElementById('obBranches').value,
        gateway: document.getElementById('obGateway').value,
        billing: labState.saasBilling,
        planId: labState.saasPlanId,
        accent: document.getElementById('obAccent').value,
        accent2: document.getElementById('obAccent2').value
      });
      V.toast(`🎉 "${tn.name}" is LIVE! Patient Invite Code: ${tn.inviteCode}`);
    });
  }

  window.MVLabsClinic = {
    renderLabView,
    renderTriageView,
    renderMonitorView,
    renderRxSurgeryView,
    renderFamilyView,
    renderDoctorView,
    renderVirtualKnowledgeView,
    renderClinicView,
    renderSaasView
  };
})();
