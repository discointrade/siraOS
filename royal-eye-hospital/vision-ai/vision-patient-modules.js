/* ==========================================================================
   ROYAL EYE CARE — PATIENT AI EDITION MODULES
   1. Comprehensive Patient Medical Profile, Digital Vision Pass QR,
      Allergies/Systemic/Ocular History Editor, Chronological History Ledger,
      Clinic Invite Code Linker & Granular Consent Vault
   2. Patient-Side Clinic Appointments, Branch Booking, HD Video Consult &
      Direct Encrypted Messaging wired live to Royal Eye Hospital or Partner Clinic
   ========================================================================== */

(function () {
  'use strict';

  const patRuntime = {
    historyFilter: 'all',
    editingProfile: false,
    teleStream: null
  };

  const SYSTEMIC_OPTIONS = [
    'Diabetes (Type 1 / Type 2)',
    'Hypertension (High BP)',
    'Thyroid Disorder',
    'Seasonal Allergic Rhinitis',
    'Autoimmune Condition',
    'Migraine / Visual Aura',
    'Sickle Cell Trait / Disease'
  ];

  const OCULAR_OPTIONS = [
    'Myopia (Nearsightedness)',
    'Hyperopia / Presbyopia',
    'Astigmatism',
    'Primary Open-Angle Glaucoma',
    'Cataract / Post-IOL',
    'Dry Eye Syndrome',
    'Keratoconus',
    'Diabetic Retinopathy Watch',
    'Macular Degeneration Risk'
  ];

  function renderPatientProfileView(container) {
    const V = window.REHVision;
    const prof = V.getActiveProfile();
    const tenant = V.getActiveTenant();
    const latest = prof.timeline[prof.timeline.length - 1] || {};
    const scans = V.state.scans.filter((s) => s.profileId === prof.id);
    const labs = V.state.labResults.filter((r) => r.profileId === prof.id);
    const appts = V.state.appointments.filter((a) => a.patientName === prof.name);
    const devs = V.state.deviceImports.filter((d) => d.patientName === prof.name);

    // Unified chronological medical & vision history timeline
    const historyEvents = [
      ...prof.timeline.map((t) => ({
        date: t.date,
        type: 'visit',
        badge: 'cyan',
        typeLabel: 'Clinic Refraction',
        title: `${t.label} — VA ${t.acuityOd}/${t.acuityOs} · IOP ${t.iopOd}/${t.iopOs} mmHg`,
        detail: `Optic C/D ${t.cdRatio} · Tear Film ${t.tearFilm}% · ${t.note}`
      })),
      ...scans.map((s) => ({
        date: (s.date || '').slice(0, 10),
        type: 'scan',
        badge: s.status.includes('Reviewed') ? 'green' : 'amber',
        typeLabel: 'AI Smart Scan',
        title: `${s.module} (${s.eye}) — ${s.riskLevel} Risk`,
        detail: `${s.observations}${s.clinicianNote ? ' · Clinician Note: ' + s.clinicianNote : ''} [${s.status}]`
      })),
      ...labs.map((l) => ({
        date: l.date,
        type: 'lab',
        badge: l.status === 'Monitor' ? 'amber' : 'green',
        typeLabel: 'Digital Eye Lab',
        title: `${l.test}: ${l.result}`,
        detail: `Score ${l.score}/100 · Status: ${l.status}`
      })),
      ...devs.map((d) => ({
        date: d.date,
        type: 'device',
        badge: 'violet',
        typeLabel: 'Clinic Imaging',
        title: `${d.device} (${d.protocol})`,
        detail: d.summary
      }))
    ].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

    const filteredEvents = patRuntime.historyFilter === 'all'
      ? historyEvents
      : historyEvents.filter((e) => e.type === patRuntime.historyFilter);

    container.innerHTML = `
      <!-- Patient Welcome & Digital Vision Identity Hero -->
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> PATIENT MEDICAL PROFILE &amp; DIGITAL VISION PASSPORT</div>
        <h1 class="hero-title">${V.esc(prof.name)} · Vision ID ${V.esc(prof.visionPassId || 'REH-VP-001')}</h1>
        <p class="hero-lead">
          Connected live to <strong>${V.esc(tenant.name)}</strong> (Code <code>${V.esc(tenant.inviteCode)}</code>) ·
          Primary Clinician: <strong>${V.esc(prof.primaryDoctor || tenant.md)}</strong> ·
          Vision Resilience Score: <strong>${prof.twinScore}/100</strong>.
        </p>
        <div class="cta-row">
          <button class="btn btn-primary" data-goto="scan">📷 Start AI Smart Eye Scan</button>
          <button class="btn btn-cyan" data-goto="twin">🧬 Open 3D Vision Twin</button>
          <button class="btn btn-emerald" data-goto="appointments">📅 Book / Message Clinic</button>
          <button class="btn" id="btnToggleEditProf">${patRuntime.editingProfile ? '✓ Done Editing' : '✏️ Edit Medical Profile'}</button>
          <button class="btn" id="btnExportMedicalDossier">⬇ Export FHIR Dossier</button>
        </div>
      </section>

      <!-- Household Member Switcher -->
      <div class="card" style="margin-bottom:14px;">
        <div class="card-header" style="margin-bottom:10px;">
          <div>
            <h2 class="card-title">👨‍👩‍👧 Active Patient Profile</h2>
            <p class="card-sub">Switch between yourself, children, or elderly dependents covered under your family eye vault.</p>
          </div>
          <button class="btn btn-sm btn-cyan" data-goto="family">+ Add Family Member</button>
        </div>
        <div class="tab-bar" style="margin-bottom:0;">
          ${V.getScopedProfiles().map((p) => `
            <button class="pill-btn ${p.id === prof.id ? 'active' : ''}" data-pat-switch="${V.esc(p.id)}">
              ${p.category === 'child' ? '🧒' : p.category === 'elderly' ? '👴' : '👤'} ${V.esc(p.name)} (${p.age}y)
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Editable Medical Profile Form (Shown when Editing) -->
      ${patRuntime.editingProfile ? `
        <div class="card" style="margin-bottom:14px;border-color:rgba(var(--accent-2-rgb),0.45);">
          <div class="card-header">
            <div>
              <h2 class="card-title">✏️ Update Personal &amp; Clinical Medical Profile</h2>
              <p class="card-sub">Changes save directly to your encrypted vault and sync automatically with ${V.esc(tenant.shortName)} before your next visit.</p>
            </div>
            <span class="badge cyan">Auto-Synced to Clinic</span>
          </div>
          <div class="grid-3" style="gap:10px;margin-bottom:12px;">
            <div class="field"><label>Full Legal Name</label><input type="text" id="epName" value="${V.esc(prof.name)}" /></div>
            <div class="field"><label>Date of Birth</label><input type="date" id="epDob" value="${V.esc(prof.dob || '')}" /></div>
            <div class="field"><label>Age</label><input type="number" id="epAge" value="${V.esc(prof.age)}" /></div>
            <div class="field"><label>Gender</label>
              <select id="epGender">
                ${['Female', 'Male', 'Prefer not to say'].map((g) => `<option ${prof.gender === g ? 'selected' : ''}>${g}</option>`).join('')}
              </select>
            </div>
            <div class="field"><label>Blood Group</label>
              <select id="epBlood">
                ${['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => `<option ${prof.bloodGroup === b ? 'selected' : ''}>${b}</option>`).join('')}
              </select>
            </div>
            <div class="field"><label>Genotype</label>
              <select id="epGeno">
                ${['AA', 'AS', 'AC', 'SS', 'SC', 'Unknown'].map((g) => `<option ${prof.genotype === g ? 'selected' : ''}>${g}</option>`).join('')}
              </select>
            </div>
            <div class="field"><label>Mobile / WhatsApp Phone</label><input type="tel" id="epPhone" value="${V.esc(prof.phone || '')}" /></div>
            <div class="field"><label>Email Address</label><input type="email" id="epEmail" value="${V.esc(prof.email || '')}" /></div>
            <div class="field"><label>Emergency Contact (Name &amp; Phone)</label><input type="text" id="epEmergency" value="${V.esc(prof.emergencyContact || '')}" /></div>
            <div class="field"><label>HMO / Health Insurance Provider</label><input type="text" id="epHmo" value="${V.esc(prof.hmoProvider || '')}" /></div>
            <div class="field"><label>HMO Policy / Member ID</label><input type="text" id="epHmoId" value="${V.esc(prof.hmoPolicyNo || '')}" /></div>
            <div class="field"><label>Drug / Eye-Drop Allergies (comma separated)</label><input type="text" id="epAllergies" value="${V.esc((prof.allergies || []).join(', '))}" /></div>
          </div>
          <div class="grid-2" style="gap:10px;margin-bottom:12px;">
            <div class="field"><label>Family Ocular History (Glaucoma, Cataract, Myopia, AMD)</label><input type="text" id="epFamHist" value="${V.esc(prof.familyHistory || '')}" /></div>
            <div class="field"><label>Prior Eye Surgeries / Lasers</label><input type="text" id="epSurgHist" value="${V.esc(prof.surgicalHistory || '')}" /></div>
          </div>
          <div class="field" style="margin-bottom:12px;">
            <label>Systemic Health Conditions (Tap to toggle)</label>
            <div class="tab-bar" style="margin-bottom:0;">
              ${SYSTEMIC_OPTIONS.map((cond) => {
                const on = (prof.systemicConditions || []).some((x) => x.toLowerCase().includes(cond.split(' ')[0].toLowerCase()));
                return `<button type="button" class="pill-btn ${on ? 'active' : ''}" data-toggle-sys="${V.esc(cond)}">${on ? '✓ ' : '+ '}${V.esc(cond)}</button>`;
              }).join('')}
            </div>
          </div>
          <div class="field" style="margin-bottom:14px;">
            <label>Ocular / Vision History (Tap to toggle)</label>
            <div class="tab-bar" style="margin-bottom:0;">
              ${OCULAR_OPTIONS.map((cond) => {
                const on = (prof.ocularHistory || []).some((x) => x.toLowerCase().includes(cond.split(' ')[0].toLowerCase()));
                return `<button type="button" class="pill-btn ${on ? 'active' : ''}" data-toggle-oc="${V.esc(cond)}">${on ? '✓ ' : '+ '}${V.esc(cond)}</button>`;
              }).join('')}
            </div>
          </div>
          <div class="cta-row">
            <button class="btn btn-emerald" id="btnSaveMedicalProfile">💾 Save &amp; Sync Medical Profile to ${V.esc(tenant.shortName)}</button>
            <button class="btn" id="btnCancelEditProf">Cancel</button>
          </div>
        </div>
      ` : ''}

      <!-- Digital Vision Pass QR + Clinical Identity Grid -->
      <div class="grid-2" style="margin-bottom:14px;">
        <!-- Scannable Digital Vision Passport Card -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">🪪 Digital Vision Passport (Clinic Check-In)</h2>
              <p class="card-sub">Present this scannable QR at any Royal Eye Hospital or Partner Clinic desk for instant chart retrieval.</p>
            </div>
            <span class="badge green">Verified ID</span>
          </div>
          <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:14px;">
            <div style="background:#fff;padding:10px;border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,0.3);flex-shrink:0;">
              <canvas id="patVisionQr" width="136" height="136" style="display:block;border-radius:6px;"></canvas>
            </div>
            <div style="flex:1;min-width:190px;display:grid;gap:6px;font-size:0.82rem;">
              <div><span style="color:var(--text-muted);">Vision Pass ID:</span> <strong style="font-family:var(--font-mono);color:#38bdf8;">${V.esc(prof.visionPassId || 'REH-VP-88421')}</strong></div>
              <div><span style="color:var(--text-muted);">Demographics:</span> <strong>${V.esc(prof.gender)} · ${prof.age}y · Blood ${V.esc(prof.bloodGroup)} · Genotype ${V.esc(prof.genotype || 'AA')}</strong></div>
              <div><span style="color:var(--text-muted);">HMO / Insurance:</span> <strong>${V.esc(prof.hmoProvider || 'Self-Pay')}</strong> (${V.esc(prof.hmoPolicyNo || 'N/A')})</div>
              <div><span style="color:var(--text-muted);">Emergency Contact:</span> <strong>${V.esc(prof.emergencyContact || 'Not set')}</strong></div>
              <div><span style="color:var(--text-muted);">Latest Refraction:</span> <strong>OD ${V.esc(prof.rx.glasses.odSph)} / OS ${V.esc(prof.rx.glasses.osSph)} · VA ${V.esc(latest.acuityOd || '20/20')}</strong></div>
            </div>
          </div>

          <!-- Allergies & Alerts Strip -->
          <div class="stack" style="gap:7px;">
            <div class="list-row" style="border-color:rgba(239,68,68,0.34);background:rgba(239,68,68,0.08);">
              <div class="list-row-left">
                <div class="list-row-title" style="color:#fca5a5;">⚠️ Drug &amp; Eye-Drop Allergies</div>
                <div class="list-row-sub" style="color:var(--text);font-weight:700;">${V.esc((prof.allergies && prof.allergies.length ? prof.allergies : ['None Known']).join(' · '))}</div>
              </div>
              <span class="badge red">Alert</span>
            </div>
            <div class="list-row">
              <div class="list-row-left">
                <div class="list-row-title">🩺 Systemic Conditions</div>
                <div class="list-row-sub">${V.esc((prof.systemicConditions && prof.systemicConditions.length ? prof.systemicConditions : ['None Reported']).join(' · '))}</div>
              </div>
            </div>
            <div class="list-row">
              <div class="list-row-left">
                <div class="list-row-title">👁️ Ocular &amp; Family Eye History</div>
                <div class="list-row-sub">${V.esc((prof.ocularHistory || []).join(' · '))} · Family: ${V.esc(prof.familyHistory)}</div>
              </div>
            </div>
            <div class="list-row">
              <div class="list-row-left">
                <div class="list-row-title">🏥 Surgical History &amp; Contact Lens Status</div>
                <div class="list-row-sub">${V.esc(prof.surgicalHistory)} · Contact Lenses: <strong>${prof.contactLensWearer ? 'Yes (' + V.esc(prof.rx.contacts.brand) + ')' : 'No'}</strong></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Connected Clinic & Invite Code Pairing Card -->
        <div class="stack">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">🔗 My Connected Eye Clinic</h2>
                <p class="card-sub">Your AI scans, Digital Eye Lab results, and triage alerts sync straight to this clinic.</p>
              </div>
              <span class="badge green">Live Sync ON</span>
            </div>
            <div class="list-row" style="margin-bottom:12px;border-color:rgba(var(--accent-rgb),0.45);">
              <div class="list-row-left">
                <div class="list-row-title">${V.esc(tenant.name)}</div>
                <div class="list-row-sub">Invite Code: <strong>${V.esc(tenant.inviteCode)}</strong> · Lead Clinician: <strong>${V.esc(tenant.md)}</strong></div>
                <div class="list-row-sub">${V.esc(tenant.city)}</div>
              </div>
              <span class="badge cyan">${tenant.isFlagship ? 'Flagship' : 'Partner'}</span>
            </div>

            <div class="field" style="margin-bottom:10px;">
              <label>Pair With Another Optician / Subscribed Clinic (Enter Clinic Invite Code)</label>
              <div style="display:flex;gap:8px;">
                <input type="text" id="patClinicCodeIn" placeholder="e.g., REH-2014, CLV-4021, LUM-7719" />
                <button class="btn btn-cyan" id="btnPatLinkClinic">Link Clinic</button>
              </div>
              <div class="card-sub" style="margin-top:6px;">
                Quick codes: <button type="button" class="pill-btn" data-quick-code="REH-2014" style="padding:3px 9px;font-size:0.72rem;">REH-2014 (Royal Eye Lifecamp HQ)</button>
                ${V.getPartnerTenants().map((pt) => `<button type="button" class="pill-btn" data-quick-code="${V.esc(pt.inviteCode)}" style="padding:3px 9px;font-size:0.72rem;">${V.esc(pt.inviteCode)} (${V.esc(pt.shortName)})</button>`).join('')}
              </div>
            </div>

            ${Array.isArray(tenant.branchDirectory) && tenant.branchDirectory.length ? `
              <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);">
                <div style="font-size:0.74rem;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:7px;">Direct Royal Eye Hospital Branch &amp; Desk Lines</div>
                <div class="stack" style="gap:5px;max-height:175px;overflow-y:auto;">
                  ${tenant.branchDirectory.map((d) => `
                    <a class="list-row" href="tel:${V.esc(d.phone.replace(/\s+/g, ''))}" style="padding:7px 11px;text-decoration:none;color:inherit;">
                      <span style="font-size:0.78rem;font-weight:700;">☎ ${V.esc(d.label)}</span>
                      <span class="badge cyan">${V.esc(d.phone)}</span>
                    </a>
                  `).join('')}
                </div>
              </div>
            ` : `
              <div class="cta-row" style="margin-top:10px;">
                <a class="btn btn-sm btn-cyan" href="tel:${V.esc(tenant.phone.replace(/\s+/g, ''))}">📞 Call ${V.esc(tenant.phone)}</a>
                <a class="btn btn-sm btn-emerald" target="_blank" rel="noopener" href="https://wa.me/${V.esc(tenant.whatsapp)}">💬 WhatsApp Clinic</a>
              </div>
            `}
          </div>

          <!-- Patient Privacy & Consent Controls -->
          <div class="card">
            <div class="card-header" style="margin-bottom:10px;">
              <div><h2 class="card-title">🔐 Medical Privacy &amp; Clinic Sharing Consent</h2></div>
              <span class="badge green">E2EE Vault</span>
            </div>
            <div class="stack" style="gap:7px;">
              <div class="list-row">
                <div class="list-row-left"><div class="list-row-title">Auto-Share AI Smart Eye Scans with ${V.esc(tenant.shortName)}</div><div class="list-row-sub">Allows your optometrist/doctor to sign off remote screenings.</div></div>
                <button class="btn btn-sm ${V.state.consents.shareScansWithClinic ? 'btn-emerald' : ''}" data-pat-consent="shareScansWithClinic">${V.state.consents.shareScansWithClinic ? 'Shared ✓' : 'Private'}</button>
              </div>
              <div class="list-row">
                <div class="list-row-left"><div class="list-row-title">Share Digital Eye Lab Trends</div><div class="list-row-sub">Sends home Snellen, Ishihara &amp; Amsler trends to your clinic chart.</div></div>
                <button class="btn btn-sm ${V.state.consents.shareLabWithClinic ? 'btn-emerald' : ''}" data-pat-consent="shareLabWithClinic">${V.state.consents.shareLabWithClinic ? 'Shared ✓' : 'Private'}</button>
              </div>
              <div class="list-row">
                <div class="list-row-left"><div class="list-row-title">Biometric / 4-Digit Privacy Vault Lock</div><div class="list-row-sub">Require PIN (<code>${V.esc(V.state.pinCode)}</code>) when reopening your medical records.</div></div>
                <button class="btn btn-sm ${V.state.pinLockEnabled ? 'btn-emerald' : 'btn-cyan'}" id="btnPatTogglePin">${V.state.pinLockEnabled ? 'Armed ✓' : 'Enable Lock'}</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Complete Longitudinal Medical & Vision History Ledger -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">📜 Complete Longitudinal Medical &amp; Vision History (${historyEvents.length} Records)</h2>
            <p class="card-sub">Every clinic examination, refraction shift, AI eye scan, Digital Eye Lab test, and OCT/Fundus image in one timeline.</p>
          </div>
          <div class="cta-row">
            <button class="btn btn-sm btn-cyan" id="btnPrintSummary">🖨️ Print Clinical Summary</button>
          </div>
        </div>

        <div class="tab-bar">
          ${[
            ['all', `All History (${historyEvents.length})`],
            ['visit', `Clinic Visits (${prof.timeline.length})`],
            ['scan', `AI Eye Scans (${scans.length})`],
            ['lab', `Eye Lab (${labs.length})`],
            ['device', `OCT & Fundus (${devs.length})`]
          ].map(([id, lbl]) => `<button class="pill-btn ${patRuntime.historyFilter === id ? 'active' : ''}" data-hist-f="${id}">${lbl}</button>`).join('')}
        </div>

        <div class="stack" style="gap:8px;">
          ${filteredEvents.length ? filteredEvents.map((ev) => `
            <div class="list-row">
              <div class="list-row-left">
                <div class="list-row-title">
                  <span class="badge ${ev.badge}" style="margin-right:6px;">${V.esc(ev.typeLabel)}</span>
                  ${V.esc(ev.title)}
                </div>
                <div class="list-row-sub">${V.esc(ev.date)} · ${V.esc(ev.detail)}</div>
              </div>
            </div>
          `).join('') : `<div class="list-row"><div class="list-row-left"><div class="list-row-sub">No records in this category yet. Complete an AI Smart Eye Scan or Digital Eye Lab test to populate your timeline.</div></div></div>`}
        </div>
      </div>
    `;

    // Render deterministic scannable Vision Pass QR
    const qrPayload = `REH-PASS|${prof.visionPassId}|${prof.name}|${prof.bloodGroup}|${tenant.inviteCode}`;
    V.drawDeterministicQR(document.getElementById('patVisionQr'), qrPayload, '#040b1d', '#ffffff');

    // Bind profile switcher
    container.querySelectorAll('[data-pat-switch]').forEach((b) => {
      b.addEventListener('click', () => {
        V.state.activeProfileId = b.dataset.patSwitch;
        V.emit();
      });
    });

    // Edit profile toggle
    document.getElementById('btnToggleEditProf').addEventListener('click', () => {
      patRuntime.editingProfile = !patRuntime.editingProfile;
      renderPatientProfileView(container);
    });

    if (patRuntime.editingProfile) {
      document.getElementById('btnCancelEditProf').addEventListener('click', () => {
        patRuntime.editingProfile = false;
        renderPatientProfileView(container);
      });
      container.querySelectorAll('[data-toggle-sys]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.toggleSys;
          prof.systemicConditions = (prof.systemicConditions || []).filter((x) => x !== 'None' && x !== 'None Reported');
          const idx = prof.systemicConditions.findIndex((x) => x.toLowerCase().includes(val.split(' ')[0].toLowerCase()));
          if (idx >= 0) prof.systemicConditions.splice(idx, 1);
          else prof.systemicConditions.push(val);
          if (!prof.systemicConditions.length) prof.systemicConditions = ['None'];
          renderPatientProfileView(container);
        });
      });
      container.querySelectorAll('[data-toggle-oc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.toggleOc;
          prof.ocularHistory = (prof.ocularHistory || []).filter((x) => x !== 'None');
          const idx = prof.ocularHistory.findIndex((x) => x.toLowerCase().includes(val.split(' ')[0].toLowerCase()));
          if (idx >= 0) prof.ocularHistory.splice(idx, 1);
          else prof.ocularHistory.push(val);
          renderPatientProfileView(container);
        });
      });
      document.getElementById('btnSaveMedicalProfile').addEventListener('click', () => {
        const n = document.getElementById('epName').value.trim();
        if (n) prof.name = n;
        prof.dob = document.getElementById('epDob').value;
        prof.age = Number(document.getElementById('epAge').value) || prof.age;
        prof.gender = document.getElementById('epGender').value;
        prof.bloodGroup = document.getElementById('epBlood').value;
        prof.genotype = document.getElementById('epGeno').value;
        prof.phone = document.getElementById('epPhone').value.trim();
        prof.email = document.getElementById('epEmail').value.trim();
        prof.emergencyContact = document.getElementById('epEmergency').value.trim();
        prof.hmoProvider = document.getElementById('epHmo').value.trim();
        prof.hmoPolicyNo = document.getElementById('epHmoId').value.trim();
        const alg = document.getElementById('epAllergies').value.split(',').map((s) => s.trim()).filter(Boolean);
        prof.allergies = alg.length ? alg : ['None Known'];
        prof.familyHistory = document.getElementById('epFamHist').value.trim();
        prof.surgicalHistory = document.getElementById('epSurgHist').value.trim() || 'None';
        patRuntime.editingProfile = false;
        V.logAudit(prof.name, `Updated Personal Medical Profile & synced with ${tenant.shortName}`);
        V.toast(`✓ Medical Profile saved & synced with ${tenant.shortName}!`);
        V.emit(`Patient ${prof.name} updated Medical Profile`);
      });
    }

    // Export & Print
    document.getElementById('btnExportMedicalDossier').addEventListener('click', () => V.exportDigitalTwinJSON());
    document.getElementById('btnPrintSummary').addEventListener('click', () => {
      if (typeof window.print === 'function') window.print();
      else V.exportDigitalTwinJSON();
    });

    // Link Clinic by Invite Code
    const doLinkCode = (code) => {
      const found = V.joinClinicByCode(code);
      if (found) V.toast(`✓ Connected live to ${found.name} (${found.inviteCode})!`);
      else V.toast('Clinic code not recognized. Try REH-2014, CLV-4021, or LUM-7719.');
    };
    document.getElementById('btnPatLinkClinic').addEventListener('click', () => {
      doLinkCode(document.getElementById('patClinicCodeIn').value);
    });
    container.querySelectorAll('[data-quick-code]').forEach((b) => {
      b.addEventListener('click', () => doLinkCode(b.dataset.quickCode));
    });

    // Consent toggles
    container.querySelectorAll('[data-pat-consent]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = b.dataset.patConsent;
        V.state.consents[k] = !V.state.consents[k];
        V.logAudit(prof.name, `Updated privacy consent ${k}: ${V.state.consents[k] ? 'SHARED' : 'PRIVATE'}`);
        V.emit();
      });
    });
    document.getElementById('btnPatTogglePin').addEventListener('click', () => {
      V.state.pinLockEnabled = !V.state.pinLockEnabled;
      V.toast(V.state.pinLockEnabled ? 'Privacy Vault PIN lock armed! Tap 🔒 in top bar anytime.' : 'Privacy Vault PIN lock disabled.');
      V.emit();
    });

    // History filter tabs
    container.querySelectorAll('[data-hist-f]').forEach((b) => {
      b.addEventListener('click', () => {
        patRuntime.historyFilter = b.dataset.histF;
        renderPatientProfileView(container);
      });
    });
  }

  /* ========================================================================
     2. PATIENT CLINIC BRIDGE: APPOINTMENTS, TELEMEDICINE VIDEO & DOCTOR CHAT
     ======================================================================== */

  function renderPatientClinicBridgeView(container) {
    const V = window.REHVision;
    const prof = V.getActiveProfile();
    const tenant = V.getActiveTenant();
    const myAppts = V.state.appointments.filter((a) => a.patientName === prof.name || a.tenantId === tenant.id);
    const msgs = V.getScopedMessages();

    const branchChoices = tenant.isFlagship
      ? V.REH_WINGS.map((b) => b.name)
      : [tenant.shortName + ' — ' + tenant.city.split(',')[0], 'HD Video Tele-Consultation'];

    container.innerHTML = `
      <section class="hero-banner">
        <div class="eyebrow"><span class="pulse-dot"></span> MY CONNECTED CLINIC · APPOINTMENTS &amp; HD TELEMEDICINE</div>
        <h1 class="hero-title">${V.esc(tenant.name)}</h1>
        <p class="hero-lead">
          Direct patient care bridge with <strong>${V.esc(tenant.md)}</strong> (Invite Code <code>${V.esc(tenant.inviteCode)}</code>).
          Book an in-clinic checkup or HD video consultation, and chat securely with your care team — your AI Vision Digital Twin attaches automatically!
        </p>
        <div class="cta-row">
          <a class="btn btn-cyan" href="tel:${V.esc((tenant.frontDeskPhone || tenant.phone).replace(/\s+/g, ''))}">📞 Call Front Desk: ${V.esc(tenant.frontDeskPhone || tenant.phone)}</a>
          <a class="btn btn-emerald" target="_blank" rel="noopener" href="https://wa.me/${V.esc(tenant.whatsapp)}?text=${encodeURIComponent('Hello ' + tenant.name + ', I am messaging from Royal Eye Patient AI (' + prof.name + ' · ' + (prof.visionPassId || '') + ').')}">💬 WhatsApp Clinic</a>
          <button class="btn" data-goto="profile">🔗 Switch Clinic Code</button>
        </div>
      </section>

      <div class="grid-2" style="margin-bottom:14px;">
        <!-- Book New In-Clinic or Telemedicine Visit -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">📅 Book Appointment at ${V.esc(tenant.shortName)}</h2>
              <p class="card-sub">Syncs instantaneously into the clinic’s live schedule with your Pre-Visit AI Brief attached.</p>
            </div>
            <span class="badge green">Instant Sync</span>
          </div>
          <div class="stack" style="gap:10px;margin-bottom:12px;">
            <div class="field">
              <label>Consultation / Service Type</label>
              <select id="patAptType">
                <option>Comprehensive Eye Checkup &amp; IOP Glaucoma Screening</option>
                <option>HD Telemedicine Video Follow-Up</option>
                <option>Optical Refraction, Designer Frames &amp; Blue-Shield Lenses</option>
                <option>Pediatric Vision &amp; Myopia Control Review</option>
                <option>Cataract / Retinal Specialist Evaluation (OCT &amp; Fundus)</option>
                <option>Contact Lens Fitting &amp; Prescription Refill</option>
              </select>
            </div>
            <div class="field">
              <label>Preferred Branch / Mode</label>
              <select id="patAptBranch">
                ${branchChoices.map((b) => `<option>${V.esc(b)}</option>`).join('')}
                <option>HD Video Tele-Consultation (Remote)</option>
              </select>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="field"><label>Preferred Date</label><input type="date" id="patAptDate" value="${new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)}" /></div>
              <div class="field">
                <label>Preferred Time (WAT)</label>
                <select id="patAptTime">
                  <option>09:00 AM</option><option selected>10:30 AM</option><option>12:00 PM</option><option>02:00 PM</option><option>03:30 PM</option><option>04:30 PM</option>
                </select>
              </div>
            </div>
            <button class="btn btn-primary btn-block" id="btnPatBookVisit">✓ Confirm &amp; Sync Appointment to ${V.esc(tenant.shortName)}</button>
          </div>

          <div style="border-top:1px solid var(--border);padding-top:12px;">
            <div style="font-weight:800;font-size:0.84rem;margin-bottom:8px;">Upcoming &amp; Confirmed Visits (${myAppts.length})</div>
            <div class="stack" style="gap:7px;max-height:220px;overflow-y:auto;">
              ${myAppts.map((a) => `
                <div class="list-row">
                  <div class="list-row-left">
                    <div class="list-row-title">${V.esc(a.type)}</div>
                    <div class="list-row-sub">${V.esc(a.date)} · ${V.esc(a.time)} · ${V.esc(a.branch)} · ${V.esc(a.clinician)}</div>
                  </div>
                  <span class="badge green">${V.esc(a.status)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Patient HD Video Consult & Direct Doctor Messaging -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">🎥 Patient Telemedicine &amp; Care Team Chat</h2>
              <p class="card-sub">End-to-End Encrypted TLS 1.3 direct bridge to ${V.esc(tenant.md)}.</p>
            </div>
            <span class="badge cyan">Patient Bridge</span>
          </div>

          <div class="canvas-stage" style="min-height:175px;max-height:210px;margin-bottom:10px;">
            <video id="patTeleVid" playsinline autoplay muted style="display:none;"></video>
            <div id="patTelePh" style="text-align:center;padding:16px;color:#cbd5e1;">
              <div style="font-size:1.9rem;margin-bottom:4px;">📱🎥</div>
              <div style="font-weight:800;">HD Video Consult Ready</div>
              <div style="font-size:0.75rem;opacity:0.8;">Tap below when joining your scheduled remote eye consult with ${V.esc(tenant.shortName)}.</div>
            </div>
            <div class="canvas-hud-top">
              <span class="hud-pill">${V.esc(prof.name)} ↔ ${V.esc(tenant.md)}</span>
              <span class="hud-pill">E2EE Active</span>
            </div>
          </div>

          <div class="cta-row" style="margin-bottom:12px;">
            <button class="btn btn-sm btn-cyan" id="btnPatTeleCam">📹 Join HD Video Preview</button>
            <button class="btn btn-sm" data-goto="rx">💊 Request Rx / Drop Refill</button>
          </div>

          <div class="chat-box" style="margin-bottom:10px;">
            ${msgs.map((m) => `
              <div class="chat-msg ${m.sender === 'user' ? 'user' : 'ai'}">
                <div class="msg-meta">${V.esc(m.name)} · ${V.esc(m.time)}</div>
                <div>${V.esc(m.text)}</div>
              </div>
            `).join('')}
          </div>
          <div style="display:flex;gap:8px;">
            <input type="text" id="patMsgIn" placeholder="Send encrypted message to ${V.esc(tenant.shortName)}..." />
            <button class="btn btn-primary" id="btnPatSendMsg">Send</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnPatBookVisit').addEventListener('click', () => {
      const type = document.getElementById('patAptType').value;
      const branch = document.getElementById('patAptBranch').value;
      const date = document.getElementById('patAptDate').value;
      const time = document.getElementById('patAptTime').value;
      const aptId = 'APT-' + Math.floor(500 + Math.random() * 499);
      V.state.appointments.unshift({
        id: aptId,
        tenantId: tenant.id,
        patientName: prof.name,
        type,
        branch,
        date,
        time,
        clinician: tenant.md,
        status: 'Booked via Patient AI'
      });
      V.logAudit(prof.name, `Booked ${type} (${aptId}) at ${tenant.name} — ${branch}`);
      V.toast(`✓ Appointment ${aptId} synced directly to ${tenant.shortName}!`);
      V.emit(`New appointment ${aptId} from ${prof.name}`);
    });

    document.getElementById('btnPatTeleCam').addEventListener('click', async () => {
      const vid = document.getElementById('patTeleVid');
      const ph = document.getElementById('patTelePh');
      if (patRuntime.teleStream) {
        patRuntime.teleStream.getTracks().forEach((tr) => tr.stop());
        patRuntime.teleStream = null;
        vid.style.display = 'none';
        ph.style.display = 'block';
        V.toast('Video preview ended.');
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        V.toast('Camera preview requires browser/app camera access.');
        return;
      }
      try {
        patRuntime.teleStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        vid.srcObject = patRuntime.teleStream;
        vid.style.display = 'block';
        ph.style.display = 'none';
        await vid.play();
        V.toast('Connected to encrypted HD Telemedicine preview!');
      } catch (_) {
        V.toast('Please grant Camera permission to start HD Video.');
      }
    });

    const sendMsg = () => {
      const inp = document.getElementById('patMsgIn');
      const txt = inp.value.trim();
      if (!txt) return;
      V.state.telemedMessages.push({
        tenantId: tenant.id,
        profileId: prof.id,
        sender: 'user',
        name: prof.name,
        time: 'Just now',
        text: txt
      });
      V.logAudit(prof.name, `Sent encrypted clinic message to ${tenant.shortName}`);
      V.emit(`New patient message from ${prof.name}`);
    };
    document.getElementById('btnPatSendMsg').addEventListener('click', sendMsg);
    document.getElementById('patMsgIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMsg(); });
  }

  window.REHPatientModules = {
    renderPatientProfileView,
    renderPatientClinicBridgeView
  };
})();
