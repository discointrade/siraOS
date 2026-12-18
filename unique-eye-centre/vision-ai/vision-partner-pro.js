/* ==========================================================================
   UNIQUE EYE AI — PARTNER CLINIC PRO (SUBSCRIBED 3RD-PARTY CLINICS EDITION)
   Strictly Tenant-Isolated White-Label Workspace for Independent Opticians,
   Optometrists & Subscribed Eye Hospitals worldwide.
   Zero Exposure of Unique Eye Centre's Internal Patients, Staff or Financials.
   ========================================================================== */

(function () {
  'use strict';

  const pRt = {
    billing: 'monthly',
    planId: 'clinic',
    teleStream: null,
    consultNote: ''
  };

  /* ------------------------------------------------------------------------
     1. PARTNER CLINIC COMMAND DASHBOARD & PATIENT INVITE QR POSTER
     ------------------------------------------------------------------------ */
  function renderPartnerDashboardView(container) {
    const V = window.UECVision;
    const tenant = V.getActiveTenant();
    const partners = V.getPartnerTenants();
    const profiles = V.getScopedProfiles();
    const scans = V.getScopedScans();
    const pendingScans = scans.filter((s) => !s.status.includes('Reviewed')).length;
    const triage = V.getScopedTriage();
    const appts = V.getScopedAppointments();
    const plan = V.SAAS_PLANS.find((p) => p.id === tenant.planId) || V.SAAS_PLANS[1];
    const quotaPct = Math.min(100, Math.round(((tenant.scansUsed || 0) / (plan.scanQuota || 500)) * 100));

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> SUBSCRIBED PARTNER CLINIC PRO · POWERED BY UNIQUE EYE AI</div>
        <h1 class="hero-title">${V.esc(tenant.name)}</h1>
        <p class="hero-lead">
          Lead Clinician: <strong>${V.esc(tenant.md)}</strong> · ${V.esc(tenant.city)} ·
          Plan: <strong>${V.esc(plan.name)}</strong> (${V.esc(tenant.planStatus)}) ·
          Isolated Tenant Workspace — zero shared data with other clinics.
        </p>
        <div class="cta-row">
          <button class="btn btn-primary" data-goto="p_inbox">📷 My Clinic Screening Inbox (${pendingScans + triage.length})</button>
          <button class="btn btn-cyan" data-goto="p_doctor">🩺 My Patient EHR &amp; Telemed (${profiles.length})</button>
          <button class="btn btn-emerald" data-goto="p_brand">🎨 Customize Clinic Brand</button>
          <button class="btn" data-goto="p_subscription">🚀 Onboard New Clinic / Upgrade</button>
        </div>
      </section>

      <!-- Partner Workspace Switcher (Strictly Partner Tenants Only — Never Flagship HQ) -->
      <div class="card" style="margin-bottom:14px;">
        <div class="card-header" style="margin-bottom:10px;">
          <div>
            <h2 class="card-title">🔐 Partner Clinic License Login / Switcher</h2>
            <p class="card-sub">Sign into any subscribed 3rd-party clinic using its License Invite Code (e.g. <code>CLV-4021</code> or <code>LUM-7719</code>) or register your practice below.</p>
          </div>
          <button class="btn btn-sm btn-primary" data-goto="p_subscription">+ Subscribe New Clinic</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <input type="text" id="partnerLoginCode" placeholder="Enter Partner Clinic Code (e.g., CLV-4021)" style="flex:1;min-width:min(100%, 200px);" />
          <button class="btn btn-cyan btn-sm" id="btnPartnerCodeLogin">Unlock Clinic Workspace</button>
        </div>
        <div class="tab-bar" style="margin-bottom:0;">
          ${partners.map((tn) => `
            <button class="pill-btn ${tn.id === tenant.id ? 'active' : ''}" data-switch-partner="${V.esc(tn.id)}">
              <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${V.esc(tn.accent)};margin-right:5px;"></span>
              ${V.esc(tn.shortName)} (${V.esc(tn.inviteCode)})
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Tenant-Scoped KPI Ribbon -->
      <div class="grid-4" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">My Linked Patients</div><div class="kpi-val" style="color:#38bdf8;">${profiles.length}</div><div class="kpi-note">Paired via ${V.esc(tenant.inviteCode)}</div></div>
        <div class="kpi-card"><div class="kpi-label">Pending Remote Scans</div><div class="kpi-val" style="color:${pendingScans ? '#fbbf24' : '#34d399'};">${pendingScans}</div><div class="kpi-note">${scans.length} total tenant scans</div></div>
        <div class="kpi-card"><div class="kpi-label">Upcoming Visits</div><div class="kpi-val" style="color:#34d399;">${appts.length}</div><div class="kpi-note">${tenant.branches || 1} active branch(es)</div></div>
        <div class="kpi-card"><div class="kpi-label">Monthly AI Scan Quota</div><div class="kpi-val" style="color:#a78bfa;">${tenant.scansUsed || 0} / ${plan.scanQuota}</div><div class="kpi-note">${quotaPct}% of ${V.esc(plan.name)}</div></div>
      </div>

      <!-- Branded Patient Pairing QR Poster + Quota & License Summary -->
      <div class="grid-2">
        <div class="card" style="border-color:rgba(var(--accent-rgb),0.45);">
          <div class="card-header">
            <div>
              <h2 class="card-title">📲 Patient App Pairing Poster (${V.esc(tenant.inviteCode)})</h2>
              <p class="card-sub">Display this QR at your reception desk! When patients install <strong>Unique Eye Care — Patient AI</strong> and enter <code>${V.esc(tenant.inviteCode)}</code>, their AI scans, Eye Lab results &amp; bookings route exclusively to <strong>${V.esc(tenant.shortName)}</strong>.</p>
            </div>
            <span class="badge green">White-Label Active</span>
          </div>
          <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:14px;">
            <div style="background:#fff;padding:10px;border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,0.3);flex-shrink:0;">
              <canvas id="partnerQrCanvas" width="136" height="136" style="display:block;border-radius:6px;"></canvas>
            </div>
            <div style="flex:1;min-width:190px;display:grid;gap:7px;">
              <div style="font-size:0.74rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);font-weight:800;">YOUR PATIENT INVITE CODE</div>
              <div style="font-size:1.75rem;font-weight:900;font-family:var(--font-mono);letter-spacing:0.06em;color:#34d399;">${V.esc(tenant.inviteCode)}</div>
              <div class="card-sub">License: <strong>${V.esc(tenant.licenseNo || 'Verified')}</strong> · Hotline: <strong>${V.esc(tenant.phone)}</strong></div>
              <div class="cta-row">
                <button class="btn btn-sm btn-cyan" id="btnCopyPartnerCode">📋 Copy Invite Code</button>
                <a class="btn btn-sm btn-emerald" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Download the Unique Eye Care — Patient AI app (https://discointrade.github.io/siraOS/unique-eye-centre/vision-ai/download) and connect to ' + tenant.name + ' using our Clinic Invite Code: ' + tenant.inviteCode)}">💬 Share on WhatsApp</a>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">📊 Subscription Health &amp; Tenant Isolation</h2><span class="badge cyan">${V.esc(plan.name)}</span></div>
          <div class="stack" style="gap:10px;margin-bottom:12px;">
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;">
                <span>AI Smart Scan Monthly Quota</span><strong>${tenant.scansUsed || 0} / ${plan.scanQuota} scans</strong>
              </div>
              <div class="meter-track"><div class="meter-fill" style="width:${Math.max(4, quotaPct)}%;"></div></div>
            </div>
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">Strict Data Isolation Verified</div><div class="list-row-sub">Your patient records, optical stock, and revenue are 100% isolated under tenant ID <code>${V.esc(tenant.id)}</code>.</div></div><span class="badge green">Private</span></div>
            <div class="list-row"><div class="list-row-left"><div class="list-row-title">Clinician Staff Seats</div><div class="list-row-sub">${(tenant.staff || []).length} / ${plan.seatLimit} seats active · ${tenant.branches || 1} / ${plan.branchLimit} branch(es)</div></div><button class="btn btn-sm" data-goto="p_brand">Manage</button></div>
          </div>
        </div>
      </div>
    `;

    V.drawDeterministicQR(document.getElementById('partnerQrCanvas'), `UEC-CLINIC|${tenant.inviteCode}|${tenant.name}`, '#040b1d', '#ffffff');

    document.getElementById('btnPartnerCodeLogin').addEventListener('click', () => {
      const code = document.getElementById('partnerLoginCode').value.trim();
      const found = V.joinClinicByCode(code);
      if (found) V.toast(`✓ Unlocked partner workspace: ${found.name} (${found.inviteCode})!`);
      else V.toast('Partner license code not found (Note: Unique Eye HQ uses the separate Clinic OS app). Try CLV-4021 or LUM-7719.');
    });
    container.querySelectorAll('[data-switch-partner]').forEach((b) => {
      b.addEventListener('click', () => {
        V.state.activePartnerTenantId = b.dataset.switchPartner;
        V.state.activeTenantId = b.dataset.switchPartner;
        V.toast(`Switched Partner Pro workspace to ${V.getActiveTenant().name}`);
        V.emit();
      });
    });
    document.getElementById('btnCopyPartnerCode').addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(tenant.inviteCode).then(() => V.toast(`Copied Invite Code ${tenant.inviteCode}!`));
      } else {
        V.toast(`Invite Code: ${tenant.inviteCode}`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. PARTNER TENANT-SCOPED REMOTE SCREENING INBOX & TRIAGE QUEUE
     ------------------------------------------------------------------------ */
  function renderPartnerInboxView(container) {
    const V = window.UECVision;
    const tenant = V.getActiveTenant();
    const scans = V.getScopedScans();
    const triage = V.getScopedTriage();

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> ${V.esc(tenant.shortName.toUpperCase())} · REMOTE SCREENING &amp; TRIAGE INBOX</div>
        <h1 class="hero-title">Patients Linked to Code ${V.esc(tenant.inviteCode)}</h1>
        <p class="hero-lead">Only scans and emergency alerts sent by patients paired with <strong>${V.esc(tenant.name)}</strong> appear here. Sign off screenings to push your clinical guidance directly to their Patient AI app.</p>
      </section>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h2 class="card-title">📷 Remote AI Smart Eye Scans (${scans.length})</h2><span class="badge cyan">Tenant Scoped</span></div>
          <div class="stack" style="gap:10px;">
            ${scans.length ? scans.map((s) => `
              <div class="list-row" style="flex-direction:column;align-items:stretch;gap:8px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <div>
                    <div class="list-row-title">${V.esc(s.patientName)} — ${V.esc(s.module)}</div>
                    <div class="list-row-sub">${V.esc(s.date)} · Quality ${s.qualityScore}/100 · Risk: <strong>${V.esc(s.riskLevel)}</strong></div>
                  </div>
                  <span class="badge ${s.status.includes('Reviewed') ? 'green' : 'amber'}">${V.esc(s.status)}</span>
                </div>
                <div class="list-row-sub">${V.esc(s.observations)}</div>
                ${s.clinicianNote ? `<div class="list-row-sub" style="color:#34d399;font-weight:700;">Clinician Note: ${V.esc(s.clinicianNote)}</div>` : ''}
                ${!s.status.includes('Reviewed') ? `
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <input type="text" id="pnote-${V.esc(s.id)}" placeholder="Write branded recommendation from ${V.esc(tenant.md)}..." style="flex:1;min-width:170px;" />
                    <button class="btn btn-sm btn-emerald" data-p-sign="${V.esc(s.id)}">✓ Sign-Off &amp; Sync</button>
                  </div>
                ` : ''}
              </div>
            `).join('') : `<div class="list-row"><div class="list-row-left"><div class="list-row-sub">No remote scans yet. Share Invite Code <code>${V.esc(tenant.inviteCode)}</code> with your patients!</div></div></div>`}
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">🚨 Tenant Priority Triage Queue (${triage.length})</h2></div>
          <div class="stack" style="gap:10px;">
            ${triage.length ? triage.map((q) => `
              <div class="list-row" style="flex-direction:column;align-items:stretch;gap:8px;">
                <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <div class="list-row-title">${V.esc(q.patientName)} · <span class="badge ${V.esc(q.severity)}">${V.esc(q.level)}</span></div>
                  <span class="badge ${q.status.includes('Acknowledged') ? 'green' : 'amber'}">${V.esc(q.status)}</span>
                </div>
                <div class="list-row-sub">${V.esc(q.summary)}</div>
                <button class="btn btn-sm btn-cyan" data-p-ack="${V.esc(q.id)}">${q.status.includes('Acknowledged') ? '✓ Handled' : '✓ Acknowledge & Call Patient'}</button>
              </div>
            `).join('') : `<div class="list-row"><div class="list-row-left"><div class="list-row-sub">No active triage alerts for ${V.esc(tenant.shortName)}.</div></div></div>`}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-p-sign]').forEach((b) => {
      b.addEventListener('click', () => {
        const sc = V.state.scans.find((x) => x.id === b.dataset.pSign);
        if (!sc) return;
        const n = document.getElementById('pnote-' + sc.id);
        sc.status = `Reviewed by ${tenant.md}`;
        sc.clinicianNote = (n && n.value.trim()) || `Reviewed by ${tenant.md} (${tenant.name}) — follow your optical care schedule.`;
        V.logAudit(tenant.md, `Partner signed off scan ${sc.id} (${tenant.shortName})`);
        V.toast(`✓ Signed off scan ${sc.id} & synced to patient!`);
        V.emit(`Signed off by ${tenant.md}`);
      });
    });

    container.querySelectorAll('[data-p-ack]').forEach((b) => {
      b.addEventListener('click', () => {
        const q = V.state.triageQueue.find((x) => x.id === b.dataset.pAck);
        if (q) {
          q.status = `Acknowledged by ${tenant.md}`;
          V.toast(`Triage alert ${q.id} acknowledged!`);
          V.emit();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. PARTNER OPTOMETRIST / DOCTOR EHR, ADD PATIENT & BRANDED e-Rx
     ------------------------------------------------------------------------ */
  function renderPartnerDoctorView(container) {
    const V = window.UECVision;
    const tenant = V.getActiveTenant();
    const profiles = V.getScopedProfiles();
    const prof = profiles.length ? V.getActiveProfile() : null;
    const msgs = V.getScopedMessages();

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> ${V.esc(tenant.shortName.toUpperCase())} · CLINICIAN EHR &amp; TELEMEDICINE</div>
        <h1 class="hero-title">Partner Patient Charts, AI Briefs &amp; Branded e-Rx</h1>
        <p class="hero-lead">Attending: <strong>${V.esc(tenant.md)}</strong> · Register clinic patients, inspect linked AI Vision Digital Twins, run HD video consultations, and issue signed e-Prescriptions.</p>
      </section>

      <div class="grid-2" style="margin-bottom:14px;">
        <div class="card">
          <div class="card-header"><h2 class="card-title">👥 ${V.esc(tenant.shortName)} Patients (${profiles.length})</h2></div>
          <div class="tab-bar" style="margin-bottom:12px;">
            ${profiles.length ? profiles.map((p) => `
              <button class="pill-btn ${prof && p.id === prof.id ? 'active' : ''}" data-pdoc-prof="${V.esc(p.id)}">${V.esc(p.name)} (${V.esc(p.visionPassId || p.age + 'y')})</button>
            `).join('') : '<span class="card-sub">No patients registered yet under this clinic — add your first patient on the right!</span>'}
          </div>
          ${prof ? `
            <div class="stack" style="gap:7px;">
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">${V.esc(prof.name)} · ${prof.age}y · ${V.esc(prof.gender)} · Blood ${V.esc(prof.bloodGroup)}</div><div class="list-row-sub">Vision Pass: <strong>${V.esc(prof.visionPassId)}</strong> · Allergies: <strong>${V.esc((prof.allergies || ['None']).join(', '))}</strong></div></div><span class="badge cyan">Twin ${prof.twinScore}</span></div>
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">Current Optical Rx</div><div class="list-row-sub">OD ${V.esc(prof.rx.glasses.odSph)} / OS ${V.esc(prof.rx.glasses.osSph)} · ${V.esc(prof.rx.glasses.lensType)}</div></div></div>
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">Active Medications</div><div class="list-row-sub">${prof.medications.map((m) => m.name + ' (' + m.dose + ')').join('; ') || 'No active drops recorded'}</div></div></div>
            </div>
          ` : ''}
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">➕ Register New Patient to ${V.esc(tenant.shortName)}</h2></div>
          <div class="grid-2" style="gap:8px;margin-bottom:8px;">
            <input type="text" id="pNewPatName" placeholder="Patient Full Name *" />
            <input type="number" id="pNewPatAge" placeholder="Age (e.g., 35)" />
            <input type="tel" id="pNewPatPhone" placeholder="Mobile / WhatsApp" />
            <input type="text" id="pNewPatAllergy" placeholder="Allergies (or None)" />
          </div>
          <button class="btn btn-primary btn-sm btn-block" id="btnPartnerAddPat">+ Create Digital Vision Twin under ${V.esc(tenant.inviteCode)}</button>
        </div>
      </div>

      ${prof ? `
        <div class="grid-2">
          <div class="card">
            <div class="card-header"><h2 class="card-title">📝 Issue Branded e-Rx &amp; Optical Update</h2><span class="badge green">Syncs to Patient App</span></div>
            <div class="grid-2" style="gap:8px;margin-bottom:8px;">
              <input type="text" id="pErxDrug" placeholder="Eye Drop / Drug Name" />
              <input type="text" id="pErxDose" placeholder="Dosing Instructions" />
            </div>
            <button class="btn btn-emerald btn-sm btn-block" id="btnPIssueErx" style="margin-bottom:12px;">✓ Sign &amp; Send e-Rx as ${V.esc(tenant.md)}</button>
            <div class="grid-3" style="gap:8px;margin-bottom:8px;">
              <input type="text" id="pOdSph" value="${V.esc(prof.rx.glasses.odSph)}" placeholder="OD SPH" />
              <input type="text" id="pOsSph" value="${V.esc(prof.rx.glasses.osSph)}" placeholder="OS SPH" />
              <input type="text" id="pLens" value="${V.esc(prof.rx.glasses.lensType)}" placeholder="Lens Type" />
            </div>
            <button class="btn btn-cyan btn-sm btn-block" id="btnPUpdateRx">Update Patient Optical Rx</button>
          </div>

          <div class="card">
            <div class="card-header"><h2 class="card-title">💬 Branded Telemedicine Chat (${V.esc(tenant.shortName)})</h2></div>
            <div class="chat-box" style="margin-bottom:10px;">
              ${msgs.map((m) => `
                <div class="chat-msg ${m.sender === 'doctor' ? 'user' : 'ai'}">
                  <div class="msg-meta">${V.esc(m.name)} · ${V.esc(m.time)}</div>
                  <div>${V.esc(m.text)}</div>
                </div>
              `).join('')}
            </div>
            <div style="display:flex;gap:8px;">
              <input type="text" id="pTeleIn" placeholder="Message ${V.esc(prof.name)}..." />
              <button class="btn btn-primary" id="btnPSendTele">Send</button>
            </div>
          </div>
        </div>
      ` : ''}
    `;

    container.querySelectorAll('[data-pdoc-prof]').forEach((b) => {
      b.addEventListener('click', () => { V.state.activeProfileId = b.dataset.pdocProf; V.emit(); });
    });

    document.getElementById('btnPartnerAddPat').addEventListener('click', () => {
      const name = document.getElementById('pNewPatName').value.trim();
      if (!name) { V.toast('Enter patient full name.'); return; }
      V.addFamilyMember({
        name,
        age: document.getElementById('pNewPatAge').value || 34,
        phone: document.getElementById('pNewPatPhone').value,
        allergies: document.getElementById('pNewPatAllergy').value || 'None Known',
        relation: `Patient (${tenant.shortName})`
      }, tenant.id);
      V.toast(`✓ Registered ${name} exclusively under ${tenant.shortName}!`);
    });

    if (prof) {
      document.getElementById('btnPIssueErx').addEventListener('click', () => {
        const d = document.getElementById('pErxDrug').value.trim();
        const s = document.getElementById('pErxDose').value.trim();
        if (!d || !s) { V.toast('Enter medication and dosing.'); return; }
        prof.medications.unshift({ id: 'perx-' + Date.now().toString(36), name: `${d} (${tenant.shortName} e-Rx)`, dose: s, refillDays: 30, morning: false, afternoon: false, evening: false });
        V.toast(`✓ Signed e-Rx sent to ${prof.name}!`);
        V.emit(`New e-Rx from ${tenant.shortName}`);
      });
      document.getElementById('btnPUpdateRx').addEventListener('click', () => {
        prof.rx.glasses.odSph = document.getElementById('pOdSph').value.trim() || prof.rx.glasses.odSph;
        prof.rx.glasses.osSph = document.getElementById('pOsSph').value.trim() || prof.rx.glasses.osSph;
        prof.rx.glasses.lensType = document.getElementById('pLens').value.trim() || prof.rx.glasses.lensType;
        V.toast(`✓ Updated Optical Rx for ${prof.name}!`);
        V.emit();
      });
      document.getElementById('btnPSendTele').addEventListener('click', () => {
        const txt = document.getElementById('pTeleIn').value.trim();
        if (!txt) return;
        V.state.telemedMessages.push({ tenantId: tenant.id, profileId: prof.id, sender: 'doctor', name: tenant.md, time: 'Just now', text: txt });
        V.emit(`Message from ${tenant.md}`);
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. PARTNER OPTICAL DISPENSING, APPOINTMENTS & STOCK
     ------------------------------------------------------------------------ */
  function renderPartnerOpticalView(container) {
    const V = window.UECVision;
    const tenant = V.getActiveTenant();
    const appts = V.getScopedAppointments();
    tenant.opticalStock = tenant.opticalStock || [];

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> ${V.esc(tenant.shortName.toUpperCase())} · APPOINTMENTS &amp; OPTICAL DISPENSING</div>
        <h1 class="hero-title">Clinic Schedule &amp; Optical Boutique Inventory</h1>
        <p class="hero-lead">Manage your practice’s patient bookings, spectacle frames, contact lenses, and dispensing stock independently.</p>
      </section>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h2 class="card-title">📅 ${V.esc(tenant.shortName)} Appointments (${appts.length})</h2></div>
          <div class="stack" style="gap:8px;margin-bottom:12px;">
            ${appts.length ? appts.map((a) => `
              <div class="list-row">
                <div class="list-row-left">
                  <div class="list-row-title">${V.esc(a.patientName)} — ${V.esc(a.type)}</div>
                  <div class="list-row-sub">${V.esc(a.date)} · ${V.esc(a.time)} · ${V.esc(a.branch)}</div>
                </div>
                <span class="badge green">${V.esc(a.status)}</span>
              </div>
            `).join('') : '<div class="card-sub">No appointments booked yet.</div>'}
          </div>
          <div class="grid-2" style="gap:8px;margin-bottom:8px;">
            <input type="text" id="pAptName" placeholder="Patient Name" />
            <input type="text" id="pAptType" placeholder="Refraction / Frame Fitting" />
          </div>
          <button class="btn btn-cyan btn-sm btn-block" id="btnPAddApt">+ Schedule Clinic Visit</button>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">👓 Optical Frame &amp; Lens Stock (${tenant.opticalStock.length})</h2></div>
          <div class="stack" style="gap:8px;margin-bottom:12px;">
            ${tenant.opticalStock.map((it) => `
              <div class="list-row">
                <div class="list-row-left">
                  <div class="list-row-title">${V.esc(it.item)}</div>
                  <div class="list-row-sub">${V.formatMoney(it.priceNgn)} · In Stock: <strong>${it.stock}</strong></div>
                </div>
                <div style="display:flex;gap:5px;">
                  <button class="btn btn-sm" data-popt-adj="${V.esc(it.id)}" data-delta="-1">−</button>
                  <button class="btn btn-sm btn-cyan" data-popt-adj="${V.esc(it.id)}" data-delta="1">+</button>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="grid-2" style="gap:8px;margin-bottom:8px;">
            <input type="text" id="pOptItem" placeholder="Add Frame / Lens / Drop SKU" />
            <input type="number" id="pOptPrice" placeholder="Price (NGN)" />
          </div>
          <button class="btn btn-emerald btn-sm btn-block" id="btnPAddOpt">+ Add to My Optical Inventory</button>
        </div>
      </div>
    `;

    document.getElementById('btnPAddApt').addEventListener('click', () => {
      const n = document.getElementById('pAptName').value.trim();
      if (!n) { V.toast('Enter patient name.'); return; }
      V.state.appointments.unshift({
        id: 'PAPT-' + Math.floor(100 + Math.random() * 899),
        tenantId: tenant.id,
        patientName: n,
        type: document.getElementById('pAptType').value.trim() || 'Optical Refraction & Checkup',
        branch: tenant.city.split(',')[0],
        date: new Date().toISOString().slice(0, 10),
        time: '10:30 AM',
        clinician: tenant.md,
        status: 'Confirmed'
      });
      V.toast(`Scheduled visit for ${n}!`);
      V.emit();
    });

    container.querySelectorAll('[data-popt-adj]').forEach((b) => {
      b.addEventListener('click', () => {
        const it = tenant.opticalStock.find((x) => x.id === b.dataset.poptAdj);
        if (it) { it.stock = Math.max(0, it.stock + Number(b.dataset.delta)); V.emit(); }
      });
    });

    document.getElementById('btnPAddOpt').addEventListener('click', () => {
      const name = document.getElementById('pOptItem').value.trim();
      if (!name) { V.toast('Enter optical item name.'); return; }
      tenant.opticalStock.unshift({ id: 'OPT-' + Date.now().toString(36), item: name, stock: 10, priceNgn: Number(document.getElementById('pOptPrice').value) || 35000 });
      V.toast(`Added "${name}" to ${tenant.shortName} stock!`);
      V.emit();
    });
  }

  /* ------------------------------------------------------------------------
     5. WHITE-LABEL BRAND STUDIO, STAFF SEATS & KEELER WHOLESALE SUPPLY
     ------------------------------------------------------------------------ */
  function renderPartnerBrandView(container) {
    const V = window.UECVision;
    const tenant = V.getActiveTenant();
    const plan = V.SAAS_PLANS.find((p) => p.id === tenant.planId) || V.SAAS_PLANS[1];
    tenant.staff = tenant.staff || [];

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> WHITE-LABEL STUDIO · STAFF SEATS &amp; KEELER WHOLESALE HUB</div>
        <h1 class="hero-title">Brand Your Practice &amp; Order Genuine OEM Instruments</h1>
        <p class="hero-lead">Customize your clinic’s live theme colors, manage optometrist seats, and place wholesale orders directly with <strong>Unique Eye Centre Limited</strong> (Authorized Keeler UK Distributor).</p>
      </section>

      <div class="grid-2" style="margin-bottom:14px;">
        <div class="card">
          <div class="card-header"><h2 class="card-title">🎨 Live White-Label Clinic Branding</h2><span class="badge cyan">Instant Theme</span></div>
          <div class="stack" style="gap:9px;margin-bottom:12px;">
            <div class="field"><label>Clinic Display Name</label><input type="text" id="brName" value="${V.esc(tenant.name)}" /></div>
            <div class="field"><label>Clinical Tagline</label><input type="text" id="brTag" value="${V.esc(tenant.tagline)}" /></div>
            <div class="grid-2" style="gap:8px;">
              <div class="field"><label>Hotline / WhatsApp</label><input type="tel" id="brPhone" value="${V.esc(tenant.phone)}" /></div>
              <div class="field"><label>City &amp; Location</label><input type="text" id="brCity" value="${V.esc(tenant.city)}" /></div>
            </div>
            <div class="grid-2" style="gap:8px;">
              <div class="field"><label>Primary Brand Accent</label><input type="color" id="brAcc1" value="${V.esc(tenant.accent || '#0d9488')}" style="height:40px;padding:3px;" /></div>
              <div class="field"><label>Secondary AI Accent</label><input type="color" id="brAcc2" value="${V.esc(tenant.accent2 || '#0ea5e9')}" style="height:40px;padding:3px;" /></div>
            </div>
          </div>
          <button class="btn btn-primary btn-block" id="btnSavePartnerBrand">💾 Apply White-Label Branding Live</button>
        </div>

        <div class="stack">
          <div class="card">
            <div class="card-header"><h2 class="card-title">👥 Staff Seats (${tenant.staff.length} / ${plan.seatLimit})</h2></div>
            <div class="stack" style="gap:7px;margin-bottom:10px;">
              ${tenant.staff.map((st) => `
                <div class="list-row"><div class="list-row-left"><div class="list-row-title">${V.esc(st.name)}</div><div class="list-row-sub">${V.esc(st.role)} · ${V.esc(st.branch)}</div></div><span class="badge green">${V.esc(st.status)}</span></div>
              `).join('')}
            </div>
            <div class="grid-2" style="gap:8px;margin-bottom:8px;">
              <input type="text" id="pStName" placeholder="Staff Name (e.g., Dr. Adaora)" />
              <input type="text" id="pStRole" placeholder="Role (Optometrist / Optician)" />
            </div>
            <button class="btn btn-cyan btn-sm btn-block" id="btnPAddStaff">+ Add Staff Seat</button>
          </div>

          <div class="card" style="border-color:rgba(212,30,40,0.38);">
            <div class="card-header"><h2 class="card-title">📦 Wholesale Ophthalmic Equipment Supply</h2><span class="badge red">Keeler UK OEM</span></div>
            <p class="card-sub" style="margin-bottom:10px;">Partner clinics enjoy preferential wholesale supply on Keeler Slit Lamps, Heine Sets, iCare Tonometers, Volk Lenses &amp; Canon Fundus Cameras direct from Unique Eye Centre HQ (Marketing: 0805 619 9086 / 0805 619 9078).</p>
            <div class="cta-row">
              <button class="btn btn-sm btn-primary" id="btnOrderWholesale">⚡ Submit Partner Wholesale Quote Request</button>
              <a class="btn btn-sm" href="../shop" target="_blank" rel="noopener">Browse Catalog ↗</a>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnSavePartnerBrand').addEventListener('click', () => {
      tenant.name = document.getElementById('brName').value.trim() || tenant.name;
      tenant.shortName = tenant.name.slice(0, 22);
      tenant.tagline = document.getElementById('brTag').value.trim() || tenant.tagline;
      tenant.phone = document.getElementById('brPhone').value.trim() || tenant.phone;
      tenant.frontDeskPhone = tenant.phone;
      tenant.city = document.getElementById('brCity').value.trim() || tenant.city;
      tenant.accent = document.getElementById('brAcc1').value;
      tenant.accent2 = document.getElementById('brAcc2').value;
      V.logAudit(tenant.md, `Updated white-label branding for ${tenant.name}`);
      V.toast(`✓ Live white-label theme updated for ${tenant.name}!`);
      V.emit();
    });

    document.getElementById('btnPAddStaff').addEventListener('click', () => {
      if (tenant.staff.length >= plan.seatLimit) { V.toast(`Seat limit (${plan.seatLimit}) reached — upgrade plan in Subscription tab!`); return; }
      const n = document.getElementById('pStName').value.trim();
      if (!n) { V.toast('Enter staff name.'); return; }
      tenant.staff.push({ name: n, role: document.getElementById('pStRole').value.trim() || 'Optometrist', branch: tenant.city.split(',')[0], status: 'Active' });
      V.toast(`Added staff seat for ${n}!`);
      V.emit();
    });

    document.getElementById('btnOrderWholesale').addEventListener('click', () => {
      V.state.uecOperations.wholesaleRequests = V.state.uecOperations.wholesaleRequests || [];
      const reqId = 'WHL-' + Math.floor(200 + Math.random() * 799);
      V.state.uecOperations.wholesaleRequests.unshift({
        id: reqId,
        partnerName: tenant.name,
        items: 'Partner Clinic Equipment Bundle (Keeler / iCare / Volk Quote)',
        amountNgn: 1850000,
        status: 'Sent to Unique Eye HQ Marketing'
      });
      V.toast(`✓ Wholesale quote ${reqId} transmitted directly to Unique Eye Centre HQ!`);
      V.emit(`New partner wholesale order ${reqId} from ${tenant.name}`);
    });
  }

  /* ------------------------------------------------------------------------
     6. PARTNER SUBSCRIPTION PLANS & INSTANT NEW CLINIC PROVISIONING
     ------------------------------------------------------------------------ */
  function renderPartnerSubscriptionView(container) {
    const V = window.UECVision;
    const discount = pRt.billing === 'annual' ? 0.8 : 1;

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> SUBSCRIBE YOUR OPTOMETRY PRACTICE OR EYE HOSPITAL</div>
        <h1 class="hero-title">Activate Your Branded Partner Clinic Pro Workspace</h1>
        <p class="hero-lead">Join the global network of opticians and eye clinics powered by <strong>Unique Eye Vision AI</strong>. Choose your subscription tier, receive an instant <strong>Patient Invite Code</strong>, and start screening patients in under 60 seconds.</p>
        <div class="cta-row">
          <div style="display:inline-flex;gap:6px;background:rgba(255,255,255,0.1);padding:4px;border-radius:999px;">
            <button class="btn btn-sm ${pRt.billing === 'monthly' ? 'btn-cyan' : ''}" data-pbill="monthly">Monthly</button>
            <button class="btn btn-sm ${pRt.billing === 'annual' ? 'btn-emerald' : ''}" data-pbill="annual">Annual (Save 20%)</button>
          </div>
          <select id="pCurrSel" style="width:auto;background:rgba(4,11,29,0.75);color:#fff;">
            ${Object.keys(V.CURRENCIES).map((c) => `<option value="${c}" ${V.state.currency === c ? 'selected' : ''}>${c} (${V.CURRENCIES[c].symbol})</option>`).join('')}
          </select>
        </div>
      </section>

      <div class="grid-3" style="margin-bottom:16px;">
        ${V.SAAS_PLANS.map((plan) => {
          const price = Math.round(plan.monthlyNgn * discount);
          const selected = pRt.planId === plan.id;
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
              <button class="btn ${selected ? 'btn-primary' : 'btn-cyan'} btn-block" data-ppick="${plan.id}">${selected ? '✓ Selected — Activate Below' : 'Select ' + V.esc(plan.name)}</button>
            </div>
          `;
        }).join('')}
      </div>

      <div class="card">
        <div class="card-header">
          <div><h2 class="card-title">🚀 Instant Partner Clinic Provisioning</h2><p class="card-sub">Create your isolated tenant workspace and generate your Patient Invite Code immediately.</p></div>
          <span class="badge green">Instant Activation</span>
        </div>
        <div class="grid-3" style="gap:10px;margin-bottom:12px;">
          <div class="field"><label>Clinic / Optometry Name *</label><input type="text" id="pobName" placeholder="e.g., Apex Vision Optical Clinic" /></div>
          <div class="field"><label>Lead Doctor / Optometrist *</label><input type="text" id="pobMd" placeholder="e.g., Dr. Tunde Adeyemi, OD" /></div>
          <div class="field"><label>City &amp; Country *</label><input type="text" id="pobCity" placeholder="e.g., Ikeja, Lagos / London UK" /></div>
          <div class="field"><label>Clinic Hotline / WhatsApp *</label><input type="tel" id="pobPhone" placeholder="e.g., 0803 555 0199" /></div>
          <div class="field"><label>Official Email *</label><input type="email" id="pobEmail" placeholder="care@apexvision.com" /></div>
          <div class="field"><label>ODORBN / MDCN License No.</label><input type="text" id="pobLic" placeholder="e.g., ODORBN-48210" /></div>
          <div class="field"><label>Brand Tagline</label><input type="text" id="pobTag" placeholder="Precision Eye & Optical Care" /></div>
          <div class="field"><label>Branches Count</label><input type="number" id="pobBranches" min="1" max="50" value="1" /></div>
          <div class="field">
            <label>Billing Gateway (PayPal Global Default)</label>
            <select id="pobGateway">
              <option selected>PayPal Global Business Subscription (USD Default)</option>
              <option>Stripe (Global Cards / Apple Pay / Google Pay)</option>
              <option>Paystack (Africa Cards / Bank / USSD)</option>
              <option>Flutterwave (Africa Multi-Currency)</option>
              <option>Corporate Hospital LPO / SWIFT Wire Invoice</option>
            </select>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(125,211,252,0.22);margin-bottom:12px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <img src="../media/brand/paypal-pill.svg" alt="PayPal" style="height:24px;width:auto;">
            <img src="../media/brand/visa.svg" alt="Visa" style="height:20px;width:auto;border-radius:3px;">
            <img src="../media/brand/mastercard.svg" alt="Mastercard" style="height:20px;width:auto;border-radius:3px;">
            <img src="../media/brand/apple_pay.svg" alt="Apple Pay" style="height:20px;width:auto;border-radius:3px;">
          </div>
          <span style="font-size:0.75rem;color:#93c5fd;font-weight:700;">Global USD Default · Instant Activation Worldwide</span>
        </div>
        <div class="grid-2" style="gap:10px;margin-bottom:14px;">
          <div class="field"><label>Primary Brand Accent</label><input type="color" id="pobAcc1" value="#0d9488" style="height:40px;padding:3px;" /></div>
          <div class="field"><label>Secondary Accent</label><input type="color" id="pobAcc2" value="#8b5cf6" style="height:40px;padding:3px;" /></div>
        </div>
        <button class="btn btn-primary btn-block" id="btnPProvision">✦ Activate Partner Subscription &amp; Launch Workspace →</button>
      </div>
    `;

    container.querySelectorAll('[data-pbill]').forEach((b) => {
      b.addEventListener('click', () => { pRt.billing = b.dataset.pbill; renderPartnerSubscriptionView(container); });
    });
    document.getElementById('pCurrSel').addEventListener('change', (e) => { V.state.currency = e.target.value; V.emit(); });
    container.querySelectorAll('[data-ppick]').forEach((b) => {
      b.addEventListener('click', () => { pRt.planId = b.dataset.ppick; renderPartnerSubscriptionView(container); });
    });
    document.getElementById('btnPProvision').addEventListener('click', () => {
      const name = document.getElementById('pobName').value.trim();
      const md = document.getElementById('pobMd').value.trim();
      if (!name || !md) { V.toast('Please enter Clinic Name and Lead Doctor / Optometrist.'); return; }
      const tn = V.subscribeClinicTenant({
        name, md,
        city: document.getElementById('pobCity').value,
        phone: document.getElementById('pobPhone').value,
        email: document.getElementById('pobEmail').value,
        licenseNo: document.getElementById('pobLic').value,
        tagline: document.getElementById('pobTag').value,
        branches: document.getElementById('pobBranches').value,
        gateway: document.getElementById('pobGateway').value,
        billing: pRt.billing,
        planId: pRt.planId,
        accent: document.getElementById('pobAcc1').value,
        accent2: document.getElementById('pobAcc2').value
      });
      V.toast(`🎉 "${tn.name}" is LIVE! Your Patient Invite Code is ${tn.inviteCode}`);
      V.setTab('p_dashboard');
    });
  }

  window.UECPartnerPro = {
    renderPartnerDashboardView,
    renderPartnerInboxView,
    renderPartnerDoctorView,
    renderPartnerOpticalView,
    renderPartnerBrandView,
    renderPartnerSubscriptionView
  };
})();
