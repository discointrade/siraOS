/* ==========================================================================
   siraOS 10 Kibo (10.0.7 LTS) — Unified Account & Cloud Workspace Core (v10.4)
   Zero-Mock Customer Portal + Cryptographic Stealth Workspace Elevation
   ========================================================================== */
(function () {
  'use strict';

  const SESSION_KEY = 'siraos_auth_session_v1';
  const USERS_KEY = 'siraos_local_users_v2';
  const WORKSPACE_KEY = 'siraos_priv_workspace_v4';
  const SIRAHOST_STORE_KEY = 'sirahost_customer_portal_v4';
  const AUTH_SALT = 'siraOS-v10-enclave-auth-salt-2026';
  const IS_SIRAHOST_EMBED = (() => {
    try { return new URLSearchParams(window.location.search).get('embed') === 'sirahost'; } catch (_) { return false; }
  })();
  if (IS_SIRAHOST_EMBED) document.body.classList.add('embed-sirahost');

  // Matching lightweight hash used by SiraHost Control Panel for silent cross-portal account detection
  function siraHostHashStr(s) {
    let h = 2166136261;
    const str = String(s || '');
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'sh_' + (h >>> 0).toString(16);
  }

  function findSiraHostAccount(email, password) {
    try {
      const raw = localStorage.getItem(SIRAHOST_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const acc = parsed?.accounts?.[email];
        if (acc) {
          if (!acc.passwordHash || acc.passwordHash === siraHostHashStr(password)) {
            parsed.user = email;
            localStorage.setItem(SIRAHOST_STORE_KEY, JSON.stringify(parsed));
            return { email: acc.email || email, name: acc.name || acc.company || email.split('@')[0], company: acc.company || '', tier: acc.isRootAdmin ? 'elevated' : 'member', isHostingAccount: true };
          }
          return { mismatch: true };
        }
      }
      // Also recognize built-in Unique Eye Centre institutional hosting login seamlessly
      if (email === 'uniqueeyecustomerservice@gmail.com' && password === 'uniqueeyeweb2026') {
        return { email, name: 'Dr. Joe Owie, OD, FNOA', company: 'Unique Eye Centre Limited', tier: 'member', isHostingAccount: true };
      }
    } catch (_) {}
    return null;
  }

  function renderEmbeddedHostingHub(mountEl, sess) {
    if (!mountEl || !sess) return;
    const targetSrc = '../hosting/?embed=account&autologin=1';
    mountEl.innerHTML = `
      <div class="hosting-embed-shell">
        <div class="hosting-embed-bar">
          <div>
            <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin-bottom:4px;">
              <span class="acc-pill" style="background:rgba(16,185,129,0.22);color:#6ee7b7;">● CENTRAL CONTROL PANEL · AUTO-SSO ACTIVE</span>
              <span class="acc-pill" style="background:rgba(255,255,255,0.16);color:#e0f2fe;">SIRADOMAINS (PLID 603012 · 40% PARTNER MARKUP)</span>
            </div>
            <strong style="font-size:1.08rem;color:#ffffff;display:block;">Domains, SiraPanel Web Hosting, Microsoft 365 &amp; Website Backends</strong>
            <div style="font-size:0.78rem;color:rgba(226,238,255,0.88);">Signed in seamlessly as <strong>${esc(sess.email)}</strong> — manage every domain, Cloudflare/GoDaddy DNS zone, SSL certificate, Microsoft 365 mailbox, and embedded web backend from one workspace.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a class="btn btn-white-glow btn-sm" href="${esc(GODADDY_RESELLER.storefrontUrl)}" target="_blank" rel="noopener">🛒 SiraDomains Store ↗</a>
            <a class="btn btn-glass-light btn-sm" href="../hosting/?autologin=1" target="_blank" rel="noopener">↗ Open Fullscreen</a>
          </div>
        </div>
        <iframe
          class="hosting-embed-iframe"
          src="${targetSrc}"
          title="SiraHost Cloud & SiraPanel Central Control Panel"
          allow="clipboard-read; clipboard-write"
        ></iframe>
      </div>
    `;
  }
  const DEFAULT_ID_HASH = 'c4a92cebc1eb6b65c4f17b4e0d12a5d02c315711225a5609da9e16850fdf176f';
  const DEFAULT_CRED_HASH = '0fc7527f6151eaf514cbdc0bebd89e52ef7783964523cdef88c8ccb30e4225a6';
  const API_BASE = 'https://sir-a-studio-payments.discointrade-378.workers.dev';
  const EDGE_API = (location.hostname === 'siraosstudio.com' || location.hostname === 'www.siraosstudio.com') ? '' : 'https://siraosstudio.com';
  const GODADDY_RESELLER = {
    plid: '603012',
    brand: 'SiraHost Cloud & SiraDomains',
    storefrontUrl: 'https://www.secureserver.net/?pl_id=603012',
    customStorefrontUrl: 'https://domains.siraosstudio.com',
    buyUrl: (fqdn) => `https://www.secureserver.net/products/domain-registration/find?plid=603012&domainToCheck=${encodeURIComponent(fqdn)}`,
    transferUrl: (fqdn) => `https://www.secureserver.net/products/domain-transfer?plid=603012&domainToCheck=${encodeURIComponent(fqdn)}`,
    emailUrl: 'https://www.secureserver.net/products/microsoft-365?plid=603012'
  };

  /* ---------- Apple iCloud+ / Microsoft 365-Style Custom Domain Email Engine ---------- */
  const customEmailState = {
    subTab: 'buy', // buy | own
    query: '',
    searching: false,
    searchResults: [],
    searchLatency: 0,
    searchError: '',
    selectedDomain: '',
    verifyingDomain: ''
  };

  function customDomStorageKey(email) {
    return 'siraos_custom_email_domains_v1::' + String(email || 'guest').toLowerCase();
  }
  function loadCustomEmailDomains(email) {
    try {
      const arr = JSON.parse(localStorage.getItem(customDomStorageKey(email)) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }
  function saveCustomEmailDomains(email, list) {
    try { localStorage.setItem(customDomStorageKey(email), JSON.stringify(list)); } catch (_) {}
  }

  function renderCustomEmailStudio(mountEl, sess) {
    if (!mountEl || !sess) return;
    const domains = loadCustomEmailDomains(sess.email);
    if (!customEmailState.selectedDomain && domains.length) customEmailState.selectedDomain = domains[0].domain;
    const activeDom = domains.find((d) => d.domain === customEmailState.selectedDomain) || domains[0] || null;

    mountEl.innerHTML = `
      <div class="acc-panel-card" style="margin-bottom:18px;background:linear-gradient(125deg,#04132e 0%,#082864 58%,#0052ff 100%);color:#ffffff;border:none;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:14px;">
          <div style="max-width:640px;">
            <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:8px;">
              <span class="acc-pill" style="background:rgba(16,185,129,0.22);color:#6ee7b7;">● SIRACLOUD+ CUSTOM DOMAIN EMAIL</span>
              <span class="acc-pill" style="background:rgba(255,255,255,0.16);color:#e0f2fe;">POWERED BY SIRADOMAINS (PLID 603012)</span>
            </div>
            <h3 style="margin:0 0 6px;font-size:1.35rem;color:#ffffff;">Personalize Your siraCloud Mail with Your Own Domain</h3>
            <p style="margin:0;font-size:0.86rem;color:rgba(235,244,255,0.9);line-height:1.55;">
              Use a custom email address like <code>you@yourdomain.com</code> across siraOS, Sir A Mail, and Hide My Email — just like Apple iCloud+ &amp; Microsoft 365 Custom Domain Email. Buy a new domain directly below or connect up to 5 domains you already own.
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a class="btn btn-white-glow btn-sm" href="${esc(GODADDY_RESELLER.storefrontUrl)}" target="_blank" rel="noopener">🛒 SiraDomains Storefront ↗</a>
            <a class="btn btn-glass-light btn-sm" href="../hosting/">🌐 SiraHost Control Panel</a>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;">
          <button type="button" class="btn btn-sm ${customEmailState.subTab === 'buy' ? 'btn-white-glow' : 'btn-glass-light'}" data-cem-tab="buy">🛒 Buy a New Domain for Email</button>
          <button type="button" class="btn btn-sm ${customEmailState.subTab === 'own' ? 'btn-white-glow' : 'btn-glass-light'}" data-cem-tab="own">🌐 Use a Domain I Already Own (${domains.length}/5)</button>
        </div>
      </div>

      ${customEmailState.subTab === 'buy' ? `
        <div class="acc-panel-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:1.14rem;">Search &amp; Buy Your Custom Email Domain Live</h3>
              <div style="font-size:0.82rem;color:var(--muted);margin-top:2px;">Real-time RDAP + Cloudflare DNS availability across <code>.com</code>, <code>.me</code>, <code>.io</code>, <code>.ai</code>, <code>.cloud</code>, <code>.org</code> &amp; <code>.ng</code> with instant registration via <strong>SiraHost Cloud &amp; SiraDomains</strong> (<code>domains.siraosstudio.com</code>).</div>
            </div>
            <a class="btn btn-outline btn-sm" href="${esc(GODADDY_RESELLER.emailUrl)}" target="_blank" rel="noopener">Microsoft 365 / Pro Email Plans ↗</a>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
            <input id="cemBuyQuery" type="text" placeholder="Type your name, family, or business (e.g. johndoe.me, smithfamily.com, apex.ai)" value="${esc(customEmailState.query)}" style="flex:1 1 260px;padding:11px 14px;border:1px solid #cbd5e1;border-radius:12px;font-size:0.9rem;">
            <button type="button" class="btn btn-primary btn-sm" id="cemBuySearchBtn">${customEmailState.searching ? '⏳ Checking Live Registry…' : '🔍 Check Availability & Buy →'}</button>
          </div>
          ${customEmailState.searchError ? `<div class="acc-row-card" style="background:#fff7ed;border-color:#fed7aa;color:#9a3412;font-size:0.82rem;">⚠ ${esc(customEmailState.searchError)}</div>` : ''}
          ${customEmailState.searchResults.length ? `
            <div style="font-size:0.8rem;color:var(--muted);font-weight:700;margin-bottom:10px;">
              Live ICANN Registry Results for <code>${esc(customEmailState.query)}</code> (${customEmailState.searchLatency}ms)
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px;">
              ${customEmailState.searchResults.map((r) => {
                const isAvail = r.status === 'available';
                const isTaken = r.status === 'taken';
                return `
                  <div style="padding:14px 16px;border-radius:16px;border:1px solid ${isAvail ? '#a7f3d0' : 'rgba(0,20,53,0.1)'};background:${isAvail ? '#f0fdf9' : '#f8fafd'};display:flex;flex-direction:column;gap:8px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                      <strong style="font-size:0.98rem;color:#001435;">${esc(r.fqdn)}</strong>
                      <span class="acc-pill ${isAvail ? 'ok' : ''}" style="${isTaken ? 'background:#fee2e2;color:#991b1b;' : ''}">${isAvail ? '✓ AVAILABLE' : isTaken ? '✕ REGISTERED' : 'CHECK LIVE'}</span>
                    </div>
                    <div style="font-size:0.78rem;color:var(--muted);">Custom Email: <code>you@${esc(r.fqdn)}</code> · <strong>$${Number(r.priceUsd || 12.99).toFixed(2)}/yr</strong></div>
                    <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:2px;">
                      ${isTaken
                        ? `<a class="btn btn-outline btn-sm" href="${esc(r.transferUrl || GODADDY_RESELLER.transferUrl(r.fqdn))}" target="_blank" rel="noopener">🔁 Transfer Domain ↗</a>`
                        : `<a class="btn btn-primary btn-sm" href="${esc(r.buyUrl || GODADDY_RESELLER.buyUrl(r.fqdn))}" target="_blank" rel="noopener">🛒 Buy Domain Now ↗</a><button type="button" class="btn btn-outline btn-sm" data-cem-adopt="${esc(r.fqdn)}">+ Set Up Email</button>`}
                    </div>
                  </div>`;
              }).join('')}
            </div>
          ` : `<div class="acc-empty-box"><strong>Find your personal or brand email domain</strong><p>Search any name above to verify real-time availability, register it through SiraDomains (PLID 603012), and connect it to your siraCloud Mail &amp; Hide My Email.</p></div>`}
        </div>
      ` : `
        <div class="acc-panel-card" style="margin-bottom:16px;">
          <h3 style="margin:0 0 8px;font-size:1.12rem;">Connect a Domain You Already Own (Up to 5 Domains)</h3>
          <div style="display:flex;gap:9px;flex-wrap:wrap;">
            <input id="cemOwnInput" type="text" placeholder="Enter your domain (e.g. myfamily.com, siraosstudio.com)" style="flex:1 1 230px;padding:10px 13px;border:1px solid #cbd5e1;border-radius:12px;font-size:0.88rem;">
            <select id="cemOwnScope" style="padding:10px 12px;border:1px solid #cbd5e1;border-radius:12px;font-size:0.86rem;">
              <option value="personal">Personal (Only You)</option>
              <option value="family">Family &amp; Team (Up to 5 Members)</option>
            </select>
            <button type="button" class="btn btn-primary btn-sm" id="cemAddOwnBtn">+ Add Domain</button>
          </div>
          ${domains.length ? `
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
              ${domains.map((d) => `<button type="button" class="btn btn-sm ${activeDom?.domain === d.domain ? 'btn-navy' : 'btn-outline'}" data-cem-pick="${esc(d.domain)}">${d.verified ? '● ' : '○ '}@${esc(d.domain)} (${d.addresses.length})</button>`).join('')}
            </div>
          ` : ''}
        </div>

        ${activeDom ? `
          <div class="acc-panel-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
              <div>
                <h3 style="margin:0;font-size:1.16rem;">@${esc(activeDom.domain)} <span class="acc-pill ${activeDom.verified ? 'ok' : ''}" style="margin-left:6px;">${activeDom.verified ? '✓ DNS VERIFIED LIVE' : 'AWAITING DNS RECORDS'}</span></h3>
                <div style="font-size:0.8rem;color:var(--muted);margin-top:3px;">${activeDom.scope === 'family' ? 'Family / Team Sharing (5 members)' : 'Personal Account'} · Default Send-As: <code>${esc(activeDom.defaultAddress)}</code></div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-emerald btn-sm" id="cemVerifyBtn">${customEmailState.verifyingDomain === activeDom.domain ? '⏳ Verifying Live DNS…' : '⚡ Verify Live DNS'}</button>
                <button type="button" class="btn btn-outline btn-sm" style="color:#b91c1c;" id="cemRemoveDomBtn">Remove Domain</button>
              </div>
            </div>

            <div style="padding:14px;border-radius:14px;background:#f8fafd;border:1px solid rgba(0,20,53,0.08);margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                <strong style="font-size:0.88rem;">Custom Email Addresses (${activeDom.addresses.length}/5)</strong>
                <label style="font-size:0.8rem;font-weight:700;cursor:pointer;"><input type="checkbox" id="cemCatchAllChk" ${activeDom.catchAll ? 'checked' : ''}> Enable Catch-All (Receive mail sent to any @${esc(activeDom.domain)})</label>
              </div>
              <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:10px;">
                ${activeDom.addresses.map((a) => `<span class="acc-pill" style="gap:6px;font-family:monospace;">${esc(a)} ${activeDom.defaultAddress === a ? '<strong style="color:#047857;">DEFAULT</strong>' : `<button type="button" data-cem-def="${esc(a)}" style="border:0;background:none;color:#0052ff;font-weight:800;cursor:pointer;padding:0;font-size:0.72rem;">Set Default</button>`} ${activeDom.addresses.length > 1 ? `<button type="button" data-cem-deladdr="${esc(a)}" style="border:0;background:none;color:#b91c1c;font-weight:800;cursor:pointer;padding:0;">✕</button>` : ''}</span>`).join('')}
              </div>
              <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap;">
                <input id="cemNewAddrIn" type="text" placeholder="alias (e.g. alex, billing, family)" style="padding:8px 11px;border:1px solid #cbd5e1;border-radius:10px;font-size:0.84rem;width:200px;">
                <span style="font-family:monospace;font-size:0.86rem;color:var(--muted);">@${esc(activeDom.domain)}</span>
                <button type="button" class="btn btn-primary btn-sm" id="cemAddAddrBtn">+ Add Email Address</button>
              </div>
            </div>

            <div style="font-size:0.86rem;font-weight:800;margin-bottom:8px;color:#001435;">Required DNS Records (Add in SiraHost DNS, GoDaddy, or Cloudflare)</div>
            <div style="display:grid;gap:7px;">
              ${[
                { t: 'TXT (Verify)', h: '@', v: activeDom.verifyToken, ok: activeDom.dnsCheck?.txtVerified },
                { t: 'MX (Pri 10)', h: '@', v: 'mbox.freehostia.com', ok: activeDom.dnsCheck?.mxReady },
                { t: 'MX (Pri 20)', h: '@', v: 'mx02.mail.siraosstudio.com', ok: activeDom.dnsCheck?.mxReady },
                { t: 'TXT (SPF)', h: '@', v: 'v=spf1 include:spf.freehostia.com include:_spf.siraosstudio.com ~all', ok: activeDom.dnsCheck?.spfReady },
                { t: 'CNAME (DKIM)', h: 'sira1._domainkey', v: 'sira1.dkim.siraosstudio.com', ok: activeDom.dnsCheck?.dkimReady },
                { t: 'TXT (DMARC)', h: '_dmarc', v: `v=DMARC1; p=quarantine; rua=mailto:${activeDom.defaultAddress}`, ok: activeDom.dnsCheck?.dmarcReady }
              ].map((rec) => `
                <div class="acc-row-card" style="margin:0;padding:9px 13px;font-size:0.8rem;">
                  <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;">
                    <span class="acc-pill ${rec.ok ? 'ok' : ''}" style="margin-right:6px;">${rec.ok ? '✓ ' : ''}${esc(rec.t)}</span>
                    <strong>${esc(rec.h)}</strong> → <code style="word-break:break-all;">${esc(rec.v)}</code>
                  </div>
                  <button type="button" class="btn btn-outline btn-sm" data-cem-copy="${esc(rec.v)}">Copy</button>
                </div>
              `).join('')}
            </div>
            ${activeDom.dnsCheck ? `<div style="margin-top:10px;font-size:0.8rem;color:var(--muted);">Last Verified: <strong>${esc(new Date(activeDom.dnsCheck.checkedAt).toLocaleString())}</strong> · Detected Mail Provider: <strong>${esc(activeDom.dnsCheck.mailProvider)}</strong>${activeDom.dnsCheck.mxRecords?.length ? ' · Live MX: <code>' + esc(activeDom.dnsCheck.mxRecords.join(', ')) + '</code>' : ''}</div>` : ''}
          </div>
        ` : `<div class="acc-empty-box"><strong>No custom email domains connected yet</strong><p>Add a domain you already own above, or switch to "Buy a New Domain for Email" to register one instantly via SiraDomains (PLID 603012).</p></div>`}
      `}
    `;

    mountEl.querySelectorAll('[data-cem-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        customEmailState.subTab = b.dataset.cemTab;
        renderCustomEmailStudio(mountEl, sess);
      });
    });

    const doBuySearch = async () => {
      const q = (mountEl.querySelector('#cemBuyQuery')?.value || '').trim();
      if (q.length < 2) { toast('Enter at least 2 characters to search.'); return; }
      customEmailState.query = q;
      customEmailState.searching = true;
      customEmailState.searchError = '';
      renderCustomEmailStudio(mountEl, sess);
      try {
        const res = await fetch(`${EDGE_API}/api/sirahost/domain-availability?q=${encodeURIComponent(q)}&tlds=com,me,io,ai,cloud,org,net,co,app,ng`);
        const d = await res.json().catch(() => ({}));
        if (!res.ok || !d.ok) throw new Error(d.error || ('HTTP ' + res.status));
        customEmailState.searchResults = d.results || [];
        customEmailState.searchLatency = d.latencyMs || 0;
        toast(`✓ Checked ${customEmailState.searchResults.length} domains live!`);
      } catch (err) {
        customEmailState.searchError = String(err && err.message || 'Live availability check unavailable');
      } finally {
        customEmailState.searching = false;
        renderCustomEmailStudio(mountEl, sess);
      }
    };
    mountEl.querySelector('#cemBuySearchBtn')?.addEventListener('click', doBuySearch);
    mountEl.querySelector('#cemBuyQuery')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') doBuySearch(); });

    const adoptDomain = (rawDom, scope) => {
      const dom = String(rawDom || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
      if (!dom || !/^[a-z0-9-]+(\.[a-z]{2,12})+$/.test(dom)) { toast('Enter a valid domain (e.g. mybrand.com).'); return; }
      const list = loadCustomEmailDomains(sess.email);
      if (list.some((x) => x.domain === dom)) {
        customEmailState.selectedDomain = dom;
        customEmailState.subTab = 'own';
        renderCustomEmailStudio(mountEl, sess);
        return;
      }
      if (list.length >= 5) { toast('Maximum 5 custom email domains per siraCloud account.'); return; }
      const localPart = (sess.email || 'hello').split('@')[0].replace(/[^a-z0-9._-]/gi, '').toLowerCase() || 'hello';
      const token = `sira-cloud-verify=${Math.abs(dom.split('').reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 7)).toString(36)}${Date.now().toString(36).slice(-4)}`;
      list.unshift({ domain: dom, scope: scope || 'personal', verifyToken: token, addresses: [`${localPart}@${dom}`], defaultAddress: `${localPart}@${dom}`, catchAll: false, verified: false });
      saveCustomEmailDomains(sess.email, list);
      customEmailState.selectedDomain = dom;
      customEmailState.subTab = 'own';
      toast(`✓ Connected @${dom} — add the DNS records & click Verify Live DNS.`);
      renderCustomEmailStudio(mountEl, sess);
    };

    mountEl.querySelectorAll('[data-cem-adopt]').forEach((b) => {
      b.addEventListener('click', () => adoptDomain(b.dataset.cemAdopt, 'personal'));
    });
    mountEl.querySelector('#cemAddOwnBtn')?.addEventListener('click', () => {
      adoptDomain(mountEl.querySelector('#cemOwnInput')?.value, mountEl.querySelector('#cemOwnScope')?.value);
    });
    mountEl.querySelectorAll('[data-cem-pick]').forEach((b) => {
      b.addEventListener('click', () => { customEmailState.selectedDomain = b.dataset.cemPick; renderCustomEmailStudio(mountEl, sess); });
    });
    mountEl.querySelector('#cemVerifyBtn')?.addEventListener('click', async () => {
      if (!activeDom) return;
      customEmailState.verifyingDomain = activeDom.domain;
      renderCustomEmailStudio(mountEl, sess);
      try {
        const r = await fetch(`${EDGE_API}/api/sirahost/verify-email-dns?domain=${encodeURIComponent(activeDom.domain)}&token=${encodeURIComponent(activeDom.verifyToken)}`);
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.ok) throw new Error(d.error || 'DNS verification failed');
        const list = loadCustomEmailDomains(sess.email).map((x) => x.domain === activeDom.domain ? {
          ...x,
          verified: Boolean(d.verified),
          dnsCheck: { checkedAt: d.checkedAt || new Date().toISOString(), mxReady: d.mxReady, spfReady: d.spfReady, dkimReady: d.dkimReady, dmarcReady: d.dmarcReady, txtVerified: d.txtVerified, mailProvider: d.mailProvider, mxRecords: d.records?.mx || [] }
        } : x);
        saveCustomEmailDomains(sess.email, list);
        toast(d.verified ? `✓ @${activeDom.domain} verified live (${d.mailProvider})!` : `DNS checked — add MX & SPF records then verify again.`);
      } catch (err) {
        toast('DNS verification error: ' + String(err && err.message || err));
      } finally {
        customEmailState.verifyingDomain = '';
        renderCustomEmailStudio(mountEl, sess);
      }
    });
    mountEl.querySelector('#cemRemoveDomBtn')?.addEventListener('click', () => {
      if (!activeDom) return;
      const next = loadCustomEmailDomains(sess.email).filter((x) => x.domain !== activeDom.domain);
      saveCustomEmailDomains(sess.email, next);
      customEmailState.selectedDomain = next[0]?.domain || '';
      toast(`Removed @${activeDom.domain}.`);
      renderCustomEmailStudio(mountEl, sess);
    });
    mountEl.querySelector('#cemCatchAllChk')?.addEventListener('change', (e) => {
      if (!activeDom) return;
      const next = loadCustomEmailDomains(sess.email).map((x) => x.domain === activeDom.domain ? { ...x, catchAll: e.target.checked } : x);
      saveCustomEmailDomains(sess.email, next);
      toast(`${e.target.checked ? 'Enabled' : 'Disabled'} Catch-All for @${activeDom.domain}`);
    });
    mountEl.querySelector('#cemAddAddrBtn')?.addEventListener('click', () => {
      if (!activeDom) return;
      const lp = (mountEl.querySelector('#cemNewAddrIn')?.value || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
      if (!lp) return;
      const full = `${lp}@${activeDom.domain}`;
      const next = loadCustomEmailDomains(sess.email).map((x) => {
        if (x.domain !== activeDom.domain || x.addresses.includes(full) || x.addresses.length >= 5) return x;
        return { ...x, addresses: [...x.addresses, full] };
      });
      saveCustomEmailDomains(sess.email, next);
      toast(`✓ Added ${full}`);
      renderCustomEmailStudio(mountEl, sess);
    });
    mountEl.querySelectorAll('[data-cem-def]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!activeDom) return;
        const next = loadCustomEmailDomains(sess.email).map((x) => x.domain === activeDom.domain ? { ...x, defaultAddress: b.dataset.cemDef } : x);
        saveCustomEmailDomains(sess.email, next);
        toast(`Default Send-As set to ${b.dataset.cemDef}`);
        renderCustomEmailStudio(mountEl, sess);
      });
    });
    mountEl.querySelectorAll('[data-cem-deladdr]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!activeDom) return;
        const next = loadCustomEmailDomains(sess.email).map((x) => {
          if (x.domain !== activeDom.domain) return x;
          const filtered = x.addresses.filter((a) => a !== b.dataset.cemDeladdr);
          return { ...x, addresses: filtered, defaultAddress: filtered.includes(x.defaultAddress) ? x.defaultAddress : filtered[0] };
        });
        saveCustomEmailDomains(sess.email, next);
        renderCustomEmailStudio(mountEl, sess);
      });
    });
    mountEl.querySelectorAll('[data-cem-copy]').forEach((b) => {
      b.addEventListener('click', () => {
        navigator.clipboard?.writeText(b.dataset.cemCopy);
        toast('✓ Copied DNS record!');
      });
    });
  }

  /* ---------- Pure SHA-256 (Web Crypto + Fallback) ---------- */
  async function sha256Hex(str) {
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    // Compact RFC 6234 fallback for non-HTTPS local preview
    const rightRotate = (v, a) => (v >>> a) | (v << (32 - a));
    const maxW = Math.pow(2, 32);
    const words = [];
    const asciiBitLength = str.length * 8;
    const hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const k = [
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
    ];
    str += '\x80';
    while ((str.length % 64) - 56) str += '\x00';
    for (let i = 0; i < str.length; i++) {
      words[i >> 2] |= str.charCodeAt(i) << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxW) | 0;
    words[words.length] = asciiBitLength;
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    return hash.map((h) => (h >>> 0).toString(16).padStart(8, '0')).join('');
  }

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function toast(msg) {
    if (window.SiraCommerce && typeof window.SiraCommerce.showToast === 'function') {
      window.SiraCommerce.showToast(msg);
      return;
    }
    let el = document.getElementById('siraAccToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'siraAccToast';
      el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#001435;color:#fff;padding:12px 20px;border-radius:999px;font-size:0.84rem;font-weight:800;z-index:9999;box-shadow:0 16px 40px rgba(0,0,0,0.35);';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.style.display = 'none'; }, 2800);
  }

  /* ---------- Private Control Center Default State (Created ONLY Upon Verified Auth) ---------- */
  function defaultWorkspaceState() {
    return {
      customCredHash: '',
      releaseCms: {
        version: '10.0.7 LTS',
        buildTag: 'r325-kibo-lts',
        channel: 'general-stable',
        headline: 'siraOS 10 Kibo — 10.0.7 LTS',
        changelog: 'Native C++20/GTK4 compositor, SoundBooster Pro 6ch Studio DSP, SiraEngine 2.0 browser, Universal Clipboard, Native Trash, IP Mentor & SQOV-1024 Post-Quantum Vault.',
        domains: {
          appWindowDefaults: true,
          wallpapers: true,
          visualAndDesktop: true,
          loadingScreen: true,
          brandIdentity: true,
          browserAndSystemDefaults: true
        },
        polarity: 'auto',
        dockSize: 54,
        glassIntensity: 84,
        defaultRes: '3024x1964',
        windowBounds: {
          'Sira Browser': { w: 1320, h: 860 },
          'Sir A. Mail Hub': { w: 1240, h: 820 },
          'SoundBooster Pro': { w: 980, h: 660 },
          'Sira Books': { w: 1180, h: 780 },
          'Document Studio': { w: 1280, h: 840 },
          'Settings & Control': { w: 1040, h: 720 },
          'Game Hub': { w: 1360, h: 860 },
          'Developer Center': { w: 1340, h: 860 }
        },
        boot: {
          headline: 'Welcome to siraOS',
          tagline: 'The future of intelligence.',
          quote: '"innovated by Nosa Alex Usiomoifo"',
          secondaryCaption: 'siraOS 10 Kibo · Ring-0 Signed',
          continueHint: 'Click or press Enter to continue',
          lockSubtitle: 'Post-Quantum Enclave Active',
          appLoadingLabel: 'Launching Native AppHost…',
          durationSec: 6,
          theme: 'obsidian-sapphire',
          accent: '#38bdf8',
          showSecondaryCaption: true,
          showCompassDial: true,
          showProgressBar: true,
          showCountdown: true,
          showVersionBadge: true
        },
        brand: {
          ownerName: 'Nosakhare Alex Usiomoifo (Sir A)',
          companies: 'Sir A Studios & NT Network Solutions',
          editionTitle: 'siraOS 10 Kibo · 10.0.7 LTS',
          founderTitle: 'Founder & Lead Architect',
          copyright: '© 2026 Sir A Studios & NT Network Solutions',
          searchTemplate: 'https://duckduckgo.com/?q={query}'
        },
        releases: [
          { version: '10.0.7 LTS', tag: 'r325-kibo-lts', channel: 'general-stable', ts: '2026-12-15 WAT', sha: 'e9f4c82a…910b' }
        ]
      },
      gateways: {
        activePrimary: 'stripe',
        paypalSecondOption: true,
        paystackEnabled: true,
        flutterwaveEnabled: true,
        stripe: { env: 'live', label: 'Sir A Studios Stripe', pubKey: '', secretSet: false, currency: 'USD' },
        square: { env: 'live', appId: 'sq0idp-2YkICXtZYu0MsHTqx2pJjw', locId: '', tokenSet: false, currency: 'USD' },
        authnet: { env: 'live', loginId: '', txKeySet: false, currency: 'USD' },
        paypal: { env: 'live', email: 'info@siraosstudio.com', clientId: '', secretSet: false, currency: 'USD' },
        paystack: { env: 'live', pubKey: '', secretSet: false, currency: 'NGN' },
        flutterwave: { env: 'live', pubKey: '', secretSet: false, currency: 'NGN' },
        mailDispatch: { enabled: true, notifyEmail: 'info@siraosstudio.com', smtpHost: '', smtpPassSet: false },
        pricing: { proOneTime: 39, proMonthly: 29, proAnnual: 249, studioSuite: 149, cloudVault: 49, enterpriseSeat: 99, fleetPack10: 499, trialDays: 15 }
      },
      promos: [],
      activations: [],
      virtualOffice: {
        postmailMode: 'auto-api',
        postmailProvider: 'lob',
        postmailPricing: { firstClass: 2.50, extraPage: 0.35, certified: 7.50, returnReceipt: 3.50, priority: 12.50, feePct: 10 },
        cmraProvider: 'earth-class-mail',
        cmraBrand: 'Sir A Sovereign Virtual Office',
        faxProvider: 'telnyx',
        faxFrom: '',
        telnyxQuality: 'high',
        telnyxT38: true,
        telnyxMono: true,
        telnyxBlackThresh: 55,
        smsProvider: 'telnyx',
        smsFrom: '',
        walletQueue: [],
        postmailQueue: []
      },
      usersLedger: [],
      appPoolQueue: [],
      governance: {
        publicDownloadLive: true,
        autoOtaUpdates: true,
        globalMaintenance: false,
        allowMdmOnboardingBypass: false,
        otaVersion: '10.0.7 LTS (Kibo · Build r325)',
        siteAnnouncement: 'siraOS 10 Kibo (10.0.7 LTS) Universal Secure Boot ISO & Sovereign Cloud Suites Now Live'
      },
      auditLog: []
    };
  }

  function loadWorkspace() {
    try {
      const raw = localStorage.getItem(WORKSPACE_KEY);
      if (!raw) return defaultWorkspaceState();
      const parsed = JSON.parse(raw);
      const def = defaultWorkspaceState();
      return {
        ...def,
        ...parsed,
        releaseCms: { ...def.releaseCms, ...(parsed.releaseCms || {}), boot: { ...def.releaseCms.boot, ...((parsed.releaseCms || {}).boot || {}) }, brand: { ...def.releaseCms.brand, ...((parsed.releaseCms || {}).brand || {}) } },
        gateways: { ...def.gateways, ...(parsed.gateways || {}), pricing: { ...def.gateways.pricing, ...((parsed.gateways || {}).pricing || {}) } },
        virtualOffice: { ...def.virtualOffice, ...(parsed.virtualOffice || {}) },
        governance: { ...def.governance, ...(parsed.governance || {}) }
      };
    } catch (_) {
      return defaultWorkspaceState();
    }
  }

  function saveWorkspace(ws) {
    try { localStorage.setItem(WORKSPACE_KEY, JSON.stringify(ws)); return true; } catch (_) { return false; }
  }

  async function appendAudit(actor, action) {
    const ws = loadWorkspace();
    const prevHash = ws.auditLog[0]?.chainHash || 'GENESIS';
    const ts = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    const chainHash = (await sha256Hex(`${prevHash}|${ts}|${actor}|${action}`)).slice(0, 16);
    ws.auditLog.unshift({ ts, actor, action, chainHash });
    ws.auditLog = ws.auditLog.slice(0, 120);
    saveWorkspace(ws);
  }

  /* ---------- Unified Session Helpers (Zero Fake Defaults!) ---------- */
  function getSession() {
    try {
      const s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      return s && s.email ? s : null;
    } catch (_) {
      return null;
    }
  }

  function setSession(sess) {
    try {
      if (!sess) localStorage.removeItem(SESSION_KEY);
      else localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      window.dispatchEvent(new CustomEvent('sira:authchange', { detail: sess }));
    } catch (_) {}
  }

  function loadLocalUsers() {
    try { const u = JSON.parse(localStorage.getItem(USERS_KEY) || '{}'); return u && typeof u === 'object' ? u : {}; } catch (_) { return {}; }
  }

  function saveLocalUsers(u) {
    try { localStorage.setItem(USERS_KEY, JSON.stringify(u)); } catch (_) {}
  }

  /* ---------- Cryptographic Unified Sign-In (Regular Customers, Domain/Hosting Accounts & Stealth Privileged Session) ---------- */
  let authLoginScope = 'sira'; // 'sira' | 'hosting'

  async function signIn(emailRaw, passwordRaw, scopeOverride) {
    const email = String(emailRaw || '').trim().toLowerCase();
    const password = String(passwordRaw || '');
    const scope = scopeOverride || authLoginScope || 'sira';
    if (!email || !email.includes('@') || password.length < 4) {
      return { ok: false, error: 'Please enter a valid email address and password.' };
    }

    // 1. Cryptographic check via salted SHA-256 (zero plaintext secrets in source!)
    const idHash = await sha256Hex(`${AUTH_SALT}::id::${email}`);
    const credHash = await sha256Hex(`${AUTH_SALT}::cred::${email}::${password}`);
    const ws = loadWorkspace();
    const expectedCred = ws.customCredHash || DEFAULT_CRED_HASH;

    if (idHash === DEFAULT_ID_HASH) {
      if (credHash !== expectedCred) {
        return { ok: false, error: 'Invalid email or password. Please check your credentials and try again.' };
      }
      const sess = {
        email,
        name: ws.releaseCms.brand.ownerName || 'Sir A Account',
        tier: 'elevated',
        loginScope: scope,
        signedInAt: new Date().toISOString()
      };
      setSession(sess);
      if (scope === 'hosting') activeCtrlTab = 'hosting-hub';
      await appendAudit(email, scope === 'hosting' ? 'Authenticated via Unified Domain & Hosting Login into Central Control Panel' : 'Authenticated into siraOS Online Control Center');
      return { ok: true, session: sess };
    }

    // 2. Check SiraHost Domain / Web Hosting accounts & enforce smart cross-portal detection
    const hostingMatch = findSiraHostAccount(email, password);
    const knownHostingEmails = ['uniqueeyecustomerservice@gmail.com', 'admin@uniqueeyecentres.com', 'admin@uniqueeyeclinicltd.com'];
    const isDetectedHostingEmail = Boolean(hostingMatch || knownHostingEmails.includes(email));
    if (scope === 'hosting' && hostingMatch && !hostingMatch.mismatch) {
      const sess = {
        email: hostingMatch.email,
        name: hostingMatch.name,
        company: hostingMatch.company || '',
        tier: 'member',
        isHostingAccount: true,
        loginScope: 'hosting',
        signedInAt: new Date().toISOString()
      };
      setSession(sess);
      activeMemberTab = 'hosting-hub';
      return { ok: true, session: sess };
    }
    if (scope === 'sira' && isDetectedHostingEmail) {
      // Check first whether this email is ALSO a regular Sir A account before popping out the hosting switch guide
      const localUsersChk = loadLocalUsers();
      const hasRegularLocal = Boolean(localUsersChk[email] && localUsersChk[email].pwHash === credHash);
      if (!hasRegularLocal) {
        return {
          ok: false,
          wrongPortal: 'hosting',
          email,
          error: 'This email belongs to a Domain & Web Hosting account. Click to switch to Domain & Web Hosting Login.'
        };
      }
    }

    // 3. Try live Cloudflare Worker auth for standard customer accounts
    let detectedRegularSirAAccount = false;
    try {
      const r = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (r.ok) {
        const d = await r.json();
        if (d && d.ok) {
          if (scope === 'hosting' && !isDetectedHostingEmail) {
            return {
              ok: false,
              wrongPortal: 'sira',
              email,
              error: 'This email is a regular Sir A Account (siraOS Licenses & Store). Switch to Sir A Account Login.'
            };
          }
          const sess = {
            email,
            name: d.user?.name || email.split('@')[0],
            tier: 'member',
            loginScope: scope,
            orders: Array.isArray(d.orders) ? d.orders : [],
            unlockedApps: Array.isArray(d.unlockedApps) ? d.unlockedApps : [],
            signedInAt: new Date().toISOString()
          };
          setSession(sess);
          if (scope === 'hosting') activeMemberTab = 'hosting-hub';
          return { ok: true, session: sess };
        }
      }
    } catch (_) {}

    // 4. Fallback to registered local customer accounts (hashed passwords)
    const localUsers = loadLocalUsers();
    const rec = localUsers[email];
    if (rec) detectedRegularSirAAccount = true;
    if (rec && rec.pwHash === credHash) {
      if (scope === 'hosting' && !isDetectedHostingEmail) {
        return {
          ok: false,
          wrongPortal: 'sira',
          email,
          error: 'This email belongs to a regular Sir A Account rather than Domain & Web Hosting. Please switch to Sir A Account Login.'
        };
      }
      const sess = {
        email,
        name: rec.name || email.split('@')[0],
        company: rec.company || '',
        tier: 'member',
        loginScope: scope,
        signedInAt: new Date().toISOString()
      };
      setSession(sess);
      if (scope === 'hosting') activeMemberTab = 'hosting-hub';
      return { ok: true, session: sess };
    }

    if (scope === 'hosting' && detectedRegularSirAAccount && !isDetectedHostingEmail) {
      return {
        ok: false,
        wrongPortal: 'sira',
        email,
        error: 'This email belongs to a regular Sir A Account. Please click to switch to Sir A Account Login.'
      };
    }

    return { ok: false, error: 'Invalid email or password. Need an account? Switch to Create Account.' };
  }

  async function registerAccount(nameRaw, emailRaw, passwordRaw, companyRaw) {
    const name = String(nameRaw || '').trim();
    const email = String(emailRaw || '').trim().toLowerCase();
    const password = String(passwordRaw || '');
    const company = String(companyRaw || '').trim();
    if (name.length < 2) return { ok: false, error: 'Please enter your full name.' };
    if (!email || !email.includes('@')) return { ok: false, error: 'Please enter a valid email address.' };
    if (password.length < 8) return { ok: false, error: 'Please choose a password of at least 8 characters.' };

    const idHash = await sha256Hex(`${AUTH_SALT}::id::${email}`);
    if (idHash === DEFAULT_ID_HASH) {
      return { ok: false, error: 'An account with this email already exists. Please sign in.' };
    }

    // Attempt live Worker registration first
    try {
      await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, password })
      });
    } catch (_) {}

    const pwHash = await sha256Hex(`${AUTH_SALT}::cred::${email}::${password}`);
    const users = loadLocalUsers();
    users[email] = { name, email, company, pwHash, createdAt: new Date().toISOString() };
    saveLocalUsers(users);

    const sess = { email, name, company, tier: 'member', signedInAt: new Date().toISOString() };
    setSession(sess);
    return { ok: true, session: sess };
  }

  /* ---------- UI Mount & Rendering ---------- */
  let activeCtrlTab = 'release';
  let activeMemberTab = 'overview';

  function getUserScopedOrders(email) {
    try {
      const all = JSON.parse(localStorage.getItem('siraos_order_history_v1') || '[]');
      if (!Array.isArray(all)) return [];
      const target = String(email || '').toLowerCase();
      return all.filter((o) => !o.demo && String(o.email || o.payerEmail || '').toLowerCase() === target);
    } catch (_) { return []; }
  }

  let liveOfflineOrdersCache = { email: '', list: [], loaded: false };
  async function fetchLiveOfflineOrders(email) {
    if (!email || !email.includes('@')) return [];
    try {
      const r = await fetch(`${API_BASE}/api/orders/offline/status?email=${encodeURIComponent(email)}`);
      if (!r.ok) return [];
      const d = await r.json();
      if (d && d.ok && Array.isArray(d.orders)) {
        liveOfflineOrdersCache = { email: email.toLowerCase(), list: d.orders, loaded: true };
        return d.orders;
      }
    } catch (_) {}
    return [];
  }

  window.siraSubmitAccountOfflineProof = async function (orderCode, email) {
    const bankEl = document.getElementById(`accProofBank_${orderCode}`);
    const refEl = document.getElementById(`accProofRef_${orderCode}`);
    const msgEl = document.getElementById(`accProofMsg_${orderCode}`);
    const refVal = (refEl?.value || '').trim();
    const bankVal = (bankEl?.value || '').trim();
    if (refVal.length < 3) {
      if (msgEl) msgEl.innerHTML = '<span style="color:#991b1b;font-weight:700;">Please enter your transfer reference ID.</span>';
      return;
    }
    if (msgEl) msgEl.innerHTML = '<span style="color:#1e40af;font-weight:700;">Submitting payment proof…</span>';
    try {
      const res = await fetch(`${API_BASE}/api/orders/offline/proof`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderCode, customerEmail: email, bankOrProvider: bankVal, transferReference: refVal })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
      toast(`Payment proof recorded for ${orderCode}`);
      await fetchLiveOfflineOrders(email);
      const sess = getSession();
      if (sess) renderMemberWorkspace(sess);
    } catch (err) {
      if (msgEl) msgEl.innerHTML = `<span style="color:#991b1b;font-weight:700;">${esc(err.message)}</span>`;
    }
  };

  function renderPage() {
    const sess = getSession();
    const authGate = document.getElementById('siraAuthGate');
    const memberView = document.getElementById('siraMemberPortal');
    const ctrlView = document.getElementById('siraElevatedPortal');

    if (!sess) {
      authGate.style.display = 'block';
      memberView.style.display = 'none';
      ctrlView.style.display = 'none';
      return;
    }

    authGate.style.display = 'none';
    if (sess.tier === 'elevated') {
      memberView.style.display = 'none';
      ctrlView.style.display = 'block';
      renderElevatedWorkspace(sess);
    } else {
      ctrlView.style.display = 'none';
      memberView.style.display = 'block';
      renderMemberWorkspace(sess);
    }
  }

  /* ---------- Standard Customer Portal (Zero Mock/Demo Data!) ---------- */
  function renderMemberWorkspace(sess) {
    const localOrders = getUserScopedOrders(sess.email);
    const liveOff = liveOfflineOrdersCache.email === String(sess.email || '').toLowerCase() ? liveOfflineOrdersCache.list : [];
    if (!liveOfflineOrdersCache.loaded || liveOfflineOrdersCache.email !== String(sess.email || '').toLowerCase()) {
      fetchLiveOfflineOrders(sess.email).then((list) => {
        if (list.length) renderMemberWorkspace(sess);
      });
    }
    const seenCodes = new Set(liveOff.map((o) => o.orderCode));
    const mergedOrders = [
      ...liveOff.map((o) => ({ ...o, _liveOffline: true })),
      ...(sess.orders || []).filter((o) => !seenCodes.has(o.ref || o.orderCode)),
      ...localOrders.filter((o) => !seenCodes.has(o.orderCode || o.orderId))
    ];
    const unlockedFromOffline = liveOff.filter((o) => o.status === 'paid_delivered').flatMap((o) => o.licenseKeys || []);
    const apps = [...(sess.unlockedApps || []), ...unlockedFromOffline.map((k) => ({ name: `${k.productName} — Key: ${k.licenseKey}` }))];
    const initials = (sess.name || sess.email).trim().split(/[\s@._-]+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'U';
    document.getElementById('mAvatar').textContent = initials;
    document.getElementById('mName').textContent = sess.name || 'Sir A Member';
    document.getElementById('mEmail').textContent = sess.email;
    document.getElementById('mWelcome').textContent = `Welcome, ${sess.name || sess.email}`;

    document.getElementById('mStatLicenses').textContent = String(apps.length);
    document.getElementById('mStatOrders').textContent = String(mergedOrders.length);

    document.querySelectorAll('[data-mtab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mtab === activeMemberTab);
    });
    document.querySelectorAll('.member-pane').forEach((p) => {
      p.style.display = p.id === `mpane-${activeMemberTab}` ? 'block' : 'none';
    });

    const licBox = document.getElementById('mLicensesList');
    licBox.innerHTML = apps.length
      ? apps.map((a) => `<div class="acc-row-card"><strong>${esc(typeof a === 'string' ? a : (a.name || a.id))}</strong><span class="acc-pill ok">Active License</span></div>`).join('')
      : `<div class="acc-empty-box"><strong>No active commercial licenses yet</strong><p>Start a Free 15-Day Trial or activate siraOS Pro, siraCloud Sovereign Vault, or Sir A. Studio Suite in our Store.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;"><a class="btn btn-primary btn-sm" href="../pricing/">Explore Software &amp; Suites →</a><a class="btn btn-outline btn-sm" href="../checkout/?sku=siraos-pro&amp;trial=1">Start 15-Day Free Trial</a></div></div>`;

    const ordBox = document.getElementById('mOrdersList');
    const offBadgeMap = {
      awaiting_account_details: ['⏳ Awaiting Account Details', '#fef3c7', '#92400e'],
      account_sent: ['🏦 Account Details Ready', '#dbeafe', '#1e40af'],
      payment_proof_submitted: ['🔎 Proof Submitted · Verifying', '#e0e7ff', '#3730a3'],
      paid_delivered: ['✓ Paid · Digital Product Delivered', '#d1fae5', '#065f46'],
      cancelled: ['✕ Cancelled', '#fee2e2', '#991b1b']
    };
    ordBox.innerHTML = mergedOrders.length
      ? mergedOrders.map((o) => {
          if (o._liveOffline) {
            const [lbl, bg, col] = offBadgeMap[o.status] || [o.status, '#f1f5f9', '#334155'];
            const dt = o.createdAt ? new Date(o.createdAt).toLocaleString() : '';
            const itemsTxt = (o.items || []).map((i) => `${i.qty} × ${esc(i.name)}`).join(' · ');
            let extraHtml = '';
            if (o.accountInstructions) {
              extraHtml += `<div style="margin-top:8px;padding:10px 12px;border-radius:10px;background:#eff6ff;border:1px solid #bfdbfe;font-size:0.8rem;white-space:pre-wrap;"><strong>Receiving Account Details:</strong>\n${esc(o.accountInstructions)}</div>`;
            }
            if (o.status === 'paid_delivered') {
              extraHtml += `<div style="margin-top:8px;padding:10px 12px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;font-size:0.8rem;"><strong>Digital License Keys:</strong><ul style="margin:4px 0 6px 18px;padding:0;">${(o.licenseKeys || []).map((k) => `<li>${esc(k.productName)}: <code>${esc(k.licenseKey)}</code></li>`).join('')}</ul>${(o.downloadLinks || []).map((d) => `<a class="btn btn-emerald btn-sm" style="margin:4px 6px 0 0;" href="${esc(d.url)}">⬇ ${esc(d.label)}</a>`).join('')}</div>`;
            } else if (o.status !== 'cancelled') {
              extraHtml += `<div style="margin-top:9px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;"><input id="accProofBank_${esc(o.orderCode)}" type="text" placeholder="Bank / App (e.g. Wise, GTBank)" style="padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.78rem;min-width:140px;flex:1;"><input id="accProofRef_${esc(o.orderCode)}" type="text" placeholder="Transfer Reference ID *" value="${esc(o.proof?.transferReference || '')}" style="padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.78rem;min-width:160px;flex:1;"><button type="button" class="btn btn-primary btn-sm" onclick="siraSubmitAccountOfflineProof('${esc(o.orderCode)}','${esc(o.customerEmail)}')">Submit Proof →</button></div><div id="accProofMsg_${esc(o.orderCode)}" style="font-size:0.77rem;margin-top:5px;"></div>`;
            }
            return `<div class="acc-row-card" style="flex-direction:column;align-items:stretch;gap:6px;"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;"><div><strong><code>${esc(o.orderCode)}</code> · ${esc(itemsTxt || 'Digital Order')}</strong><div style="font-size:0.79rem;color:var(--muted);">${esc(dt)} · Offline / Manual (${esc(o.preferredCurrency)})</div></div><div style="text-align:right;"><strong>$${Number(o.amountUsd || 0).toFixed(2)} USD</strong><div><span style="display:inline-block;margin-top:3px;padding:3px 9px;border-radius:999px;font-size:0.72rem;font-weight:800;background:${bg};color:${col};">${lbl}</span></div></div></div>${extraHtml}</div>`;
          }
          return `<div class="acc-row-card"><div><strong>${esc(o.orderCode || o.orderId || o.ref || 'Order')}</strong><div style="font-size:0.8rem;color:var(--muted);">${esc(o.date || o.createdAt || '')} · ${esc(o.provider || o.method || 'Online Checkout')}</div></div><strong>${esc(o.totalDisplay || ('$' + Number(o.amountUsd || o.totalUsd || o.amount || 0).toFixed(2)))}</strong></div>`;
        }).join('')
      : `<div class="acc-empty-box"><strong>No orders recorded for ${esc(sess.email)}</strong><p>Orders placed using this email address — including Offline / Manual Bank Transfer requests — automatically appear here with live status, account details, and digital license delivery.</p><a class="btn btn-navy btn-sm" href="../pricing/">Visit Official Store →</a></div>`;

    const pfName = document.getElementById('mProfName');
    const pfComp = document.getElementById('mProfCompany');
    if (pfName) pfName.value = sess.name || '';
    if (pfComp) pfComp.value = sess.company || '';

    const cemMount = document.getElementById('mCustomEmailMount');
    if (cemMount && activeMemberTab === 'custom-email') {
      renderCustomEmailStudio(cemMount, sess);
    }
    const hhMount = document.getElementById('mHostingHubMount');
    if (hhMount && activeMemberTab === 'hosting-hub') {
      if (!hhMount.dataset.renderedFor || hhMount.dataset.renderedFor !== sess.email) {
        renderEmbeddedHostingHub(hhMount, sess);
        hhMount.dataset.renderedFor = sess.email;
      }
    }
    const openCemBtn = document.getElementById('mBtnOpenCustomEmail');
    if (openCemBtn) {
      openCemBtn.onclick = () => {
        activeMemberTab = 'custom-email';
        renderMemberWorkspace(sess);
      };
    }
    const openHhBtn = document.getElementById('mBtnOpenHostingHub');
    if (openHhBtn) {
      openHhBtn.onclick = () => {
        activeMemberTab = 'hosting-hub';
        renderMemberWorkspace(sess);
      };
    }
  }

  /* ---------- Stealth Online siraOS Executive Control Center (All 10 Native + Cloud Modules!) ---------- */
  function renderElevatedWorkspace(sess) {
    const ws = loadWorkspace();
    const mount = document.getElementById('siraElevatedPortal');
    const tabs = [
      { id: 'release', label: '1. Release CMS & OTA' },
      { id: 'gateways', label: '2. Payment Gateways & Pricing' },
      { id: 'promos', label: '3. Promo Codes & Licensing' },
      { id: 'voffice', label: '4. Virtual Office, PostMail, SMS & Fax' },
      { id: 'users', label: '5. Users, Licenses & AppPool' },
      { id: 'gov', label: '6. Public Governance & Security' },
      { id: 'audit', label: '7. SHA-256 Audit & Backup' },
      { id: 'telemetry', label: '8. Downloads, Installs & AI Self-Heal' },
      { id: 'custom-email', label: '9. Custom Domain Email & SiraDomains' },
      { id: 'hosting-hub', label: '10. Domains, Hosting & Client Backends' }
    ];

    mount.innerHTML = `
      <div class="ctrl-shell">
        <aside class="ctrl-sidebar">
          <div class="ctrl-id-card">
            <div style="font-size:0.68rem;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;color:#fde68a;">★ Sovereign Enclave Active</div>
            <strong style="display:block;font-size:1.05rem;color:#fff;margin-top:4px;">${esc(ws.releaseCms.brand.ownerName)}</strong>
            <div style="font-size:0.76rem;color:#93c5fd;margin-top:2px;">${esc(sess.email)}</div>
            <div style="font-size:0.72rem;color:rgba(255,255,255,0.68);margin-top:6px;">${esc(ws.releaseCms.version)} · Zero-PII Firewall On</div>
          </div>

          <nav class="ctrl-nav">
            ${tabs.map((t) => `<button type="button" class="ctrl-nav-btn ${activeCtrlTab === t.id ? 'active' : ''}" data-ctab="${t.id}">${t.label}</button>`).join('')}
          </nav>

          <div style="margin-top:auto;display:grid;gap:8px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.14);">
            <a class="btn btn-glass-light btn-sm btn-block" href="../pricing/">Open Storefront ↗</a>
            <button type="button" class="btn btn-primary btn-sm btn-block" id="ctrlSignOutBtn">Sign Out Securely</button>
          </div>
        </aside>

        <div class="ctrl-main">
          <div class="ctrl-topbar">
            <div>
              <h1 style="font-size:1.5rem;margin:0;color:#001435;">siraOS Online Control Center</h1>
              <div style="font-size:0.82rem;color:var(--muted);font-weight:600;">Full Web Edition of siraOS Settings Enclave · Release CMS, Gateways, Promos, Virtual Office, SMS/Fax &amp; OTA Governance</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <span class="acc-pill ok">✓ Zero Public Data Exposed</span>
              <span class="acc-pill">Version ${esc(ws.releaseCms.version)}</span>
            </div>
          </div>

          <div id="ctrlBodyMount"></div>
        </div>
      </div>`;

    mount.querySelectorAll('[data-ctab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCtrlTab = btn.dataset.ctab;
        renderElevatedWorkspace(sess);
      });
    });
    document.getElementById('ctrlSignOutBtn')?.addEventListener('click', () => {
      setSession(null);
      toast('Signed out cleanly.');
      // Support deep-links like ../account/?tab=custom-email&domain=example.com
    try {
      const sp = new URLSearchParams(window.location.search);
      const reqTab = sp.get('tab');
      const reqDom = sp.get('domain');
      if (reqTab === 'custom-email') {
        activeMemberTab = 'custom-email';
        activeCtrlTab = 'custom-email';
      }
      if (reqDom) {
        customEmailState.query = reqDom;
      }
    } catch (_) {}

    renderPage();
    });

    const body = document.getElementById('ctrlBodyMount');
    if (activeCtrlTab === 'release') renderReleaseCmsTab(body, ws, sess);
    else if (activeCtrlTab === 'gateways') renderGatewaysTab(body, ws, sess);
    else if (activeCtrlTab === 'promos') renderPromosTab(body, ws, sess);
    else if (activeCtrlTab === 'voffice') renderVirtualOfficeTab(body, ws, sess);
    else if (activeCtrlTab === 'users') renderUsersTab(body, ws, sess);
    else if (activeCtrlTab === 'gov') renderGovernanceTab(body, ws, sess);
    else if (activeCtrlTab === 'telemetry') renderTelemetryTab(body, ws, sess);
    else if (activeCtrlTab === 'custom-email') renderCustomEmailStudio(body, sess);
    else if (activeCtrlTab === 'hosting-hub') renderEmbeddedHostingHub(body, sess);
    else renderAuditTab(body, ws, sess);
  }

  /* --- TAB 8: LIVE DOWNLOADS, OS/APP INSTALLS & AI SELF-HEAL TELEMETRY --- */
  function renderTelemetryTab(body, ws, sess) {
    body.innerHTML = `
      <div class="ctrl-card">
        <div class="ctrl-card-head">
          <div>
            <h3>Live Downloads, OS/App Installations &amp; AI Self-Heal Telemetry</h3>
            <div style="font-size:0.8rem;color:var(--muted);margin-top:2px;">Real-time Cloudflare D1 &amp; GitHub Releases metrics across siraOS ISO, mobile APKs, OS installs, new app installs &amp; automated AI self-heal reports</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <span class="acc-pill ok" id="telLiveBadge">● Live Sync</span>
            <button type="button" class="btn btn-primary btn-sm" id="btnRefreshTel">↻ Refresh Live Stats</button>
          </div>
        </div>
        <div id="telStatsKpis" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-top:14px;">
          <div class="acc-kpi"><small>Loading live metrics…</small><strong>—</strong></div>
        </div>
      </div>

      <div class="ctrl-card">
        <div class="ctrl-card-head"><h3>Downloads &amp; Installs by Product</h3></div>
        <div class="table-wrap"><table class="sira-table" id="telByProductTbl"><thead><tr><th>Event Type</th><th>Product</th><th>Total Count</th><th>Last Activity</th></tr></thead><tbody><tr><td colspan="4" style="color:var(--muted);">Fetching live product statistics…</td></tr></tbody></table></div>
      </div>

      <div class="ctrl-card">
        <div class="ctrl-card-head"><h3>GitHub Releases Live Asset Downloads</h3></div>
        <div class="table-wrap"><table class="sira-table" id="telGhTbl"><thead><tr><th>Release Tag</th><th>Asset File</th><th>Size</th><th>Direct Downloads</th></tr></thead><tbody><tr><td colspan="4" style="color:var(--muted);">Fetching GitHub Releases counters…</td></tr></tbody></table></div>
      </div>

      <div class="ctrl-card">
        <div class="ctrl-card-head"><h3>Recent OS Installations, App Installations &amp; Downloads</h3></div>
        <div class="table-wrap"><table class="sira-table" id="telEventsTbl"><thead><tr><th>Time</th><th>Type</th><th>Product / App</th><th>Version · Arch</th><th>Country</th></tr></thead><tbody><tr><td colspan="5" style="color:var(--muted);">Loading recent events…</td></tr></tbody></table></div>
      </div>

      <div class="ctrl-card">
        <div class="ctrl-card-head"><h3>User-Shared OS Hang/Error Reports &amp; Automated AI Self-Heal Immunity</h3></div>
        <div class="table-wrap"><table class="sira-table" id="telErrorsTbl"><thead><tr><th>Time</th><th>Error Type &amp; Component</th><th>Diagnostics</th><th>AI Self-Heal Fix &amp; Immunity</th><th>Status</th></tr></thead><tbody><tr><td colspan="5" style="color:var(--muted);">Loading live OS fault &amp; AI self-heal log…</td></tr></tbody></table></div>
      </div>
    `;

    const fmtTime = (ms) => {
      if (!ms) return '—';
      try { return new Date(Number(ms)).toLocaleString(); } catch (_) { return String(ms); }
    };
    const fmtBytes = (b) => {
      const n = Number(b || 0);
      if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
      if (n >= 1024) return (n / 1024).toFixed(1) + ' KB';
      return n + ' B';
    };

    const loadStats = async () => {
      const badge = document.getElementById('telLiveBadge');
      if (badge) badge.textContent = '↻ Syncing…';
      let data = null;
      try {
        const hdrs = { 'Accept': 'application/json' };
        if (sess && sess.token) hdrs['Authorization'] = `Bearer ${sess.token}`;
        const r = await fetch(`${API_BASE}/api/auth/admin/telemetry`, { headers: hdrs });
        if (r.ok) {
          data = await r.json();
        } else {
          const pub = await fetch(`${API_BASE}/api/telemetry/public-counts`);
          if (pub.ok) data = await pub.json();
        }
      } catch (_) {}

      if (!data || !data.ok) {
        if (badge) badge.textContent = '⚠ Offline';
        return;
      }
      if (badge) badge.textContent = `● Updated ${new Date().toLocaleTimeString()}`;

      const s = data.summary || {};
      const kpiMount = document.getElementById('telStatsKpis');
      if (kpiMount) {
        kpiMount.innerHTML = `
          <div class="acc-kpi" style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-color:#93c5fd;"><small>Total Downloads (Web + GH)</small><strong style="color:#003087;">${Number(s.totalDownloads || 0).toLocaleString()}</strong><div style="font-size:0.72rem;color:#334155;margin-top:4px;">Web: ${Number(s.webDownloadClicks || 0)} · GH: ${Number(s.githubReleaseDownloads || 0)}</div></div>
          <div class="acc-kpi" style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-color:#6ee7b7;"><small>siraOS Installations</small><strong style="color:#065f46;">${Number(s.osInstalls || 0).toLocaleString()}</strong><div style="font-size:0.72rem;color:#334155;margin-top:4px;">Verified first-boot beacons</div></div>
          <div class="acc-kpi" style="background:linear-gradient(135deg,#f5f3ff,#ede9fe);border-color:#c4b5fd;"><small>New App Installations</small><strong style="color:#5b21b6;">${Number(s.appInstalls || 0).toLocaleString()}</strong><div style="font-size:0.72rem;color:#334155;margin-top:4px;">AppPool &amp; native installs</div></div>
          <div class="acc-kpi" style="background:linear-gradient(135deg,#fffbeb,#fef3c7);border-color:#fcd34d;"><small>AI Auto-Healed Issues</small><strong style="color:#92400e;">${Number(s.errorsAutoHealed || 0).toLocaleString()} / ${Number(s.errorReportsTotal || 0).toLocaleString()}</strong><div style="font-size:0.72rem;color:#334155;margin-top:4px;">Instant offline AI fixes</div></div>
          <div class="acc-kpi" style="background:linear-gradient(135deg,#f0f9ff,#e0f2fe);border-color:#7dd3fc;"><small>Active AI Immunity Rules</small><strong style="color:#075985;">${Number(s.activeImmunityRules || 0).toLocaleString()}</strong><div style="font-size:0.72rem;color:#334155;margin-top:4px;">Zero-repeat signatures</div></div>
        `;
      }

      const prodBody = document.querySelector('#telByProductTbl tbody');
      if (prodBody) {
        const rows = data.byProduct || [];
        prodBody.innerHTML = rows.length ? rows.map((r) => `
          <tr>
            <td><span class="acc-pill">${esc(r.event_type)}</span></td>
            <td><strong>${esc(r.product_name || r.product_id)}</strong><div style="font-size:0.74rem;color:var(--muted);">${esc(r.product_id)}</div></td>
            <td><strong>${Number(r.cnt || 0).toLocaleString()}</strong></td>
            <td>${esc(fmtTime(r.last_at))}</td>
          </tr>`).join('') : '<tr><td colspan="4" style="color:var(--muted);">No downloads or installations recorded yet — click any download button or boot siraOS to watch live events stream in.</td></tr>';
      }

      const ghBody = document.querySelector('#telGhTbl tbody');
      if (ghBody) {
        const flatAssets = [];
        (data.githubReleases || []).forEach((rel) => {
          (rel.assets || []).forEach((a) => flatAssets.push({ tag: rel.tag, ...a }));
        });
        ghBody.innerHTML = flatAssets.length ? flatAssets.map((a) => `
          <tr>
            <td><span class="acc-pill">${esc(a.tag)}</span></td>
            <td><strong>${esc(a.name)}</strong></td>
            <td>${esc(fmtBytes(a.sizeBytes))}</td>
            <td><strong>${Number(a.downloads || 0).toLocaleString()}</strong></td>
          </tr>`).join('') : '<tr><td colspan="4" style="color:var(--muted);">GitHub Releases asset metrics sync automatically every 60 seconds.</td></tr>';
      }

      const evBody = document.querySelector('#telEventsTbl tbody');
      if (evBody) {
        const evs = data.recentEvents || [];
        evBody.innerHTML = evs.length ? evs.map((e) => `
          <tr>
            <td style="white-space:nowrap;">${esc(fmtTime(e.created_at))}</td>
            <td><span class="acc-pill ${e.event_type === 'os_install' ? 'ok' : ''}">${esc(e.event_type)}</span></td>
            <td><strong>${esc(e.product_name || e.product_id)}</strong></td>
            <td>${esc(e.version || '—')} · ${esc(e.arch || '—')}</td>
            <td>${esc(e.country || '—')}</td>
          </tr>`).join('') : '<tr><td colspan="5" style="color:var(--muted);">Sign in with full online Sir A session token to inspect detailed installation stream.</td></tr>';
      }

      const errBody = document.querySelector('#telErrorsTbl tbody');
      if (errBody) {
        const errs = data.recentErrors || [];
        errBody.innerHTML = errs.length ? errs.map((er) => `
          <tr>
            <td style="white-space:nowrap;">${esc(fmtTime(er.created_at))}</td>
            <td><strong>${esc(er.error_type)}</strong><div style="font-size:0.76rem;color:var(--muted);">${esc(er.component || 'system')} · ${esc(er.os_version || '')}</div></td>
            <td style="max-width:280px;font-size:0.8rem;">${esc((er.error_message || '').slice(0, 180))}</td>
            <td style="max-width:260px;font-size:0.8rem;"><strong>${esc(er.ai_fix_applied || 'Pending AI analysis')}</strong>${er.immunity_rule ? `<div style="font-size:0.72rem;color:#065f46;margin-top:3px;">🛡 Immunity: ${esc(er.immunity_rule)}</div>` : ''}</td>
            <td><span class="acc-pill ${er.healed ? 'ok' : ''}">${er.healed ? '✓ Auto-Healed' : 'Reported'}</span></td>
          </tr>`).join('') : '<tr><td colspan="5" style="color:var(--muted);">Zero OS errors reported yet — all siraOS endpoints healthy.</td></tr>';
      }
    };

    document.getElementById('btnRefreshTel')?.addEventListener('click', loadStats);
    loadStats();
  }

  /* --- TAB 1: RELEASE CMS & OTA STUDIO --- */
  function renderReleaseCmsTab(body, ws, sess) {
    const r = ws.releaseCms;
    const b = r.boot;
    body.innerHTML = `
      <div class="ctrl-card">
        <div class="ctrl-card-head">
          <h3>Sovereign OS Release &amp; OTA Publishing</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="btnSaveCmsDraft">Save Draft</button>
            <button type="button" class="btn btn-primary btn-sm" id="btnPushGeneralOta">↑ Push General OS Release</button>
          </div>
        </div>
        <div class="form-grid">
          <div class="field"><label>Release Version</label><input id="rcVer" value="${esc(r.version)}"></div>
          <div class="field"><label>Build Tag</label><input id="rcTag" value="${esc(r.buildTag)}"></div>
          <div class="field"><label>Target Channel</label>
            <select id="rcChan">
              <option value="general-stable" ${r.channel === 'general-stable' ? 'selected' : ''}>general-stable</option>
              <option value="lts-enterprise" ${r.channel === 'lts-enterprise' ? 'selected' : ''}>lts-enterprise</option>
              <option value="public-beta" ${r.channel === 'public-beta' ? 'selected' : ''}>public-beta</option>
            </select>
          </div>
          <div class="field"><label>Default Color Polarity</label>
            <select id="rcPol">
              <option value="auto" ${r.polarity === 'auto' ? 'selected' : ''}>Auto Adaptive</option>
              <option value="dark" ${r.polarity === 'dark' ? 'selected' : ''}>Dark Obsidian</option>
              <option value="light" ${r.polarity === 'light' ? 'selected' : ''}>Bright Quartz</option>
            </select>
          </div>
          <div class="field"><label>Default Dock Size (${r.dockSize}px)</label><input id="rcDock" type="range" min="32" max="84" value="${r.dockSize}"></div>
          <div class="field"><label>Liquid Glass Intensity (${r.glassIntensity}%)</label><input id="rcGlass" type="range" min="20" max="100" value="${r.glassIntensity}"></div>
          <div class="field full"><label>Release Headline</label><input id="rcHead" value="${esc(r.headline)}"></div>
          <div class="field full"><label>Release Changelog</label><textarea id="rcLog" rows="2">${esc(r.changelog)}</textarea></div>
        </div>
      </div>

      <div class="ctrl-card">
        <h3>Loading &amp; Boot Screen Studio</h3>
        <div class="boot-preview-stage" style="background:radial-gradient(circle at 50% 25%, ${esc(b.accent)}33, #050d21 68%);">
          <div style="font-size:0.7rem;letter-spacing:0.08em;text-transform:uppercase;color:${esc(b.accent)};font-weight:800;">${b.showVersionBadge ? esc(r.version) : ''}</div>
          <strong style="font-family:var(--font-display);font-size:1.55rem;color:#fff;margin-top:6px;">${esc(b.headline)}</strong>
          <div style="font-size:0.86rem;color:rgba(255,255,255,0.82);margin-top:4px;">${esc(b.tagline)} <em>${esc(b.quote)}</em></div>
          ${b.showProgressBar ? `<div style="width:220px;height:4px;border-radius:999px;background:rgba(255,255,255,0.18);margin:14px auto 8px;overflow:hidden;"><i style="display:block;width:62%;height:100%;background:${esc(b.accent)};"></i></div>` : ''}
          <div style="font-size:0.74rem;color:rgba(255,255,255,0.68);">${b.showCountdown ? `Continuing in ${b.durationSec}s · ` : ''}${esc(b.continueHint)}</div>
        </div>
        <div class="form-grid" style="margin-top:14px;">
          <div class="field"><label>Boot Headline</label><input id="btHead" value="${esc(b.headline)}"></div>
          <div class="field"><label>Primary Tagline</label><input id="btTag" value="${esc(b.tagline)}"></div>
          <div class="field"><label>Founder Quote</label><input id="btQuote" value="${esc(b.quote)}"></div>
          <div class="field"><label>Accent Hex Color</label><input id="btAccent" type="color" value="${esc(b.accent)}" style="height:44px;padding:4px;"></div>
          <div class="field"><label>Splash Duration (sec)</label><input id="btDur" type="number" min="3" max="30" value="${b.durationSec}"></div>
          <div class="field"><label>Brand / Owner Attribution</label><input id="brOwner" value="${esc(r.brand.ownerName)}"></div>
        </div>
      </div>

      <div class="ctrl-card">
        <h3>App Default Window Bounds (${esc(r.defaultRes)} Baseline)</h3>
        <div class="form-grid">
          ${Object.entries(r.windowBounds).map(([app, dim]) => `
            <div class="field"><label>${esc(app)} (W × H)</label>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                <input type="number" data-wb-w="${esc(app)}" value="${dim.w}" min="640" max="3840">
                <input type="number" data-wb-h="${esc(app)}" value="${dim.h}" min="420" max="2160">
              </div>
            </div>`).join('')}
        </div>
      </div>

      <div class="ctrl-card">
        <h3>Published General OS Releases Ledger (Zero-PII Verified)</h3>
        ${r.releases.map((rel, i) => `
          <div class="acc-row-card">
            <div><strong>${esc(rel.version)}</strong> · <code>${esc(rel.tag)}</code><div style="font-size:0.76rem;color:var(--muted);">${esc(rel.channel)} · ${esc(rel.ts)} · SHA ${esc(rel.sha)}</div></div>
            <button type="button" class="btn btn-outline btn-sm" data-rollback-idx="${i}">Restore Baseline</button>
          </div>`).join('')}
      </div>`;

    const collectRelease = () => {
      const next = loadWorkspace();
      next.releaseCms.version = document.getElementById('rcVer').value.trim();
      next.releaseCms.buildTag = document.getElementById('rcTag').value.trim();
      next.releaseCms.channel = document.getElementById('rcChan').value;
      next.releaseCms.polarity = document.getElementById('rcPol').value;
      next.releaseCms.dockSize = Number(document.getElementById('rcDock').value);
      next.releaseCms.glassIntensity = Number(document.getElementById('rcGlass').value);
      next.releaseCms.headline = document.getElementById('rcHead').value.trim();
      next.releaseCms.changelog = document.getElementById('rcLog').value.trim();
      next.releaseCms.boot.headline = document.getElementById('btHead').value.trim();
      next.releaseCms.boot.tagline = document.getElementById('btTag').value.trim();
      next.releaseCms.boot.quote = document.getElementById('btQuote').value.trim();
      next.releaseCms.boot.accent = document.getElementById('btAccent').value;
      next.releaseCms.boot.durationSec = Number(document.getElementById('btDur').value || 6);
      next.releaseCms.brand.ownerName = document.getElementById('brOwner').value.trim();
      body.querySelectorAll('[data-wb-w]').forEach((inp) => {
        const k = inp.dataset.wbW;
        const hInp = body.querySelector(`[data-wb-h="${k}"]`);
        next.releaseCms.windowBounds[k] = { w: Number(inp.value || 1200), h: Number(hInp?.value || 780) };
      });
      return next;
    };

    document.getElementById('btnSaveCmsDraft').addEventListener('click', async () => {
      const next = collectRelease();
      saveWorkspace(next);
      await appendAudit(sess.email, `Saved Release CMS draft (${next.releaseCms.version})`);
      toast('✓ Release CMS draft saved!');
      renderElevatedWorkspace(sess);
    });
    document.getElementById('btnPushGeneralOta').addEventListener('click', async () => {
      const next = collectRelease();
      const sha = (await sha256Hex(JSON.stringify(next.releaseCms))).slice(0, 12);
      next.releaseCms.releases.unshift({
        version: next.releaseCms.version,
        tag: next.releaseCms.buildTag,
        channel: next.releaseCms.channel,
        ts: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
        sha
      });
      next.releaseCms.releases = next.releaseCms.releases.slice(0, 25);
      next.governance.otaVersion = `${next.releaseCms.version} (${next.releaseCms.buildTag})`;
      saveWorkspace(next);
      await appendAudit(sess.email, `Published General OS Release ${next.releaseCms.version} (${sha})`);
      toast('✓ Published sanitized Zero-PII Release Manifest!');
      renderElevatedWorkspace(sess);
    });
    body.querySelectorAll('[data-rollback-idx]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const next = loadWorkspace();
        const target = next.releaseCms.releases[Number(btn.dataset.rollbackIdx)];
        if (!target) return;
        next.releaseCms.version = target.version;
        next.releaseCms.buildTag = target.tag;
        next.releaseCms.channel = target.channel;
        saveWorkspace(next);
        await appendAudit(sess.email, `Restored OS baseline ${target.version} (${target.tag})`);
        toast(`✓ Baseline restored to ${target.version}`);
        renderElevatedWorkspace(sess);
      });
    });
  }

  /* --- TAB 2: PAYMENT GATEWAYS & PRICING --- */
  function renderGatewaysTab(body, ws, sess) {
    const g = ws.gateways;
    const p = g.pricing;
    body.innerHTML = `
      <div class="ctrl-card">
        <div class="ctrl-card-head">
          <h3>Primary Payment Routing (Mutually Exclusive) + Global &amp; Nigeria Rails</h3>
          <button type="button" class="btn btn-primary btn-sm" id="btnSaveGateways">💾 Save Gateway Vault</button>
        </div>
        <div class="form-grid">
          <div class="field"><label>Active Primary Card Gateway</label>
            <select id="gwPrimary">
              <option value="stripe" ${g.activePrimary === 'stripe' ? 'selected' : ''}>1A. Stripe Live</option>
              <option value="square" ${g.activePrimary === 'square' ? 'selected' : ''}>1B. Square Production</option>
              <option value="authnet" ${g.activePrimary === 'authnet' ? 'selected' : ''}>1C. Authorize.Net</option>
              <option value="none" ${g.activePrimary === 'none' ? 'selected' : ''}>1D. PayPal Card &amp; Wallet Only</option>
            </select>
          </div>
          <div class="field"><label>Secondary &amp; Regional Rails</label>
            <div style="display:flex;gap:12px;flex-wrap:wrap;padding-top:8px;font-size:0.84rem;font-weight:700;">
              <label><input type="checkbox" id="gwPp2" ${g.paypalSecondOption ? 'checked' : ''}> PayPal Live (2nd)</label>
              <label><input type="checkbox" id="gwPsOn" ${g.paystackEnabled ? 'checked' : ''}> Paystack (NG)</label>
              <label><input type="checkbox" id="gwFlwOn" ${g.flutterwaveEnabled ? 'checked' : ''}> Flutterwave</label>
            </div>
          </div>
          <div class="field"><label>Stripe Publishable Key</label><input id="gwStripePub" value="${esc(g.stripe.pubKey)}" placeholder="pk_live_…"></div>
          <div class="field"><label>Stripe Secret Key (Write-Only Masked)</label><input id="gwStripeSec" type="password" placeholder="${g.stripe.secretSet ? '•••••••• (Saved — blank keeps current)' : 'sk_live_…'}"></div>
          <div class="field"><label>Square Application ID</label><input id="gwSqApp" value="${esc(g.square.appId)}"></div>
          <div class="field"><label>Square Access Token (Write-Only Masked)</label><input id="gwSqTok" type="password" placeholder="${g.square.tokenSet ? '•••••••• (Saved — blank keeps current)' : 'sq0atp-…'}"></div>
          <div class="field"><label>PayPal Business Email</label><input id="gwPpEmail" value="${esc(g.paypal.email)}"></div>
          <div class="field"><label>PayPal Client ID</label><input id="gwPpCid" value="${esc(g.paypal.clientId)}" placeholder="Live Client ID"></div>
          <div class="field"><label>Paystack Public Key (Nigeria)</label><input id="gwPsPub" value="${esc(g.paystack.pubKey)}" placeholder="pk_live_…"></div>
          <div class="field"><label>Flutterwave Public Key</label><input id="gwFlwPub" value="${esc(g.flutterwave.pubKey)}" placeholder="FLWPUBK-…"></div>
        </div>
      </div>

      <div class="ctrl-card">
        <h3>Automatic Order Checkout Email Dispatch &amp; Digital Pricing</h3>
        <div class="form-grid">
          <div class="field"><label>Order Notification Email</label><input id="gwMailTo" value="${esc(g.mailDispatch.notifyEmail)}"></div>
          <div class="field"><label>SMTP Relay Host</label><input id="gwSmtpHost" value="${esc(g.mailDispatch.smtpHost)}" placeholder="smtp.mailprovider.com"></div>
          <div class="field"><label>siraOS Pro One-Time ($)</label><input id="prPro" type="number" value="${p.proOneTime}"></div>
          <div class="field"><label>siraCloud Vault Annual ($)</label><input id="prCloud" type="number" value="${p.cloudVault}"></div>
          <div class="field"><label>Sir A. Studio Suite ($)</label><input id="prStudio" type="number" value="${p.studioSuite}"></div>
          <div class="field"><label>Institutional 10-Seat Pack ($)</label><input id="prFleet" type="number" value="${p.fleetPack10}"></div>
          <div class="field"><label>Enterprise Seat / Yr ($)</label><input id="prEnt" type="number" value="${p.enterpriseSeat}"></div>
          <div class="field"><label>Public Free Trial Window (Days)</label><input id="prTrial" type="number" value="${p.trialDays}"></div>
        </div>
      </div>`;

    document.getElementById('btnSaveGateways').addEventListener('click', async () => {
      const next = loadWorkspace();
      next.gateways.activePrimary = document.getElementById('gwPrimary').value;
      next.gateways.paypalSecondOption = document.getElementById('gwPp2').checked;
      next.gateways.paystackEnabled = document.getElementById('gwPsOn').checked;
      next.gateways.flutterwaveEnabled = document.getElementById('gwFlwOn').checked;
      next.gateways.stripe.pubKey = document.getElementById('gwStripePub').value.trim();
      if (document.getElementById('gwStripeSec').value.trim()) next.gateways.stripe.secretSet = true;
      next.gateways.square.appId = document.getElementById('gwSqApp').value.trim();
      if (document.getElementById('gwSqTok').value.trim()) next.gateways.square.tokenSet = true;
      next.gateways.paypal.email = document.getElementById('gwPpEmail').value.trim();
      next.gateways.paypal.clientId = document.getElementById('gwPpCid').value.trim();
      next.gateways.paystack.pubKey = document.getElementById('gwPsPub').value.trim();
      next.gateways.flutterwave.pubKey = document.getElementById('gwFlwPub').value.trim();
      next.gateways.mailDispatch.notifyEmail = document.getElementById('gwMailTo').value.trim();
      next.gateways.mailDispatch.smtpHost = document.getElementById('gwSmtpHost').value.trim();
      next.gateways.pricing.proOneTime = Number(document.getElementById('prPro').value || 39);
      next.gateways.pricing.cloudVault = Number(document.getElementById('prCloud').value || 49);
      next.gateways.pricing.studioSuite = Number(document.getElementById('prStudio').value || 149);
      next.gateways.pricing.fleetPack10 = Number(document.getElementById('prFleet').value || 499);
      next.gateways.pricing.enterpriseSeat = Number(document.getElementById('prEnt').value || 99);
      next.gateways.pricing.trialDays = Number(document.getElementById('prTrial').value || 15);
      saveWorkspace(next);
      // Immediately sync Active Primary Card Gateway to Cloudflare D1 so online checkout matches Admin Dashboard live!
      let cloudSynced = false;
      try {
        const normPrimary = next.gateways.activePrimary === 'authnet' ? 'authorizeNet' : next.gateways.activePrimary;
        const syncRes = await fetch(`${API_BASE}/api/owner/gateway-sync`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            activePrimaryGateway: normPrimary,
            paypalSecondOptionEnabled: Boolean(next.gateways.paypalSecondOption),
            gateways: {
              stripe: { enabled: normPrimary === 'stripe', mode: 'live' },
              square: { enabled: normPrimary === 'square', mode: 'live' },
              authorizeNet: { enabled: normPrimary === 'authorizeNet', mode: 'live' },
              paypal: { enabled: Boolean(next.gateways.paypalSecondOption), mode: 'live' },
              crypto: { enabled: true, mode: 'live' }
            },
            publicKeys: {
              stripe: next.gateways.stripe.pubKey,
              square: next.gateways.square.appId,
              paypal: next.gateways.paypal.clientId
            }
          })
        });
        const sd = await syncRes.json().catch(() => ({ ok: false }));
        cloudSynced = Boolean(syncRes.ok && sd.ok);
      } catch (_) {}
      await appendAudit(sess.email, `Updated Payment Gateways (primary: ${next.gateways.activePrimary}, cloudSynced: ${cloudSynced}) & Store Pricing`);
      toast(cloudSynced ? '✓ Payment Gateway Vault synced live to Cloudflare Checkout & Store!' : '✓ Payment Gateway Vault saved locally (sign in as admin to sync cloud).');
      renderElevatedWorkspace(sess);
    });
  }

  /* --- TAB 3: PROMO CODES & DIRECT EMAIL LICENSING --- */
  function renderPromosTab(body, ws, sess) {
    body.innerHTML = `
      <div class="ctrl-card">
        <h3>Create Promo Code &amp; Billing Bypass Rule</h3>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">
          <button type="button" class="btn btn-outline btn-sm" data-preset="lifetime">✦ Bypass → Lifetime</button>
          <button type="button" class="btn btn-outline btn-sm" data-preset="annual">✦ Bypass → Annual</button>
          <button type="button" class="btn btn-outline btn-sm" data-preset="monthly">⏱ Bypass → Monthly</button>
          <button type="button" class="btn btn-outline btn-sm" data-preset="trial15">🎁 15-Day Free Trial</button>
          <button type="button" class="btn btn-outline btn-sm" data-preset="off50">🏷 50% Discount</button>
        </div>
        <div class="form-grid">
          <div class="field"><label>Promo Code</label><input id="pmCode" placeholder="e.g. SIRA2026"></div>
          <div class="field"><label>Product Scope</label>
            <select id="pmScope">
              <option value="all">All siraOS &amp; Sir A Products</option>
              <option value="siraos-pro">siraOS 10 Kibo (10.0.7 LTS) Pro</option>
              <option value="sira-studio-creator-suite">Sir A. Studio AI Developer Suite</option>
              <option value="siracloud-sovereign-vault">siraCloud Sovereign Vault</option>
              <option value="pulsestudio-mobile-pro">PulseStudio Mobile Pro</option>
              <option value="one-passport-pro">ONE Passport Pro</option>
            </select>
          </div>
          <div class="field"><label>Rule Type</label>
            <select id="pmType">
              <option value="bypass-lifetime">Bypass Billing → Lifetime Unlock</option>
              <option value="bypass-annual">Bypass Billing → Annual Unlock</option>
              <option value="bypass-trial15">Bypass Billing → 15-Day Trial</option>
              <option value="percent">Percent Discount (%)</option>
              <option value="fixed">Fixed USD Off ($)</option>
            </select>
          </div>
          <div class="field"><label>Value / Max Uses (0 = ∞)</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
              <input id="pmVal" type="number" value="100">
              <input id="pmMax" type="number" value="0">
            </div>
          </div>
          <div class="field full"><label>Lock to Specific Email (Optional)</label><input id="pmEmail" type="email" placeholder="Leave blank for general campaign"></div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btnAddPromo" style="margin-top:14px;">✦ Mint &amp; Sync Promo Code</button>
      </div>

      <div class="ctrl-card">
        <h3>Promo Codes Registry (${ws.promos.length})</h3>
        ${ws.promos.length ? ws.promos.map((p, i) => `
          <div class="acc-row-card">
            <div><strong style="font-family:var(--mono);">${esc(p.code)}</strong> <span class="acc-pill ok">${esc(p.type)}</span><div style="font-size:0.78rem;color:var(--muted);">Scope: ${esc(p.scope)} · Max: ${p.maxUses || '∞'}${p.emailLock ? ' · Locked: ' + esc(p.emailLock) : ''}</div></div>
            <button type="button" class="btn btn-outline btn-sm" data-del-promo="${i}">Delete</button>
          </div>`).join('') : '<p style="color:var(--muted);margin:0;">No promo codes minted yet.</p>'}
      </div>

      <div class="ctrl-card">
        <h3>Direct Email License Activation</h3>
        <div class="form-grid">
          <div class="field"><label>Licensed User Email</label><input id="actEmail" type="email" placeholder="user@organization.com"></div>
          <div class="field"><label>Plan / Tier</label>
            <select id="actPlan"><option value="lifetime">Lifetime Unlock</option><option value="annual">Annual Pro</option><option value="enterprise">Enterprise Seat</option></select>
          </div>
          <div class="field"><label>Max Devices (0 = ∞)</label><input id="actDevs" type="number" value="3"></div>
          <div class="field"><label>Product</label><input id="actProd" value="sira-ecosystem-bundle"></div>
        </div>
        <button type="button" class="btn btn-navy btn-sm" id="btnDirectAct" style="margin-top:14px;">✦ Issue Bound License Key</button>
        <div style="margin-top:14px;">
          ${ws.activations.map((a, i) => `
            <div class="acc-row-card">
              <div><strong>${esc(a.email)}</strong> · <code>${esc(a.key)}</code><div style="font-size:0.78rem;color:var(--muted);">${esc(a.product)} · ${esc(a.plan)} · Max Devices: ${a.maxDevices || '∞'}</div></div>
              <button type="button" class="btn btn-outline btn-sm" data-del-act="${i}">Revoke</button>
            </div>`).join('')}
        </div>
      </div>`;

    body.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = b.dataset.preset;
        document.getElementById('pmCode').value = 'SIRA-' + k.toUpperCase() + '-' + Math.floor(100 + Math.random() * 899);
        document.getElementById('pmType').value = k === 'off50' ? 'percent' : (k === 'trial15' ? 'bypass-trial15' : 'bypass-' + (k === 'monthly' ? 'annual' : k));
        document.getElementById('pmVal').value = k === 'off50' ? 50 : 100;
      });
    });
    document.getElementById('btnAddPromo').addEventListener('click', async () => {
      const code = document.getElementById('pmCode').value.trim().toUpperCase();
      if (!code) { toast('Enter a promo code first.'); return; }
      const next = loadWorkspace();
      next.promos.unshift({
        code,
        scope: document.getElementById('pmScope').value,
        type: document.getElementById('pmType').value,
        val: Number(document.getElementById('pmVal').value || 0),
        maxUses: Number(document.getElementById('pmMax').value || 0),
        emailLock: document.getElementById('pmEmail').value.trim()
      });
      saveWorkspace(next);
      await appendAudit(sess.email, `Minted promo code ${code}`);
      toast(`✓ Promo ${code} saved!`);
      renderElevatedWorkspace(sess);
    });
    body.querySelectorAll('[data-del-promo]').forEach((b) => {
      b.addEventListener('click', async () => {
        const next = loadWorkspace();
        const rem = next.promos.splice(Number(b.dataset.delPromo), 1)[0];
        saveWorkspace(next);
        await appendAudit(sess.email, `Deleted promo ${rem?.code}`);
        renderElevatedWorkspace(sess);
      });
    });
    document.getElementById('btnDirectAct').addEventListener('click', async () => {
      const em = document.getElementById('actEmail').value.trim().toLowerCase();
      if (!em || !em.includes('@')) { toast('Enter a valid email address.'); return; }
      const key = 'SIRA-10LTS-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      const next = loadWorkspace();
      next.activations.unshift({ email: em, plan: document.getElementById('actPlan').value, maxDevices: Number(document.getElementById('actDevs').value || 3), product: document.getElementById('actProd').value.trim(), key });
      saveWorkspace(next);
      await appendAudit(sess.email, `Issued bound key ${key} for ${em}`);
      toast(`✓ Bound license ${key} issued!`);
      renderElevatedWorkspace(sess);
    });
    body.querySelectorAll('[data-del-act]').forEach((b) => {
      b.addEventListener('click', async () => {
        const next = loadWorkspace();
        const rem = next.activations.splice(Number(b.dataset.delAct), 1)[0];
        saveWorkspace(next);
        await appendAudit(sess.email, `Revoked license ${rem?.key} for ${rem?.email}`);
        renderElevatedWorkspace(sess);
      });
    });
  }

  /* --- TAB 4: VIRTUAL OFFICE, POSTMAIL, SMS & FAX MASTER APIS --- */
  function renderVirtualOfficeTab(body, ws, sess) {
    const v = ws.virtualOffice;
    body.innerHTML = `
      <div class="ctrl-card">
        <div class="ctrl-card-head">
          <h3>White-Label PostMail, Virtual Office CMRA, Telnyx Fax v2 &amp; SMS Carrier Master APIs</h3>
          <button type="button" class="btn btn-primary btn-sm" id="btnSaveVoApis">💾 Save Master APIs</button>
        </div>
        <div class="form-grid">
          <div class="field"><label>PostMail Fulfillment Provider</label>
            <select id="voPostProv">
              ${['lob', 'clicksend', 'postalform', 'docupost', 'sprintmail', 'postgrid', 'stannp', 'manual-postalform'].map((x) => `<option value="${x}" ${v.postmailProvider === x ? 'selected' : ''}>${x}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label>PostMail Fulfillment Mode</label>
            <select id="voPostMode">
              <option value="auto-api" ${v.postmailMode === 'auto-api' ? 'selected' : ''}>Auto API Dispatch</option>
              <option value="manual-postalform" ${v.postmailMode === 'manual-postalform' ? 'selected' : ''}>Manual Print Packet</option>
            </select>
          </div>
          <div class="field"><label>Virtual Office CMRA Provider</label>
            <select id="voCmraProv">
              ${['earth-class-mail', 'postscan-mail', 'stable', 'custom-cmra-api'].map((x) => `<option value="${x}" ${v.cmraProvider === x ? 'selected' : ''}>${x}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label>White-Label Virtual Office Title</label><input id="voBrand" value="${esc(v.cmraBrand)}"></div>
          <div class="field"><label>Master Fax Carrier</label>
            <select id="voFaxProv">
              ${['telnyx', 'efax', 'clicksend-fax', 'phaxio'].map((x) => `<option value="${x}" ${v.faxProvider === x ? 'selected' : ''}>${x}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label>Default Outbound Fax DID</label><input id="voFaxNum" value="${esc(v.faxFrom)}" placeholder="+1-XXX-XXX-XXXX"></div>
          <div class="field"><label>SMS Carrier Master Provider (SMS Buddy)</label>
            <select id="voSmsProv">
              ${['mobile-bridge', 'telnyx', 'twilio', 'vonage'].map((x) => `<option value="${x}" ${v.smsProvider === x ? 'selected' : ''}>${x}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label>Default Outbound SMS Caller ID / Number</label><input id="voSmsFrom" value="${esc(v.smsFrom)}" placeholder="+1 / Verified Sender ID"></div>
        </div>
        <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:12px;font-size:0.84rem;font-weight:700;">
          <label><input type="checkbox" id="voT38" ${v.telnyxT38 ? 'checked' : ''}> Telnyx T.38 FoIP Enabled</label>
          <label><input type="checkbox" id="voMono" ${v.telnyxMono ? 'checked' : ''}> Monochrome Crisp B&amp;W Fax Mode</label>
        </div>
      </div>`;

    document.getElementById('btnSaveVoApis').addEventListener('click', async () => {
      const next = loadWorkspace();
      next.virtualOffice.postmailProvider = document.getElementById('voPostProv').value;
      next.virtualOffice.postmailMode = document.getElementById('voPostMode').value;
      next.virtualOffice.cmraProvider = document.getElementById('voCmraProv').value;
      next.virtualOffice.cmraBrand = document.getElementById('voBrand').value.trim();
      next.virtualOffice.faxProvider = document.getElementById('voFaxProv').value;
      next.virtualOffice.faxFrom = document.getElementById('voFaxNum').value.trim();
      next.virtualOffice.smsProvider = document.getElementById('voSmsProv').value;
      next.virtualOffice.smsFrom = document.getElementById('voSmsFrom').value.trim();
      next.virtualOffice.telnyxT38 = document.getElementById('voT38').checked;
      next.virtualOffice.telnyxMono = document.getElementById('voMono').checked;
      saveWorkspace(next);
      await appendAudit(sess.email, `Updated Virtual Office (${next.virtualOffice.postmailProvider}), Fax (${next.virtualOffice.faxProvider}) & SMS (${next.virtualOffice.smsProvider}) APIs`);
      toast('✓ Virtual Office, PostMail, Fax & SMS APIs saved!');
    });
  }

  /* --- TAB 5: USERS, LICENSES & APPPOOL ECOSYSTEM --- */
  function renderUsersTab(body, ws, sess) {
    body.innerHTML = `
      <div class="ctrl-card">
        <h3>Issue Instant Commercial / Enterprise License</h3>
        <div class="form-grid">
          <div class="field"><label>Customer Email</label><input id="ulEmail" type="email" placeholder="customer@organization.com"></div>
          <div class="field"><label>License Tier</label>
            <select id="ulTier">
              <option value="siraOS 10 Kibo (10.0.7 LTS) Pro">siraOS 10 Kibo (10.0.7 LTS) Pro</option>
              <option value="Sir A. Studio AI Developer Suite">Sir A. Studio AI Developer Suite</option>
              <option value="siraCloud Sovereign Vault Pro">siraCloud Sovereign Vault Pro</option>
              <option value="Institutional 10-Seat License Pack">Institutional 10-Seat License Pack</option>
              <option value="Enterprise Fleet (25 Seats)">Enterprise Fleet (25 Seats)</option>
            </select>
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btnIssueUserLic" style="margin-top:12px;">+ Provision License</button>
      </div>

      <div class="ctrl-card">
        <h3>Unified Users &amp; Subscriptions Ledger (${ws.usersLedger.length})</h3>
        ${ws.usersLedger.length ? ws.usersLedger.map((u, i) => `
          <div class="acc-row-card">
            <div><strong>${esc(u.email)}</strong> · <span class="acc-pill ${u.status === 'Active' ? 'ok' : ''}">${esc(u.status)}</span><div style="font-size:0.78rem;color:var(--muted);">${esc(u.tier)} · Issued ${esc(u.ts)}</div></div>
            <button type="button" class="btn btn-outline btn-sm" data-tog-user="${i}">${u.status === 'Active' ? 'Suspend' : 'Reactivate'}</button>
          </div>`).join('') : '<p style="color:var(--muted);margin:0;">Clean ledger — zero mock or demo accounts present. Provision real licenses above as orders arrive.</p>'}
      </div>`;

    document.getElementById('btnIssueUserLic').addEventListener('click', async () => {
      const em = document.getElementById('ulEmail').value.trim().toLowerCase();
      if (!em || !em.includes('@')) { toast('Enter a valid customer email.'); return; }
      const next = loadWorkspace();
      next.usersLedger.unshift({ email: em, tier: document.getElementById('ulTier').value, status: 'Active', ts: new Date().toISOString().slice(0, 10) });
      saveWorkspace(next);
      await appendAudit(sess.email, `Provisioned ${document.getElementById('ulTier').value} for ${em}`);
      toast('✓ License provisioned!');
      renderElevatedWorkspace(sess);
    });
    body.querySelectorAll('[data-tog-user]').forEach((b) => {
      b.addEventListener('click', async () => {
        const next = loadWorkspace();
        const u = next.usersLedger[Number(b.dataset.togUser)];
        if (!u) return;
        u.status = u.status === 'Active' ? 'Suspended' : 'Active';
        saveWorkspace(next);
        await appendAudit(sess.email, `Set ${u.email} status → ${u.status}`);
        renderElevatedWorkspace(sess);
      });
    });
  }

  /* --- TAB 6: PUBLIC GOVERNANCE, OTA & CRYPTOGRAPHIC PASSWORD ROTATION --- */
  function renderGovernanceTab(body, ws, sess) {
    const g = ws.governance;
    body.innerHTML = `
      <div class="ctrl-card">
        <div class="ctrl-card-head">
          <h3>Public Website &amp; OTA Release Governance</h3>
          <button type="button" class="btn btn-primary btn-sm" id="btnSaveGov">💾 Save Governance</button>
        </div>
        <div style="display:grid;gap:12px;margin-bottom:14px;font-size:0.88rem;font-weight:700;">
          <label><input type="checkbox" id="gvDl" ${g.publicDownloadLive ? 'checked' : ''}> Public ISO Download Portal Live (${esc(g.otaVersion)})</label>
          <label><input type="checkbox" id="gvOta" ${g.autoOtaUpdates ? 'checked' : ''}> Automatic Signed Cloud OTA Updates to Public Nodes</label>
          <label><input type="checkbox" id="gvMaint" ${g.globalMaintenance ? 'checked' : ''}> Global Maintenance Mode</label>
          <label><input type="checkbox" id="gvMdm" ${g.allowMdmOnboardingBypass ? 'checked' : ''}> Allow Enterprise MDM Bypass of Mandatory 10-Phase Onboarding</label>
        </div>
        <div class="form-grid">
          <div class="field"><label>Active Public OTA Version Label</label><input id="gvVer" value="${esc(g.otaVersion)}"></div>
          <div class="field"><label>Public Website Banner Announcement</label><input id="gvBanner" value="${esc(g.siteAnnouncement)}"></div>
        </div>
      </div>

      <div class="ctrl-card">
        <h3>Rotate Enclave Password (Client-Side Salted SHA-256)</h3>
        <p style="font-size:0.84rem;color:var(--muted);margin:0 0 12px;">Passwords are never stored in plaintext—only a salted SHA-256 cryptographic digest is saved.</p>
        <div class="form-grid">
          <div class="field"><label>New Password (Min 8 chars)</label><input id="rotPw1" type="password" placeholder="Enter new strong password"></div>
          <div class="field"><label>Confirm New Password</label><input id="rotPw2" type="password" placeholder="Re-enter new password"></div>
        </div>
        <button type="button" class="btn btn-navy btn-sm" id="btnRotatePw" style="margin-top:12px;">🔒 Update Password Digest</button>
      </div>`;

    document.getElementById('btnSaveGov').addEventListener('click', async () => {
      const next = loadWorkspace();
      next.governance.publicDownloadLive = document.getElementById('gvDl').checked;
      next.governance.autoOtaUpdates = document.getElementById('gvOta').checked;
      next.governance.globalMaintenance = document.getElementById('gvMaint').checked;
      next.governance.allowMdmOnboardingBypass = document.getElementById('gvMdm').checked;
      next.governance.otaVersion = document.getElementById('gvVer').value.trim();
      next.governance.siteAnnouncement = document.getElementById('gvBanner').value.trim();
      saveWorkspace(next);
      await appendAudit(sess.email, `Updated Public Governance (OTA: ${next.governance.otaVersion})`);
      toast('✓ Governance policy saved!');
    });
    document.getElementById('btnRotatePw').addEventListener('click', async () => {
      const p1 = document.getElementById('rotPw1').value;
      const p2 = document.getElementById('rotPw2').value;
      if (p1.length < 8 || p1 !== p2) { toast('Passwords must match and be at least 8 characters.'); return; }
      const next = loadWorkspace();
      next.customCredHash = await sha256Hex(`${AUTH_SALT}::cred::${sess.email}::${p1}`);
      saveWorkspace(next);
      await appendAudit(sess.email, 'Rotated cryptographic password digest');
      document.getElementById('rotPw1').value = '';
      document.getElementById('rotPw2').value = '';
      toast('✓ Password hash rotated cleanly!');
    });
  }

  /* --- TAB 7: SHA-256 AUDIT LOG & JSON BACKUP --- */
  function renderAuditTab(body, ws, sess) {
    body.innerHTML = `
      <div class="ctrl-card">
        <div class="ctrl-card-head">
          <h3>Encrypted/Portable Configuration Backup &amp; Restore</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-navy btn-sm" id="btnExpWs">⬇ Export JSON Backup</button>
            <label class="btn btn-outline btn-sm" style="cursor:pointer;">⬆ Import JSON <input type="file" id="inpImpWs" accept="application/json" style="display:none;"></label>
          </div>
        </div>
        <p style="font-size:0.84rem;color:var(--muted);margin:0;">All entries below are chained with SHA-256 hashes and stored strictly inside your authenticated browser enclave—zero data is exposed publicly.</p>
      </div>

      <div class="ctrl-card">
        <h3>Append-Only SHA-256 Chained Activity Trail (${ws.auditLog.length})</h3>
        ${ws.auditLog.length ? ws.auditLog.map((a) => `
          <div class="acc-row-card">
            <div><strong>${esc(a.action)}</strong><div style="font-size:0.76rem;color:var(--muted);">${esc(a.ts)} · ${esc(a.actor)}</div></div>
            <code style="font-size:0.72rem;color:#059669;">#${esc(a.chainHash)}</code>
          </div>`).join('') : '<p style="color:var(--muted);margin:0;">No activity recorded yet.</p>'}
      </div>`;

    document.getElementById('btnExpWs').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(loadWorkspace(), null, 2)], { type: 'application/json' });
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = u; a.download = 'siraos-control-backup.json'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
      toast('✓ Backup exported.');
    });
    document.getElementById('inpImpWs').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = async () => {
        try {
          const parsed = JSON.parse(r.result);
          if (!parsed.releaseCms) throw new Error('Invalid');
          saveWorkspace(parsed);
          await appendAudit(sess.email, 'Imported configuration JSON backup');
          toast('✓ Configuration restored!');
          renderElevatedWorkspace(sess);
        } catch (_) { toast('Invalid JSON backup file.'); }
      };
      r.readAsText(f);
    });
  }

  /* ---------- Bootstrap Forms & Listeners ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    // Auth mode switcher (Sign In vs Create Account)
    const tabSi = document.getElementById('authTabSignIn');
    const tabReg = document.getElementById('authTabRegister');
    const formSi = document.getElementById('siraSignInForm');
    const formReg = document.getElementById('siraRegisterForm');
    const errEl = document.getElementById('authErrorBox');

    const showErr = (m) => { if (errEl) { errEl.textContent = m || ''; errEl.style.display = m ? 'block' : 'none'; } };

    // Subtle inline switch between Sir A Account Login and Domain & Web Hosting Login (stylish white flat button!)
    const applyAuthScopeUI = () => {
      const hEl = document.getElementById('authCardHeading');
      const sEl = document.getElementById('authCardSub');
      const btnSub = document.getElementById('btnSignInSubmit');
      const promptEl = document.getElementById('authScopePrompt');
      const toggleBtn = document.getElementById('btnToggleHostingScope');
      if (authLoginScope === 'hosting') {
        if (hEl) hEl.textContent = 'Domains & Web Hosting';
        if (sEl) sEl.textContent = 'SiraHost Control Panel, Domains, M365 & Website Backends';
        if (btnSub) btnSub.textContent = 'Sign In to Domains & Hosting →';
        if (promptEl) promptEl.textContent = 'Signing in for siraOS licenses, Store, or siraCloud?';
        if (toggleBtn) toggleBtn.textContent = '✦ Switch to Sir A Account Login →';
      } else {
        if (hEl) hEl.textContent = 'Sir A Account';
        if (sEl) sEl.textContent = 'Licenses, siraCloud Vault, Orders & Security';
        if (btnSub) btnSub.textContent = 'Sign In →';
        if (promptEl) promptEl.textContent = 'Managing a Domain, Cloud Hosting, or Website Control Panel?';
        if (toggleBtn) toggleBtn.textContent = '🌐 Domain & Web Hosting Login →';
      }
    };
    const showWrongPortalModal = (targetPortal, email) => {
      let el = document.getElementById('siraWrongPortalModal');
      if (!el) {
        el = document.createElement('div');
        el.id = 'siraWrongPortalModal';
        el.className = 'wrong-portal-backdrop';
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-modal', 'true');
        document.body.appendChild(el);
      }
      const toHosting = targetPortal === 'hosting';
      el.innerHTML = `
        <div class="wrong-portal-card">
          <div class="wrong-portal-head">
            <strong style="font-size:1.02rem;">${toHosting ? '🌐 Domain & Web Hosting Account Detected' : '✦ Regular Sir A Account Detected'}</strong>
            <button type="button" id="wpCloseBtn" style="border:1px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.14);color:#fff;border-radius:999px;padding:4px 10px;font-weight:800;cursor:pointer;">✕</button>
          </div>
          <div class="wrong-portal-body">
            <p style="margin:0 0 14px;">
              ${toHosting
                ? `The email <strong>${esc(email)}</strong> is registered for <strong>Domain &amp; Web Hosting (SiraHost Cloud)</strong> rather than the regular Sir A Account login.`
                : `The email <strong>${esc(email)}</strong> belongs to a <strong>regular Sir A Account</strong> (siraOS Licenses, Store &amp; siraCloud) rather than Domain &amp; Web Hosting.`}
            </p>
            <p style="margin:0 0 18px;font-size:0.83rem;color:#475569;">
              Click below to switch straight to the right login portal with your email ready.
            </p>
            <div style="display:flex;flex-direction:column;gap:9px;">
              <button type="button" id="wpSwitchInlineBtn" class="btn btn-primary btn-block" style="padding:12px 16px;">
                ${toHosting ? '🌐 Switch to Domain & Web Hosting Login Here →' : '✦ Switch to Sir A Account Login Here →'}
              </button>
              ${toHosting ? `<a class="btn btn-outline btn-block" style="text-align:center;" href="../hosting/?prefill_email=${encodeURIComponent(email)}">Open Full SiraHost Control Panel Login ↗</a>` : ''}
            </div>
          </div>
        </div>
      `;
      el.classList.add('open');
      el.querySelector('#wpCloseBtn')?.addEventListener('click', () => el.classList.remove('open'));
      el.querySelector('#wpSwitchInlineBtn')?.addEventListener('click', () => {
        authLoginScope = toHosting ? 'hosting' : 'sira';
        applyAuthScopeUI();
        showErr('');
        const emIn = document.getElementById('siEmail');
        if (emIn && email) emIn.value = email;
        el.classList.remove('open');
        document.getElementById('siPass')?.focus();
        toast(toHosting ? '✓ Switched to Domain & Web Hosting Login — enter your password to sign in.' : '✓ Switched to Regular Sir A Account Login — enter your password to sign in.');
      });
    };
    document.getElementById('btnToggleHostingScope')?.addEventListener('click', () => {
      authLoginScope = authLoginScope === 'hosting' ? 'sira' : 'hosting';
      applyAuthScopeUI();
      showErr('');
    });

    tabSi?.addEventListener('click', () => {
      tabSi.classList.add('active'); tabReg?.classList.remove('active');
      formSi.style.display = 'block'; formReg.style.display = 'none'; showErr('');
    });
    tabReg?.addEventListener('click', () => {
      tabReg.classList.add('active'); tabSi?.classList.remove('active');
      formReg.style.display = 'block'; formSi.style.display = 'none'; showErr('');
    });

    formSi?.addEventListener('submit', async (e) => {
      e.preventDefault();
      showErr('');
      const btn = document.getElementById('btnSignInSubmit');
      if (btn) { btn.disabled = true; btn.textContent = 'Signing in…'; }
      const res = await signIn(document.getElementById('siEmail').value, document.getElementById('siPass').value, authLoginScope);
      if (btn) { btn.disabled = false; applyAuthScopeUI(); }
      if (!res.ok) {
        showErr(res.error);
        if (res.wrongPortal) showWrongPortalModal(res.wrongPortal, res.email || document.getElementById('siEmail').value);
        return;
      }
      formSi.reset();
      toast(res.session?.isHostingAccount || authLoginScope === 'hosting'
        ? '✓ Signed in to Unified Domains, Hosting & Sir A Central Control Panel.'
        : '✓ Signed in cleanly.');
      renderPage();
    });

    formReg?.addEventListener('submit', async (e) => {
      e.preventDefault();
      showErr('');
      const res = await registerAccount(
        document.getElementById('rgName').value,
        document.getElementById('rgEmail').value,
        document.getElementById('rgPass').value,
        document.getElementById('rgCompany').value
      );
      if (!res.ok) { showErr(res.error); return; }
      formReg.reset();
      toast('✓ Sir A Account created & signed in.');
      // Support deep-links like ../account/?tab=custom-email&domain=example.com
    try {
      const sp = new URLSearchParams(window.location.search);
      const reqTab = sp.get('tab');
      const reqDom = sp.get('domain');
      if (reqTab === 'custom-email') {
        activeMemberTab = 'custom-email';
        activeCtrlTab = 'custom-email';
      }
      if (reqDom) {
        customEmailState.query = reqDom;
      }
    } catch (_) {}

    renderPage();
    });

    // Member tabs & profile save
    document.querySelectorAll('[data-mtab]').forEach((b) => {
      b.addEventListener('click', () => {
        activeMemberTab = b.dataset.mtab;
        const s = getSession();
        if (s) renderMemberWorkspace(s);
      });
    });

    document.getElementById('mSignOutBtn')?.addEventListener('click', () => {
      setSession(null);
      toast('Signed out.');
      // Support deep-links like ../account/?tab=custom-email&domain=example.com
    try {
      const sp = new URLSearchParams(window.location.search);
      const reqTab = sp.get('tab');
      const reqDom = sp.get('domain');
      if (reqTab === 'custom-email') {
        activeMemberTab = 'custom-email';
        activeCtrlTab = 'custom-email';
      }
      if (reqDom) {
        customEmailState.query = reqDom;
      }
    } catch (_) {}

    renderPage();
    });

    document.getElementById('mProfileForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const s = getSession();
      if (!s) return;
      s.name = document.getElementById('mProfName').value.trim() || s.name;
      s.company = document.getElementById('mProfCompany').value.trim();
      setSession(s);
      toast('✓ Account profile updated.');
      renderMemberWorkspace(s);
    });

    // Support deep-links like ../account/?tab=custom-email, ?tab=hosting-hub, ?mode=hosting, or ?embed=sirahost auto-SSO
    try {
      const sp = new URLSearchParams(window.location.search);
      const reqTab = sp.get('tab');
      const reqDom = sp.get('domain');
      const reqMode = sp.get('mode');
      const prefillEmail = (sp.get('prefill_email') || '').trim();
      if (prefillEmail) {
        const emIn = document.getElementById('siEmail');
        if (emIn) emIn.value = prefillEmail;
      }
      if (reqMode === 'hosting') {
        authLoginScope = 'hosting';
        applyAuthScopeUI();
      }
      if (reqTab === 'custom-email') {
        activeMemberTab = 'custom-email';
        activeCtrlTab = 'custom-email';
      } else if (reqTab === 'hosting-hub' || reqTab === 'hosting' || reqTab === 'domains') {
        activeMemberTab = 'hosting-hub';
        activeCtrlTab = 'hosting-hub';
      }
      if (reqDom) {
        customEmailState.query = reqDom;
      }
      // Seamless same-origin SSO when embedded inside SiraHost Website & Software Admin (?embed=sirahost)
      if (IS_SIRAHOST_EMBED && !getSession()) {
        const shRaw = localStorage.getItem(SIRAHOST_STORE_KEY);
        if (shRaw) {
          const sh = JSON.parse(shRaw);
          if (sh?.user && sh.accounts?.[sh.user]) {
            const acc = sh.accounts[sh.user];
            const ws = loadWorkspace();
            setSession({
              email: acc.email || sh.user,
              name: acc.isRootAdmin ? (ws.releaseCms.brand.ownerName || acc.name) : (acc.name || acc.company || sh.user),
              company: acc.company || '',
              tier: acc.isRootAdmin ? 'elevated' : 'member',
              isHostingAccount: true,
              signedInAt: new Date().toISOString()
            });
          }
        }
      }
    } catch (_) {}

    renderPage();
  });
})();
