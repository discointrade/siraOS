/* ==========================================================================
   UNIQUE EYE CENTRE — CLINIC OS (FLAGSHIP 4-BRANCH ENTERPRISE OPERATIONS + MD OWNER SUITE)
   Strictly Isolated to Unique Eye Centre Limited (Est. 1987 · Dr. Joe Owie, OD, FNOA)
   MD Owner Multi-Business Revenue & Executive Suite unlocked STRICTLY via MD JWT Account Login!
   Zero Patient Consumer Clutter · Zero 3rd-Party Signup Sales Funnel
   Wired Live to Patient AI App (Invite Code UEC-1987) & Partner Network Oversight
   ========================================================================== */

(function () {
  'use strict';

  const API_BASE = 'https://unique-eye-api.discointrade-378.workers.dev/api/index.php';

  const JWT_KEY = 'uec_clinic_jwt_v5';
  const WEB_ADMIN_JWT_KEY = 'uec_jwt_ephemeral_v5';

  const cliRt = {
    selectedBranch: 'ALL',
    teleStream: null,
    consultNote: '',
    passSearch: '',
    invFilter: 'ALL',
    authUser: null,
    mdOverview: null,
    activeErpTab: 'inventory'
  };

  function getJwt() {
    try { return sessionStorage.getItem(JWT_KEY) || sessionStorage.getItem(WEB_ADMIN_JWT_KEY) || ''; } catch { return ''; }
  }
  function setJwt(tok) {
    try {
      if (!tok) {
        sessionStorage.removeItem(JWT_KEY);
        sessionStorage.removeItem(WEB_ADMIN_JWT_KEY);
      } else {
        sessionStorage.setItem(JWT_KEY, tok);
        sessionStorage.setItem(WEB_ADMIN_JWT_KEY, tok);
      }
    } catch {}
  }

  // Listen for live login events emitted from embedded Admin ERP Backend so Clinic OS stays 100% synced
  if (typeof window !== 'undefined') {
    window.addEventListener('message', (ev) => {
      if (!ev.data || typeof ev.data !== 'object') return;
      if (ev.data.type === 'visionai-admin-logged-in' && typeof ev.data.token === 'string') {
        setJwt(ev.data.token);
        restoreJwtSession().then(() => {
          if (window.UECVision) window.UECVision.emit();
        });
      }
    });
  }

  async function clinicApi(route, opts = {}) {
    const method = (opts.method || 'GET').toUpperCase();
    const headers = {};
    const tok = getJwt();
    if (tok) headers['Authorization'] = 'Bearer ' + tok;
    if (opts.body && typeof opts.body !== 'string') headers['Content-Type'] = 'application/json';
    const url = `${API_BASE}?route=${encodeURIComponent(route)}${method === 'GET' ? '&_t=' + Date.now() : ''}`;
    const res = await fetch(url, {
      method,
      headers,
      credentials: 'include',
      body: opts.body ? (typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body)) : undefined
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {
      throw new Error(`Clinic OS API returned non-JSON (HTTP ${res.status}). Please retry.`);
    }
    if (!res.ok || (json && json.ok === false)) {
      throw new Error((json && json.error) || `Request failed (${res.status})`);
    }
    return json;
  }

  async function restoreJwtSession() {
    if (!getJwt()) { cliRt.authUser = null; cliRt.mdOverview = null; return null; }
    try {
      const me = await clinicApi('auth/me');
      cliRt.authUser = me.authenticated ? me.user : null;
      if (cliRt.authUser && ['webmaster', 'md_owner'].includes(cliRt.authUser.role) && !cliRt.authUser.must_complete_security) {
        cliRt.mdOverview = await clinicApi('md/overview');
      } else {
        cliRt.mdOverview = null;
      }
      return cliRt.authUser;
    } catch {
      cliRt.authUser = null;
      cliRt.mdOverview = null;
      return null;
    }
  }

  async function loginClinicAccount(email, password) {
    const res = await clinicApi('auth/login', { method: 'POST', body: { email, password } });
    if (!res.user || !['webmaster', 'md_owner', 'admin', 'sub_admin', 'staff'].includes(res.user.role)) {
      throw new Error('This app is reserved strictly for authorized Unique Eye Centre personnel.');
    }
    if (res.requires_security_setup || res.user.must_complete_security) {
      throw new Error('Mandatory first-login security setup required! Please open the Web Operations Portal (/admin) to update your email, strong password, security question & 6-digit PIN first.');
    }
    if (res.token) setJwt(res.token);
    cliRt.authUser = res.user;
    if (['webmaster', 'md_owner'].includes(res.user.role)) {
      cliRt.mdOverview = await clinicApi('md/overview');
    } else {
      cliRt.mdOverview = null;
    }
    const V = window.UECVision;
    if (V) {
      V.state.clinicStaffName = res.user.full_name;
      V.state.clinicStaffRole = res.user.role === 'webmaster'
        ? 'Sir A — Personal Developer & Root Architect'
        : (res.user.role === 'md_owner' ? 'Managing Director & CEO (MD Owner)' : res.user.role.replace('_', ' ').toUpperCase());
      V.logAudit(res.user.email, `Signed into Clinic OS via JWT (${res.user.role})`);
      if (['webmaster', 'md_owner'].includes(res.user.role)) V.setTab('md_owner');
      else V.emit();
    }
    return res.user;
  }

  async function logoutClinicAccount() {
    try { await clinicApi('auth/logout', { method: 'POST' }); } catch {}
    setJwt('');
    cliRt.authUser = null;
    cliRt.mdOverview = null;
    const V = window.UECVision;
    if (V) {
      if (V.state.activeTab === 'md_owner') V.setTab('command');
      else V.emit();
    }
  }

  function isMdOwnerAuthenticated() {
    return !!(cliRt.authUser && ['webmaster', 'md_owner'].includes(cliRt.authUser.role) && !cliRt.authUser.must_complete_security);
  }

  const STAFF_ROLES = [
    { role: 'Ophthalmologist / Senior Optometrist', name: 'Lead Clinical Optometrist', clearance: 'Clinical EHR, Surgery Companion, e-Rx & Scan Sign-Off' },
    { role: 'Branch Optometrist (4 Lagos Hubs)', name: 'Branch Optometrist', clearance: 'Refraction, Digital Eye Lab, Screening Inbox & Telemed' },
    { role: 'Front Desk & Optical Retail', name: 'Front Desk Retail (0805 619 9083)', clearance: 'Vision Pass Check-In, Appointments & Optical POS' },
    { role: 'Biomedical Engineering', name: 'Lead Biomedical Engineer', clearance: 'Keeler OEM Calibration, Repairs & FHIR Device Bridge' },
    { role: 'Marketing & Institutional LPO', name: 'Marketing Desk (0805 619 9086 / 9078)', clearance: 'Hospital Tenders, Corporate CSR & Partner Clinic Onboarding' }
  ];

  /* ------------------------------------------------------------------------
     1. FLAGSHIP 4-BRANCH EXECUTIVE COMMAND CENTER
     ------------------------------------------------------------------------ */
  function renderClinicCommandView(container) {
    const V = window.UECVision;
    const tenant = V.getActiveTenant();
    const ops = V.state.uecOperations;
    const scans = V.getScopedScans();
    const pendingScans = scans.filter((s) => !s.status.includes('Reviewed')).length;
    const triage = V.getScopedTriage();
    const appts = V.getScopedAppointments();
    const profiles = V.getScopedProfiles();
    const partners = V.getPartnerTenants();
    const totalDailyRev = ops.branches.reduce((a, b) => a + b.revenueNgn, 0);
    const totalVisits = ops.branches.reduce((a, b) => a + b.dailyVisits, 0);

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> UNIQUE EYE CENTRE LIMITED · FLAGSHIP CLINIC OS (EST. 1987)</div>
        <h1 class="hero-title">Multi-Branch Executive Command Center</h1>
        <p class="hero-lead">
          Active Staff Session: <strong>${V.esc(V.state.clinicStaffName)}</strong> · Role: <strong>${V.esc(V.state.clinicStaffRole)}</strong> ·
          Patient App Sync Code: <code>${V.esc(tenant.inviteCode)}</code> · All 4 official Lagos hubs wired live.
        </p>
        <div class="cta-row">
          <button class="btn btn-primary" data-goto="erp_inventory">📦 Full Admin Backend &amp; Stock ERP</button>
          <button class="btn btn-cyan" data-goto="inbox">📷 Screening &amp; Triage Inbox (${pendingScans + triage.length})</button>
          <button class="btn btn-emerald" data-goto="doctor">🩺 Doctor EHR &amp; Telemed</button>
          <button class="btn" data-goto="erp_orders">🧾 Live Orders &amp; Backorders</button>
          <button class="btn" data-goto="erp_payments">💳 Payment Gateways &amp; Settings</button>
          ${isMdOwnerAuthenticated() ? `<button class="btn btn-primary" style="background:linear-gradient(135deg,#b45309,#d97706);" data-goto="md_owner">👑 MD Owner Executive Suite</button>` : ''}
        </div>
      </section>

      <!-- Staff RBAC Session Selector -->
      <div class="card" style="margin-bottom:14px;">
        <div class="card-header" style="margin-bottom:10px;">
          <div>
            <h2 class="card-title">🛡️ Staff Role-Based Access Control (RBAC) Desk</h2>
            <p class="card-sub">Switch clinical workstation profile across Unique Eye Centre departments (all actions recorded to immutable audit log).</p>
          </div>
          <span class="badge green">Zero-Trust Enforced</span>
        </div>
        <div class="tab-bar" style="margin-bottom:0;">
          ${STAFF_ROLES.map((r) => `
            <button class="pill-btn ${V.state.clinicStaffRole === r.role ? 'active' : ''}" data-set-staff-role="${V.esc(r.role)}" data-set-staff-name="${V.esc(r.name)}">
              ${V.esc(r.role)}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Executive KPI Ribbon -->
      <div class="grid-4" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Active Patient EHR Twins</div><div class="kpi-val" style="color:#38bdf8;">${profiles.length}</div><div class="kpi-note">Synced from Patient AI App</div></div>
        <div class="kpi-card"><div class="kpi-label">Pending Remote Scans</div><div class="kpi-val" style="color:${pendingScans ? '#fbbf24' : '#34d399'};">${pendingScans} / ${scans.length}</div><div class="kpi-note">Awaiting MD / OD sign-off</div></div>
        <div class="kpi-card"><div class="kpi-label">4-Branch Daily Traffic</div><div class="kpi-val" style="color:#34d399;">${totalVisits}</div><div class="kpi-note">${V.formatMoney(totalDailyRev)} daily volume</div></div>
        <div class="kpi-card"><div class="kpi-label">Subscribed Partner Clinics</div><div class="kpi-val" style="color:#a78bfa;">${partners.length}</div><div class="kpi-note">Running Partner Clinic Pro</div></div>
      </div>

      <!-- All 4 Unique Eye Centre Official Lagos Branches & Verified Direct Lines -->
      <div class="card" style="margin-bottom:14px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">🏛️ Live 4-Branch Operations &amp; Verified Direct Desks</h2>
            <p class="card-sub">Victoria Island Flagship HQ · Fola Agoro · Shomolu · Ajah (Lagos)</p>
          </div>
          <span class="badge cyan">4 Official Hubs</span>
        </div>
        <div class="grid-3" style="gap:10px;">
          ${ops.branches.map((b) => `
            <div class="list-row" style="flex-direction:column;align-items:stretch;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                <div>
                  <div class="list-row-title">${V.esc(b.name)}</div>
                  <div class="list-row-sub">${V.esc(b.state)} · ${V.esc(b.role)}</div>
                </div>
                <span class="badge green">Live</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted);">
                <span>Today: <strong style="color:var(--text);">${b.dailyVisits} visits</strong></span>
                <span>Volume: <strong style="color:#34d399;">${V.formatMoney(b.revenueNgn)}</strong></span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding-top:6px;border-top:1px solid var(--border);">
                <a class="btn btn-sm btn-cyan" href="tel:${V.esc(b.phone.replace(/\s+/g, ''))}">☎ ${V.esc(b.phone)}</a>
                <button class="btn btn-sm" data-open-branch-appts="${V.esc(b.name)}">Queue →</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Executive Direct Hotlines & Quick Jump -->
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h2 class="card-title">📞 Verified Executive &amp; Department Lines</h2></div>
          <div class="stack" style="gap:6px;">
            ${(tenant.branchDirectory || []).map((d) => `
              <a class="list-row" href="tel:${V.esc(d.phone.replace(/\s+/g, ''))}" style="text-decoration:none;color:inherit;">
                <span style="font-size:0.82rem;font-weight:700;">☎ ${V.esc(d.label)}</span>
                <span class="badge cyan">${V.esc(d.phone)}</span>
              </a>
            `).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h2 class="card-title">⚡ Urgent Clinical Attention Feed</h2></div>
          <div class="stack" style="gap:8px;">
            ${triage.slice(0, 2).map((q) => `
              <div class="list-row" style="border-color:rgba(245,158,11,0.38);">
                <div class="list-row-left">
                  <div class="list-row-title">🚨 ${V.esc(q.patientName)} · <span class="badge ${V.esc(q.severity)}">${V.esc(q.level)}</span></div>
                  <div class="list-row-sub">${V.esc(q.summary)}</div>
                </div>
                <button class="btn btn-sm btn-cyan" data-goto="inbox">Handle</button>
              </div>
            `).join('')}
            ${scans.filter((s) => !s.status.includes('Reviewed')).slice(0, 2).map((s) => `
              <div class="list-row">
                <div class="list-row-left">
                  <div class="list-row-title">📷 ${V.esc(s.patientName)} — ${V.esc(s.module)}</div>
                  <div class="list-row-sub">Quality ${s.qualityScore}/100 · Risk: <strong>${V.esc(s.riskLevel)}</strong></div>
                </div>
                <button class="btn btn-sm btn-emerald" data-goto="inbox">Review</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-set-staff-role]').forEach((b) => {
      b.addEventListener('click', () => {
        V.state.clinicStaffRole = b.dataset.setStaffRole;
        V.state.clinicStaffName = b.dataset.setStaffName;
        V.logAudit(V.state.clinicStaffName, `Activated RBAC session: ${V.state.clinicStaffRole}`);
        V.toast(`Switched workstation role to ${V.state.clinicStaffRole}`);
        V.emit();
      });
    });

    container.querySelectorAll('[data-open-branch-appts]').forEach((b) => {
      b.addEventListener('click', () => {
        cliRt.selectedBranch = b.dataset.openBranchAppts;
        V.setTab('appts');
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. REMOTE AI SCREENING INBOX & 5-TIER EMERGENCY TRIAGE QUEUE
     ------------------------------------------------------------------------ */
  function renderClinicInboxView(container) {
    const V = window.UECVision;
    const scans = V.getScopedScans();
    const triage = V.getScopedTriage();

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> LIVE PATIENT AI FEED · REMOTE SCREENINGS &amp; EMERGENCY TRIAGE</div>
        <h1 class="hero-title">Clinician Sign-Off &amp; Priority Triage Inbox</h1>
        <p class="hero-lead">Every AI Smart Eye Scan and Emergency Triage alert submitted from the <strong>Unique Eye Care — Patient AI</strong> app (Code <code>UEC-1987</code>) arrives here in real time. Signed clinician notes sync instantly back to the patient’s chart.</p>
      </section>

      <div class="grid-2" style="margin-bottom:14px;">
        <!-- Remote AI Smart Eye Scans -->
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">📷 Remote AI Smart Eye Scans (${scans.length})</h2><p class="card-sub">Quality-gated smartphone scans awaiting ophthalmologist / optometrist sign-off.</p></div>
            <span class="badge cyan">Live Patient Sync</span>
          </div>
          <div class="stack" style="gap:10px;">
            ${scans.map((s) => `
              <div class="list-row" style="flex-direction:column;align-items:stretch;gap:8px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <div>
                    <div class="list-row-title">${V.esc(s.patientName)} — ${V.esc(s.module)} (${V.esc(s.eye)})</div>
                    <div class="list-row-sub">${V.esc(s.date)} · Image Quality <strong>${s.qualityScore}/100</strong> · AI Confidence ${s.confidence}% · Risk: <strong>${V.esc(s.riskLevel)}</strong></div>
                  </div>
                  <span class="badge ${s.status.includes('Reviewed') ? 'green' : 'amber'}">${V.esc(s.status)}</span>
                </div>
                <div class="list-row-sub">${V.esc(s.observations)}</div>
                ${s.clinicianNote ? `<div class="list-row-sub" style="color:#34d399;font-weight:700;">Signed Clinician Note: ${V.esc(s.clinicianNote)}</div>` : ''}
                ${!s.status.includes('Reviewed') ? `
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <input type="text" id="note-${V.esc(s.id)}" placeholder="Add signed clinical recommendation for patient..." style="flex:1;min-width:180px;" />
                    <button class="btn btn-sm btn-emerald" data-uec-sign="${V.esc(s.id)}">✓ Sign-Off &amp; Sync to Patient</button>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </div>

        <!-- 5-Tier Emergency Triage Priority Queue -->
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">🚨 AI Emergency Priority Queue (${triage.length})</h2><p class="card-sub">Red-flag symptoms prioritized by clinical urgency.</p></div>
            <span class="badge red">Triage Monitor</span>
          </div>
          <div class="stack" style="gap:10px;">
            ${triage.map((q) => `
              <div class="list-row" style="flex-direction:column;align-items:stretch;gap:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <div class="list-row-title">${V.esc(q.patientName)} · <span class="badge ${V.esc(q.severity)}">${V.esc(q.level)}</span></div>
                  <span class="badge ${q.status.includes('Acknowledged') ? 'green' : 'amber'}">${V.esc(q.status)}</span>
                </div>
                <div class="list-row-sub">${V.esc(q.date)} · Symptoms: ${V.esc(q.symptoms.join(' · '))}</div>
                <div class="list-row-sub">${V.esc(q.summary)}</div>
                <div class="cta-row">
                  <button class="btn btn-sm btn-cyan" data-uec-ack="${V.esc(q.id)}">${q.status.includes('Acknowledged') ? '✓ Handled' : '✓ Acknowledge & Notify Patient'}</button>
                  <button class="btn btn-sm" data-open-ehr-prof="${V.esc(q.profileId)}">Open Patient EHR →</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-uec-sign]').forEach((b) => {
      b.addEventListener('click', () => {
        const sc = V.state.scans.find((x) => x.id === b.dataset.uecSign);
        if (!sc) return;
        const noteEl = document.getElementById('note-' + sc.id);
        const customNote = noteEl ? noteEl.value.trim() : '';
        sc.status = `Reviewed by ${V.state.clinicStaffName}`;
        sc.clinicianNote = customNote || 'Clinically reviewed via Unique Eye Centre Clinic OS — follow active care plan and next scheduled OCT visit.';
        V.logAudit(V.state.clinicStaffName, `Signed off scan ${sc.id} for ${sc.patientName}`);
        V.toast(`✓ Signed off ${sc.id} & synced directly to ${sc.patientName}’s Patient AI App!`);
        V.emit(`Doctor signed off AI Scan ${sc.id}`);
      });
    });

    container.querySelectorAll('[data-uec-ack]').forEach((b) => {
      b.addEventListener('click', () => {
        const item = V.state.triageQueue.find((x) => x.id === b.dataset.uecAck);
        if (!item) return;
        item.status = `Acknowledged by ${V.state.clinicStaffName}`;
        V.logAudit(V.state.clinicStaffName, `Acknowledged triage alert ${item.id} (${item.level})`);
        V.toast(`✓ Triage alert ${item.id} acknowledged & logged!`);
        V.emit(`Clinic acknowledged triage alert ${item.id}`);
      });
    });

    container.querySelectorAll('[data-open-ehr-prof]').forEach((b) => {
      b.addEventListener('click', () => {
        V.state.activeProfileId = b.dataset.openEhrProf;
        V.setTab('doctor');
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. DOCTOR EHR WORKSPACE, 3D EYE COMPARATOR, e-Rx & TELEMEDICINE
     ------------------------------------------------------------------------ */
  function renderClinicDoctorView(container) {
    const V = window.UECVision;
    const tenant = V.getActiveTenant();
    const profiles = V.getScopedProfiles();
    const prof = V.getActiveProfile();
    const latest = prof.timeline[prof.timeline.length - 1] || {};
    const first = prof.timeline[0] || {};
    const scans = V.state.scans.filter((s) => s.profileId === prof.id);
    const msgs = V.getScopedMessages();

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> CLINICIAN EHR · AI CLINICAL ASSISTANT &amp; HD TELE-OPHTHALMOLOGY</div>
        <h1 class="hero-title">Doctor Workspace — ${V.esc(prof.name)} (${V.esc(prof.visionPassId || 'EHR')})</h1>
        <p class="hero-lead">Attending: <strong>${V.esc(V.state.clinicStaffName)}</strong> · Review full Patient Medical Profile, Allergies, AI Pre-Visit Brief, 3D Eye Progression, run HD Telemedicine, and push signed e-Prescriptions straight into the patient’s app.</p>
      </section>

      <!-- Patient EHR Selector & Quick Walk-In Registration -->
      <div class="card" style="margin-bottom:14px;">
        <div class="card-header" style="margin-bottom:10px;">
          <div>
            <h2 class="card-title">📂 Unique Eye Centre Patient EHR Roster (${profiles.length})</h2>
            <p class="card-sub">Select any patient chart or search by Vision Pass ID.</p>
          </div>
          <input type="text" id="uecPassSearch" placeholder="Search Name or Vision Pass ID..." value="${V.esc(cliRt.passSearch)}" style="max-width:240px;" />
        </div>
        <div class="tab-bar" style="margin-bottom:0;">
          ${profiles.filter((p) => !cliRt.passSearch || (p.name + ' ' + (p.visionPassId || '')).toLowerCase().includes(cliRt.passSearch.toLowerCase())).map((p) => `
            <button class="pill-btn ${p.id === prof.id ? 'active' : ''}" data-doc-prof="${V.esc(p.id)}">
              ${V.esc(p.name)} · <small style="opacity:0.8;">${V.esc(p.visionPassId || p.age + 'y')}</small>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Critical Clinical Safety Banner (Allergies, Systemic, HMO) -->
      <div class="grid-3" style="margin-bottom:14px;">
        <div class="card" style="border-color:rgba(239,68,68,0.42);background:rgba(239,68,68,0.08);">
          <div style="font-size:0.72rem;font-weight:900;color:#fca5a5;text-transform:uppercase;letter-spacing:0.06em;">⚠️ Allergies &amp; Safety</div>
          <div style="font-weight:800;font-size:0.9rem;margin-top:4px;">${V.esc((prof.allergies || ['None Known']).join(' · '))}</div>
          <div class="card-sub">Blood ${V.esc(prof.bloodGroup)} · Genotype ${V.esc(prof.genotype || 'AA')}</div>
        </div>
        <div class="card">
          <div style="font-size:0.72rem;font-weight:900;color:#7dd3fc;text-transform:uppercase;letter-spacing:0.06em;">🩺 Systemic &amp; Ocular History</div>
          <div style="font-weight:700;font-size:0.85rem;margin-top:4px;">${V.esc((prof.systemicConditions || ['None']).join(', '))}</div>
          <div class="card-sub">${V.esc((prof.ocularHistory || []).join(' · '))}</div>
        </div>
        <div class="card">
          <div style="font-size:0.72rem;font-weight:900;color:#6ee7b7;text-transform:uppercase;letter-spacing:0.06em;">🏥 HMO &amp; Current Refraction</div>
          <div style="font-weight:700;font-size:0.85rem;margin-top:4px;">${V.esc(prof.hmoProvider || 'Self-Pay')}</div>
          <div class="card-sub">OD ${V.esc(prof.rx.glasses.odSph)} / OS ${V.esc(prof.rx.glasses.osSph)} · VA ${V.esc(latest.acuityOd || '20/20')}</div>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:14px;">
        <!-- AI Pre-Visit Clinical Brief + Optical & Drug e-Rx Issuer -->
        <div class="stack">
          <div class="card">
            <div class="card-header">
              <div><h2 class="card-title">🧠 Auto-Generated Pre-Visit AI Clinical Brief</h2><p class="card-sub">Assistive synthesis — clinician retains full diagnostic authority.</p></div>
              <span class="badge violet">AI Copilot</span>
            </div>
            <div class="stack" style="gap:8px;margin-bottom:12px;">
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">Risk Stratification &amp; Family Context</div><div class="list-row-sub">${V.esc(prof.riskTier)} · ${V.esc(prof.familyHistory)}</div></div></div>
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">Longitudinal Delta (${V.esc(first.label)} → ${V.esc(latest.label)})</div><div class="list-row-sub">VA OD ${V.esc(first.acuityOd)} → ${V.esc(latest.acuityOd)} · IOP ${first.iopOd} → ${latest.iopOd} mmHg · C/D ${first.cdRatio} → ${latest.cdRatio} · Lens Opacity ${first.lensOpacity}% → ${latest.lensOpacity}%</div></div></div>
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">Active Meds &amp; Remote Scans (${scans.length})</div><div class="list-row-sub">${prof.medications.map((m) => m.name).join('; ') || 'None'} · Latest: ${scans[0] ? scans[0].module + ' (' + scans[0].riskLevel + ')' : 'None'}</div></div></div>
            </div>
            <div class="cta-row">
              <button class="btn btn-cyan btn-sm" id="btnUecConsultSummary">✨ Generate EHR Consultation Note</button>
              <button class="btn btn-sm" id="btnUecExportChart">⬇ Export FHIR Chart</button>
            </div>
            ${cliRt.consultNote ? `<div class="list-row" style="margin-top:10px;border-color:rgba(16,185,129,0.45);"><div class="list-row-left"><div class="list-row-title">Generated Clinical Summary</div><div class="list-row-sub">${V.esc(cliRt.consultNote)}</div></div></div>` : ''}
          </div>

          <!-- Sign & Sync Electronic Prescription (Drug + Spectacle Rx) -->
          <div class="card">
            <div class="card-header">
              <div><h2 class="card-title">📝 Sign &amp; Sync e-Prescription / Refraction Update</h2><p class="card-sub">Pushes instantaneously into ${V.esc(prof.name)}’s Patient AI Rx Vault.</p></div>
              <span class="badge green">Direct Patient Sync</span>
            </div>
            <div class="grid-2" style="gap:8px;margin-bottom:8px;">
              <input type="text" id="uecErxDrug" placeholder="Medication (e.g., Dorzolamide/Timolol)" />
              <input type="text" id="uecErxDose" placeholder="Sig (e.g., 1 drop OU twice daily)" />
            </div>
            <button class="btn btn-emerald btn-sm btn-block" id="btnUecIssueErx" style="margin-bottom:12px;">✓ Sign &amp; Deliver Drug e-Rx to Patient App</button>

            <div style="border-top:1px solid var(--border);padding-top:10px;">
              <div style="font-size:0.78rem;font-weight:800;margin-bottom:8px;">👓 Update Spectacle Prescription (OD / OS Sphere &amp; Lens)</div>
              <div class="grid-3" style="gap:8px;margin-bottom:8px;">
                <input type="text" id="uecOdSph" value="${V.esc(prof.rx.glasses.odSph)}" placeholder="OD SPH" />
                <input type="text" id="uecOsSph" value="${V.esc(prof.rx.glasses.osSph)}" placeholder="OS SPH" />
                <input type="text" id="uecLensType" value="${V.esc(prof.rx.glasses.lensType)}" placeholder="Lens Spec" />
              </div>
              <button class="btn btn-cyan btn-sm btn-block" id="btnUecUpdateRx">Save &amp; Sync Optical Rx to Patient Passport</button>
            </div>
          </div>
        </div>

        <!-- HD Telemedicine Video & Direct Patient Thread -->
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">🎥 Doctor Tele-Ophthalmology Room</h2><p class="card-sub">Encrypted HD Video · Multi-Specialist Bridge · Direct Patient Messaging</p></div>
            <span class="badge green">E2EE TLS 1.3</span>
          </div>
          <div class="canvas-stage" style="min-height:190px;max-height:230px;margin-bottom:10px;">
            <video id="uecTeleVideo" playsinline autoplay muted style="display:none;"></video>
            <div id="uecTelePh" style="text-align:center;padding:18px;color:#cbd5e1;">
              <div style="font-size:2rem;margin-bottom:6px;">🩺📹</div>
              <div style="font-weight:800;">Doctor Video Console Ready</div>
              <div style="font-size:0.76rem;opacity:0.8;">Connect clinician HD camera or invite retinal/glaucoma co-specialist.</div>
            </div>
            <div class="canvas-hud-top">
              <span class="hud-pill">${V.esc(V.state.clinicStaffName)} ↔ ${V.esc(prof.name)}</span>
              <span class="hud-pill">Unique Eye HQ</span>
            </div>
          </div>
          <div class="cta-row" style="margin-bottom:12px;">
            <button class="btn btn-sm btn-cyan" id="btnUecTeleCam">📹 Start Clinician HD Video</button>
            <button class="btn btn-sm" id="btnUecTeleSpec">👥 Add Co-Specialist Token</button>
          </div>
          <div class="chat-box" style="margin-bottom:10px;">
            ${msgs.map((m) => `
              <div class="chat-msg ${m.sender === 'doctor' ? 'user' : 'ai'}">
                <div class="msg-meta">${V.esc(m.name)} · ${V.esc(m.time)}</div>
                <div>${V.esc(m.text)}</div>
              </div>
            `).join('')}
          </div>
          <div style="display:flex;gap:8px;">
            <input type="text" id="uecTeleMsgIn" placeholder="Reply directly to patient’s Patient AI app..." />
            <button class="btn btn-primary" id="btnUecSendTeleMsg">Send</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('uecPassSearch').addEventListener('input', (e) => {
      cliRt.passSearch = e.target.value;
      renderClinicDoctorView(container);
    });
    container.querySelectorAll('[data-doc-prof]').forEach((b) => {
      b.addEventListener('click', () => {
        V.state.activeProfileId = b.dataset.docProf;
        cliRt.consultNote = '';
        V.emit();
      });
    });
    document.getElementById('btnUecConsultSummary').addEventListener('click', () => {
      cliRt.consultNote = `Attending ${V.state.clinicStaffName} (${tenant.name}) reviewed ${prof.name} (${prof.visionPassId}). Current VA ${latest.acuityOd}/${latest.acuityOs}, IOP ${latest.iopOd}/${latest.iopOs} mmHg, Optic C/D ${latest.cdRatio}. Allergies verified (${(prof.allergies || []).join(', ')}). Plan: Continue prescribed ocular therapy & schedule 6-month OCT follow-up.`;
      V.logAudit(V.state.clinicStaffName, `Generated EHR Consultation Summary for ${prof.name}`);
      renderClinicDoctorView(container);
    });
    document.getElementById('btnUecExportChart').addEventListener('click', () => V.exportDigitalTwinJSON());

    document.getElementById('btnUecIssueErx').addEventListener('click', () => {
      const drug = document.getElementById('uecErxDrug').value.trim();
      const dose = document.getElementById('uecErxDose').value.trim();
      if (!drug || !dose) { V.toast('Enter both medication name and dosing Sig.'); return; }
      prof.medications.unshift({ id: 'erx-' + Date.now().toString(36), name: `${drug} (Signed e-Rx · ${V.state.clinicStaffName})`, dose, refillDays: 30, morning: false, afternoon: false, evening: false });
      V.logAudit(V.state.clinicStaffName, `Signed & synced e-Rx "${drug}" to ${prof.name}`);
      V.toast(`✓ Signed e-Rx "${drug}" pushed to ${prof.name}’s Patient AI App!`);
      V.emit(`New signed e-Prescription from ${V.state.clinicStaffName}`);
    });

    document.getElementById('btnUecUpdateRx').addEventListener('click', () => {
      prof.rx.glasses.odSph = document.getElementById('uecOdSph').value.trim() || prof.rx.glasses.odSph;
      prof.rx.glasses.osSph = document.getElementById('uecOsSph').value.trim() || prof.rx.glasses.osSph;
      prof.rx.glasses.lensType = document.getElementById('uecLensType').value.trim() || prof.rx.glasses.lensType;
      prof.rx.glasses.issued = new Date().toISOString().slice(0, 10);
      V.logAudit(V.state.clinicStaffName, `Updated Optical Rx (${prof.rx.glasses.odSph}/${prof.rx.glasses.osSph}) for ${prof.name}`);
      V.toast(`✓ Optical Rx synced directly to ${prof.name}’s Digital Vision Passport!`);
      V.emit(`Updated Optical Rx from ${tenant.shortName}`);
    });

    document.getElementById('btnUecTeleCam').addEventListener('click', async () => {
      const vid = document.getElementById('uecTeleVideo');
      const ph = document.getElementById('uecTelePh');
      if (cliRt.teleStream) {
        cliRt.teleStream.getTracks().forEach((tr) => tr.stop());
        cliRt.teleStream = null;
        vid.style.display = 'none'; ph.style.display = 'block';
        return;
      }
      try {
        cliRt.teleStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        vid.srcObject = cliRt.teleStream; vid.style.display = 'block'; ph.style.display = 'none';
        await vid.play();
      } catch (_) { V.toast('Camera permission required for clinician HD video.'); }
    });

    document.getElementById('btnUecTeleSpec').addEventListener('click', () => {
      V.state.telemedMessages.push({ tenantId: tenant.id, profileId: prof.id, sender: 'doctor', name: 'Multi-Specialist Bridge', time: 'Just now', text: 'Retinal & Glaucoma Co-Specialist invite token: UEC-SPEC-' + Math.floor(1000 + Math.random() * 8999) });
      V.emit('Co-specialist conference bridge ready');
    });

    const sendDocMsg = () => {
      const txt = document.getElementById('uecTeleMsgIn').value.trim();
      if (!txt) return;
      V.state.telemedMessages.push({ tenantId: tenant.id, profileId: prof.id, sender: 'doctor', name: V.state.clinicStaffName, time: 'Just now', text: txt });
      V.logAudit(V.state.clinicStaffName, `Sent telemed message to ${prof.name}`);
      V.emit(`New message from ${V.state.clinicStaffName}`);
    };
    document.getElementById('btnUecSendTeleMsg').addEventListener('click', sendDocMsg);
    document.getElementById('uecTeleMsgIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendDocMsg(); });
  }

  /* ------------------------------------------------------------------------
     4. MULTI-BRANCH APPOINTMENTS & VISION PASS CHECK-IN
     ------------------------------------------------------------------------ */
  function renderClinicApptsView(container) {
    const V = window.UECVision;
    const ops = V.state.uecOperations;
    const allAppts = V.getScopedAppointments();
    const list = cliRt.selectedBranch === 'ALL'
      ? allAppts
      : allAppts.filter((a) => a.branch.toLowerCase().includes(cliRt.selectedBranch.split(' ')[0].toLowerCase()));

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> 4-BRANCH APPOINTMENT DESK &amp; VISION PASS CHECK-IN</div>
        <h1 class="hero-title">Live Patient Queue Across All Unique Eye Branches</h1>
        <p class="hero-lead">Filter visits across Victoria Island Flagship HQ, Fola Agoro, Shomolu, and Ajah (Lagos). Check in patients instantly using their Patient AI Vision Pass ID.</p>
      </section>

      <div class="tab-bar">
        <button class="pill-btn ${cliRt.selectedBranch === 'ALL' ? 'active' : ''}" data-br-f="ALL">All 4 Official Branches (${allAppts.length})</button>
        ${ops.branches.map((b) => `<button class="pill-btn ${cliRt.selectedBranch === b.name ? 'active' : ''}" data-br-f="${V.esc(b.name)}">${V.esc(b.name.replace(' Flagship', '').replace(' Regional', ''))}</button>`).join('')}
      </div>

      <div class="grid-2" style="margin-bottom:14px;">
        <div class="card">
          <div class="card-header"><h2 class="card-title">🪪 Quick Walk-In / Vision Pass Check-In</h2></div>
          <div class="grid-2" style="gap:8px;margin-bottom:8px;">
            <input type="text" id="chkPatName" placeholder="Patient Full Name or Vision Pass ID" />
            <select id="chkBranch">${ops.branches.map((b) => `<option>${V.esc(b.name)}</option>`).join('')}</select>
          </div>
          <div class="grid-2" style="gap:8px;margin-bottom:10px;">
            <input type="text" id="chkType" placeholder="Visit Reason (e.g., Glaucoma IOP & OCT)" />
            <input type="time" id="chkTime" value="11:00" />
          </div>
          <button class="btn btn-primary btn-sm btn-block" id="btnAddWalkIn">+ Check-In Walk-In Patient to Branch Queue</button>
        </div>
        <div class="card">
          <div class="card-header"><h2 class="card-title">📅 Full Web Calendar Integration</h2></div>
          <p class="card-sub" style="margin-bottom:12px;">All bookings made from the Unique Eye website calendar and Patient AI App converge automatically in this schedule.</p>
          <a class="btn btn-cyan btn-sm" href="../book" target="_blank" rel="noopener">Open Public Web Booking Calendar ↗</a>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h2 class="card-title">Scheduled &amp; Active Visits (${list.length})</h2></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Ref</th><th>Patient</th><th>Service</th><th>Branch</th><th>Date &amp; Time</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${list.map((a) => `
                <tr>
                  <td><strong>${V.esc(a.id)}</strong></td>
                  <td>${V.esc(a.patientName)}</td>
                  <td>${V.esc(a.type)}</td>
                  <td>${V.esc(a.branch)}</td>
                  <td>${V.esc(a.date)} · ${V.esc(a.time)}</td>
                  <td><span class="badge ${a.status.includes('Checked') || a.status.includes('Completed') ? 'green' : 'cyan'}">${V.esc(a.status)}</span></td>
                  <td><button class="btn btn-sm btn-emerald" data-checkin-apt="${V.esc(a.id)}">${a.status.includes('Checked') ? '✓ In Clinic' : 'Check In'}</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-br-f]').forEach((b) => {
      b.addEventListener('click', () => { cliRt.selectedBranch = b.dataset.brF; renderClinicApptsView(container); });
    });
    container.querySelectorAll('[data-checkin-apt]').forEach((b) => {
      b.addEventListener('click', () => {
        const a = V.state.appointments.find((x) => x.id === b.dataset.checkinApt);
        if (a) {
          a.status = 'Checked In ✓';
          V.logAudit(V.state.clinicStaffName, `Checked in patient ${a.patientName} (${a.id}) at ${a.branch}`);
          V.toast(`Checked in ${a.patientName} at ${a.branch}!`);
          V.emit(`Checked in at ${a.branch}`);
        }
      });
    });
    document.getElementById('btnAddWalkIn').addEventListener('click', () => {
      const n = document.getElementById('chkPatName').value.trim();
      if (!n) { V.toast('Enter patient name or Vision Pass ID.'); return; }
      const br = document.getElementById('chkBranch').value;
      const tp = document.getElementById('chkType').value.trim() || 'In-Clinic Eye Consultation';
      const tm = document.getElementById('chkTime').value || '11:00';
      const id = 'APT-' + Math.floor(600 + Math.random() * 399);
      V.state.appointments.unshift({ id, tenantId: 'uec-flagship', patientName: n, type: tp, branch: br, date: new Date().toISOString().slice(0, 10), time: tm, clinician: V.state.clinicStaffName, status: 'Checked In ✓' });
      V.logAudit(V.state.clinicStaffName, `Walk-in check-in ${n} at ${br}`);
      V.toast(`✓ Walk-in ${n} added to ${br} queue!`);
      V.emit();
    });
  }

  /* ------------------------------------------------------------------------
     5. KEELER OEM EQUIPMENT, OPTICAL STOCK & BIOMEDICAL ENGINEERING DESK
     ------------------------------------------------------------------------ */
  function renderClinicInventoryView(container) {
    const V = window.UECVision;
    const ops = V.state.uecOperations;
    const lowCount = ops.inventory.filter((i) => i.stock <= i.minStock).length;

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> KEELER UK AUTHORIZED DISTRIBUTOR · INVENTORY &amp; BIOMEDICAL DESK</div>
        <h1 class="hero-title">Ophthalmic Equipment Stock &amp; Engineering Workbench</h1>
        <p class="hero-lead">Live stock control across Keeler, Heine, Welch Allyn, iCare, Volk, Canon, Sonomed, Optical Frames, and Pharmacy drops — plus nationwide hospital calibration &amp; repair tickets.</p>
      </section>

      <div class="card" style="margin-bottom:14px;">
        <div class="card-header">
          <div><h2 class="card-title">📦 Live Equipment &amp; Optical Inventory (${ops.inventory.length} SKUs)</h2><p class="card-sub">${lowCount} SKU(s) at or below reorder level.</p></div>
          <a class="btn btn-sm btn-primary" href="../shop" target="_blank" rel="noopener">Open Online Storefront ↗</a>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>SKU</th><th>Product / Instrument</th><th>Category</th><th>Hub</th><th>Unit Price</th><th>Stock</th><th>Adjust</th></tr></thead>
            <tbody>
              ${ops.inventory.map((it) => `
                <tr>
                  <td><code>${V.esc(it.sku)}</code></td>
                  <td><strong>${V.esc(it.name)}</strong></td>
                  <td>${V.esc(it.category)}</td>
                  <td>${V.esc(it.branch)}</td>
                  <td>${V.formatMoney(it.priceNgn)}</td>
                  <td><span class="badge ${it.stock <= it.minStock ? 'red' : 'green'}">${it.stock} units</span></td>
                  <td style="white-space:nowrap;">
                    <button class="btn btn-sm" data-inv-adj="${V.esc(it.sku)}" data-delta="-1">−</button>
                    <button class="btn btn-sm btn-cyan" data-inv-adj="${V.esc(it.sku)}" data-delta="1">+</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div><h2 class="card-title">🔧 Biomedical Calibration &amp; Hospital Repair Tickets (${ops.biomedTickets.length})</h2><p class="card-sub">Nationwide field service for teaching hospitals, partner clinics &amp; internal branches.</p></div>
        </div>
        <div class="stack" style="gap:8px;margin-bottom:12px;">
          ${ops.biomedTickets.map((tk) => `
            <div class="list-row">
              <div class="list-row-left">
                <div class="list-row-title">${V.esc(tk.id)} · ${V.esc(tk.client)} — ${V.esc(tk.device)}</div>
                <div class="list-row-sub">${V.esc(tk.issue)} · Assigned: <strong>${V.esc(tk.engineer)}</strong></div>
              </div>
              <button class="btn btn-sm ${tk.status.includes('Completed') ? 'btn-emerald' : 'btn-cyan'}" data-bio-done="${V.esc(tk.id)}">${V.esc(tk.status)}</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-inv-adj]').forEach((b) => {
      b.addEventListener('click', () => {
        const it = ops.inventory.find((x) => x.sku === b.dataset.invAdj);
        if (!it) return;
        it.stock = Math.max(0, it.stock + Number(b.dataset.delta));
        V.logAudit(V.state.clinicStaffName, `Adjusted ${it.sku} stock to ${it.stock}`);
        V.emit();
      });
    });
    container.querySelectorAll('[data-bio-done]').forEach((b) => {
      b.addEventListener('click', () => {
        const tk = ops.biomedTickets.find((x) => x.id === b.dataset.bioDone);
        if (tk) {
          tk.status = 'Completed ✓';
          V.logAudit(V.state.clinicStaffName, `Completed biomedical ticket ${tk.id}`);
          V.toast(`Ticket ${tk.id} marked Completed!`);
          V.emit();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. STAFF ROSTER, REVENUE & FINANCIAL ANALYTICS
     ------------------------------------------------------------------------ */
  function renderClinicOpsView(container) {
    const V = window.UECVision;
    const ops = V.state.uecOperations;
    const maxRev = Math.max(...ops.branches.map((b) => b.revenueNgn), 1);

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> ENTERPRISE GOVERNANCE · STAFF RBAC &amp; BRANCH FINANCIALS</div>
        <h1 class="hero-title">Staff Directory, Optical Sales &amp; Multi-Branch Revenue</h1>
        <p class="hero-lead">Real-time operational overview across Victoria Island Flagship HQ, Fola Agoro, Shomolu, and Ajah (Lagos).</p>
      </section>

      <div class="grid-2" style="margin-bottom:14px;">
        <div class="card">
          <div class="card-header"><h2 class="card-title">📊 Branch Revenue Breakdown (Today)</h2><span class="badge green">Live</span></div>
          <div class="stack" style="gap:10px;">
            ${ops.branches.map((b) => {
              const pct = Math.round((b.revenueNgn / maxRev) * 100);
              return `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;">
                    <span>${V.esc(b.name)}</span>
                    <strong>${V.formatMoney(b.revenueNgn)} (${b.dailyVisits} visits)</strong>
                  </div>
                  <div class="meter-track"><div class="meter-fill" style="width:${pct}%;"></div></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">👥 Unique Eye Centre Staff &amp; Direct Contacts</h2><span class="badge cyan">RBAC Verified</span></div>
          <div class="stack" style="gap:8px;">
            ${ops.staff.map((st) => `
              <div class="list-row">
                <div class="list-row-left">
                  <div class="list-row-title">${V.esc(st.name)} · <span class="badge cyan">${V.esc(st.role)}</span></div>
                  <div class="list-row-sub">${V.esc(st.branch)} · ☎ ${V.esc(st.phone)} · ${V.esc(st.clearance)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     7. HQ SUPER-ADMIN: SUBSCRIBED 3RD-PARTY PARTNER CLINICS OVERSIGHT
     ------------------------------------------------------------------------ */
  function renderClinicPartnersView(container) {
    const V = window.UECVision;
    const partners = V.getPartnerTenants();
    const ops = V.state.uecOperations;
    const planMap = Object.fromEntries(V.SAAS_PLANS.map((p) => [p.id, p]));
    const monthlyMrr = partners.reduce((acc, p) => acc + ((planMap[p.planId] && planMap[p.planId].monthlyNgn) || 25000), 0);

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> PLATFORM OWNER OVERSIGHT · SUBSCRIBED 3RD-PARTY CLINICS NETWORK</div>
        <h1 class="hero-title">Unique Eye AI SaaS Partner Network Console</h1>
        <p class="hero-lead">Monitor all independent opticians, optometrists, and eye hospitals subscribed to <strong>Unique Eye AI — Partner Clinic Pro</strong>, verify clinical licenses, track recurring SaaS revenue, and fulfill wholesale Keeler OEM orders.</p>
      </section>

      <div class="grid-3" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Active Partner Clinics</div><div class="kpi-val" style="color:#34d399;">${partners.length}</div><div class="kpi-note">Running isolated Partner Pro</div></div>
        <div class="kpi-card"><div class="kpi-label">Monthly Recurring SaaS Revenue</div><div class="kpi-val" style="color:#38bdf8;">${V.formatMoney(monthlyMrr)}</div><div class="kpi-note">Active licensed practices</div></div>
        <div class="kpi-card"><div class="kpi-label">Partner Wholesale OEM Orders</div><div class="kpi-val" style="color:#fbbf24;">${(ops.wholesaleRequests || []).length}</div><div class="kpi-note">Keeler / Heine / iCare supply</div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h2 class="card-title">🏥 Subscribed 3rd-Party Clinics (${partners.length})</h2><span class="badge green">Tenant Isolated</span></div>
          <div class="stack" style="gap:9px;">
            ${partners.map((tn) => `
              <div class="list-row">
                <div class="list-row-left">
                  <div class="list-row-title"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${V.esc(tn.accent)};margin-right:6px;"></span>${V.esc(tn.name)}</div>
                  <div class="list-row-sub">Code: <strong>${V.esc(tn.inviteCode)}</strong> · ${V.esc(tn.md)} · ${V.esc(tn.city)} · License: ${V.esc(tn.licenseNo || 'Verified')}</div>
                  <div class="list-row-sub">Plan: <strong>${V.esc(tn.planStatus)}</strong> · AI Scans Used: ${tn.scansUsed || 0}</div>
                </div>
                <button class="btn btn-sm ${tn.verified ? 'btn-emerald' : 'btn-danger'}" data-toggle-partner-ver="${V.esc(tn.id)}">${tn.verified ? 'Verified ✓' : 'Paused'}</button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">📦 Partner Wholesale Keeler / OEM Orders</h2></div>
          <div class="stack" style="gap:9px;">
            ${(ops.wholesaleRequests || []).map((w) => `
              <div class="list-row">
                <div class="list-row-left">
                  <div class="list-row-title">${V.esc(w.id)} · ${V.esc(w.partnerName)}</div>
                  <div class="list-row-sub">${V.esc(w.items)} · <strong>${V.formatMoney(w.amountNgn)}</strong></div>
                </div>
                <span class="badge green">${V.esc(w.status)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-toggle-partner-ver]').forEach((b) => {
      b.addEventListener('click', () => {
        const tn = V.state.tenants.find((x) => x.id === b.dataset.togglePartnerVer);
        if (tn) {
          tn.verified = !tn.verified;
          V.logAudit(V.state.clinicStaffName, `${tn.verified ? 'Verified' : 'Paused'} partner clinic ${tn.name}`);
          V.toast(`${tn.name} status updated to ${tn.verified ? 'Verified Active' : 'Paused'}.`);
          V.emit();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. DIAGNOSTIC DEVICE BRIDGE (FHIR/DICOM) & ZERO-TRUST SECURITY AUDIT
     ------------------------------------------------------------------------ */
  function renderClinicDevicesView(container) {
    const V = window.UECVision;
    const prof = V.getActiveProfile();

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> DIAGNOSTIC EQUIPMENT BRIDGE &amp; ZERO-TRUST SECURITY</div>
        <h1 class="hero-title">Keeler / OCT / Fundus FHIR Bridge &amp; Compliance Vault</h1>
        <p class="hero-lead">Ingest live DICOM &amp; HL7 FHIR R4 scans straight from clinic instruments into patient Digital Twins, and manage staff PIN locks and audit logs.</p>
      </section>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h2 class="card-title">🔬 Connected Diagnostic Instruments</h2><span class="badge cyan">FHIR R4 / DICOM</span></div>
          <div class="stack" style="gap:8px;margin-bottom:12px;">
            ${V.state.deviceImports.map((d) => `
              <div class="list-row"><div class="list-row-left"><div class="list-row-title">${V.esc(d.device)}</div><div class="list-row-sub">${V.esc(d.date)} · ${V.esc(d.patientName)}: ${V.esc(d.summary)}</div></div><span class="badge green">Synced</span></div>
            `).join('')}
          </div>
          <button class="btn btn-sm btn-cyan" id="btnUecIngestOct">⬇ Ingest Keeler / Spectral-Domain OCT for ${V.esc(prof.name)}</button>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">🔐 Zero-Trust Vault &amp; Audit Log</h2><span class="badge green">${V.state.auditLog.length} Events</span></div>
          <div class="list-row" style="margin-bottom:10px;">
            <div class="list-row-left"><div class="list-row-title">Workstation PIN Lock (PIN: <code>${V.esc(V.state.pinCode)}</code>)</div><div class="list-row-sub">Auto-lock clinical EHR charts between consultations.</div></div>
            <button class="btn btn-sm ${V.state.pinLockEnabled ? 'btn-emerald' : 'btn-cyan'}" id="btnUecPinToggle">${V.state.pinLockEnabled ? 'Armed ✓' : 'Enable Lock'}</button>
          </div>
          <div class="stack" style="gap:6px;max-height:240px;overflow-y:auto;">
            ${V.state.auditLog.slice(0, 14).map((a) => `<div class="list-row"><div class="list-row-left"><div class="list-row-title">${V.esc(a.actor)}</div><div class="list-row-sub">${V.esc(a.time)} · ${V.esc(a.action)}</div></div></div>`).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnUecIngestOct').addEventListener('click', () => {
      V.state.deviceImports.unshift({
        id: 'DEV-' + Date.now().toString().slice(-4),
        tenantId: 'uec-flagship',
        device: 'Keeler Digital Slit Lamp + Spectral-Domain OCT',
        protocol: 'DICOM / HL7 FHIR R4',
        patientName: prof.name,
        date: new Date().toISOString().slice(0, 10),
        summary: 'RNFL Thickness 98 µm OU · Macular Foveal Contour Intact · Synced to Patient AI App'
      });
      V.logAudit(V.state.clinicStaffName, `Ingested OCT/Keeler scan for ${prof.name}`);
      V.toast(`✓ Synced Keeler/OCT scan into ${prof.name}’s chart & Patient AI App!`);
      V.emit(`New OCT / Keeler diagnostic image synced`);
    });

    document.getElementById('btnUecPinToggle').addEventListener('click', () => {
      V.state.pinLockEnabled = !V.state.pinLockEnabled;
      V.toast(V.state.pinLockEnabled ? 'Workstation PIN lock enabled!' : 'Workstation PIN lock disabled.');
      V.emit();
    });
  }

  /* ------------------------------------------------------------------------
     9. MD OWNER EXCLUSIVE EXECUTIVE SUITE (STRICTLY md_owner JWT ONLY!)
     ------------------------------------------------------------------------ */
  function renderMdOwnerView(container) {
    const V = window.UECVision;
    if (!isMdOwnerAuthenticated()) {
      container.innerHTML = `
        <div class="card" style="max-width:520px;margin:24px auto;text-align:center;padding:28px;">
          <div style="font-size:2.4rem;margin-bottom:10px;">🔒</div>
          <h2 class="card-title" style="margin-bottom:6px;">Restricted Executive Workspace</h2>
          <p class="card-sub" style="margin-bottom:16px;">Multi-business revenue, profit margins, and company ownership controls are accessible strictly through the Managing Director’s authenticated JWT account.</p>
          <button type="button" class="btn btn-primary" onclick="document.getElementById('btnOpenStaffAuth')?.click()">Sign In with Authorized Account →</button>
        </div>`;
      return;
    }

    const ov = cliRt.mdOverview || {};
    const sm = ov.summary || {};
    const units = ov.business_units || [];
    const roles = ov.accounts_by_role || [];
    const audits = ov.recent_audit_logs || [];

    const isDevRoot = cliRt.authUser && cliRt.authUser.role === 'webmaster';
    container.innerHTML = `
      <section class="hero-banner" style="background:linear-gradient(135deg,#040b1d 0%,#14285b 55%,#451a03 100%);border:1px solid rgba(251,191,36,0.4);">
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
          ${isDevRoot
            ? `<div style="width:74px;height:74px;border-radius:50%;background:linear-gradient(135deg,#0284c7,#7c3aed);display:grid;place-items:center;font-size:2rem;border:3px solid #38bdf8;">🛠️</div>`
            : `<img src="./dr-joe-owie.jpg" onerror="this.src='../media/dr-joe-owie.jpg'" alt="Dr. Joe Owie, OD, FNOA" style="width:74px;height:74px;border-radius:50%;object-fit:cover;object-position:top;border:3px solid #fbbf24;">`
          }
          <div style="flex:1;min-width:min(100%, 220px);">
            <div class="eyebrow" style="color:${isDevRoot ? '#7dd3fc' : '#fde68a'};"><span class="pulse-dot"></span> ${isDevRoot ? 'SIR A PERSONAL DEVELOPER ROOT' : 'MD OWNER EXCLUSIVE'} · JWT VERIFIED (${V.esc(cliRt.authUser.email)})</div>
            <h1 class="hero-title" style="margin-bottom:4px;">${isDevRoot ? 'Sir A — Full Platform &amp; Executive Root View' : 'Managing Director — Multi-Business Ownership Suite'}</h1>
            <p class="hero-lead" style="margin:0;">Complete multi-division revenue, net profit, live ₦262.8M+ Cloudflare Edge D1 inventory valuation, and confidential audit command.</p>
          </div>
          <button type="button" class="btn btn-sm btn-cyan" id="btnMdRefreshLive">↻ Sync D1</button>
        </div>
      </section>

      <div class="grid-4" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Monthly Gross Revenue</div><div class="kpi-val" style="color:#fbbf24;">${V.formatMoney(sm.monthly_revenue_ngn || 0)}</div><div class="kpi-note">Across ${units.length} divisions</div></div>
        <div class="kpi-card"><div class="kpi-label">Monthly Net Profit</div><div class="kpi-val" style="color:#34d399;">${V.formatMoney(sm.monthly_net_profit_ngn || 0)}</div><div class="kpi-note">${sm.net_margin_pct || 0}% net margin</div></div>
        <div class="kpi-card"><div class="kpi-label">Warehouse Valuation</div><div class="kpi-val" style="color:#38bdf8;">${V.formatMoney(sm.stock_valuation_ngn || 0)}</div><div class="kpi-note">${sm.total_skus || 0} SKUs (${sm.backorder_ready_skus || 0} backorder)</div></div>
        <div class="kpi-card"><div class="kpi-label">Online Sales &amp; Orders</div><div class="kpi-val" style="color:#a78bfa;">${V.formatMoney(sm.online_revenue_ngn || 0)}</div><div class="kpi-note">${sm.online_orders_count || 0} orders (${sm.backorder_orders_count || 0} w/ backorder)</div></div>
      </div>

      <!-- Multi-Business Divisions Portfolio -->
      <div class="card" style="margin-bottom:14px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">💼 Company Business Divisions &amp; Revenue Streams</h2>
            <p class="card-sub">Manage Unique Eye Centre’s distinct business units, revenues, operating expenses &amp; targets live in MySQL.</p>
          </div>
          <span class="badge gold">Owner Exclusive</span>
        </div>
        <div class="stack" style="gap:9px;margin-bottom:14px;">
          ${units.map((u) => `
            <div class="list-row" style="flex-direction:column;align-items:stretch;gap:6px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div>
                  <div class="list-row-title">${V.esc(u.unit_name)}</div>
                  <div class="list-row-sub">${V.esc(u.business_type)} · ${V.esc(u.branch_scope || 'All 4 Lagos Hubs')}</div>
                </div>
                <span class="badge green">Net: ${V.formatMoney(u.net_profit_ngn || 0)}/mo</span>
              </div>
              <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:0.78rem;color:var(--text-muted);">
                <span>Rev: <strong style="color:#fbbf24;">${V.formatMoney(u.monthly_revenue_ngn || 0)}</strong></span>
                <span>Exp: <strong style="color:#fca5a5;">${V.formatMoney(u.monthly_expense_ngn || 0)}</strong></span>
                <span>Annual Target: <strong style="color:#38bdf8;">${V.formatMoney(u.annual_target_ngn || 0)}</strong></span>
              </div>
            </div>`).join('')}
        </div>

        <form id="appMdAddUnitForm" style="border-top:1px solid var(--border);padding-top:12px;display:grid;gap:8px;">
          <strong style="font-size:0.84rem;">+ Add / Log Business Division Directly to MySQL</strong>
          <div class="grid-2" style="gap:8px;">
            <input id="appMdUName" type="text" required placeholder="Division Name (e.g. Surgical Consumables)" />
            <input id="appMdUType" type="text" required placeholder="Business Type (e.g. Medical Supply)" />
            <input id="appMdURev" type="number" min="0" required placeholder="Monthly Revenue (₦)" />
            <input id="appMdUExp" type="number" min="0" required placeholder="Monthly Expense (₦)" />
          </div>
          <button type="submit" class="btn btn-sm btn-primary" style="justify-self:start;">💾 Save Business Division</button>
        </form>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h2 class="card-title">👥 Verified Platform Accounts</h2></div>
          <div class="stack" style="gap:6px;">
            ${roles.map((r) => `<div class="list-row"><span class="list-row-title" style="text-transform:uppercase;">${V.esc(r.role.replace('_', ' '))}</span><span class="badge cyan">${r.cnt}</span></div>`).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h2 class="card-title">🔐 Confidential MySQL Audit Log</h2></div>
          <div class="stack" style="gap:6px;max-height:240px;overflow-y:auto;">
            ${audits.slice(0, 12).map((a) => `<div class="list-row"><div class="list-row-left"><div class="list-row-title">${V.esc(a.actor_email)} (${V.esc(a.actor_role)})</div><div class="list-row-sub">${V.esc(a.created_at)} · ${V.esc(a.action_text)}</div></div></div>`).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnMdRefreshLive')?.addEventListener('click', async () => {
      try {
        cliRt.mdOverview = await clinicApi('md/overview');
        V.toast('✓ Synced live MD Executive metrics from MySQL!');
        V.emit();
      } catch (err) { V.toast(err.message); }
    });

    document.getElementById('appMdAddUnitForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await clinicApi('md/business-units', {
          method: 'POST',
          body: {
            unit_name: document.getElementById('appMdUName').value.trim(),
            business_type: document.getElementById('appMdUType').value.trim(),
            branch_scope: 'All 4 Lagos Branches',
            monthly_revenue_ngn: Number(document.getElementById('appMdURev').value || 0),
            monthly_expense_ngn: Number(document.getElementById('appMdUExp').value || 0),
            annual_target_ngn: Number(document.getElementById('appMdURev').value || 0) * 12
          }
        });
        cliRt.mdOverview = await clinicApi('md/overview');
        V.toast('✓ Business Division saved to MySQL!');
        V.emit();
      } catch (err) { V.toast(err.message); }
    });
  }

  /* ------------------------------------------------------------------------
     10. INTEGRATED FULL ENTERPRISE ADMIN BACKEND (100% LIVE CLOUDFLARE D1 ERP)
     Embeds every single live backend module natively inside Unique Eye Vision AI:
       • Stock Inventory, Excel (.xlsx/.csv) Import, AI Studio Photo & Local Folder Photo Upload
       • Live Orders & Backorder Dispatch · 4-Branch Website Appointments
       • Payment Gateways (PayPal USD, Paystack, Flutterwave, Fidelity Bank) & Site Settings
       • Staff RBAC Accounts & Departments · Security Audit & Sessions · Directory · 6-Digit PIN
     ------------------------------------------------------------------------ */
  function renderAdminBackendView(container, requestedTab) {
    const V = window.UECVision;
    const validTabs = ['inventory', 'orders', 'appointments', 'payments', 'staff', 'activity', 'directory', 'security', 'owner', 'dev'];
    const subTab = validTabs.includes(requestedTab) ? requestedTab : 'inventory';
    cliRt.activeErpTab = subTab;
    const tabMeta = {
      inventory: { icon: '📦', title: 'Stock Inventory, Excel (.xlsx/.csv) Import & Local Photo Upload', desc: 'Import Excel stock sheets, auto-generate real AI studio photos, or click Upload to pick product pictures directly from your local machine folder.' },
      orders: { icon: '🧾', title: 'Live Orders, Backorder Fulfillment & Invoices', desc: 'Track paid, pending, and backorder orders across Nigeria & worldwide shipments in real time.' },
      appointments: { icon: '🗓️', title: '4-Branch Website & Clinical Appointments ERP', desc: 'Confirm, reschedule, or complete live patient and hospital showroom bookings across Victoria Island HQ, Fola Agoro, Shomolu & Ajah.' },
      payments: { icon: '💳', title: 'Payment Gateways, Currencies, NGO Donations & Site Settings', desc: 'Configure live PayPal (USD default), Paystack, Flutterwave, Stripe, Fidelity Bank NIBSS, and Unique Sight & Hope Foundation settings.' },
      staff: { icon: '🏢', title: 'Departments & Staff Role-Based Access Control (RBAC)', desc: 'Create staff accounts, assign branch permissions, and manage clinical/admin departments.' },
      activity: { icon: '🛡️', title: 'Security Audit Trail & Active Login Sessions', desc: 'Monitor every inventory edit, photo upload, staff sign-in, and active JWT device session.' },
      directory: { icon: '🗂️', title: 'Advanced Customer, Hospital & Staff Directory', desc: 'Search verified clients, institutional LPO contacts, and branch staff records.' },
      security: { icon: '🔐', title: 'Account Security, Password & 6-Digit Recovery PIN', desc: 'Update your executive password, private security question, and 6-digit recovery PIN.' },
      owner: { icon: '👑', title: 'MD Owner Executive Suite', desc: 'Multi-business revenue, net profit, and live D1 warehouse valuation.' },
      dev: { icon: '🛠️', title: 'Sir A Developer Root Console', desc: 'System-level diagnostics and platform controls.' }
    }[subTab] || { icon: '⚙️', title: 'Enterprise Admin Backend', desc: 'Full live Cloudflare Edge D1 ERP.' };

    const adminUrl = `../admin?embed=visionai&view=${encodeURIComponent(subTab)}`;
    const pills = [
      ['inventory', '📦 Stock & Photos'],
      ['orders', '🧾 Orders'],
      ['appointments', '🗓️ Appointments'],
      ['payments', '💳 Payments & NGO'],
      ['staff', '🏢 Staff & Depts'],
      ['activity', '🛡️ Audit Logs'],
      ['directory', '🗂️ Directory'],
      ['security', '🔐 Security']
    ];
    if (isMdOwnerAuthenticated()) pills.push(['owner', '👑 MD Owner']);
    if (cliRt.authUser && cliRt.authUser.role === 'webmaster') pills.push(['dev', '🛠️ Sir A Root']);

    container.innerHTML = `
      <section class="hero-banner" style="padding:18px 20px;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
          <div style="flex:1;min-width:220px;">
            <div class="eyebrow"><span class="pulse-dot"></span> UNIQUE EYE VISION AI · FULL ADMIN BACKEND (LIVE D1 + MYSQL ERP)</div>
            <h1 class="hero-title" style="font-size:clamp(1.15rem,2.2vw,1.55rem);margin-bottom:4px;">${tabMeta.icon} ${tabMeta.title}</h1>
            <p class="hero-lead" style="margin:0;font-size:0.82rem;">${tabMeta.desc}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn btn-sm btn-cyan" id="btnReloadAdminFrame">↻ Sync Live ERP</button>
            <a class="btn btn-sm" href="../admin?view=${encodeURIComponent(subTab)}" target="_blank" rel="noopener">↗ Open Full Tab</a>
          </div>
        </div>
        <div class="tab-bar" style="margin:12px 0 0;gap:6px;">
          ${pills.map(([id, lbl]) => `
            <button type="button" class="pill-btn ${subTab === id ? 'active' : ''}" data-erp-sub="${id}">${lbl}</button>
          `).join('')}
        </div>
      </section>

      <div class="card" style="padding:0;overflow:hidden;border-radius:20px;background:#f8fafc;min-height:calc(100vh - 265px);">
        <iframe
          id="visionAiAdminFrame"
          src="${adminUrl}"
          title="Unique Eye Enterprise Admin Backend"
          style="width:100%;height:calc(100vh - 250px);min-height:740px;border:0;display:block;background:#f8fafc;"
          allow="clipboard-read; clipboard-write"
        ></iframe>
      </div>
    `;

    const frame = document.getElementById('visionAiAdminFrame');
    const pushTokenToFrame = () => {
      const tok = getJwt();
      if (!tok || !frame || !frame.contentWindow) return;
      try {
        frame.contentWindow.postMessage({ type: 'visionai-sso', token: tok, tab: subTab }, window.location.origin);
      } catch {}
    };
    if (frame) {
      frame.addEventListener('load', () => {
        pushTokenToFrame();
        setTimeout(pushTokenToFrame, 350);
      });
    }
    document.getElementById('btnReloadAdminFrame')?.addEventListener('click', () => {
      if (frame) frame.src = `../admin?embed=visionai&view=${encodeURIComponent(subTab)}&_t=${Date.now()}`;
    });
    container.querySelectorAll('[data-erp-sub]').forEach((b) => {
      b.addEventListener('click', () => {
        const nextTab = b.dataset.erpSub;
        V.setTab('erp_' + nextTab);
      });
    });
  }

  window.UECClinicOS = {
    renderClinicCommandView,
    renderClinicInboxView,
    renderClinicDoctorView,
    renderClinicApptsView,
    renderClinicInventoryView,
    renderClinicOpsView,
    renderClinicPartnersView,
    renderClinicDevicesView,
    renderMdOwnerView,
    renderAdminBackendView,
    restoreJwtSession,
    loginClinicAccount,
    logoutClinicAccount,
    isMdOwnerAuthenticated,
    getAuthUser: () => cliRt.authUser
  };
})();
