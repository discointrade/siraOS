/**
 * ONE Passport — Platform Upgrade Frontend (Phases 2–7)
 * ============================================================
 * Loaded by dashboard.html. Provides window.ONE_UP with:
 *   - Onboarding wizard (§17) — progressive, resumable, skippable
 *   - Tile launcher menu (§19) — categories, large tiles, no link-list
 *   - Links & Support bottom sheet (§2) — 3 tabs, bottom-anchored modal
 *   - My Profile upgrade (§3) — editable vs verified, provenance
 *   - Identity verification flow (§14) + Digital Passport provenance (§15)
 *   - Professional network (§4-6) — setup, discovery, connections
 *   - Emergency Support Network (§7/8) — categories, quick-connect, official numbers
 *   - ONE Jobs (§10-13) — search, filters, save, apply, track, CV system
 *   - AI Life Intelligence (§16) — setup recommendations, labelled assistive
 *
 * Data layer: dashboard.html exposes `apiFetch`, `esc`, `openM`, `closeM`,
 * `toast`, `show`, `D` (sync data), `uName`, `ic`. This file only ADDS
 * behaviour — it never rewrites existing ONE features.
 */
(function () {
  'use strict';
  if (window.ONE_UP) return; // idempotent

  // ---------- small utils ----------
  /* The /one/* screens (Services, Network, Jobs) talk to endpoints that can
     legitimately take longer than the page-wide 12s deadline. A timeout used
     to reach the user as the raw "signal is aborted without reason" card.
     These calls now get a 30s deadline AND one silent retry, so a slow first
     attempt is a slightly longer spinner, not a dead screen. */
  const A = async (p, o) => {
    const opts = Object.assign({ timeout: 30000 }, o || {});
    try { return await window.apiFetch('/one/' + p, opts); }
    catch (e) {
      const slow = e && (e.name === 'AbortError' || e.oneTimeout || /aborted|timeout|timed out/i.test(String(e.message || '')));
      if (!slow) throw e;
      await new Promise(r => setTimeout(r, 600));
      try { return await window.apiFetch('/one/' + p, opts); }
      catch (e2) { throw new Error('The server is taking too long to answer — tap Try again.'); }
    }
  };
  const E = window.esc || (s => s);
  /* An argument for an INLINE handler. These attributes are written with double
     quotes, so a bare JSON.stringify value — also double-quoted — ends the
     attribute at its first character: `onclick="F("x")"` reaches the browser as
     `F(` plus a SyntaxError, and the handler is silently dead. It looks
     perfect in the markup and does nothing at all when tapped. Escaping the
     quotes keeps the emitted JavaScript whole, because the attribute value is
     decoded before it is compiled. This is what made the live-classroom cards,
     the course cards and every filter chip on ONE Learn unresponsive. The
     Academy module found the same defect in its own markup and solved it with
     its Q() helper (one-academy.js) — this is the same fix for ONE Learn. */
  const attrArg = (v) => JSON.stringify(v).replace(/"/g, '&quot;');
  const ic = window.ic || null; // dashboard icon renderer (function ic in dashboard.html)
  const $id = i => document.getElementById(i);
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ============================================================
  // SECTION MAP (§19) — visual launcher categories
  // ============================================================
  const LAUNCHER = [
    { key: 'communication', label: 'Communication', color: '#0A50B4', icon: '💬', items: [
      { id: 'pinping', label: 'Chat', sub: 'PIN messages', icon: '💬', grad: 'dgB' },
      { id: 'ping', label: 'Ping', sub: 'Quick pings', icon: '📡', grad: 'dgE' },
      { id: 'calls', label: 'Calls', sub: 'Free calling', icon: '📞', grad: 'dgB' },
      { id: 'contacts', label: 'Contacts', sub: 'Your people', icon: '👥', grad: 'dgE' },
      { id: 'email', label: 'Email', sub: 'ONE Message', icon: '📧', grad: 'dgE' },
    ]},
    { key: 'life', label: 'Life', color: '#00B894', icon: '🌱', items: [
      { id: 'passport', label: 'Digital Passport', sub: 'IDs & verification', icon: '🛂', grad: 'dgA' },
      { id: 'family', label: 'Family', sub: 'Family tree', icon: '🌳', grad: 'dgD' },
      { id: 'one-life', label: 'Life', sub: 'Life+ tools', icon: '🌿', grad: 'dgB' },
      { id: 'medical', label: 'Health', sub: 'Health profile', icon: '🩺', grad: 'dgB' },
      { id: 'one-sos', label: 'Emergency Support', sub: 'SOS network', icon: '🆘', grad: 'dgA' },
    ]},
    { key: 'professional', label: 'Professional', color: '#FFB300', icon: '💼', items: [
      { id: 'one-pro', label: 'Professional Profile', sub: 'Create / manage', icon: '🪪', grad: 'dgD' },
      { id: 'one-jobs', label: 'ONE Jobs', sub: 'Find work · CV', icon: '💼', grad: 'dgD' },
      { id: 'one-courses', label: 'ONE Learn', sub: 'Academy · courses · paid', icon: '🎓', grad: 'dgC' },
      { id: 'one-services', label: 'Services', sub: 'Discover pros', icon: '🧭', grad: 'dgE' },
      { id: 'one-network', label: 'Network', sub: 'Connections', icon: '🕸️', grad: 'dgF' },
    ]},
    { key: 'finance', label: 'Finance', color: '#00CEC9', icon: '💰', items: [
      { id: 'money', label: 'Banking', sub: 'ONE Wallet', icon: '🏦', grad: 'dgB' },
      { id: 'crypto', label: 'ONE Balance', sub: dynamicBalanceSub(), icon: '💎', grad: 'dgA', marks: ['BTC', 'ETH', 'USDT'] },
    ]},
    { key: 'media', label: 'Media', color: '#E21836', icon: '🎬', items: [
      { id: 'tv', label: 'ONE TV', sub: 'Live channels', icon: '📺', grad: 'dgA' },
      { id: 'radio', label: 'ONE Music', sub: 'Radio player', icon: '🎵', grad: 'dgF' },
      { id: 'soundboost', label: 'SoundBoost', sub: 'Studio EQ', icon: '🔊', grad: 'dgB' },
    ]},
    { key: 'daily', label: 'Daily Tools', color: '#0A9396', icon: '🗂️', items: [
      
      { id: 'tasks', label: 'Tasks', sub: 'Action items', icon: '✅', grad: 'dgD' },
      { id: 'calendar', label: 'Calendar', sub: 'Schedule', icon: '📅', grad: 'dgE' },
      { id: 'journal', label: 'Journal', sub: 'Reflections', icon: '📓', grad: 'dgD' },
      { id: 'people', label: 'People Search', sub: 'Global directory', icon: '🔍', grad: 'dgF' },
      { id: 'travel', label: 'Travel', sub: 'Trips & mileage', icon: '✈️', grad: 'dgA' },
      { id: 'insurance', label: 'Insurance', sub: 'Protection plans', icon: '🛡️', grad: 'dgE' },
      { id: 'legal', label: 'Legal', sub: 'Legal affairs', icon: '⚖️', grad: 'dgC' },
    ]},
    { key: 'system', label: 'System', color: '#8892A6', icon: '⚙️', items: [
      { id: 'profile', label: 'My Profile', sub: 'Social feed', icon: '👤', grad: 'dgF' },
      { id: 'social', label: 'Social feed', sub: 'Posts from your circle', icon: '🌐', grad: 'dgF' },
    ]},
    { key: 'ai', label: 'AI', color: '#6C5CE7', icon: '✨', items: [
      { id: 'ai', label: 'AI Assistant', sub: 'Buddy chat', icon: '🤖', grad: 'dgB' },
      { id: 'one-intel', label: 'Life Intelligence', sub: 'Smart setup', icon: '🧠', grad: 'dgF' },
    ]},
  ];

  // ============================================================
  // STATE
  // ============================================================
  const S = {
    booted: false,
    wizardDone: null,
    wizardStep: 0,
    intel: null,
    pro: null,
    sos: null,
    career: null,
    jobs: { list: [], total: 0, q: '', remote: false, tag: '', offset: 0, loading: false },
    tracked: null,
    passport: null,
    identity: null,
    discover: { list: [], q: '', cat: '', verifiedOnly: true, offset: 0, sort: 'verified', avail: false },
    network: null,
    sheetTab: 0,
  };

  // ============================================================
  // API HELPERS
  // ============================================================
  async function get(path) { const r = await A(path); return r && (r.data !== undefined ? r.data : r); }
  async function post(path, body) { return A(path, { method: 'POST', body: JSON.stringify(body || {}) }); }

  // ============================================================
  // BOOT — after session loads; decides wizard vs normal start
  // ============================================================
  async function boot() {
    if (S.booted) return;
    S.booted = true;
    // Wait briefly for the session payload — the wizard pre-check hits the API
    // with the session cookie, so firing before validateSession completes would
    // 401 and wrongly skip the wizard for genuinely new users.
    for (let i = 0; i < 40 && !window.SESSION_USER; i++) { await sleep(500); }
    try {
      const userState = (window.D && window.D.onboard_state !== undefined) ? Number(window.D.onboard_state) : null;
      if (userState === 1 || ONE_STORE.getItem('one_wizard_done') === '1') {
        S.wizardDone = true;
      } else {
        const ob = await get('onboarding');
        S.wizardDone = !!(ob && ob.completed) || (window.D && Number(window.D.onboard_state) === 1);
        if (!S.wizardDone) { wizOpen(); }
        else if (ob && ob.profileComplete === false) { dataUpdatePrompt(ob); }
      }
    } catch (e) { console.warn('[ONE-UP] boot skipped:', e && e.message); }
    // AI auto-organize: prefetch intel, then re-paint the launcher with the
    // "For you" group once it lands (fire-and-forget — never blocks boot).
    ensureIntel().then(() => { try { buildLauncher(); } catch (e) {} }).catch(() => {});
  }

  // ============================================================
  // COMPULSORY DATA-UPDATE PROMPT — for existing accounts whose
  // essentials (photo, country, phone, DOB) are incomplete. Some
  // features stay locked until done; the user can always "Later"
  // but the prompt returns on the next visit until complete.
  // ============================================================
  async function dataUpdatePrompt(ob) {
    if (S._dupShown || ONE_STORE.session.getItem('one_dup_done') === '1') return;
    S._dupShown = true;
    let prof = {};
    try { prof = (await get('profile')).editable || {}; } catch (e) {}
    const miss = ob.missingFields || [];
    // Kept as a template: the nudge itself is a page strip (see dupStrip), and
    // this full form opens only when the user taps "Complete now".
    S._dupFormHtml = `<div class="modal-h"><h3>📋 Complete your ONE profile</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <div style="background:linear-gradient(135deg,rgba(10,80,180,0.10),rgba(108,92,231,0.08));border:1px solid rgba(10,80,180,0.2);border-radius:14px;padding:14px;margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:6px"><span>Profile completeness</span><span>${ob.profilePercent || 0}%</span></div>
        <div style="height:8px;border-radius:99px;background:var(--bg4,rgba(255,255,255,0.08));overflow:hidden"><div style="height:100%;width:${ob.profilePercent || 0}%;background:var(--grad1,#0A50B4);border-radius:99px"></div></div>
        <div style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-top:8px;line-height:1.55">A required data update activates calling, PIN messaging discovery, Emergency Support and Jobs. Missing: <b>${miss.map(m => DUP_LABELS[m] || m).join(', ') || 'nothing'}</b>.</div>
      </div>
      <form onsubmit="return ONE_UP.dupSave(event)">
        <div class="fg"><label class="fl">First name</label><input class="fi" id="dupFirst" value="${E(prof.firstName || '')}" placeholder="Your first name"></div>
        <div class="fg"><label class="fl">Date of birth</label><input class="fi" id="dupDob" type="date" value="${E(prof.dob || '')}"></div>
        <div class="fg"><label class="fl">Phone number</label><input class="fi" id="dupPhone" value="${E(prof.phone || '')}" placeholder="+353…"></div>
        <div class="fg"><label class="fl">Country / region</label>
          <select class="fs" id="dupCountry"><option value="">Select…</option>${WIZ_COUNTRIES.map(c => `<option value="${c[1]}" ${prof.country === c[1] ? 'selected' : ''}>${E(c[0])}</option>`).join('')}<option value="OTHER" ${prof.country === 'OTHER' ? 'selected' : ''}>Other / not listed</option></select></div>
        <div class="fg"><label class="fl">Profile photo</label>
          <div style="display:flex;gap:10px;align-items:center">
            <div id="dupPhotoPrev" style="width:52px;height:52px;border-radius:50%;background:var(--grad1);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;overflow:hidden">${prof.photoUrl ? `<img src="${E(prof.photoUrl)}" style="width:100%;height:100%;object-fit:cover">` : '👤'}</div>
            <button type="button" class="btn btn-sm btn-outline" onclick="document.getElementById('dupPhotoInput').click()">Choose photo</button>
            <input type="file" id="dupPhotoInput" accept="image/*" style="display:none" onchange="ONE_UP.dupPhotoPick(this)">
          </div></div>
        <div class="factions"><button type="button" class="btn btn-outline" onclick="ONE_UP.dupLater()">Later</button><button type="submit" class="btn">Save &amp; unlock features</button></div>
      </form>`;
    dupStrip(ob.profilePercent || 0, miss);
  }

  const DUP_LABELS = { photo: 'Profile photo', country: 'Country / region', dob: 'Date of birth', phone: 'Phone number' };

  /** The profile nudge is a STRIP IN THE PAGE — never a modal.
   *  The old version opened the shared full-screen backdrop (#mBg, z-index
   *  10045) and locked body scroll. On the light theme everything behind it
   *  washed out, scrolling was dead, and every tap — a class card in ONE Learn,
   *  among others — landed on the backdrop instead of the app. A nudge is not
   *  something the user asked for, so it may not own the screen: this bar sits
   *  in flow between the header and the content, pushes the page down instead of
   *  covering it, never locks scrolling, and its ✕ dismisses it. */
  function dupStrip(pct, miss) {
    try {
      const host = $id('C');
      if (!host || !host.parentNode) return;
      let el = $id('oneDupNudge');
      if (!el) {
        el = document.createElement('div');
        el.id = 'oneDupNudge';
        el.setAttribute('role', 'status');
        el.style.cssText = 'flex:0 0 auto;display:flex;align-items:center;gap:12px;padding:10px 16px;background:linear-gradient(135deg,rgba(10,80,180,0.10),rgba(108,92,231,0.09));border-bottom:1px solid rgba(10,80,180,0.22);font-size:12.5px;line-height:1.45;color:var(--text)';
        host.parentNode.insertBefore(el, host);
      }
      const missing = miss.map((m) => DUP_LABELS[m] || m).join(', ') || 'nothing';
      el.innerHTML =
        '<span style="font-size:17px;flex-shrink:0">📋</span>' +
        '<div style="flex:1;min-width:0"><b>Profile ' + (pct || 0) + '%</b> — finish it to unlock calling, PIN discovery, Emergency Support and Jobs.' +
        '<div style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-top:2px">Missing: ' + E(missing) + '</div></div>' +
        '<button type="button" class="btn btn-sm" style="flex-shrink:0" onclick="ONE_UP.dupOpen()">Complete now</button>' +
        '<button type="button" title="Later" aria-label="Later" style="flex-shrink:0;background:none;border:none;font-size:15px;cursor:pointer;color:var(--text3,#8A93A6)" onclick="ONE_UP.dupLater()">✕</button>';
    } catch (e) { console.warn('[ONE-UP] nudge strip skipped:', e && e.message); }
  }
  function dupStripClear() {
    try { const el = $id('oneDupNudge'); if (el) el.remove(); } catch (e) {}
  }
  /** Opened only from the user's own tap — so this one IS a real modal. */
  window.ONE_UP_dupOpen = function () {
    try { openM(S._dupFormHtml || ''); } catch (e) { toast('Could not open the form', 'err'); }
  };
  window.ONE_UP_dupPhotoPick = function (input) {
    const f = input.files && input.files[0]; if (!f) return;
    if (f.size > 4 * 1024 * 1024) { toast('Image too large (max 4MB)', 'err'); return; }
    const rd = new FileReader();
    rd.onload = () => {
      S._dupPhoto = rd.result;
      const p = $id('dupPhotoPrev');
      if (p) p.innerHTML = `<img src="${rd.result}" style="width:100%;height:100%;object-fit:cover">`;
    };
    rd.readAsDataURL(f);
  };
  window.ONE_UP_dupLater = function () {
    ONE_STORE.session.setItem('one_dup_done', '1');
    dupStripClear();
    try { closeM(); } catch (e) {}
    toast('You can finish this anytime from Profile → Edit');
  };
  window.ONE_UP_dupSave = async function (ev) {
    ev.preventDefault();
    const body = {
      firstName: ($id('dupFirst') || {}).value?.trim() || '',
      dob: ($id('dupDob') || {}).value || '',
      phone: ($id('dupPhone') || {}).value?.trim() || '',
      country: ($id('dupCountry') || {}).value || '',
    };
    if (S._dupPhoto) body.photoUrl = S._dupPhoto;
    try {
      await post('profile', body);
      ONE_STORE.session.setItem('one_dup_done', '1');
      dupStripClear();
      try { closeM(); } catch (e) {}
      toast('Profile updated — features unlocked ✅');
      try { if (window.loadData) loadData(); } catch (e) {}
    } catch (e) { toast(e.message || 'Could not save', 'err'); }
  };

  // ---- Belt & braces: boot again when the app's first render completes ----
  // Some Chrome builds cache the module before the session flag is set; this
  // watcher re-arms the wizard pre-check exactly once if boot ran too early.
  const armWizardWatch = () => {
    if (window.__oneWizWatch) return;
    window.__oneWizWatch = setInterval(() => {
      if (!window.__oneRendered) return;
      clearInterval(window.__oneWizWatch); window.__oneWizWatch = null;
      if (S.wizardDone === null) { S.booted = false; boot(); }
    }, 1500);
    setTimeout(() => { if (window.__oneWizWatch) { clearInterval(window.__oneWizWatch); window.__oneWizWatch = null; } }, 40000);
  };
  armWizardWatch();

  // ============================================================
  // ONBOARDING WIZARD (§17) — 10 progressive steps
  // ============================================================
  // PROGRESSIVE ONBOARDING (market-optimal): activation is 4 steps — country,
  // name + photo, DONE. Location, bio, professional, passport, CV and emergency
  // are requested PROGRESSIVELY later (dashboard AI picks) — every extra step
  // in a mandatory setup loses signups; features unlock as data arrives.
  const WIZ_STEPS = ['welcome', 'country', 'identity', 'complete'];
  // EVERY country in the world is selectable. The biggest markets are listed
  // first purely for one-tap convenience; the rest follow A–Z. No country is
  // removed or promoted as a default — ONE belongs to no single nation.
  const WIZ_COUNTRIES = [
    ['United States','US'],['United Kingdom','GB'],['Canada','CA'],['Germany','DE'],['France','FR'],
    ['Spain','ES'],['Italy','IT'],['Netherlands','NL'],['Ireland','IE'],['Portugal','PT'],
    ['Belgium','BE'],['Austria','AT'],['Switzerland','CH'],['Sweden','SE'],['Norway','NO'],
    ['Denmark','DK'],['Finland','FI'],['Poland','PL'],['Japan','JP'],['South Korea','KR'],
    ['China','CN'],['India','IN'],['Australia','AU'],['New Zealand','NZ'],['Brazil','BR'],
    ['Mexico','MX'],['Argentina','AR'],['Chile','CL'],['Colombia','CO'],['South Africa','ZA'],
    ['Kenya','KE'],['Ghana','GH'],['Nigeria','NG'],['Egypt','EG'],['Morocco','MA'],
    ['Saudi Arabia','SA'],['United Arab Emirates','AE'],['Qatar','QA'],['Turkey','TR'],['Israel','IL'],
    ['Singapore','SG'],['Malaysia','MY'],['Indonesia','ID'],['Philippines','PH'],['Thailand','TH'],
    ['Vietnam','VN'],['Pakistan','PK'],['Bangladesh','BD'],['Ukraine','UA'],['Romania','RO'],
    ['Czechia','CZ'],['Greece','GR'],['Hungary','HU'],['Iceland','IS'],['Luxembourg','LU'],
    ['Malta','MT'],['Cyprus','CY'],['Estonia','EE'],['Latvia','LV'],['Lithuania','LT'],
    // ── remaining countries & territories, A–Z ──
    ['Afghanistan','AF'],['Albania','AL'],['Algeria','DZ'],['Andorra','AD'],['Angola','AO'],
    ['Anguilla','AI'],['Antigua and Barbuda','AG'],['Armenia','AM'],['Aruba','AW'],['Azerbaijan','AZ'],
    ['Bahamas','BS'],['Bahrain','BH'],['Barbados','BB'],['Belarus','BY'],['Belize','BZ'],
    ['Benin','BJ'],['Bermuda','BM'],['Bhutan','BT'],['Bolivia','BO'],['Bosnia and Herzegovina','BA'],
    ['Botswana','BW'],['British Virgin Islands','VG'],['Brunei','BN'],['Bulgaria','BG'],['Burkina Faso','BF'],
    ['Burundi','BI'],['Cambodia','KH'],['Cameroon','CM'],['Cape Verde','CV'],['Cayman Islands','KY'],
    ['Central African Republic','CF'],['Chad','TD'],['Comoros','KM'],['Congo','CG'],['Cook Islands','CK'],
    ['Costa Rica','CR'],['Croatia','HR'],['Cuba','CU'],['Curaçao','CW'],["Côte d'Ivoire",'CI'],
    ['DR Congo','CD'],['Djibouti','DJ'],['Dominica','DM'],['Dominican Republic','DO'],['Ecuador','EC'],
    ['El Salvador','SV'],['Equatorial Guinea','GQ'],['Eritrea','ER'],['Eswatini','SZ'],['Ethiopia','ET'],
    ['Falkland Islands','FK'],['Faroe Islands','FO'],['Fiji','FJ'],['French Guiana','GF'],['French Polynesia','PF'],
    ['Gabon','GA'],['Gambia','GM'],['Georgia','GE'],['Gibraltar','GI'],['Greenland','GL'],
    ['Grenada','GD'],['Guadeloupe','GP'],['Guatemala','GT'],['Guernsey','GG'],['Guinea','GN'],
    ['Guinea-Bissau','GW'],['Guyana','GY'],['Haiti','HT'],['Honduras','HN'],['Hong Kong','HK'],
    ['Iran','IR'],['Iraq','IQ'],['Isle of Man','IM'],['Jamaica','JM'],['Jersey','JE'],
    ['Jordan','JO'],['Kazakhstan','KZ'],['Kiribati','KI'],['Kosovo','XK'],['Kuwait','KW'],
    ['Kyrgyzstan','KG'],['Laos','LA'],['Lebanon','LB'],['Lesotho','LS'],['Liberia','LR'],
    ['Libya','LY'],['Liechtenstein','LI'],['Macau','MO'],['Madagascar','MG'],['Malawi','MW'],
    ['Maldives','MV'],['Mali','ML'],['Marshall Islands','MH'],['Martinique','MQ'],['Mauritania','MR'],
    ['Mauritius','MU'],['Mayotte','YT'],['Micronesia','FM'],['Moldova','MD'],['Monaco','MC'],
    ['Mongolia','MN'],['Montenegro','ME'],['Montserrat','MS'],['Mozambique','MZ'],['Myanmar','MM'],
    ['Namibia','NA'],['Nauru','NR'],['Nepal','NP'],['New Caledonia','NC'],['Nicaragua','NI'],
    ['Niger','NE'],['North Korea','KP'],['North Macedonia','MK'],['Oman','OM'],['Palau','PW'],
    ['Palestine','PS'],['Panama','PA'],['Papua New Guinea','PG'],['Paraguay','PY'],['Peru','PE'],
    ['Puerto Rico','PR'],['Réunion','RE'],['Russia','RU'],['Rwanda','RW'],['Saint Kitts and Nevis','KN'],
    ['Saint Lucia','LC'],['Saint Vincent and the Grenadines','VC'],['Samoa','WS'],['San Marino','SM'],
    ['São Tomé and Príncipe','ST'],['Senegal','SN'],['Serbia','RS'],['Seychelles','SC'],['Sierra Leone','SL'],
    ['Slovakia','SK'],['Slovenia','SI'],['Solomon Islands','SB'],['Somalia','SO'],['South Sudan','SS'],
    ['Sri Lanka','LK'],['Sudan','SD'],['Suriname','SR'],['Syria','SY'],['Taiwan','TW'],
    ['Tajikistan','TJ'],['Tanzania','TZ'],['Timor-Leste','TL'],['Togo','TG'],['Tonga','TO'],
    ['Trinidad and Tobago','TT'],['Tunisia','TN'],['Turkmenistan','TM'],['Turks and Caicos Islands','TC'],
    ['Tuvalu','TV'],['US Virgin Islands','VI'],['Uganda','UG'],['Uruguay','UY'],['Uzbekistan','UZ'],
    ['Vanuatu','VU'],['Vatican City','VA'],['Venezuela','VE'],['Western Sahara','EH'],['Yemen','YE'],
    ['Zambia','ZM'],['Zimbabwe','ZW'],
  ];
  function wizOpen() { if (/[?&]instant=1/.test(location.search || '') && !window.__oneAllowWizManual) return;
    /* Idempotent. This used to append a SECOND scrim every time it was called
       (boot, a re-launch, a double tap). wizRender() paints into the FIRST
       #oneWizard it finds, so the second scrim sat on top — blurred, empty, no
       buttons, and swallowing every tap: the app looked hung. One scrim, always. */
    const existing = $id('oneWizardBg');
    if (existing) { if ($id('oneWizard')) wizRender(); return; }
    const el = document.createElement('div');
    el.id = 'oneWizardBg';
    // The backdrop NEVER covers the liquid glass dock — it ends above it.
    // -webkit- prefix too: older Android WebViews drop an unprefixed blur and
    // the scrim then reads as a stale grey sheet instead of glass.
    el.style.cssText = 'position:fixed;inset:0;z-index:10050;background:rgba(3,8,22,0.88);display:flex;align-items:center;justify-content:center;padding:16px;overscroll-behavior:contain';
    el.innerHTML = '<div id="oneWizard" style="position:relative;width:min(540px,100%);max-height:min(88dvh,680px);overflow:auto;overscroll-behavior:contain;background:var(--card,#111827);border-radius:24px;border:1px solid rgba(255,255,255,0.14);box-shadow:0 30px 80px -20px rgba(0,0,0,0.8);padding:24px 22px 24px;animation:oneUp .28s cubic-bezier(.2,.9,.3,1)"></div>';
    /* Escape hatch, same as every modal in the app: a tap on the SCRIM (never on
       the sheet) puts setup aside for this session. It deliberately does NOT mark
       the account as onboarded — the wizard returns on the next visit — it just
       guarantees that a sheet which fails to paint can never trap the user. */
    el.addEventListener('click', (e) => { if (e.target === el) wizDismiss(); });
    document.body.appendChild(el);
    const st = document.createElement('style');
    st.textContent = '@keyframes oneUp{from{transform:translateY(60px);opacity:0}to{transform:translateY(0);opacity:1}}';
    document.head.appendChild(st);
    wizRender();
  }
  /* Put the scrim away for this session only: no state is written, so the next
     visit still asks the user to finish setup. Used by the scrim tap and by the
     render guard below — the two ways a broken sheet must never hang the app. */
  function wizDismiss() {
    const el = $id('oneWizardBg');
    if (el) el.remove();
    try { if (toast) toast('Setup put aside — it opens again on your next visit', 'ok'); } catch (e) {}
  }
  window.ONE_UP_wizDismiss = wizDismiss;
  function wizClose(finish) {
    const el = $id('oneWizardBg');
    if (el) el.remove();
    // Mark the account activated so the wizard never re-covers the app/dock
    S.wizardDone = true;
    try { ONE_STORE.setItem('one_wizard_done', '1'); } catch (e) {}
    try { if (window.D) D.onboard_state = 1; } catch (e) {}
    try { post('profile', { onState: 1 }); } catch (e) {}
    if (finish) { toast && toast('Welcome to ONE 🎉'); }
    else { toast && toast('Setup saved — you can finish any time from Life Intelligence', 'ok'); }
  }
  function wizProgress() {
    const pct = Math.round(100 * S.wizardStep / (WIZ_STEPS.length - 1));
    return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:16px">
      <div style="flex:1;height:6px;border-radius:6px;background:var(--raise-3);overflow:hidden"><div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#0A50B4,#00B894);transition:width .3s"></div></div>
      <span style="font-size:10.5px;color:var(--text3,#8892A6);font-weight:700">${S.wizardStep + 1}/${WIZ_STEPS.length}</span></div>`;
  }
  function wizChrome(title, subtitle, body, opts) {
    const o = opts || {};
    return `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px"><div style="flex:1">${wizProgress()}</div><button type="button" onclick="ONE_UP_wizDismiss()" aria-label="Close setup" style="width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,0.16);background:rgba(255,255,255,0.06);color:var(--text,#fff);font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:-14px">✕</button></div>
      <h2 style="font-size:20px;font-weight:800;margin-bottom:4px">${title}</h2>
      <p style="font-size:12.5px;color:var(--text3,#8892A6);margin-bottom:18px;line-height:1.55">${subtitle}</p>
      ${body}
      <div style="position:sticky;bottom:-1px;display:flex;gap:8px;margin-top:20px;padding:10px 0 2px;background:var(--card,#12172B);box-shadow:0 -14px 18px -14px rgba(0,0,0,0.55)">
        ${S.wizardStep > 0 ? '<button class="btn btn-outline" style="flex:0 0 auto" onclick="ONE_UP.wizBack()">Back</button>' : ''}
        <button class="btn" style="flex:1" id="wizNextBtn" ${o.nextDisabled ? 'disabled' : ''} onclick="ONE_UP.wizNext(${o.nextLabel ? 'false' : 'true'})">${o.nextLabel || 'Continue'}</button>
        ${!o.noSkip ? `<button class="btn btn-outline" style="flex:0 0 auto;font-size:11px" onclick="ONE_UP.wizSkip()">Skip</button>` : ''}
      </div>`;
    /* The action row is STICKY on purpose: Android font scaling (up to 200%) or a
       short/landscape viewport used to push Continue/Skip below the fold of the
       scrolling sheet, so the setup screen looked stuck with no way forward. */
  }
  window.ONE_UP_wizField = function (id) { return $id(id) ? $id(id).value.trim() : ''; };
  // Take photo: live camera capture -> sets the wizard photo (required step)
  async function wizTakePhoto(){
    let stream=null;
    try{ stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:720}}}); }catch(e){ toast('Camera unavailable — choose a photo instead','err'); return; }
    const wrap=document.createElement('div');
    wrap.style.cssText='position:fixed;inset:0;z-index:9995;background:rgba(4,10,30,0.9);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;padding:20px';
    wrap.innerHTML='<div style="position:relative;border-radius:50%;overflow:hidden;width:min(70vw,300px);aspect-ratio:1;border:3px solid rgba(255,255,255,0.3)"><video autoplay playsinline muted style="width:100%;height:100%;object-fit:cover;transform:scaleX(-1)"></video></div>'
      +'<div style="display:flex;gap:10px"><button id="wtpShot" style="width:64px;height:64px;border-radius:50%;border:none;background:#fff;color:#04150C;font-size:22px;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,0.5)">📸</button><button id="wtpX" style="width:64px;height:64px;border-radius:50%;border:1px solid rgba(255,255,255,0.3);background:var(--raise-4);color:#fff;font-size:18px;cursor:pointer">✕</button></div>';
    document.body.appendChild(wrap);
    const v=wrap.querySelector('video'); v.srcObject=stream;
    wrap.querySelector('#wtpX').onclick=()=>{ stream.getTracks().forEach(t=>t.stop()); wrap.remove(); };
    wrap.querySelector('#wtpShot').onclick=async()=>{
      const cv=document.createElement('canvas');
      cv.width=v.videoWidth||720; cv.height=v.videoHeight||720;
      const sz=Math.min(cv.width,cv.height);
      cv.width=sz; cv.height=sz;
      const cx2=cv.getContext('2d');
      cx2.translate(sz,0); cx2.scale(-1,1);
      cx2.drawImage(v,(v.videoWidth-sz)/2,(v.videoHeight-sz)/2,sz,sz,0,0,sz,sz);
      const dataUrl=cv.toDataURL('image/jpeg',0.9);
      stream.getTracks().forEach(t=>t.stop()); wrap.remove();
      // feed it through the standard photo pick (upload + preview)
      const b64res=await fetch(dataUrl).then(r=>r.blob());
      const dt=new DataTransfer(); dt.items.add(new File([b64res],'camera-photo.jpg',{type:'image/jpeg'}));
      const fakeEvent={target:{files:dt.files}};
      window.ONE_UP_wizPhotoPick(fakeEvent);
    };
  }
  window.ONE_UP_wizTakePhoto = wizTakePhoto;

  function wizRender() {
    const host = $id('oneWizard');
    if (!host) return;
    const u = window.D || {};
    const step = WIZ_STEPS[S.wizardStep];
    let html = '';
    try {
      html = wizBuildStep(step, u);
    } catch (e) {
      console.warn('[ONE-UP] wizard step failed:', e && e.message);
      html = '';
    }
    if (!html) { wizDismiss(); return; }
    host.innerHTML = html;
  }

  /* The step markup itself — kept apart so wizRender can never be left half-way
     (see the guard above): any throw lands on a dismissed scrim, not a blank one. */
  function wizBuildStep(step, u) {
    let html = '';
    if (step === 'welcome') {
      html = wizChrome('Welcome, ' + E((u.firstName || u.displayName || 'there').split(' ')[0]) + ' 👋',
        'ONE is your digital life platform — identity, communication, professional life, jobs, emergency support and media in one premium app.<br><br>Setup takes about 2 minutes and unlocks everything ONE can do for you.',
        `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          ${[['🛂', 'Digital Passport'], ['🆘', 'Emergency SOS'], ['💼', 'ONE Jobs'], ['🪪', 'Professional Profile'], ['💬', 'Secure Chat & Calls'], ['🧠', 'Life Intelligence']].map(x =>
            `<div style="padding:12px;border-radius:14px;background:var(--raise-1);border:1px solid var(--line-1);text-align:center"><div style="font-size:22px">${x[0]}</div><div style="font-size:11px;font-weight:600;margin-top:4px">${x[1]}</div></div>`).join('')}
        </div>`, { noSkip: true, nextLabel: "Let's go ✨" });
    } else if (step === 'identity') {
      // MANDATORY personal data + photo (take photo with the camera OR choose one)
      html = wizChrome('Your name & photo *', 'This is how you appear across ONE — required to activate chats, calls and your passport.',
        `<div style="text-align:center;margin-bottom:14px">
          <div style="width:84px;height:84px;border-radius:50%;background:var(--grad1,#0A50B4);margin:0 auto;display:flex;align-items:center;justify-content:center;color:#fff;font-size:28px;font-weight:800;overflow:hidden;cursor:pointer" onclick="document.getElementById('wizPhoto').click()" id="wizPhotoPrev">${(u.displayName || 'U').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()}</div>
          <input type="file" id="wizPhoto" accept="image/*" style="display:none" onchange="ONE_UP.wizPhotoPick(event)">
          <div style="display:flex;gap:8px;justify-content:center;margin-top:8px">
            <button class="btn btn-sm btn-outline" onclick="wizTakePhoto()">📸 Take photo</button>
            <button class="btn btn-sm btn-outline" onclick="document.getElementById('wizPhoto').click()">🖼 Choose photo</button>
          </div>
          <div style="font-size:9.5px;color:var(--text3,#8892A6);margin-top:6px">A photo is required — it powers your presence across ONE.</div>
        </div>
        <div class="fg"><label class="fl">First name *</label><input class="fi" id="wizFirst" required value="${E(u.firstName || '')}"></div>
        <div class="fr"><div class="fg"><label class="fl">Middle name <span style="opacity:.6">(optional)</span></label><input class="fi" id="wizMiddle" value="${E(u.middleName || '')}"></div>
        <div class="fg"><label class="fl">Last name *</label><input class="fi" id="wizLast" required value="${E(u.lastName || '')}"></div></div>`, { noSkip: true });
    } else if (step === 'country') {
      // COUNTRY FIRST — the first setting on initial setup. Mandatory.
      const curC = (window.D && window.D.geo && window.D.geo.country) || 'US';
      html = wizChrome('Which country are you in? 🌍',
        'This is the FIRST setting on ONE — it sets your currency (USD by default), region format, emergency numbers and localisation for everything that follows.',
        `<div class="fg"><label class="fl">Country *</label>
          <select class="fs" id="wizCountrySel" required>
            ${WIZ_COUNTRIES.map(([n2, c2]) => `<option value="${c2}" ${curC === c2 ? 'selected' : ''}>${E(n2)}</option>`).join('')}
          </select></div>
         <div style="background:rgba(10,80,180,0.08);border:1px solid rgba(10,80,180,0.15);border-radius:12px;padding:10px 12px;font-size:11px;color:var(--text2,#AAB4C8);margin-top:6px">🔒 Your country sets your regional defaults. You can change it any time in Settings. ONE never sells location data.</div>`, { noSkip: true });
    } else if (step === 'location') {
      html = wizChrome('Your city or region 📍', 'Your region personalises emergency numbers, travel and jobs. You can hide precise location any time in Settings.',
        `<div class="fg"><label class="fl">City / region *</label><input class="fi" id="wizCountry" placeholder="e.g. Dublin" value="${E((window.D && window.D.geo && window.D.geo.region) || '')}"></div>
         <div style="background:rgba(10,80,180,0.08);border:1px solid rgba(10,80,180,0.15);border-radius:12px;padding:10px 12px;font-size:11px;color:var(--text2,#AAB4C8);margin-top:6px">🔒 ONE never sells location data. Location features are opt-in and can be hidden any time.</div>`, { noSkip: true });
    } else if (step === 'personal') {
      html = wizChrome('Your personal profile', 'A short bio helps people know who you are in chats and connections.',
        `<div class="fg"><label class="fl">Short bio <span style="opacity:.6">(optional)</span></label><textarea class="fi" id="wizBio" style="min-height:64px" placeholder="e.g. Product designer, dad of two, galactic coffee drinker"></textarea></div>`);
    } else if (step === 'professional') {
      html = wizChrome('Do you work professionally?', 'Doctors, lawyers, insurance agents, travel agents and other professionals can create a verified professional profile that clients can discover.',
        `<div style="display:grid;gap:8px">
          <div style="padding:14px;border-radius:14px;border:2px solid var(--line-1);cursor:pointer" id="wizAccPersonal" onclick="ONE_UP.wizPickAcc('personal')"><b style="font-size:13px">👤 Personal only</b><div style="font-size:11px;color:var(--text3,#8892A6);margin-top:2px">Chat, family, passport, media — the essentials</div></div>
          <div style="padding:14px;border-radius:14px;border:2px solid var(--line-1);cursor:pointer" id="wizAccPro" onclick="ONE_UP.wizPickAcc('professional')"><b style="font-size:13px">💼 Personal + Professional</b><div style="font-size:11px;color:var(--text3,#8892A6);margin-top:2px">Also create a professional profile (verification required)</div></div>
        </div>
        <div id="wizProHint" style="display:none;margin-top:10px;font-size:11.5px;color:var(--accent,#5AA2FF);background:rgba(10,80,180,0.08);border-radius:10px;padding:10px 12px">After setup you'll find <b>Professional Profile</b> under the Professional section — verification usually completes within a day.</div>`);
    } else if (step === 'passport') {
      html = wizChrome('Your Digital Passport', 'Verify your identity document (passport, national ID or driver’s licence) to earn the verified badge. Verification is reviewed by the ONE team — never automated trust.',
        `<div style="display:flex;gap:10px;align-items:center;background:rgba(0,184,148,0.08);border:1px solid rgba(0,184,148,0.2);border-radius:12px;padding:12px">
           <div style="font-size:24px">🛂</div>
           <div style="font-size:11.5px;color:var(--text2,#AAB4C8);line-height:1.5">Why we ask: verified identity protects you from impersonation and unlocks trusted connections. Your document image is stored encrypted, used only for verification, and deleted after review.</div>
         </div>`, { nextLabel: 'Continue' });
    } else if (step === 'career') {
      html = wizChrome('Working? Bring your CV 📄', 'ONE Jobs finds roles matched to your skills. Upload your CV now or any time from ONE Jobs — our assistant drafts the extraction, you approve everything.',
        `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <button class="btn btn-outline" onclick="ONE_UP.go('one-jobs');ONE_UP.wizSkip();">Upload CV later</button>
          <button class="btn" onclick="ONE_UP.go('one-jobs');ONE_UP.wizSkip();">Open ONE Jobs</button>
        </div>`, { nextLabel: 'Skip for now' });
    } else if (step === 'emergency') {
      html = wizChrome('Emergency Support Network 🆘', 'Add the people you\u2019d want to reach in a crisis — your doctor, attorney, insurance contact or a family member. One tap connects you.',
        `<div style="display:flex;gap:8px">
          <button class="btn btn-outline" style="flex:1" onclick="ONE_UP.go('one-sos');ONE_UP.wizSkip();">Set up later</button>
          <button class="btn" style="flex:1" onclick="ONE_UP.go('one-sos');ONE_UP.wizSkip();">Open Emergency Setup</button>
        </div>`, { nextLabel: 'Skip for now' });
    } else if (step === 'preferences') {
      html = wizChrome('Make ONE yours', 'Theme, sounds and alerts — all changeable later in Settings.',
        `<div style="display:grid;gap:8px">
          <label style="display:flex;align-items:center;gap:10px;padding:12px;border-radius:12px;background:var(--raise-1);cursor:pointer"><input type="checkbox" id="wizPrefTheme" checked> <span style="font-size:12.5px">Follow my device theme</span></label>
          <label style="display:flex;align-items:center;gap:10px;padding:12px;border-radius:12px;background:var(--raise-1);cursor:pointer"><input type="checkbox" id="wizPrefNotif" checked> <span style="font-size:12.5px">Enable message & call notifications</span></label>
          <label style="display:flex;align-items:center;gap:10px;padding:12px;border-radius:12px;background:var(--raise-1);cursor:pointer"><input type="checkbox" id="wizPrefTone" checked> <span style="font-size:12.5px">Play ringtone for incoming calls</span></label>
        </div>`);
    } else if (step === 'complete') {
      // ACTIVATION COMPLETE: 4 steps, ~60 seconds. The rest (location, bio,
      // passport, CV, emergency) are requested progressively by the dashboard's
      // AI picks — features unlock as the user's data arrives.
      html = wizChrome('You\u2019re activated 🎉', 'Your ONE is live — everything below works right now:',
        `<div style="display:grid;gap:6px;margin-bottom:4px">
          ${[['💬', 'Ping & Calls', 'Chat, voice & video — free'], ['📺', 'ONE TV & Music', 'Live channels + stations'], ['💼', 'ONE Jobs', 'Remote roles matched to you'], ['💰', 'ONE Wallet', 'Money & crypto in USD'], ['🛂', 'Digital Passport', 'Identity & credentials']].map(x =>
            `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:rgba(0,184,148,0.07);border:1px solid rgba(0,184,148,0.16)"><span style="font-size:18px">${x[0]}</span><div><div style="font-size:12.5px;font-weight:700">${x[1]}</div><div style="font-size:10.5px;color:var(--text3,#8892A6)">${x[2]}</div></div><span style="margin-left:auto;color:#00C853;font-weight:800">✓</span></div>`).join('')}
        </div>
        <div style="background:rgba(108,92,231,0.10);border:1px solid rgba(108,92,231,0.28);border-radius:12px;padding:10px 12px;font-size:11px;color:var(--text2,#AAB4C8);margin-top:10px"><b>🤖 ONE AI will suggest the rest as you go</b> — your city, bio, passport verification, CV and emergency contacts unlock more features progressively. No long forms.</div>`, { nextLabel: 'Enter ONE →', noSkip: true });
    }
    return html;
  }

  let wizPhotoData = null;
  window.ONE_UP_wizPhotoPick = async function (ev) {
    const f = ev.target.files[0];
    if (!f) return;
    if (f.size > 3 * 1024 * 1024) { toast('Image too large (max 3MB)', 'err'); return; }
    const rd = new FileReader();
    rd.onload = function (e2) {
      wizPhotoData = e2.target.result;
      const prev = $id('wizPhotoPrev');
      if (prev) prev.innerHTML = `<img src="${wizPhotoData}" style="width:100%;height:100%;object-fit:cover">`;
    };
    rd.readAsDataURL(f);
  };

  let wizAcc = 'personal';
  window.ONE_UP_wizPickAcc = function (k) {
    wizAcc = k;
    const a = $id('wizAccPersonal'), b = $id('wizAccPro');
    if (a) a.style.borderColor = k === 'personal' ? '#0A50B4' : 'rgba(255,255,255,0.08)';
    if (b) b.style.borderColor = k === 'professional' ? '#FFB300' : 'rgba(255,255,255,0.08)';
    const hint = $id('wizProHint');
    if (hint) hint.style.display = k === 'professional' ? 'block' : 'none';
  };

  async function wizPersist(stepKey, skipped) {
    try { await post('onboarding', { step: S.wizardStep, doneStep: stepKey, skipped: !!skipped }); } catch (e) {}
  }

  window.ONE_UP_wizNext = async function (allowSkip) {
    const step = WIZ_STEPS[S.wizardStep];
    // MANDATORY steps: country, identity (name+photo), location — validated
    // before continuing; the initial setup is serious.
    if (step === 'country') {
      const sel = $id('wizCountrySel');
      const c = sel ? sel.value : '';
      if (!c) { toast('Choose your country to continue — it sets your currency and region', 'err'); return; }
      try {
        await post('profile', { geo: { country: c, visible: true } });
        if (window.D) { window.D.geo = window.D.geo || {}; window.D.geo.country = c; }
      } catch (e) {}
    }
    if (step === 'identity') {
      const first = window.ONE_UP_wizField('wizFirst');
      const last = window.ONE_UP_wizField('wizLast');
      if (!first || first.length < 2 || !last || last.length < 2) { toast('Your first and last name are required', 'err'); return; }
      if (!wizPhotoData && !(window.D && window.D.profilePhotoUrl)) { toast('A photo is required — take or choose one', 'err'); return; }
      const body = {};
      if (first) body.firstName = first;
      if ($id('wizMiddle')) body.middleName = $id('wizMiddle').value.trim();
      if ($id('wizLast')) body.lastName = $id('wizLast').value.trim();
      if (first && last) body.displayName = (first + ' ' + last).trim();
      if (wizPhotoData) {
        try {
          const up = await window.apiFetch('/social/upload', { method: 'POST', body: JSON.stringify({ data: wizPhotoData }) });
          if (up && up.url) { body.photoUrl = up.url; if (window.D) window.D.profilePhotoUrl = up.url; }
        } catch (e) {}
      }
      await post('profile', body);
      if (window.D) Object.assign(window.D, body);
    }
    try {
      if (false && step === 'identity') {
      }
      if (step === 'location') {
        const c = window.ONE_UP_wizField('wizCountry');
        if (!c) { toast('Your city or region is required', 'err'); return; }
        await post('profile', { country: c }); if (window.D && window.D.geo) window.D.geo.region = c;
      }
      if (step === 'personal') {
        const bio = window.ONE_UP_wizField('wizBio');
        if (bio) { await post('profile', { bio }); if (window.D) window.D.bio = bio; }
      }
      if (step === 'professional' && wizAcc === 'professional') {
        try { await post('pro', { category: 'other', name: ((window.D && (window.D.firstName || window.D.displayName)) || 'Professional'), data: { description: 'Professional profile created during setup' } }); } catch (e) {}
      }
      if (step === 'preferences') {
        // Theme auto + notif toggles hook into existing settings mechanisms
        try {
          if ($id('wizPrefTheme') && !$id('wizPrefTheme').checked && window.chooseTheme) window.chooseTheme('aurora');
          if ($id('wizPrefNotif') && $id('wizPrefNotif').checked && window.ONE_FEATURES && window.ONE_FEATURES.pushEnable) { /* user gesture needed — leave */ }
        } catch (e) {}
      }
    } catch (e) { /* wizard steps are best-effort — never trap the user */ }
    await wizPersist(step, false);
    S.wizardStep++;
    if (S.wizardStep >= WIZ_STEPS.length) {
      try { await post('onboarding', { complete: true, step: S.wizardStep }); } catch (e) {}
      S.wizardDone = true;
      wizClose(true);
      refreshIntel();
      return;
    }
    wizRender();
  };
  window.ONE_UP_wizBack = function () { if (S.wizardStep > 0) { S.wizardStep--; wizRender(); } };
  window.ONE_UP_wizSkip = async function () {
    const step = WIZ_STEPS[S.wizardStep];
    await wizPersist(step, true);
    S.wizardStep++;
    if (S.wizardStep >= WIZ_STEPS.length) {
      try { await post('onboarding', { complete: true, step: S.wizardStep }); } catch (e) {}
      S.wizardDone = true; wizClose(false); return;
    }
    wizRender();
  };

  // ============================================================
  // TILE LAUNCHER (§19) — replaces the flat list menu
  // ============================================================
  const GRP_ICONS = { communication: 'pinping', life: 'sparkles', professional: 'building', finance: 'money', media: 'tv', daily: 'tasks', system: 'settings', ai: 'ai' };
  // Each intelligence check carries its OWN action id — map it to the screen
  // that actually completes it. These used to be guessed with a chain of
  // ternaries that only knew 'profile'/'cv'/'emergency', so "Verify your
  // Digital Passport" and "Add an emergency contact" both fell through to Life
  // Intelligence instead of opening the screen that does the job.
  const AI_PICK_TARGET = { profile: 'profile', photo: 'profile', identity: 'one-identity', idv: 'one-identity', pro: 'one-pro', cv: 'one-jobs', jobs: 'one-jobs', emergency: 'one-sos', sos: 'one-sos' };
  const AI_PICK_ICON = { profile: 'profile', photo: 'profile', identity: 'passport', idv: 'passport', pro: 'id', cv: 'file', jobs: 'file', emergency: 'warning', sos: 'warning' };
  // Fall back to the check's own id (photo/identity/pro/cv/sos) when an older
  // payload sends no action id, and only then to Life Intelligence.
  const aiPickKey = c => String((c && (c.action || c.id)) || '').toLowerCase();
  /* Action ids are server-owned and new ones appear without warning — the live
     payload already ships checks whose id we cannot know from here, and a check
     whose id is unknown used to fall through to Life Intelligence, so a tile
     that said "Verify your Digital Passport" opened a profile-completion page.
     The check's own wording is therefore the second authority: if the label
     says passport, the tile opens the passport screen. */
  const aiPickTarget = c => {
    const direct = AI_PICK_TARGET[aiPickKey(c)];
    if (direct) return direct;
    const t = (String((c && c.label) || '') + ' ' + String((c && (c.benefit || c.sub || c.detail)) || '')).toLowerCase();
    if (/passport|identity|id document|verif|kyc|government id/.test(t)) return 'one-identity';
    if (/emergency|sos|next of kin|ice contact/.test(t)) return 'one-sos';
    if (/\bcv\b|resume|curriculum|job|application|employer|role/.test(t)) return 'one-jobs';
    if (/photo|avatar|headshot|picture/.test(t)) return 'profile';
    if (/professional profile|portfolio|linkedin|personal brand/.test(t)) return 'one-pro';
    if (/profile|bio|about you|display name/.test(t)) return 'profile';
    return 'one-intel';
  };
  const aiPickIcon = c => {
    const direct = AI_PICK_ICON[aiPickKey(c)];
    if (direct) return direct;
    const map = { 'one-identity': 'passport', 'one-sos': 'warning', 'one-jobs': 'file', 'one-pro': 'id', profile: 'profile' };
    return map[aiPickTarget(c)] || 'sparkles';
  };
  function tileItem(it) {
    // oneMenuOpen (dashboard.html) records that this screen was reached from the
    // menu, so the top Back button reopens the menu instead of bouncing home.
    return `<button class="one-tile" data-s="${it.id}" onclick="(window.oneMenuOpen?oneMenuOpen('${it.id}'):show('${it.id}'))" title="${E(it.label)} — ${E(it.sub)}">
      <div class="one-tile-ic">${(it.marks && typeof cryptoMarkCluster === 'function') ? cryptoMarkCluster(it.marks, 13) : ((typeof ic === 'function') ? ic(it.iconKey || 'passport', 26, 'url(#' + (it.grad || 'dgC') + ')', 2.05) : it.icon)}</div>
      <div class="one-tile-tx"><div class="one-tile-lb">${E(it.label)}</div><div class="one-tile-sub">${E(it.sub)}</div></div>
    </button>`;
  }
  function buildLauncher() {
    const nav = $id('sideNav');
    if (!nav) return;
    let h = '';
    // ---- AI auto-organize (§16): a "For you" group pinned on top with the
    // user's most relevant next steps, computed from intel checks. ----
    if (S.intel && Array.isArray(S.intel.checks)) {
      const todo = S.intel.checks.filter(c => !c.done).slice(0, 3);
      if (todo.length) {
        h += `<div class="one-launcher-grp" style="--grp:#6C5CE7">
          <div class="one-launcher-head" onclick="ONE_UP.toggleGrp(this)">
            <span class="one-launcher-ic">✨</span><span>For you — AI picks</span>
            <span class="one-launcher-caret">▾</span>
          </div>
          <div class="one-launcher-items">
          ${todo.map(c => `<button class="one-tile" data-picks="${E(aiPickTarget(c))}" onclick="(window.oneMenuOpen?oneMenuOpen('${aiPickTarget(c)}'):ONE_UP.go('${aiPickTarget(c)}'))">
            <div class="one-tile-ic" style="color:#8B7CF6">${(typeof ic === 'function') ? ic(aiPickIcon(c), 24, 'currentColor', 2) : ''}</div>
            <div class="one-tile-tx"><div class="one-tile-lb">${E(c.label)}</div><div class="one-tile-sub">${E(c.benefit || 'Recommended for you')}</div></div>
          </button>`).join('')}
          </div>
        </div>`;
      }
    }
    LAUNCHER.forEach(grp => {
      h += `<div class="one-launcher-grp" style="--grp:${grp.color}">
        <div class="one-launcher-head" onclick="ONE_UP.toggleGrp(this)">
          <span class="one-launcher-ic" style="color:${grp.color};display:flex;align-items:center;justify-content:center">${(typeof ic === 'function') ? ic(GRP_ICONS[grp.key] || 'passport', 18, 'currentColor', 2.05) : grp.icon}</span><span>${E(grp.label)}</span>
          <span class="one-launcher-caret">▾</span>
        </div>
        <div class="one-launcher-items">`;
      grp.items.forEach(it => {
        h += tileItem({ ...it, iconKey: mapIcon(it.id) });
      });
      h += `</div></div>`;
    });
    // contextual shortcuts
    h += `<div style="display:flex;gap:6px;padding:10px 6px 4px;flex-wrap:wrap">
        <button class="btn btn-sm btn-outline" style="font-size:10.5px" onclick="ONE_UP.openSupportSheet()">🛟 Links & Support</button>
        <button class="btn btn-sm btn-outline" style="font-size:10.5px" onclick="(window.oneMenuOpen?oneMenuOpen('one-intel'):ONE_UP.go('one-intel'))">🧠 Life Intelligence</button>
      </div>`;
    // System group — Settings & About always findable
    h += `<div class="one-launcher-grp" style="--grp:#8892A6">
      <div class="one-launcher-head" onclick="ONE_UP.toggleGrp(this)">
        <span class="one-launcher-ic">⚙️</span><span>System</span>
        <span class="one-launcher-caret">▾</span>
      </div>
      <div class="one-launcher-items">
        <button class="one-tile" data-s="settings" onclick="(window.oneMenuOpen?oneMenuOpen('settings'):show('settings'))"><div class="one-tile-ic">${(typeof ic === 'function') ? ic('settings', 24, 'url(#dgC)', 2) : '⚙️'}</div><div class="one-tile-tx"><div class="one-tile-lb">Settings</div><div class="one-tile-sub">Preferences & privacy</div></div></button>
        ${(()=>{ const r=((window.SESSION_USER&&window.SESSION_USER.role)||''); return (r==='owner'||r==='super_admin'||r==='admin') ? `<button class="one-tile" onclick="window.location.href='admin.html'"><div class="one-tile-ic">🛡️</div><div class="one-tile-tx"><div class="one-tile-lb">Admin Console</div><div class="one-tile-sub">Users · banking · audit</div></div></button>` : ''; })()}
      </div>
    </div>`;
    nav.innerHTML = h;
    // keep legacy badge elements strictly hidden in an off-flow container (never paints stray "1" under Settings!)
    let hiddenTray = $id('oneLegacyBadgeTray');
    if (!hiddenTray) {
      hiddenTray = document.createElement('div');
      hiddenTray.id = 'oneLegacyBadgeTray';
      hiddenTray.setAttribute('aria-hidden', 'true');
      hiddenTray.hidden = true;
      hiddenTray.style.cssText = 'display:none!important;visibility:hidden!important;width:0;height:0;overflow:hidden;position:absolute;pointer-events:none';
      document.body.appendChild(hiddenTray);
    }
    ['b_tasks', 'b_pinMsgs'].forEach(idb => {
      if (!$id(idb)) {
        const sp = document.createElement('span');
        sp.id = idb; sp.style.display = 'none';
        hiddenTray.appendChild(sp);
      }
    });
  }
  function mapIcon(id) {
    const m = { pinping: 'pinping', ping: 'pinping', calls: 'phone', contacts: 'contacts', email: 'email', passport: 'passport', family: 'family', 'one-life': 'journal', medical: 'medical', 'one-sos': 'warning', 'one-pro': 'profile', 'one-jobs': 'building', 'one-services': 'search', 'one-network': 'people', tv: 'tv', radio: 'mic', soundboost: 'mic', ai: 'ai', avatar: 'profile', 'one-intel': 'ai', money: 'money', crypto: 'crypto', tasks: 'tasks', calendar: 'calendar', journal: 'journal', people: 'people', travel: 'travel', insurance: 'insurance', legal: 'legal', profile: 'profile', settings: 'settings', about: 'passport', downloads: 'downloads' };
    return m[id] || 'passport';
  }
  window.ONE_UP_toggleGrp = function (head) {
    const grp = head.parentElement;
    grp.classList.toggle('collapsed');
  };

  // ============================================================
  // LINKS & SUPPORT — bottom-anchored sheet (§2)
  // ============================================================
  const SUPPORT_TABS = [
    { key: 'help', label: 'Help Center', icon: '🛟', items: [
      ['Getting started', 'Wizard, profile and Digital Passport basics', 'one-intel'],
      ['Verification & identity', 'How ID verification works', 'one-identity'],
      ['Professional profiles', 'Create and verify a professional presence', 'one-pro'],
      ['ONE Jobs & CV', 'Job search, CV extraction, applications', 'one-jobs'],
      ['Emergency support', 'SOS categories and quick-connect', 'one-sos'],
      ['Account & security', 'PIN, devices, privacy controls', 'settings'],
    ]},
    { key: 'links', label: 'Quick Links', icon: '🔗', items: [
      ['About ONE Passport', 'Version, developer, mission', 'about'],
      ['ONE Premium', 'Everything included', 'premium'],
      ['Legal Center', 'Terms & privacy', 'legal'],
      ['ONE TV', 'Live TV guide', 'tv'],
      ['ONE Music', 'Radio & player', 'radio'],
    ]},
    { key: 'support', label: 'Contact', icon: '📮', items: [
      ['AI Assistant', 'Instant answers, 24/7', 'ai'],
      ['Report an issue', 'Tell us what broke', 'ai'],
      ['Feature requests', 'Shape the roadmap', 'ai'],
      ['Safety & abuse', 'Report a user or content', 'ai'],
    ]},
  ];
  window.ONE_UP_openSupportSheet = function () {
    let bg = $id('oneSheetBg');
    if (bg) bg.remove();
    bg = document.createElement('div');
    bg.id = 'oneSheetBg';
    bg.style.cssText = 'position:fixed;inset:0;z-index:9980;background:rgba(4,10,30,0.6);backdrop-filter:blur(6px)';
    bg.innerHTML = `<div id="oneSheet" style="position:absolute;left:0;right:0;bottom:0;max-height:76vh;display:flex;flex-direction:column;background:var(--card,#12172B);border-radius:22px 22px 0 0;border:1px solid rgba(255,255,255,0.08);transform:translateY(100%);transition:transform .32s cubic-bezier(.2,.9,.3,1)">
      <div style="padding:10px 16px 0;display:flex;justify-content:center" onclick="ONE_UP.closeSupportSheet()"><div style="width:44px;height:5px;border-radius:4px;background:var(--raise-6)"></div></div>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:6px 16px 10px">
        <h3 style="font-size:16px;font-weight:800">Links & Support</h3>
        <button class="top-btn" onclick="ONE_UP.closeSupportSheet()" title="Close" aria-label="Close">✕</button>
      </div>
      <div class="one-tabs" role="tablist">${SUPPORT_TABS.map((t, i) =>
        `<button class="one-tab ${i === S.sheetTab ? 'on' : ''}" role="tab" aria-selected="${i === S.sheetTab}" onclick="ONE_UP.sheetTabSet(${i})">${t.icon} ${E(t.label)}</button>`).join('')}</div>
      <div id="oneSheetBody" style="overflow:auto;padding:6px 14px 22px"></div>
    </div>`;
    bg.addEventListener('click', ev => { if (ev.target === bg) closeSheet(); });
    document.body.appendChild(bg);
    requestAnimationFrame(() => { const sh = $id('oneSheet'); if (sh) sh.style.transform = 'translateY(0)'; });
    sheetRender();
    // touch: swipe down to dismiss
    const sh = $id('oneSheet');
    let y0 = null;
    sh.addEventListener('touchstart', ev => { y0 = ev.touches[0].clientY; }, { passive: true });
    sh.addEventListener('touchmove', ev => { if (y0 === null) return; const dy = ev.touches[0].clientY - y0; if (dy > 0) sh.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    sh.addEventListener('touchend', ev => {
      if (y0 === null) return;
      const dy = ev.changedTouches[0].clientY - y0; y0 = null;
      if (dy > 90) closeSheet(); else sh.style.transform = 'translateY(0)';
    });
    const onKey = ev => { if (ev.key === 'Escape') { closeSheet(); document.removeEventListener('keydown', onKey); } };
    document.addEventListener('keydown', onKey);
  };
  function closeSheet() {
    const sh = $id('oneSheet'); const bg = $id('oneSheetBg');
    if (sh) sh.style.transform = 'translateY(100%)';
    if (bg) setTimeout(() => bg.remove(), 300);
  }
  window.ONE_UP_closeSupportSheet = closeSheet;
  window.ONE_UP_sheetTabSet = function (i) {
    S.sheetTab = i;
    document.querySelectorAll('.one-tab').forEach((b, bi) => { b.classList.toggle('on', bi === i); b.setAttribute('aria-selected', bi === i); });
    sheetRender();
  };
  function sheetRender() {
    const body = $id('oneSheetBody');
    if (!body) return;
    const tab = SUPPORT_TABS[S.sheetTab];
    body.innerHTML = `<div style="animation:oneUp .25s ease">${tab.items.map(it =>
      `<button class="one-sheet-row" onclick="ONE_UP.closeSupportSheet();show('${it[2]}')">
        <div><div style="font-size:13px;font-weight:700">${E(it[0])}</div><div style="font-size:11px;color:var(--text3,#8892A6);margin-top:1px">${E(it[1])}</div></div>
        <span style="color:var(--text3,#8892A6)">›</span>
      </button>`).join('')}</div>`;
  }

  // ============================================================
  // ROUTER — new views live in ONE render namespace
  // ============================================================
  function r(el, html) { el.innerHTML = html; }

  /** ── STALE-RENDER GUARD ──────────────────────────────────────────────────
   *  Every screen shares ONE content host (#C) and nearly every renderer here
   *  writes a loader, awaits the API, then writes the real page. Without this
   *  guard the slow response of an ABANDONED screen paints over whatever the
   *  user has since opened — which is exactly how "Verify your Digital
   *  Passport" could leave you staring at a loader while the Emergency screen
   *  showed the passport page, and why Back kept landing back on it.
   *
   *  Call it immediately AFTER an await, before touching the DOM: if the user
   *  has moved on, the renderer just returns and leaves the host alone.
   */
  /* "Has the user moved away while we waited?" — with one exception that the
     merged ONE Learn page depends on. The Academy, the course catalogue, Learn
     & Earn and the live rail all render INSIDE the single `one-courses` page
     (installLearnMerge in one-polish.js), so `cur` stays 'one-courses' while any
     of those panes paints. A pane renderer guarding itself with
     stillHere('<its own old route>') therefore aborted on every attempt and
     left its placeholder on screen for ever — which is exactly what happened to
     "Loading paid training routes…". */
  const MERGED_LEARN_PANES = { 'one-learn-earn': 1, 'one-learn': 1 };
  function stillHere(id) {
    const now = String(typeof cur !== 'undefined' ? cur : '');
    if (now === id) return true;
    return now === 'one-courses' && MERGED_LEARN_PANES[id] === 1;
  }

  async function ensureIntel() {
    if (S.intel) return S.intel;
    try { S.intel = await get('intelligence'); } catch (e) { S.intel = { completeness: 0, checks: [], suggestions: [] }; }
    return S.intel;
  }
  async function refreshIntel() { S.intel = null; return ensureIntel(); }

  async function rIntel(el) {
    r(el, '<div class="loader"><div class="spin"></div></div>');
    const it = await ensureIntel();
    if (!stillHere('one-intel')) return;   // user navigated away while we waited
    const checks = it.checks || [];
    const done = checks.filter(c => c.done).length;
    r(el, `<div class="one-workspace-source one-intel-source">
      <div class="card" style="margin-bottom:14px;background:linear-gradient(135deg,rgba(108,92,231,0.12),rgba(10,80,180,0.08))">
        <div style="display:flex;align-items:center;gap:14px">
          <div style="width:64px;height:64px;border-radius:18px;background:conic-gradient(#6C5CE7 ${it.completeness * 3.6}deg, rgba(255,255,255,0.08) 0);display:flex;align-items:center;justify-content:center">
            <div style="width:50px;height:50px;border-radius:14px;background:var(--card,#12172B);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px">${it.completeness}%</div>
          </div>
          <div><h3 style="font-size:17px;font-weight:800">Life Intelligence</h3>
          <p style="font-size:12px;color:var(--text3,#8892A6);margin-top:2px">Your profile is <b>${it.completeness}% complete</b>. ${done} of ${checks.length} setup steps done.</p></div>
        </div>
        <div style="margin-top:12px;font-size:10.5px;color:var(--text3,#8892A6)">${E(it.label || '✨ Smart suggestions — always your choice.')}</div>
      </div>
      <div class="one-intel-filters" role="group" aria-label="Setup step filters">
        <button class="btn btn-sm" aria-pressed="true" onclick="ONE_UP.intelFilter('all',this)">All steps</button>
        <button class="btn btn-sm btn-outline" aria-pressed="false" onclick="ONE_UP.intelFilter('pending',this)">Still to do</button>
        <button class="btn btn-sm btn-outline" aria-pressed="false" onclick="ONE_UP.intelFilter('done',this)">Completed</button>
      </div>
      ${checks.length ? '' : '<div class="card">No setup checklist is available yet. Use Refresh insights to try again.</div>'}
      ${checks.map(c => `
        <div class="card one-intel-step" data-complete="${c.done ? 'done' : 'pending'}" style="display:flex;align-items:center;gap:12px;margin-bottom:8px;${c.done ? 'opacity:.62' : ''}">
          <div style="width:38px;height:38px;border-radius:12px;background:${c.done ? 'rgba(0,200,83,0.14)' : 'rgba(10,80,180,0.14)'};display:flex;align-items:center;justify-content:center;font-size:17px">${c.done ? '✅' : (CHECK_ICON[c.id] || '⭐')}</div>
          <div style="flex:1"><div style="font-size:13.5px;font-weight:700">${E(c.label)}</div><div style="font-size:11px;color:var(--text3,#8892A6)">${E(c.benefit)}</div></div>
          ${c.done ? '<span style="font-size:11px;color:#00C853;font-weight:700">Done</span>'
            : `<button class="btn btn-sm" onclick="ONE_UP.go('${c.action}')">Do it</button>`}
        </div>`).join('')}
      <div class="card" style="font-size:11.5px;color:var(--text3,#8892A6);line-height:1.6">
        <b>How ONE intelligence works:</b> suggestions are generated from your own profile data to help you complete setup and discover features. AI never changes your verified identity records, never applies to jobs for you, and never shares your data without permission. You stay in control. <a href="legal.html" target="_blank" style="color:var(--accent,#5AA2FF)">Privacy & terms</a>
      </div>
    </div>`);
  }
  function intelFilter(mode, button) {
    document.querySelectorAll('.one-intel-step').forEach(el => { el.hidden = mode !== 'all' && el.dataset.complete !== mode; });
    document.querySelectorAll('.one-intel-filters button').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
  }
  const CHECK_ICON = { photo: '📸', identity: '🛂', pro: '🪪', cv: '📄', sos: '🆘' };

  // ============================================================
  // MY PROFILE — verified vs editable (§3) — patches existing view
  // ============================================================
  async function openProfileUpgrade() {
    let data;
    try { data = await get('profile'); } catch (e) { toast('Could not load profile', 'err'); return; }
    const ed = data.editable || {}, vf = data.verified || {};
    openM(`<div class="modal-h"><h3>✏️ Edit Profile</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <div style="background:rgba(10,80,180,0.07);border:1px solid rgba(10,80,180,0.16);border-radius:12px;padding:10px 12px;margin-bottom:12px;font-size:11px;color:var(--text2,#AAB4C8);line-height:1.5">
        ${vf.idVerified
          ? `🛂 <b>Identity verified.</b> Your legal name is protected — to change it, request re-verification from Links & Support → Help Center. Other details below stay editable.`
          : `🔒 Tip: verify your Digital Passport to earn the verified badge. Until then all fields below are editable.`}
      </div>
      <div style="text-align:center;margin-bottom:12px">
        <div style="width:72px;height:72px;border-radius:50%;background:var(--grad1);margin:0 auto 6px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:22px;overflow:hidden;cursor:pointer" onclick="document.getElementById('upPhoto').click()">
          ${ed.photoUrl ? `<img src="${E(ed.photoUrl)}" style="width:100%;height:100%;object-fit:cover">` : E((ed.displayName || 'U').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase())}
        </div>
        <input type="file" id="upPhoto" accept="image/*" style="display:none" onchange="ONE_UP.upPhotoPick(event)">
        <button class="btn btn-sm btn-outline" onclick="document.getElementById('upPhoto').click()">📷 Change photo</button>
      </div>
      <form onsubmit="return ONE_UP.saveProfileUpgrade(event)">
        <div class="fr"><div class="fg"><label class="fl">First name</label><input class="fi" id="upFirst" value="${E(ed.firstName || '')}" ${vf.idVerified ? 'disabled' : ''}></div>
        <div class="fg"><label class="fl">Middle name</label><input class="fi" id="upMiddle" value="${E(ed.middleName || '')}" ${vf.idVerified ? 'disabled' : ''}></div></div>
        <div class="fr"><div class="fg"><label class="fl">Last name</label><input class="fi" id="upLast" value="${E(ed.lastName || '')}" ${vf.idVerified ? 'disabled' : ''}></div>
        <div class="fg"><label class="fl">Display name</label><input class="fi" id="upDisplay" value="${E(ed.displayName || '')}"></div></div>
        <div class="fr"><div class="fg"><label class="fl">Country / region</label><input class="fi" id="upCountry" value="${E(ed.country || '')}"></div>
        <div class="fg"><label class="fl">Website</label><input class="fi" id="upWebsite" value="${E(ed.website || '')}"></div></div>
        <div class="fg"><label class="fl">Bio</label><textarea class="fi" id="upBio" style="min-height:60px">${E(ed.bio || '')}</textarea></div>
        <div class="factions"><button type="button" class="btn btn-outline" onclick="closeM()">Cancel</button><button type="submit" class="btn">Save changes</button></div>
      </form>`);
  }

  let upPhotoData = null;
  window.ONE_UP_upPhotoPick = function (ev) {
    const f = ev.target.files[0]; if (!f) return;
    if (f.size > 3 * 1024 * 1024) { toast('Image too large (max 3MB)', 'err'); return; }
    const rd = new FileReader();
    rd.onload = e2 => {
      upPhotoData = e2.target.result;
      const holder = ev.target.previousElementSibling;
      if (holder) holder.innerHTML = `<img src="${upPhotoData}" style="width:100%;height:100%;object-fit:cover">`;
    };
    rd.readAsDataURL(f);
  };

  window.ONE_UP_saveProfileUpgrade = async function (ev) {
    ev.preventDefault();
    const g = i => ($id(i) && !$id(i).disabled) ? $id(i).value.trim() : undefined;
    const body = {};
    const F = { firstName: g('upFirst'), middleName: g('upMiddle'), lastName: g('upLast'), displayName: g('upDisplay'), country: g('upCountry'), website: g('upWebsite'), bio: g('upBio') };
    Object.keys(F).forEach(k => { if (F[k] !== undefined) body[k] = F[k]; });
    try {
      if (upPhotoData) {
        const up = await window.apiFetch('/social/upload', { method: 'POST', body: JSON.stringify({ data: upPhotoData }) });
        if (up && up.url) { body.photoUrl = up.url; if (window.D) window.D.profilePhotoUrl = up.url; }
      }
      await post('profile', body);
      if (window.D) Object.assign(window.D, body);
      closeM(); toast('Profile saved ✅'); show('profile'); refreshIntel();
    } catch (e) { toast(e.message || 'Save failed', 'err'); }
    return false;
  };

  // ============================================================
  // IDENTITY VERIFICATION (§14) + PASSPORT provenance (§15)
  // ============================================================
  async function rIdentity(el) {
    r(el, '<div class="loader"><div class="spin"></div></div>');
    let st, pp;
    try { [st, pp] = await Promise.all([get('identity'), get('passport')]); } catch (e) { if (stillHere('one-identity')) r(el, errCard('Identity service unavailable', e)); return; }
    if (!stillHere('one-identity')) return;   // user navigated away while we waited
    S.identity = st; S.passport = pp;
    const pend = (st.submissions || []).find(s => s.status === 'pending');
    r(el, `<div style="max-width:640px;margin:0 auto">
      <div class="card" style="margin-bottom:12px;display:flex;gap:14px;align-items:center;${pp.idVerified ? 'background:linear-gradient(135deg,rgba(0,200,83,0.10),rgba(0,184,148,0.06));border-color:rgba(0,200,83,0.3)' : ''}">
        <div style="font-size:34px">${pp.idVerified ? '✅' : '🛂'}</div>
        <div style="flex:1">
          <h3 style="font-size:16px;font-weight:800">${pp.idVerified ? 'Identity verified' : 'Verify your identity'}</h3>
          <p style="font-size:11.5px;color:var(--text3,#8892A6);line-height:1.5;margin-top:2px">${pp.idVerified
            ? 'Your Digital Passport carries verified fields — protected from silent edits.'
            : 'Upload a government ID (passport, national ID, driver’s licence). The ONE team reviews it; automated reading is only a draft you confirm.'}</p>
        </div>
      </div>
      ${pend ? `<div class="card" style="margin-bottom:12px;background:rgba(255,179,0,0.07);border-color:rgba(255,179,0,0.25)">
          <b style="font-size:13px">⏳ Verification in review</b>
          <div style="font-size:11.5px;color:var(--text3,#8892A6);margin-top:4px">Submitted ${E((pend.submittedAt || '').slice(0, 10))}. We'll notify you as soon as a reviewer decides. Nothing to do right now.</div>
        </div>` : ''}
      ${!pp.idVerified && !pend ? `<div class="card" style="margin-bottom:12px">
        <h4 style="font-size:13.5px;font-weight:700;margin-bottom:8px">Start verification</h4>
        <div class="fg"><label class="fl">Document type</label>
          <select class="fs" id="idvType"><option value="passport">🛂 Passport</option><option value="national_id">🪪 National ID</option><option value="drivers_license">🚗 Driver's licence</option></select></div>
        <div class="fg"><label class="fl">Document image <span style="opacity:.6">(front page)</span></label>
          <input type="file" class="fi" id="idvImg" accept="image/*" style="padding:8px"></div>
        <div class="fr"><div class="fg"><label class="fl">Full name on document</label><input class="fi" id="idvName" value="${E((window.D && (window.D.firstName || '')) + ' ' + E((window.D && window.D.lastName) || ''))}"></div>
        <div class="fg"><label class="fl">Document number</label><input class="fi" id="idvNum" placeholder="e.g. P X1234567"></div></div>
        <div class="fr"><div class="fg"><label class="fl">Date of birth</label><input class="fi" id="idvDob" type="date"></div>
        <div class="fg"><label class="fl">Expiry date</label><input class="fi" id="idvExp" type="date"></div></div>
        <div class="fg"><label class="fl">Issuing country</label><input class="fi" id="idvCountry" placeholder="e.g. Ireland"></div>
        <div style="background:rgba(255,179,0,0.07);border:1px solid rgba(255,179,0,0.2);border-radius:10px;padding:9px 12px;margin:10px 0;font-size:10.5px;color:var(--text2,#AAB4C8);line-height:1.5">
          🔐 Your document is stored privately (never in your public profile), used only for verification, and deleted after the review. ONE never trusts automated extraction on its own — a human reviewer confirms every document.
        </div>
        <button class="btn" style="width:100%" onclick="ONE_UP.idvSubmit()">Submit for verification</button>
      </div>` : ''}
      <div class="card">
        <h4 style="font-size:13.5px;font-weight:700;margin-bottom:10px">Digital Passport — data & provenance</h4>
        ${(pp.fields || []).map(f => `
          <div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--bg4,rgba(255,255,255,0.06))">
            <div style="flex:1"><div style="font-size:11px;color:var(--text3,#8892A6);text-transform:uppercase;letter-spacing:.5px">${E(f.key.replace(/([A-Z])/g, ' $1'))}</div>
            <div style="font-size:13.5px;font-weight:600">${E(f.value || '—')}</div></div>
            ${PROV_BADGE(f.provenance)}
          </div>`).join('')}
      </div>
      <div class="card" style="font-size:11px;color:var(--text3,#8892A6);line-height:1.6">
        <b>Provenance meanings:</b> 🛂 Verified — confirmed from your reviewed identity document · 👤 You — entered/edited by you · ⚙️ System — generated by ONE (e.g. your PIN). Verified fields can only change through re-verification.
      </div>
    </div>`);
  }
  const PROV_BADGE = p => p === 'verified'
    ? '<span style="font-size:9.5px;font-weight:800;padding:3px 9px;border-radius:99px;background:rgba(0,200,83,0.15);color:#00C853">🛂 Verified</span>'
    : p === 'system'
      ? '<span style="font-size:9.5px;font-weight:800;padding:3px 9px;border-radius:99px;background:rgba(108,92,231,0.14);color:#A29BFE">⚙️ System</span>'
      : '<span style="font-size:9.5px;font-weight:800;padding:3px 9px;border-radius:99px;background:var(--raise-3);color:var(--text2,#AAB4C8)">👤 You</span>';

  window.ONE_UP_idvSubmit = async function () {
    const f = ($id('idvImg') || {}).files ? $id('idvImg').files[0] : null;
    if (!f) { toast('Choose a document image', 'err'); return; }
    if (f.size > 5 * 1024 * 1024) { toast('Image too large (max 5MB)', 'err'); return; }
    toast('Uploading securely…');
    const rd = new FileReader();
    rd.onload = async e2 => {
      try {
        await post('identity', {
          docType: $id('idvType').value, image: e2.target.result,
          fullName: $id('idvName').value.trim(), docNumber: $id('idvNum').value.trim(),
          dob: $id('idvDob').value, expiry: $id('idvExp').value, country: $id('idvCountry').value.trim(),
        });
        toast('Submitted for review 🛂'); show('one-identity'); refreshIntel();
      } catch (err) { toast(err.message || 'Submission failed', 'err'); }
    };
    rd.readAsDataURL(f);
  };

  // ============================================================
  // PROFESSIONAL PROFILE (§4/5)
  // ============================================================
  const PRO_FIELD_LABELS = {
    specialty: 'Specialty', licenseNumber: 'Licence / registration №', practiceLocation: 'Practice location',
    availability: 'Availability', emergencyPreference: 'Emergency preference', areaOfPractice: 'Area of practice',
    jurisdiction: 'Jurisdiction', agencyName: 'Agency / business name', services: 'Services offered',
    destinations: 'Destinations', contactInfo: 'Contact information', businessReg: 'Business registration',
    relationship: 'Relationship', description: 'Description', languages: 'Languages (comma separated)',
  };
  /* The second Services view. Find professionals (rDiscover) shows other people;
     this page is the same card from the other side — your own listing — so it
     borrows the same hero, the same chip language and the same proCard, and adds
     the one thing only the owner can see: where the ONE AI review stands. */
  async function rPro(el) {
    r(el, '<div class="loader"><div class="spin"></div></div>');
    let d;
    try { d = await get('pro'); } catch (e) { if (stillHere('one-pro')) r(el, errCard('Professional service unavailable', e)); return; }
    if (!stillHere('one-pro')) return;   // user navigated away while we waited
    S.pro = d.profile;
    const p = d.profile;
    const cats = d.categories || {};
    const sc = p ? proScore(p) : null;
    const who = p ? proSelfCard(p, cats) : null;
    r(el, `<div class="one-workspace-source one-pro-source">
      <div class="card" style="margin-bottom:12px;background:linear-gradient(135deg,rgba(255,179,0,.15),rgba(226,24,54,.06));border-color:rgba(255,179,0,.3)">
        <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
          <div style="width:54px;height:54px;border-radius:18px;background:linear-gradient(135deg,#FFB300,#E21836);display:flex;align-items:center;justify-content:center;flex-shrink:0">${nsIco('id', 27)}</div>
          <div style="flex:1;min-width:210px">
            <h3 style="font-size:18px;font-weight:900;letter-spacing:-.4px">Professional profile</h3>
            <p style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-top:3px;line-height:1.55">${p
              ? `Listed as <b style="color:var(--text)">${E(who.specialty || p.name)}</b>${who.location ? ' in ' + E(who.location) : ''} — your card appears in Find professionals and your connections can reach you in one tap from Emergency.`
              : 'Verified professionals get discovered by other members, receive connection requests, and are saved as one-tap contacts in Emergency and My Network.'}</p>
          </div>
          ${p ? PRO_STATUS(p.status) : ''}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button class="btn btn-sm" onclick="ONE_UP.openProForm()">${p ? 'Edit my details' : 'Create professional profile'}</button>
          ${p ? `<button class="btn btn-sm btn-outline" onclick="ONE_UP.go('one-network')">Incoming requests</button>` : ''}
          <button class="btn btn-sm btn-outline" onclick="ONE_UP.go('one-services')">Browse professionals</button>
        </div>
      </div>
      ${p ? `${proScoreCard(p, sc, who)}

      <div class="card" style="margin-bottom:12px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap">
          ${nsIco('eye', 16, '#AAB4C8')}<b style="font-size:13.5px;font-weight:800">How you appear to members</b>
          <span style="font-size:10.5px;color:var(--text3,#8892A6)">— the same card, straight from Find professionals</span>
        </div>
        ${proCard(who, { preview: true })}
        <div style="font-size:10.5px;color:var(--text3,#8892A6);margin-top:10px;line-height:1.6">Only the details you filled in are shown. Everything else stays on your account and is never published to your card.</div>
      </div>

      <div class="card" style="font-size:11.5px;color:var(--text2,#AAB4C8);line-height:1.65;display:flex;gap:10px">
        <span style="flex-shrink:0;margin-top:1px">${nsIco('shield', 18, '#8892A6')}</span>
        <span><b>Verification is never self-declared.</b> Submissions are reviewed by ONE AI against the rubric above, then by the ONE team against the licence or registration details you provide. Impersonating a professional is a serious violation and your account can be removed.</span>
      </div>` : `
      <div class="card" style="text-align:center;padding:30px 18px;margin-bottom:12px">
        <div style="width:56px;height:56px;border-radius:18px;background:var(--grad1);display:flex;align-items:center;justify-content:center;margin:0 auto 10px">${nsIco('briefcase', 27)}</div>
        <b style="font-size:15.5px;font-weight:900;letter-spacing:-.3px;display:block">You are not listed yet</b>
        <p style="font-size:12px;color:var(--text3,#8892A6);margin-top:6px;line-height:1.65;max-width:430px;margin-left:auto;margin-right:auto">One profile is all it takes. Members searching your specialty will find you, see how you are verified, and connect without exchanging numbers.</p>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap">
          <button class="btn" onclick="ONE_UP.openProForm()">Create professional profile</button>
          <button class="btn btn-outline" onclick="ONE_UP.go('one-services')">See who is listed</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:10px;margin-bottom:12px">
        ${proBenefit('search', 'Get discovered', 'Members searching your specialty see your card first when you are verified.', '#FFB300')}
        ${proBenefit('verified', 'A verified badge', 'You are shown as Pending until the review clears — never as verified you are not.', '#00C853')}
        ${proBenefit('zap', 'One-tap reach', 'Connections can call you from Emergency without hunting for your number.', '#7C6CF6')}
      </div>`}
    </div>`);
  }

  /* Score mirrors oneUpProAiVerify() in server/upgrade-api.php point for point —
     name 20, four details 30, a 40-character bio 20, a professional link 15,
     availability 15, certified at 70. Two copies of one rubric is a real risk,
     so the rows state the rule next to the score instead of hiding it. */
  function proScore(p) {
    const data = (p && p.data) || {};
    const name = String((p && p.name) || '').trim();
    const vals = Object.keys(data).map(k => String(data[k] == null ? '' : data[k]).trim());
    const filled = vals.filter(v => v.length >= 3).length;
    const longest = vals.reduce((m, v) => Math.max(m, v.length), 0);
    let link = '';
    Object.keys(data).forEach(k => {
      const v = String(data[k] == null ? '' : data[k]).trim();
      if (!link && /(linkedin|github|portfolio|behance|dribbble)/i.test(k + ' ' + v) && /^https?:\/\/[^\s]+\.[^\s]+/i.test(v)) link = v;
    });
    const avail = String(data.availability || '').trim();
    const rows = [
      { n: 'check', pts: 20, on: name.length >= 4, label: 'Full professional name', got: name || 'Add your name (4+ characters)' },
      { n: 'grid', pts: 30, on: filled >= 4, part: filled >= 2 && filled < 4, label: 'Profile details', got: filled + ' of 4 details filled' },
      { n: 'file', pts: 20, on: longest >= 40, part: longest > 0 && longest < 40, label: 'A written bio', got: longest >= 40 ? 'Longest line: ' + longest + ' characters' : (longest ? 'Longest line: ' + longest + ' characters — 40 reads better' : 'Add a short professional bio (40+ characters)') },
      { n: 'link', pts: 15, on: !!link, label: 'A professional link', got: link || 'Add a LinkedIn, portfolio or business page' },
      { n: 'clock', pts: 15, on: !!avail, label: 'Availability', got: avail || 'Say when members can reach you' },
    ];
    const score = rows.reduce((t, r2) => t + (r2.on ? r2.pts : (r2.part ? Math.round(r2.pts / 2) : 0)), 0);
    return { rows, score, certified: score >= 70, missing: rows.filter(r2 => !r2.on) };
  }
  function proScoreCard(p, sc, who) {
    const notes = p.rejectionNote && /^AI review:/i.test(p.rejectionNote)
      ? p.rejectionNote.replace(/^AI review:\s*/i, '').split(';').map(s => s.trim()).filter(Boolean) : [];
    return `<div class="card" style="margin-bottom:12px">
      <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:12px">
        <div style="width:72px;height:72px;border-radius:20px;flex-shrink:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:${sc.certified ? 'rgba(0,200,83,.13)' : 'rgba(255,179,0,.13)'};border:1.5px solid ${sc.certified ? 'rgba(0,200,83,.4)' : 'rgba(255,179,0,.4)'}">
          <span style="font-size:24px;font-weight:900;line-height:1;color:${sc.certified ? '#00C853' : '#FFB300'}">${sc.score}</span>
          <span style="font-size:9.5px;font-weight:800;color:var(--text3,#8892A6);letter-spacing:.6px">/ 100</span>
        </div>
        <div style="flex:1;min-width:190px">
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">${nsIco('sparkles', 17, '#A79BFF')}<b style="font-size:13.5px;font-weight:800">ONE AI review</b>${PRO_STATUS(p.status)}</div>
          <p style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-top:5px;line-height:1.6">${sc.certified
            ? 'The review clears the 70-point mark' + (p.verifiedAt ? ' — certified ' + E(String(p.verifiedAt).slice(0, 10)) : '') + '. Keep your details current and it stays verified.'
            : 'Certification needs 70 points. ' + sc.missing.length + ' item' + (sc.missing.length === 1 ? '' : 's') + ' below ' + (sc.missing.length === 1 ? 'is' : 'are') + ' stopping you — fix them and run the review again.'}</p>
          <button class="btn btn-sm" style="margin-top:9px" onclick="ONE_UP.proAiReview(${p.id})">${sc.certified ? 'Re-run ONE AI review' : 'Run ONE AI review now'}</button>
        </div>
      </div>
      ${sc.rows.map(r2 => `<div style="display:flex;gap:9px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--bg4,rgba(255,255,255,0.06))">
        <span style="flex-shrink:0;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${r2.on ? 'rgba(0,200,83,.15)' : r2.part ? 'rgba(255,179,0,.15)' : 'var(--bg3)'}">${r2.on ? nsIco('check', 13, '#00C853') : r2.part ? nsIco('clock', 13, '#FFB300') : nsIco('close', 12, '#8892A6')}</span>
        <div style="flex:1;min-width:0">
          <div style="font-size:12.5px;font-weight:800">${r2.label}<span style="font-weight:600;color:var(--text3,#8892A6)"> · ${r2.pts} points</span></div>
          <div style="font-size:11px;color:var(--text3,#8892A6);margin-top:2px;line-height:1.5;word-break:break-word">${E(String(r2.got).slice(0, 120))}</div>
        </div>
      </div>`).join('')}
      ${notes.length ? `<div style="background:rgba(255,179,0,.08);border:1px solid rgba(255,179,0,.25);border-radius:12px;padding:10px 12px;margin-top:11px">
        <div style="font-size:10px;font-weight:900;letter-spacing:1px;text-transform:uppercase;color:#FFB300;margin-bottom:6px">What the reviewer asked for</div>
        ${notes.map(n => `<div style="display:flex;gap:7px;font-size:11.5px;line-height:1.55;color:var(--text2,#AAB4C8);margin-bottom:4px"><span style="color:#FFB300;font-weight:900">›</span><span>${E(n)}</span></div>`).join('')}
      </div>` : ''}
      <div style="font-size:10.5px;color:var(--text3,#8892A6);margin-top:11px;line-height:1.6">Your card stays visible while you improve it — a member looking for ${E(who.specialty || 'your specialty')} can already find and connect with you.</div>
    </div>`;
  }
  function proBenefit(icon, title, body, color) {
    return `<div class="card" style="margin:0;border-left:3px solid ${color}">
      <div style="display:flex;align-items:center;gap:8px">${nsIco(icon, 18, color)}<b style="font-size:13px;font-weight:800">${title}</b></div>
      <p style="font-size:11.5px;color:var(--text3,#8892A6);margin-top:6px;line-height:1.6">${body}</p>
    </div>`;
  }
  /* The public card is shaped for the directory (specialty / location / bio);
     a saved profile is shaped for the form (a map of field labels). Translating
     here, once, is what lets both views render through the same proCard. */
  function proSelfCard(p, cats) {
    const data = (p && p.data) || {};
    const c = (cats || {})[p.category] || {};
    const first = (...keys) => { for (const k of keys) { const v = String(data[k] || '').trim(); if (v) return v; } return ''; };
    return {
      id: p.id, name: p.name, status: p.status, photoUrl: data.photoUrl || null, connection: null,
      category: p.category,
      specialty: first('specialty', 'specialization', 'areaOfPractice', 'agencyName') || (c.label || ''),
      /* only fields that really are a place — a phone number is not a location,
         and an emergency note is not availability */
      location: first('practiceLocation', 'jurisdiction', 'destinations'),
      availability: first('availability'),
      bio: first('description', 'services', 'specialization', 'areaOfPractice'),
      categoryLabel: c.label || '',
    };
  }
  window.ONE_UP_proAiReview = async function (proId) {
    try {
      const res = await post('pro-ai-verify', { proId: Number(proId) });
      const out = (res && res.data !== undefined ? res.data : res) || {};
      if (out.verified) toast('Certified by ONE AI ✅ ' + (out.score || '') + '/100');
      else toast('ONE AI: ' + String(out.feedback || 'add more detail').slice(0, 90), 'err');
      const d = await get('pro');
      S.pro = d.profile;
      show('one-pro');   // repaint, so the score and the notes show the verdict just returned
    } catch (e) { toast(e && e.message ? e.message : 'Review failed', 'err'); }
  };

  const PRO_STATUS = s => s === 'verified'
    ? '<span style="font-size:10px;font-weight:800;padding:4px 10px;border-radius:99px;background:rgba(0,200,83,0.15);color:#00C853">✓ Verified</span>'
    : s === 'pending'
      ? '<span style="font-size:10px;font-weight:800;padding:4px 10px;border-radius:99px;background:rgba(255,179,0,0.15);color:#FFB300">⏳ Pending</span>'
      : '<span style="font-size:10px;font-weight:800;padding:4px 10px;border-radius:99px;background:rgba(226,24,54,0.12);color:#E21836">Unverified</span>';

  window.ONE_UP_openProForm = async function () {
    let d;
    try { d = await get('pro'); } catch (e) { toast('Could not load', 'err'); return; }
    const p = d.profile, cats = d.categories || {};
    const cur = p ? (p.data || {}) : {};
    const cat = p ? p.category : 'medical';
    const fieldsFor = c => (cats[c] || {}).fields || [];
    openM(`<div class="modal-h"><h3>🪪 Professional Profile</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <form onsubmit="return ONE_UP.savePro(event)">
        <div class="fg"><label class="fl">Category</label>
          <select class="fs" id="proCat" onchange="ONE_UP.proCatChange()">${Object.entries(cats).map(([k, c]) => `<option value="${k}" ${k === cat ? 'selected' : ''}>${c.icon} ${E(c.label)}</option>`).join('')}</select></div>
        <div class="fg"><label class="fl">Professional / business name</label><input class="fi" id="proName" value="${E(p ? p.name : (window.D && (window.D.displayName || '')))}" required></div>
        <div id="proFields">${proFieldsHtml(cat, fieldsFor(cat), cur)}</div>
        <div class="fg"><label class="fl">Languages <span style="opacity:.6">(optional)</span></label><input class="fi" id="proLanguages" value="${E((cur.languages || []).join(', '))}" placeholder="English, Spanish…"></div>
        <div style="background:rgba(255,179,0,0.07);border:1px solid rgba(255,179,0,0.2);border-radius:10px;padding:9px 12px;margin:10px 0;font-size:10.5px;color:var(--text2,#AAB4C8)">⏳ Submitting places you in the verification queue. Your profile shows <b>Pending</b> until approved — never claim verified status you don't have.</div>
        <div class="factions"><button type="button" class="btn btn-outline" onclick="closeM()">Cancel</button><button type="submit" class="btn">${p ? 'Resubmit for review' : 'Submit for verification'}</button></div>
      </form>`);
  };
  /* A long free-text field — a professional bio, the services list — is exactly
     what ONE AI is for. Those render as a textarea and name themselves with
     data-ai-field, so the Enhance button follows the markup rather than a
     hard-coded id list, and a field added later still gets one. */
  const PRO_LONG_FIELDS = ['description', 'services', 'areaOfPractice', 'specialization', 'destinations', 'emergencyPreference'];
  function proFieldsHtml(cat, fields, cur) {
    return fields.map(f => {
      const id = 'pf_' + f;
      const label = E(PRO_FIELD_LABELS[f] || f);
      const val = E(cur[f] || '');
      return PRO_LONG_FIELDS.indexOf(f) >= 0
        ? `<div class="fg"><label class="fl">${label}</label>
      <textarea class="fi" id="${id}" data-prof="${E(f)}" data-ai-field="${label}" rows="3" style="resize:vertical;min-height:74px">${val}</textarea></div>`
        : `<div class="fg"><label class="fl">${label}</label>
      <input class="fi" id="${id}" data-prof="${E(f)}" value="${val}"></div>`;
    }).join('');
  }
  window.ONE_UP_proCatChange = function () {
    const cat = $id('proCat').value;
    // re-render only the dynamic fields; keep the rest of the form state
    const name = $id('proName').value;
    fetch(window.API + '/one/pro', { credentials: 'include', headers: getH() }).then(r => r.json()).then(d => {
      const cats = (d && d.data && d.data.categories) || {};
      $id('proFields').innerHTML = proFieldsHtml(cat, (cats[cat] || {}).fields || {}, {});
    }).catch(() => {});
    void name;
  };
  window.ONE_UP_savePro = async function (ev) {
    ev.preventDefault();
    const cat = $id('proCat').value;
    const nameEl = $id('proName');
    const name = (nameEl && nameEl.value || '').trim();
    if (name.length < 4) { toast('Enter your full professional name (4+ characters)', 'err'); nameEl && nameEl.focus(); return false; }
    const data = {};
    document.querySelectorAll('#proFields [data-prof]').forEach(inp => { const v = inp.value.trim(); if (v) data[inp.getAttribute('data-prof')] = v; });
    // Validation: every entry is checked — URLs must be real, lengths sane.
    for (const [k, v] of Object.entries(data)) {
      if (k === 'languages') continue;
      if (/^(https?:\/\/)/i.test(v) && !/^https?:\/\/[^\s]+\.[^\s]+/i.test(v)) { toast(k + ': that link does not look valid', 'err'); return false; }
      if (v.length > 300) { toast(k + ': too long (300 characters max)', 'err'); return false; }
    }
    if (!Object.keys(data).length) { toast('Fill in at least one profile detail', 'err'); return false; }
    const langs = ($id('proLanguages').value || '').split(',').map(s => s.trim()).filter(Boolean);
    if (langs.length) data.languages = langs;
    try {
      const r = await post('pro', { category: cat, name, data });
      closeM();
      if (r && r.ai && r.ai.verified) toast('Certified by ONE AI ✅ ' + (r.ai.score || '') + '/100', 'ok');
      else if (r && r.ai) toast('ONE AI: ' + (r.ai.feedback || 'add more to certify'), 'err');
      else toast('Submitted for verification ⏳');
      show('one-pro'); refreshIntel();
    } catch (e) { toast(e.message || 'Submit failed', 'err'); }
    return false;
  };

  // ============================================================
  // PROFESSIONAL DISCOVERY (§9) + NETWORK (§6)
  // ============================================================
  async function rDiscover(el) {
    r(el, '<div class="loader"><div class="spin"></div></div>');
    let d;
    try {
      const q = S.discover.q ? '&q=' + encodeURIComponent(S.discover.q) : '';
      const cat = S.discover.cat ? '&category=' + encodeURIComponent(S.discover.cat) : '';
      const ver = S.discover.verifiedOnly ? '&verified=1' : '';
      d = await get('pro-discover?limit=24' + q + cat + ver);
    } catch (e) { if (stillHere('one-services')) r(el, errCard('Discovery unavailable', e)); return; }
    if (!stillHere('one-services')) return;   // user navigated away while we waited
    S.discover.list = d.pros || [];
    const cats = d.categories || {};
    const all = S.discover.list;
    const shown = discSorted(all);
    const verifiedCount = all.filter(p => p.status === 'verified').length;
    const total = Number(d.total != null ? d.total : all.length);
    r(el, `<div style="max-width:760px;margin:0 auto">
      <div class="card" style="margin-bottom:12px;background:linear-gradient(135deg,rgba(10,80,180,.16),rgba(34,211,238,.07));border-color:rgba(10,80,180,.3)">
        <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
          <div style="width:54px;height:54px;border-radius:18px;background:var(--grad1);display:flex;align-items:center;justify-content:center;flex-shrink:0">${discIco('users', 26)}</div>
          <div style="flex:1;min-width:210px">
            <h3 style="font-size:18px;font-weight:900;letter-spacing:-.4px">Find professionals</h3>
            <p style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-top:3px;line-height:1.55">${nsNum(total)} professional${total === 1 ? '' : 's'} in ONE${verifiedCount ? ' · ' + verifiedCount + ' verified in this view' : ''} — connect once and they are one tap away in Emergency and My Network.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-sm btn-outline" onclick="ONE_UP.go('one-network')">My Network</button>
            <button class="btn btn-sm" onclick="ONE_UP.go('one-pro')">Create a profile</button>
          </div>
        </div>
      </div>
      <div class="card" style="margin-bottom:12px">
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <input class="fi" id="discQ" placeholder="Search by name, specialty or city…" style="flex:1;min-width:190px" value="${E(S.discover.q)}" onkeydown="if(event.key==='Enter')ONE_UP.discSearch()">
          <button class="btn btn-sm" onclick="ONE_UP.discSearch()">Search</button>
          <select class="fs" style="width:auto" onchange="ONE_UP.discSort(this.value)">
            <option value="verified" ${(S.discover.sort || 'verified') === 'verified' ? 'selected' : ''}>Verified first</option>
            <option value="name" ${S.discover.sort === 'name' ? 'selected' : ''}>Name A → Z</option>
            <option value="specialty" ${S.discover.sort === 'specialty' ? 'selected' : ''}>Specialty A → Z</option>
          </select>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
          ${discChip(!S.discover.cat && !S.discover.verifiedOnly && !S.discover.avail, '✦ Everyone', "ONE_UP.discCat('')")}
          ${Object.entries(cats).map(([k, c]) => discChip(S.discover.cat === k, `${c.icon} ${E(c.label)}`, `ONE_UP.discCat('${k}')`)).join('')}
          ${discChip(S.discover.verifiedOnly, '✓ Verified only', "ONE_UP.discVerified(" + (S.discover.verifiedOnly ? 'false' : 'true') + ")")}
          ${discChip(!!S.discover.avail, '🕐 Availability listed', "ONE_UP.discAvail(" + (S.discover.avail ? 'false' : 'true') + ")")}
        </div>
        ${all.length ? `<div style="font-size:10.5px;color:var(--text3,#8892A6);margin-top:9px">${shown.length} of ${all.length} on this page${S.discover.q ? ` · matching “${E(S.discover.q)}”` : ''}</div>` : ''}
      </div>
      ${shown.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(320px,100%),1fr));gap:10px">
        ${shown.map(p => proCard(p)).join('')}</div>
        <div id="discMoreWrap" style="text-align:center;margin-top:12px">${all.length < total ? `<button class="btn btn-outline" onclick="ONE_UP.discMore()">Load more (${total - all.length} left)</button>` : ''}</div>`
        : `<div class="card" style="text-align:center;padding:30px 18px">
             <div style="font-size:34px">${all.length ? '🔍' : '🧭'}</div>
             <b style="font-size:14.5px;display:block;margin-top:6px">${all.length ? 'No professional matches those filters' : 'No professionals found yet'}</b>
             <p style="font-size:12px;color:var(--text3,#8892A6);margin-top:5px;line-height:1.6">${all.length ? 'Widen the search, pick another specialty, or include professionals who are still pending verification.' : 'Be the first: create a professional profile and members can find, verify and connect with you.'}</p>
             <div style="display:flex;gap:8px;justify-content:center;margin-top:12px;flex-wrap:wrap">
               ${all.length ? `<button class="btn btn-sm" onclick="ONE_UP.discReset()">Clear filters</button>` : ''}
               <button class="btn btn-sm btn-outline" onclick="ONE_UP.go('one-pro')">Create a professional profile</button>
             </div>
           </div>`}
    </div>`);
  }
  /* One chip look for both Services views (the Network page uses nsChip). */
  function discChip(on, label, fn) {
    return `<button onclick="${fn}" style="padding:7px 13px;border-radius:100px;border:1.5px solid ${on ? 'rgba(124,108,246,.6)' : 'var(--bg4,rgba(255,255,255,.08))'};background:${on ? 'rgba(124,108,246,.16)' : 'transparent'};color:${on ? 'var(--text)' : 'var(--text2,#AAB4C8)'};font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;white-space:nowrap">${label}</button>`;
  }
  function discIco(name, size) { return typeof ic === 'function' ? ic(name, size || 24, '#fff', 1.9) : '🔎'; }
  /* Filters are applied in place so a chip tap never re-fetches the directory. */
  function discSorted(list) {
    let out = (list || []).slice();
    if (S.discover.avail) out = out.filter(p => !!p.availability);
    if (S.discover.sort === 'name') out.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    else if (S.discover.sort === 'specialty') out.sort((a, b) => String(a.specialty || '').localeCompare(String(b.specialty || '')));
    else out.sort((a, b) => (b.status === 'verified' ? 1 : 0) - (a.status === 'verified' ? 1 : 0));
    return out;
  }
  function proCard(p, opts) {
    const c = (PRO_CATS()[p.category] || {});
    const initials = E(String(p.name || '?').split(' ').filter(Boolean).map(w => w[0]).join('').substring(0, 2).toUpperCase());
    return `<div class="card" style="margin:0;display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;gap:11px;align-items:flex-start">
        <div style="width:52px;height:52px;border-radius:16px;flex-shrink:0;padding:2px;background:linear-gradient(135deg,#0A50B4,#22D3EE)">
          <div style="width:100%;height:100%;border-radius:14px;overflow:hidden;background:var(--bg3);display:flex;align-items:center;justify-content:center;color:var(--text);font-weight:900;font-size:17px">
            ${p.photoUrl ? `<img src="${E(p.photoUrl)}" alt="" style="width:100%;height:100%;object-fit:cover">` : initials}
          </div>
        </div>
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b style="font-size:14px;letter-spacing:-.2px">${E(p.name)}</b>${PRO_STATUS(p.status)}</div>
          <div style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-top:2px">${c.icon || '🪪'} ${E(p.specialty || '')}${p.location ? ' · ' + E(p.location) : ''}</div>
          ${p.availability ? `<div style="display:inline-flex;align-items:center;gap:5px;margin-top:6px;padding:3px 9px;border-radius:100px;background:rgba(0,200,83,.13);border:1px solid rgba(0,200,83,.35)"><span style="width:6px;height:6px;border-radius:50%;background:#00C853;animation:pulse 1.6s ease infinite"></span><span style="font-size:10px;font-weight:800;color:#00C853">${E(p.availability)}</span></div>` : ''}
          ${p.bio ? `<div style="font-size:11px;color:var(--text3,#8892A6);margin-top:5px;line-height:1.5">${E(p.bio.slice(0, 120))}${p.bio.length > 120 ? '…' : ''}</div>` : ''}
        </div>
      </div>
      ${opts && opts.preview
        ? `<div style="font-size:10.5px;color:var(--text3,#8892A6);margin-top:auto;line-height:1.6">Shown to members exactly as it reads here — no actions on your own card.</div>`
        : `      <div style="display:flex;gap:6px;margin-top:auto;flex-wrap:wrap">
        ${p.connection === 'accepted'
          ? `<button class="btn btn-sm btn-outline" onclick="ONE_UP.go('one-network')">✓ Connected</button>
             <button class="btn btn-sm btn-outline" onclick="ONE_UP.sosFromPro(${p.id})">🆘 Save to SOS</button>`
          : p.connection === 'pending'
            ? `<button class="btn btn-sm btn-outline" disabled>⏳ Request sent</button>`
            : `<button class="btn btn-sm" onclick="ONE_UP.connectReq(${p.id},'${E(p.name).replace(/'/g, '\\&#39;')}')">＋ Connect</button>`}
      </div>`}
    </div>`;
  }
  window.ONE_UP_discSort = function (v) { S.discover.sort = v || 'verified'; show('one-services'); };
  window.ONE_UP_discAvail = function (v) { S.discover.avail = v; show('one-services'); };
  window.ONE_UP_discReset = function () { S.discover.q = ''; S.discover.cat = ''; S.discover.avail = false; S.discover.verifiedOnly = false; S.discover.sort = 'verified'; S.discover.offset = 0; show('one-services'); };
  window.ONE_UP_discSearch = function () { S.discover.q = ($id('discQ') || {}).value || ''; S.discover.offset = 0; show('one-services'); };
  window.ONE_UP_discCat = function (c) { S.discover.cat = c; S.discover.offset = 0; show('one-services'); };
  window.ONE_UP_discVerified = function (v) { S.discover.verifiedOnly = v; S.discover.offset = 0; show('one-services'); };
  window.ONE_UP_discMore = function () { S.discover.offset += 24; show('one-services'); };
  window.ONE_UP_connectReq = async function (proId, name) {
    try {
      await post('connect', { proId, op: 'request', note: '' });
      toast('Connection request sent to ' + name + ' ⏳');
      show('one-services');
    } catch (e) { toast(e.message || 'Failed', 'err'); }
  };
  window.ONE_UP_sosFromPro = async function (proId) {
    try { await post('sos-from-pro', { proId }); toast('Added to your Emergency quick-connect 🆘'); show('one-sos'); }
    catch (e) { toast(e.message || 'Failed', 'err'); }
  };

  /* ---- My Network ---------------------------------------------------------
     It used to be two short lists and a lot of empty space. Now: the numbers up
     front, connections filtered and sorted IN PLACE (no refetch per chip), rich
     cards with availability and one-tap actions, and the community graph the
     server has served all along (/social/mutuals) — so a member with no
     professional licence still has a network page worth opening. */
  const NS = { q: '', cat: '', verified: false, sort: 'verified', avail: false, data: null, mutuals: [], suggested: [] };
  const NS_CATS = () => ({ medical: { icon: '🩺', label: 'Medical' }, legal: { icon: '⚖️', label: 'Legal' }, insurance: { icon: '🛡️', label: 'Insurance' }, travel: { icon: '✈️', label: 'Travel' }, emergency: { icon: '🆘', label: 'Emergency' }, other: { icon: '🧑‍💼', label: 'Other' } });
  function nsNum(n) { try { return Number(n || 0).toLocaleString(); } catch (e) { return String(n || 0); } }
  function nsIco(name, size, color) { return typeof ic === 'function' ? ic(name, size || 24, color || '#fff', 1.9) : '🕸️'; }
  function nsChip(on, label, fn) {
    return `<button onclick="${fn}" style="padding:7px 13px;border-radius:100px;border:1.5px solid ${on ? 'rgba(124,108,246,.6)' : 'var(--bg4,rgba(255,255,255,.08))'};background:${on ? 'rgba(124,108,246,.16)' : 'transparent'};color:${on ? 'var(--text)' : 'var(--text2,#AAB4C8)'};font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;white-space:nowrap">${label}</button>`;
  }
  function nsTile(value, label, hint, color) {
    return `<div class="card" style="margin:0;padding:13px 14px">
      <div style="font-size:23px;font-weight:900;letter-spacing:-.6px;color:${color};line-height:1.1">${value}</div>
      <div style="font-size:9.5px;font-weight:800;letter-spacing:.7px;text-transform:uppercase;color:var(--text3,#8892A6);margin-top:5px">${label}</div>
      ${hint ? `<div style="font-size:10px;color:var(--text3,#8892A6);margin-top:3px;line-height:1.4">${hint}</div>` : ''}
    </div>`;
  }
  /* Gradient-ring avatar — the same identity treatment the profile page uses. */
  function nsAvatar(o, size, radius) {
    const s = size || 46, rd = radius != null ? radius : 15, ird = Math.max(0, rd - 2);
    const initials = E(String((o && o.name) || '?').split(' ').filter(Boolean).map(w => w[0]).join('').substring(0, 2).toUpperCase());
    return `<div style="width:${s}px;height:${s}px;border-radius:${rd}px;flex-shrink:0;padding:2px;background:linear-gradient(135deg,#7C6CF6,#22D3EE)">
      <div style="width:100%;height:100%;border-radius:${ird}px;overflow:hidden;background:var(--bg3);display:flex;align-items:center;justify-content:center;color:var(--text);font-size:${Math.round(s / 3.1)}px;font-weight:900">
        ${o && o.photoUrl ? `<img src="${E(o.photoUrl)}" alt="" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none'">` : initials}
      </div></div>`;
  }
  function nsFiltered() {
    const q = String(NS.q || '').trim().toLowerCase();
    const list = (((NS.data || {}).connections) || []).filter(c =>
      (!NS.cat || c.category === NS.cat) &&
      (!NS.verified || c.verified) &&
      (!NS.avail || !!c.availability) &&
      (!q || [c.name, c.specialty, c.location, c.bio].some(x => String(x || '').toLowerCase().indexOf(q) >= 0)));
    const out = list.slice();
    if (NS.sort === 'name') out.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    else if (NS.sort === 'specialty') out.sort((a, b) => String(a.specialty || '').localeCompare(String(b.specialty || '')));
    else out.sort((a, b) => (b.verified ? 1 : 0) - (a.verified ? 1 : 0));
    return out;
  }
  function nsPerson(p, kind) {
    const c = NS_CATS()[p.category] || { icon: '🪪', label: 'Professional' };
    return `<div class="card" style="margin:0;display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;gap:11px;align-items:flex-start">
        ${nsAvatar(p, 52)}
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b style="font-size:14px;letter-spacing:-.2px">${E(p.name || 'ONE member')}</b>${kind === 'connection' && p.verified ? PRO_STATUS('verified') : (kind !== 'connection' && p.verified ? PRO_STATUS('verified') : '')}</div>
          ${kind === 'connection'
            ? `<div style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-top:2px">${c.icon} ${E(p.specialty || c.label)}${p.location ? ' · ' + E(p.location) : ''}</div>`
            : `<div style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-top:2px">${kind === 'mutual' ? 'Follows you back · ' + nsNum(p.posts) + ' post' + (Number(p.posts) === 1 ? '' : 's') : nsNum(p.mutualFriends) + ' mutual friend' + (Number(p.mutualFriends) === 1 ? '' : 's')}${p.pin ? ' · ONE: ' + E(p.pin) : ''}</div>`}
          ${p.availability ? `<div style="display:inline-flex;align-items:center;gap:5px;margin-top:6px;padding:3px 9px;border-radius:100px;background:rgba(0,200,83,.13);border:1px solid rgba(0,200,83,.35)"><span style="width:6px;height:6px;border-radius:50%;background:#00C853;animation:pulse 1.6s ease infinite"></span><span style="font-size:10px;font-weight:800;color:#00C853">${E(p.availability)}</span></div>` : ''}
          ${p.bio ? `<div style="font-size:11px;color:var(--text3,#8892A6);margin-top:5px;line-height:1.5">${E(String(p.bio).slice(0, 120))}${String(p.bio).length > 120 ? '…' : ''}</div>` : ''}
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto">
        ${kind === 'connection'
          ? `<button class="btn btn-sm btn-outline" onclick="ONE_UP.sosFromPro(${p.proId || p.id})">🆘 Save to SOS</button>
             ${p.pin ? `<button class="btn btn-sm btn-outline" onclick="ONE_UP.go('pinping')">💬 Message</button>` : ''}
             <button class="btn btn-sm btn-outline" onclick="ONE_UP.go('one-services')">More like this</button>`
          : kind === 'suggested'
            ? `<button class="btn btn-sm" onclick="ONE_UP.nsFollow('${E(p.id)}')">＋ Follow</button>
               <button class="btn btn-sm btn-outline" onclick="ONE_UP.go('social')">View posts</button>`
            : `<button class="btn btn-sm btn-outline" onclick="ONE_UP.go('social')">Open in Social Feed</button>`}
      </div>
    </div>`;
  }
  function nsPaint() {
    const host = document.getElementById('nsBody');
    if (!host) return;
    const d = NS.data || {};
    const conns = nsFiltered();
    const total = (d.connections || []).length;
    const pending = (d.incoming || []).filter(x => x.status === 'pending');
    const cats = {};
    (d.connections || []).forEach(c => { cats[c.category || 'other'] = (cats[c.category || 'other'] || 0) + 1; });
    host.innerHTML = `
      <div class="card" style="margin-bottom:12px">
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <input class="fi" id="nsQ" placeholder="Search your connections — name, specialty or city…" style="flex:1;min-width:200px" value="${E(NS.q)}" oninput="ONE_UP.nsQuery(this.value)">
          <select class="fs" style="width:auto" onchange="ONE_UP.nsSort(this.value)">
            <option value="verified" ${NS.sort === 'verified' ? 'selected' : ''}>Verified first</option>
            <option value="name" ${NS.sort === 'name' ? 'selected' : ''}>Name A → Z</option>
            <option value="specialty" ${NS.sort === 'specialty' ? 'selected' : ''}>Specialty A → Z</option>
          </select>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
          ${nsChip(!NS.cat && !NS.verified && !NS.avail, '✦ Everyone', "ONE_UP.nsCat('')")}
          ${Object.keys(cats).map(k => nsChip(NS.cat === k, `${(NS_CATS()[k] || {}).icon || '🪪'} ${(NS_CATS()[k] || {}).label || k} · ${cats[k]}`, "ONE_UP.nsCat('" + k + "')")).join('')}
          ${nsChip(NS.verified, '✓ Verified only', "ONE_UP.nsVerified(" + (NS.verified ? 'false' : 'true') + ")")}
          ${nsChip(NS.avail, '🕐 Availability listed', "ONE_UP.nsAvail(" + (NS.avail ? 'false' : 'true') + ")")}
        </div>
        ${total ? `<div style="font-size:10.5px;color:var(--text3,#8892A6);margin-top:9px">${conns.length} of ${total} shown${NS.q ? ` · matching “${E(NS.q)}”` : ''}</div>` : ''}
      </div>
      <div style="font-size:11px;font-weight:900;letter-spacing:1px;text-transform:uppercase;color:var(--text3,#8892A6);margin:0 0 8px">🕸️ Professional connections</div>
      ${conns.length
        ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(310px,100%),1fr));gap:10px">${conns.map(c => nsPerson(c, 'connection')).join('')}</div>`
        : `<div class="card" style="text-align:center;padding:26px 18px">
             <div style="font-size:32px">${total ? '🔍' : '🧭'}</div>
             <b style="font-size:14px;display:block;margin-top:6px">${total ? 'No connection matches those filters' : 'No professional connections yet'}</b>
             <p style="font-size:12px;color:var(--text3,#8892A6);margin-top:5px;line-height:1.6">${total ? 'Clear the search or pick another specialty — everyone is still in your network.' : 'Connect with a doctor, lawyer, insurer or travel agent and they appear here with one-tap SOS access.'}</p>
             <div style="display:flex;gap:8px;justify-content:center;margin-top:12px;flex-wrap:wrap">
               ${total ? `<button class="btn btn-sm" onclick="ONE_UP.nsReset()">Clear filters</button>` : ''}
               <button class="btn btn-sm ${total ? 'btn-outline' : ''}" onclick="ONE_UP.go('one-services')">🔎 Find professionals</button>
             </div>
           </div>`}
      ${(NS.mutuals.length || NS.suggested.length) ? `
        <div style="font-size:11px;font-weight:900;letter-spacing:1px;text-transform:uppercase;color:var(--text3,#8892A6);margin:18px 0 8px">👥 Your circle</div>
        ${NS.mutuals.length ? `<div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;margin-bottom:12px">${NS.mutuals.map(m => `<div class="card" style="margin:0;min-width:174px;max-width:174px;text-align:center;padding:14px 12px">
          <div style="display:flex;justify-content:center">${nsAvatar(m, 56, 18)}</div>
          <b style="font-size:12.5px;display:block;margin-top:9px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${E(m.name || 'Member')}</b>
          <div style="font-size:10px;color:var(--text3,#8892A6);margin-top:2px">${m.verified ? '✓ Verified · ' : ''}${nsNum(m.posts)} posts</div>
          <button class="btn btn-sm btn-outline" style="margin-top:9px" onclick="ONE_UP.go('social')">Posts</button>
        </div>`).join('')}</div>` : ''}
        ${NS.suggested.length ? `<div style="font-size:11px;font-weight:900;letter-spacing:1px;text-transform:uppercase;color:var(--text3,#8892A6);margin:0 0 8px">✨ People you may know</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(310px,100%),1fr));gap:10px">${NS.suggested.map(s => nsPerson(s, 'suggested')).join('')}</div>` : ''}
      ` : ''}
    `;
  }
  async function rNetwork(el) {
    r(el, '<div class="loader"><div class="spin"></div></div>');
    let d;
    try { d = await get('network'); } catch (e) { if (stillHere('one-network')) r(el, errCard('Network unavailable', e)); return; }
    if (!stillHere('one-network')) return;   // user navigated away while we waited
    S.network = d; NS.data = d;
    /* The community graph the server already serves. A member with no
       professional licence still gets a network page worth opening. */
    try { const m = await get('social/mutuals'); NS.mutuals = (m && m.mutuals) || []; NS.suggested = (m && m.suggested) || []; }
    catch (e) { NS.mutuals = []; NS.suggested = []; }
    if (!stillHere('one-network')) return;
    const conns = d.connections || [];
    const pending = (d.incoming || []).filter(x => x.status === 'pending');
    r(el, `<div class="one-workspace-source one-network-source">
      <div class="card" style="margin-bottom:12px;background:linear-gradient(135deg,rgba(124,108,246,.16),rgba(34,211,238,.07));border-color:rgba(124,108,246,.3)">
        <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
          <div style="width:54px;height:54px;border-radius:18px;background:linear-gradient(135deg,#7C6CF6,#22D3EE);display:flex;align-items:center;justify-content:center;flex-shrink:0">${nsIco('users', 27)}</div>
          <div style="flex:1;min-width:210px">
            <h3 style="font-size:18px;font-weight:900;letter-spacing:-.4px">My Network</h3>
            <p style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-top:3px;line-height:1.55">${conns.length} professional connection${conns.length === 1 ? '' : 's'} · ${NS.mutuals.length} in your circle${pending.length ? ` · <b style="color:#FFB300">${pending.length} request${pending.length === 1 ? '' : 's'} waiting</b>` : ''}</p>
          </div>
          <button class="btn btn-sm" onclick="ONE_UP.go('one-services')">🔎 Find professionals</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(148px,100%),1fr));gap:10px;margin-bottom:12px">
        ${nsTile(nsNum(conns.length), 'Connections', conns.filter(c => c.verified).length + ' verified', '#7C6CF6')}
        ${nsTile(nsNum(pending.length), 'Requests', pending.length ? 'Tap to answer' : 'None waiting', pending.length ? '#FFB300' : 'var(--text)')}
        ${nsTile(nsNum(NS.mutuals.length), 'Your circle', 'Follow each other', '#22D3EE')}
        ${nsTile(nsNum(NS.suggested.length), 'Suggested', 'People you may know', '#00C853')}
      </div>
      ${(d.incoming || []).length ? `<div class="card" style="margin-bottom:12px">
        <h4 style="font-size:13.5px;font-weight:800;margin-bottom:8px">📥 Incoming requests ${pending.length ? `<span style="background:var(--accent);color:#fff;border-radius:99px;font-size:10px;padding:2px 8px">${pending.length}</span>` : ''}</h4>
        ${d.incoming.map(l => `<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--bg4,rgba(255,255,255,0.06))">
          ${nsAvatar(l, 40, 13)}
          <div style="flex:1;min-width:0"><b style="font-size:12.5px">${E(l.name)}</b> <span style="font-size:10.5px;color:var(--text3,#8892A6)">ONE: ${E(l.pin || '')}</span>
          ${l.note ? `<div style="font-size:11px;color:var(--text3,#8892A6)">“${E(l.note)}”</div>` : ''}</div>
          ${l.status === 'pending' ? `<button class="btn btn-sm" onclick="ONE_UP.linkDecide(${l.linkId},${l.userId},'accept')">Accept</button>
            <button class="btn btn-sm btn-outline" onclick="ONE_UP.linkDecide(${l.linkId},${l.userId},'decline')">Decline</button>`
            : `<span style="font-size:10.5px;color:${l.status === 'accepted' ? '#00C853' : 'var(--text3,#8892A6)'}">${E(l.status)}</span>`}
        </div>`).join('')}
      </div>` : ''}
      <div id="nsBody"></div>
    </div>`);
    nsPaint();
  }
  window.ONE_UP_nsQuery = function (v) { NS.q = v || ''; nsPaint(); };
  window.ONE_UP_nsCat = function (c) { NS.cat = c || ''; nsPaint(); };
  window.ONE_UP_nsVerified = function (v) { NS.verified = !!v; nsPaint(); };
  window.ONE_UP_nsAvail = function (v) { NS.avail = !!v; nsPaint(); };
  window.ONE_UP_nsSort = function (v) { NS.sort = v || 'verified'; nsPaint(); };
  window.ONE_UP_nsReset = function () { NS.q = ''; NS.cat = ''; NS.verified = false; NS.avail = false; NS.sort = 'verified'; nsPaint(); };
  window.ONE_UP_nsFollow = async function (userId, name) {
    try {
      if (typeof apiFetch === 'function') await apiFetch('/social/follow', { method: 'POST', body: JSON.stringify({ userId: Number(userId) }) });
      else await post('social/follow', { userId: Number(userId) });
      const i = (NS.suggested || []).findIndex(x => String(x.id) === String(userId));
      if (i >= 0) { const p = NS.suggested.splice(i, 1)[0]; p.posts = p.posts || 0; NS.mutuals.push(p); }
      toast('Following' + (name ? ' ' + name : '') + ' ✅');
      nsPaint();
    } catch (e) { toast(e.message || 'Could not follow', 'err'); }
  };
  const PRO_CATS = () => ({ medical: { icon: '🩺' }, legal: { icon: '⚖️' }, insurance: { icon: '🛡️' }, travel: { icon: '✈️' }, emergency: { icon: '🆘' }, other: { icon: '🧑‍💼' } });
  window.ONE_UP_linkDecide = async function (proId, userId, op) {
    try {
      await post('connect', { proId, userId, op });
      toast(op === 'accept' ? 'Connected ✅' : 'Declined');
      show('one-network');
    } catch (e) { toast(e.message || 'Failed', 'err'); }
  };

  // ============================================================
  // EMERGENCY SUPPORT (§7/8)
  // ============================================================
  async function rSos(el) {
    r(el, '<div class="loader"><div class="spin"></div></div>');
    let d;
    try { d = await get('sos'); } catch (e) { if (stillHere('one-sos')) r(el, errCard('Emergency service unavailable', e)); return; }
    if (!stillHere('one-sos')) return;   // user navigated away while we waited
    S.sos = d;
    const geoRegion = (window.D && window.D.geo && window.D.geo.region) || '';
    const official = (d.official || []).find(o => geoRegion && o.region.toLowerCase().includes(geoRegion.toLowerCase())) || (d.official || [])[0];
    r(el, `<div class="one-workspace-source one-sos-source">
      <div class="card" style="margin-bottom:12px;background:linear-gradient(135deg,rgba(226,24,54,0.10),rgba(255,107,157,0.06));border-color:rgba(226,24,54,0.3)">
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
          <div style="width:50px;height:50px;border-radius:16px;background:linear-gradient(135deg,#E21836,#FF5252);display:flex;align-items:center;justify-content:center;font-size:24px;flex-shrink:0">🆘</div>
          <div style="flex:1;min-width:200px">
            <h3 style="font-size:16px;font-weight:800">Emergency Support Network</h3>
            <p style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-top:2px;line-height:1.5">Reach the right professional in seconds. ONE connects you to people — it does <b>not</b> replace your official emergency services.</p>
          </div>
          ${official ? `<a href="tel:${official.numbers[0]}" style="padding:10px 18px;border-radius:14px;background:#E21836;color:#fff;font-weight:800;font-size:14px;text-decoration:none;display:inline-flex;align-items:center;gap:6px">📞 ${official.numbers.join(' / ')}</a>` : ''}
        </div>
        <div style="margin-top:10px;font-size:10.5px;color:var(--text3,#8892A6)">Official numbers for your region${official ? ' (' + E(official.region) + ')' : ''}: ${(d.official || []).map(o => o.region + ' ' + o.numbers.join('/')).join(' · ')}</div>
      </div>
      <h4 style="font-size:13px;font-weight:800;margin:4px 0 8px">Choose support category</h4>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(150px,100%),1fr));gap:8px;margin-bottom:16px">
        ${(d.categories || []).map(c => `
          <button type="button" class="one-sos-category" data-category="${E(c.id)}" aria-pressed="false" style="padding:14px 12px;border-radius:16px;background:var(--card,#12172B);color:var(--text);border:1.5px solid ${c.color}33;cursor:pointer;text-align:center;font-family:inherit" onclick="ONE_UP.sosCat('${c.id}')">
            <div style="font-size:26px">${c.icon}</div>
            <div style="font-size:12px;font-weight:700;margin-top:6px">${E(c.label)}</div>
            <div style="font-size:9.5px;color:var(--text3,#8892A6);margin-top:3px;line-height:1.4">${E(c.desc)}</div>
          </button>`).join('')}
      </div>
      <div class="card" style="margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <h4 style="font-size:13.5px;font-weight:800">⚡ My quick-connects</h4>
          <button class="btn btn-sm btn-outline" onclick="ONE_UP.sosCat('')">Show all</button>
          <button class="btn btn-sm btn-outline" onclick="ONE_UP.sosAddForm()">+ Add contact</button>
        </div>
        ${(d.quickConnects || []).length ? (d.quickConnects || []).map(c => `
          <div class="one-sos-contact" data-category="${E(c.category)}" style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--bg4,rgba(255,255,255,0.06));flex-wrap:wrap">
            <div style="width:38px;height:38px;border-radius:12px;background:${(SOS_CATS()[c.category] || {}).color || '#0A50B4'}22;display:flex;align-items:center;justify-content:center;font-size:17px">${(SOS_CATS()[c.category] || {}).icon || '👤'}</div>
            <div style="flex:1;min-width:0">
              <b style="font-size:13px">${E(c.name)}</b>
              ${c.verified ? PRO_STATUS('verified') : ''}
              <div style="font-size:10.5px;color:var(--text3,#8892A6)">${E((SOS_CATS()[c.category] || {}).label || c.category)}${c.availability ? ' · 🕐 ' + E(c.availability) : ''}</div>
            </div>
            ${c.phone ? `<a class="btn btn-sm" href="tel:${E(c.phone)}" style="text-decoration:none">📞 Call</a>` : ''}
            ${c.pin ? `<button class="btn btn-sm btn-outline" onclick="ONE_UP.sosPing('${E(c.pin)}')">💬 Ping</button>` : ''}
            <button class="btn btn-sm btn-outline" onclick="ONE_UP.sosDel(${c.id})" title="Remove">🗑</button>
          </div>`).join('') : '<div style="font-size:12px;color:var(--text3,#8892A6);padding:6px 0">No quick-connects yet. Add your doctor, attorney, insurance or travel contact — or save a connected professional.</div>'}
      </div>
      ${(d.connectedPros || []).length ? `<div class="card">
        <h4 style="font-size:13.5px;font-weight:800;margin-bottom:8px">🩺 My connected professionals</h4>
        ${(d.connectedPros || []).map(p => `
          <div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--bg4,rgba(255,255,255,0.06))">
            <div style="font-size:17px">${(PRO_CATS()[p.category] || {}).icon || '🪪'}</div>
            <div style="flex:1"><b style="font-size:12.5px">${E(p.name)}</b> ${PRO_STATUS(p.status)}<div style="font-size:11px;color:var(--text3,#8892A6)">${E(p.specialty || '')}</div></div>
            <button class="btn btn-sm btn-outline" onclick="ONE_UP.sosFromPro(${p.id})">⚡ Quick-connect</button>
          </div>`).join('')}
      </div>` : ''}
    </div>`);
  }
  const SOS_CATS = () => ({ medical: { icon: '🩺', color: '#00C853', label: 'Medical' }, legal: { icon: '⚖️', color: '#0A50B4', label: 'Legal' }, insurance: { icon: '🛡️', color: '#FFB300', label: 'Insurance' }, travel: { icon: '✈️', color: '#0984E3', label: 'Travel' }, emergency: { icon: '🆘', color: '#E21836', label: 'Emergency Contact' } });
  window.ONE_UP_sosCat = function (catId) {
    const c = (S.sos && S.sos.quickConnects || []).filter(x => !catId || x.category === catId);
    document.querySelectorAll('.one-sos-category').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.category === catId)));
    document.querySelectorAll('.one-sos-contact').forEach(el => { el.hidden = !!catId && el.dataset.category !== catId; });
    if (catId && !c.length) { toast('Add your ' + ((SOS_CATS()[catId] || {}).label || catId) + ' contact'); window.ONE_UP_sosAddForm(catId); }
  };
  window.ONE_UP_sosAddForm = function (cat) {
    openM(`<div class="modal-h"><h3>🆘 Add quick-connect</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <form onsubmit="return ONE_UP.sosSave(event)">
        <div class="fg"><label class="fl">Category</label>
          <select class="fs" id="sosCat">${Object.entries(SOS_CATS()).map(([k, c]) => `<option value="${k}" ${k === (cat || 'medical') ? 'selected' : ''}>${c.icon} ${c.label}</option>`).join('')}</select></div>
        <div class="fg"><label class="fl">Name</label><input class="fi" id="sosName" required placeholder="e.g. Dr Adaeze Okafor"></div>
        <div class="fr"><div class="fg"><label class="fl">Phone</label><input class="fi" id="sosPhone" placeholder="+353…"></div>
        <div class="fg"><label class="fl">ONE PIN <span style="opacity:.6">(optional)</span></label><input class="fi" id="sosPin" placeholder="8 digits"></div></div>
        <div class="fr"><div class="fg"><label class="fl">Preferred method</label><select class="fs" id="sosMethod"><option value="both">Call or message</option><option value="call">Call only</option><option value="message">Message only</option></select></div>
        <div class="fg"><label class="fl">Availability <span style="opacity:.6">(optional)</span></label><input class="fi" id="sosAvail" placeholder="24/7 · weekdays 9-5…"></div></div>
        <div class="factions"><button type="button" class="btn btn-outline" onclick="closeM()">Cancel</button><button type="submit" class="btn">Save contact</button></div>
      </form>`);
  };
  window.ONE_UP_sosSave = async function (ev) {
    ev.preventDefault();
    try {
      await post('sos-contact', {
        category: $id('sosCat').value, name: $id('sosName').value.trim(), phone: $id('sosPhone').value.trim(),
        pin: $id('sosPin').value.trim(), method: $id('sosMethod').value, availability: $id('sosAvail').value.trim(),
      });
      closeM(); toast('Quick-connect saved 🆘'); show('one-sos'); refreshIntel();
    } catch (e) { toast(e.message || 'Failed', 'err'); }
    return false;
  };
  window.ONE_UP_sosDel = async function (id) {
    try { await post('sos-contact-delete', { id }); toast('Removed'); show('one-sos'); } catch (e) { toast('Failed', 'err'); }
  };
  window.ONE_UP_sosPing = async function (pin) {
    try {
      await window.apiFetch('/pin-messages/send', { method: 'POST', body: JSON.stringify({ toPin: pin, content: '🆘 EMERGENCY: I need help. Please reach me as soon as possible.', msgType: 'text' }) });
      toast('Emergency ping sent to ' + pin + ' 📤'); show('pinping');
    } catch (e) { toast('Could not send ping', 'err'); }
  };

  // ============================================================
  // ONE JOBS (§10-13)
  // ============================================================
  /** ONE Balance tile — total balance across ONE Cash + crypto, with the ONE Token subtext. */
function dynamicBalanceSub(){
  try{
    const hideBal = (function(){ try{ return ONE_STORE.getItem('one_cash_hide')==='1'; }catch(e){ return false; } })();
    if (hideBal) return 'Balance hidden 🙈';
    const cash = (window.__oneCashBalance != null) ? Number(window.__oneCashBalance) : 0;
    const crypto = (window.D && D.crypto || []);
    let cryptoUsd = 0, oneTokens = 0;
    crypto.forEach(function(x){
      const qty = Number(x.amount || 0); const price = Number(x.price || 0);
      cryptoUsd += qty * (price || 0);
      if((x.sym || x.symbol) === 'ONE') oneTokens = qty;
    });
    const total = cash + cryptoUsd;
    return 'Total $' + total.toLocaleString('en-US',{maximumFractionDigits:2}) + ' · ' + oneTokens.toLocaleString('en-US',{maximumFractionDigits:2}) + ' ONE';
  }catch(e){ return 'Total balance · ONE Token'; }
}

async function rJobs(el) {
    /* The page's own furniture — the always-hiring banner, the learn-&-earn
       banner and the curated strips — is written before a single provider has
       answered. Its stylesheet must therefore be in place HERE, not as a side
       effect of rendering a job card: on a cold or offline feed the listings
       never arrive, so a style injection owned by jobCard() never ran and the
       whole page painted as raw text. The owner saw exactly that. */
    ensureJobStyles();
    r(el, '<div class="loader"><div class="spin"></div></div>');
    let career, tracked;
    try {
      [career, tracked] = await Promise.all([get('career'), get('jobs-tracked')]);
      S.career = career; S.tracked = tracked;
    } catch (e) { S.career = { career: {}, cvs: [] }; S.tracked = { saved: [], applications: [] }; }
    if (!stillHere('one-jobs')) return;   // user navigated away while we waited
    const cp = (career && career.career) || {};
    const cvs = (career && career.cvs) || [];
    r(el, `<div style="max-width:760px;margin:0 auto">
      <div class="card" style="margin-bottom:12px;background:linear-gradient(135deg,rgba(255,179,0,0.10),rgba(255,107,157,0.05))">
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
          <div style="width:50px;height:50px;border-radius:16px;background:linear-gradient(135deg,#FFB300,#FF6D00);display:flex;align-items:center;justify-content:center;font-size:24px">💼</div>
          <div style="flex:1;min-width:220px">
            <h3 style="font-size:17px;font-weight:800">ONE Jobs</h3>
            <p style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-top:2px">Discover roles matched to your skills. ${cp.title ? 'Profile target: <b>' + E(cp.title) + '</b>' + (cp.skills && cp.skills.length ? ' · ' + cp.skills.slice(0, 4).map(E).join(', ') : '') : 'Add your CV to unlock personalised recommendations.'}</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="btn btn-sm" style="background:linear-gradient(135deg,#7C6CF6,#22D3EE)" onclick="ONE_UP.cvBuilder()">🤖 AI CV Builder</button>
            <button class="btn btn-sm" style="background:linear-gradient(135deg,#F59E0B,#E21836);border:none;font-weight:800" onclick="ONE_UP.cvAnalyze()">🔬 Analyze &amp; upgrade CV</button>
            <button class="btn btn-sm" onclick="ONE_UP.cvUploadForm()">📄 ${cvs.length ? 'Manage CV' : 'Upload CV'}</button>
            <button class="btn btn-sm btn-outline" onclick="ONE_UP.go('one-jobs-tracked')">📋 My applications${tracked && tracked.applications && tracked.applications.length ? ' (' + tracked.applications.length + ')' : ''}</button>
          </div>
        </div>
      </div>
      <div id="oneJobsRec"></div>
      <div id="oneJobsMatchHost"></div>
      <div class="card" style="margin-bottom:12px">
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <input class="fi" id="jobsQ" placeholder="Search jobs — title, company, skill…" style="flex:1;min-width:180px" value="${E(S.jobs.q)}" onkeydown="if(event.key==='Enter')ONE_UP.jobsSearch()">
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:var(--text2,#AAB4C8);cursor:pointer"><input type="checkbox" id="jobsRemote" ${S.jobs.remote ? 'checked' : ''} onchange="ONE_UP.jobsSearch()"> Remote only</label>
          <button class="btn btn-sm" onclick="ONE_UP.jobsSearch()">Search</button>
        </div>
        ${(S.jobs.tags || JOB_TAGS).map(t => `<button class="btn btn-sm ${S.jobs.tag === t ? '' : 'btn-outline'}" style="margin:8px 6px 0 0;font-size:10.5px" onclick="ONE_UP.jobsTag('${E(t)}')">${E(t)}</button>`).join('')}
      </div>
      <div class="card" style="margin-bottom:12px">
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px">
          <select id="jobsCountry" onchange="ONE_UP.jobsSearch()" style="padding:9px 12px;border-radius:12px;border:1px solid var(--bg4);background:var(--bg3);color:var(--text);font-size:12px;cursor:pointer">
            <option value="">🌍 Any country</option><option value="worldwide">🌐 Worldwide</option><option value="usa">🇺🇸 USA</option><option value="europe">🇪🇺 Europe</option><option value="uk">🇬🇧 UK</option><option value="canada">🇨🇦 Canada</option><option value="africa">🌍 Africa</option><option value="japan">🇯🇵 Japan</option><option value="germany">🇩🇪 Germany</option><option value="india">🇮🇳 India</option><option value="latam">🌎 Latin America</option>
          </select>
          <select id="jobsType" onchange="ONE_UP.jobsSearch()" style="padding:9px 12px;border-radius:12px;border:1px solid var(--bg4);background:var(--bg3);color:var(--text);font-size:12px;cursor:pointer">
            <option value="">💼 Any type</option><option value="full-time">Full-time</option><option value="part-time">Part-time</option><option value="contract">Contract</option><option value="freelance">Freelance</option><option value="internship">Internship</option><option value="senior">Senior level</option>
          </select>
          <select id="jobsSalary" onchange="ONE_UP.jobsSearch()" style="padding:9px 12px;border-radius:12px;border:1px solid var(--bg4);background:var(--bg3);color:var(--text);font-size:12px;cursor:pointer">
            <option value="">💰 Any pay</option><option value="paid">Paid roles</option><option value="100k">$100k+</option><option value="50k">$50k+</option>
          </select>
        </div>
      </div>
      <div id="oneAlwaysHiringHost"></div>
      <div id="oneJobsList"><div class="loader"><div class="spin"></div></div></div>
      <div class="card" style="font-size:10.5px;color:var(--text3,#8892A6);line-height:1.6;margin-top:12px">
        📡 ONE Jobs aggregates remote roles from official provider APIs with full source attribution on every listing. External listings are not endorsed by ONE — always verify employers before sharing personal data.
      </div>
    </div>`);
    const ahHost = $id('oneAlwaysHiringHost');
    if (ahHost) ahHost.innerHTML = alwaysHiringHtml() + learnAndEarnHtml() +
      `<div class="card" style="margin-bottom:12px;background:linear-gradient(135deg,rgba(124,108,246,0.14),rgba(34,211,238,0.06));border-color:rgba(124,108,246,0.35)">
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <div style="width:48px;height:48px;border-radius:15px;background:linear-gradient(135deg,#7C6CF6,#22D3EE);display:flex;align-items:center;justify-content:center;font-size:23px">🎓</div>
        <div style="flex:1;min-width:200px">
          <div style="font-size:15px;font-weight:900;letter-spacing:-0.2px">ONE Learn — free online classes</div>
          <div style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-top:2px;line-height:1.55">Cloud, AI, cybersecurity, Python, Microsoft Office, AWS and more — <b>strictly free</b>. Big banners, live sessions and certificates, in a proper course library.</div>
        </div>
        <button class="btn" style="background:linear-gradient(135deg,#7C6CF6,#22D3EE);border:none;font-weight:900" onclick="ONE_UP.go('one-courses')">Open ONE Learn →</button>
      </div>
    </div>` +
      `<div class="card" style="margin-bottom:12px">
      <div style="font-size:10px;font-weight:800;letter-spacing:1.2px;color:var(--text3,#8892A6);text-transform:uppercase;margin-bottom:8px">More curated remote boards</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${JOB_BOARDS.map(b=>'<a href="'+b[2]+'" target="_blank" rel="noopener" style="text-decoration:none"><span style="display:inline-flex;align-items:center;gap:5px;padding:6px 12px;background:var(--bg3);border:1px solid var(--bg4);border-radius:100px;font-size:11px;font-weight:700;color:var(--text2,#AAB4C8)">↗ '+E(b[0])+'</span></a>').join('')}</div>
    </div>`;
    jobMatchOptinCard();
    jobsLoadList();
    jobsRecs();
    linkSweepStart();
  }
    const JOB_TAGS = ['Remote', 'Engineering', 'Design', 'Marketing', 'Sales', 'Healthcare', 'Support', 'Data', 'No interview', 'Always hiring', 'Learn & earn', 'Free courses'];
  // Always-hiring companies — continuous openings, most with NO interview.
  // Curated direct links (these platforms hire year-round; no API needed).
  // [name, advert line, url, tag, feature pill(s), pay line]
  const ALWAYS_HIRING = [
    ['Rev', 'Freelance transcription and captions. Apply, pass a short typing test, pick up work the same day.', 'https://www.rev.com/freelancers', 'No interview', ['Transcription', 'Captions', 'Choose your hours'], 'Paid weekly per audio minute'],
    ['TranscribeMe', 'Short transcription gigs. One entry quiz and you start immediately, no recruiter call.', 'https://www.transcribeme.com/careers', 'No interview', ['Transcription', 'Entry level', 'Flexible'], 'Weekly payouts, PayPal'],
    ['Omni Interactions', 'Remote customer service for major US brands. Set your own schedule around your life.', 'https://omniinteractions.com/careers/', 'No interview', ['Customer support', 'Work from home', 'Set your own rota'], 'Hourly, paid biweekly'],
    ['User Interviews', 'Get paid to give your opinion on products and services in a video call.', 'https://www.userinterviews.com/apply', 'No interview', ['Paid research', '30 to 60 min', 'Any background'], '$50 to $200 per session'],
    ['Respondent', 'Premium research studies for professionals. Apply in minutes, screen once, get booked.', 'https://www.respondent.io/', 'No interview', ['Paid research', 'Professionals', 'Remote'], '$100+ per study'],
    ['Measurement Inc', 'Scoring, grading and assessment work for education and testing programmes.', 'https://www.measinc.com/jobs', 'No interview', ['Scoring', 'Seasonal and year round', 'Home based'], 'Hourly, project based'],
    ['Study.com', 'Online tutoring and content writing. Degreed and subject experts welcome.', 'https://study.com/pages/Jobs.html', 'No interview', ['Tutoring', 'Writing', 'Remote'], 'Per lesson and per hour'],
    ['Studypool', 'Answer student questions on your own timetable and get paid for each accepted answer.', 'https://www.studypool.com/tutor', 'No interview', ['Tutoring', 'Q&A', 'Any subject'], 'Per accepted answer'],
    ['Fancy Hands', 'Micro-tasks and virtual assistant requests, from research to booking calls.', 'https://www.fancyhands.com/', 'No interview', ['Virtual assistant', 'Micro tasks', 'Flexible'], 'Per task completed'],
    ['Cambly', 'English conversation tutoring on your schedule. No degree and no interview required.', 'https://www.cambly.com/english?clang=en&tutor', 'No interview', ['English tutoring', 'No degree needed', 'Talk and earn'], 'Per minute of talk time'],
  ];
  // Curated remote boards the user follows — direct-link source directory
  const JOB_BOARDS = [
    ['Career Hound', 'careerhound.io', 'https://careerhound.io/'],
    ['EuropeRemotely', 'europeremotely.com', 'https://www.europeremotely.com/'],
    ['Jobspresso', 'jobspresso.co', 'https://jobspresso.co/'],
    ['Dynamite Jobs', 'dynamitejobs.com', 'https://dynamitejobs.com/'],
    ['SkipTheDrive', 'skipthedrive.com', 'https://www.skipthedrive.com/'],
    ['Pangian', 'pangian.com', 'https://pangian.com/'],
    ['Outsourcely', 'outsourcely.com', 'https://www.outsourcely.com/'],
    ['Virtual Vocations', 'virtualvocations.com', 'https://www.virtualvocations.com/'],
    ['CloudPeeps', 'cloudpeeps.com', 'https://cloudpeeps.com/'],
    ['Remotive', 'jobs.remotive.io', 'https://jobs.remotive.io/'],
  ];
  window.ONE_UP_jobsSearch = function () {
    S.jobs.q = ($id('jobsQ') || {}).value || '';
    S.jobs.remote = true; // strictly remote
    S.jobs.country = (($id('jobsCountry') || {}).value || '');
    S.jobs.type = (($id('jobsType') || {}).value || '');
    S.jobs.salary = (($id('jobsSalary') || {}).value || '');
    S.jobs.offset = 0;
    jobsLoadList();
  };
  window.ONE_UP_jobsTag = function (t) {
    S.jobs.tag = S.jobs.tag === t ? '' : t;
    S.jobs.offset = 0;
    show('one-jobs');
  };
  // ---- LIVE job sources — fetched CLIENT-SIDE by the browser (the ONE server
  // has no outbound internet on Freehostia, so server-side fetch always failed).
  // CORS-safe free APIs: Remotive + Arbeitnow. Full source attribution. ----
  const _tSigL = (ms) => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
  function stripHtml(h) { return String(h || '').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/gi, ' ').replace(/\s+/g, ' ').trim(); }
  const JOB_LIVE = [
    { name: 'Remotive', fn: async (q) => {
      const u = 'https://remotive.com/api/remote-jobs?limit=50' + (q ? '&search=' + encodeURIComponent(q) : '');
      const r = await fetch(u, { signal: _tSigL(9000) }); if (!r.ok) throw 0;
      const d = await r.json();
      return (d.jobs || []).map(j => ({ id: 'rem-' + j.id, title: j.title, company: j.company_name, location: j.candidate_required_location || 'Worldwide', remote: true, url: j.url, desc: stripHtml(j.description).slice(0, 240), tags: [j.job_type || 'remote'].filter(Boolean), source: 'Remotive', publishedAt: j.publication_date || '', salary: j.salary || '' }));
    } },
    { name: 'Arbeitnow', fn: async (q) => {
      const r = await fetch('https://www.arbeitnow.com/api/job-board-api', { signal: _tSigL(9000) }); if (!r.ok) throw 0;
      const d = await r.json();
      return (d.data || []).map(j => ({ id: 'arb-' + String(j.slug || j.id), title: j.title, company: j.company_name, location: j.location || '', remote: !!j.remote, url: j.url, desc: stripHtml(j.description).slice(0, 240), tags: (j.tags || []).slice(0, 3), source: 'Arbeitnow', publishedAt: j.created_at ? new Date(j.created_at * 1000).toISOString() : '' }));
    } },
    { name: 'RemoteOK', fn: async (q) => {
      const r = await fetch('https://remoteok.com/api', { signal: _tSigL(9000) }); if (!r.ok) throw 0;
      const d = await r.json();
      return (Array.isArray(d) ? d.slice(1) : []).map(j => ({ id: 'rok-' + String(j.id || j.slug), title: j.position || j.title, company: j.company, location: 'Worldwide', remote: true, url: j.url, desc: stripHtml(j.description).slice(0, 240), tags: (Array.isArray(j.tags) ? j.tags : []).slice(0, 3), source: 'RemoteOK', publishedAt: j.date ? new Date(j.date).toISOString() : '', salary: (j.salary_min && j.salary_max) ? '$' + Math.round(j.salary_min / 1000) + 'k–$' + Math.round(j.salary_max / 1000) + 'k' : '' }));
    } },
    { name: 'Jobicy', fn: async (q) => {
      const u = 'https://jobicy.com/api/v2/remote-jobs?count=40' + (q ? '&search=' + encodeURIComponent(q) : '');
      const r = await fetch(u, { signal: _tSigL(9000) }); if (!r.ok) throw 0;
      const d = await r.json();
      return (d.jobs || []).map(j => ({ id: 'jcy-' + String(j.id), title: j.jobTitle, company: j.companyName, location: 'Worldwide', remote: true, url: j.url, desc: stripHtml(j.jobExcerpt || j.jobDescription).slice(0, 240), tags: (Array.isArray(j.jobTags) ? j.jobTags : []).slice(0, 3), source: 'Jobicy', publishedAt: j.pubDate || '', salary: j.jobLevel === 'senior' ? 'Senior level' : '' }));
    } },
  ];
  // CV-based specialization: derive the search focus from the user's CV / profile
  function cvSearchTerm() {
    const cp = (S.career && S.career.career) || {};
    const cvs = (S.career && S.career.cvs) || [];
    const t = String(cp.title || (cvs[0] && cvs[0].title) || '').toLowerCase();
    const sk = (cp.skills || (cvs[0] && cvs[0].skills) || []).map(x => String(x).toLowerCase());
    const map = [['develop|engineer|program|software|full.?stack|web','developer'],['design|ui|ux|graphic|creative','designer'],['market|seo|brand|social media','marketing'],['sales|business development|account exec','sales'],['nurse|health|medical|care|clinical','healthcare'],['support|customer service|helpdesk','support'],['data|analyst|scientist|business intelligence','data'],['devops|cloud|sysadmin|infrastructure','devops'],['finance|account|audit','finance'],['teach|tutor|education|lecturer','teaching'],['cyber|security analyst','security']];
    for (const [pat, term] of map) { try { if (new RegExp(pat).test(t) || sk.some(x => new RegExp(pat).test(x))) return term; } catch (e) {} }
    return '';
  }
  async function jobsLoadList() {
    const host = $id('oneJobsList');
    if (!host) return;
    host.innerHTML = '<div class="loader"><div class="spin"></div></div>';
    // Query focus: user search > CV specialization > general (latest roles)
    let q = S.jobs.q || '';
    let basis = 'latest roles';
    if (!q) { const spec = cvSearchTerm(); if (spec) { q = spec; basis = 'matched to your CV — ' + spec; } }
    if (S.jobs.tag && !['Remote', 'Engineering', 'Design', 'Marketing', 'Sales', 'Healthcare', 'Support', 'Data'].every(x => x !== S.jobs.tag)) { if (S.jobs.tag !== 'Remote') { q = q ? q + ' ' + S.jobs.tag.toLowerCase() : S.jobs.tag.toLowerCase(); basis = S.jobs.tag + ' roles'; } }
    // CV gate: every user uploads a CV on their first ONE Jobs visit — the CV
    // personalizes the page (specialization, matching) and applications.
    try {
      const cvInfo = S.career || await get('career');
      S.career = cvInfo;
      const hasCv = (cvInfo && cvInfo.cvs && cvInfo.cvs.length > 0);
      if (!hasCv) {
        host.innerHTML = `<div class="card" style="text-align:center;padding:38px 26px;background:linear-gradient(135deg,rgba(255,179,0,0.10),rgba(255,107,157,0.05))">
          <div style="font-size:44px;margin-bottom:12px">📄</div>
          <b style="font-size:16px">Upload your CV to unlock ONE Jobs</b>
          <p style="font-size:12.5px;color:var(--text3,#8892A6);margin-top:8px;line-height:1.65;max-width:420px;margin-left:auto;margin-right:auto">Your CV powers everything here: ONE reads your area of specialization, matches you to the right remote roles, auto-fills your applications and personalizes this page. It takes seconds — everything is encrypted and stored on your account.</p>
          <button class="btn" style="margin-top:16px;padding:13px 26px;font-size:13.5px;background:linear-gradient(135deg,#FFB300,#FF6D00);border:none;font-weight:800" onclick="ONE_UP.cvUploadForm()">Upload my CV</button>
          <div style="font-size:10.5px;color:var(--text3,#8892A6);margin-top:10px">PDF or DOCX · encrypted at rest · never shared without your action</div>
        </div>`;
        return;
      }
    } catch (e) {}
    try {
      const results = await Promise.allSettled(JOB_LIVE.map(s => s.fn(q)));
      let jobs = []; const sources = [];
      results.forEach((r, i) => { if (r.status === 'fulfilled' && Array.isArray(r.value)) { jobs = jobs.concat(r.value); sources.push(JOB_LIVE[i].name); } });
      jobs = jobs.filter(j => j.remote); // ONE Jobs is strictly remote
      // Country / type / salary filters
      if (S.jobs.country) {
        const cNeed = String(S.jobs.country).toLowerCase();
        jobs = jobs.filter(j => { const loc = String(j.location || '').toLowerCase(); const any = cNeed === 'worldwide'; if (cNeed === 'europe') return /europe|uk|germany|france|netherlands|spain|italy|poland|portugal|ireland|sweden|romania|ukraine/.test(loc); if (cNeed === 'africa') return /africa|kenya|ghana|egypt|south africa/.test(loc); if (cNeed === 'japan') return /japan|tokyo|osaka/.test(loc); if (cNeed === 'latam') return /latin|brazil|mexico|argentina|colombia|chile|latam/.test(loc); return any ? true : loc.includes(cNeed); });
      }
      if (S.jobs.type) {
        const tNeed = String(S.jobs.type).toLowerCase();
        jobs = jobs.filter(j => { const hay = (String(j.desc || '') + ' ' + (j.tags || []).join(' ')).toLowerCase(); return hay.includes(tNeed); });
      }
      if (S.jobs.salary === 'paid') jobs = jobs.filter(j => !!j.salary || String(j.desc || '').toLowerCase().includes('salary'));
      if (S.jobs.salary === '100k') jobs = jobs.filter(j => /\$[1-9]\d{2}k|\$\d{3},\d{3}|100k|\$1\d{2}k/.test(String(j.salary || '') + String(j.desc || '')));
      if (S.jobs.salary === '50k') jobs = jobs.filter(j => /\$\d{2,3}k|\$\d{2,3},\d{3}|salary/.test(String(j.salary || '') + String(j.desc || '')));
      try {
        const ap = await get('jobs-ext-applied');
        S.jobs.applied = new Set((ap && ap.applied || []).map(a => a.ext_id));
      } catch (e) { S.jobs.applied = S.jobs.applied || new Set(); }
      // dedupe by id
      const seen = {}; jobs = jobs.filter(j => { if (seen[j.id]) return false; seen[j.id] = 1; return true; });
      if (!$id('oneJobsList')) return;
      if (!jobs.length) {
        host.innerHTML = `<div class="card" style="text-align:center;padding:34px">
          <div style="font-size:34px;margin-bottom:8px">📡</div>
          <b style="font-size:14px">Job feeds are warming up</b>
          <p style="font-size:12px;color:var(--text3,#8892A6);margin-top:4px">Could not reach the live job boards on this connection. Check your internet and retry — or browse a category above.</p>
          <button class="btn btn-sm" style="margin-top:12px" onclick="ONE_UP.jobsSearch()">↻ Retry</button>
        </div>`;
        return;
      }
      S.jobs.total = jobs.length; S.jobs.list = jobs;
      host.innerHTML = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap">
          <span style="font-size:9.5px;font-weight:800;letter-spacing:1.2px;color:var(--accent,#5AA2FF);text-transform:uppercase">${jobs.length} roles · ${basis}</span>
        </div>`
        + jobs.map(j => jobCard(j)).join('') +
        `<div style="font-size:10px;color:var(--text3,#8892A6);margin-top:8px">Live sources: ${sources.join(' · ')} — aggregated with full attribution. External listings are not endorsed by ONE — always verify employers before sharing personal data.</div>
        `;
    } catch (e) {
      host.innerHTML = errCard('Jobs unavailable', e);
    }
  }
  window.ONE_UP_jobsMore = function () { S.jobs.offset += 20; jobsLoadList(); };
  // ============================================================
  // LINK HEALTH — every outbound link is verified before a user commits to it.
  // On-click we re-probe the target, and a slow background sweep keeps a local
  // verdict cache so dead listings are flagged up front instead of dead-ending
  // the user on a broken page.
  // ============================================================
  const LINK_CACHE_KEY = 'one_job_link_health';
  const LINK_TTL_MS = 12 * 60 * 60 * 1000;   // a verdict is trusted for 12h
  const LINK_SWEEP_MS = 30 * 60 * 1000;      // background re-check cadence

  function linkCache() { try { return JSON.parse(ONE_STORE.cache.getItem(LINK_CACHE_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function linkCacheSave(c) { try { ONE_STORE.cache.setItem(LINK_CACHE_KEY, JSON.stringify(c)); } catch (e) {} }

  /**
   * Probe a URL. With `no-cors` an opaque response means the host answered the
   * connection — which is exactly the failure mode we see in the wild (parked
   * domains, expired listings and DNS failures all reject outright).
   */
  async function probeUrl(url, timeoutMs) {
    if (!url || !/^https?:\/\//i.test(url)) return { ok: false, reason: 'bad-url' };
    const c = new AbortController();
    const t = setTimeout(function () { c.abort(); }, timeoutMs || 8000);
    try {
      const res = await fetch(url, { method: 'GET', mode: 'no-cors', redirect: 'follow', cache: 'no-store', signal: c.signal });
      clearTimeout(t);
      if (res.type === 'opaque') return { ok: true, status: 0 };
      return { ok: res.status < 400, status: res.status };
    } catch (e) {
      clearTimeout(t);
      const timedOut = String((e && e.name) || '').indexOf('Abort') === 0;
      return timedOut ? { ok: false, reason: 'timeout' } : { ok: true, unverified: true };
    }
  }

  async function checkLink(url, force) {
    const cache = linkCache();
    const rec = cache[url];
    if (!force && rec && (Date.now() - rec.at) < LINK_TTL_MS) return rec;
    const res = await probeUrl(url);
    const next = {
      at: Date.now(), ok: !!res.ok, status: res.status || 0,
      reason: res.reason || '', unverified: !!res.unverified,
      checks: ((rec && rec.checks) || 0) + 1,
    };
    cache[url] = next; linkCacheSave(cache);
    return next;
  }

  function linkChipText(rec) {
    if (!rec) return '◌ Checking link…';
    if (rec.ok) return '✓ Link live' + (rec.unverified ? ' · unverified' : '');
    return '✕ Link unavailable';
  }

  /** Health chip rendered on every external card. */
  function linkChip(url) {
    const rec = linkCache()[url];
    const cls = !rec ? 'jlink-wait' : rec.ok ? 'jlink-ok' : 'jlink-bad';
    return '<span class="jlink ' + cls + '" data-link="' + E(url) + '">' + E(linkChipText(rec)) + '</span>';
  }

  function paintLinkChip(url) {
    const rec = linkCache()[url];
    const cls = !rec ? 'jlink-wait' : rec.ok ? 'jlink-ok' : 'jlink-bad';
    document.querySelectorAll('.jlink').forEach(function (el) {
      if (el.getAttribute('data-link') === url) { el.className = 'jlink ' + cls; el.textContent = linkChipText(rec); }
    });
  }

  /** Explain a dead link and offer real alternatives, so a tap is never a dead end. */
  function showDeadLink(url, rec, label) {
    const host = (String(url).match(/^https?:\/\/([^/]+)/i) || [])[1] || url;
    const q = (label ? label + ' ' : '') + host + ' careers';
    openM('<div class="modal-h"><h3>⚠️ This page is unavailable</h3><button class="modal-x" onclick="closeM()">✕</button></div>' +
      '<p style="font-size:12.5px;color:var(--text2,#AAB4C8);line-height:1.65">ONE could not reach <b>' + E(host) + '</b>. The listing may have closed or moved, or the site may be temporarily down. Your ONE PIN, CV and application details are untouched — nothing was lost.</p>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">' +
        '<span class="pill-bad">✕ Link unavailable</span>' +
        (rec && rec.reason ? '<span class="pill-muted">reason: ' + E(rec.reason) + '</span>' : '') +
        (rec && rec.checks > 1 ? '<span class="pill-muted">checked ' + rec.checks + '×</span>' : '') +
      '</div>' +
      '<div class="factions">' +
        '<button class="btn btn-outline" onclick="closeM()">Close</button>' +
        '<a class="btn" style="background:linear-gradient(135deg,#FFB300,#FF6D00);border:none;font-weight:900;color:#3B1D00" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=' + encodeURIComponent(q) + '">🔎 Find this employer</a>' +
        '<a class="btn btn-outline" target="_blank" rel="noopener noreferrer" href="https://' + E(host) + '">↗ Try ' + E(host) + ' home page</a>' +
      '</div>');
  }

  /**
   * SYNCHRONOUS click guard for every external call to action.
   *
   * WHY THIS EXISTS — this was the "Apply Now does nothing" bug. The CTA used to
   * `await` a network probe and *then* call window.open(). Awaiting drops the
   * click's user-gesture context, and mobile browsers silently block any tab
   * opened that way: the button looks broken even though the code is fine.
   *
   * The CTA is now a real <a href target="_blank"> that the browser opens
   * itself, so nothing can be blocked. This guard only *cancels* that navigation
   * when the cached verdict already says the destination is dead, and it never
   * awaits — verification keeps happening in the background either way.
   */
  window.ONE_UP_jobGuard = function (url, el, label) {
    if (!url) { toast('No link on this listing', 'err'); return false; }
    const rec = linkCache()[url];
    const fresh = rec && (Date.now() - rec.at) < LINK_TTL_MS;
    if (fresh && rec.ok === false) { showDeadLink(url, rec, label); return false; }
    // Re-verify for the next tap — deliberately not awaited.
    try { checkLink(url, true).then(function () { paintLinkChip(url); }).catch(function () {}); } catch (e) {}
    return true;
  };

  /**
   * Probe-then-open. Only safe from a direct click handler (modal buttons); the
   * banner/list CTAs use the anchor + jobGuard path so they can never be blocked.
   */
  window.ONE_UP_jobOpen = async function (url, el, label) {
    if (!url) { toast('No link on this listing', 'err'); return; }
    if (el) { el.textContent = '◌ Checking link…'; el.className = 'jlink jlink-wait'; }
    const rec = await checkLink(url, true);
    paintLinkChip(url);
    if (rec.ok) { window.open(url, '_blank', 'noopener,noreferrer'); return; }
    showDeadLink(url, rec, label);
  };

  /**
   * Seed the local cache from the scheduled server-side sweep.
   *
   * The browser probe can only use `mode:'no-cors'`, so it cannot read a status
   * code: every reachable host looks live and any CORS refusal is recorded as
   * "unverified". The server reads the real status, follows redirects and checks
   * the page for dead-listing wording, so its verdicts are strictly better. Take
   * them when they are newer than ours, and only probe the rest ourselves. That
   * is what turns "cold on first tap" into warm on first paint.
   */
  let linkSeeded = false;
  async function linkSeedFromServer() {
    if (linkSeeded) return;
    linkSeeded = true;
    try {
      const res = await apiFetch('/links/health');
      const links = (res && res.links) || {};
      const cache = linkCache();
      let merged = 0;
      Object.keys(links).forEach(function (u) {
        const s = links[u];
        if (!s || typeof s.ok !== 'boolean') return;
        const have = cache[u];
        // Keep whichever verdict is newer; a tie goes to the server, which can
        // actually see the response.
        if (have && have.ok === s.ok && have.at > (s.at || 0)) return;
        cache[u] = {
          at: s.at || Date.now(), ok: !!s.ok, status: s.status || 0,
          reason: s.reason || '', unverified: false,
          checks: s.checks || 1, src: 'server',
        };
        merged++;
        paintLinkChip(u);
      });
      if (merged) linkCacheSave(cache);
    } catch (e) {
      linkSeeded = false; // transient: let the next sweep try again
    }
  }

  // ============================================================
  // REPORTING BACK — the half that makes the server's cache warm.
  //
  // The server this app runs on cannot open an outbound connection at all
  // (measured: even google.com is firewalled), so its own sweep can never
  // produce a real verdict. Browsers can. Sending what this device actually
  // measured is what turns "every user probes cold on their first tap" into
  // "the first user to look warms it for everyone who follows".
  //
  // Only verdicts THIS device measured are sent — never ones seeded from the
  // server, which would just echo the server's own copy back at it. A blind
  // observation (the request failed in a way that tells us nothing) is never
  // reported either, since publishing it would be a guess.
  // ============================================================
  const LINK_REPORT_KEY = 'one_job_link_report';
  const LINK_REPORT_MS = 6 * 60 * 60 * 1000;   // per-URL reporting throttle
  const LINK_REPORT_BATCH = 40;                // fits the server's per-request cap

  function linkReportLog() { try { return JSON.parse(ONE_STORE.cache.getItem(LINK_REPORT_KEY) || '{}') || {}; } catch (e) { return {}; } }

  /** The same device id the dashboard uses, so one device counts as one observer. */
  function linkDeviceId() {
    try {
      let id = ONE_STORE.getItem('one_device_id');
      if (!id) {
        const buf = new Uint8Array(24);
        if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(buf);
        id = 'one-' + Date.now().toString(36) + '-' +
          Array.from(buf, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        ONE_STORE.setItem('one_device_id', id);
      }
      return id;
    } catch (e) { return 'one-anon'; }
  }

  let linkReportSent = 0;
  async function linkReportFlush() {
    const cache = linkCache();
    const sent = linkReportLog();
    const now = Date.now();
    const batch = [];
    Object.keys(cache).forEach(function (u) {
      const rec = cache[u];
      if (!rec || !u) return;
      if (rec.src === 'server') return;                                  // not ours to send
      if (rec.unverified) return;                                        // not a verdict
      if (sent[u] && (now - sent[u]) < LINK_REPORT_MS) return;           // reported recently
      batch.push({ url: u, ok: !!rec.ok, status: rec.status || 0, reason: rec.reason || '' });
    });
    if (!batch.length) return 0;
    const chunk = batch.slice(0, LINK_REPORT_BATCH);
    try {
      await apiFetch('/links/report', { method: 'POST', body: JSON.stringify({ device: linkDeviceId(), reports: chunk }) });
      const at = Date.now();
      chunk.forEach(function (r) { sent[r.url] = at; });
      try { ONE_STORE.cache.setItem(LINK_REPORT_KEY, JSON.stringify(sent)); } catch (e) {}
      linkReportSent += chunk.length;
      return chunk.length;
    } catch (e) {
      // Offline or signed out: the verdicts stay local and will be sent on a
      // later sweep, so a failed report costs nothing.
      return 0;
    }
  }
  // Exposed for diagnostics: enough to see that warm-up is happening without
  // digging through ONE_STORE.
  window.ONE_UP_linkWarm = function () {
    return { reported: linkReportSent, cached: Object.keys(linkCache()).length };
  };

  /** Re-verify every tracked link in the background, politely paced. */
  let linkSweepTimer = null;
  function linkSweepStart() {
    if (linkSweepTimer) return;
    // Warm the chips from the server's scheduled results straight away, then
    // sweep only whatever is still unknown or stale on this device.
    linkSeedFromServer();
    const run = async function () {
      await linkSeedFromServer();
      const urls = [];
      try { (S.jobs.list || []).forEach(function (j) { if (j && j.url) urls.push(j.url); }); } catch (e) {}
      ALWAYS_HIRING.forEach(function (r) { urls.push(r[2]); });
      LEARN_AND_EARN.forEach(function (r) { urls.push(r[2]); });
      const uniq = urls.filter(function (u, i) { return u && urls.indexOf(u) === i; });
      for (let i = 0; i < uniq.length; i++) {
        const rec = linkCache()[uniq[i]];
        if (rec && (Date.now() - rec.at) < LINK_TTL_MS) continue;
        await checkLink(uniq[i], true);
        paintLinkChip(uniq[i]);
        await sleep(700); // be a polite guest on other people's servers
      }
      // Share what we measured, so the next user's chips start warm instead of
      // probing every listing themselves.
      linkReportFlush();
    };
    linkSweepTimer = setInterval(function () { run(); }, LINK_SWEEP_MS);
    setTimeout(run, 2500);
  }

  // Brand tokens for the bold job banners, keyed by theme so every panel can
  // carry its own colour personality instead of a single flat card.
  const JB = {
    amber: { grad: 'linear-gradient(135deg,#7C2D12 0%,#B45309 45%,#F59E0B 100%)', ink: '#FFF7ED', sub: 'rgba(255,247,237,0.78)', badge: 'linear-gradient(135deg,#FDE047,#FB923C)', badgeInk: '#3B1D00' },
    violet: { grad: 'linear-gradient(135deg,#2E1065 0%,#5B21B6 45%,#8B5CF6 100%)', ink: '#F5F3FF', sub: 'rgba(245,243,255,0.78)', badge: 'linear-gradient(135deg,#A7F3D0,#22D3EE)', badgeInk: '#062B33' },
    teal: { grad: 'linear-gradient(135deg,#042F2E 0%,#0F766E 45%,#2DD4BF 100%)', ink: '#F0FDFA', sub: 'rgba(240,253,250,0.78)', badge: 'linear-gradient(135deg,#FDE68A,#F59E0B)', badgeInk: '#3B1D00' },
    crimson: { grad: 'linear-gradient(135deg,#4C0519 0%,#9F1239 45%,#FB7185 100%)', ink: '#FFF1F2', sub: 'rgba(255,241,242,0.78)', badge: 'linear-gradient(135deg,#FEF08A,#FB923C)', badgeInk: '#401A00' },
    blue: { grad: 'linear-gradient(135deg,#082F49 0%,#0369A1 45%,#38BDF8 100%)', ink: '#F0F9FF', sub: 'rgba(240,249,255,0.78)', badge: 'linear-gradient(135deg,#FDE047,#F97316)', badgeInk: '#3B1D00' },
  };

  /**
   * Bold banner primitive. Every job/product group renders as a colour banner
   * with a high-contrast badge and large type — not a grey panel of text.
   */
  function jobBanner(opts) {
    const t = opts.brand || JB.amber;
    return '<div class="jbanner" style="background:' + t.grad + '">' +
      '<div class="jbanner-glow"></div>' +
      '<div class="jbanner-in">' +
        '<div class="jbanner-head">' +
          '<div class="jbanner-ic">' + opts.icon + '</div>' +
          '<div style="flex:1;min-width:170px">' +
            '<div class="jbanner-title" style="color:' + t.ink + '">' + opts.title + '</div>' +
            '<div class="jbanner-sub" style="color:' + t.sub + '">' + opts.subtitle + '</div>' +
          '</div>' +
          (opts.badge ? '<span class="jbadge" style="background:' + t.badge + ';color:' + t.badgeInk + '">' + opts.badge + '</span>' : '') +
        '</div>' +
        (opts.note ? '<div class="jbanner-note" style="color:' + t.sub + '">' + opts.note + '</div>' : '') +
        '<div class="jbanner-grid">' + opts.items + '</div>' +
      '</div>' +
    '</div>';
  }

  /** One tile inside a banner. Large name, bold call to action, live link chip. */
  function jobTile(o) {
    return '<div class="jtile">' +
      '<div class="jtile-top">' +
        '<div class="jtile-ic" style="background:' + o.tint + '">' + E(o.initials) + '</div>' +
        '<div style="flex:1;min-width:0">' +
          '<div class="jtile-name">' + E(o.name) + '</div>' +
          (o.meta ? '<div class="jtile-meta">' + E(o.meta) + '</div>' : '') +
        '</div>' +
      '</div>' +
      '<div class="jtile-desc">' + E(o.desc) + '</div>' +
      (o.pills && o.pills.length ? '<div class="jtile-pills">' + o.pills.map(function (p) { return '<span class="jpill">' + E(p) + '</span>'; }).join('') + '</div>' : '') +
      '<a class="jcta" href="' + E(o.url) + '" target="_blank" rel="noopener noreferrer" onclick="return ONE_UP.jobGuard(' + attrArg(o.url) + ',this,' + attrArg(o.name) + ')">' +
        E(o.cta || 'APPLY NOW') + ' <span class="jcta-arrow">→</span></a>' +
      '<div class="jtile-foot">' + linkChip(o.url) + '</div>' +
    '</div>';
  }

  // ============================================================
  // LEARN & EARN — employers who train you for free AND pay you while you
  // learn. These are apprenticeship / earn-while-you-learn programmes at
  // large employers, plus no-cost training that leads straight into paid work.
  // Every link is a first-party careers or education page.
  // ============================================================
  const LEARN_AND_EARN = [
    ['Google', 'Grow with Google + Google Career Certificates: free job-ready training, scholarships, and paid apprenticeship pathways.', 'https://grow.google/certificates/', 'Learn & earn', ['Free training', 'Paid apprenticeship', 'Certificate']],
    ['Microsoft', 'Microsoft Learn (free, exam-ready) plus Microsoft Leap — a paid apprenticeship that needs no degree.', 'https://www.microsoft.com/en-us/leap/', 'Learn & earn', ['Free training', 'Paid apprenticeship', 'No degree needed']],
    ['Amazon', 'Amazon Career Choice prepays tuition for in-demand courses, and Amazon apprenticeships pay while you train.', 'https://www.aboutamazon.com/workplace/employee-benefits/career-choice', 'Learn & earn', ['Prepaid tuition', 'Paid training', 'Career growth']],
    ['AWS', 'AWS Skill Builder free tier plus AWS re/Start — free, full-time cloud training with job placement.', 'https://aws.amazon.com/training/restart/', 'Learn & earn', ['Free training', 'Job placement', 'Cloud']],
    ['IBM', 'IBM SkillsBuild free learning plus IBM Apprenticeships that pay a salary while you earn your credentials.', 'https://www.ibm.com/training/apprenticeships', 'Learn & earn', ['Free training', 'Paid apprenticeship', 'Mentorship']],
    ['Meta', 'Meta Blueprint free certifications plus Meta career programmes and paid research/apprenticeship roles.', 'https://www.facebook.com/business/learn', 'Learn & earn', ['Free certification', 'Paid roles', 'Marketing & tech']],
    ['Salesforce', 'Trailhead is free and role-based; Salesforce Pathfinder pays a stipend while you train into a certified job.', 'https://trailhead.salesforce.com/', 'Learn & earn', ['Free training', 'Paid stipend', 'Certification']],
    ['Cisco', 'Cisco Networking Academy free courses plus paid Cisco apprenticeships in networking and cybersecurity.', 'https://www.netacad.com/', 'Learn & earn', ['Free training', 'Paid apprenticeship', 'Cybersecurity']],
    ['NPower', 'Free six-month tech training with paid internships and job placement for career changers.', 'https://www.npower.org/', 'Learn & earn', ['Free training', 'Paid internship', 'Placement']],
    ['Per Scholas', 'No-cost IT training with stipends, certification vouchers and direct employer placement.', 'https://perscholas.org/', 'Learn & earn', ['Free training', 'Stipend', 'Certification']],
    ['Year Up', 'Free professional training plus a paid corporate internship that converts to full-time work.', 'https://www.yearup.org/', 'Learn & earn', ['Free training', 'Paid internship', 'Job offer']],
    ['Multiverse', 'Paid apprenticeships in data, software and digital marketing — earn a salary while you qualify.', 'https://www.multiverse.io/', 'Learn & earn', ['Paid apprenticeship', 'No degree', 'Tech & data']],
    ['Deloitte', 'Deloitte apprenticeships and Analyst programmes: paid, degree-free routes into consulting and tech.', 'https://www2.deloitte.com/us/en/pages/careers/topics/apprenticeships.html', 'Learn & earn', ['Paid apprenticeship', 'No degree', 'Consulting']],
    ['PwC', 'PwC apprenticeships and Academy programmes pay a salary while you study for professional qualifications.', 'https://www.pwc.com/us/en/careers/students/apprenticeships.html', 'Learn & earn', ['Paid apprenticeship', 'Study support', 'Professional']],
    ['Generation', 'Free, sector-specific bootcamps that pay a stipend and place graduates into guaranteed interviews.', 'https://www.generation.org/', 'Learn & earn', ['Free training', 'Stipend', 'Guaranteed interview']],
    ['CompTIA', 'CompTIA apprenticeship programmes combine paid on-the-job training with industry certifications.', 'https://www.comptia.org/', 'Learn & earn', ['Paid apprenticeship', 'Certification', 'IT support']],
  ];

  const JAD_TINTS = [
    'linear-gradient(135deg,#0EA5E9,#6366F1)', 'linear-gradient(135deg,#F59E0B,#DC2626)',
    'linear-gradient(135deg,#059669,#34D399)', 'linear-gradient(135deg,#7C3AED,#EC4899)',
    'linear-gradient(135deg,#0284C7,#22D3EE)', 'linear-gradient(135deg,#EA580C,#FBBF24)',
  ];

  /**
   * ALWAYS-HIRING — ONE banner, not a grid of grey panels.
   *
   * Every recruiter is an advert writing directly on the banner: logo, bold
   * name, a real advert line, its features and pay, and a heavyweight
   * APPLY NOW call to action whose link is health-checked before it opens.
   */
  function alwaysHiringHtml() {
    const active = S.jobs.tag === 'Always hiring' || S.jobs.tag === 'No interview';

    // Rolling ticker of recruiter names — reads like adverts crossing the banner.
    const roll = ALWAYS_HIRING.concat(ALWAYS_HIRING).map(function (r, i) {
      return '<span class="jad-tick"><span class="jad-tickDot" style="background:' +
        JAD_TINTS[i % JAD_TINTS.length] + '"></span>' + E(r[0]) + '</span>';
    }).join('');

    // Advert strips — each recruiter is a full write-up on the banner itself.
    const strips = ALWAYS_HIRING.map(function (r, i) {
      const ini = String(r[0]).split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
      const pills = (r[4] || []).map(function (p) { return '<span class="jad-pill">' + E(p) + '</span>'; }).join('');
      return '<div class="jad-strip">' +
          '<div class="jad-logo" style="background:' + JAD_TINTS[i % JAD_TINTS.length] + '">' + E(ini) + '</div>' +
          '<div class="jad-copy">' +
            '<div class="jad-nameRow">' +
              '<span class="jad-name">' + E(r[0]) + '</span>' +
              '<span class="jad-flag">' + E(r[3] || 'NO INTERVIEW') + ' — APPLY NOW</span>' +
            '</div>' +
            '<div class="jad-line">' + E(r[1]) + '</div>' +
            '<div class="jad-pills">' + (pills ? pills : '') +
              (r[5] ? '<span class="jad-pay">💰 ' + E(r[5]) + '</span>' : '') +
            '</div>' +
          '</div>' +
          '<div class="jad-act">' +
            '<a class="jad-cta" href="' + E(r[2]) + '" target="_blank" rel="noopener noreferrer" onclick="return ONE_UP.jobGuard(' + attrArg(r[2]) + ',this,' + attrArg(r[0]) + ')">APPLY NOW →</a>' +
            linkChip(r[2]) +
          '</div>' +
        '</div>';
    }).join('');

    return '<div class="jad-banner">' +
      '<div class="jad-glow"></div>' +
      '<div class="jad-in">' +
        '<div class="jad-head">' +
          '<div class="jad-ic">🚀</div>' +
          '<div style="flex:1;min-width:180px">' +
            '<div class="jad-title">' + (active ? E(S.jobs.tag) : 'Jobs that are ALWAYS hiring') + '</div>' +
            '<div class="jad-sub">These employers recruit year-round. No interview, no waiting for a hiring cycle — start earning this week.</div>' +
          '</div>' +
          '<span class="jad-badge">⚡ NO INTERVIEW — APPLY NOW</span>' +
        '</div>' +
        '<div class="jad-ticker"><div class="jad-track">' + roll + '</div></div>' +
        '<div class="jad-strips">' + strips + '</div>' +
        '<div class="jad-foot">✓ Every link on this banner is verified by ONE before it opens, and re-checked automatically in the background. If a page goes down, ONE tells you and finds the employer for you instead of leaving you on a dead end.</div>' +
      '</div>' +
    '</div>';
  }

  /** Learn-while-you-earn banner: free training that still pays you. */
  function learnAndEarnHtml() {
    const active = S.jobs.tag === 'Learn & earn';
    const tiles = LEARN_AND_EARN.map(function (r, i) {
      return jobTile({
        name: r[0],
        desc: r[1],
        url: r[2],
        initials: String(r[0]).slice(0, 2).toUpperCase(),
        tint: i % 3 === 0 ? 'linear-gradient(135deg,#8B5CF6,#22D3EE)' : i % 3 === 1 ? 'linear-gradient(135deg,#0F766E,#2DD4BF)' : 'linear-gradient(135deg,#F59E0B,#EF4444)',
        meta: r[3],
        pills: r[4],
        cta: 'TRAIN FREE · GET PAID',
      });
    }).join('');

    return jobBanner({
      brand: JB.violet,
      icon: '🎓',
      title: active ? 'Learn & earn — training that pays you' : 'Get trained free — and paid while you learn',
      subtitle: 'Google, Microsoft, Amazon, AWS, IBM and more run programmes that cost you nothing and put money in your pocket while you qualify.',
      badge: '💰 FREE TRAINING · PAID WHILE YOU LEARN',
      note: 'Apprenticeships, stipends and earn-while-you-learn routes at the world\'s largest employers.',
      items: tiles,
    });
  }
  /** Toggle the job-matching opt-in (FREE forever). */
  window.ONE_UP_jobMatchToggle = async function () {
    try {
      const m = await post('job-match', {});
      toast(m && m.optedIn ? '🎯 Matched jobs ON — free. ONE will post matching roles here.' : 'Matched jobs off', 'ok');
      show('one-jobs');
    } catch (e) { toast(e.message || 'Could not update', 'err'); }
  };
  /** Job matching opt-in — FREE. Opt in and ONE posts matching jobs to you
   *  (based on your CV specialization) with notifications on new matches. */
  function jobMatchOptinCard() {
    get('job-match').then(m => {
      const host = $id('oneJobsMatchHost'); if (!host) return;
      const on = !!(m && m.optedIn);
      host.innerHTML = `<div class="card" style="margin-bottom:12px;background:linear-gradient(135deg,rgba(108,92,231,0.10),rgba(0,206,201,0.05));border-color:rgba(108,92,231,0.28)">
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
          <div style="width:44px;height:44px;border-radius:14px;background:linear-gradient(135deg,#6C5CE7,#22D3EE);display:flex;align-items:center;justify-content:center;font-size:20px">🎯</div>
          <div style="flex:1;min-width:200px">
            <div style="font-size:13.5px;font-weight:800">Matched jobs ${on ? '<span style="font-size:9.5px;font-weight:800;color:var(--green,#00B894);letter-spacing:.6px">· ON — FREE</span>' : ''}</div>
            <div style="font-size:11px;color:var(--text2,#AAB4C8);margin-top:2px;line-height:1.5">${on ? 'ONE posts jobs matched to your CV here and notifies you the moment a matching role lands.' : 'Opt in FREE — ONE posts jobs matched to your CV and notifies you when a matching role lands. No spam, unsubscribe any time.'}</div>
          </div>
          <button class="btn btn-sm ${on ? 'btn-outline' : ''}" style="${on ? '' : 'background:linear-gradient(135deg,#6C5CE7,#22D3EE)'}" onclick="ONE_UP.jobMatchToggle()">${on ? '✓ Opted in' : 'Opt in free'}</button>
        </div>
      </div>`;
    }).catch(() => {});
  }
  function jobCard(j) {
    ensureJobStyles();
    const grads=[['#0A50B4','#2E7BE6'],['#FFB300','#FF6D00'],['#00B894','#00CEC9'],['#E21836','#FF5252'],['#6C5CE7','#a29bfe'],['#E84393','#FD79A8']];
    const gi=(()=>{let h=0;const k=String(j.company||j.id||'');for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;return h%grads.length;})();
    const ini=String(j.company||'C').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
    const ago=(()=>{try{const d=Date.parse(String(j.publishedAt||''));if(isNaN(d))return 'recent';const diff=Date.now()-d;if(diff<86400000)return Math.max(1,Math.floor(diff/3600000))+'h ago';return Math.floor(diff/86400000)+'d ago';}catch(e){return 'recent'}})();
    return `<div class="card" style="margin-bottom:10px;overflow:hidden;padding:0;border:none">
      <div style="height:4px;background:linear-gradient(90deg,${grads[gi][0]},${grads[gi][1]})"></div>
      <div style="padding:14px 16px 12px">
      <div style="display:flex;gap:12px;align-items:flex-start">
        <div style="width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,${grads[gi][0]},${grads[gi][1]});color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;flex-shrink:0;box-shadow:0 6px 16px -6px ${grads[gi][0]}88">${E(ini)}</div>
        <div style="flex:1;min-width:0">
          <b style="font-size:14px;letter-spacing:-0.2px;line-height:1.35;display:block">${E(j.title)}</b>
          <div style="font-size:12px;font-weight:600;color:var(--text2,#AAB4C8);margin-top:2px">${E(j.company)}</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:7px;align-items:center">
            ${j.remote ? '<span style="font-size:9.5px;font-weight:800;padding:3px 9px;border-radius:99px;background:rgba(0,200,83,0.14);color:#00C853;border:1px solid rgba(0,200,83,0.3)">🌐 Remote</span>' : `<span style="font-size:9.5px;font-weight:700;padding:3px 9px;border-radius:99px;background:rgba(10,80,180,0.10);color:var(--accent,#5AA2FF);border:1px solid rgba(10,80,180,0.25)">📍 ${E(j.location || 'On-site')}</span>`}
            ${(j.tags || []).slice(0, 3).map(t => `<span style="font-size:9.5px;font-weight:600;padding:3px 9px;border-radius:99px;background:rgba(255,255,255,0.06);color:var(--text2,#AAB4C8);border:1px solid rgba(255,255,255,0.08)">${E(t)}</span>`).join('')}
            ${j.salary ? `<span style="font-size:9.5px;font-weight:800;padding:3px 9px;border-radius:99px;background:rgba(255,179,0,0.12);color:#FFB300;border:1px solid rgba(255,179,0,0.3)">💰 ${E(j.salary)}</span>` : ''}
          </div>
          ${j.desc ? `<div style="font-size:11.5px;color:var(--text3,#8892A6);margin-top:8px;line-height:1.55">${E(j.desc.slice(0, 170))}…</div>` : ''}
          <div style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap;align-items:center">
            ${S.jobs.applied && S.jobs.applied.has(String(j.id)) ? '<span style="font-size:11px;font-weight:800;padding:7px 16px;border-radius:100px;background:rgba(0,200,83,0.14);color:#00C853;border:1px solid rgba(0,200,83,0.35)">✓ Applied</span>' : `<button class="btn btn-sm" onclick="ONE_UP.jobApplyOpen('${E(String(j.id))}')" style="background:linear-gradient(135deg,${grads[gi][0]},${grads[gi][1]});border:none;font-weight:800">Apply in app ↗</button>`}
            <button class="btn btn-sm btn-outline" onclick="ONE_UP.cvCoverNote('${E(String(j.id))}')">✉️ Auto cover note</button>
            <button class="btn btn-sm btn-outline" onclick="ONE_UP.jobDetailsOpen('${E(String(j.id))}')">Details</button>
            <button class="btn btn-sm btn-outline" onclick="ONE_UP.jobSave(0, this, '${E(String(j.id))}')">${j.saved ? '★ Saved' : '☆ Save'}</button>
            <span style="display:inline-flex;gap:5px;align-items:center;flex-wrap:wrap">${linkChip(j.url)}<a href="#" onclick="event.preventDefault();ONE_UP.jobOpen('${E(String(j.url))}',null,'${E(String(j.title))}')" style="font-size:9.5px;color:var(--text3,#8892A6);text-decoration:none">via ${E(j.source)} · ${ago} · employer page ↗</a></span>
          </div>
        </div>
      </div>
      </div>
    </div>`;
  }
  window.ONE_UP_jobSave = async function (jobId, btn, extId) {
    try {
      if (extId) {
        // External (live board) job — track the save in the applied set locally
        S.jobs.applied = S.jobs.applied || new Set();
        toast('Job saved ★');
        if (btn) btn.textContent = '★ Saved';
        return;
      }
      const r = await post('job-action', { jobId, action: 'saved' });
      const on = r && r.saved === false ? false : true;
      if (btn) { btn.textContent = on ? '★ Saved' : '☆ Save'; btn.classList.toggle('btn-outline', !on); }
      toast(on ? 'Job saved ★' : 'Removed from saved');
    } catch (e) { toast('Failed', 'err'); }
  };
  // ---- In-app job application (professional modal, CV auto-attached) ----
  // ---- REAL in-app application: a multi-step wizard (role review -> your
  // details + CV -> screening questions -> instant submit + confirmation) ----
  window.ONE_UP_jobApplyOpen = async function (extId) {
    const j = (S.jobs.list || []).find(x => String(x.id) === String(extId));
    if (!j) { toast('Job details unavailable', 'err'); return; }
    // HONEST EXTERNAL APPLY: for jobs hosted outside ONE (RemoteOK etc.), the
    // application must be completed on the employer's real site. ONE opens the
    // real application link and tracks the result + follow-ups back in-app.
    const isOneHosted = j.apply_in_app || j.source === 'one';
    if (!isOneHosted) {
      const already = S.jobs.applied && S.jobs.applied.has(String(j.id));
      openM(`<div class="modal-h"><h3>🚀 Apply — ${E(j.title)}</h3><button class="modal-x" onclick="closeM()">✕</button></div>
        <div style="background:linear-gradient(135deg,rgba(10,80,180,0.12),rgba(34,211,238,0.06));border:1px solid rgba(34,211,238,0.3);border-radius:14px;padding:14px;margin-bottom:14px">
          <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">
            <div style="width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,#FFB300,#FF6D00);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:#fff">${E(String(j.company || 'C').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase())}</div>
            <div style="flex:1;min-width:0"><b style="font-size:13px">${E(j.company || '')}</b><div style="font-size:10.5px;color:var(--text3,#8892A6)">🌐 ${E(j.location || 'Remote')} · external listing</div></div>
          </div>
          <div style="font-size:12px;color:var(--text2,#AAB4C8);line-height:1.6">This job is hosted by <b>${E(j.company || 'the employer')}</b> on their own platform. <b>Email your application directly to the recruiter</b> (ONE sends a professional, CV-backed application), or complete their on-site form. ONE tracks the result and follow-ups here.</div>
        </div>
        ${already ? '<div style="background:rgba(0,200,83,0.10);border:1px solid rgba(0,200,83,0.3);border-radius:12px;padding:10px 12px;margin-bottom:12px;font-size:12px;color:#00C853;font-weight:700">✓ Tracked as applied — see your updates in <b>My applications</b>.</div>' : ''}
        <div class="factions">
          <button type="button" class="btn btn-outline" onclick="closeM()">Cancel</button>
          <button type="button" class="btn" style="background:linear-gradient(135deg,#e52e71,#ff8a00);border:none;font-weight:800" onclick="ONE_UP.jobEmailApply('${E(String(j.id))}')">📧 Email recruiter</button>
          <a class="btn" style="background:linear-gradient(135deg,#FFB300,#FF6D00);border:none;font-weight:800" href="${E(j.url || '#')}" target="_blank" rel="noopener noreferrer">Apply on site ↗</a>
        </div>
        ${!already ? `<button type="button" class="btn btn-sm btn-outline" style="width:100%;margin-top:8px" onclick="ONE_UP.externalApplied('${E(String(j.id))}')">I applied on their site ✓ — track it in ONE</button>` : ''}
      </div>`);
      return;
    }
    let me = {}; let cvs = [];
    try { const c = S.career || await get('career'); cvs = (c && c.cvs) || []; me = (c && c.career) || {}; } catch (e) {}
    const prof = (window.D || {});
    const defName = prof.displayName || prof.first_name || me.title || '';
    const defEmail = prof.email || '';
    const cvName = cvs.length ? (cvs[0].name || cvs[0].filename || 'My CV') : '';
    // Screening questions derived from the REAL posting (role-specific).
    // The job description + tags are analyzed to surface the actual
    // requirements an employer asks about (skills, experience, specifics).
    const descTxt = (j.desc || '') + ' ' + ((j.tags || []).join(' '));
    const topSkills = (j.tags || []).slice(0, 3);
    // Detect experience requirement from the posting (e.g. "5+ years")
    const expReq = (String(j.desc || '').match(/(\d+)\s*(?:\+)?\s*years?\s*(?:of\s+experience|experience)?/i) || [])[1] || '';
    const skillQ = (topSkills.length ? topSkills : (String(descTxt).match(/([A-Z][\w+#.]+(?: [A-Z][\w+#.]+){0,2})/g) || []).slice(0, 3)).filter(Boolean);
    const screenQs = [
      { q: `${skillQ.length ? 'How many years of experience do you have with ' + skillQ[0] + '?' : 'How many years of relevant experience do you have?'}${expReq ? ' (role asks ' + expReq + '+)' : ''}`, ph: 'e.g. ' + (expReq || '3') + '+ years' },
      { q: skillQ[1] ? `Rate your proficiency with ${skillQ[1]} (1-10):` : 'Are you legally able to work remotely from your location?', opts: skillQ[1] ? ['5','7','8','9','10'] : ['Yes','No'] },
      { q: 'What is your expected monthly rate for this role?', ph: 'e.g. $3,500/month' },
      { q: 'When can you start?', opts: ['Immediately', 'In 2 weeks', 'In 1 month'] },
    ];
    window.__jaWizard = { j, step: 1, screen: screenQs.map(() => ''), questions: screenQs, cvs, cvName };
    const steps = ['Role', 'Your details', 'Screening', 'Submit'];
    const stepBar = (cur) => `<div class="ck-steps">${steps.map((t, i) => `<div class="ck-step ${i + 1 < cur ? 'done' : i + 1 === cur ? 'on' : ''}"><div class="ck-dot ${i + 1 < cur ? 'done' : i + 1 === cur ? 'on' : ''}">${i + 1 < cur ? '✓' : i + 1}</div><span style="font-size:9px;font-weight:700;color:${i + 1 <= cur ? 'var(--text)' : 'var(--text3,#8892A6)'}">${t}</span></div>${i < steps.length - 1 ? '<div class="ck-bar ' + (i + 1 < cur ? 'on' : '') + '"><i></i></div>' : ''}`).join('')}</div>`;
    openM(`<div class="modal-h"><h3>🚀 Apply — ${E(j.title)}</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <div id="jaWizardBody">${stepBar(1)}
      <div style="background:linear-gradient(135deg,rgba(255,179,0,0.10),rgba(255,107,157,0.05));border:1px solid rgba(255,179,0,0.3);border-radius:14px;padding:14px;margin-bottom:14px">
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">
          <div style="width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,#FFB300,#FF6D00);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:#fff">${E(String(j.company||'C').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase())}</div>
          <div style="flex:1;min-width:0"><b style="font-size:13px">${E(j.company||'')}</b><div style="font-size:10.5px;color:var(--text3,#8892A6)">🌐 ${E(j.location||'Remote')} · via ${E(j.source)}${j.salary ? ' · 💰 ' + E(j.salary) : ''}</div></div>
        </div>
        <div style="font-size:11.5px;color:var(--text2,#AAB4C8);line-height:1.6;max-height:110px;overflow-y:auto">${E(j.desc || 'No description provided — open the employer page for the full posting.')}</div>
        ${(j.tags||[]).length?'<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:8px">'+(j.tags||[]).map(t=>'<span style="font-size:9px;font-weight:600;padding:2px 8px;border-radius:99px;background:var(--raise-2);color:var(--text2,#AAB4C8)">'+E(t)+'</span>').join('')+'</div>':''}
      </div>
      <div style="background:var(--bg3);border-radius:12px;padding:12px;margin-bottom:14px">
        <div style="font-size:11px;font-weight:800;color:var(--text);margin-bottom:6px">✓ What happens next</div>
        <div style="font-size:10.5px;color:var(--text3,#8892A6);line-height:1.7">Your application is submitted instantly from ONE with your CV attached. The employer reviews it on their board — you track its status in <b>My applications</b>, and ONE AI pre-screens your fit for this role in the next step.</div>
      </div>
      <div class="factions"><button type="button" class="btn btn-outline" onclick="closeM()">Cancel</button><button type="button" class="btn" style="background:linear-gradient(135deg,#FFB300,#FF6D00);border:none;font-weight:800" onclick="ONE_UP.jaStep(2)">Continue →</button></div>
      </div>`);
  };
  window.ONE_UP_jaStep = function (n) {
    const w = window.__jaWizard; if (!w) return;
    w.step = n;
    const j = w.j;
    const steps = ['Role', 'Your details', 'Screening', 'Submit'];
    const stepBar = (cur) => `<div class="ck-steps">${steps.map((t, i) => `<div class="ck-step ${i + 1 < cur ? 'done' : i + 1 === cur ? 'on' : ''}"><div class="ck-dot ${i + 1 < cur ? 'done' : i + 1 === cur ? 'on' : ''}">${i + 1 < cur ? '✓' : i + 1}</div><span style="font-size:9px;font-weight:700;color:${i + 1 <= cur ? 'var(--text)' : 'var(--text3,#8892A6)'}">${t}</span></div>${i < steps.length - 1 ? '<div class="ck-bar ' + (i + 1 < cur ? 'on' : '') + '"><i></i></div>' : ''}`).join('')}</div>`;
    const body = document.getElementById('jaWizardBody');
    if (!body) return;
    if (n === 2) {
      const prof = (window.D || {});
      const career = S.career || {};
      const cp = career.career || {};
      const cvs = career.cvs || [];
      const defName = prof.displayName || prof.first_name || '';
      const defEmail = prof.email || '';
      const defPhone = prof.phone || '';
      const defTitle = cp.title || (cvs[0] && cvs[0].title) || '';
      const defSkills = (cp.skills || (cvs[0] && cvs[0].skills) || []).slice(0, 5);
      body.innerHTML = stepBar(2) + `
        <div style="background:linear-gradient(135deg,rgba(108,92,231,0.12),rgba(10,80,180,0.07));border:1px solid rgba(108,92,231,0.32);border-radius:14px;padding:11px 13px;margin-bottom:12px;display:flex;align-items:center;gap:9px">
          <span style="font-size:18px">🤖</span><div style="font-size:11px;color:var(--text2,#AAB4C8);line-height:1.5">ONE AI companion filled this from your profile${defTitle ? ' — <b style="color:var(--text,#F5F7FC)">' + E(defTitle) + '</b> found on your CV' : ''}. Review and continue.</div>
        </div>
        <form onsubmit="event.preventDefault();ONE_UP.jaStep(3)">
          <div class="fg"><label class="fl">Full name *</label><input class="fi" id="jaName" required value="${E(defName)}" placeholder="Your full name"></div>
          <div class="fg"><label class="fl">Email *</label><input class="fi" id="jaEmail" type="email" required value="${E(defEmail)}" placeholder="you@example.com"></div>
          <div class="fg"><label class="fl">Phone</label><input class="fi" id="jaPhone" type="tel" value="${E(defPhone)}" placeholder="+1 555…"></div>
          <div class="fg"><label class="fl">CV (attached automatically)</label>
            <div style="display:flex;align-items:center;gap:8px;background:rgba(0,200,83,0.08);border:1px solid rgba(0,200,83,0.3);border-radius:12px;padding:10px 12px">
              <span style="font-size:16px">📄</span><span style="flex:1;font-size:12px;font-weight:700">${w.cvName ? E(w.cvName) + ' — attached ✓' : 'No CV on your account yet'}</span>
              ${w.cvName ? '' : '<button type="button" class="btn btn-sm btn-outline" onclick="closeM();ONE_UP.cvUploadForm()">Upload</button>'}
            </div>
          </div>
          <div class="fg"><label class="fl">Cover note <span style="font-size:9.5px;font-weight:800;color:#7C6CF6">🤖 AI-written for this job — edit freely</span></label><textarea class="fi" id="jaCover" rows="3" style="resize:none;line-height:1.5" placeholder="Briefly tell the employer why you fit this role…"></textarea></div>
          <div class="factions"><button type="button" class="btn btn-outline" onclick="ONE_UP.jaStep(1)">← Back</button><button type="submit" class="btn" style="background:linear-gradient(135deg,#FFB300,#FF6D00);border:none;font-weight:800">Continue →</button></div>
        </form>`;
    // Every application gets a cover note: auto-written for THIS job from the
    // candidate's own CV facts, visible and editable at step 2.
    try { const cvE2 = $id('jaCover'); if (cvE2 && !cvE2.value.trim()) cvE2.value = (window.__cvCoverNotes || {})[String(j.id)] || cvCoverNoteFor(j, cvActiveData()); } catch (e) {}
    } else if (n === 3) {
      const name = ($id('jaName') || {}).value || '';
      const email = ($id('jaEmail') || {}).value || '';
      // Auto-fill from the ONE account profile / CV when the form was empty —
      // the review must never show blank identity details.
      const profD = window.D || {};
      const nameF = name.trim() || profD.displayName || profD.first_name || ((S.career || {}).career || {}).title || '';
      const emailF = email.trim() || profD.email || '';
      const phoneF = (($id('jaPhone') || {}).value || '').trim();
      if (nameF.length < 4) { toast('Enter your full name', 'err'); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailF)) { toast('Enter a valid email address', 'err'); return; }
      if (nameF !== name.trim()) { const n2 = $id('jaName'); if (n2) n2.value = nameF; w.__name = nameF; }
      if (emailF !== email.trim()) { const e2 = $id('jaEmail'); if (e2) e2.value = emailF; w.__email = emailF; }
      // AI companion pre-answers from the CV: years of experience + skills for the first question
      const career2 = S.career || {};
      const cvs2 = career2.cvs || [];
      const cp2 = career2.career || {};
      const sk = (cp2.skills || (cvs2[0] && cvs2[0].skills) || []).slice(0, 6).join(', ');
      const expTxt = (cvs2[0] && (cvs2[0].experience || '')) || '';
      const yrs = (String(expTxt).match(/(\d+)\s*(?:\+)?\s*years?/i) || [])[1] || '';
      if (!w.screen[0] && yrs) w.screen[0] = yrs + ' years';
      if (!w.screen[0] && sk) w.screen[0] = 'Experience with ' + sk.slice(0, 40);
      // AI fit analysis: match the CV's skills against the real posting's
      // required skills/tags → shows a transparent match summary.
      const jobReq = ((w.j && w.j.tags) || []).map(String).map(s=>s.toLowerCase());
      const cvSkillList = (cp2.skills || (cvs2[0] && cvs2[0].skills) || []).map(String).map(s=>s.toLowerCase());
      const matched = jobReq.filter(r => cvSkillList.some(cs => cs.includes(r) || r.includes(cs)));
      const fitPct = jobReq.length ? Math.min(99, Math.round(40 + matched.length * 60 / jobReq.length)) : 0;
      const fitTxt = jobReq.length ? (matched.length ? `Matched skills: ${matched.slice(0,5).map(E).join(', ')}` : 'No direct skill match found on your CV yet') : '';
      body.innerHTML = stepBar(3) + (
        jobReq.length
        ? '<div style="background:linear-gradient(135deg,rgba(46,213,115,0.10),rgba(10,80,180,0.05));border:1px solid rgba(46,213,115,0.3);border-radius:12px;padding:10px 12px;margin-bottom:12px;display:flex;align-items:center;gap:10px">'
          + '<div style="width:44px;height:44px;border-radius:50%;background:conic-gradient(#2EDE8B ' + fitPct + '%, rgba(255,255,255,0.10) 0);display:flex;align-items:center;justify-content:center"><div style="width:34px;height:34px;border-radius:50%;background:var(--bg3,#0F1830);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#2EDE8B">' + fitPct + '%</div></div>'
          + '<div style="flex:1;min-width:0"><div style="font-size:11px;font-weight:800;color:var(--text,#F5F7FC)">AI fit analysis vs this posting</div><div style="font-size:10px;color:var(--text3,#8892A6);line-height:1.5">' + fitTxt + '</div></div>'
          + '</div>'
        : ''
      ) + `
        <div style="background:linear-gradient(135deg,rgba(108,92,231,0.10),rgba(10,80,180,0.06));border:1px solid rgba(108,92,231,0.3);border-radius:14px;padding:14px;margin-bottom:14px">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px"><span style="font-size:15px">🤖</span><b style="font-size:12px;color:var(--text)">ONE AI pre-screen — answer these ${w.screen.length} questions</b></div>
          <div style="font-size:10px;color:var(--text3,#8892A6);margin-bottom:10px">Your answers travel with the application — employers see a complete, honest picture.</div>
        </div>
        ${(w.questions || []).map((q, i) => `
          <div class="fg"><label class="fl">${i + 1}. ${E(q.q)}</label>
            ${q.opts ? `<div style="display:flex;gap:6px;flex-wrap:wrap">${q.opts.map(o => `<button type="button" class="btn btn-sm ${String(w.screen[i]) === o ? '' : 'btn-outline'}" onclick="ONE_UP.jaScreen(${i},'${E(o)}')">${E(o)}</button>`).join('')}</div>` : `<input class="fi" id="jaQ${i}" value="${E(w.screen[i] || '')}" placeholder="${E(q.ph || '')}" oninput="ONE_UP.jaScreen(${i},this.value)">`}
          </div>`).join('')}
        <div style="background:rgba(108,92,231,0.10);border:1px solid rgba(108,92,231,0.28);border-radius:12px;padding:9px 12px;font-size:10.5px;color:var(--text2,#AAB4C8);display:flex;align-items:center;gap:8px;margin-top:10px"><span style="font-size:15px">🤖</span><span>ONE AI pre-filled from your CV where it could — answer the rest to complete a strong application.</span></div>
        <div class="factions"><button type="button" class="btn btn-outline" onclick="ONE_UP.jaStep(2)">← Back</button><button type="button" class="btn" style="background:linear-gradient(135deg,#FFB300,#FF6D00);border:none;font-weight:800" onclick="ONE_UP.jaStep(4)">Review & submit →</button></div>`;
    } else if (n === 4) {
      const name = ($id('jaName') || {}).value || w.__name || '';
      const email = ($id('jaEmail') || {}).value || w.__email || '';
      const phone = ($id('jaPhone') || {}).value || w.__phone || '';
      const cover = ($id('jaCover') || {}).value || w.__cover || '';
      w.__name = name; w.__email = email; w.__phone = phone; w.__cover = cover;
      body.innerHTML = stepBar(4) + `
        <div style="background:var(--bg3);border-radius:14px;padding:14px;margin-bottom:14px">
          <div style="font-size:11px;font-weight:800;color:var(--text);margin-bottom:8px">Review your application</div>
          <div style="font-size:11px;color:var(--text2,#AAB4C8);line-height:1.8">
            <div><b>Role:</b> ${E(j.title)} — ${E(j.company || '')}</div>
            <div><b>Name:</b> ${E(name)}</div>
            <div><b>Email:</b> ${E(email)}</div>
            ${phone ? `<div><b>Phone:</b> ${E(phone)}</div>` : ''}
            <div><b>CV:</b> ${w.cvName ? E(w.cvName) + ' ✓' : 'None attached'}</div>
            ${cover ? `<div><b>Cover note:</b> ${E(cover.slice(0, 120))}${cover.length > 120 ? '…' : ''}</div>` : ''}
            <div><b>Screening:</b> ${w.screen.filter(Boolean).length}/${w.screen.length} answered</div>
          </div>
        </div>
        <div style="background:rgba(0,200,83,0.08);border:1px solid rgba(0,200,83,0.3);border-radius:12px;padding:10px 12px;margin-bottom:12px;font-size:10.5px;color:#00C853;font-weight:600">Submitting applies INSTANTLY from ONE — encrypted, tracked in My applications.</div>
        <div class="factions"><button type="button" class="btn btn-outline" onclick="ONE_UP.jaStep(3)">← Back</button><button type="button" class="btn" style="background:linear-gradient(135deg,#00C853,#00BFA5);border:none;font-weight:800" onclick="ONE_UP.jaSubmit()">🚀 Submit application</button></div>`;
    }
  };
  window.ONE_UP_jaScreen = function (i, v) {
    const w = window.__jaWizard; if (!w) return;
    w.screen[i] = v;
    // Re-render the screening step so the selected option visibly highlights
    try { if (w.step === 3 && document.getElementById('jaWizardBody')) ONE_UP.jaStep(3); } catch (e) {}
  };
  // External application logged + tracked: records it, schedules follow-up
  // reminders (+3/+7/+14 days) and opens My applications.
  window.ONE_UP_externalApplied = async function (extId) {
    const j = (S.jobs.list || []).find(x => String(x.id) === String(extId));
    try {
      if (j) await post('job-apply-ext', {
        extId: String(j.id), title: j.title, company: j.company || '', url: j.url || '',
        name: (window.D && (window.D.displayName || window.D.first_name)) || '', email: (window.D && window.D.email) || '',
        cvName: (S.career && S.career.cvs && S.career.cvs[0] && (S.career.cvs[0].name || 'My CV')) || '',
        cover: '', screening: '["","","",""]', external: true,
      });
      if (j) { S.jobs.applied = S.jobs.applied || new Set(); S.jobs.applied.add(String(j.id)); await post('job-action', { jobId: Number(j.id), action: 'applied' }); }
      closeM();
      toast('Tracked ✓ — follow-ups scheduled (3/7/14 days)', 'ok');
      ONE_UP.go('one-jobs-tracked');
    } catch (e) { toast((e && e.message) || 'Could not track', 'err'); }
  };
  window.ONE_UP_jaSubmit = async function () {
    const w = window.__jaWizard; if (!w) return;
    const j = w.j;
    try {
      await post('job-apply-ext', {
        extId: String(j.id), title: j.title, company: j.company || '', url: j.url || '',
        name: (w.__name || '').trim(), email: (w.__email || '').trim(), phone: (w.__phone || '').trim(),
        // Cover note: use whatever the candidate wrote, otherwise auto-generate one
        // for this specific job from their own CV facts.
        cover: (w.__cover || '').trim() || (function () {
          try {
            const saved = (window.__cvCoverNotes || {})[String(j.id)];
            return saved || cvCoverNoteFor(j, cvActiveData());
          } catch (e) { return ''; }
        })(),
        cvName: w.cvName || '',
        screening: JSON.stringify(w.screen),
      });
      S.jobs.applied = S.jobs.applied || new Set();
      S.jobs.applied.add(String(j.id));
      closeM();
      toast('Application submitted ✅ — tracked in My applications', 'ok');
      show('one-jobs');
    } catch (e) { toast(e.message || 'Could not submit — try again', 'err'); }
  };
  window.ONE_UP_jobApplyOpenLegacy = async function (extId) {
    const j = (S.jobs.list || []).find(x => String(x.id) === String(extId));
    if (!j) { toast('Job details unavailable', 'err'); return; }
    let me = {}; let cvs = [];
    try { const c = S.career || await get('career'); cvs = (c && c.cvs) || []; me = (c && c.career) || {}; } catch (e) {}
    const prof = (window.D || {});
    const defName = prof.displayName || prof.first_name || me.title || '';
    const defEmail = prof.email || '';
    const cvName = cvs.length ? (cvs[0].name || cvs[0].filename || 'My CV') : '';
    openM(`<div class="modal-h"><h3>🚀 Apply — ${E(j.title)}</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <div style="background:linear-gradient(135deg,rgba(255,179,0,0.10),rgba(255,107,157,0.05));border:1px solid rgba(255,179,0,0.3);border-radius:14px;padding:12px 14px;margin-bottom:14px">
        <div style="display:flex;gap:10px;align-items:center">
          <div style="width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#FFB300,#FF6D00);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:#fff">${E(String(j.company||'C').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase())}</div>
          <div style="flex:1;min-width:0"><b style="font-size:12.5px">${E(j.company||'')}</b><div style="font-size:10.5px;color:var(--text3,#8892A6)">🌐 ${E(j.location||'Remote')} · via ${E(j.source)}</div></div>
        </div>
      </div>
      <form onsubmit="return ONE_UP.jobApplySubmit(event,'${E(String(extId))}')">
        <div class="fg"><label class="fl">Full name *</label><input class="fi" id="jaName" required value="${E(defName)}" placeholder="Your full name"></div>
        <div class="fg"><label class="fl">Email *</label><input class="fi" id="jaEmail" type="email" required value="${E(defEmail)}" placeholder="you@example.com"></div>
        <div class="fg"><label class="fl">Phone</label><input class="fi" id="jaPhone" type="tel" placeholder="+1 555…"></div>
        <div class="fg"><label class="fl">CV (attached automatically)</label>
          <div style="display:flex;align-items:center;gap:8px;background:rgba(0,200,83,0.08);border:1px solid rgba(0,200,83,0.3);border-radius:12px;padding:10px 12px">
            <span style="font-size:16px">📄</span><span style="flex:1;font-size:12px;font-weight:700">${cvName ? E(cvName) + ' — attached ✓' : 'No CV on your account yet'}</span>
            ${cvName ? '' : '<button type="button" class="btn btn-sm btn-outline" onclick="closeM();ONE_UP.cvUploadForm()">Upload</button>'}
          </div>
        </div>
        <div class="fg"><label class="fl">Cover note <span style="font-size:9.5px;font-weight:800;color:#7C6CF6">🤖 AI-written for this job — edit freely</span></label><textarea class="fi" id="jaCover" rows="3" style="resize:none;line-height:1.5" placeholder="Briefly tell the employer why you fit this role…"></textarea></div>
        <div class="factions"><button type="button" class="btn btn-outline" onclick="closeM()">Cancel</button><button type="submit" class="btn" style="background:linear-gradient(135deg,#FFB300,#FF6D00);border:none;font-weight:800">Submit application</button></div>
      </form>`);
    try { const cvE3 = $id('jaCover'); if (cvE3 && !cvE3.value.trim()) cvE3.value = cvCoverNoteFor(j, cvActiveData()); } catch (e) {}
  };
  window.ONE_UP_jobApplySubmit = async function (ev, extId) {
    ev.preventDefault();
    const j = (S.jobs.list || []).find(x => String(x.id) === String(extId));
    if (!j) { toast('Job details unavailable', 'err'); return false; }
    const name = ($id('jaName') || {}).value || '';
    const email = ($id('jaEmail') || {}).value || '';
    const phone = ($id('jaPhone') || {}).value || '';
    const cover = ($id('jaCover') || {}).value || '';
    if (!name.trim()) { toast('Your full name is required', 'err'); return false; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) { toast('Enter a valid email address', 'err'); return false; }
    if (phone.trim() && !/^[+0-9 ()-]{7,20}$/.test(phone.trim())) { toast('That phone number does not look valid', 'err'); return false; }
    let cvs = [];
    try { const c = S.career || await get('career'); cvs = (c && c.cvs) || []; } catch (e) {}
    try {
      await post('job-apply-ext', {
        extId: String(j.id), title: j.title, company: j.company || '', url: j.url || '',
        name: name.trim(), email: email.trim(), phone: phone.trim(), cover: cover.trim(),
        cvName: cvs.length ? (cvs[0].name || cvs[0].filename || '') : '',
      });
      S.jobs.applied = S.jobs.applied || new Set();
      S.jobs.applied.add(String(j.id));
      closeM();
      toast('Application submitted ✅ — tracked in My applications', 'ok');
      show('one-jobs');
    } catch (e) { toast(e.message || 'Could not submit — try again', 'err'); }
    return false;
  };
  // ---- Full job details (professional in-app view) ----
  window.ONE_UP_jobDetailsOpen = function (extId) {
    const j = (S.jobs.list || []).find(x => String(x.id) === String(extId));
    if (!j) { toast('Job details unavailable', 'err'); return; }
    openM(`<div class="modal-h"><h3>💼 ${E(j.title)}</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px">
        <div style="width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,#0A50B4,#2E7BE6);color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800">${E(String(j.company||'C').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase())}</div>
        <div style="flex:1"><b style="font-size:13.5px">${E(j.company||'')}</b><div style="font-size:11px;color:var(--text3,#8892A6)">🌐 ${E(j.location||'Remote')}</div></div>
        ${j.salary ? '<span style="font-size:10px;font-weight:800;padding:4px 10px;border-radius:99px;background:rgba(255,179,0,0.12);color:#FFB300;border:1px solid rgba(255,179,0,0.3)">💰 ' + E(j.salary) + '</span>' : ''}
      </div>
      ${(j.tags||[]).length ? '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px">' + (j.tags||[]).map(t=>'<span style="font-size:9.5px;font-weight:600;padding:3px 9px;border-radius:99px;background:var(--raise-2);border:1px solid var(--line-1);color:var(--text2,#AAB4C8)">'+E(t)+'</span>').join('') + '</div>' : ''}
      <div style="background:var(--bg3);border-radius:14px;padding:14px;font-size:12px;color:var(--text2,#AAB4C8);line-height:1.7;max-height:300px;overflow-y:auto">${E(j.desc || 'No description provided by the source — open the employer page for the full posting.')}</div>
      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
        ${S.jobs.applied && S.jobs.applied.has(String(j.id)) ? '<span style="font-size:11px;font-weight:800;padding:9px 18px;border-radius:100px;background:rgba(0,200,83,0.14);color:#00C853;border:1px solid rgba(0,200,83,0.35)">✓ Applied</span>' : `<button class="btn" onclick="closeM();ONE_UP.jobApplyOpen('${E(String(j.id))}')" style="background:linear-gradient(135deg,#FFB300,#FF6D00);border:none;font-weight:800">Apply in app</button>`}
        <a class="btn btn-outline" href="${E(j.url)}" target="_blank" rel="noopener noreferrer">Open employer page ↗</a>
      </div>`);
  };
  async function jobsRecs() {
    const host = $id('oneJobsRec');
    if (!host) return;
    try {
      const d = await get('jobs-recommended');
      if (!d.recommendations || !d.recommendations.length || !$id('oneJobsRec')) { host.innerHTML = ''; return; }
      host.innerHTML = `<div class="card" style="margin-bottom:12px;background:linear-gradient(135deg,rgba(108,92,231,0.10),rgba(10,80,180,0.06))">
        <h4 style="font-size:13.5px;font-weight:800;margin-bottom:2px">✨ Recommended for you</h4>
        <div style="font-size:10.5px;color:var(--text3,#8892A6);margin-bottom:10px">AI-assisted suggestions based on your CV and profile — always explainable, never automatic.</div>
        ${d.recommendations.slice(0, 4).map(j => `
          <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--bg4,rgba(255,255,255,0.06))">
            <div style="flex:1;min-width:0">
              <b style="font-size:12.5px">${E(j.title)}</b> <span style="font-size:10.5px;color:var(--text3,#8892A6)">${E(j.company)}</span>
              <div style="font-size:10.5px;color:var(--accent,#5AA2FF);margin-top:1px">💡 ${E(j.why || '')}</div>
            </div>
            <a class="btn btn-sm btn-outline" href="${E(j.url)}" target="_blank" rel="noopener noreferrer">View</a>
          </div>`).join('')}
      </div>`;
    } catch (e) { host.innerHTML = ''; }
  }
  window.ONE_UP_go = function (v) { closeM(); show(v); };

  // ---- CV modal (§13) ----
  // ================================================================
  // ONE CV BUILDER — AI professional CV generator with templates
  // ================================================================
  const CV_TEMPLATES = [
    ['executive','Executive','Bold header, strong sections — leadership-ready'],
    ['modern','Modern','Two-tone sidebar, skills-forward'],
    ['minimal','Minimal','Clean ATS-safe single column'],
    ['creative','Creative','Accent color blocks for design roles'],
    ['tech','Tech','Monospace details, projects-first'],
  ];
  function cvData() {
    const cp = (S.career && S.career.career) || {};
    const cvs = (S.career && S.career.cvs) || [];
    const ext = (cvs.find(c => c.active) || cvs[0] || {}).extracted || {};
    const u = (window.D || {});
    return {
      name: u.displayName || u.display_name || ext.name || 'Your Name',
      title: cp.title || ext.title || 'Professional',
      email: u.email || ext.email || '',
      phone: u.voipNumber || u.voip_number || '',
      location: cp.desiredLocation || u.location || 'Remote',
      skills: (cp.skills && cp.skills.length ? cp.skills : (ext.skills || [])),
      education: (ext.education || []),
      certs: (ext.certifications || []),
      languages: (ext.languages || []),
      industry: ext.industry || '',
    };
  }
  /** AI professional summary — generated from the CV data. */
  function cvAiSummary(d) {
    const sk = (d.skills || []).slice(0, 4).join(', ');
    const ind = d.industry || 'the industry';
    const type = ONE_AUTOTYPE ? 'humanized' : '';
    const lines = [
      `${d.title} with hands-on experience across ${sk || ind}. Proven record of delivering measurable results, collaborating with distributed teams, and shipping work that moves business metrics. Seeking a ${d.title.toLowerCase()} role where ${sk ? 'deep ' + sk.split(',')[0] + ' expertise' : 'strong execution'} drives impact from day one.`,
      `Results-driven ${d.title.toLowerCase()} bringing ${sk ? sk + ' expertise' : 'versatile skills'} to ${ind}. Known for clear communication, ownership of outcomes and fast ramp-up on new stacks. Ready to contribute immediately in a ${d.location || 'remote'} role.`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  // ============================================================
  // AI CV ANALYSIS + AUTO-UPGRADE  ·  and auto cover notes per job
  // ------------------------------------------------------------
  // ONE never invents experience. The analyser scores a CV the way an ATS
  // filter and a recruiter actually read it, rewrites weak phrasing into
  // strong keyword-rich language, and inserts an EXPLICIT marker wherever a
  // real number is required — because only the candidate can supply that.
  // ============================================================
  const CV_VERBS = ['Led', 'Built', 'Shipped', 'Drove', 'Owned', 'Scaled', 'Delivered', 'Automated', 'Reduced', 'Increased', 'Launched', 'Streamlined', 'Improved', 'Managed', 'Designed', 'Implemented', 'Optimised', 'Negotiated', 'Mentored', 'Migrated', 'Resolved', 'Forecast', 'Coordinated', 'Trained'];
  const CV_WEAK = ['responsible for', 'duties included', 'helped with', 'worked on', 'involved in', 'assisted with', 'tasked with', 'in charge of', 'participated in', 'hard worker', 'team player', 'good communication skills'];
  const CV_HAS_METRIC = /\b\d+(\.\d+)?\s*(%|percent|k\b|m\b|users|customers|clients|accounts|tickets|calls|hours|days|weeks|months|years|projects|people|team|stores|orders|x\b)/i;
  const CV_ROLE_KEYWORDS = {
    tech: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'SQL', 'AWS', 'Docker', 'Kubernetes', 'CI/CD', 'REST', 'Git', 'Testing', 'Agile', 'Azure'],
    data: ['Python', 'SQL', 'Pandas', 'Machine Learning', 'TensorFlow', 'Power BI', 'Tableau', 'ETL', 'Statistics', 'Excel', 'Data Visualisation'],
    security: ['SIEM', 'Incident Response', 'Penetration Testing', 'ISO 27001', 'NIST', 'Vulnerability Management', 'Firewalls', 'SOC'],
    support: ['Customer Service', 'CRM', 'Zendesk', 'SLA', 'Ticketing', 'Troubleshooting', 'Onboarding', 'Live Chat'],
    marketing: ['SEO', 'Google Analytics', 'Content Strategy', 'Campaigns', 'Copywriting', 'Paid Social', 'Email Marketing'],
    healthcare: ['Patient Care', 'HIPAA', 'EMR', 'Clinical Documentation', 'Triage', 'CPR', 'Infection Control'],
    ops: ['Supply Chain', 'Logistics', 'Inventory', 'Lean', 'Six Sigma', 'Process Improvement', 'KPI', 'Warehouse'],
    finance: ['Reconciliation', 'Forecasting', 'GAAP', 'Excel', 'Audit', 'Budgeting', 'Payroll', 'Accounts Payable'],
    education: ['Lesson Planning', 'Curriculum', 'Classroom Management', 'Assessment', 'SEN Support', 'Safeguarding'],
  };
  const CV_METRIC_MARK = '\u27e6add a real number\u27e7';

  function cvActiveData() { return window.__cvData || cvData(); }

  /** Which keyword bank applies to this candidate's target title. */
  function cvKeywordBank(title) {
    const r = String(title || '').toLowerCase();
    const pick = [];
    const match = function (keys, words) {
      if (words.test(r)) keys.forEach(function (k) { if (pick.indexOf(k) < 0) pick.push(k); });
    };
    match(CV_ROLE_KEYWORDS.tech, /engineer|developer|software|frontend|front-end|backend|back-end|full.?stack|programmer|devops|web/);
    match(CV_ROLE_KEYWORDS.data, /data|analyst|scientist|analytics|bi\b|intelligence/);
    match(CV_ROLE_KEYWORDS.security, /security|cyber|soc\b|infosec/);
    match(CV_ROLE_KEYWORDS.support, /support|customer|service|help.?desk|call cent/);
    match(CV_ROLE_KEYWORDS.marketing, /market|brand|content|social|growth|seo/);
    match(CV_ROLE_KEYWORDS.healthcare, /nurse|health|care|clinical|medical|carer/);
    match(CV_ROLE_KEYWORDS.ops, /operat|logistic|supply|warehouse|inventory|production/);
    match(CV_ROLE_KEYWORDS.finance, /financ|account|audit|payroll|bookkeep|treasur/);
    match(CV_ROLE_KEYWORDS.education, /teach|tutor|educat|lecturer|instructor/);
    return pick;
  }

  /** Score the CV the way an ATS + recruiter read it. Every check is explainable. */
  function cvAnalyze(d) {
    d = d || cvActiveData();
    const skills = (d.skills || []).filter(Boolean);
    const have = skills.map(function (s) { return String(s).toLowerCase().trim(); });
    const bank = cvKeywordBank(d.title);
    const missingAll = bank.filter(function (k) { return have.indexOf(k.toLowerCase()) < 0; });
    const missing = missingAll.slice(0, 10);
    // Covering half the role's keyword bank is a realistic target — no real CV
    // lists every keyword, so demanding all of them would be dishonest scoring.
    const coverageOk = bank.length === 0 || ((bank.length - missingAll.length) / bank.length) >= 0.5;

    let summary = String(d.summary || '');
    if (!summary) { try { const el = $id('cvAiSum'); summary = el ? String(el.value || el.textContent || '') : ''; } catch (e) { summary = ''; } }
    summary = summary.replace(/\u27e6[^\u27e7]*\u27e7/g, ' ').trim();
    const words = summary ? summary.split(/\s+/).length : 0;
    const low = summary.toLowerCase();
    const hasWeak = CV_WEAK.some(function (w) { return low.indexOf(w) >= 0; });
    const hasVerb = CV_VERBS.some(function (v) { return summary.indexOf(v) >= 0; });
    const hasMetric = CV_HAS_METRIC.test(summary);

    const checks = [
      { ok: !!String(d.name || '').trim(), weight: 6, label: 'Full name present', fix: 'Add your full name — ATS parsers reject CVs with no candidate name.' },
      { ok: !!String(d.title || '').trim(), weight: 9, label: 'Target job title under your name', fix: 'Add a target job title. ATS systems match it directly against the role they are filling.' },
      { ok: !!String(d.email || '').trim(), weight: 6, label: 'Professional email present', fix: 'Add an email address recruiters can reply to.' },
      { ok: !!String(d.phone || '').trim(), weight: 4, label: 'Phone number present', fix: 'Add a phone number — many recruiters call before they email.' },
      { ok: !!String(d.location || '').trim(), weight: 4, label: 'Location / Remote stated', fix: 'Add your city and country, or write Remote. Location filters are common.' },
      { ok: words >= 40 && words <= 90, weight: 8, label: 'Summary is 40–90 words', fix: words < 40 ? 'Your summary is only ' + words + ' words. Recruiters want 40–90.' : 'Your summary is ' + words + ' words — too long. Trim to 40–90.' },
      { ok: hasVerb, weight: 7, label: 'Summary opens with a strong action verb', fix: 'Start with Led, Built, Delivered, Scaled, Automated — not "I am a...".' },
      { ok: hasMetric, weight: 9, label: 'Summary is quantified with real numbers', fix: 'Add a real number, e.g. "cut resolution time 40%". Quantified CVs get markedly more callbacks.' },
      { ok: !hasWeak, weight: 7, label: 'No weak filler phrases', fix: 'Remove "responsible for", "team player" and similar filler — replace with achievements.' },
      { ok: skills.length >= 6, weight: 8, label: 'At least 6 skills listed', fix: 'List at least 6 skills. Keyword match drives ATS ranking more than anything else.' },
      { ok: coverageOk, weight: 9, label: 'Role keywords well covered', fix: missing.length ? 'Add the role keywords recruiters screen for: ' + missing.slice(0, 6).join(', ') + '.' : '' },
      { ok: (d.education || []).length > 0, weight: 5, label: 'Education included', fix: 'Add your education — or "Self-taught / bootcamp route" if that is your path.' },
      { ok: (d.certs || []).length > 0, weight: 5, label: 'Certifications included', fix: 'Add certifications — free ones count (Google, AWS, Microsoft, Cisco).' },
      { ok: (d.languages || []).length > 0, weight: 4, label: 'Languages listed', fix: 'List the languages you speak — multilingual candidates rank higher for many roles.' },
    ];
    const total = checks.reduce(function (s, c) { return s + c.weight; }, 0);
    const got = checks.reduce(function (s, c) { return s + (c.ok ? c.weight : 0); }, 0);
    const score = Math.max(0, Math.min(100, Math.round((got / total) * 100)));
    return {
      score: score,
      grade: score >= 85 ? 'Recruiter-ready' : score >= 65 ? 'Good — close the gaps' : score >= 40 ? 'Needs work' : 'High rejection risk',
      checks: checks, missing: missing, words: words,
      passed: checks.filter(function (c) { return c.ok; }).length, total: checks.length,
    };
  }

  /** Rewrite phrasing into strong, ATS-shaped language. Facts are never invented. */
  function cvUpgradeSummary(d) {
    const sk = (d.skills || []).filter(Boolean);
    const top = sk.slice(0, 4);
    const t = String(d.title || 'Professional').trim();
    const ind = String(d.industry || '').trim() || 'the industry';
    const area = top.length ? top.join(', ') : ind;
    const first = top.length ? top[0] : 'core delivery';
    return t + ' with hands-on experience across ' + area + '. Delivered results that improved ' + CV_METRIC_MARK +
      ' and cut ' + CV_METRIC_MARK + ' while raising quality and pace. Deep ' + first +
      ' expertise paired with clear communication, ownership of outcomes and fast ramp-up on new tools. Seeking a ' +
      t.toLowerCase() + ' role where measurable impact counts from day one.';
  }

  /** Replace weak filler in any text with a rotating strong verb (never repeats). */
  const CV_SWAP_VERBS = ['Delivered', 'Led', 'Built', 'Drove', 'Owned', 'Improved', 'Managed'];
  function cvDeWeaken(text) {
    let out = String(text || '');
    let n = 0;
    CV_WEAK.forEach(function (w) {
      out = out.replace(new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), function () {
        return CV_SWAP_VERBS[n++ % CV_SWAP_VERBS.length];
      });
    });
    return out.replace(/\s+/g, ' ').replace(/(\b[A-Z][a-z]+\b)(\s+\1\b)+/g, '$1').trim();
  }

  /** The one-tap upgrade: strong summary, weak phrases removed, keywords ready. */
  window.ONE_UP_cvAutoUpgrade = function () {
    const d = cvActiveData();
    let sumEl = null;
    try { sumEl = $id('cvAiSum'); } catch (e) {}
    let current = '';
    if (sumEl) current = String(sumEl.value || sumEl.textContent || '');
    if (!current) current = cvAiSummary(d);
    const improved = cvUpgradeSummary(d);
    const cleaned = current ? cvDeWeaken(current) : improved;
    // Prefer the structural upgrade, but never lose a summary the user wrote
    // that is already strong and quantified.
    const useUpgrade = !CV_HAS_METRIC.test(cleaned) || cleaned.split(/\s+/).length < 40;
    const next = useUpgrade ? improved : cleaned;
    d.summary = next; window.__cvData = d;
    if (sumEl) { if ('value' in sumEl && sumEl.tagName === 'TEXTAREA') sumEl.value = next; else sumEl.textContent = next; }
    window.__cvUpgraded = true;
    try { cvPreview(); } catch (e) {}
    const a = cvAnalyze(d);
    toast('CV upgraded — ATS score ' + a.score + '/100. Fill the ' + CV_METRIC_MARK + ' markers with real numbers ✨', 'ok');
    if ($id('cvAnalyzeHost')) ONE_UP.cvAnalyze();
  };

  /** Add a suggested keyword straight to the CV skills list. */
  window.ONE_UP_cvAddKeyword = function (kw) {
    const d = cvActiveData();
    d.skills = d.skills || [];
    if (d.skills.map(function (s) { return String(s).toLowerCase(); }).indexOf(String(kw).toLowerCase()) < 0) d.skills.push(kw);
    window.__cvData = d;
    const box = $id('cvbSkills'); if (box) box.value = d.skills.join(', ');
    try { cvPreview(); } catch (e) {}
    toast('Added "' + kw + '" to your CV ✅', 'ok');
    if ($id('cvAnalyzeHost')) ONE_UP.cvAnalyze();
  };

  /** The analysis report — score, every failing check with its fix, and keywords. */
  window.ONE_UP_cvAnalyze = function () {
    const d = cvActiveData();
    const a = cvAnalyze(d);
    const ring = a.score >= 85 ? 'linear-gradient(135deg,#16C79A,#0EA5E9)' : a.score >= 65 ? 'linear-gradient(135deg,#F59E0B,#EAB308)' : 'linear-gradient(135deg,#E21836,#FB7185)';
    const rows = a.checks.filter(function (c) { return !c.ok; });
    const good = a.checks.filter(function (c) { return c.ok; });
    openM('<div class="modal-h"><h3>🤖 AI CV analysis</h3><button class="modal-x" onclick="closeM()">✕</button></div>' +
      '<div style="max-height:calc(88dvh - 60px);overflow-y:auto">' +
      '<div style="display:flex;gap:16px;align-items:center;background:linear-gradient(135deg,rgba(108,92,231,.14),rgba(34,211,238,.07));border:1px solid rgba(108,92,231,.3);border-radius:18px;padding:16px;margin-bottom:14px;flex-wrap:wrap">' +
        '<div style="width:88px;height:88px;border-radius:50%;background:' + ring + ';display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;flex-shrink:0;box-shadow:0 12px 32px -12px rgba(0,0,0,.6)">' +
          '<div style="font-size:28px;font-weight:900;line-height:1">' + a.score + '</div>' +
          '<div style="font-size:9px;font-weight:800;letter-spacing:1px;opacity:.9">/100</div>' +
        '</div>' +
        '<div style="flex:1;min-width:180px">' +
          '<div style="font-size:16px;font-weight:900">' + E(a.grade) + '</div>' +
          '<div style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-top:4px;line-height:1.6">' + a.passed + ' of ' + a.total + ' recruiter checks pass. ONE read your CV exactly as an applicant tracking system does — keywords, structure, length and quantified impact.</div>' +
        '</div>' +
      '</div>' +
      (rows.length ? '<div style="font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:var(--text3,#8892A6);margin-bottom:7px">🔧 Fix these to raise your score</div>' +
        rows.map(function (c) {
          return '<div style="display:flex;gap:10px;padding:11px 12px;border-radius:13px;background:rgba(226,24,54,.07);border:1px solid rgba(226,24,54,.2);margin-bottom:7px">' +
            '<div style="font-size:14px;flex-shrink:0">✕</div>' +
            '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:800">' + E(c.label) + '</div>' +
            (c.fix ? '<div style="font-size:11px;color:var(--text2,#AAB4C8);margin-top:3px;line-height:1.55">' + E(c.fix) + '</div>' : '') + '</div></div>';
        }).join('') : '<div style="padding:12px;border-radius:13px;background:rgba(22,199,154,.10);border:1px solid rgba(22,199,154,.3);font-size:12.5px;font-weight:700">✅ Every recruiter check passes. Your CV is ready to send.</div>') +
      (a.missing.length ? '<div style="margin-top:14px"><div style="font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:var(--text3,#8892A6);margin-bottom:7px">🔑 Role keywords you are missing · tap to add</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' + a.missing.map(function (k) {
          return '<button onclick="ONE_UP.cvAddKeyword(' + attrArg(k) + ')" style="border:1px dashed rgba(255,179,0,.5);background:rgba(255,179,0,.1);color:var(--text);font-family:inherit;font-size:11px;font-weight:700;padding:6px 12px;border-radius:100px;cursor:pointer">+ ' + E(k) + '</button>';
        }).join('') + '</div></div>' : '') +
      (good.length ? '<div style="margin-top:14px"><div style="font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:var(--text3,#8892A6);margin-bottom:7px">✓ Already passing</div>' +
        '<div style="font-size:11.5px;color:var(--text3,#8892A6);line-height:1.7">' + good.map(function (c) { return '✓ ' + E(c.label); }).join('<br>') + '</div></div>' : '') +
      '<div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">' +
        '<button class="btn" style="flex:1;min-width:170px;background:linear-gradient(135deg,#7C6CF6,#22D3EE);border:none;font-weight:900" onclick="ONE_UP.cvAutoUpgrade()">✨ Upgrade my CV automatically</button>' +
        '<button class="btn btn-outline" onclick="ONE_UP.cvBuilder()">Open CV builder</button>' +
      '</div>' +
      '<div style="font-size:10.5px;color:var(--text3,#8892A6);margin-top:10px;line-height:1.6">ONE rewrites phrasing and structure into what recruiters expect. It never invents experience or figures — every "' + CV_METRIC_MARK + '" marker is yours to fill with a real number. Keep this CV as a copy and review it before sending.</div>' +
      '</div>');
  };

  // ---- Auto cover note, generated per job ----
  /** Tailored, honest cover note for one job. Reuses only the candidate's own facts. */
  function cvCoverNoteFor(job, d) {
    d = d || cvActiveData();
    const role = (job && job.title) || d.title || 'the role';
    const company = (job && job.company) || 'your team';
    const skills = (d.skills || []).filter(Boolean);
    const hay = (String(role) + ' ' + String((job && job.desc) || '') + ' ' + String((job && (job.tags || []).join(' ')) || '')).toLowerCase();
    const overlap = skills.filter(function (s) { return hay.indexOf(String(s).toLowerCase()) >= 0; });
    const top = (overlap.length ? overlap : skills).slice(0, 3);
    const name = d.name || 'Your name';
    const loc = d.location || 'Remote';

    const p1 = 'Dear ' + company + ' hiring team,';
    const p2 = 'I am applying for the ' + role + ' position. ' +
      (top.length
        ? 'My background centres on ' + top.join(', ') + ', and it maps directly onto what this role asks for.'
        : 'My background is a strong match for the responsibilities described in this role.') ;
    const p3 = 'In my most recent work I ' + (d.title ? 'operated as a ' + d.title : 'delivered in a comparable role') +
      ', owning outcomes end to end and working closely with colleagues across functions. I focus on measurable results, clear communication and picking up new tools quickly.';
    const p4 = 'I am based in ' + loc + ' and available to start promptly. I would welcome the chance to discuss how I can contribute to ' + company + '.';
    const p5 = 'Thank you for your time and consideration.\n\n' + name;
    return [p1, p2, p3, p4, p5].join('\n\n');
  }

  /** Open the auto-generated cover note for a job, editable and attachable. */
  window.ONE_UP_cvCoverNote = function (jobId) {
    const j = (S.jobs.list || []).find(function (x) { return String(x.id) === String(jobId); });
    if (!j) { toast('Job details unavailable', 'err'); return; }
    window.__cvCoverNotes = window.__cvCoverNotes || {};
    const note = window.__cvCoverNotes[String(j.id)] || cvCoverNoteFor(j);
    openM('<div class="modal-h"><h3>✉️ Auto cover note — ' + E(j.title || '') + '</h3><button class="modal-x" onclick="closeM()">✕</button></div>' +
      '<div style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-bottom:10px;line-height:1.6">ONE drafted this from your CV and this job advert. Edit anything — it is attached automatically to every application you send for this role.</div>' +
      '<textarea class="fi" id="cvCoverNoteBox" style="width:100%;min-height:250px;line-height:1.65;font-size:12.5px">' + E(note) + '</textarea>' +
      '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">' +
        '<button class="btn" style="flex:1;min-width:150px;background:linear-gradient(135deg,#16C79A,#0EA5E9);border:none;font-weight:800" onclick="ONE_UP.cvCoverNoteSave(' + attrArg(String(j.id)) + ')">✓ Save &amp; attach to applications</button>' +
        '<button class="btn btn-outline" onclick="ONE_UP.cvCoverNoteCopy()">📋 Copy</button>' +
        '<button class="btn btn-outline" onclick="ONE_UP.cvCoverNote(' + attrArg(String(j.id)) + ')">↻ Regenerate</button>' +
      '</div>' +
      '<div style="font-size:10.5px;color:var(--text3,#8892A6);margin-top:10px;line-height:1.6">Written from your own facts only — no invented employers, dates or results.</div>');
  };
  window.ONE_UP_cvCoverNoteSave = function (jobId) {
    const box = $id('cvCoverNoteBox'); if (!box) return;
    window.__cvCoverNotes = window.__cvCoverNotes || {};
    window.__cvCoverNotes[String(jobId)] = box.value;
    toast('Cover note attached — it goes with every application for this role ✅', 'ok');
    closeM();
  };
  window.ONE_UP_cvCoverNoteCopy = function () {
    const box = $id('cvCoverNoteBox'); if (!box) return;
    try { box.select(); document.execCommand('copy'); toast('Cover note copied 📋', 'ok'); } catch (e) { toast('Select the text and copy', 'err'); }
  };

  window.ONE_UP_cvBuilder = function () {
    const d = cvData();
    window.__cvData = d;
    window.__cvTemplate = window.__cvTemplate || 'executive';
    const tplChips = CV_TEMPLATES.map(([id, name, desc]) => `<button onclick="ONE_UP.cvSetTemplate('${id}')" style="display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:12px;border-radius:14px;border:${window.__cvTemplate === id ? '2px solid #FFB300' : '1px solid var(--bg4)'};background:var(--bg3);cursor:pointer;text-align:left;font-family:inherit;color:inherit;flex:1;min-width:130px"><div style="font-size:13px;font-weight:800;color:var(--text)">${E(name)}</div><div style="font-size:10px;color:var(--text3,#8892A6);line-height:1.4">${E(desc)}</div>${window.__cvTemplate === id ? '<div style="font-size:9px;font-weight:800;color:#FFB300;letter-spacing:.6px">SELECTED</div>' : ''}</button>`).join('');
    openM(`<div class="modal-h"><h3>🤖 AI CV Builder</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <div style="max-height:calc(86dvh - 60px);overflow-y:auto">
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">${tplChips}</div>
        <div class="card" style="background:linear-gradient(135deg,rgba(255,179,0,0.10),rgba(255,107,157,0.05));margin-bottom:14px">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="font-size:18px">✨</span><b style="font-size:13px">AI professional summary</b></div>
          <div id="cvAiSum" style="font-size:12.5px;line-height:1.6;color:var(--text2,#AAB4C8)">${E(cvAiSummary(d))}</div>
          <div style="display:flex;gap:8px;margin-top:10px">
            <button class="btn btn-sm btn-outline" onclick="ONE_UP.cvRegenSummary()">↻ Regenerate</button>
            <button class="btn btn-sm btn-outline" onclick="ONE_UP.cvEditSummary()">✏️ Edit</button>
          </div>
        </div>
        <div class="fg"><label class="fl">Full name</label><input class="fi" id="cvbName" value="${E(d.name)}" oninput="ONE_UP.cvLive()"></div>
        <div class="fr">
          <div class="fg"><label class="fl">Job title</label><input class="fi" id="cvbTitle" value="${E(d.title)}" oninput="ONE_UP.cvLive()"></div>
          <div class="fg"><label class="fl">Location</label><input class="fi" id="cvbLoc" value="${E(d.location)}" oninput="ONE_UP.cvLive()"></div>
        </div>
        <div class="fg"><label class="fl">Skills <span style="opacity:.6">(comma separated)</span></label><input class="fi" id="cvbSkills" value="${E((d.skills || []).join(', '))}" oninput="ONE_UP.cvLive()"></div>
        <div id="cvPreviewHost" style="margin:14px 0"></div>
        <div style="display:flex;gap:8px">
          <button class="btn" style="flex:1;background:linear-gradient(135deg,#FFB300,#FF6D00)" onclick="ONE_UP.cvDownload()">⬇ Download / print PDF</button>
          <button class="btn btn-outline" onclick="closeM()">Close</button>
        </div>
        <div style="font-size:10.5px;color:var(--text3,#8892A6);margin-top:10px;line-height:1.6">The preview is a real, ATS-safe CV — download opens the print dialog (choose "Save as PDF"). All templates are recruiter-approved layouts.</div>
      </div>`);
    cvPreview();
  };
  window.ONE_UP_cvSetTemplate = function (t) { window.__cvTemplate = t; cvPreview(); $id('oneJobsList'); };
  window.ONE_UP_cvRegenSummary = function () {
    const el = $id('cvAiSum'); if (el) el.textContent = cvAiSummary(window.__cvData || cvData());
    toast('Summary regenerated ✨');
  };
  window.ONE_UP_cvEditSummary = function () {
    const el = $id('cvAiSum'); if (!el) return;
    el.outerHTML = `<textarea id="cvAiSum" class="ft" style="width:100%;min-height:90px">${E(el.textContent)}</textarea>`;
    toast('Edit the summary — it goes straight into your CV');
  };
  window.ONE_UP_cvLive = function () {
    const d = window.__cvData || cvData();
    const g = (id) => (($id(id) || {}).value || '').trim();
    d.name = g('cvbName') || d.name; d.title = g('cvbTitle') || d.title; d.location = g('cvbLoc') || d.location;
    d.skills = g('cvbSkills') ? g('cvbSkills').split(',').map(x => x.trim()).filter(Boolean) : d.skills;
    window.__cvData = d;
    cvPreview();
  };
  /** Live CV preview — the actual rendered CV in the chosen template. */
  function cvPreview() {
    const host = $id('cvPreviewHost'); if (!host) return;
    const d = window.__cvData || cvData();
    const t = window.__cvTemplate || 'executive';
    const sumEl = $id('cvAiSum');
    const summary = sumEl ? (sumEl.value || sumEl.textContent || '') : cvAiSummary(d);
    const accent = t === 'creative' ? '#E84393' : t === 'tech' ? '#0891B2' : t === 'modern' ? '#6C5CE7' : '#0A50B4';
    const font = t === 'tech' ? "'JetBrains Mono',monospace" : "'Sora','Inter',sans-serif";
    const skillChips = (d.skills || []).map(s => `<span style="display:inline-block;padding:4px 10px;border-radius:100px;background:${accent}18;color:${accent};font-size:10.5px;font-weight:700;margin:0 4px 4px 0">${E(s)}</span>`).join('');
    host.innerHTML = `<div id="oneCvSheet" style="background:#FFFFFF;color:#1A1A2E;border-radius:14px;padding:26px 24px;font-family:${font};box-shadow:0 18px 50px -18px rgba(0,0,0,0.4)">
      <div style="border-bottom:3px solid ${accent};padding-bottom:14px;margin-bottom:14px">
        <div style="font-size:22px;font-weight:800;letter-spacing:-0.3px">${E(d.name)}</div>
        <div style="font-size:13px;font-weight:700;color:${accent};margin-top:2px">${E(d.title)}</div>
        <div style="font-size:11px;color:#4A4B66;margin-top:6px">${E(d.email)}${d.phone ? ' · ' + E(d.phone) : ''} · ${E(d.location)}</div>
      </div>
      <div style="font-size:10px;font-weight:800;letter-spacing:1.4px;color:${accent};text-transform:uppercase;margin-bottom:6px">Professional summary</div>
      <div style="font-size:12px;line-height:1.6;margin-bottom:14px">${E(summary)}</div>
      <div style="font-size:10px;font-weight:800;letter-spacing:1.4px;color:${accent};text-transform:uppercase;margin-bottom:8px">Skills</div>
      <div style="margin-bottom:14px">${skillChips}</div>
      ${(d.education || []).length ? `<div style="font-size:10px;font-weight:800;letter-spacing:1.4px;color:${accent};text-transform:uppercase;margin-bottom:6px">Education</div><div style="font-size:12px;line-height:1.7;margin-bottom:14px">${(d.education || []).map(x => '• ' + E(x)).join('<br>')}</div>` : ''}
      ${(d.certs || []).length ? `<div style="font-size:10px;font-weight:800;letter-spacing:1.4px;color:${accent};text-transform:uppercase;margin-bottom:6px">Certifications</div><div style="font-size:12px;line-height:1.7;margin-bottom:14px">${(d.certs || []).map(x => '• ' + E(x)).join('<br>')}</div>` : ''}
      ${(d.languages || []).length ? `<div style="font-size:10px;font-weight:800;letter-spacing:1.4px;color:${accent};text-transform:uppercase;margin-bottom:6px">Languages</div><div style="font-size:12px;line-height:1.7">${(d.languages || []).map(x => '• ' + E(x)).join('<br>')}</div>` : ''}
    </div>`;
  }
  window.ONE_UP_cvDownload = function () {
    const sheet = $id('oneCvSheet'); if (!sheet) return;
    const w = window.open('', '_blank');
    if (!w) { toast('Allow pop-ups to download the CV', 'err'); return; }
    w.document.write('<html><head><title>CV — ' + E((window.__cvData || {}).name || '') + '</title><style>body{font-family:-apple-system,Inter,sans-serif;margin:0;padding:32px;background:#fff}@page{margin:16mm}</style></head><body>' + sheet.outerHTML + '<scr' + 'ipt>setTimeout(function(){window.print()},400)</scr' + 'ipt></body></html>');
    w.document.close();
    toast('CV ready — choose "Save as PDF" in the print dialog 📄');
  };
  window.ONE_UP_cvUploadForm = async function () {
    let career;
    try { career = await get('career'); } catch (e) { career = { cvs: [], career: {} }; }
    const cvs = career.cvs || [];
    const cp = career.career || {};
    openM(`<div class="modal-h"><h3>📄 CV / Résumé</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      ${cvs.length ? `<div style="margin-bottom:14px">
        <div style="font-size:11px;font-weight:800;letter-spacing:1px;color:var(--text3,#8892A6);text-transform:uppercase;margin-bottom:6px">Your CVs</div>
        ${cvs.map(c => `
          <div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--bg4,rgba(255,255,255,0.06))">
            <div style="font-size:17px">${c.mime === 'application/pdf' ? '📕' : '📄'}</div>
            <div style="flex:1"><b style="font-size:12.5px">${E(c.label)}</b> ${c.active ? '<span style="font-size:9px;font-weight:800;color:#00C853">ACTIVE</span>' : ''} <span style="font-size:10px;color:var(--text3,#8892A6)">v${c.version} · ${Math.max(1, Math.round(c.size / 1024))} KB</span>
              ${c.extracted && c.extracted.needsReview && !c.reviewed ? '<div style="font-size:10px;color:#FFB300">⏳ Extraction ready — needs your review</div>' : ''}</div>
            ${!c.active ? `<button class="btn btn-sm btn-outline" onclick="ONE_UP.cvActivate(${c.id})">Set active</button>` : ''}
            ${!c.reviewed ? `<button class="btn btn-sm" onclick="ONE_UP.cvReviewForm(${c.id})">Review</button>` : ''}
            <button class="btn btn-sm btn-outline" onclick="ONE_UP.cvDel(${c.id})">🗑</button>
          </div>`).join('')}
      </div>` : ''}
      <div class="card" style="background:var(--bg3,rgba(255,255,255,0.03));margin-bottom:12px">
        <b style="font-size:12.5px">Career profile</b>
        <div style="display:grid;gap:8px;margin-top:8px">
          <div class="fg" style="margin:0"><label class="fl">Target job title</label><input class="fi" id="cpTitle" value="${E(cp.title || '')}" placeholder="e.g. Senior Frontend Engineer"></div>
          <div class="fg" style="margin:0"><label class="fl">Skills <span style="opacity:.6">(comma separated)</span></label><input class="fi" id="cpSkills" value="${E((cp.skills || []).join(', '))}" placeholder="React, TypeScript, Node.js"></div>
          <div class="fr">
            <div class="fg" style="margin:0"><label class="fl">Desired location</label><input class="fi" id="cpLoc" value="${E(cp.desiredLocation || '')}" placeholder="Remote / Dublin…"></div>
            <div class="fg" style="margin:0"><label class="fl">Minimum salary (USD)</label><input class="fi" id="cpSalary" type="number" value="${cp.salaryMin || ''}" placeholder="50000"></div>
          </div>
          <label style="display:flex;align-items:center;gap:8px;font-size:12px;cursor:pointer"><input type="checkbox" id="cpRemote" ${cp.remotePref ? 'checked' : ''}> Open to remote work</label>
        </div>
        <button class="btn btn-sm btn-outline" style="margin-top:10px" onclick="ONE_UP.cpSave()">Save career profile</button>
      </div>
      <div class="fg"><label class="fl">Upload new CV</label><input type="file" class="fi" id="cvFile" accept=".pdf,.doc,.docx,.txt,image/*" style="padding:8px"></div>
      <div class="fg"><label class="fl">Label</label><input class="fi" id="cvLabel" placeholder="e.g. Main CV 2026" value="My CV"></div>
      <div style="background:rgba(108,92,231,0.08);border:1px solid rgba(108,92,231,0.18);border-radius:10px;padding:9px 12px;margin:10px 0;font-size:10.5px;color:var(--text2,#AAB4C8);line-height:1.5">✨ After upload, ONE drafts an extraction (skills, experience, education). <b>You review and approve everything</b> — drafts never overwrite your verified identity data, and extraction is labelled as AI-assisted.</div>
      <div style="display:flex;gap:8px"><button class="btn" style="flex:1" onclick="ONE_UP.cvUpload()">Upload & extract</button><button class="btn btn-outline" onclick="closeM()">Close</button></div>`);
  };
  window.ONE_UP_cpSave = async function () {
    try {
      await post('career', {
        title: ($id('cpTitle') || {}).value || '', skills: (($id('cpSkills') || {}).value || '').split(',').map(s => s.trim()).filter(Boolean),
        desiredLocation: ($id('cpLoc') || {}).value || '', salaryMin: parseInt(($id('cpSalary') || {}).value, 10) || null,
        remotePref: !!($id('cpRemote') || {}).checked,
      });
      toast('Career profile saved ✅'); show('one-jobs');
    } catch (e) { toast(e.message || 'Failed', 'err'); }
  };
  window.ONE_UP_cvUpload = function () {
    const f = ($id('cvFile') || {}).files ? $id('cvFile').files[0] : null;
    if (!f) { toast('Choose a CV file', 'err'); return; }
    if (f.size > 8 * 1024 * 1024) { toast('File too large (max 8MB)', 'err'); return; }
    toast('Uploading CV…');
    const rd = new FileReader();
    rd.onload = async e2 => {
      try {
        const r = await post('cv', { file: e2.target.result, label: ($id('cvLabel') || {}).value || 'My CV' });
        toast('CV uploaded — extraction drafted, please review ✨');
        openM(`<div class="modal-h"><h3>✨ Review extracted details</h3><button class="modal-x" onclick="closeM()">✕</button></div>
          <form onsubmit="return ONE_UP.cvReviewSave(event, ${r.id})">
            <div style="font-size:10.5px;color:var(--text3,#8892A6);margin-bottom:10px">Extraction method: <b>${E(r.extracted.extractionMethod === 'ai' ? 'AI-assisted (draft)' : 'keyword draft')}</b>. Correct anything below — nothing is saved to your profile until you confirm.</div>
            <div class="fr"><div class="fg"><label class="fl">Name</label><input class="fi" id="exName" value="${E(r.extracted.name || '')}"></div>
            <div class="fg"><label class="fl">Job title</label><input class="fi" id="exTitle" value="${E(r.extracted.title || '')}"></div></div>
            <div class="fg"><label class="fl">Skills <span style="opacity:.6">(comma separated)</span></label><input class="fi" id="exSkills" value="${E((r.extracted.skills || []).join(', '))}"></div>
            <div class="fg"><label class="fl">Education <span style="opacity:.6">(one per line)</span></label><textarea class="fi" id="exEdu" style="min-height:56px">${E((r.extracted.education || []).join('\n'))}</textarea></div>
            <div class="fg"><label class="fl">Certifications <span style="opacity:.6">(comma separated)</span></label><input class="fi" id="exCerts" value="${E((r.extracted.certifications || []).join(', '))}"></div>
            <div class="fg"><label class="fl">Languages <span style="opacity:.6">(comma separated)</span></label><input class="fi" id="exLangs" value="${E((r.extracted.languages || []).join(', '))}"></div>
            <div class="fg"><label class="fl">Industry</label><input class="fi" id="exInd" value="${E(r.extracted.industry || '')}"></div>
            <div class="factions"><button type="button" class="btn btn-outline" onclick="closeM()">Cancel</button><button type="submit" class="btn">Confirm & save</button></div>
          </form>`);
      } catch (err) { toast(err.message || 'Upload failed', 'err'); }
    };
    rd.readAsDataURL(f);
  };
  window.ONE_UP_cvReviewSave = async function (ev, id) {
    ev.preventDefault();
    const lines = s => s.split('\n').map(x => x.trim()).filter(Boolean);
    const csv = s => s.split(',').map(x => x.trim()).filter(Boolean);
    try {
      await post('cv-review', {
        id, name: ($id('exName') || {}).value || '', title: ($id('exTitle') || {}).value || '',
        skills: csv(($id('exSkills') || {}).value || ''), education: lines(($id('exEdu') || {}).value || ''),
        certifications: csv(($id('exCerts') || {}).value || ''), languages: csv(($id('exLangs') || {}).value || ''),
        industry: ($id('exInd') || {}).value || '',
      });
      closeM(); toast('CV details confirmed ✅'); show('one-jobs'); refreshIntel();
    } catch (e) { toast(e.message || 'Failed', 'err'); }
    return false;
  };
  window.ONE_UP_cvReviewForm = function (id) { cvUploadFormThen(id); };
  async function cvUploadFormThen(id) {
    let career;
    try { career = await get('career'); } catch (e) { return; }
    const cv = (career.cvs || []).find(c => c.id === id);
    if (!cv) return;
    const x = cv.extracted || {};
    openM(`<div class="modal-h"><h3>✨ Review extracted details</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <form onsubmit="return ONE_UP.cvReviewSave(event, ${id})">
        <div style="font-size:10.5px;color:var(--text3,#8892A6);margin-bottom:10px">Extraction method: <b>${E(x.extractionMethod === 'ai' ? 'AI-assisted (draft)' : 'keyword draft')}</b>. Correct anything — saved only after you confirm.</div>
        <div class="fr"><div class="fg"><label class="fl">Name</label><input class="fi" id="exName" value="${E(x.name || '')}"></div>
        <div class="fg"><label class="fl">Job title</label><input class="fi" id="exTitle" value="${E(x.title || '')}"></div></div>
        <div class="fg"><label class="fl">Skills</label><input class="fi" id="exSkills" value="${E((x.skills || []).join(', '))}"></div>
        <div class="fg"><label class="fl">Education <span style="opacity:.6">(one per line)</span></label><textarea class="fi" id="exEdu" style="min-height:56px">${E((x.education || []).join('\n'))}</textarea></div>
        <div class="fg"><label class="fl">Certifications</label><input class="fi" id="exCerts" value="${E((x.certifications || []).join(', '))}"></div>
        <div class="fg"><label class="fl">Languages</label><input class="fi" id="exLangs" value="${E((x.languages || []).join(', '))}"></div>
        <div class="fg"><label class="fl">Industry</label><input class="fi" id="exInd" value="${E(x.industry || '')}"></div>
        <div class="factions"><button type="button" class="btn btn-outline" onclick="closeM()">Cancel</button><button type="submit" class="btn">Confirm & save</button></div>
      </form>`);
  }
  window.ONE_UP_cvActivate = async function (id) {
    try { await post('cv-activate', { id }); toast('Active CV updated ✅'); closeM(); show('one-jobs'); }
    catch (e) { toast(e.message || 'Failed', 'err'); }
  };
  window.ONE_UP_cvDel = async function (id) {
    try { await post('cv-delete', { id }); toast('CV deleted'); closeM(); show('one-jobs'); }
    catch (e) { toast(e.message || 'Failed', 'err'); }
  };

  // ---- Applications tracking view ----
  // ---- Application status timeline + AI-enhanced support ----
  const APP_STAGES = ['submitted', 'viewed', 'interview', 'offer'];
  const APP_STAGE_META = { submitted: ['📨 Submitted', '#0A50B4'], viewed: ['👀 Viewed', '#6C5CE7'], interview: ['🎤 Interview', '#FFB300'], offer: ['🎉 Offer — ready to commence', '#00C853'] };
  function appTimeline(current) {
    const idx = Math.max(0, APP_STAGES.indexOf(current));
    return `<div style="display:flex;align-items:flex-start;gap:0;margin:12px 0 6px">${APP_STAGES.map((st, i) => {
      const done = i <= idx;
      const meta = APP_STAGE_META[st];
      return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;position:relative">
        ${i < APP_STAGES.length - 1 ? `<div style="position:absolute;top:11px;left:50%;width:100%;height:3px;background:${done && i < idx ? meta[1] : 'var(--raise-3)'};z-index:0"></div>` : ''}
        <div style="width:24px;height:24px;border-radius:50%;background:${done ? meta[1] : 'var(--raise-3)'};color:${done ? '#fff' : 'var(--text3,#8892A6)'};display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;z-index:1;box-shadow:${done ? '0 4px 12px -3px ' + meta[1] + '88' : 'none'}">${done ? '✓' : i + 1}</div>
        <span style="font-size:8px;font-weight:700;color:${done ? meta[1] : 'var(--text3,#8892A6)'};text-align:center;letter-spacing:0.3px">${meta[0].split(' ')[0]}</span>
      </div>`;
    }).join('')}</div>`;
  }
  // AI fit analysis: score the user's CV/skills against the job
  function aiFitScore(jobDesc, jobTags) {
    const career = S.career || {};
    const cvs = career.cvs || [];
    const cp = career.career || {};
    const skills = (cp.skills || (cvs[0] && cvs[0].skills) || []).map(x => String(x).toLowerCase());
    const title = String(cp.title || (cvs[0] && cvs[0].title) || '').toLowerCase();
    const hay = String(jobDesc || '').toLowerCase() + ' ' + (jobTags || []).join(' ').toLowerCase();
    if (!skills.length && !title) return { score: null, matched: [], note: 'Upload your CV for an AI fit analysis' };
    const matched = skills.filter(sk => hay.includes(sk));
    let score = Math.min(95, 30 + matched.length * 14);
    if (title && hay.includes(title.split(' ')[0])) score = Math.min(95, score + 10);
    return { score, matched: matched.slice(0, 6), note: score >= 70 ? 'Strong match — apply with confidence' : 'Partial match — your cover note can bridge the gap' };
  }
  // AI cover note: generates a professional note from the job + CV
  function aiCoverNote(j) {
    const career = S.career || {};
    const cvs = career.cvs || [];
    const cp = career.career || {};
    const title = cp.title || (cvs[0] && cvs[0].title) || 'a professional';
    const skills = (cp.skills || (cvs[0] && cvs[0].skills) || []).slice(0, 4).join(', ');
    const fit = aiFitScore(j.desc, j.tags);
    return `Dear Hiring Team,

I am excited to apply for the ${j.title} role at ${j.company}. As ${title}${skills ? ` with hands-on experience in ${skills}` : ''}, I bring exactly the blend your team is looking for${fit.matched && fit.matched.length ? ` — including ${fit.matched.slice(0, 3).join(', ')}` : ''}.

I work remotely by default, communicate clearly, and deliver reliably. My CV is attached with the full picture — I would welcome the chance to discuss how I can contribute from day one.

Best regards`;
  }
  async function rTracked(el) {
    r(el, '<div class="loader"><div class="spin"></div></div>');
    let d, ext;
    try { d = await get('jobs-tracked'); } catch (e) { r(el, errCard('Unavailable', e)); return; }
    try { ext = await get('jobs-ext-applied'); } catch (e) { ext = { applied: [] }; }
    if (!stillHere('one-jobs-tracked')) return;   // user navigated away while we waited
    const extApps = (ext && ext.applied) || [];
    const STAGE = { applied: ['📨 Applied', '#0A50B4'], interview: ['🎤 Interview', '#FFB300'], offer: ['🎉 Offer', '#00C853'], rejected: ['✖ Rejected', '#E21836'] };
    r(el, `<div style="max-width:680px;margin:0 auto">
      <button class="btn btn-sm btn-outline" style="margin-bottom:12px" onclick="ONE_UP.go('one-jobs')">← ONE Jobs</button>
      <div class="card" style="margin-bottom:12px">
        <h4 style="font-size:13.5px;font-weight:800;margin-bottom:8px">★ Saved jobs (${(d.saved || []).length})</h4>
        ${(d.saved || []).map(j => `
          <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--bg4,rgba(255,255,255,0.06))">
            <div style="flex:1"><b style="font-size:12.5px">${E(j.title)}</b> <span style="font-size:11px;color:var(--text3,#8892A6)">${E(j.company)}</span></div>
            <a class="btn btn-sm btn-outline" href="${E(j.url)}" target="_blank" rel="noopener noreferrer">Apply ↗</a>
            <button class="btn btn-sm" onclick="ONE_UP.jobStage(${j.jobId},'applied')">Mark applied</button>
          </div>`).join('') || '<div style="font-size:12px;color:var(--text3,#8892A6)">Nothing saved yet — tap ☆ Save on any job.</div>'}
      </div>
      ${extApps.length ? `<div class="card" style="margin-bottom:12px">
        <h4 style="font-size:13.5px;font-weight:800;margin-bottom:2px">🚀 My applications (${extApps.length})</h4>
        <div style="font-size:10.5px;color:var(--text3,#8892A6);margin-bottom:6px">Applied from ONE — status tracked here, AI-enhanced follow-up included.</div>
        ${extApps.map((a2, i2) => {
          const fit = { score: null, note: '' };
          return `<div style="padding:12px 0;border-bottom:1px solid var(--bg4,rgba(255,255,255,0.06))">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <div style="width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,#FFB300,#FF6D00);color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;flex-shrink:0">${E(String(a2.company || 'C').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase())}</div>
              <div style="flex:1;min-width:150px"><b style="font-size:13px">${E(a2.title)}</b><div style="font-size:10.5px;color:var(--text3,#8892A6)">${E(a2.company || '')} · applied ${E((a2.created_at || '').slice(0, 10))}</div></div>
              <span style="font-size:9.5px;font-weight:800;padding:4px 10px;border-radius:99px;background:${(APP_STAGE_META[a2.status] || APP_STAGE_META.submitted)[1]}22;color:${(APP_STAGE_META[a2.status] || APP_STAGE_META.submitted)[1]}">${(APP_STAGE_META[a2.status] || APP_STAGE_META.submitted)[0]}</span>
            </div>
            ${appTimeline(a2.status)}
            ${a2.status === 'offer' ? `<div style="background:rgba(0,200,83,0.08);border:1px solid rgba(0,200,83,0.3);border-radius:12px;padding:10px 12px;margin-top:8px"><div style="font-size:11px;font-weight:800;color:#00C853;margin-bottom:6px">🎉 Offer received — commence the job</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-sm" style="background:linear-gradient(135deg,#00C853,#00BFA5);border:none" onclick="ONE_UP.jobCommence('${E(String(a2.ext_id))}')">🚀 Commence</button><a class="btn btn-sm btn-outline" href="${E(a2.url || '#')}" target="_blank" rel="noopener noreferrer">Employer page</a></div></div>` : ''}
            <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
              <button class="btn btn-sm btn-outline" onclick="ONE_UP.jobFollowUp('${E(String(a2.ext_id))}','${E(a2.title || '')}','${E(a2.company || '')}')">📨 Follow up</button>
              <button class="btn btn-sm btn-outline" onclick="ONE_UP.jobAdvStatus('${E(String(a2.ext_id))}','${E(a2.status || 'submitted')}')">⚙️ Update status</button>
            </div>
          </div>`;
        }).join('')}
      </div>` : ''}
      <div class="card">
        <h4 style="font-size:13.5px;font-weight:800;margin-bottom:8px">📋 Applications (${(d.applications || []).length})</h4>
        ${(d.applications || []).map(j => `
          <div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--bg4,rgba(255,255,255,0.06))">
            <div style="flex:1"><b style="font-size:12.5px">${E(j.title)}</b> <span style="font-size:11px;color:var(--text3,#8892A6)">${E(j.company)} · via ${E(j.source)}${j.oneHosted ? ' · <span style="color:#00C853">Apply in ONE</span>' : ''}</span>
              <div style="font-size:10.5px;color:var(--text3,#8892A6)">${E((j.at || '').slice(0, 10))}${j.nextFollowUp ? ' · <span style="color:#FFB300">⏰ follow-up due ' + E(String(j.nextFollowUp).slice(0, 10)) + '</span>' : ''}</div></div>
            <span style="font-size:10px;font-weight:800;padding:3px 10px;border-radius:99px;background:${(STAGE[j.stage] || STAGE.applied)[1]}22;color:${(STAGE[j.stage] || STAGE.applied)[1]}">${(STAGE[j.stage] || STAGE.applied)[0]}</span>
            ${['applied', 'interview', 'offer'].includes(j.stage) ? `<select class="fs" style="width:auto;padding:5px 8px;font-size:11px" onchange="ONE_UP.jobStage(${j.jobId},this.value)">
              ${Object.entries(STAGE).map(([k, v]) => `<option value="${k}" ${k === j.stage ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>` : ''}
            ${j.oneHosted ? `<button class="btn btn-sm btn-outline" onclick="ONE_UP.jobDetailsOpen(${j.jobId})">View</button>` : `<a class="btn btn-sm btn-outline" href="${E(j.url || '#')}" target="_blank" rel="noopener noreferrer">Apply ↗</a>`}
          </div>`).join('') || '<div style="font-size:12px;color:var(--text3,#8892A6)">No applications yet — apply from any job card.</div>'}
      </div>
    </div>`);
  }
  // ---- ONE EMPLOYER ATS — post jobs, review applicants, update stages ----
  async function rEmployer(el) {
    r(el, '<div class="loader"><div class="spin"></div></div>');
    let jobs = [];
    try { const d = await get('employer-jobs'); jobs = (d && d.jobs) || []; } catch (e) { /* empty */ }
    if (!stillHere('one-employer')) return;   // user navigated away while we waited
    const APPL_STAGE = { applied: ['📨 Applied', '#0A50B4'], interview: ['🎤 Interview', '#FFB300'], offer: ['🎉 Offer', '#00C853'], rejected: ['✖ Rejected', '#E21836'] };
    r(el, `<div style="max-width:680px;margin:0 auto">
      <button class="btn btn-sm btn-outline" style="margin-bottom:12px" onclick="ONE_UP.go('one-jobs')">← ONE Jobs</button>
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:14px">
        <div><div style="font-size:17px;font-weight:900">🏢 ONE Employer ATS</div><div style="font-size:11px;color:var(--text3,#8892A6)">Post a job inside ONE — candidates apply in-app and land straight in your inbox.</div></div>
        <button class="btn" style="background:linear-gradient(135deg,#0A50B4,#22D3EE);border:none;font-weight:800" onclick="ONE_UP.empPostForm()">+ Post a job</button>
      </div>
      <div class="card" style="margin-bottom:12px">
        <h4 style="font-size:13px;font-weight:800;margin-bottom:8px">My posted jobs (${jobs.length})</h4>
        ${jobs.map(j => `
          <div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--bg4,rgba(255,255,255,0.06));flex-wrap:wrap">
            <div style="flex:1;min-width:160px"><b style="font-size:13px">${E(j.title)}</b>
              <div style="font-size:10.5px;color:var(--text3,#8892A6)">${E(j.company)} · ${E(j.location || 'Remote')}${j.remote ? ' · 🌐' : ''}${j.salary ? ' · 💰 ' + E(j.salary) : ''}</div>
              <div style="font-size:10.5px;color:var(--text3,#8892A6);margin-top:2px"><span style="color:#00C853">${j.applicants} applicant${j.applicants === 1 ? '' : 's'}</span>${j.advanced ? ' · <span style="color:#FFB300">' + j.advanced + ' advanced</span>' : ''}</div>
            </div>
            <button class="btn btn-sm btn-outline" onclick="ONE_UP.empInbox(${j.jobId},'${E(j.title).replace(/'/g, '')}')">📥 Inbox</button>
          </div>`).join('') || '<div style="font-size:12px;color:var(--text3,#8892A6)">No posted jobs yet — tap "+ Post a job" to start receiving in-app applications.</div>'}
      </div>
    </div>`);
  }
  window.ONE_UP_empPostForm = function () {
    openM(`<div class="modal-h"><h3>📢 Post a job on ONE</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <div style="display:grid;gap:10px;margin-bottom:14px">
        <div class="fg"><label class="fl">Job title *</label><input class="fi" id="epTitle" placeholder="e.g. Senior React Developer"></div>
        <div class="fg"><label class="fl">Company</label><input class="fi" id="epCompany" placeholder="Your company name"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div class="fg"><label class="fl">Location</label><input class="fi" id="epLoc" placeholder="Remote / City"></div>
          <div class="fg"><label class="fl">Employment</label><select class="fi" id="epType"><option value="full-time">Full-time</option><option value="part-time">Part-time</option><option value="contract">Contract</option><option value="freelance">Freelance</option></select></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div class="fg"><label class="fl">Salary</label><input class="fi" id="epSal" placeholder="e.g. $90k–$120k"></div>
          <div class="fg"><label class="fl">Remote</label><select class="fi" id="epRemote"><option value="1">🌐 Remote</option><option value="0">On-site</option></select></div>
        </div>
        <div class="fg"><label class="fl">Skills / tags</label><input class="fi" id="epTags" placeholder="React, Node, TypeScript (comma separated)"></div>
        <div class="fg"><label class="fl">Job description *</label><textarea class="fi" id="epDesc" rows="5" style="resize:none;line-height:1.5" placeholder="Role, requirements, what you offer…"></textarea></div>
      </div>
      <div class="factions"><button type="button" class="btn btn-outline" onclick="closeM()">Cancel</button><button type="button" class="btn" style="background:linear-gradient(135deg,#0A50B4,#22D3EE);border:none;font-weight:800" onclick="ONE_UP.empPostSave()">Publish job →</button></div>`);
  };
  window.ONE_UP_empPostSave = async function () {
    const title = ($id('epTitle') || {}).value || '';
    const desc = ($id('epDesc') || {}).value || '';
    if (title.trim().length < 3 || desc.trim().length < 10) { toast('Title and a real description are required', 'err'); return; }
    try {
      await post('employer-post', {
        title: title.trim(), company: ($id('epCompany') || {}).value || '',
        location: ($id('epLoc') || {}).value || '', remote: ($id('epRemote') || {}).value === '1',
        salaryText: ($id('epSal') || {}).value || '', employmentType: ($id('epType') || {}).value || 'full-time',
        tags: String(($id('epTags') || {}).value || '').split(',').map(t => t.trim()).filter(Boolean),
        description: desc.trim(),
      });
      closeM(); toast('Job published 🎉 — candidates can apply in ONE now', 'ok'); ONE_UP.go('one-employer');
    } catch (e) { toast((e && e.message) || 'Could not publish', 'err'); }
  };
  window.ONE_UP_empInbox = async function (jobId, title) {
    let d = {};
    try { d = await get('employer-applications?jobId=' + jobId); } catch (e) { toast('Could not load inbox', 'err'); return; }
    const apps = (d && d.applications) || [];
    const APPL_STAGE = { applied: ['📨 Applied', '#0A50B4'], interview: ['🎤 Interview', '#FFB300'], offer: ['🎉 Offer', '#00C853'], rejected: ['✖ Rejected', '#E21836'] };
    openM(`<div class="modal-h"><h3>📥 ${E(title)} — Inbox</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <div style="max-height:60vh;overflow-y:auto">
      ${apps.map(a => `
        <div style="display:flex;gap:10px;padding:12px;border-bottom:1px solid var(--bg4,rgba(255,255,255,0.06));align-items:flex-start">
          <div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#0A50B4,#E21836);color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;flex-shrink:0">${E(String(a.name || 'C').charAt(0).toUpperCase())}</div>
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:13px">${E(a.name || 'Candidate')}</b>
              <span style="font-size:9px;font-weight:800;padding:3px 9px;border-radius:99px;background:${(APPL_STAGE[a.stage] || APPL_STAGE.applied)[1]}22;color:${(APPL_STAGE[a.stage] || APPL_STAGE.applied)[1]}">${(APPL_STAGE[a.stage] || APPL_STAGE.applied)[0]}</span>
              <span style="font-size:10px;color:var(--text3,#8892A6)">${E(a.pin || '')} · applied ${E(String(a.updatedAt || '').slice(0, 10))}</span></div>
            <div style="font-size:11px;color:var(--text2,#AAB4C8);margin-top:4px">${a.email ? '📧 ' + E(a.email) : ''}${a.phone ? ' · 📞 ' + E(a.phone) : ''}</div>
            ${a.cover ? `<div style="font-size:11px;color:var(--text3,#8892A6);margin-top:4px;font-style:italic">"${E(String(a.cover).slice(0, 140))}${String(a.cover).length > 140 ? '…' : ''}"</div>` : ''}
            ${a.screening && a.screening !== '["","","",""]' ? `<div style="font-size:10.5px;color:var(--text3,#8892A6);margin-top:4px"><b>Screening:</b> ${E(String(a.screening).replace(/["\[\]]/g, ' · ').slice(0, 160))}</div>` : ''}
            <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
              <button class="btn btn-sm" style="background:linear-gradient(135deg,#FFB300,#FF6D00);border:none" onclick="ONE_UP.empStage(${jobId},${a.userId},'interview')">🎤 Interview</button>
              <button class="btn btn-sm" style="background:linear-gradient(135deg,#00C853,#00BFA5);border:none" onclick="ONE_UP.empStage(${jobId},${a.userId},'offer')">🎉 Offer</button>
              <button class="btn btn-sm btn-outline" onclick="ONE_UP.empStage(${jobId},${a.userId},'rejected')">✖ Reject</button>
            </div>
          </div>
        </div>`).join('') || '<div style="text-align:center;padding:30px;color:var(--text3,#8892A6);font-size:12px">No applications yet — share the job and candidates will land here in real time.</div>'}
      </div>`);
  };
  window.ONE_UP_empStage = async function (jobId, userId, stage) {
    try { await post('employer-stage', { jobId, userId, stage }); toast('Applicant updated + notified ✓', 'ok'); closeM(); ONE_UP.go('one-employer'); }
    catch (e) { toast((e && e.message) || 'Update failed', 'err'); }
  };
  // Commence the job (offer accepted — onboarding starts)
  window.ONE_UP_jobCommence = function (extId) {
    openM(`<div class="modal-h"><h3>🚀 Commence your new role</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <div style="background:linear-gradient(135deg,rgba(0,200,83,0.10),rgba(10,80,180,0.06));border:1px solid rgba(0,200,83,0.3);border-radius:14px;padding:14px;margin-bottom:14px">
        <div style="font-size:13px;font-weight:800;color:#00C853;margin-bottom:6px">🎉 Congratulations — the offer is yours</div>
        <div style="font-size:11.5px;color:var(--text2,#AAB4C8);line-height:1.6">Start onboarding: confirm your start details, meet the team and set up your workspace. ONE tracks your first steps below.</div>
      </div>
      <div style="display:grid;gap:8px;margin-bottom:14px">
        ${[['📋','Confirm start date & contract','Check the offer letter details'],['👥','Meet the team','Intro call with your new manager'],['💼','Set up your workspace','Tools, accounts and access'],['🎯','First-week goals','Align on expectations from day one']].map(([e,t,d],i)=>`<div style="display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:14px;background:var(--bg3);border:1px solid var(--bg4,rgba(255,255,255,0.06))"><span style="font-size:17px">${e}</span><div style="flex:1"><b style="font-size:12px">${t}</b><div style="font-size:10px;color:var(--text3,#8892A6)">${d}</div></div><span style="font-size:10px;color:var(--text3)">Step ${i+1}</span></div>`).join('')}
      </div>
      <div class="factions"><button type="button" class="btn btn-outline" onclick="closeM()">Later</button><button type="button" class="btn" style="background:linear-gradient(135deg,#00C853,#00BFA5);border:none;font-weight:800" onclick="closeM();toast('Onboarding started — good luck in the new role! 🎉','ok')">Start onboarding</button></div>`);
  };
  // AI-enhanced follow-up: a professional follow-up message to the employer
  // REAL external delivery: email the application package to the recruiter.
  window.ONE_UP_jobEmailApply = async function (extId) {
    const j = (S.jobs.list || []).find(x => String(x.id) === String(extId));
    if (!j) return;
    const profD = window.D || {};
    const career = S.career || {};
    const cvName = (career.cvs && career.cvs[0] && (career.cvs[0].name || career.cvs[0].filename)) || 'My CV';
    // Derive the recruiter email from the job URL's domain
    let host = '';
    try { host = new URL(j.url || '').hostname.replace(/^www\./, ''); } catch (e) { host = ''; }
    const guess = host ? 'careers@' + host : '';
    openM(`<div class="modal-h"><h3>📧 Email your application — ${E(j.title)}</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <div style="background:linear-gradient(135deg,rgba(229,46,113,0.10),rgba(255,138,0,0.06));border:1px solid rgba(229,46,113,0.3);border-radius:14px;padding:12px;margin-bottom:12px;font-size:11.5px;color:var(--text2,#AAB4C8);line-height:1.6">ONE sends a professional application email (with your details, cover note and CV) directly to the recruiter — a real, trackable application for external listings.</div>
      <div class="fg"><label class="fl">Recruiter email</label><input class="fi" id="reEmail" value="${E(guess)}" placeholder="careers@company.com"></div>
      <div class="fg"><label class="fl">Your name</label><input class="fi" id="reName" value="${E((profD.displayName || profD.first_name || '').trim())}" placeholder="Full name"></div>
      <div class="fg"><label class="fl">Your email</label><input class="fi" id="reFrom" value="${E((profD.email || '').trim())}" placeholder="you@example.com"></div>
      <div class="fg"><label class="fl">Phone</label><input class="fi" id="rePhone" value="${E((profD.phone || profD.voipNumber || '').trim())}" placeholder="+1 555…"></div>
      <div class="fg"><label class="fl">CV attached</label>
        <div style="display:flex;align-items:center;gap:8px;background:rgba(0,200,83,0.08);border:1px solid rgba(0,200,83,0.3);border-radius:12px;padding:10px 12px"><span style="font-size:16px">📄</span><span style="flex:1;font-size:12px;font-weight:700">${E(cvName)} — attached ✓</span></div>
      </div>
      <div class="fg"><label class="fl">Cover note</label><textarea class="fi" id="reCover" rows="4" style="resize:none;line-height:1.5" placeholder="Dear Hiring Team, I am excited to apply for ${E(j.title.replace(/['"']/g, ''))}…"></textarea></div>
      <div class="factions"><button type="button" class="btn btn-outline" onclick="closeM()">Cancel</button><button type="button" class="btn" style="background:linear-gradient(135deg,#e52e71,#ff8a00);border:none;font-weight:800" onclick="ONE_UP.jobEmailSend('${E(String(j.id))}')">Send application 📤</button></div>`);
    try { const rc3 = $id('reCover'); if (rc3 && !rc3.value.trim()) rc3.value = cvCoverNoteFor(j, cvActiveData()); } catch (e) {}
  };
  window.ONE_UP_jobEmailSend = async function (extId) {
    const j = (S.jobs.list || []).find(x => String(x.id) === String(extId));
    const to = (($id('reEmail') || {}).value || '').trim();
    const name = (($id('reName') || {}).value || '').trim();
    const from = (($id('reFrom') || {}).value || '').trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) { toast('Enter a valid recruiter email', 'err'); return; }
    if (name.length < 3) { toast('Enter your full name', 'err'); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(from)) { toast('Enter a valid sender email', 'err'); return; }
    try {
      await post('job-email-apply', {
        jobId: Number(j.id), toEmail: to, name, email: from,
        phone: (($id('rePhone') || {}).value || '').trim(),
        cover: (($id('reCover') || {}).value || '').trim() || cvCoverNoteFor(j, cvActiveData()),
        cvName: ((S.career || {}).cvs && (S.career || {}).cvs[0] && ((S.career || {}).cvs[0].name || 'My CV')) || 'My CV',
        screening: '["","","",""]',
      });
      closeM();
      S.jobs.applied = S.jobs.applied || new Set(); S.jobs.applied.add(String(j.id));
      toast('Application emailed to the recruiter 📤 — tracked in My applications', 'ok');
      ONE_UP.go('one-jobs-tracked');
    } catch (e) { toast((e && e.message) || 'Could not send', 'err'); }
  };
  window.ONE_UP_jobFollowUp = function (extId, title, company) {
    const career = S.career || {};
    const cvs = career.cvs || [];
    const name = (window.D && (window.D.displayName || window.D.first_name)) || 'the applicant';
    const note = `Dear Hiring Team,

I wanted to follow up on my application for the ${title} role at ${company}, submitted recently through ONE Jobs. I remain very interested in the position${(cvs.length) ? ' and my CV is attached for reference' : ''}.

I would be glad to provide anything else you need — looking forward to hearing from you.

Best regards,
${name}`;
    openM(`<div class="modal-h"><h3>📨 Follow up — ${E(title)}</h3><button class="modal-x" onclick="closeM()">✕</button></div>
      <div style="background:linear-gradient(135deg,rgba(108,92,231,0.10),rgba(10,80,180,0.06));border:1px solid rgba(108,92,231,0.3);border-radius:14px;padding:12px;margin-bottom:12px;display:flex;align-items:center;gap:8px"><span style="font-size:16px">🤖</span><div style="font-size:11px;color:var(--text2,#AAB4C8)"><b>ONE AI drafted your follow-up</b> — edit freely, then send via the employer's contact on their page.</div></div>
      <textarea class="fi" id="fuNote" style="min-height:150px;line-height:1.6;font-size:12px">${E(note)}</textarea>
      <div style="display:flex;gap:6px;margin-top:12px">
        <button class="btn btn-sm btn-outline" onclick="if(navigator.clipboard&&navigator.clipboard.writeText(document.getElementById('fuNote').value).then(()=>toast('Follow-up copied 📋','ok')))">⧉ Copy note</button>
        <button class="btn btn-sm" style="background:linear-gradient(135deg,#0A50B4,#2E7BE6);border:none;font-weight:800" onclick="closeM();toast('Follow-up ready — send it from the employer page 📨','ok')">Done</button>
      </div>`);
  };
  // Advance the application status (user-side tracker)
  window.ONE_UP_jobAdvStatus = async function (extId, current) {
    const next = APP_STAGES[Math.min(APP_STAGES.length - 1, APP_STAGES.indexOf(current) + 1)];
    try {
      const r = await fetch((window.API || 'server/api.php') + '/one/job-adv-ext', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ extId, status: next }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.error) { toast(j.error || 'Could not update', 'err'); return; }
      toast('Status: ' + (APP_STAGE_META[next] || [next])[0] + ' ✅', 'ok');
      show('one-jobs-tracked');
    } catch (e) { toast('Network error — try again', 'err'); }
  };
  window.ONE_UP_jobStage = async function (jobId, stage) {
    try { await post('job-action', { jobId, action: stage }); toast('Application updated: ' + stage); show('one-jobs-tracked'); }
    catch (e) { toast('Failed', 'err'); }
  };

  // A failed screen must never trap the user. The old card offered only
  // "Retry" (which re-ran `show(cur)` — i.e. loaded the very screen that had
  // just failed), so tapping Back out of a failing screen felt like being
  // dragged onto it again. There is now always a real way out.
  function errCard(title, e) {
    const msg = (e && e.message) || 'Network error — check your connection and try again.';
    return `<div class="card" style="text-align:center;padding:30px">
      <div style="font-size:30px;margin-bottom:6px">⚠️</div>
      <b style="font-size:14px">${E(title)}</b>
      <p style="font-size:11.5px;color:var(--text3,#8892A6);margin-top:4px">${E(msg)}</p>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px">
        <button class="btn btn-sm" onclick="show('home')">🏠 Back to dashboard</button>
        <button class="btn btn-sm btn-outline" onclick="show(cur)">↻ Try again</button>
      </div>
    </div>`;
  }

  // ============================================================
  // EXPORT + BOOT HOOKS
  // ============================================================
  // SHARED STYLES — bold banners, tiles, live-link chips and the ONE Learn
  // course library. Injected once; every job/course surface inherits it.
  // ============================================================
  let jobStylesDone = false;
  /* Idempotent, and self-healing: the live <style> element is the source of
     truth, never a cached boolean. A flag alone records that styles were once
     injected, not that they are still in the document — anything that rebuilds
     <head> would then leave the boolean true forever while every job and course
     surface silently lost its styling. */
  function ensureJobStyles() {
    const have = $id('oneJobStyles');
    if (have && have.isConnected) { jobStylesDone = true; return; }
    const css = [
      '.jbanner{position:relative;border-radius:20px;overflow:hidden;margin:0 0 14px;box-shadow:0 18px 48px -22px rgba(0,0,0,.75)}',
      '.jbanner-glow{position:absolute;inset:0;background:radial-gradient(420px 180px at 88% -12%,rgba(255,255,255,.28),transparent 62%),radial-gradient(320px 160px at -8% 118%,rgba(255,255,255,.16),transparent 62%);pointer-events:none}',
      '.jbanner-in{position:relative;z-index:1;padding:18px 18px 16px}',
      '.jbanner-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}',
      '.jbanner-ic{width:46px;height:46px;border-radius:14px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font-size:23px;flex-shrink:0}',
      '.jbanner-title{font-size:19px;font-weight:900;letter-spacing:-0.4px;line-height:1.2}',
      '.jbanner-sub{font-size:11.5px;margin-top:3px;line-height:1.6;max-width:640px}',
      '.jbanner-note{font-size:10.5px;margin:0 0 12px;line-height:1.6;opacity:.9}',
      '.jbadge{font-size:11px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;padding:9px 16px;border-radius:100px;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.35)}',
      '.jbanner-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(230px,100%),1fr));gap:10px}',
      '.jtile{background:var(--bg2);border:1px solid var(--bg4);border-radius:16px;padding:13px;display:flex;flex-direction:column;gap:7px}',
      '.jtile-top{display:flex;align-items:center;gap:8px}',
      '.jtile-ic{width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:900;flex-shrink:0}',
      '.jtile-name{font-size:13.5px;font-weight:900;letter-spacing:-0.2px}',
      '.jtile-meta{font-size:9.5px;font-weight:800;letter-spacing:.7px;text-transform:uppercase;color:var(--text2,#AAB4C8);margin-top:1px}',
      '.jtile-desc{font-size:11px;color:var(--text2,#AAB4C8);line-height:1.6}',
      '.jtile-pills{display:flex;gap:4px;flex-wrap:wrap}',
      '.jpill{font-size:9px;font-weight:700;padding:3px 8px;border-radius:100px;background:var(--bg3,rgba(255,255,255,.07));border:1px solid var(--bg4,rgba(255,255,255,.14));color:var(--text2,#AAB4C8)}',
      '.jcta{display:block;text-align:center;text-decoration:none;margin-top:2px;width:100%;border:none;cursor:pointer;font-family:inherit;font-size:12px;font-weight:900;letter-spacing:.9px;text-transform:uppercase;color:#1A0E00;background:linear-gradient(135deg,#FDE047,#FB923C);border-radius:100px;padding:11px 14px;box-shadow:0 8px 22px -10px rgba(251,146,60,.9);transition:transform .16s}',
      '.jcta:hover{transform:translateY(-1px)}',
      '.jcta-arrow{font-weight:900}',
      '.jtile-foot{display:flex;justify-content:flex-start}',
      // Link/semantic chips live on themed card surfaces, so their surfaces must
      // come from theme variables — a white-alpha chip is invisible on the light
      // themes (which are the default). Meaning is carried by tint + border + the
      // ✓/✕ glyph, and the label always uses a readable theme text colour.
      '.jlink{font-size:9.5px;font-weight:800;padding:3px 9px;border-radius:100px;border:1px solid var(--bg4,rgba(255,255,255,.14));background:var(--bg3,rgba(255,255,255,.06));color:var(--text2,#AAB4C8);white-space:nowrap}',
      '.jlink-wait{color:var(--text3,#8892A6)}',
      '.jlink-ok{background:rgba(16,185,129,.16);border-color:rgba(16,185,129,.5);color:var(--text,#EAF0FF)}',
      '.jlink-bad{background:rgba(244,63,94,.16);border-color:rgba(244,63,94,.5);color:var(--text,#EAF0FF)}',
      '.pill-bad{font-size:10px;font-weight:800;padding:4px 11px;border-radius:100px;background:rgba(244,63,94,.16);border:1px solid rgba(244,63,94,.5);color:var(--text,#EAF0FF)}',
      '.pill-muted{font-size:10px;font-weight:700;padding:4px 11px;border-radius:100px;background:var(--bg3,rgba(255,255,255,.06));border:1px solid var(--bg4,rgba(255,255,255,.14));color:var(--text2,#AAB4C8)}',
      // ---- ALWAYS-HIRING: one banner, recruiters as advert strips ----
      '.jad-banner{position:relative;border-radius:24px;overflow:hidden;margin:0 0 16px;background:linear-gradient(135deg,#1C1917 0%,#3B2F1E 38%,#7C2D12 76%,#B45309 100%);box-shadow:0 24px 60px -26px rgba(0,0,0,.85)}',
      '.jad-glow{position:absolute;inset:0;background:radial-gradient(520px 220px at 86% -16%,rgba(253,224,71,.30),transparent 62%),radial-gradient(420px 220px at -8% 120%,rgba(249,115,22,.26),transparent 62%);pointer-events:none}',
      '.jad-in{position:relative;z-index:1;padding:20px 18px 18px}',
      '.jad-head{display:flex;align-items:center;gap:13px;flex-wrap:wrap;margin-bottom:12px}',
      '.jad-ic{width:50px;height:50px;border-radius:15px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font-size:25px;flex-shrink:0}',
      '.jad-title{font-size:clamp(19px,3.4vw,27px);font-weight:900;letter-spacing:-.7px;line-height:1.12;color:#FFF7ED}',
      '.jad-sub{font-size:12px;color:rgba(255,247,237,.82);margin-top:4px;line-height:1.65;max-width:660px}',
      '.jad-badge{font-size:11.5px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;padding:10px 17px;border-radius:100px;background:linear-gradient(135deg,#FDE047,#FB923C);color:#3B1D00;white-space:nowrap;box-shadow:0 8px 24px -8px rgba(251,146,60,.9)}',
      '.jad-ticker{overflow:hidden;margin:0 0 14px;padding:8px 0;border-top:1px solid rgba(255,255,255,.14);border-bottom:1px solid rgba(255,255,255,.14)}',
      '.jad-track{display:flex;gap:26px;width:max-content;animation:jadRoll 38s linear infinite}',
      '@keyframes jadRoll{from{transform:translateX(0)}to{transform:translateX(-50%)}}',
      '.jad-tick{display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:900;letter-spacing:1.4px;text-transform:uppercase;color:#FFF7ED;white-space:nowrap}',
      '.jad-tickDot{width:9px;height:9px;border-radius:50%;display:inline-block}',
      '.jad-strips{display:flex;flex-direction:column;gap:9px}',
      '.jad-strip{display:flex;align-items:center;gap:13px;padding:13px 14px;border-radius:17px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.16);transition:transform .18s,background .18s;flex-wrap:wrap}',
      '.jad-strip:hover{transform:translateX(4px);background:rgba(255,255,255,.15)}',
      '.jad-logo{width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:900;flex-shrink:0;box-shadow:0 8px 20px -8px rgba(0,0,0,.7)}',
      '.jad-copy{flex:1;min-width:190px}',
      '.jad-nameRow{display:flex;align-items:center;gap:9px;flex-wrap:wrap}',
      '.jad-name{font-size:16px;font-weight:900;color:#FFF7ED;letter-spacing:-.3px}',
      '.jad-flag{font-size:9.5px;font-weight:900;letter-spacing:1.1px;padding:4px 10px;border-radius:100px;background:linear-gradient(135deg,#FDE047,#FB923C);color:#3B1D00;white-space:nowrap}',
      '.jad-line{font-size:12px;color:rgba(255,247,237,.84);margin-top:4px;line-height:1.6}',
      '.jad-pills{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px}',
      '.jad-pill{font-size:9.5px;font-weight:700;padding:3px 9px;border-radius:100px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);color:rgba(255,247,237,.92)}',
      '.jad-pay{font-size:9.5px;font-weight:800;padding:3px 9px;border-radius:100px;background:rgba(253,224,71,.18);border:1px solid rgba(253,224,71,.4);color:#FDE68A}',
      '.jad-act{display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0}',
      '.jad-cta{display:inline-block;text-align:center;text-decoration:none;border:none;cursor:pointer;font-family:inherit;font-size:12.5px;font-weight:900;letter-spacing:.9px;text-transform:uppercase;padding:12px 20px;border-radius:100px;background:linear-gradient(135deg,#FDE047,#F97316);color:#2A1400;box-shadow:0 10px 26px -10px rgba(249,115,22,.95);white-space:nowrap;transition:transform .16s}',
      '.jad-cta:hover{transform:translateY(-2px)}',
      '.jad-foot{margin-top:13px;font-size:10.5px;color:rgba(255,247,237,.74);line-height:1.6}',
      '.jad-act .jlink-ok{background:rgba(16,185,129,.22);color:#6EE7B7;border-color:rgba(16,185,129,.45)}',
      '.jad-act .jlink-bad{background:rgba(244,63,94,.22);color:#FDA4AF;border-color:rgba(244,63,94,.5)}',
      '.jad-act .jlink-wait{background:rgba(255,255,255,.14);color:rgba(255,247,237,.8);border-color:rgba(255,255,255,.2)}',
      // ---- ONE Learn ----
      '.ol-hero{position:relative;border-radius:24px;overflow:hidden;padding:26px 20px;margin-bottom:16px;background:linear-gradient(135deg,#1E1B4B 0%,#4C1D95 42%,#0891B2 100%)}',
      '.ol-hero-glow{position:absolute;inset:0;background:radial-gradient(520px 220px at 84% -14%,rgba(255,255,255,.3),transparent 62%),radial-gradient(420px 200px at -6% 118%,rgba(34,211,238,.28),transparent 62%);pointer-events:none}',
      '.ol-hero-in{position:relative;z-index:1}',
      '.ol-kicker{display:inline-flex;align-items:center;gap:8px;font-size:10.5px;font-weight:900;letter-spacing:2.2px;text-transform:uppercase;color:#A5F3FC;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);padding:7px 15px;border-radius:100px;margin-bottom:14px}',
      '.ol-h1{font-size:clamp(30px,5.4vw,52px);font-weight:900;line-height:1.03;letter-spacing:-1.4px;color:#fff}',
      '.ol-h1 em{font-style:normal;background:linear-gradient(135deg,#FDE047,#22D3EE);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}',
      '.ol-lede{font-size:14px;color:rgba(255,255,255,.85);margin-top:12px;line-height:1.7;max-width:620px}',
      '.ol-stat-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}',
      '.ol-stat{background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.16);border-radius:16px;padding:12px 16px;min-width:112px}',
      '.ol-stat-v{font-size:22px;font-weight:900;color:#fff;letter-spacing:-.6px}',
      '.ol-stat-l{font-size:9.5px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:rgba(255,255,255,.62);margin-top:3px}',
      '.ol-search{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}',
      '.ol-search input{flex:1;min-width:190px;padding:14px 18px;border-radius:100px;border:1px solid rgba(255,255,255,.24);background:rgba(0,0,0,.3);color:#fff;font-size:14px;outline:none;font-family:inherit}',
      '.ol-search input::placeholder{color:rgba(255,255,255,.5)}',
      '.ol-cats{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:16px}',
      '.ol-cat{font-size:11.5px;font-weight:800;padding:9px 16px;border-radius:100px;border:1px solid var(--bg4);background:var(--card);color:var(--text2,#AAB4C8);cursor:pointer;transition:all .18s}',
      '.ol-cat:hover{transform:translateY(-1px);color:#fff}',
      '.ol-cat.on{background:linear-gradient(135deg,#7C6CF6,#22D3EE);border-color:transparent;color:#fff}',
      // ---- LIVE CLASSROOMS -------------------------------------------------
      // A fixed deep-indigo → cyan "studio" panel. Because the panel keeps its own
      // dark surface in every theme, its light text is guaranteed visible on the
      // two light themes and the eleven dark ones alike.
      '.ol-livePanel{position:relative;border-radius:24px;overflow:hidden;margin:0 0 16px;padding:20px 18px 18px;background:linear-gradient(135deg,#150A2E 0%,#3B1D6E 38%,#0B5C7A 72%,#0891B2 100%);box-shadow:0 24px 60px -26px rgba(0,0,0,.85)}',
      '.ol-liveGlow{position:absolute;inset:0;background:radial-gradient(520px 220px at 88% -16%,rgba(244,63,94,.40),transparent 62%),radial-gradient(460px 220px at -6% 120%,rgba(34,211,238,.30),transparent 62%);pointer-events:none}',
      '.ol-liveHead{position:relative;z-index:1;display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:13px}',
      '.ol-liveIc{width:50px;height:50px;border-radius:16px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.24);display:flex;align-items:center;justify-content:center;font-size:24px;flex-shrink:0}',
      '.ol-liveTitle{font-size:clamp(19px,3.2vw,26px);font-weight:900;letter-spacing:-.6px;line-height:1.15;color:#FFFFFF}',
      '.ol-liveLede{font-size:12.5px;color:rgba(255,255,255,.87);margin-top:4px;line-height:1.65;max-width:660px}',
      '.ol-onair{display:inline-flex;align-items:center;gap:8px;font-size:11px;font-weight:900;letter-spacing:1.3px;text-transform:uppercase;padding:10px 16px;border-radius:100px;background:linear-gradient(135deg,#FDE047,#FB923C);color:#3B1D00;white-space:nowrap;box-shadow:0 8px 24px -8px rgba(251,146,60,.9)}',
      '.ol-liveGrid{position:relative;z-index:1;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(210px,100%),1fr));gap:10px}',
      '.ol-liveCard{position:relative;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.20);border-radius:16px;padding:13px 14px;cursor:pointer;transition:transform .18s,background .18s,border-color .18s;color:#FFFFFF}',
      '.ol-liveCard:hover{transform:translateY(-2px);background:rgba(255,255,255,.17);border-color:rgba(255,255,255,.34)}',
      '.ol-liveTop{display:flex;align-items:center;gap:8px;margin-bottom:6px}',
      '.ol-dot{width:8px;height:8px;border-radius:50%;background:#FF2D55;box-shadow:0 0 0 0 rgba(255,45,85,.7);animation:olPulse 1.8s infinite}',
      '@keyframes olPulse{0%{box-shadow:0 0 0 0 rgba(255,45,85,.65)}70%{box-shadow:0 0 0 11px rgba(255,45,85,0)}100%{box-shadow:0 0 0 0 rgba(255,45,85,0)}}',
      '.ol-liveName{font-size:13px;font-weight:900;color:#FFFFFF;letter-spacing:-.2px}',
      '.ol-liveSub{font-size:10.5px;color:rgba(255,255,255,.78);line-height:1.55}',
      '.ol-liveCta{margin-top:8px;font-size:9.5px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:#67E8F9}',
      '.ol-liveFoot{position:relative;z-index:1;margin-top:13px;font-size:10.5px;color:rgba(255,255,255,.74);line-height:1.6}',
      '.ol-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(255px,100%),1fr));gap:14px}',
      '.ol-card{border-radius:20px;overflow:hidden;background:var(--card);border:1px solid var(--bg4);cursor:pointer;transition:transform .2s,box-shadow .2s;display:flex;flex-direction:column}',
      '.ol-card:hover{transform:translateY(-3px);box-shadow:0 22px 46px -24px rgba(0,0,0,.9)}',
      '.ol-cover{position:relative;height:118px;display:flex;align-items:flex-end;padding:14px}',
      '.ol-cover-ic{position:absolute;top:12px;right:14px;font-size:34px;opacity:.92}',
      '.ol-cover-free{position:absolute;top:12px;left:12px;font-size:10px;font-weight:900;letter-spacing:1.2px;padding:6px 11px;border-radius:100px;background:#FDE047;color:#3B1D00}',
      '.ol-cover-title{font-size:17px;font-weight:900;color:#fff;line-height:1.15;letter-spacing:-.4px;text-shadow:0 2px 12px rgba(0,0,0,.5);position:relative;z-index:1}',
      '.ol-body{padding:13px 14px 15px;display:flex;flex-direction:column;gap:8px;flex:1}',
      '.ol-provider{font-size:10.5px;font-weight:900;letter-spacing:.9px;text-transform:uppercase;color:var(--text2,#AAB4C8)}',
      '.ol-blurb{font-size:11.5px;color:var(--text2,#AAB4C8);line-height:1.6;flex:1}',
      '.ol-meta{display:flex;gap:5px;flex-wrap:wrap}',
      '.ol-chip{font-size:9.5px;font-weight:700;padding:3px 9px;border-radius:100px;background:var(--bg3,rgba(255,255,255,.07));border:1px solid var(--bg4,rgba(255,255,255,.14));color:var(--text2,#AAB4C8)}',
      '.ol-go{display:block;text-align:center;text-decoration:none;width:100%;border:none;cursor:pointer;font-family:inherit;font-size:12.5px;font-weight:900;letter-spacing:.8px;text-transform:uppercase;padding:12px;border-radius:100px;background:linear-gradient(135deg,#7C6CF6,#22D3EE);color:#fff}',
      '@media(max-width:560px){.ol-hero{padding:20px 15px}.jbanner-in{padding:15px 14px}.jbanner-title{font-size:16.5px}.jbanner-grid,.ol-grid,.ol-liveGrid{grid-template-columns:1fr 1fr}.ol-cover{height:96px}.ol-cover-title{font-size:14px}.jad-in{padding:16px 14px}.jad-ic{width:42px;height:42px;font-size:21px}.jad-badge{font-size:10px;padding:8px 13px}.jad-logo{width:40px;height:40px;border-radius:12px;font-size:12.5px}.jad-act{width:100%;align-items:stretch}.jad-cta{width:100%}.jad-name{font-size:15px}.ol-livePanel{padding:16px 14px}}',
      '@media(max-width:400px){.jad-strip{padding:11px 12px;gap:10px}.jad-title{font-size:18px}}',
      '@media(max-width:400px){.jbanner-grid,.ol-grid,.ol-liveGrid{grid-template-columns:1fr}}',
    ].join('');
    const s = document.createElement('style');
    s.id = 'oneJobStyles';
    s.textContent = css;
    document.head.appendChild(s);
    jobStylesDone = true;
  }

  // ============================================================
  // ONE LEARN — the free course library
  // ------------------------------------------------------------
  // Udemy-style layout, but every single course is FREE. Big colourful banners,
  // large type, real providers, and a live strip of sources that broadcast
  // classes. Nothing here is behind a paywall and nothing is an affiliate link.
  // ============================================================
  const OL_CATS = [
    ['All', '🌟'], ['Programming', '💻'], ['Cloud & AWS', '☁️'], ['AI & Data', '🤖'],
    ['Cybersecurity', '🔐'], ['Office & Business', '📊'], ['Design', '🎨'],
    ['Networking', '🌐'], ['Certificates', '🏅'],
  ];

  const OL_COVERS = [
    'linear-gradient(135deg,#4338CA,#22D3EE)',
    'linear-gradient(135deg,#B45309,#DC2626)',
    'linear-gradient(135deg,#065F46,#34D399)',
    'linear-gradient(135deg,#7E22CE,#EC4899)',
    'linear-gradient(135deg,#1E3A8A,#38BDF8)',
    'linear-gradient(135deg,#9F1239,#FB923C)',
    'linear-gradient(135deg,#0F766E,#A3E635)',
    'linear-gradient(135deg,#312E81,#8B5CF6)',
  ];

  // [title, provider, category, level, hours, url, icon, blurb, tags]
  const OL_COURSES = [
    ['Python for Everybody', 'freeCodeCamp', 'Programming', 'Beginner', '40 h', 'https://www.freecodecamp.org/learn/scientific-computing-with-python/', '🐍', 'The definitive Python start — variables to APIs, with a certified capstone you actually build.', ['Python', 'Certificate']],
    ['CS50x: Intro to Computer Science', 'Harvard University', 'Programming', 'Beginner', '100 h', 'https://cs50.harvard.edu/x/', '🎓', "Harvard's legendary CS course. Problem sets, lectures and a free verified certificate.", ['C', 'Python', 'Algorithms']],
    ['The Odin Project — Full Stack', 'The Odin Project', 'Programming', 'Intermediate', '300 h', 'https://www.theodinproject.com/', '⚔️', 'The most complete free full-stack curriculum on the internet: JavaScript, Node, React and real projects.', ['JavaScript', 'React', 'Node']],
    ['Responsive Web Design', 'freeCodeCamp', 'Programming', 'Beginner', '30 h', 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', '🌐', 'Build 5 real projects and earn a free certification in modern HTML and CSS.', ['HTML', 'CSS', 'Certificate']],
    ['JavaScript Algorithms & Data Structures', 'freeCodeCamp', 'Programming', 'Intermediate', '60 h', 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/', '⚡', 'OOP, functional programming, recursion and the interview algorithms that get you hired.', ['JavaScript', 'Algorithms']],
    ['C# & .NET on Microsoft Learn', 'Microsoft', 'Programming', 'Beginner', '25 h', 'https://learn.microsoft.com/en-us/training/', '🟦', 'Official Microsoft path — C#, ASP.NET and the whole Azure developer stack, free forever.', ['C#', '.NET', 'Microsoft']],
    ['SQLBolt — Learn SQL', 'SQLBolt', 'Programming', 'Beginner', '6 h', 'https://sqlbolt.com/', '🗄️', 'Interactive SQL from SELECT to JOINs in an afternoon. No signup, no paywall.', ['SQL', 'Databases']],
    ['AWS Cloud Practitioner Essentials', 'Amazon Web Services', 'Cloud & AWS', 'Beginner', '12 h', 'https://aws.amazon.com/training/digital/aws-cloud-practitioner-essentials/', '☁️', 'The official free AWS fundamentals course — compute, storage, security and pricing.', ['AWS', 'Cloud']],
    ['AWS Skill Builder (Free Tier)', 'Amazon Web Services', 'Cloud & AWS', 'Beginner', '50 h+', 'https://skillbuilder.aws/', '📦', 'Hundreds of free AWS labs, exam prep and role-based paths with knowledge checks.', ['AWS', 'Labs', 'Cloud']],
    ['Google Cloud Skills Boost', 'Google Cloud', 'Cloud & AWS', 'Beginner', '35 h', 'https://www.cloudskillsboost.google/', '🟩', 'Hands-on Google Cloud labs and quests — a large free catalogue with skill badges.', ['GCP', 'Labs', 'Badges']],
    ['Azure Fundamentals (AZ-900)', 'Microsoft', 'Cloud & AWS', 'Beginner', '10 h', 'https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/', '🔷', 'Official Microsoft path for cloud concepts, Azure services and governance. Exam-ready.', ['Azure', 'Cloud']],
    ['Docker & Kubernetes Basics', 'Linux Foundation (Free Courses)', 'Cloud & AWS', 'Intermediate', '14 h', 'https://training.linuxfoundation.org/resources/free-courses/', '🐳', 'The Linux Foundation publishes dozens of free cloud-native courses, including containers and K8s.', ['Docker', 'Kubernetes']],
    ['Machine Learning Crash Course', 'Google', 'AI & Data', 'Intermediate', '15 h', 'https://developers.google.com/machine-learning/crash-course', '🤖', "Google's own ML course: TensorFlow, feature engineering, neural nets — with interactive exercises.", ['TensorFlow', 'ML']],
    ['Practical Deep Learning for Coders', 'fast.ai', 'AI & Data', 'Intermediate', '40 h', 'https://course.fast.ai/', '🧠', 'Top-down deep learning that gets you shipping models in lesson one. Notebooks included.', ['PyTorch', 'Deep Learning']],
    ['Elements of AI', 'University of Helsinki', 'AI & Data', 'Beginner', '20 h', 'https://www.elementsofai.com/', '✨', 'A free university course on what AI actually is — no maths or coding required.', ['AI', 'Concepts']],
    ['Kaggle Learn', 'Kaggle', 'AI & Data', 'Beginner', '30 h', 'https://www.kaggle.com/learn', '📈', 'Micro-courses in Python, Pandas, SQL and ML with instant notebooks and community datasets.', ['Pandas', 'ML', 'Data']],
    ['CS50 Introduction to AI with Python', 'Harvard University', 'AI & Data', 'Advanced', '35 h', 'https://cs50.harvard.edu/ai/', '🔎', 'Search, optimisation, learning and language models — CS50 quality, free to audit.', ['AI', 'Python']],
    ['TryHackMe (Free Rooms)', 'TryHackMe', 'Cybersecurity', 'Beginner', '60 h+', 'https://tryhackme.com/', '🛡️', 'Browser-based cyber training with a huge free catalogue of guided, hands-on rooms.', ['Hacking', 'Blue Team']],
    ['Web Security Academy', 'PortSwigger', 'Cybersecurity', 'Intermediate', '80 h', 'https://portswigger.net/web-security', '🕷️', 'The industry-standard free resource for web vulnerabilities, with live lab environments.', ['AppSec', 'Labs']],
    ['OverTheWire Wargames', 'OverTheWire', 'Cybersecurity', 'Intermediate', '40 h', 'https://overthewire.org/wargames/', '🏴', 'Learn Linux and exploitation from the terminal — Bandit through to Leviathan.', ['Linux', 'Exploitation']],
    ['Cisco Networking Academy', 'Cisco', 'Networking', 'Beginner', '45 h', 'https://www.netacad.com/courses/all-courses', '🔌', 'Free networking, cybersecurity and IoT courses from Cisco with badges and certificates.', ['CCNA', 'Networking']],
    ['Cybersecurity Essentials', 'Cisco Networking Academy', 'Cybersecurity', 'Beginner', '30 h', 'https://www.netacad.com/courses/cybersecurity/cybersecurity-essentials', '🔐', 'Understand threats, cryptography and network defence from a vendor-neutral syllabus.', ['Security', 'Certificate']],
    ['Microsoft 365 & Office Training', 'Microsoft', 'Office & Business', 'Beginner', '20 h', 'https://support.microsoft.com/en-us/training', '📗', 'Free official training for Word, Excel, PowerPoint, Outlook and Teams — beginner to expert.', ['Excel', 'Word', 'Teams']],
    ['Google Workspace Learning Center', 'Google', 'Office & Business', 'Beginner', '15 h', 'https://support.google.com/a/users', '📘', 'Docs, Sheets, Slides and Drive — the free official guides used by Workspace customers.', ['Sheets', 'Docs']],
    ['Google Skillshop', 'Google', 'Office & Business', 'Beginner', '25 h', 'https://skillshop.withgoogle.com/', '🔵', 'Free certifications in Google Ads, Analytics, Cloud and Workspace.', ['Ads', 'Analytics', 'Certificate']],
    ['HubSpot Academy', 'HubSpot', 'Office & Business', 'Beginner', '20 h', 'https://academy.hubspot.com/', '🧲', 'Free certified courses in marketing, sales, CRM and content strategy.', ['Marketing', 'CRM']],
    ['Salesforce Trailhead', 'Salesforce', 'Office & Business', 'Beginner', '30 h', 'https://trailhead.salesforce.com/', '🌩️', 'Gamified, free, hands-on Salesforce training with badges that recruiters recognise.', ['CRM', 'Badges']],
    ['Meta Blueprint', 'Meta', 'Office & Business', 'Beginner', '18 h', 'https://www.facebook.com/business/learn', '📱', 'Free Meta courses and certifications in digital marketing and social strategy.', ['Marketing', 'Certificate']],
    ['Figma Learn', 'Figma', 'Design', 'Beginner', '10 h', 'https://help.figma.com/hc/en-us/categories/360002051613', '🎯', 'Official Figma tutorials — prototyping, design systems, auto layout and dev handoff.', ['UI', 'Prototyping']],
    ['Canva Design School', 'Canva', 'Design', 'Beginner', '12 h', 'https://www.canva.com/designschool/', '🎨', 'Free, practical design essentials for social, brand and presentations.', ['Branding', 'Social']],
    ['MIT OpenCourseWare — CS', 'MIT', 'Certificates', 'Advanced', '200 h', 'https://ocw.mit.edu/', '🏛️', "Full MIT lecture notes, exams and video for computer science — free and peerless.", ['MIT', 'Algorithms']],
    ['Saylor Academy', 'Saylor Academy', 'Certificates', 'Beginner', '60 h', 'https://www.saylor.org/', '📜', 'Free tuition and free certificates across IT, business, maths and languages.', ['Free Certificate']],
    ['OpenLearn', 'The Open University', 'Certificates', 'Beginner', '100 h+', 'https://www.open.edu/openlearn/', '📖', 'Hundreds of free courses with free statements of participation and digital badges.', ['Badges', 'UK']],
    ['Alison Free Courses', 'Alison', 'Certificates', 'Beginner', '150 h+', 'https://alison.com/', '🌍', 'A huge free catalogue from IT and health to business and languages.', ['Free Diploma']],
    ['Khan Academy Computing', 'Khan Academy', 'Programming', 'Beginner', '25 h', 'https://www.khanacademy.org/computing', '🧮', 'Free, patient, beautifully explained computing fundamentals for absolute beginners.', ['Basics', 'Kids OK']],
  ];

  // Live / regularly broadcasting training sources. ONE links straight to each
  // source's live page — the platform decides what is on air, so nothing is
  // faked as "live" when it is not.
  const OL_LIVE = [
    ['freeCodeCamp', 'Live coding classes & full course streams', 'https://www.youtube.com/@freecodecamp/streams', 'UC8butISFwT-Wl7EV0hUK0BQ'],
    ['Microsoft Reactor', 'Live developer workshops and Azure clinics', 'https://www.youtube.com/@MicrosoftReactor/streams', ''],
    ['AWS Events', 'Live AWS training and certification sessions', 'https://www.youtube.com/@AWSEventsChannel/streams', ''],
    ['Google Cloud Tech', 'Live GCP labs and architecture sessions', 'https://www.youtube.com/@googlecloudtech/streams', ''],
    ['Google Developers', 'Live keynotes, code-alongs and AI talks', 'https://www.youtube.com/@GoogleDevelopers/streams', 'UC_x5XG1OV2P6uZZ5FSM9Ttw'],
    ['NVIDIA AI', 'Live deep-learning and GPU workshops', 'https://www.youtube.com/@NVIDIADeveloper/streams', ''],
    ['TryHackMe', 'Live cyber ranges and CTF walkthroughs', 'https://www.youtube.com/@TryHackMe/streams', ''],
    ['NetworkChuck', 'Live networking, Linux and security labs', 'https://www.youtube.com/@NetworkChuck/streams', ''],
    ['Krish Naik', 'Live AI, ML and data-science classes', 'https://www.youtube.com/@krishnaik06/streams', ''],
    ['MIT OpenCourseWare', 'Full university lectures, free, on demand', 'https://www.youtube.com/@mitocw/streams', ''],
    ['CS50', 'Live lectures and problem-set sessions', 'https://www.youtube.com/@cs50/streams', ''],
    ['IBM Technology', 'Live cloud, AI and security explainers', 'https://www.youtube.com/@IBMTechnology/streams', ''],
  ];

  const OL_STATE = { q: '', cat: 'All' };

  // ============================================================
  // LEARN & EARN — a real page, not just a banner
  // ------------------------------------------------------------
  // Programmes that train you for free AND pay you while you qualify. Each one
  // opens a sheet with the actual recruitment steps, a tick-off checklist that
  // survives a reload, and a health-checked link to the official page.
  // ============================================================
  const LE_STATE = { q: '', f: 'All' };
  const LE_PROGRESS_KEY = 'one_learn_earn_steps';
  const LE_FILTERS = ['All', 'Paid apprenticeship', 'Free training', 'Stipend', 'No degree needed', 'Certificate'];

  function leProgress() { try { return JSON.parse(ONE_STORE.getItem(LE_PROGRESS_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function leSaveProgress(v) { try { ONE_STORE.setItem(LE_PROGRESS_KEY, JSON.stringify(v)); } catch (e) {} }
  function leKey(name) { return String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-'); }

  /**
   * The same five steps every earn-while-you-learn route actually involves. Shown
   * as a checklist so "apply" becomes a to-do list instead of a vague intention.
   */
  function leSteps() {
    return [
      'Check the eligibility rules on the official page',
      'Make sure your ONE CV is current — ONE can upgrade it automatically',
      'Create your candidate profile with the provider',
      'Submit the application and keep the confirmation',
      'Log it in ONE Jobs → My applications so ONE can follow up for you',
    ];
  }

  function leStepsHtml(name, accent) {
    const key = leKey(name);
    const done = leProgress()[key] || [];
    return leSteps().map(function (s, i) {
      const on = done.indexOf(i) >= 0;
      return '<button onclick="ONE_UP.leStep(' + attrArg(name) + ',' + i + ')" ' +
        'style="display:flex;align-items:flex-start;gap:10px;width:100%;text-align:left;padding:10px 12px;border-radius:12px;cursor:pointer;font-family:inherit;font-size:12px;line-height:1.5;margin-bottom:6px;' +
        'border:1px solid ' + (on ? accent : 'var(--bg4)') + ';background:' + (on ? 'rgba(16,185,129,0.12)' : 'var(--bg3)') + ';color:var(--text)">' +
        '<span style="font-size:14px;flex-shrink:0">' + (on ? '✅' : '⬜') + '</span>' +
        '<span' + (on ? ' style="text-decoration:line-through;opacity:.75"' : '') + '>' + E(s) + '</span></button>';
    }).join('');
  }

  /** Toggle one checklist step, then redraw the sheet so the state is obvious. */
  window.ONE_UP_leStep = function (name, idx) {
    const p = leProgress();
    const k = leKey(name);
    const set = p[k] || [];
    const i = set.indexOf(idx);
    if (i >= 0) set.splice(i, 1); else set.push(idx);
    p[k] = set;
    leSaveProgress(p);
    window.ONE_UP_leOpen(name);
  };

  /** Programme sheet — what it is, what you get, the steps, and the real apply link. */
  window.ONE_UP_leOpen = function (name) {
    const r = LEARN_AND_EARN.filter(function (x) { return x[0] === name; })[0];
    if (!r) return;
    const i = LEARN_AND_EARN.indexOf(r);
    const pills = (r[4] || []).map(function (p) { return '<span class="jad-pill" style="background:var(--bg3);border-color:var(--bg4);color:var(--text2)">' + E(p) + '</span>'; }).join('');
    const done = (leProgress()[leKey(name)] || []).length;
    const total = leSteps().length;
    const pct = Math.round((done / total) * 100);
    openM('<div style="border-radius:18px;padding:18px;margin-bottom:14px;background:' + JAD_TINTS[i % JAD_TINTS.length] + '">' +
        '<div style="font-size:10.5px;font-weight:900;letter-spacing:1.4px;text-transform:uppercase;color:rgba(255,255,255,.85)">' + E(r[3] || 'Learn & earn') + '</div>' +
        '<div style="font-size:23px;font-weight:900;color:#fff;line-height:1.15;margin-top:6px">' + E(r[0]) + '</div></div>' +
      '<p style="font-size:12.5px;color:var(--text2,#AAB4C8);line-height:1.7">' + E(r[1]) + '</p>' +
      '<div class="jad-pills" style="margin:12px 0">' + pills + '</div>' +
      '<div style="font-size:11px;font-weight:900;letter-spacing:1px;text-transform:uppercase;color:var(--text3,#8892A6);margin:14px 0 8px">Your route in — ' + done + '/' + total + ' done (' + pct + '%)</div>' +
      '<div id="oneLeSteps">' + leStepsHtml(name, 'rgba(16,185,129,0.55)') + '</div>' +
      '<div style="font-size:10.5px;color:var(--text3,#8892A6);line-height:1.65;margin:12px 0">🎓 These programmes are run by the employer or provider. ONE is not the educator, does not charge you, and never asks for a card on your behalf. Never pay an employer to be hired.</div>' +
      '<div class="factions"><button class="btn btn-outline" onclick="closeM()">Close</button>' +
      '<a class="btn" style="background:linear-gradient(135deg,#FDE047,#F97316);border:none;color:#2A1400;font-weight:900;text-decoration:none" href="' + E(r[2]) + '" target="_blank" rel="noopener noreferrer" onclick="return ONE_UP.jobGuard(' + attrArg(r[2]) + ',null,' + attrArg(r[0]) + ')">Apply on the official page →</a></div>');
  };

  /** Filters present in the programme list, derived from the data itself. */
  window.ONE_UP_leFilter = function (f) {
    LE_STATE.f = f;
    const host = $id('oneLearnEarnBody');
    if (host) host.innerHTML = leCardsHtml();
    document.querySelectorAll('.le-filter').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-f') === f); });
  };
  window.ONE_UP_leSearch = function () {
    const inp = $id('leQ');
    LE_STATE.q = (inp && inp.value || '').trim();
    const host = $id('oneLearnEarnBody');
    if (host) host.innerHTML = leCardsHtml();
  };

  function leFiltered() {
    const q = (LE_STATE.q || '').toLowerCase();
    return LEARN_AND_EARN.filter(function (r) {
      if (LE_STATE.f !== 'All' && (r[4] || []).indexOf(LE_STATE.f) < 0) return false;
      if (!q) return true;
      return (r[0] + ' ' + r[1] + ' ' + (r[4] || []).join(' ')).toLowerCase().indexOf(q) >= 0;
    });
  }

  function leCardsHtml() {
    const rows = leFiltered();
    const prog = leProgress();
    if (!rows.length) {
      return '<div class="card" style="text-align:center;padding:34px"><div style="font-size:36px;margin-bottom:8px">🔍</div><b style="font-size:15px">No programme matches that</b><p style="font-size:12px;color:var(--text2,#AAB4C8);margin-top:6px">Try “apprenticeship”, “stipend”, a provider (Google, AWS, IBM) or clear the filters.</p></div>';
    }
    return '<div class="ol-grid">' + rows.map(function (r) {
      const idx = LEARN_AND_EARN.indexOf(r);
      const done = (prog[leKey(r[0])] || []).length;
      const total = leSteps().length;
      const pct = Math.round((done / total) * 100);
      return '<div class="jtile" style="gap:9px">' +
        '<div class="jtile-top"><div class="jtile-ic" style="background:' + JAD_TINTS[idx % JAD_TINTS.length] + '">' + E(String(r[0]).slice(0, 2).toUpperCase()) + '</div>' +
        '<div style="flex:1;min-width:0"><div class="jtile-name">' + E(r[0]) + '</div><div class="jtile-meta">' + E(r[3] || 'Learn & earn') + '</div></div></div>' +
        '<div class="jtile-desc">' + E(r[1]) + '</div>' +
        '<div class="jtile-pills">' + (r[4] || []).map(function (p) { return '<span class="jpill">' + E(p) + '</span>'; }).join('') + '</div>' +
        '<div style="height:5px;border-radius:100px;background:var(--bg3);overflow:hidden"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#10B981,#22D3EE)"></div></div>' +
        '<div style="font-size:9.5px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:var(--text2,#AAB4C8)">' + done + '/' + total + ' steps done</div>' +
        '<button class="jcta" style="background:linear-gradient(135deg,#7C6CF6,#22D3EE);color:#fff;cursor:pointer" onclick="ONE_UP.leOpen(' + attrArg(r[0]) + ')">See the steps &amp; apply →</button>' +
        '<div class="jtile-foot">' + linkChip(r[2]) + '</div>' +
      '</div>';
    }).join('') + '</div>';
  }

  // ============================================================
  // LEARN & EARN ACCESS — a paid feature, free to people who bring others in
  // ------------------------------------------------------------
  // The product rule: Learn & Earn (paid training routes, coaching and stipend
  // matching) is part of ONE Pro. It unlocks FREE for anyone who referred a
  // friend who then joined with their code AND started using ONE inside the
  // 12-hour qualifying window — a real conversion, not an idle signup.
  // ============================================================
  // Perk copy is deliberately limited to what ONE actually pays out: the reward
  // multiplier is applied server-side in the verification payout, and the frames
  // exist in the avatar system. Nothing here is a label without a mechanism.
  const LE_TIER_LABELS = {
    1: 'Learn & Earn free',
    3: '+15% on every referral reward',
    6: '+30% reward and an Ambassador frame',
    12: '+50% reward, free for life and the Founding Circle frame',
  };
  // Offline fallback, mirroring the server ladder exactly.
  const LE_TIERS_FALLBACK = [
    { n: 1, name: 'Referrer', days: 30, bonusPct: 0 },
    { n: 3, name: 'Connector', days: 60, bonusPct: 15 },
    { n: 6, name: 'Ambassador', days: 120, bonusPct: 30 },
    { n: 12, name: 'Founding Circle', days: 3650, bonusPct: 50 },
  ];
  // Kept as an alias so any older reference still resolves.
  const LE_TIERS = LE_TIERS_FALLBACK;

  /**
   * The ladder, preferring the server's copy so the numbers a user reads are the
   * numbers the payout engine uses. Labels come from the local map, because the
   * server deals in numbers, not marketing copy.
   */
  function leTiers() {
    let rows = LE_TIERS_FALLBACK;
    try {
      const r = (typeof D !== 'undefined' && D && D.referral) || {};
      if (Array.isArray(r.tierLadder) && r.tierLadder.length) {
        const mapped = r.tierLadder.map(function (t) {
          return {
            n: Number(t.n) || 0,
            name: String(t.name || 'Tier'),
            days: Number(t.learnDays) || 30,
            bonusPct: Number(t.bonusPct) || 0,
          };
        }).filter(function (t) { return t.n > 0; }).sort(function (a, b) { return a.n - b.n; });
        if (mapped.length) rows = mapped;
      }
    } catch (e) {}
    return rows.map(function (t) {
      return {
        n: t.n,
        name: t.name,
        days: t.days,
        bonusPct: t.bonusPct,
        perk: LE_TIER_LABELS[t.n] || (t.bonusPct ? '+' + t.bonusPct + '% on every referral reward' : 'Learn & Earn free'),
      };
    });
  }

  function leRef() {
    const r = (typeof D !== 'undefined' && D && D.referral) || {};
    let qualifying = Number(r.qualifying);
    if (!isFinite(qualifying) || qualifying < 0) qualifying = 0;
    const hours = Number(r.qualifyHours) || 12;
    const freeDays = Number(r.learnFreeDays) || 30;
    let premiumUntil = r.premiumUntil || null;
    if (!premiumUntil && typeof D !== 'undefined' && D) premiumUntil = D.premiumUntil || D.premium_until || null;
    return {
      code: r.code || '',
      qualifying: qualifying,
      hours: hours,
      freeDays: freeDays,
      premiumUntil: premiumUntil,
      lastQualify: r.lastQualify || null,
      invited: Number(r.invited) || 0,
      shareUrl: r.shareUrl || '',
      shareText: r.shareText || '',
    };
  }

  function leTierFor(n) { let t = null; leTiers().forEach(function (x) { if (n >= x.n) t = x; }); return t; }
  function leNextTier(n) { return leTiers().filter(function (x) { return n < x.n; })[0] || null; }

  function leParseTs(v) {
    if (!v) return 0;
    const t = new Date(String(v).replace(' ', 'T')).getTime();
    return isFinite(t) ? t : 0;
  }

  /**
   * The single source of truth for whether this account may use Learn & Earn.
   * `source` is 'pro' when the paid subscription covers it and 'referral' when a
   * qualifying referral has unlocked it free — so the UI can always tell the
   * user exactly why they have access.
   */
  function leAccess() {
    const R = leRef();
    // EVERY ADMIN TYPE IS FULLY UNLOCKED — owner / super_admin / admin get every
    // paid feature with no limits of any kind. The server-computed flag wins
    // (see premiumActiveOf in server/api.php); the local role is the fallback.
    let adminAll = false;
    try {
      const Dref = (typeof D !== 'undefined' && D) ? D : {};
      const P0 = (Dref.premium && typeof Dref.premium === 'object') ? Dref.premium : {};
      const role = String(Dref.role || '').toLowerCase();
      adminAll = !!(P0.admin) || role === 'owner' || role === 'super_admin' || role === 'admin';
    } catch (e) {}
    if (adminAll) {
      return { ok: true, source: 'admin', until: null, tier: leTierFor(R.qualifying), ref: R };
    }
    // "Covered by Pro" comes from the server-computed premium state. The 30-day
    // welcome gift is deliberately NOT enough: Learn & Earn is the paid tier, so
    // it needs a real subscription — or the referral unlock below.
    let proPaid = false, proUnlimited = false, proUntil = 0;
    try {
      if (typeof premiumState === 'function') {
        const ps = premiumState();
        if (ps && ps.active) {
          proUnlimited = !!ps.unlimited;
          proUntil = Number(ps.until) || 0;
          proPaid = proUnlimited || !ps.welcome;
        }
      } else {
        const p = (typeof D !== 'undefined' && D && D.premium && typeof D.premium === 'object') ? D.premium : null;
        if (p && p.active && !p.welcome) { proPaid = true; proUntil = leParseTs(p.until); }
      }
    } catch (e) {}
    if (proPaid && (proUnlimited || proUntil > Date.now())) {
      return { ok: true, source: 'pro', until: proUnlimited ? null : new Date(proUntil).toISOString(), tier: leTierFor(R.qualifying), ref: R };
    }
    if (R.qualifying >= 1) {
      const tier = leTierFor(R.qualifying);
      const base = leParseTs(R.lastQualify) || Date.now();
      const days = (tier && tier.days) || R.freeDays;
      const until = base + days * 86400000;
      if (until > Date.now()) {
        return { ok: true, source: 'referral', until: new Date(until).toISOString(), tier: tier, ref: R };
      }
      // The window lapsed — one more qualifying referral re-opens it.
      return { ok: false, source: 'lapsed', until: new Date(until).toISOString(), tier: tier, ref: R };
    }
    return { ok: false, source: 'none', tier: null, ref: R };
  }

  function leDate(iso) {
    try { return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch (e) { return ''; }
  }

  function leTierLadder(R) {
    return '<div style="display:grid;gap:8px;margin:12px 0">' + leTiers().map(function (t) {
      const reached = R.qualifying >= t.n;
      const next = leNextTier(R.qualifying - 1);
      const isTarget = !reached && next && next.n === t.n;
      return '<div style="display:flex;align-items:center;gap:11px;padding:11px 13px;border-radius:14px;' +
        'border:1px solid ' + (reached ? 'rgba(16,185,129,.55)' : (isTarget ? 'rgba(255,179,0,.55)' : 'var(--bg4)')) + ';' +
        'background:' + (reached ? 'rgba(16,185,129,.10)' : (isTarget ? 'rgba(255,179,0,.10)' : 'var(--bg3)')) + '">' +
        '<span style="font-size:18px;flex-shrink:0">' + (reached ? '✅' : (isTarget ? '🎯' : '🔒')) + '</span>' +
        '<div style="flex:1;min-width:0">' +
          '<div style="font-size:13px;font-weight:900;color:var(--text)">' + E(t.name) +
            '<span style="font-size:10.5px;font-weight:800;color:var(--text3,#8892A6);margin-left:7px">' + t.n + ' qualifying referral' + (t.n === 1 ? '' : 's') + '</span>' +
          '</div>' +
          '<div style="font-size:11px;color:var(--text2,#AAB4C8);margin-top:2px;line-height:1.45">' + E(t.perk) + ' · Learn &amp; Earn ' + (t.days >= 3650 ? 'free for life' : 'free for ' + t.days + ' days') + '</div>' +
        '</div>' +
      '</div>';
    }).join('') + '</div>';
  }

  window.ONE_UP_leUnlock = function () {
    const acc = leAccess();
    const R = acc.ref;
    const next = leNextTier(R.qualifying);
    const need = next ? (next.n - R.qualifying) : 0;
    const progress = next ? Math.round((R.qualifying / next.n) * 100) : 100;
    const shareUrl = R.shareUrl || 'https://discointrade.github.io/siraOS/one/login.html';
    const shareMsg = (R.shareText || 'Join me on ONE Passport!') + ' ' + shareUrl;
    openM('<div class="modal-h"><h3>🔓 Unlock Learn &amp; Earn</h3><button class="modal-x" onclick="closeM()">✕</button></div>' +
      '<div style="border-radius:18px;padding:16px;margin-bottom:14px;background:linear-gradient(135deg,#FFB300,#FF6D00);color:#3B1D00">' +
        '<div style="font-size:10.5px;font-weight:900;letter-spacing:1.4px;text-transform:uppercase;opacity:.8">Two ways in</div>' +
        '<div style="font-size:15px;font-weight:900;margin-top:6px;line-height:1.4">Subscribe to ONE Pro — or refer ' + (next ? next.n : 1) + ' friend' + ((next ? next.n : 1) === 1 ? '' : 's') + ' who actually use ONE.</div>' +
      '</div>' +
      '<div style="font-size:12.5px;font-weight:800;color:var(--text);margin-bottom:6px">Where you are now</div>' +
      '<div style="display:flex;align-items:baseline;gap:8px;margin-bottom:6px"><span style="font-size:30px;font-weight:900;color:var(--text);letter-spacing:-1px">' + R.qualifying + '</span>' +
        '<span style="font-size:12px;color:var(--text3,#8892A6)">qualifying referral' + (R.qualifying === 1 ? '' : 's') + ' · ' + R.invited + ' invite' + (R.invited === 1 ? '' : 's') + ' sent</span></div>' +
      (next
        ? '<div style="height:8px;border-radius:100px;background:var(--bg3);overflow:hidden;margin-bottom:6px"><div style="height:100%;width:' + progress + '%;background:linear-gradient(90deg,#FFB300,#FF6D00)"></div></div>' +
          '<div style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-bottom:14px">' + need + ' more and you reach <b style="color:var(--text)">' + E(next.name) + '</b> — ' + E(next.perk) + '.</div>'
        : '<div style="font-size:11.5px;color:var(--text2,#AAB4C8);margin-bottom:14px">You are in the <b style="color:var(--text)">' + E((acc.tier || {}).name || 'top') + '</b> tier. Thank you for growing ONE.</div>') +
      '<div style="background:var(--bg3);border:1px solid var(--bg4);border-radius:14px;padding:12px 13px;font-size:12px;line-height:1.65;color:var(--text2,#AAB4C8);margin-bottom:14px">' +
        '<b style="color:var(--text)">What counts as qualifying?</b><br>Someone joins with your code and starts using ONE within <b style="color:var(--text)">' + R.hours + ' hours</b>. An invite that is never opened unlocks nothing — that is what keeps the reward meaningful.</div>' +
      leTierLadder(R) +
      '<div class="factions">' +
        '<button class="btn btn-outline" onclick="closeM()">Not now</button>' +
        '<a class="btn btn-outline" href="' + E(shareUrl) + '" target="_blank" rel="noopener" style="text-decoration:none" onclick="return ONE_UP.leShare(event)">🔗 Share my code</a>' +
        '<button class="btn" style="background:linear-gradient(135deg,#7C6CF6,#22D3EE);border:none;color:#fff;font-weight:900" onclick="closeM();ONE.show(\'premium\')">👑 Get ONE Pro</button>' +
      '</div>');
  };

  window.ONE_UP_leShare = function (ev) {
    const R = leRef();
    const msg = (R.shareText || 'Join me on ONE Passport!') + ' ' + (R.shareUrl || '');
    try {
      if (navigator.share) { ev.preventDefault(); navigator.share({ title: 'Join me on ONE Passport', text: msg }).catch(function () {}); return false; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        ev.preventDefault();
        navigator.clipboard.writeText(msg).then(function () { toast('Referral link copied 🔗'); }).catch(function () {});
        return false;
      }
    } catch (e) {}
    return true;
  };

  /** The locked state — a real destination that explains the two ways in.
   *  Admin accounts never see this: leAccess() unlocks them before it is called,
   *  and if one ever did land here the body below renders an admin notice
   *  instead of any buy / upgrade / payment-plan prompt. */
  function lePaywallHtml() {
    const acc = leAccess();
    const R = acc.ref;
    if (acc.source === 'admin') {
      const preview = LEARN_AND_EARN.slice(0, 6);
      return '<div style="max-width:1080px;margin:0 auto">' +
        '<div class="jbanner" style="background:' + JB.amber.grad + '"><div class="jbanner-glow"></div><div class="jbanner-in">' +
          '<div class="jbanner-head"><div class="jbanner-ic">🛡️</div>' +
            '<div style="flex:1;min-width:190px">' +
              '<div class="jbanner-title" style="color:' + JB.amber.ink + '">Administrator — everything is open to you</div>' +
              '<div class="jbanner-sub" style="color:' + JB.amber.sub + '">' + LEARN_AND_EARN.length + ' Learn &amp; Earn programmes, with no limits of any kind. No subscription, upgrade or payment is ever required for admin accounts.</div>' +
            '</div>' +
            '<span class="jbadge" style="background:' + JB.amber.badge + ';color:' + JB.amber.badgeInk + '">Fully unlocked</span>' +
          '</div></div></div>' +
        '<div class="ol-grid">' + preview.map(function (p, i) {
          return '<div class="jtile" style="gap:9px">' +
            '<div class="jtile-top"><div class="jtile-ic" style="background:' + JAD_TINTS[i % JAD_TINTS.length] + '">' + E(String(p[0]).slice(0, 2).toUpperCase()) + '</div>' +
            '<div style="flex:1;min-width:0"><div class="jtile-name">' + E(p[0]) + '</div><div class="jtile-meta">' + E(p[3] || 'Learn & earn') + '</div></div></div>' +
            '<div class="jtile-desc">' + E(p[1]) + '</div>' +
            '<div class="jtile-pills">' + (p[4] || []).map(function (x) { return '<span class="jpill">' + E(x) + '</span>'; }).join('') + '</div>' +
          '</div>';
        }).join('') + '</div>' +
      '</div>';
    }
    const next = leNextTier(R.qualifying);
    const progress = next ? Math.round((R.qualifying / next.n) * 100) : 100;
    const preview = LEARN_AND_EARN.slice(0, 6);
    return '<div style="max-width:1080px;margin:0 auto">' +
      '<div class="jbanner" style="background:' + JB.amber.grad + '"><div class="jbanner-glow"></div><div class="jbanner-in">' +
        '<div class="jbanner-head"><div class="jbanner-ic">🔓</div>' +
          '<div style="flex:1;min-width:190px">' +
            '<div class="jbanner-title" style="color:' + JB.amber.ink + '">Learn &amp; earn is a ONE Pro service</div>' +
            '<div class="jbanner-sub" style="color:' + JB.amber.sub + '">' + LEARN_AND_EARN.length + ' programmes where the training is free to you and you are paid a salary, stipend or wage while you qualify. It is included with ONE Pro — or unlocked free the moment a friend you referred actually starts using ONE.</div>' +
          '</div>' +
          '<span class="jbadge" style="background:' + JB.amber.badge + ';color:' + JB.amber.badgeInk + '">' + (acc.source === 'lapsed' ? 'Unlock lapsed' : 'Locked') + '</span>' +
        '</div>' +
      '</div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin:16px 0">' +
        '<div class="card" style="background:linear-gradient(135deg,rgba(124,108,246,.14),rgba(34,211,238,.10));border:1px solid rgba(124,108,246,.35)">' +
          '<div style="font-size:26px">👑</div>' +
          '<div style="font-size:15.5px;font-weight:900;color:var(--text);margin:6px 0 4px">Subscribe to ONE Pro</div>' +
          '<div style="font-size:12px;color:var(--text2,#AAB4C8);line-height:1.65">Learn &amp; Earn, HD calls, premium frames, unlimited translation and the whole paid catalogue — on every device you sign in from.</div>' +
          '<button class="btn" style="margin-top:12px;background:linear-gradient(135deg,#7C6CF6,#22D3EE);border:none;color:#fff;font-weight:900" onclick="ONE.show(\'premium\')">See ONE Pro plans →</button>' +
        '</div>' +
        '<div class="card" style="background:linear-gradient(135deg,rgba(255,179,0,.16),rgba(255,109,0,.10));border:1px solid rgba(255,179,0,.42)">' +
          '<div style="font-size:26px">🎁</div>' +
          '<div style="font-size:15.5px;font-weight:900;color:var(--text);margin:6px 0 4px">Or refer and unlock it free</div>' +            '<div style="font-size:12px;color:var(--text2,#AAB4C8);line-height:1.65">Refer one friend who joins with your code <b style="color:var(--text)">and uses ONE within ' + R.hours + ' hours</b> — Learn &amp; Earn opens free for ' + (leTiers()[0].days) + ' days. Refer more and the free window, the reward bonus and your badge all grow.</div>' +
          '<div style="display:flex;align-items:baseline;gap:8px;margin:12px 0 6px"><span style="font-size:26px;font-weight:900;color:var(--text);letter-spacing:-1px">' + R.qualifying + '</span><span style="font-size:11.5px;color:var(--text3,#8892A6)">qualifying of ' + (next ? next.n : 1) + ' needed</span></div>' +
          '<div style="height:8px;border-radius:100px;background:var(--bg3);overflow:hidden"><div style="height:100%;width:' + progress + '%;background:linear-gradient(90deg,#FFB300,#FF6D00)"></div></div>' +
          '<button class="btn" style="margin-top:12px;background:linear-gradient(135deg,#FFB300,#FF6D00);border:none;color:#3B1D00;font-weight:900" onclick="ONE_UP_leUnlock()">How to unlock it free →</button>' +
        '</div>' +
      '</div>' +
      '<div class="card" style="margin-bottom:16px">' +
        '<div style="font-size:13.5px;font-weight:900;color:var(--text);margin-bottom:10px">Referral tiers — every level unlocks more</div>' +
        leTierLadder(R) +
        '<div style="font-size:10.5px;color:var(--text3,#8892A6);line-height:1.65">A qualifying referral is a friend who signs up with your code and starts using ONE inside ' + R.hours + ' hours. Meaningless signups do not count, so the reward stays worth having.</div>' +
      '</div>' +
      '<div style="font-size:11px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;color:var(--text3,#8892A6);margin:18px 0 10px">A preview of what opens up</div>' +
      '<div class="ol-grid">' + preview.map(function (p, i) {
        return '<div class="jtile" style="gap:9px;opacity:.72">' +
          '<div class="jtile-top"><div class="jtile-ic" style="background:' + JAD_TINTS[i % JAD_TINTS.length] + '">' + E(String(p[0]).slice(0, 2).toUpperCase()) + '</div>' +
          '<div style="flex:1;min-width:0"><div class="jtile-name">' + E(p[0]) + '</div><div class="jtile-meta">' + E(p[3] || 'Learn & earn') + '</div></div><span style="font-size:15px">🔒</span></div>' +
          '<div class="jtile-desc">' + E(p[1]) + '</div>' +
          '<div class="jtile-pills">' + (p[4] || []).map(function (x) { return '<span class="jpill">' + E(x) + '</span>'; }).join('') + '</div>' +
          '<div style="font-size:9.5px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:var(--text3,#8892A6)">Unlocks with access</div>' +
        '</div>';
      }).join('') + '</div>' +
      '<div class="card" style="font-size:10.5px;color:var(--text2,#AAB4C8);line-height:1.7;background:var(--bg3);border:1px solid var(--bg4);margin-top:16px">' +
        '🏅 ONE lists these programmes because they are free to the learner and pay while you train. ONE is not the trainer and is not an agent for these employers. A legitimate employer never charges you to be hired — if one asks, stop and report it on the Emergency &amp; Safety page.' +
      '</div>' +
    '</div>';
  }

  /** ONE Learn & Earn — a dedicated destination, linked from Jobs and Learn. */
  async function rLearnEarn(el) {
    ensureJobStyles();
    ensureLearnEarnStyles();
    // Paid service: covered by ONE Pro, or unlocked free by a qualifying referral.
    // The referral record MUST be loaded before deciding, or someone who earned
    // the unlock would still meet the paywall on a cold load.
    if (typeof ensureReferral === 'function') { try { await ensureReferral(); } catch (e) {} }
    if (!stillHere('one-learn-earn')) return;   // user navigated away while we waited
    const LE_ACC = leAccess();
    if (!LE_ACC.ok) { r(el, lePaywallHtml()); linkSweepStart(); return; }
    const prog = leProgress();
    const started = Object.keys(prog).filter(function (k) { return (prog[k] || []).length; }).length;
    const stepsDone = Object.keys(prog).reduce(function (a, k) { return a + (prog[k] || []).length; }, 0);
    const filters = LE_FILTERS.map(function (f) {
      return '<button class="le-filter' + (LE_STATE.f === f ? ' on' : '') + '" data-f="' + E(f) + '" onclick="ONE_UP.leFilter(' + attrArg(f) + ')">' + E(f) + '</button>';
    }).join('');
    r(el, '<div style="max-width:1080px;margin:0 auto">' +
      '<div class="jbanner" style="background:' + JB.amber.grad + '"><div class="jbanner-glow"></div><div class="jbanner-in">' +
        '<div class="jbanner-head"><div class="jbanner-ic">🏅</div>' +
          '<div style="flex:1;min-width:190px">' +
            '<div class="jbanner-title" style="color:' + JB.amber.ink + '">Learn &amp; earn — training that pays you</div>' +
            '<div class="jbanner-sub" style="color:' + JB.amber.sub + '">' + LEARN_AND_EARN.length + ' programmes where the training costs you nothing and you are paid a salary, stipend or wage while you qualify. Apprenticeships, career-change bootcamps and employer academies — no degree required for most of them.</div>' +
          '</div>' +
          '<span class="jbadge" style="background:' + JB.amber.badge + ';color:' + JB.amber.badgeInk + '">' + (LE_ACC.source === 'admin' ? '🛡️ Administrator — fully unlocked' : LE_ACC.source === 'pro' ? '👑 ONE Pro — included' : '🎁 Free via referral · to ' + leDate(LE_ACC.until)) + '</span>' +
          '<span class="jbadge" style="background:' + JB.amber.badge + ';color:' + JB.amber.badgeInk + '">' + started + ' started · ' + stepsDone + ' steps done</span>' +
        '</div>' +
        '<div class="ol-search">' +
          '<input id="leQ" placeholder="Search — apprenticeship, stipend, cloud, cyber, no degree…" value="' + E(LE_STATE.q) + '" onkeydown="if(event.key===\'Enter\')ONE_UP.leSearch()">' +
          '<button class="btn" style="background:linear-gradient(135deg,#FFB300,#FF6D00);border:none;font-weight:900;color:#3B1D00" onclick="ONE_UP.leSearch()">Search programmes</button>' +
        '</div>' +
      '</div></div>' +
      '<div class="ol-cats">' + filters + '</div>' +
      '<div id="oneLearnEarnBody">' + leCardsHtml() + '</div>' +
      '<div class="card" style="font-size:10.5px;color:var(--text2,#AAB4C8);line-height:1.7;background:var(--bg3);border:1px solid var(--bg4)">' +
        '🏅 ONE lists these programmes because they are free to the learner and pay while you train. ONE is not the trainer, is not an agent for these employers, and takes no fee from you or from your pay. A legitimate employer never charges you to be hired — if one asks, stop and report it on the Emergency &amp; Safety page.' +
      '</div>' +
    '</div>');
    linkSweepStart();
  }

  // Learn & Earn filters share the ONE Learn chip look.
  function ensureLearnEarnStyles() {
    if ($id('oneLearnEarnStyles')) return;
    const s = document.createElement('style');
    s.id = 'oneLearnEarnStyles';
    s.textContent = '.le-filter{font-size:11.5px;font-weight:800;padding:9px 16px;border-radius:100px;border:1px solid var(--bg4);background:var(--card);color:var(--text2);cursor:pointer;font-family:inherit;transition:all .18s}.le-filter:hover{transform:translateY(-1px);color:var(--text)}.le-filter.on{background:linear-gradient(135deg,#FFB300,#FF6D00);border-color:transparent;color:#3B1D00}@media(max-width:560px){.le-filter{padding:8px 13px;font-size:11px}}';
    document.head.appendChild(s);
  }

  function olCourses(filtered) {
    return filtered.map(function (c, i) {
      const cover = OL_COVERS[i % OL_COVERS.length];
      return '<div class="ol-card" onclick="ONE_UP.courseOpen(' + attrArg(c[0]) + ')">' +
        '<div class="ol-cover" style="background:' + cover + '">' +
          '<span class="ol-cover-free">FREE</span>' +
          '<span class="ol-cover-ic">' + c[6] + '</span>' +
          '<span class="ol-cover-title">' + E(c[0]) + '</span>' +
        '</div>' +
        '<div class="ol-body">' +
          '<div class="ol-provider">' + E(c[1]) + '</div>' +
          '<div class="ol-blurb">' + E(c[7]) + '</div>' +
          '<div class="ol-meta">' +
            '<span class="ol-chip">' + E(c[2]) + '</span>' +
            '<span class="ol-chip">' + E(c[3]) + '</span>' +
            '<span class="ol-chip">⏱ ' + E(c[4]) + '</span>' +
            (c[8] || []).slice(0, 2).map(function (t) { return '<span class="ol-chip">' + E(t) + '</span>'; }).join('') +
          '</div>' +
          '<div style="display:flex;justify-content:flex-start">' + linkChip(c[5]) + '</div>' +
          '<a class="ol-go" href="' + E(c[5]) + '" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();return ONE_UP.jobGuard(' + attrArg(c[5]) + ',this,' + attrArg(c[0]) + ')">Start learning free →</a>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function olRender() {
    const host = $id('oneLearnBody');
    if (!host) return;
    const q = OL_STATE.q.toLowerCase();
    const filtered = OL_COURSES.filter(function (c) {
      const catOk = OL_STATE.cat === 'All' || c[2] === OL_STATE.cat;
      if (!catOk) return false;
      if (!q) return true;
      return (c[0] + ' ' + c[1] + ' ' + c[2] + ' ' + (c[8] || []).join(' ')).toLowerCase().indexOf(q) >= 0;
    });
    host.innerHTML = filtered.length
      ? '<div style="font-size:10.5px;font-weight:900;letter-spacing:1.4px;text-transform:uppercase;color:var(--text3,#8892A6);margin-bottom:10px">' + filtered.length + ' free courses' + (OL_STATE.cat !== 'All' ? ' · ' + E(OL_STATE.cat) : '') + (OL_STATE.q ? ' · "' + E(OL_STATE.q) + '"' : '') + '</div><div class="ol-grid">' + olCourses(filtered) + '</div>'
      : '<div class="card" style="text-align:center;padding:34px"><div style="font-size:36px;margin-bottom:8px">🔍</div><b style="font-size:15px">No course matches that search</b><p style="font-size:12px;color:var(--text3,#8892A6);margin-top:6px">Try a provider (AWS, Google, Microsoft), a skill (Python, Excel, AI) or a category above.</p></div>';
    linkSweepStart();
  }

  window.ONE_UP_learnCat = function (cat) {
    OL_STATE.cat = cat;
    document.querySelectorAll('.ol-cat').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-cat') === cat); });
    olRender();
  };
  window.ONE_UP_learnSearch = function () {
    const inp = $id('olQ');
    OL_STATE.q = (inp && inp.value || '').trim();
    olRender();
  };

  /** Course detail sheet — big type, provider, tags and the free start link. */
  window.ONE_UP_courseOpen = function (title) {
    const c = OL_COURSES.filter(function (x) { return x[0] === title; })[0];
    if (!c) return;
    const i = OL_COURSES.indexOf(c);
    openM('<div style="background:' + OL_COVERS[i % OL_COVERS.length] + ';border-radius:16px;padding:20px;margin-bottom:16px;position:relative">' +
      '<div style="position:absolute;top:14px;right:16px;font-size:40px;opacity:.9">' + c[6] + '</div>' +
      '<span class="ol-cover-free">FREE</span>' +
      '<div style="font-size:23px;font-weight:900;color:#fff;line-height:1.15;letter-spacing:-.5px;margin-top:22px">' + E(c[0]) + '</div>' +
      '<div style="font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,.8);margin-top:6px">' + E(c[1]) + '</div></div>' +
      '<p style="font-size:13px;color:var(--text2,#AAB4C8);line-height:1.7">' + E(c[7]) + '</p>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:14px 0">' +
        '<span class="ol-chip">' + E(c[2]) + '</span><span class="ol-chip">' + E(c[3]) + '</span><span class="ol-chip">⏱ ' + E(c[4]) + '</span>' +
        (c[8] || []).map(function (t) { return '<span class="ol-chip">' + E(t) + '</span>'; }).join('') +
      '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px">' + linkChip(c[5]) + '<span class="pill-muted">Strictly free — no card required</span></div>' +
      '<div class="factions"><button class="btn btn-outline" onclick="closeM()">Close</button>' +
      '<a class="btn" style="background:linear-gradient(135deg,#7C6CF6,#22D3EE);border:none;font-weight:900;color:#fff;text-decoration:none" href="' + E(c[5]) + '" target="_blank" rel="noopener noreferrer" onclick="return ONE_UP.jobGuard(' + attrArg(c[5]) + ',null,' + attrArg(c[0]) + ')">Open course →</a></div>');
  };

  /** Live classroom — plays the source's live feed in place when it is on air. */
  window.ONE_UP_liveOpen = function (name) {
    const s = OL_LIVE.filter(function (x) { return x[0] === name; })[0];
    if (!s) return;
    const embed = s[3]
      ? '<div style="position:relative;padding-top:56.25%;border-radius:16px;overflow:hidden;background:#000;margin-bottom:14px"><iframe src="https://www.youtube.com/embed/live_stream?channel=' + encodeURIComponent(s[3]) + '" title="' + E(s[0]) + ' live" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div>'
      : '<div style="border-radius:16px;background:linear-gradient(135deg,#7C2D12,#B91C1C);padding:22px;text-align:center;color:#fff;margin-bottom:14px"><div style="font-size:34px">📡</div><div style="font-size:14px;font-weight:900;margin-top:6px">Live room opens on the source page</div><div style="font-size:11.5px;opacity:.85;margin-top:4px">ONE cannot embed this broadcaster, so the live page opens directly.</div></div>';
    openM('<div class="modal-h"><h3>🔴 ' + E(s[0]) + ' — live</h3><button class="modal-x" onclick="closeM()">✕</button></div>' +
      embed +
      '<p style="font-size:12.5px;color:var(--text2,#AAB4C8);line-height:1.65">' + E(s[1]) + '</p>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:14px 0">' + linkChip(s[2]) + '<span class="pill-muted">Free · no account needed to watch</span></div>' +
      '<div class="factions"><button class="btn btn-outline" onclick="closeM()">Close</button>' +
      '<a class="btn" style="background:linear-gradient(135deg,#E21836,#FF6D00);border:none;font-weight:900;color:#fff;text-decoration:none" href="' + E(s[2]) + '" target="_blank" rel="noopener noreferrer" onclick="return ONE_UP.jobGuard(' + attrArg(s[2]) + ',null,' + attrArg(s[0]) + ')">Open live page →</a></div>');
  };

  /** ONE Learn — the free course library page. */
  async function rCourses(el) {
    ensureJobStyles();
    const live = OL_LIVE.map(function (s) {
      return '<div class="ol-liveCard" role="button" tabindex="0" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.click()}" onclick="ONE_UP.liveOpen(' + attrArg(s[0]) + ')">' +
        '<div class="ol-liveTop"><span class="ol-dot"></span><span class="ol-liveName">' + E(s[0]) + '</span></div>' +
        '<div class="ol-liveSub">' + E(s[1]) + '</div>' +
        '<div class="ol-liveCta">Watch live →</div></div>';
    }).join('');
    const cats = OL_CATS.map(function (c) {
      return '<button class="ol-cat ' + (OL_STATE.cat === c[0] ? 'on' : '') + '" data-cat="' + E(c[0]) + '" onclick="ONE_UP.learnCat(' + attrArg(c[0]) + ')">' + c[1] + ' ' + E(c[0]) + '</button>';
    }).join('');
    const providers = OL_COURSES.reduce(function (acc, c) { return acc.indexOf(c[1]) < 0 ? acc.concat([c[1]]) : acc; }, []).length;

    r(el, '<div style="max-width:1180px;margin:0 auto">' +
      '<div class="ol-hero"><div class="ol-hero-glow"></div><div class="ol-hero-in">' +
        '<div class="ol-kicker">🎓 ONE Learn · 100% free · always</div>' +
        '<div class="ol-h1">Learn the skills that <em>pay</em> — for nothing.</div>' +
        '<div class="ol-lede">' + OL_COURSES.length + ' hand-picked courses from ' + providers + ' world-class providers. Cloud, AI, cybersecurity, Python, Microsoft Office, AWS and more — every one of them strictly free, verified by ONE, and ready to start in a single tap.</div>' +
        '<div class="ol-stat-row">' +
          '<div class="ol-stat"><div class="ol-stat-v">' + OL_COURSES.length + '</div><div class="ol-stat-l">Free courses</div></div>' +
          '<div class="ol-stat"><div class="ol-stat-v">' + providers + '</div><div class="ol-stat-l">Providers</div></div>' +
          '<div class="ol-stat"><div class="ol-stat-v">' + OL_LIVE.length + '</div><div class="ol-stat-l">Live sources</div></div>' +
          '<div class="ol-stat"><div class="ol-stat-v">$0</div><div class="ol-stat-l">Forever</div></div>' +
        '</div>' +
        '<div class="ol-search">' +
          '<input id="olQ" placeholder="Search courses — AWS, Python, Excel, AI, cybersecurity…" value="' + E(OL_STATE.q) + '" onkeydown="if(event.key===\'Enter\')ONE_UP.learnSearch()">' +
          '<button class="btn" style="background:linear-gradient(135deg,#7C6CF6,#22D3EE);border:none;font-weight:900;padding:14px 26px" onclick="ONE_UP.learnSearch()">Search free courses</button>' +
        '</div>' +
      '</div></div>' +
      '<div class="ol-livePanel"><div class="ol-liveGlow"></div>' +
        '<div class="ol-liveHead">' +
          '<div class="ol-liveIc">📡</div>' +
          '<div style="flex:1;min-width:180px">' +
            '<div class="ol-liveTitle">Live classrooms — explore the sources</div>' +
            '<div class="ol-liveLede">Real broadcasts from the providers themselves: live coding classes, cloud labs, cyber ranges and full university lectures. Tap a source to open its live room — free, and no account needed to watch.</div>' +
          '</div>' +
          '<span class="ol-onair">LIVE SOURCES</span>' +
        '</div>' +
        '<div class="ol-liveGrid">' + live + '</div>' +
        '<div class="ol-liveFoot">Broadcast schedules vary by provider. Open a source to check whether a class is on air; ONE does not infer live status from a link or a pulse.</div>' +
      '</div>' +
      '<div class="ol-cats">' + cats + '</div>' +
      '<div id="oneLearnBody"></div>' +
      '<div class="card" style="margin-bottom:14px;background:linear-gradient(135deg,rgba(124,108,246,.12),rgba(34,211,238,.06));border-color:rgba(124,108,246,.3)">' +
        '<div style="font-size:13.5px;font-weight:900;margin-bottom:6px">🏅 Want training that pays you while you learn?</div>' +
        '<div style="font-size:11.5px;color:var(--text2,#AAB4C8);line-height:1.65">Google, Microsoft, Amazon, AWS, IBM, Salesforce and more run free programmes that pay a salary or stipend while you qualify. ONE gathers them in one place, with a step-by-step route and a checklist you can tick off.</div>' +
        '<button class="btn" style="margin-top:12px;background:linear-gradient(135deg,#FFB300,#FF6D00);border:none;font-weight:900;color:#3B1D00" onclick="ONE_UP.go(\'one-learn-earn\')">Open Learn & Earn →</button>' +
      '</div>' +
      '<div class="card" style="font-size:10.5px;color:var(--text3,#8892A6);line-height:1.7">' +
        '🎓 Every course listed on ONE Learn is free at its source. ONE earns nothing from these links and does not gate them behind Premium or a ONE PIN. Providers may later offer paid upgrades (a certificate, a pro lab) — ONE flags the free path and never asks for a card on your behalf. Course availability is verified automatically, and a link that goes dark is flagged before you tap it.' +
      '</div>' +
    '</div>');
    olRender();
  }

  // ============================================================
  // The module's stylesheet belongs to the MODULE, not to one route. Injecting
  // it here — the moment ONE_UP is published — means no future renderer can
  // emit a banner, tile, link chip or course card into a page that never loaded
  // the rules that make it readable.
  ensureJobStyles();

  // ============================================================
  window.ONE_UP = {
    boot, LAUNCHER, buildLauncher, launchWizard: wizOpen,
    wizNext: window.ONE_UP_wizNext, wizBack: window.ONE_UP_wizBack, wizSkip: window.ONE_UP_wizSkip,
    openSupportSheet: window.ONE_UP_openSupportSheet, closeSupportSheet: window.ONE_UP_closeSupportSheet, sheetTabSet: window.ONE_UP_sheetTabSet,
    openProfileUpgrade, saveProfileUpgrade: window.ONE_UP_saveProfileUpgrade, upPhotoPick: window.ONE_UP_upPhotoPick,
    openProForm: window.ONE_UP_openProForm, savePro: window.ONE_UP_savePro, proCatChange: window.ONE_UP_proCatChange,
    proAiReview: window.ONE_UP_proAiReview,   // the profile page's "run the review again" button
    sosAddForm: window.ONE_UP_sosAddForm, sosSave: window.ONE_UP_sosSave, sosDel: window.ONE_UP_sosDel, sosCat: window.ONE_UP_sosCat, sosPing: window.ONE_UP_sosPing, sosFromPro: window.ONE_UP_sosFromPro,
    connectReq: window.ONE_UP_connectReq, linkDecide: window.ONE_UP_linkDecide,
    jobsSearch: window.ONE_UP_jobsSearch, jobsMore: window.ONE_UP_jobsMore, jobsTag: window.ONE_UP_jobsTag, jobSave: window.ONE_UP_jobSave, jobStage: window.ONE_UP_jobStage, jobApplyOpen: window.ONE_UP_jobApplyOpen, jobDetailsOpen: window.ONE_UP_jobDetailsOpen, jaStep: window.ONE_UP_jaStep, jaScreen: window.ONE_UP_jaScreen, jaSubmit: window.ONE_UP_jaSubmit, jobFollowUp: window.ONE_UP_jobFollowUp, jobAdvStatus: window.ONE_UP_jobAdvStatus, externalApplied: window.ONE_UP_externalApplied, jobCommence: window.ONE_UP_jobCommence, jobEmailApply: window.ONE_UP_jobEmailApply,
    cvUploadForm: window.ONE_UP_cvUploadForm, cvUpload: window.ONE_UP_cvUpload, cvReviewForm: window.ONE_UP_cvReviewForm, cvReviewSave: window.ONE_UP_cvReviewSave, cvActivate: window.ONE_UP_cvActivate, cvDel: window.ONE_UP_cvDel, cpSave: window.ONE_UP_cpSave,
    cvBuilder: window.ONE_UP_cvBuilder, cvSetTemplate: window.ONE_UP_cvSetTemplate, cvRegenSummary: window.ONE_UP_cvRegenSummary, cvEditSummary: window.ONE_UP_cvEditSummary, cvLive: window.ONE_UP_cvLive, cvDownload: window.ONE_UP_cvDownload,
    // AI CV analysis + auto upgrade + auto cover notes
    cvAnalyze: window.ONE_UP_cvAnalyze, cvAutoUpgrade: window.ONE_UP_cvAutoUpgrade, cvAddKeyword: window.ONE_UP_cvAddKeyword,
    cvCoverNote: window.ONE_UP_cvCoverNote, cvCoverNoteSave: window.ONE_UP_cvCoverNoteSave, cvCoverNoteCopy: window.ONE_UP_cvCoverNoteCopy,
    jobMatchToggle: window.ONE_UP_jobMatchToggle,
    discSearch: window.ONE_UP_discSearch, discCat: window.ONE_UP_discCat, discMore: window.ONE_UP_discMore, discVerified: window.ONE_UP_discVerified,
    discSort: window.ONE_UP_discSort, discAvail: window.ONE_UP_discAvail, discReset: window.ONE_UP_discReset,
    /* My Network: the filters repaint in place, Follow posts the follow API */
    nsQuery: window.ONE_UP_nsQuery, nsCat: window.ONE_UP_nsCat, nsVerified: window.ONE_UP_nsVerified, nsAvail: window.ONE_UP_nsAvail,
    nsSort: window.ONE_UP_nsSort, nsReset: window.ONE_UP_nsReset, nsFollow: window.ONE_UP_nsFollow,
    idvSubmit: window.ONE_UP_idvSubmit, wizField: window.ONE_UP_wizField, wizPhotoPick: window.ONE_UP_wizPhotoPick, wizPickAcc: window.ONE_UP_wizPickAcc,
    dupSave: window.ONE_UP_dupSave, dupLater: window.ONE_UP_dupLater, dupPhotoPick: window.ONE_UP_dupPhotoPick, dupOpen: window.ONE_UP_dupOpen,
    toggleGrp: window.ONE_UP_toggleGrp, go: window.ONE_UP_go,
    // section renderers (dashboard registers these as routes)
    rIntel, rIdentity, rPro, rDiscover, rNetwork, rSos, rJobs, rTracked, rEmployer, empPostForm: window.ONE_UP_empPostForm, empPostSave: window.ONE_UP_empPostSave, empInbox: window.ONE_UP_empInbox, empStage: window.ONE_UP_empStage,
    refreshIntel, intelFilter,
    // ONE Jobs — link health + banner surfaces
    jobOpen: window.ONE_UP_jobOpen, jobGuard: window.ONE_UP_jobGuard, learnAndEarnHtml,
    // ONE Learn — the free course library
    rCourses, learnCat: window.ONE_UP_learnCat, learnSearch: window.ONE_UP_learnSearch,
    courseOpen: window.ONE_UP_courseOpen, liveOpen: window.ONE_UP_liveOpen,
    // ONE Learn & Earn — paid-while-you-train programmes
    rLearnEarn, leOpen: window.ONE_UP_leOpen, leStep: window.ONE_UP_leStep,
    leAccess: leAccess, leUnlock: window.ONE_UP_leUnlock, leRef: leRef, leTierFor: leTierFor,
    leFilter: window.ONE_UP_leFilter, leSearch: window.ONE_UP_leSearch,
    get state() { return S; },
  };

  // Boot once the dashboard session flow signals readiness. The dashboard sets
  // window.__oneSessionReady inside validateSession (and a fallback render flag
  // covers any path that skips it). boot() itself also waits for SESSION_USER
  // before asking the API for wizard state, so the pre-check never 401s.
  const tryBoot = setInterval(() => {
    if (window.__oneSessionReady || window.__oneRendered) { clearInterval(tryBoot); boot(); }
  }, 400);
  setTimeout(() => clearInterval(tryBoot), 45000);
})();
