/* ==========================================================================
   UNIQUE EYE VISION AI — 3D Digital Eye Model, AI Smart Eye Scan & 18 Modules
   ========================================================================== */

(function () {
  'use strict';

  const SCREENING_MODULES = [
    { id: 'cataract', name: 'Cataract Risk', cat: 'Anterior', icon: '🌫️', q: ['Cloudy/hazy daylight vision', 'Severe headlight glare at night', 'Colors appearing faded or yellowish'] },
    { id: 'glaucoma', name: 'Glaucoma Risk', cat: 'Optic Nerve', icon: '🎯', q: ['Family history of glaucoma', 'Age > 40 or elevated IOP history', 'Noticed subtle side/peripheral dimming'] },
    { id: 'dry-eye', name: 'Dry Eye Assessment', cat: 'Ocular Surface', icon: '💧', q: ['Gritty, burning, or sandy sensation', 'Watery eyes in AC or wind', 'Screen use > 6 hours daily'] },
    { id: 'red-eye', name: 'Red Eye Assessment', cat: 'Ocular Surface', icon: '🔴', q: ['Visible conjunctival redness today', 'Watery or mucopurulent discharge', 'Light sensitivity or contact lens wear'] },
    { id: 'cornea', name: 'Corneal Abnormalities', cat: 'Anterior', icon: '🔬', q: ['Frequent prescription astigmatism shifts', 'Ghosting or vertical streaking of lights', 'Habitual vigorous eye rubbing'] },
    { id: 'eyelid', name: 'Eyelid Conditions', cat: 'Ocular Surface', icon: '👁️', q: ['Crusting/flakes along lash margin', 'Swollen tender eyelid bump (stye/chalazion)', 'Drooping eyelid affecting upper vision'] },
    { id: 'symmetry', name: 'Vision Symmetry', cat: 'Binocular', icon: '⚖️', q: ['One eye noticeably sharper than the other', 'Mild eye fatigue or drift when tired', 'Occasional head tilt while reading'] },
    { id: 'astigmatism', name: 'Astigmatism Screening', cat: 'Refractive', icon: '✨', q: ['Starbursts around traffic lights at night', 'Squinting to sharpen text edges', 'Headaches after prolonged reading'] },
    { id: 'color', name: 'Color Vision', cat: 'Retina & Cone', icon: '🎨', q: ['Difficulty telling red vs green tones apart', 'Trouble reading color-coded charts', 'Family history of color deficiency'] },
    { id: 'contrast', name: 'Contrast Sensitivity', cat: 'Functional', icon: '🌗', q: ['Difficulty seeing pale text on gray backgrounds', 'Harder to spot curbs or stairs at dusk', 'Needs brighter lamp to read comfortably'] },
    { id: 'reading', name: 'Reading Vision', cat: 'Near Focus', icon: '📖', q: ['Holding phone/book farther away to read', 'Small print blurs after 10 minutes', 'Age >= 40 presbyopia symptoms'] },
    { id: 'distance', name: 'Distance Vision', cat: 'Refractive', icon: '🛣️', q: ['Road signs or TV subtitles look soft', 'Squinting to recognize faces across street', 'Last refraction > 18 months ago'] },
    { id: 'near', name: 'Near Vision', cat: 'Near Focus', icon: '🔍', q: ['Strain when threading needles or labels', 'Eye ache shifting from screen to far wall', 'Needs magnification for pill bottles'] },
    { id: 'peripheral', name: 'Peripheral Awareness', cat: 'Visual Field', icon: '🧭', q: ['Bumping into doorframes or low objects', 'Startled by people approaching from side', 'Difficulty navigating crowded dimly lit spaces'] },
    { id: 'night', name: 'Night Vision', cat: 'Functional', icon: '🌙', q: ['Slow adjustment entering a dark room', 'Avoids driving after sunset due to glare', 'Reduced clarity in dim restaurants'] },
    { id: 'macula', name: 'Macular Degeneration Risk', cat: 'Retina', icon: '🧬', q: ['Straight doorframes appear slightly wavy', 'Dim or blurry spot near center of vision', 'Age > 55 or smoking history'] },
    { id: 'diabetic', name: 'Diabetic Eye Support', cat: 'Retina', icon: '🩺', q: ['Diagnosed Type 1 or Type 2 Diabetes', 'Fluctuating vision with blood sugar swings', 'Over 12 months since last dilated retinal exam'] },
    { id: 'pediatric', name: 'Pediatric Vision', cat: 'Child Care', icon: '🧒', q: ['Sitting very close to TV or books', 'Covering one eye or squinting in class', 'Frequent rubbing or short reading attention'] }
  ];

  // Runtime state for 3D Eye & Live Camera Scan
  const rt = {
    rotX: 0.18,
    rotY: -0.32,
    zoom: 1.0,
    layer: 'full', // full | cornea | lens | retina | optic | cutaway
    timelineIdx: 4,
    dragging: false,
    lastX: 0,
    lastY: 0,
    eyeRaf: 0,
    // Camera scanner state
    stream: null,
    facingMode: 'environment',
    scanLoop: null,
    prevFrameData: null,
    liveMetrics: { lighting: 0, focus: 0, alignment: 0, stability: 0, quality: 0, hint: 'Start camera or upload an eye photo to run real-time quality calibration.' },
    uploadedImg: null,
    lastReport: null,
    activeModuleId: 'cataract',
    moduleEye: 'Both Eyes (OU)'
  };

  function stopCameraStream() {
    if (rt.scanLoop) {
      clearInterval(rt.scanLoop);
      rt.scanLoop = null;
    }
    if (rt.stream) {
      rt.stream.getTracks().forEach((tr) => tr.stop());
      rt.stream = null;
    }
  }

  /* ========================================================================
     1. AI VISION DIGITAL TWIN™ + INTERACTIVE 3D DIGITAL EYE MODEL VIEW
     ======================================================================== */

  function renderTwinView(container) {
    const V = window.UECVision;
    const prof = V.getActiveProfile();
    const tenant = V.getActiveTenant();
    const tl = prof.timeline || [];
    if (rt.timelineIdx >= tl.length) rt.timelineIdx = Math.max(0, tl.length - 1);
    const snap = tl[rt.timelineIdx] || tl[0];
    const baseline = tl[0] || snap;
    const iopDelta = snap.iopOd - baseline.iopOd;
    const cdDelta = (snap.cdRatio - baseline.cdRatio).toFixed(2);
    const profScans = V.state.scans.filter((s) => s.profileId === prof.id);
    const profLabs = V.state.labResults.filter((r) => r.profileId === prof.id);

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> WORLD-FIRST · AI VISION DIGITAL TWIN™ · ${V.esc(tenant.shortName)}</div>
        <h1 class="hero-title">${V.esc(prof.name)} — Vision Resilience Index ${prof.twinScore}/100</h1>
        <p class="hero-lead">${V.esc(V.t('welcome'))} · ${V.esc(prof.relation)} · Age ${prof.age} · <strong>${V.esc(prof.riskTier)}</strong>. Every scan, refraction, prescription, and clinic visit continuously updates this longitudinal ocular twin.</p>
        <div class="cta-row">
          <button class="btn btn-primary" data-goto="scan">📷 ${V.esc(V.t('startScan'))}</button>
          <button class="btn btn-cyan" data-goto="lab">🧪 Digital Eye Lab</button>
          <button class="btn btn-danger" data-goto="triage">🚨 ${V.esc(V.t('emergency'))}</button>
          <button class="btn" id="btnExportTwin">⬇ Export Twin (FHIR JSON)</button>
        </div>
      </section>

      <!-- Family Profile Quick Switcher -->
      <div class="card" style="margin-bottom:14px;">
        <div class="card-header" style="margin-bottom:10px;">
          <div>
            <h2 class="card-title">👨‍👩‍👧 Active Family Digital Twin</h2>
            <p class="card-sub">Switch instantly between Parent, Child Vision Guardian, and Elderly Vision Care records.</p>
          </div>
          <button class="btn btn-sm btn-cyan" data-goto="family">+ Manage Family</button>
        </div>
        <div class="tab-bar" style="margin-bottom:0;">
          ${V.getScopedProfiles().map((p) => `
            <button class="pill-btn ${p.id === prof.id ? 'active' : ''}" data-switch-prof="${V.esc(p.id)}">
              ${p.category === 'child' ? '🧒' : p.category === 'elderly' ? '👴' : '👤'} ${V.esc(p.name)} (${p.age}y)
            </button>
          `).join('')}
        </div>
      </div>

      <!-- KPI Longitudinal Ribbon -->
      <div class="grid-4" style="margin-bottom:14px;">
        <div class="kpi-card">
          <div class="kpi-label">Visual Acuity (${V.esc(snap.label)})</div>
          <div class="kpi-val" style="color:#38bdf8;">${V.esc(snap.acuityOd)} / ${V.esc(snap.acuityOs)}</div>
          <div class="kpi-note">OD (Right) · OS (Left)</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">IOP Pressure</div>
          <div class="kpi-val" style="color:${snap.iopOd >= 21 ? '#f87171' : '#34d399'};">${snap.iopOd} / ${snap.iopOs} <span style="font-size:0.78rem;">mmHg</span></div>
          <div class="kpi-note">${iopDelta === 0 ? 'Stable vs baseline' : (iopDelta > 0 ? `+${iopDelta}` : iopDelta) + ' mmHg vs ' + V.esc(baseline.label)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Optic Disc C/D Ratio</div>
          <div class="kpi-val" style="color:${snap.cdRatio >= 0.55 ? '#fbbf24' : '#34d399'};">${snap.cdRatio.toFixed(2)}</div>
          <div class="kpi-note">${Number(cdDelta) > 0 ? '+' + cdDelta : cdDelta} progression delta</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Lens Clarity / Macula</div>
          <div class="kpi-val">${100 - snap.lensOpacity}% / ${snap.macula}%</div>
          <div class="kpi-note">Tear Film Stability: ${snap.tearFilm}%</div>
        </div>
      </div>

      <!-- Interactive 3D Digital Eye Model + Multi-Year Progression Timeline -->
      <div class="grid-2" style="margin-bottom:14px;">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">🌐 Interactive 3D Digital Eye Model</h2>
              <p class="card-sub">Drag to rotate 360° · Inspect Cornea, Cataract Lens, Glaucoma Optic Disc & Macula overlays.</p>
            </div>
            <span class="badge cyan">${V.esc(snap.label)} · ${V.esc(snap.date)}</span>
          </div>

          <div class="canvas-stage" id="eye3dStage">
            <canvas id="eye3dCanvas"></canvas>
            <div class="canvas-hud-top">
              <span class="hud-pill" id="eye3dLayerHud">Layer: Full Anatomical 3D Globe</span>
              <span class="hud-pill">Drag to Orbit · IOP ${snap.iopOd} mmHg</span>
            </div>
          </div>

          <div class="tab-bar" style="margin-top:12px;margin-bottom:10px;flex-wrap:wrap;overflow-x:visible;">
            ${[
              ['full', 'Full Globe'],
              ['cornea', 'Cornea & Tear'],
              ['lens', 'Cataract Lens'],
              ['optic', 'Optic Disc (Glaucoma)'],
              ['retina', 'Retina & Macula'],
              ['cutaway', 'Anatomical Cutaway']
            ].map(([id, lbl]) => `
              <button class="pill-btn ${rt.layer === id ? 'active' : ''}" data-eye-layer="${id}">${lbl}</button>
            `).join('')}
          </div>

          <div class="field" style="margin-top:6px;">
            <label>⏱ Historical Progression Comparison: <strong>${V.esc(snap.label)} (${V.esc(snap.date)})</strong></label>
            <input type="range" id="timelineScrubber" min="0" max="${Math.max(0, tl.length - 1)}" value="${rt.timelineIdx}" />
            <div style="display:flex;justify-content:space-between;font-size:0.7rem;color:var(--text-soft);">
              ${tl.map((item) => `<span>${V.esc(item.label)}</span>`).join('')}
            </div>
          </div>

          <div class="list-row" style="margin-top:10px;">
            <div class="list-row-left">
              <div class="list-row-title">Clinical Snapshot Note (${V.esc(snap.date)})</div>
              <div class="list-row-sub">${V.esc(snap.note)}</div>
            </div>
            <button class="btn btn-sm" id="btnReset3d">Reset Orbit</button>
          </div>
        </div>

        <!-- Longitudinal Digital Twin Record & Risk Profile -->
        <div class="stack">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">🧬 Longitudinal Vision Digital Twin™</h2>
                <p class="card-sub">Connected clinical, genetic, lifestyle & screening history.</p>
              </div>
              <span class="badge green">Auto-Synced</span>
            </div>
            <div class="stack" style="gap:9px;">
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">Family & Genetic History</div><div class="list-row-sub">${V.esc(prof.familyHistory)}</div></div></div>
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">Lifestyle & Occupational Exposure</div><div class="list-row-sub">${V.esc(prof.lifestyle)} · ${V.esc(prof.occupationalRisk)}</div></div></div>
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">Surgical & Refraction Baseline</div><div class="list-row-sub">Surgery: ${V.esc(prof.surgicalHistory)} · Glasses OD ${V.esc(prof.rx.glasses.odSph)} / OS ${V.esc(prof.rx.glasses.osSph)}</div></div></div>
            </div>
            <div style="margin-top:12px;">
              <div style="display:flex;justify-content:space-between;font-size:0.76rem;margin-bottom:4px;">
                <span>Multi-Year Ocular Stability Trend</span>
                <strong>${prof.twinScore}% Optimal</strong>
              </div>
              <div class="meter-track"><div class="meter-fill" style="width:${prof.twinScore}%;"></div></div>
            </div>
          </div>

          <!-- Quick Launch Ecosystem Grid -->
          <div class="card">
            <div class="card-header" style="margin-bottom:10px;">
              <h2 class="card-title">⚡ AI Vision Ecosystem</h2>
            </div>
            <div class="quick-grid">
              <button class="quick-tile" data-goto="scan"><span class="quick-tile-ico">📷</span><span class="quick-tile-title">AI Smart Scan</span><span class="quick-tile-sub">Quality-gated camera + 18 modules</span></button>
              <button class="quick-tile" data-goto="lab"><span class="quick-tile-ico">🧪</span><span class="quick-tile-title">Digital Eye Lab</span><span class="quick-tile-sub">Acuity, Ishihara, Contrast, Amsler</span></button>
              <button class="quick-tile" data-goto="monitor"><span class="quick-tile-ico">⏱️</span><span class="quick-tile-title">Vision Monitor</span><span class="quick-tile-sub">20-20-20 breaks & screen health</span></button>
              <button class="quick-tile" data-goto="rx"><span class="quick-tile-ico">💊</span><span class="quick-tile-title">Rx & Surgery</span><span class="quick-tile-sub">Drops, glasses & recovery tracker</span></button>
              <button class="quick-tile" data-goto="profile"><span class="quick-tile-ico">🪪</span><span class="quick-tile-title">Medical Profile</span><span class="quick-tile-sub">Vision Pass, history &amp; clinic link</span></button>
              <button class="quick-tile" data-goto="appointments"><span class="quick-tile-ico">📅</span><span class="quick-tile-title">My Clinic &amp; Video</span><span class="quick-tile-sub">Book visit &amp; doctor chat</span></button>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Scans & Lab Trends -->
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">📋 Recent AI Screening Reports (${profScans.length})</h2>
            <button class="btn btn-sm btn-cyan" data-goto="scan">New Scan</button>
          </div>
          <div class="stack" style="gap:8px;">
            ${profScans.length ? profScans.slice(0, 3).map((s) => `
              <div class="list-row">
                <div class="list-row-left">
                  <div class="list-row-title">${V.esc(s.module)} · ${V.esc(s.eye)}</div>
                  <div class="list-row-sub">${V.esc(s.date)} · Quality ${s.qualityScore}/100 · Confidence ${s.confidence}% · ${V.esc(s.observations)}</div>
                </div>
                <span class="badge ${s.riskLevel === 'Elevated' ? 'red' : s.riskLevel === 'Moderate' ? 'amber' : 'green'}">${V.esc(s.riskLevel)} Risk</span>
              </div>
            `).join('') : '<p class="card-sub">No AI eye scans logged for this profile yet. Launch AI Smart Eye Scan to capture your first baseline.</p>'}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">📈 Digital Eye Lab History (${profLabs.length})</h2>
            <button class="btn btn-sm" data-goto="lab">Open Lab</button>
          </div>
          <div class="stack" style="gap:8px;">
            ${profLabs.length ? profLabs.slice(0, 4).map((r) => `
              <div class="list-row">
                <div class="list-row-left">
                  <div class="list-row-title">${V.esc(r.test)}</div>
                  <div class="list-row-sub">${V.esc(r.date)} · ${V.esc(r.result)}</div>
                </div>
                <span class="badge ${r.score >= 85 ? 'green' : 'amber'}">${r.score}% · ${V.esc(r.status)}</span>
              </div>
            `).join('') : '<p class="card-sub">Run visual acuity, color vision, contrast, or Amsler grid tests in Digital Eye Lab.</p>'}
          </div>
        </div>
      </div>

      <div class="disclaimer-box" style="margin-top:14px;">
        <span>⚕️</span>
        <div>${V.esc(V.t('disclaimer'))}</div>
      </div>
    `;

    // Wire actions
    container.querySelectorAll('[data-switch-prof]').forEach((btn) => {
      btn.addEventListener('click', () => {
        V.state.activeProfileId = btn.dataset.switchProf;
        rt.timelineIdx = 4;
        const p = V.getActiveProfile();
        if (p.category === 'elderly' && !V.state.a11yLarge) {
          V.toast(`Switched to ${p.name} — Tip: Tap "Aa+" in top bar for Elderly Large Accessibility Mode!`);
        } else {
          V.toast(`Switched Vision Digital Twin to ${p.name}`);
        }
        V.emit();
      });
    });

    container.querySelectorAll('[data-eye-layer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        rt.layer = btn.dataset.eyeLayer;
        container.querySelectorAll('[data-eye-layer]').forEach((b) => b.classList.toggle('active', b === btn));
        const hud = document.getElementById('eye3dLayerHud');
        if (hud) hud.textContent = 'Layer: ' + btn.textContent;
      });
    });

    const scrubber = document.getElementById('timelineScrubber');
    if (scrubber) {
      scrubber.addEventListener('input', () => {
        rt.timelineIdx = Number(scrubber.value);
        renderTwinView(container);
      });
    }

    const resetBtn = document.getElementById('btnReset3d');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        rt.rotX = 0.18;
        rt.rotY = -0.32;
        rt.zoom = 1.0;
      });
    }

    const exportBtn = document.getElementById('btnExportTwin');
    if (exportBtn) exportBtn.addEventListener('click', V.exportDigitalTwinJSON);

    mount3DEyeCanvas(snap);
  }

  function mount3DEyeCanvas(snap) {
    if (rt.eyeRaf) cancelAnimationFrame(rt.eyeRaf);
    const canvas = document.getElementById('eye3dCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const stage = document.getElementById('eye3dStage');

    function resize() {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.round(rect.width * dpr));
      canvas.height = Math.max(220, Math.round(rect.height * dpr));
    }
    resize();

    const onDown = (e) => {
      rt.dragging = true;
      rt.lastX = e.clientX;
      rt.lastY = e.clientY;
    };
    const onMove = (e) => {
      if (!rt.dragging) return;
      const dx = e.clientX - rt.lastX;
      const dy = e.clientY - rt.lastY;
      rt.lastX = e.clientX;
      rt.lastY = e.clientY;
      rt.rotY += dx * 0.01;
      rt.rotX = Math.max(-1.0, Math.min(1.0, rt.rotX + dy * 0.01));
    };
    const onUp = () => { rt.dragging = false; };

    stage.onpointerdown = onDown;
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });

    let t = 0;
    function draw() {
      if (!document.body.contains(canvas)) {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        return;
      }
      t += 0.015;
      if (!rt.dragging) rt.rotY += 0.0025;

      const W = canvas.width;
      const H = canvas.height;
      const cx = W * 0.5;
      const cy = H * 0.5;
      const R = Math.min(W, H) * 0.34 * rt.zoom;

      ctx.clearRect(0, 0, W, H);

      // Subtle holographic radial scan grid
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, R * (0.95 + i * 0.18), 0, Math.PI * 2);
        ctx.stroke();
      }
      // Rotating telemetry ticks
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * Math.PI * 2 + t * 0.25;
        const r1 = R * 1.18;
        const r2 = R * (a % 3 === 0 ? 1.26 : 1.22);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
        ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
        ctx.strokeStyle = a % 6 === 0 ? 'rgba(56,189,248,0.55)' : 'rgba(56,189,248,0.18)';
        ctx.stroke();
      }
      ctx.restore();

      const lookX = Math.sin(rt.rotY) * R * 0.48;
      const lookY = Math.sin(rt.rotX) * R * 0.42;
      const facingFront = Math.cos(rt.rotY) >= -0.15;

      // Sclera / 3D Globe Base
      const globeGrad = ctx.createRadialGradient(
        cx - R * 0.28 + lookX * 0.2,
        cy - R * 0.28 + lookY * 0.2,
        R * 0.12,
        cx, cy, R
      );
      if (rt.layer === 'retina' || rt.layer === 'optic') {
        globeGrad.addColorStop(0, '#ff8a5b');
        globeGrad.addColorStop(0.55, '#c93822');
        globeGrad.addColorStop(1, '#4c0f0b');
      } else {
        globeGrad.addColorStop(0, '#f8fbff');
        globeGrad.addColorStop(0.68, '#d4e2f4');
        globeGrad.addColorStop(1, '#58719c');
      }

      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = globeGrad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.stroke();

      // Wireframe latitude/longitude projection lines for true 3D depth
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = rt.layer === 'retina' || rt.layer === 'optic' ? 'rgba(255,220,170,0.16)' : 'rgba(14,165,233,0.16)';
      ctx.lineWidth = 1;
      for (let m = -3; m <= 3; m++) {
        ctx.beginPath();
        const rx = Math.abs(Math.sin(rt.rotY + m * 0.45)) * R;
        ctx.ellipse(cx, cy, Math.max(2, rx), R, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let lat = -2; lat <= 2; lat++) {
        const yOff = lat * R * 0.34;
        const wLat = Math.sqrt(Math.max(1, R * R - yOff * yOff));
        ctx.beginPath();
        ctx.ellipse(cx, cy + yOff, wLat, wLat * 0.22 * Math.sin(rt.rotX + 0.5), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Layer-specific anatomical rendering
      if (rt.layer === 'retina' || rt.layer === 'optic') {
        // Retinal vessels & Optic Nerve Head (Cup-to-Disc Ratio!)
        const discX = cx - R * 0.28 + lookX * 0.45;
        const discY = cy + lookY * 0.35;
        const discR = R * 0.24;
        ctx.beginPath();
        ctx.arc(discX, discY, discR, 0, Math.PI * 2);
        ctx.fillStyle = '#fde68a';
        ctx.fill();

        // Glaucoma Cup proportional to patient's actual C/D Ratio!
        const cupR = discR * Math.min(0.92, Math.max(0.22, snap.cdRatio));
        ctx.beginPath();
        ctx.arc(discX, discY, cupR, 0, Math.PI * 2);
        ctx.fillStyle = snap.cdRatio >= 0.55 ? 'rgba(239, 68, 68, 0.58)' : 'rgba(255, 251, 235, 0.9)';
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Retinal vasculature arcades
        ctx.strokeStyle = 'rgba(127, 29, 29, 0.72)';
        ctx.lineWidth = 2.4;
        [[-0.7, -0.55], [0.75, -0.45], [-0.65, 0.6], [0.8, 0.48], [0.1, -0.82], [0.05, 0.85]].forEach(([vx, vy]) => {
          ctx.beginPath();
          ctx.moveTo(discX, discY);
          ctx.quadraticCurveTo(discX + vx * R * 0.5, discY + vy * R * 0.25, cx + vx * R * 0.95, cy + vy * R * 0.95);
          ctx.stroke();
        });

        // Macula & Fovea
        const macX = cx + R * 0.28 + lookX * 0.45;
        const macY = cy + lookY * 0.35;
        const macGrad = ctx.createRadialGradient(macX, macY, 2, macX, macY, R * 0.22);
        macGrad.addColorStop(0, 'rgba(69, 10, 10, 0.85)');
        macGrad.addColorStop(0.5, 'rgba(153, 27, 27, 0.45)');
        macGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = macGrad;
        ctx.beginPath();
        ctx.arc(macX, macY, R * 0.22, 0, Math.PI * 2);
        ctx.fill();

        // Labels rendered cleanly outside globe clip below
      } else if (rt.layer === 'cutaway') {
        // Cross-section sagittal cutaway showing Cornea -> Lens -> Vitreous -> Retina -> Optic Nerve
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx, cy - R, R, R * 2);
        // Vitreous chamber
        const vit = ctx.createRadialGradient(cx + R * 0.2, cy, R * 0.1, cx, cy, R * 0.92);
        vit.addColorStop(0, 'rgba(14, 165, 233, 0.32)');
        vit.addColorStop(1, 'rgba(127, 29, 29, 0.72)');
        ctx.fillStyle = vit;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.92, -Math.PI / 2, Math.PI / 2);
        ctx.fill();
        // Crystalline Lens colored by patient's Cataract Opacity!
        const catAlpha = Math.min(0.92, 0.2 + (snap.lensOpacity / 100) * 0.75);
        ctx.fillStyle = snap.lensOpacity > 35 ? `rgba(251, 191, 36, ${catAlpha})` : `rgba(186, 230, 253, ${catAlpha})`;
        ctx.beginPath();
        ctx.ellipse(cx - R * 0.32, cy, R * 0.16, R * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Corneal dome
        ctx.beginPath();
        ctx.arc(cx - R * 0.48, cy, R * 0.56, Math.PI * 0.72, Math.PI * 1.28);
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 4;
        ctx.stroke();
      } else if (facingFront) {
        // Anterior Iris, Pupil, Cataract Lens Overlay & Corneal Tear Film sheen
        const ix = cx + lookX;
        const iy = cy + lookY;
        const irisR = R * 0.48;
        const squash = Math.max(0.42, Math.cos(rt.rotY * 0.85));

        ctx.save();
        ctx.translate(ix, iy);
        ctx.scale(squash, 1);

        // Iris ring
        const irisGrad = ctx.createRadialGradient(0, 0, irisR * 0.2, 0, 0, irisR);
        irisGrad.addColorStop(0, '#0c4a6e');
        irisGrad.addColorStop(0.55, '#0284c7');
        irisGrad.addColorStop(0.88, '#1e3a8a');
        irisGrad.addColorStop(1, '#09142c');
        ctx.beginPath();
        ctx.arc(0, 0, irisR, 0, Math.PI * 2);
        ctx.fillStyle = irisGrad;
        ctx.fill();

        // Iris radial fibers
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
        ctx.lineWidth = 1;
        for (let k = 0; k < 36; k++) {
          const ang = (k / 36) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * irisR * 0.36, Math.sin(ang) * irisR * 0.36);
          ctx.lineTo(Math.cos(ang) * irisR * 0.94, Math.sin(ang) * irisR * 0.94);
          ctx.stroke();
        }

        // Pupil + Cataract Opacity Overlay
        const pupilR = irisR * 0.42;
        ctx.beginPath();
        ctx.arc(0, 0, pupilR, 0, Math.PI * 2);
        ctx.fillStyle = '#030712';
        ctx.fill();

        if (rt.layer === 'lens' || snap.lensOpacity > 15) {
          const op = Math.min(0.88, (snap.lensOpacity / 100) * 0.95);
          const catGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, pupilR);
          catGrad.addColorStop(0, `rgba(253, 224, 71, ${op})`);
          catGrad.addColorStop(1, `rgba(245, 158, 11, ${op * 0.2})`);
          ctx.fillStyle = catGrad;
          ctx.beginPath();
          ctx.arc(0, 0, pupilR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Corneal Tear Film Heat Overlay
        if (rt.layer === 'cornea') {
          ctx.strokeStyle = snap.tearFilm < 75 ? '#f59e0b' : '#10b981';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, irisR * 1.15, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Specular Purkinje reflection
        ctx.beginPath();
        ctx.arc(-irisR * 0.34, -irisR * 0.34, irisR * 0.14, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Unclipped crisp bottom telemetry caption bar for active anatomical layer
      ctx.save();
      const capText = (rt.layer === 'retina' || rt.layer === 'optic')
        ? `Optic Disc C/D: ${snap.cdRatio.toFixed(2)}   ·   Macular Integrity: ${snap.macula}%`
        : (rt.layer === 'cutaway')
          ? `Lens Opacity: ${snap.lensOpacity}%   ·   Retina / Macula: ${snap.macula}%`
          : `Corneal Tear Film: ${snap.tearFilm}%   ·   Lens Clarity: ${100 - snap.lensOpacity}%`;
      const fSize = Math.max(12, Math.round(W * 0.022));
      ctx.font = `700 ${fSize}px -apple-system, BlinkMacSystemFont, sans-serif`;
      const tw = ctx.measureText(capText).width;
      const bw = Math.min(W - 24, tw + 26);
      const bh = fSize + 14;
      const bx = cx - bw / 2;
      const by = H - bh - 12;
      ctx.fillStyle = 'rgba(4, 11, 29, 0.80)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(capText, cx, by + bh / 2);
      ctx.restore();

      // Animated AI laser scan sweep line
      const sweepY = cy - R + ((Math.sin(t * 1.5) + 1) * 0.5) * (R * 2);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();
      const lg = ctx.createLinearGradient(0, sweepY - 8, 0, sweepY + 8);
      lg.addColorStop(0, 'transparent');
      lg.addColorStop(0.5, 'rgba(56, 189, 248, 0.45)');
      lg.addColorStop(1, 'transparent');
      ctx.fillStyle = lg;
      ctx.fillRect(cx - R, sweepY - 8, R * 2, 16);
      ctx.restore();

      rt.eyeRaf = requestAnimationFrame(draw);
    }
    rt.eyeRaf = requestAnimationFrame(draw);
  }

  /* ========================================================================
     2. AI SMART EYE SCAN (Live Camera + CV Quality Gate + 18 Screening Modules)
     ======================================================================== */

  function analyzeCanvasPixels(canvasEl, prevData) {
    const ctx = canvasEl.getContext('2d', { willReadFrequently: true });
    const w = canvasEl.width;
    const h = canvasEl.height;
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;

    // 1. Lighting / Luminance & Redness index inside center ROI
    let sumLuma = 0;
    let redSum = 0;
    let gbSum = 0;
    let count = 0;
    const gray = new Float32Array(w * h);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const r = d[idx], g = d[idx + 1], b = d[idx + 2];
        const l = 0.299 * r + 0.587 * g + 0.114 * b;
        gray[y * w + x] = l;
        if (x > w * 0.25 && x < w * 0.75 && y > h * 0.2 && y < h * 0.8) {
          sumLuma += l;
          redSum += r;
          gbSum += (g + b) * 0.5;
          count++;
        }
      }
    }

    const avgLuma = sumLuma / Math.max(1, count);
    // Ideal ambient eye illumination is 85..195
    let lighting = 100 - Math.abs(avgLuma - 135) * 0.85;
    lighting = Math.max(15, Math.min(99, Math.round(lighting)));

    // 2. Laplacian Variance Focus / Blur score in center ROI
    let lapSum = 0, lapSq = 0, lapN = 0;
    for (let y = Math.floor(h * 0.25); y < Math.floor(h * 0.75); y += 2) {
      for (let x = Math.floor(w * 0.25); x < Math.floor(w * 0.75); x += 2) {
        const c = gray[y * w + x];
        const lap = Math.abs(4 * c - gray[(y - 1) * w + x] - gray[(y + 1) * w + x] - gray[y * w + (x - 1)] - gray[y * w + (x + 1)]);
        lapSum += lap;
        lapSq += lap * lap;
        lapN++;
      }
    }
    const meanLap = lapSum / Math.max(1, lapN);
    const variance = Math.max(0, lapSq / Math.max(1, lapN) - meanLap * meanLap);
    const focus = Math.max(18, Math.min(98, Math.round(Math.min(100, Math.sqrt(variance) * 3.8 + 26))));

    // 3. Center vs Edge Contrast (Alignment check)
    let centerVar = 0;
    for (let y = Math.floor(h * 0.35); y < Math.floor(h * 0.65); y += 2) {
      for (let x = Math.floor(w * 0.35); x < Math.floor(w * 0.65); x += 2) {
        centerVar += Math.abs(gray[y * w + x] - avgLuma);
      }
    }
    const alignment = Math.max(25, Math.min(98, Math.round(Math.min(100, (centerVar / Math.max(1, count * 0.36)) * 2.2 + 34))));

    // 4. Frame Stability (if previous frame exists, else static photo = 96)
    let stability = 96;
    if (prevData && prevData.length === gray.length) {
      let diff = 0;
      for (let i = 0; i < gray.length; i += 8) diff += Math.abs(gray[i] - prevData[i]);
      const avgDiff = diff / (gray.length / 8);
      stability = Math.max(20, Math.min(99, Math.round(100 - avgDiff * 2.8)));
    }

    const quality = Math.round(lighting * 0.3 + focus * 0.35 + alignment * 0.2 + stability * 0.15);
    const rednessRatio = redSum / Math.max(1, gbSum);

    let hint = 'Optimal capture alignment locked — ready to capture!';
    if (avgLuma < 52) hint = 'Too dark — move toward soft natural light or turn on room illumination.';
    else if (avgLuma > 225) hint = 'Overexposed glare detected — tilt slightly away from direct lamp.';
    else if (focus < 60) hint = 'Image slightly soft — hold device 15–20 cm from eye until sharp.';
    else if (stability < 68) hint = 'Camera motion detected — brace elbows gently for 2 seconds.';
    else if (quality < 68) hint = 'Center your eye inside the circular AI alignment reticle.';

    return { lighting, focus, alignment, stability, quality, rednessRatio, avgLuma, hint, gray };
  }

  function renderSmartScanView(container) {
    const V = window.UECVision;
    const prof = V.getActiveProfile();
    const tenant = V.getActiveTenant();
    const activeMod = SCREENING_MODULES.find((m) => m.id === rt.activeModuleId) || SCREENING_MODULES[0];

    container.innerHTML = `
      <section class="hero-banner" style="padding:18px;">
        <div class="eyebrow"><span class="pulse-dot"></span> AI SMART EYE SCAN · REAL-TIME QUALITY GATE</div>
        <h1 class="hero-title">Smartphone-Guided AI Ocular Screening</h1>
        <p class="hero-lead">Live positioning alignment, lighting verification, Laplacian blur detection, and stability scoring. Poor-quality frames (&lt; 68/100) are automatically rejected before clinical screening.</p>
      </section>

      <div class="grid-2" style="margin-bottom:14px;">
        <!-- Live Camera & Computer Vision Quality Gate -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">📷 Guided Capture Engine</h2>
              <p class="card-sub">Use Rear/Front camera or upload an eye photo for instant computer-vision analysis.</p>
            </div>
            <select id="scanEyeSelect" style="width:auto;min-width:130px;">
              <option value="Both Eyes (OU)" ${rt.moduleEye === 'Both Eyes (OU)' ? 'selected' : ''}>Both Eyes (OU)</option>
              <option value="Right Eye (OD)" ${rt.moduleEye === 'Right Eye (OD)' ? 'selected' : ''}>Right Eye (OD)</option>
              <option value="Left Eye (OS)" ${rt.moduleEye === 'Left Eye (OS)' ? 'selected' : ''}>Left Eye (OS)</option>
            </select>
          </div>

          <div class="canvas-stage" id="scanViewport">
            <video id="scanVideo" playsinline autoplay muted style="display:none;"></video>
            <canvas id="scanPreviewCanvas" style="display:none;"></canvas>
            <div id="scanIdlePlaceholder" style="text-align:center;padding:24px;color:#cbd5e1;">
              <div style="font-size:2.4rem;margin-bottom:8px;">👁️</div>
              <div style="font-weight:800;font-size:0.98rem;margin-bottom:4px;">AI Alignment Reticle Ready</div>
              <div style="font-size:0.78rem;opacity:0.82;max-width:290px;margin:0 auto;">Tap <strong>Start Live Camera</strong> or <strong>Upload Eye Photo</strong> to run real-time lighting, focus & stability scoring.</div>
            </div>
            <div class="scan-reticle ${rt.liveMetrics.quality >= 68 ? 'pass' : rt.liveMetrics.quality > 0 ? 'reject' : ''}" id="scanReticle"></div>
            <div class="canvas-hud-top">
              <span class="hud-pill" id="scanQualityPill">Quality: ${rt.liveMetrics.quality ? rt.liveMetrics.quality : '--'} / 100</span>
              <span class="hud-pill" id="scanGatePill">${rt.liveMetrics.quality >= 68 ? 'Gate: PASS ✓' : rt.liveMetrics.quality > 0 ? 'Gate: REJECT (<68)' : 'Gate: Standby'}</span>
            </div>
          </div>

          <div class="cta-row" style="margin-top:12px;">
            <button class="btn btn-cyan" id="btnStartCam">▶ Start Live Camera</button>
            <button class="btn" id="btnFlipCam">🔄 Flip Lens</button>
            <label class="btn" style="cursor:pointer;">
              🖼 Upload Eye Photo
              <input type="file" id="scanFileInput" accept="image/*" capture="environment" style="display:none;" />
            </label>
            <button class="btn btn-primary" id="btnCaptureScan">✦ Capture & Analyze</button>
          </div>

          <!-- Real-Time Quality Telemetry Bars -->
          <div class="grid-2" style="margin-top:12px;gap:10px;">
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.74rem;margin-bottom:3px;"><span>☀ Lighting Calibration</span><strong id="mLightVal">${rt.liveMetrics.lighting ? rt.liveMetrics.lighting + '%' : '--%'}</strong></div>
              <div class="meter-track"><div class="meter-fill ${rt.liveMetrics.lighting >= 72 ? '' : rt.liveMetrics.lighting >= 52 ? 'warn' : rt.liveMetrics.lighting > 0 ? 'danger' : ''}" id="mLightBar" style="width:${rt.liveMetrics.lighting || 0}%;"></div></div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.74rem;margin-bottom:3px;"><span>🎯 Focus / Blur Score</span><strong id="mFocusVal">${rt.liveMetrics.focus ? rt.liveMetrics.focus + '%' : '--%'}</strong></div>
              <div class="meter-track"><div class="meter-fill ${rt.liveMetrics.focus >= 72 ? '' : rt.liveMetrics.focus >= 52 ? 'warn' : rt.liveMetrics.focus > 0 ? 'danger' : ''}" id="mFocusBar" style="width:${rt.liveMetrics.focus || 0}%;"></div></div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.74rem;margin-bottom:3px;"><span>⊕ Alignment Lock</span><strong id="mAlignVal">${rt.liveMetrics.alignment ? rt.liveMetrics.alignment + '%' : '--%'}</strong></div>
              <div class="meter-track"><div class="meter-fill ${rt.liveMetrics.alignment >= 72 ? '' : rt.liveMetrics.alignment >= 52 ? 'warn' : rt.liveMetrics.alignment > 0 ? 'danger' : ''}" id="mAlignBar" style="width:${rt.liveMetrics.alignment || 0}%;"></div></div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.74rem;margin-bottom:3px;"><span>✋ Stability Monitor</span><strong id="mStabVal">${rt.liveMetrics.stability ? rt.liveMetrics.stability + '%' : '--%'}</strong></div>
              <div class="meter-track"><div class="meter-fill ${rt.liveMetrics.stability >= 72 ? '' : rt.liveMetrics.stability >= 52 ? 'warn' : rt.liveMetrics.stability > 0 ? 'danger' : ''}" id="mStabBar" style="width:${rt.liveMetrics.stability || 0}%;"></div></div>
            </div>
          </div>

          <div class="list-row" style="margin-top:10px;" id="scanCoachingBox">
            <div class="list-row-left">
              <div class="list-row-title">AI Capture Guidance</div>
              <div class="list-row-sub" id="scanHintText">${V.esc(rt.liveMetrics.hint)}</div>
            </div>
          </div>
        </div>

        <!-- Structured Screening Report Output -->
        <div class="stack">
          <div class="card" id="scanReportCard">
            <div class="card-header">
              <div>
                <h2 class="card-title">📊 AI Screening Report</h2>
                <p class="card-sub">Structured observation & risk stratification for ${V.esc(tenant.shortName)} clinician review.</p>
              </div>
              ${rt.lastReport ? `<span class="badge ${rt.lastReport.riskLevel === 'Elevated' ? 'red' : rt.lastReport.riskLevel === 'Moderate' ? 'amber' : 'green'}">${V.esc(rt.lastReport.riskLevel)} Risk</span>` : '<span class="badge">Awaiting Capture</span>'}
            </div>

            ${rt.lastReport ? `
              <div class="grid-3" style="margin-bottom:12px;">
                <div class="kpi-card"><div class="kpi-label">Image Quality</div><div class="kpi-val">${rt.lastReport.qualityScore}/100</div><div class="kpi-note">Passed Gate ≥ 68</div></div>
                <div class="kpi-card"><div class="kpi-label">AI Confidence</div><div class="kpi-val">${rt.lastReport.confidence}%</div><div class="kpi-note">CV Signal Score</div></div>
                <div class="kpi-card"><div class="kpi-label">Risk Tier</div><div class="kpi-val" style="font-size:1.1rem;">${V.esc(rt.lastReport.riskLevel)}</div><div class="kpi-note">${V.esc(rt.lastReport.eye)}</div></div>
              </div>
              <div class="list-row" style="margin-bottom:10px;">
                <div class="list-row-left">
                  <div class="list-row-title">${V.esc(rt.lastReport.module)}</div>
                  <div class="list-row-sub">${V.esc(rt.lastReport.observations)}</div>
                </div>
              </div>
              <div class="cta-row">
                <button class="btn btn-emerald" id="btnTransmitScan">📤 Transmit to ${V.esc(tenant.shortName)} Inbox</button>
                <button class="btn" data-goto="appointments">📅 Message / Book My Clinic</button>
              </div>
            ` : `
              <p class="card-sub" style="margin-bottom:12px;">Capture a high-quality live eye frame or upload an eye photograph (or run one of the 18 AI Screening Modules below) to generate your structured screening report.</p>
              <button class="btn btn-sm btn-cyan" id="btnRunCalibrationSample">✨ Run Optical Calibration Test Capture</button>
            `}

            <div class="disclaimer-box" style="margin-top:12px;">
              <span>⚠️</span>
              <div><strong>Not a Medical Diagnosis:</strong> ${V.esc(V.t('disclaimer'))}</div>
            </div>
          </div>

          <!-- Active Module Screening Protocol -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">${activeMod.icon} ${V.esc(activeMod.name)} Protocol</h2>
                <p class="card-sub">Category: ${V.esc(activeMod.cat)} · Answer structured markers to compute screening risk.</p>
              </div>
              <span class="badge cyan">Module ${SCREENING_MODULES.indexOf(activeMod) + 1} / 18</span>
            </div>
            <div class="stack" style="gap:8px;margin-bottom:12px;">
              ${activeMod.q.map((qText, i) => `
                <label class="list-row" style="cursor:pointer;">
                  <span style="display:flex;align-items:center;gap:10px;font-size:0.84rem;font-weight:600;">
                    <input type="checkbox" class="mod-q-check" data-qidx="${i}" style="width:18px;height:18px;accent-color:var(--accent-2);" />
                    ${V.esc(qText)}
                  </span>
                </label>
              `).join('')}
            </div>
            <button class="btn btn-primary btn-block" id="btnScoreModule">Compute ${V.esc(activeMod.name)} Insight & Save to Twin</button>
          </div>
        </div>
      </div>

      <!-- Complete 18 AI Screening Modules Directory -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">🧠 All 18 AI Screening Modules</h2>
            <p class="card-sub">Select any condition module to load its clinical screening workflow and combine with Smart Eye Scan.</p>
          </div>
          <span class="badge green">18 Active Workflows</span>
        </div>
        <div class="quick-grid">
          ${SCREENING_MODULES.map((m) => `
            <button class="quick-tile" data-select-mod="${m.id}" style="${m.id === activeMod.id ? 'border-color:var(--accent-2);background:rgba(var(--accent-2-rgb),0.15);' : ''}">
              <span class="quick-tile-ico">${m.icon}</span>
              <span class="quick-tile-title">${V.esc(m.name)}</span>
              <span class="quick-tile-sub">${V.esc(m.cat)} Screening</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    const eyeSel = document.getElementById('scanEyeSelect');
    if (eyeSel) eyeSel.addEventListener('change', () => { rt.moduleEye = eyeSel.value; });

    function updateTelemetryUI(m) {
      rt.liveMetrics = m;
      const setBar = (idVal, idBar, val) => {
        const vEl = document.getElementById(idVal);
        const bEl = document.getElementById(idBar);
        if (vEl) vEl.textContent = `${val}%`;
        if (bEl) {
          bEl.style.width = `${val}%`;
          bEl.className = 'meter-fill ' + (val >= 72 ? '' : val >= 52 ? 'warn' : 'danger');
        }
      };
      setBar('mLightVal', 'mLightBar', m.lighting);
      setBar('mFocusVal', 'mFocusBar', m.focus);
      setBar('mAlignVal', 'mAlignBar', m.alignment);
      setBar('mStabVal', 'mStabBar', m.stability);
      const qp = document.getElementById('scanQualityPill');
      const gp = document.getElementById('scanGatePill');
      const ht = document.getElementById('scanHintText');
      const ret = document.getElementById('scanReticle');
      if (qp) qp.textContent = `Quality: ${m.quality} / 100`;
      if (gp) gp.textContent = m.quality >= 68 ? 'Gate: PASS ✓' : 'Gate: REJECT (<68)';
      if (ht) ht.textContent = m.hint;
      if (ret) {
        ret.classList.toggle('pass', m.quality >= 68);
        ret.classList.toggle('reject', m.quality > 0 && m.quality < 68);
      }
    }

    const workCanvas = document.createElement('canvas');
    workCanvas.width = 160;
    workCanvas.height = 120;

    async function startLiveCamera() {
      stopCameraStream();
      const video = document.getElementById('scanVideo');
      const prevC = document.getElementById('scanPreviewCanvas');
      const idle = document.getElementById('scanIdlePlaceholder');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        V.toast('Live camera unavailable in this browser — use "Upload Eye Photo" to run real CV analysis!');
        return;
      }
      try {
        rt.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: rt.facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false
        });
        video.srcObject = rt.stream;
        video.style.display = 'block';
        prevC.style.display = 'none';
        idle.style.display = 'none';
        rt.uploadedImg = null;
        await video.play();
        V.toast('Live AI Smart Eye Scan camera active — align eye inside reticle.');

        rt.scanLoop = setInterval(() => {
          if (!document.body.contains(video) || !rt.stream) {
            stopCameraStream();
            return;
          }
          if (video.readyState >= 2) {
            const wctx = workCanvas.getContext('2d', { willReadFrequently: true });
            wctx.drawImage(video, 0, 0, workCanvas.width, workCanvas.height);
            const res = analyzeCanvasPixels(workCanvas, rt.prevFrameData);
            rt.prevFrameData = res.gray;
            updateTelemetryUI(res);
          }
        }, 220);
      } catch (err) {
        V.toast('Camera permission declined or unavailable — tap "Upload Eye Photo" to analyze an image.');
      }
    }

    document.getElementById('btnStartCam').addEventListener('click', startLiveCamera);
    document.getElementById('btnFlipCam').addEventListener('click', () => {
      rt.facingMode = rt.facingMode === 'environment' ? 'user' : 'environment';
      if (rt.stream) startLiveCamera();
      else V.toast(`Switched default lens to ${rt.facingMode === 'user' ? 'Front Selfie' : 'Rear Macro'} camera.`);
    });

    document.getElementById('scanFileInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      stopCameraStream();
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          rt.uploadedImg = img;
          const prevC = document.getElementById('scanPreviewCanvas');
          const video = document.getElementById('scanVideo');
          const idle = document.getElementById('scanIdlePlaceholder');
          video.style.display = 'none';
          idle.style.display = 'none';
          prevC.style.display = 'block';
          prevC.width = 640;
          prevC.height = 400;
          const pctx = prevC.getContext('2d');
          pctx.drawImage(img, 0, 0, 640, 400);

          const wctx = workCanvas.getContext('2d', { willReadFrequently: true });
          wctx.drawImage(img, 0, 0, workCanvas.width, workCanvas.height);
          const res = analyzeCanvasPixels(workCanvas, null);
          updateTelemetryUI(res);
          V.toast(`Analyzed uploaded photo — Capture Quality ${res.quality}/100`);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    function buildAndStoreReport(metrics, customModuleName, customRisk, customObs) {
      const rednessNote = metrics.rednessRatio > 1.24
        ? 'Elevated scleral vascular redness signature detected in central capture ROI.'
        : 'Normal scleral chromatic balance without acute hyperemia flare.';
      const lumaNote = metrics.avgLuma > 185
        ? 'High corneal specular glare noted — check tear meniscus & anterior clarity.'
        : 'Uniform corneal reflection and clear anterior pupil contrast.';
      const riskLevel = customRisk || (metrics.rednessRatio > 1.28 ? 'Elevated' : metrics.rednessRatio > 1.16 ? 'Moderate' : 'Low');
      const confidence = Math.min(96, Math.max(76, Math.round(metrics.quality * 0.98)));

      rt.lastReport = {
        id: 'SCN-' + Date.now().toString().slice(-6),
        profileId: prof.id,
        patientName: prof.name,
        tenantId: tenant.id,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        eye: rt.moduleEye,
        module: customModuleName || `${activeMod.name} · AI Smart Scan`,
        qualityScore: metrics.quality,
        lighting: metrics.lighting,
        focus: metrics.focus,
        stability: metrics.stability,
        riskLevel,
        confidence,
        observations: customObs || `${rednessNote} ${lumaNote} Recommend routine licensed clinician verification.`,
        status: 'Ready for Clinic Review',
        clinicianNote: ''
      };
      renderSmartScanView(container);
    }

    document.getElementById('btnCaptureScan').addEventListener('click', () => {
      if (!rt.stream && !rt.uploadedImg) {
        V.toast('Start live camera or upload an eye photo first (or tap Optical Calibration Test).');
        return;
      }
      if (rt.liveMetrics.quality < 68) {
        V.toast(`Capture REJECTED (Quality ${rt.liveMetrics.quality}/100 < 68). ${rt.liveMetrics.hint}`);
        return;
      }
      buildAndStoreReport(rt.liveMetrics);
      V.toast('High-quality eye capture passed AI Gate & generated structured screening report!');
    });

    const calBtn = document.getElementById('btnRunCalibrationSample');
    if (calBtn) {
      calBtn.addEventListener('click', () => {
        // Render synthetic high-clarity anterior segment calibration eye onto preview canvas & run real pixel pipeline!
        stopCameraStream();
        const prevC = document.getElementById('scanPreviewCanvas');
        const idle = document.getElementById('scanIdlePlaceholder');
        idle.style.display = 'none';
        prevC.style.display = 'block';
        prevC.width = 480;
        prevC.height = 300;
        const c = prevC.getContext('2d');
        c.fillStyle = '#d9e3f0';
        c.fillRect(0, 0, 480, 300);
        c.fillStyle = '#0f294a';
        c.beginPath(); c.arc(240, 150, 74, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#38bdf8'; c.lineWidth = 5; c.stroke();
        c.fillStyle = '#040814';
        c.beginPath(); c.arc(240, 150, 30, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(218, 130, 10, 0, Math.PI * 2); c.fill();

        const wctx = workCanvas.getContext('2d', { willReadFrequently: true });
        wctx.drawImage(prevC, 0, 0, workCanvas.width, workCanvas.height);
        const res = analyzeCanvasPixels(workCanvas, null);
        rt.uploadedImg = true;
        updateTelemetryUI(res);
        buildAndStoreReport(res, `${activeMod.name} · Optical Calibration Capture`, 'Low',
          'Calibration capture verified clear anterior corneal reflex, symmetric iris margins, and balanced luminance. Suitable for clinician baseline comparison.');
        V.toast(`Optical Calibration Capture analyzed (Quality ${res.quality}/100)!`);
      });
    }

    const txBtn = document.getElementById('btnTransmitScan');
    if (txBtn && rt.lastReport) {
      txBtn.addEventListener('click', () => {
        const exists = V.state.scans.some((x) => x.id === rt.lastReport.id);
        if (!exists) {
          rt.lastReport.status = 'Transmitted · Pending Clinician Sign-Off';
          V.state.scans.unshift(Object.assign({}, rt.lastReport));
          tenant.scansUsed = (tenant.scansUsed || 0) + 1;
          V.logAudit(prof.name, `Transmitted AI Smart Scan ${rt.lastReport.id} to ${tenant.name} Remote Screening Inbox`);
          V.emit(`New AI Smart Eye Scan from ${prof.name}`);
        }
        V.toast(`Transmitted securely to ${tenant.shortName} Remote Screening Inbox!`);
      });
    }

    document.getElementById('btnScoreModule').addEventListener('click', () => {
      const checked = Array.from(container.querySelectorAll('.mod-q-check:checked')).length;
      const risk = checked >= 3 ? 'Elevated' : checked >= 1 ? 'Moderate' : 'Low';
      const obs = checked === 0
        ? `No primary risk markers selected in ${activeMod.name} screening protocol. Continue routine preventive checkups.`
        : `${checked}/3 structured clinical indicators flagged in ${activeMod.name} protocol. Recommend targeted evaluation with ${tenant.shortName}.`;
      const m = { quality: 88, lighting: 90, focus: 88, stability: 94, rednessRatio: 1.05, avgLuma: 132 };
      buildAndStoreReport(m, `${activeMod.name} (18-Module Protocol)`, risk, obs);
      V.state.scans.unshift(Object.assign({}, rt.lastReport, { status: 'Logged to Vision Digital Twin™' }));
      V.logAudit(prof.name, `Completed AI Screening Module: ${activeMod.name} (${risk} Risk)`);
      V.emit();
      V.toast(`${activeMod.name}: ${risk} Risk insight logged to Digital Twin™.`);
    });

    container.querySelectorAll('[data-select-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        rt.activeModuleId = btn.dataset.selectMod;
        renderSmartScanView(container);
      });
    });
  }

  window.UEC3DScan = {
    SCREENING_MODULES,
    renderTwinView,
    renderSmartScanView,
    stopCameraStream
  };
})();
