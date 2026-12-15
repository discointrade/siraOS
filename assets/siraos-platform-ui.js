/* ==========================================================================
   siraOS 10.0.0 LTS — Global Platform UI Suite (v10.0)
   1. Exact sechvault.com Language & Currency Translator (sv-locale-picker)
   2. Microsoft-Style Account Nav Avatar Pill (/account/)
   3. Bottom-Anchored Medium-Width Slide-Up Contact Us Modal (12 Topics + How-To)
   4. Bottom-Anchored Tabbed Legal & Policies Modal (6 Tabs)
   5. Floating "Sir A" Live Chat + Self-Service How-To + Direct WhatsApp (+2348034484045)
   ========================================================================== */
(function () {
  const WHATSAPP_NUMBER = '2348034484045';
  const WHATSAPP_DISPLAY = '+234 803 448 4045';
  const CONTACT_EMAIL = 'nosa.telecom@msn.com';

  const LOCALE_CATALOG = [
    { country: 'US', name: 'United States',  langName: 'English',          lang: 'en',    flag: '🇺🇸', currency: 'USD', sym: '$' },
    { country: 'GB', name: 'United Kingdom', langName: 'English (UK)',     lang: 'en',    flag: '🇬🇧', currency: 'GBP', sym: '£' },
    { country: 'FR', name: 'France',         langName: 'Français',         lang: 'fr',    flag: '🇫🇷', currency: 'EUR', sym: '€' },
    { country: 'DE', name: 'Deutschland',    langName: 'Deutsch',          lang: 'de',    flag: '🇩🇪', currency: 'EUR', sym: '€' },
    { country: 'ES', name: 'España',         langName: 'Español',          lang: 'es',    flag: '🇪🇸', currency: 'EUR', sym: '€' },
    { country: 'IT', name: 'Italia',         langName: 'Italiano',         lang: 'it',    flag: '🇮🇹', currency: 'EUR', sym: '€' },
    { country: 'NL', name: 'Nederland',      langName: 'Nederlands',       lang: 'nl',    flag: '🇳🇱', currency: 'EUR', sym: '€' },
    { country: 'PT', name: 'Portugal',       langName: 'Português',        lang: 'pt',    flag: '🇵🇹', currency: 'EUR', sym: '€' },
    { country: 'BR', name: 'Brasil',         langName: 'Português (BR)',   lang: 'pt',    flag: '🇧🇷', currency: 'USD', sym: '$' },
    { country: 'MX', name: 'México',         langName: 'Español (MX)',     lang: 'es',    flag: '🇲🇽', currency: 'USD', sym: '$' },
    { country: 'CA', name: 'Canada',         langName: 'English / FR',     lang: 'en',    flag: '🇨🇦', currency: 'CAD', sym: 'CA$' },
    { country: 'AE', name: 'UAE / العربية',  langName: 'العربية (Arabic)', lang: 'ar',    flag: '🇦🇪', currency: 'AED', sym: 'AED' },
    { country: 'JP', name: '日本',           langName: '日本語 (Japanese)', lang: 'ja',    flag: '🇯🇵', currency: 'USD', sym: '$' },
    { country: 'KR', name: '대한민국',       langName: '한국어 (Korean)',   lang: 'ko',    flag: '🇰🇷', currency: 'USD', sym: '$' },
    { country: 'CN', name: '中国',           langName: '中文 (Chinese)',    lang: 'zh-CN', flag: '🇨🇳', currency: 'USD', sym: '$' },
    { country: 'IN', name: 'India',          langName: 'हिन्दी (Hindi)',    lang: 'hi',    flag: '🇮🇳', currency: 'USD', sym: '$' },
    { country: 'AU', name: 'Australia',      langName: 'English (AU)',     lang: 'en',    flag: '🇦🇺', currency: 'USD', sym: '$' },
    { country: 'NG', name: 'Nigeria',        langName: 'English (NG)',     lang: 'en',    flag: '🇳🇬', currency: 'NGN', sym: '₦' }
  ];

  const UI_DICT = {
    fr: { 'siraOS': 'siraOS', 'Apps': 'Applications', 'Store': 'Boutique', 'Specs': 'Spécifications', 'Partners': 'Partenaires', 'Founder': 'Fondateur', 'Shop Store': 'Boutique', 'Account': 'Compte' },
    de: { 'Apps': 'Apps', 'Store': 'Shop', 'Specs': 'Technik', 'Partners': 'Partner', 'Founder': 'Gründer', 'Shop Store': 'Zum Shop', 'Account': 'Konto' },
    es: { 'Apps': 'Apps', 'Store': 'Tienda', 'Specs': 'Especificaciones', 'Partners': 'Socios', 'Founder': 'Fundador', 'Shop Store': 'Tienda', 'Account': 'Cuenta' },
    it: { 'Apps': 'App', 'Store': 'Negozio', 'Specs': 'Specifiche', 'Partners': 'Partner', 'Founder': 'Fondatore', 'Shop Store': 'Negozio', 'Account': 'Account' },
    pt: { 'Apps': 'Apps', 'Store': 'Loja', 'Specs': 'Especificações', 'Partners': 'Parceiros', 'Founder': 'Fundador', 'Shop Store': 'Loja', 'Account': 'Conta' },
    nl: { 'Apps': 'Apps', 'Store': 'Winkel', 'Specs': 'Specs', 'Partners': 'Partners', 'Founder': 'Oprichter', 'Shop Store': 'Winkel', 'Account': 'Account' },
    ar: { 'Apps': 'التطبيقات', 'Store': 'المتجر', 'Specs': 'المواصفات', 'Partners': 'الشركاء', 'Founder': 'المؤسس', 'Shop Store': 'المتجر', 'Account': 'حسابي' },
    ja: { 'Apps': 'アプリ', 'Store': 'ストア', 'Specs': '仕様', 'Partners': 'パートナー', 'Founder': '創設者', 'Shop Store': 'ストア', 'Account': 'アカウント' }
  };

  function siteRoot() {
    if (window.SiraCommerce && typeof window.SiraCommerce.getSiteRoot === 'function') {
      return window.SiraCommerce.getSiteRoot();
    }
    const p = location.pathname.replace(/^\/siraOS/i, '') || '/';
    return /^\/(apps|pricing|partners|deck|checkout|founder|siraos|os|account|directory|ecosystem|nosakhare-alex-usiomoifo)(\/|$)/i.test(p) ? '../' : './';
  }

  /* ---------- 1. EXACT SECHVAULT.COM LANGUAGE & CURRENCY TRANSLATOR ---------- */
  let activeLocale = LOCALE_CATALOG[0];
  let googleTranslateLoaded = false;

  function readLocaleCookie() {
    try {
      const m = String(document.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith('sira_locale_country='));
      if (m) return decodeURIComponent(m.slice('sira_locale_country='.length)).trim().toUpperCase();
      return (localStorage.getItem('sira_locale_country') || '').trim().toUpperCase();
    } catch (_) { return ''; }
  }

  function writeLocaleCookie(code) {
    try {
      localStorage.setItem('sira_locale_country', code);
      const secure = location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `sira_locale_country=${code}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    } catch (_) {}
  }

  function triggerGoogleTranslate(langCode) {
    const cleanLang = String(langCode || 'en');
    try {
      const domain = location.hostname;
      if (cleanLang === 'en') {
        document.cookie = 'googtrans=; path=/; max-age=0';
        document.cookie = `googtrans=; path=/; domain=.${domain}; max-age=0`;
      } else {
        document.cookie = `googtrans=/en/${cleanLang}; path=/; max-age=2592000`;
        document.cookie = `googtrans=/en/${cleanLang}; path=/; domain=.${domain}; max-age=2592000`;
      }
    } catch (_) {}

    const applyCombo = () => {
      const combo = document.querySelector('select.goog-te-combo');
      if (!combo) return false;
      if (combo.value !== cleanLang) {
        combo.value = cleanLang;
        combo.dispatchEvent(new Event('change'));
      }
      return true;
    };

    if (cleanLang === 'en') { applyCombo(); return; }
    if (applyCombo()) return;

    if (!googleTranslateLoaded) {
      googleTranslateLoaded = true;
      let holder = document.getElementById('sv_google_translate_elem');
      if (!holder) {
        holder = document.createElement('div');
        holder.id = 'sv_google_translate_elem';
        holder.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
        document.body.appendChild(holder);
      }
      window.svGoogleTranslateInit = function () {
        try {
          if (window.google && window.google.translate && window.google.translate.TranslateElement) {
            new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'sv_google_translate_elem');
            setTimeout(applyCombo, 350);
            setTimeout(applyCombo, 1100);
          }
        } catch (_) {}
      };
      const s = document.createElement('script');
      s.src = 'https://translate.google.com/translate_a/element.js?cb=svGoogleTranslateInit';
      s.async = true;
      document.head.appendChild(s);
    } else {
      setTimeout(applyCombo, 450);
    }
  }

  function applyQuickDict(langCode) {
    const base = String(langCode || 'en').split('-')[0];
    const dict = UI_DICT[base] || null;
    document.querySelectorAll('.nav-links a').forEach(el => {
      if (!el.dataset.origEn) el.dataset.origEn = el.textContent.trim();
      const orig = el.dataset.origEn;
      el.textContent = (dict && dict[orig]) ? dict[orig] : orig;
    });
  }

  function applyLocale(loc, { persist = false } = {}) {
    if (!loc) return;
    activeLocale = loc;
    if (persist) writeLocaleCookie(loc.country);
    document.documentElement.setAttribute('data-country', loc.country);
    document.documentElement.setAttribute('data-currency', loc.currency);
    document.documentElement.setAttribute('lang', loc.lang);

    // Sync SiraCommerce currency seamlessly (even on pages without .curr-select!)
    if (window.SiraCommerce && typeof window.SiraCommerce.setCurrency === 'function') {
      window.SiraCommerce.setCurrency(loc.currency, persist);
    } else {
      const currSel = document.querySelector('.curr-select');
      if (currSel && currSel.value !== loc.currency) {
        currSel.value = loc.currency;
        currSel.dispatchEvent(new Event('change'));
      }
    }

    applyQuickDict(loc.lang);
    triggerGoogleTranslate(loc.lang);

    document.querySelectorAll('[data-sv-locale-btn]').forEach(btn => {
      btn.innerHTML = `<span class="sv-loc-flag" aria-hidden="true">${loc.flag}</span><span class="sv-loc-code">${loc.lang.split('-')[0].toUpperCase()}</span><span class="sv-loc-dot">·</span><span class="sv-loc-curr">${loc.currency}</span><svg class="sv-loc-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    });
    document.querySelectorAll('[data-sv-locale-item]').forEach(item => {
      const sel = item.dataset.svLocaleItem === loc.country;
      item.classList.toggle('is-active', sel);
      item.setAttribute('aria-selected', String(sel));
    });
  }

  function mountSechVaultLocaleAndAccount() {
    const actions = document.querySelector('.header-actions');
    if (!actions || actions.querySelector('.sv-locale-picker')) return;

    const root = siteRoot();
    // Protect brand logo from auto-translation
    document.querySelectorAll('.brand').forEach(b => { b.classList.add('notranslate'); b.setAttribute('translate', 'no'); });

    // Hide old duplicate geo chip & standalone currency dropdown (keep hidden select synced for SiraCommerce!)
    const oldGeo = actions.querySelector('[data-geo-pill]');
    if (oldGeo) oldGeo.style.display = 'none';
    const oldCurr = actions.querySelector('.curr-select');
    if (oldCurr) oldCurr.style.display = 'none';

    const saved = readLocaleCookie();
    if (saved) {
      const found = LOCALE_CATALOG.find(l => l.country === saved);
      if (found) activeLocale = found;
    }

    const picker = document.createElement('div');
    picker.className = 'sv-locale-picker notranslate';
    picker.setAttribute('translate', 'no');
    picker.innerHTML = `
      <button type="button" class="sv-locale-btn" data-sv-locale-btn aria-haspopup="listbox" aria-expanded="false" aria-label="Change language and currency">
        <span class="sv-loc-flag" aria-hidden="true">${activeLocale.flag}</span>
        <span class="sv-loc-code">${activeLocale.lang.split('-')[0].toUpperCase()}</span>
        <span class="sv-loc-dot">·</span>
        <span class="sv-loc-curr">${activeLocale.currency}</span>
        <svg class="sv-loc-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="sv-locale-menu" role="listbox" aria-label="Select country, language and currency" hidden>
        <div class="sv-locale-head">
          <span>🌐 Language &amp; Currency</span>
          <small data-sv-geo-badge>18 Regions · Live</small>
        </div>
        <div class="sv-locale-list">
          ${LOCALE_CATALOG.map(loc => `
            <button type="button" role="option" class="sv-locale-item ${loc.country === activeLocale.country ? 'is-active' : ''}" data-sv-locale-item="${loc.country}" aria-selected="${loc.country === activeLocale.country}">
              <span class="sv-li-flag">${loc.flag}</span>
              <span class="sv-li-main"><b>${loc.name}</b><small>${loc.langName}</small></span>
              <em class="sv-li-curr">${loc.sym} ${loc.currency}</em>
            </button>`).join('')}
        </div>
      </div>`;

    // Account Portal Pill Button (links to Microsoft-style /account/ Dashboard!)
    let profileInitials = 'SA';
    try {
      const prof = JSON.parse(localStorage.getItem('siraos_user_profile_v1') || 'null');
      if (prof && prof.name) {
        profileInitials = prof.name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'SA';
      }
    } catch (_) {}
    const acctBtn = document.createElement('a');
    acctBtn.className = 'account-nav-pill notranslate';
    acctBtn.setAttribute('translate', 'no');
    acctBtn.href = `${root}account/`;
    acctBtn.title = 'Open Your Sir A Account Dashboard';
    acctBtn.innerHTML = `<span class="account-nav-av">${profileInitials}</span><span>Account</span>`;

    actions.prepend(acctBtn);
    actions.prepend(picker);

    const btn = picker.querySelector('[data-sv-locale-btn]');
    const menu = picker.querySelector('.sv-locale-menu');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = menu.hidden;
      menu.hidden = !willOpen;
      btn.setAttribute('aria-expanded', String(willOpen));
    });
    picker.querySelectorAll('[data-sv-locale-item]').forEach(opt => {
      opt.addEventListener('click', () => {
        const chosen = LOCALE_CATALOG.find(l => l.country === opt.dataset.svLocaleItem);
        menu.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        if (chosen) {
          applyLocale(chosen, { persist: true });
          window.SiraCommerce?.showToast(`Language & currency: ${chosen.flag} ${chosen.langName} (${chosen.currency})`);
        }
      });
    });
    document.addEventListener('click', (e) => {
      if (!picker.contains(e.target)) { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    });

    if (saved && activeLocale.lang !== 'en') {
      applyLocale(activeLocale, { persist: false });
    }
  }

  /* ---------- 2. BOTTOM-ANCHORED CONTACT US & TABBED LEGAL MODALS ---------- */
  const HOWTO_GUIDES = [
    {
      q: 'How to download & flash siraOS 10.0.0 LTS ISO to USB',
      a: 'Download the signed 231.5 MB Universal ISO from GitHub Releases, verify its SHA-256 checksum, then flash it onto any 4 GB+ USB drive using BalenaEtcher, Rufus (DD mode), or <code>dd if=siraOS.iso of=/dev/sdX bs=4M status=progress</code>. Boot via UEFI and enjoy live desktop or full install.'
    },
    {
      q: 'How to migrate existing Windows or macOS files automatically',
      a: 'When installing siraOS on a computer with an existing Windows or macOS installation, select <strong>Automatic Sovereign Migration</strong> in the installer (powered by <code>siraos-os-migrate</code>). Your Photos, Documents, Music, Downloads & Projects are securely backed up and sorted into their matching siraOS folders.'
    },
    {
      q: 'How to install PulseStudio Mobile Pro v10.4.0 APK on Android',
      a: 'Visit our <a href="' + siteRoot() + 'pricing/#apps">Store &amp; Software Suite</a> and tap <strong>Download PulseStudio Mobile v10.4.0 APK (1.5 MB)</strong>. Open the downloaded file on Android 8.0+ (API 26–35), allow your browser to install apps when prompted, and activate your license right in-app or via your Account Dashboard.'
    },
    {
      q: 'How to run 100% Offline Local AI & verify hardware benchmarks',
      a: 'Open <strong>CodePilot AI</strong> or <strong>SiraNeurald Hub</strong> from your dock — native <code>llama.cpp</code> runs directly on your CPU at ~55.6 tok/s with zero internet required. To run the open-source audit suite, open Terminal and run <code>python3 benchmarks/siraos-verify-benchmark.py</code>.'
    },
    {
      q: 'How to manage licenses, renewals, invoices & saved payment methods',
      a: 'Open your <a href="' + siteRoot() + 'account/">Sir A Account Dashboard</a> from the top menu bar. View order history, print formatted tax invoices, copy signed Ed25519 license keys, toggle renewals, and manage saved payment preferences in one Microsoft-style portal.'
    }
  ];

  function ensureBottomSheets() {
    if (document.getElementById('svSheetBackdrop')) return;
    const root = siteRoot();
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="sv-sheet-backdrop" id="svSheetBackdrop"></div>

      <!-- BOTTOM-ANCHORED CONTACT US MODAL -->
      <section class="sv-bottom-sheet" id="svContactSheet" role="dialog" aria-modal="true" aria-label="Contact Sir A Studios">
        <div class="sv-sheet-head">
          <div class="sv-sheet-grab"></div>
          <div class="sv-sheet-head-row">
            <div style="display:flex; align-items:center; gap:12px;">
              <img src="${root}images/nosakhare-alex-usiomoifo.jpg" alt="Sir A" width="42" height="42" style="border-radius:50%; object-fit:cover; border:2px solid rgba(255,255,255,0.7);">
              <div>
                <h3>Contact Sir A Studios &amp; Executive Support</h3>
                <p>Direct response from Sir A Desk (${CONTACT_EMAIL}) · Instant WhatsApp &amp; Self-Service How-To</p>
              </div>
            </div>
            <button type="button" class="icon-close" data-close-sheets aria-label="Close contact dialog">×</button>
          </div>
        </div>
        <div class="sv-sheet-tabs" role="tablist">
          <button type="button" class="sv-sheet-tab active" data-ctab="form">✉️ Send Inquiry</button>
          <button type="button" class="sv-sheet-tab" data-ctab="howto">📘 How-To &amp; Guides</button>
          <button type="button" class="sv-sheet-tab" data-ctab="direct">💬 WhatsApp &amp; Direct Desk</button>
        </div>
        <div class="sv-sheet-body">
          <div class="sv-policy-pane active" id="svContactPane-form">
            <form id="svContactModalForm" class="form-grid" novalidate>
              <div class="field full">
                <label for="cmTopic">Select Department / Inquiry Type *</label>
                <select id="cmTopic" name="topic" required>
                  <option value="General Product Inquiry">General siraOS 10.0 LTS &amp; Ecosystem Inquiry</option>
                  <option value="How-To &amp; Installation Help">How-To, USB Boot &amp; Bare-Metal Installation Help</option>
                  <option value="Windows/macOS Migration Support">Automatic Windows / macOS File Migration Support</option>
                  <option value="Order, Billing &amp; License Activation">Order, Billing, Invoice &amp; License Key Support</option>
                  <option value="PulseStudio 4K / Mobile Pro APK">PulseStudio 4K Pro &amp; Mobile v10.4.0 APK Support</option>
                  <option value="siraTrade Quant AI Desk">siraTrade AI Stock, Options, FX &amp; Crypto Desk</option>
                  <option value="Sovereign Hardware Order">SiraBook Pro 14&quot;, SiraBox &amp; SiraStation Hardware</option>
                  <option value="Hardware OEM / ODM Preload">Hardware OEM / ODM Factory Preload Licensing</option>
                  <option value="Enterprise &amp; Government Pilot">Enterprise, Bank, University &amp; Gov Volume Pilot</option>
                  <option value="Investor &amp; Equity Shareholder">Investor &amp; Equity Shareholder Relations</option>
                  <option value="Press, Media &amp; Independent Review">Press, Media &amp; Independent Benchmark Review</option>
                  <option value="Post-Quantum Security Disclosure">SQOV-1024 Security Audit / Responsible Disclosure</option>
                </select>
              </div>
              <div class="field">
                <label for="cmName">Your Full Name *</label>
                <input id="cmName" name="fullName" type="text" required placeholder="e.g., Alex Morgan">
              </div>
              <div class="field">
                <label for="cmEmail">Email Address *</label>
                <input id="cmEmail" name="email" type="email" required placeholder="you@company.com">
              </div>
              <div class="field">
                <label for="cmOrg">Company / Organization (Optional)</label>
                <input id="cmOrg" name="organization" type="text" placeholder="Company, School or Individual">
              </div>
              <div class="field">
                <label for="cmUrgency">Priority / Response Preference</label>
                <select id="cmUrgency" name="urgency">
                  <option value="Standard (24h Email)">Standard · Email Reply (Within 24h)</option>
                  <option value="Priority Technical">Priority · Technical Engineering Desk</option>
                  <option value="Executive / OEM / Investor">Executive · OEM / Investor Desk</option>
                  <option value="WhatsApp Follow-Up">Prefer Follow-Up on WhatsApp</option>
                </select>
              </div>
              <div class="field full">
                <label for="cmMessage">How Can We Help? *</label>
                <textarea id="cmMessage" name="notes" rows="3" required placeholder="Share your question, device architecture (x86_64 / ARM64 / Android), or project details…"></textarea>
              </div>
              <div class="field full" style="flex-direction:row; gap:10px; flex-wrap:wrap; align-items:center;">
                <button type="submit" class="btn btn-black" style="flex:1;">Send Message to Sir A Desk →</button>
                <a class="sira-wa-btn" href="https://wa.me/${WHATSAPP_NUMBER}?text=Hello%20Sir%20A%2C%20I%20would%20like%20assistance%20with%20siraOS." target="_blank" rel="noopener">💬 Chat on WhatsApp</a>
              </div>
            </form>
            <div id="svContactModalResult" style="display:none; margin-top:12px;"></div>
          </div>

          <div class="sv-policy-pane" id="svContactPane-howto">
            <h4 style="margin-bottom:12px;">Self-Service How-To &amp; Quick Start Guides</h4>
            ${HOWTO_GUIDES.map((g, i) => `
              <details class="sv-howto-item" ${i === 0 ? 'open' : ''}>
                <summary>${g.q}</summary>
                <div>${g.a}</div>
              </details>`).join('')}
          </div>

          <div class="sv-policy-pane" id="svContactPane-direct">
            <h4>Direct Channels · Sir A Studios &amp; NT Network Solutions</h4>
            <p>Reach Founder &amp; Lead Architect <strong>Nosakhare Alex Usiomoifo (Sir A)</strong> directly for rapid technical, commercial, OEM, or investor assistance.</p>
            <div class="grid-2" style="gap:12px; margin:14px 0 18px;">
              <div class="cart-item" style="flex-direction:column; align-items:flex-start; gap:4px; margin:0;">
                <strong style="font-size:0.86rem; color:#000;">📧 Primary Executive Email</strong>
                <a href="mailto:${CONTACT_EMAIL}" style="font-weight:800;">${CONTACT_EMAIL}</a>
                <small style="color:var(--muted);">Orders, Support, OEM &amp; Partnerships</small>
              </div>
              <div class="cart-item" style="flex-direction:column; align-items:flex-start; gap:4px; margin:0;">
                <strong style="font-size:0.86rem; color:#000;">💬 Direct WhatsApp Line (Sir A)</strong>
                <a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener" style="font-weight:800; color:#15803d;">${WHATSAPP_DISPLAY}</a>
                <small style="color:var(--muted);">Live chat &amp; instant voice/text support</small>
              </div>
            </div>
            <a class="sira-wa-btn" href="https://wa.me/${WHATSAPP_NUMBER}?text=Hello%20Sir%20A%2C%20reaching%20out%20from%20the%20siraOS%20official%20website." target="_blank" rel="noopener">💬 Start Direct WhatsApp Conversation With Sir A →</a>
          </div>
        </div>
      </section>

      <!-- BOTTOM-ANCHORED TABBED LEGAL & POLICIES MODAL -->
      <section class="sv-bottom-sheet wide" id="svLegalSheet" role="dialog" aria-modal="true" aria-label="Legal &amp; Policies Center">
        <div class="sv-sheet-head">
          <div class="sv-sheet-grab"></div>
          <div class="sv-sheet-head-row">
            <div>
              <h3>Legal, Privacy &amp; Sovereign Compliance Center</h3>
              <p>Sir A Studios &amp; NT Network Solutions · Effective December 2026 · United States &amp; Global Operations</p>
            </div>
            <button type="button" class="icon-close" data-close-sheets aria-label="Close legal dialog">×</button>
          </div>
        </div>
        <div class="sv-sheet-tabs" role="tablist">
          <button type="button" class="sv-sheet-tab active" data-ltab="privacy">Privacy Policy</button>
          <button type="button" class="sv-sheet-tab" data-ltab="terms">Terms of Service</button>
          <button type="button" class="sv-sheet-tab" data-ltab="refunds">Refunds &amp; Warranty</button>
          <button type="button" class="sv-sheet-tab" data-ltab="licensing">OS &amp; OEM License</button>
          <button type="button" class="sv-sheet-tab" data-ltab="security">Security &amp; PQ Compliance</button>
          <button type="button" class="sv-sheet-tab" data-ltab="cookies">Cookies</button>
        </div>
        <div class="sv-sheet-body">
          <div class="sv-policy-pane active" id="svLegalPane-privacy">
            <h4>Privacy Policy — Zero Telemetry by Architecture</h4>
            <p>siraOS 10.0.0 LTS and all Sir A Studios desktop &amp; mobile products are engineered on a strict digital-sovereignty principle: <strong>we do not harvest personal files, keystrokes, local AI prompts, or behavioral telemetry</strong>.</p>
            <h5>1. What We Collect Online</h5>
            <ul>
              <li><strong>Order &amp; License Fulfillment:</strong> Name, email address, billing/shipping country, and order reference solely to issue signed license keys, receipts, and hardware shipments.</li>
              <li><strong>Payment Security:</strong> Card numbers and PayPal credentials are tokenized directly by PCI-DSS Level 1 processors (Square, Stripe, PayPal). Raw card data never touches Sir A Studios servers.</li>
              <li><strong>On-Device Privacy:</strong> Offline <code>llama.cpp</code> AI, SQOV-1024 vaults, SiraWork Office, and automatic Windows/macOS migration run 100% locally on your hardware.</li>
            </ul>
            <h5>2. Your Global Privacy Rights (GDPR / CCPA / NDPR)</h5>
            <p>You may request export or deletion of any order or inquiry record at any time by emailing <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
          </div>

          <div class="sv-policy-pane" id="svLegalPane-terms">
            <h4>Terms of Service</h4>
            <p>By downloading siraOS 10.0.0 LTS, PulseStudio Mobile Pro, or ordering licenses and Sovereign Hardware from Sir A Studios &amp; NT Network Solutions, you agree to these fair, transparent terms.</p>
            <ul>
              <li><strong>Digital Licenses:</strong> Pro, PulseStudio, SoundBooster, SiraWork, and SQOV-1024 one-time licenses grant perpetual commercial &amp; personal usage for the purchased major release track.</li>
              <li><strong>Quantitative Trading Disclaimer (siraTrade):</strong> siraTrade provides simulation, analytics, and human-approved execution tools; users remain solely responsible for financial trading decisions and compliance in their jurisdiction.</li>
              <li><strong>Account Integrity:</strong> Keep your Account Dashboard credentials and SQOV-1024 Shamir recovery shards stored safely offline.</li>
            </ul>
          </div>

          <div class="sv-policy-pane" id="svLegalPane-refunds">
            <h4>Refund Policy &amp; Sovereign Hardware Warranty</h4>
            <h5>1. Digital Software &amp; License Guarantee (30 Days)</h5>
            <p>All standalone software licenses (siraOS Pro, PulseStudio 4K/Mobile Pro, SoundBooster 6ch, SQOV-1024, SiraWork) carry a <strong>30-day satisfaction guarantee</strong> if an unresolved technical defect prevents activation on supported hardware.</p>
            <h5>2. Sovereign Hardware 1-Year Limited Warranty</h5>
            <p>Every SiraBox Mini-PC, SiraBook Pro 14&quot;, and SiraStation Pro ships QA-certified and covered by a <strong>1-year hardware replacement/repair warranty</strong> plus 14-day return eligibility in original undamaged packaging.</p>
            <p>To initiate a warranty claim or refund review, open your <a href="${root}account/">Account Dashboard</a> or email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> with your Order Reference.</p>
          </div>

          <div class="sv-policy-pane" id="svLegalPane-licensing">
            <h4>Open-Source, Commercial &amp; OEM Preload Licensing</h4>
            <ul>
              <li><strong>siraOS Community LTS:</strong> Free to download, install, test, benchmark, and redistribute unmodified signed ISOs with attribution.</li>
              <li><strong>siraOS Pro &amp; Enterprise:</strong> Grants commercial workstation rights, priority bare-metal engineering support, managed post-quantum fleet policies, and SLA coverage.</li>
              <li><strong>Hardware OEM / ODM Factory Preload:</strong> Covers unattended <code>oem-autoinstall.yaml</code> imaging, Secure Boot MOK signing, driver certification, and volume royalty terms ($5–$15/unit depending on shipment tier).</li>
            </ul>
          </div>

          <div class="sv-policy-pane" id="svLegalPane-security">
            <h4>Post-Quantum Security &amp; Regulatory Compliance</h4>
            <p>siraOS 10.0.0 LTS is audited across 35 automated QA gates, 140/140 Ed25519 sealed binaries, and a 235-component SPDX 2.3 SBOM published openly on GitHub.</p>
            <ul>
              <li><strong>Cryptography:</strong> OpenSSL 3.5.5 with NIST FIPS 203 ML-KEM-1024 + X25519 hybrid encryption and ML-DSA-87 digital signatures.</li>
              <li><strong>Kernel &amp; Sandbox Hardening:</strong> Signed Ring-0 Linux 7.0, 110 kernel-enforced AppArmor profiles, LUKS2 + TPM 2.0 sealing, and 20 atomic Btrfs rollback subvolumes.</li>
              <li><strong>Responsible Disclosure:</strong> Security researchers may report vulnerabilities directly to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> for coordinated resolution.</li>
            </ul>
          </div>

          <div class="sv-policy-pane" id="svLegalPane-cookies">
            <h4>Cookie &amp; Local Storage Preferences</h4>
            <p>We use <strong>zero third-party advertising trackers or cross-site surveillance pixels</strong>. Strictly functional browser storage is used solely for:</p>
            <ul>
              <li><strong>Shopping Bag &amp; Currency:</strong> Preserving your cart items and chosen display currency across pages.</li>
              <li><strong>Language Translator:</strong> Remembering your selected locale (<code>sira_locale_country</code> &amp; <code>googtrans</code>).</li>
              <li><strong>Account Dashboard Profile:</strong> Storing your local profile, saved billing preferences, and order history locally on your browser.</li>
            </ul>
            <button type="button" class="btn btn-outline btn-sm" onclick="localStorage.clear(); window.SiraCommerce?.showToast('Local preferences cleared.');">Clear Optional Local Preferences</button>
          </div>
        </div>
      </section>`;
    document.body.appendChild(wrap);

    const backdrop = document.getElementById('svSheetBackdrop');
    const closeAll = () => {
      backdrop.classList.remove('open');
      document.getElementById('svContactSheet')?.classList.remove('open');
      document.getElementById('svLegalSheet')?.classList.remove('open');
      document.body.style.overflow = '';
    };
    backdrop.addEventListener('click', closeAll);
    wrap.querySelectorAll('[data-close-sheets]').forEach(b => b.addEventListener('click', closeAll));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });

    // Contact sheet tab switching
    wrap.querySelectorAll('[data-ctab]').forEach(tab => {
      tab.addEventListener('click', () => {
        wrap.querySelectorAll('[data-ctab]').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        ['form', 'howto', 'direct'].forEach(k => {
          document.getElementById('svContactPane-' + k)?.classList.toggle('active', k === tab.dataset.ctab);
        });
      });
    });

    // Legal sheet tab switching
    wrap.querySelectorAll('[data-ltab]').forEach(tab => {
      tab.addEventListener('click', () => {
        wrap.querySelectorAll('[data-ltab]').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        ['privacy', 'terms', 'refunds', 'licensing', 'security', 'cookies'].forEach(k => {
          document.getElementById('svLegalPane-' + k)?.classList.toggle('active', k === tab.dataset.ltab);
        });
      });
    });

    // Contact form live submit
    const form = document.getElementById('svContactModalForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        const fd = new FormData(form);
        const data = Object.fromEntries(fd.entries());
        const ref = `SIRA-MSG-${Date.now().toString(36).toUpperCase().slice(-6)}`;
        const btn = form.querySelector('button[type="submit"]');
        const orig = btn.textContent;
        btn.disabled = true; btn.textContent = 'Sending to Sir A Desk…';
        try {
          await fetch(`${window.SiraCommerce?.API_BASE || 'https://sir-a-studio-payments.discointrade-378.workers.dev'}/api/projects`, {
            method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ services: [data.topic], projectType: data.topic, name: data.fullName, email: data.email, company: data.organization || '', description: `[${ref}] (${data.urgency}) ${data.notes}` })
          });
        } catch (_) {}
        try {
          await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ _subject: `[${ref}] ${data.topic} — ${data.fullName}`, _template: 'table', ref, ...data })
          });
        } catch (_) {}
        btn.disabled = false; btn.textContent = orig;
        form.style.display = 'none';
        const res = document.getElementById('svContactModalResult');
        res.style.display = 'block';
        res.innerHTML = `
          <div class="confirm-card">
            <div style="font-size:0.76rem; font-weight:800; text-transform:uppercase; letter-spacing:0.07em; color:var(--emerald); margin-bottom:6px;">✓ Inquiry Dispatched · Ref ${ref}</div>
            <h4 style="margin-bottom:6px;">Thank you, ${String(data.fullName).replace(/</g, '&lt;')}!</h4>
            <p style="margin:0 0 14px; font-size:0.88rem;">Your <strong>${String(data.topic).replace(/</g, '&lt;')}</strong> message has been routed to <strong>Sir A (${CONTACT_EMAIL})</strong>.</p>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <a class="sira-wa-btn" href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hello Sir A (Ref ${ref}): ${data.topic} — ${data.notes}`)}" target="_blank" rel="noopener">💬 Also Ping Sir A on WhatsApp</a>
              <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('svContactModalForm').reset(); document.getElementById('svContactModalForm').style.display='grid'; document.getElementById('svContactModalResult').style.display='none';">Send Another Message</button>
            </div>
          </div>`;
      });
    }
  }

  function openContact(presetTopic, tab = 'form') {
    ensureBottomSheets();
    document.getElementById('svLegalSheet')?.classList.remove('open');
    document.getElementById('siraChatDock')?.classList.remove('open');
    if (presetTopic) {
      const sel = document.getElementById('cmTopic');
      if (sel) {
        const match = Array.from(sel.options).find(o => o.value.toLowerCase().includes(presetTopic.toLowerCase()));
        if (match) sel.value = match.value;
      }
    }
    const sheet = document.getElementById('svContactSheet');
    sheet.querySelectorAll('[data-ctab]').forEach(t => t.classList.toggle('active', t.dataset.ctab === tab));
    ['form', 'howto', 'direct'].forEach(k => document.getElementById('svContactPane-' + k)?.classList.toggle('active', k === tab));
    document.getElementById('svSheetBackdrop').classList.add('open');
    sheet.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function openLegal(tab = 'privacy') {
    ensureBottomSheets();
    document.getElementById('svContactSheet')?.classList.remove('open');
    document.getElementById('siraChatDock')?.classList.remove('open');
    const sheet = document.getElementById('svLegalSheet');
    sheet.querySelectorAll('[data-ltab]').forEach(t => t.classList.toggle('active', t.dataset.ltab === tab));
    ['privacy', 'terms', 'refunds', 'licensing', 'security', 'cookies'].forEach(k => document.getElementById('svLegalPane-' + k)?.classList.toggle('active', k === tab));
    document.getElementById('svSheetBackdrop').classList.add('open');
    sheet.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  /* ---------- 3. FLOATING "SIR A" LIVE CHAT + SELF-SERVICE HOW-TO + WHATSAPP ---------- */
  const CHAT_KB = [
    { keys: ['iso', 'download', 'usb', 'install', 'boot'], ans: 'You can download the signed 231.5 MB siraOS 10.0.0 LTS Universal ISO directly from GitHub Releases (x86_64 & ARM64 UEFI Secure Boot). Flash with BalenaEtcher or Rufus in DD mode — live boot works with zero installation required!' },
    { keys: ['migrate', 'windows', 'mac', 'files', 'backup'], ans: 'siraOS includes built-in <strong>siraos-os-migrate</strong>: when installing on a machine with Windows or macOS, it automatically secures and moves your Photos, Documents, Music & Projects into their native siraOS folders.' },
    { keys: ['apk', 'mobile', 'android', 'pulsestudio'], ans: '<strong>PulseStudio Mobile Pro v10.4.0</strong> (1.5 MB Android APK, API 26–35) is available directly in our Store page! Tap "Download APK" under Software Suite or open /pricing/#apps.' },
    { keys: ['price', 'cost', 'buy', 'pro', 'hardware', 'laptop', 'sirabook'], ans: 'siraOS Community LTS is <strong>Free</strong>. siraOS Pro is <strong>$39 one-time</strong>, SiraBox Mini-PC is <strong>$499</strong>, SiraBook Pro 14" is <strong>$699</strong>, and Enterprise Seats are <strong>$99/yr</strong> — all buyable directly online.' },
    { keys: ['account', 'order', 'invoice', 'license', 'subscription', 'renew'], ans: 'Open your <strong>Sir A Account Dashboard</strong> (/account/) from the top menu bar to view order history, download tax invoices, copy license keys, manage subscriptions & saved payment options.' },
    { keys: ['whatsapp', 'human', 'call', 'phone', 'contact', 'oem', 'investor'], ans: `You can reach me directly on WhatsApp at <strong>${WHATSAPP_DISPLAY}</strong> using the green WhatsApp button right below, or click "Contact Form" to send a detailed brief directly to ${CONTACT_EMAIL}.` }
  ];

  function mountSirALiveChat() {
    if (document.getElementById('siraChatLauncher')) return;
    const root = siteRoot();
    const holder = document.createElement('div');
    holder.className = 'notranslate';
    holder.innerHTML = `
      <button type="button" class="sira-chat-launcher" id="siraChatLauncher" aria-label="Chat live with Sir A">
        <span class="sira-chat-av-wrap">
          <img src="${root}images/nosakhare-alex-usiomoifo.jpg" alt="Sir A Support Representative">
          <span class="sira-chat-online" aria-hidden="true"></span>
        </span>
        <span class="sira-chat-ltext">
          <strong>Chat with Sir A</strong>
          <small>Live Help · How-To · WhatsApp</small>
        </span>
      </button>

      <aside class="sira-chat-dock" id="siraChatDock" role="dialog" aria-label="Sir A Live Support &amp; How-To Hub">
        <div class="sira-chat-head">
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="sira-chat-av-wrap">
              <img src="${root}images/nosakhare-alex-usiomoifo.jpg" alt="Sir A">
              <span class="sira-chat-online"></span>
            </span>
            <div>
              <div style="font-weight:900; font-size:0.94rem; line-height:1.15;">Sir A · Sovereign Desk</div>
              <div style="font-size:0.72rem; color:#7dd3fc; font-weight:700;">● Online · Instant How-To &amp; WhatsApp</div>
            </div>
          </div>
          <button type="button" class="icon-close" id="siraChatClose" aria-label="Close live chat">×</button>
        </div>

        <div class="sira-chat-tabs" role="tablist">
          <button type="button" class="sira-chat-tab active" data-lc="chat">💬 Live Chat</button>
          <button type="button" class="sira-chat-tab" data-lc="howto">📘 How-To</button>
          <button type="button" class="sira-chat-tab" data-lc="contact">⚡ WhatsApp</button>
        </div>

        <div class="sira-chat-pane active" id="siraLc-chat">
          <div class="sira-msg bot">
            Hi! I'm <strong>Sir A</strong>. Ask anything about siraOS 10.0 LTS, PulseStudio Mobile APK, hardware orders, or file migration — or switch straight to my WhatsApp anytime.
          </div>
          <div class="sira-quick-chips">
            <button type="button" class="sira-quick-chip" data-ask="How do I install siraOS ISO via USB?">Install ISO</button>
            <button type="button" class="sira-quick-chip" data-ask="Where is PulseStudio Mobile APK?">Mobile APK</button>
            <button type="button" class="sira-quick-chip" data-ask="How does Windows/macOS migration work?">Migrate Files</button>
            <button type="button" class="sira-quick-chip" data-ask="How do I view my account orders and licenses?">My Account</button>
          </div>
          <div id="siraChatThread" style="display:flex; flex-direction:column; gap:8px;"></div>
        </div>

        <div class="sira-chat-pane" id="siraLc-howto">
          ${HOWTO_GUIDES.map(g => `
            <details class="sv-howto-item">
              <summary>${g.q}</summary>
              <div>${g.a}</div>
            </details>`).join('')}
        </div>

        <div class="sira-chat-pane" id="siraLc-contact">
          <div style="background:#ffffff; border:1px solid #e2e9f4; border-radius:16px; padding:16px; text-align:center;">
            <img src="${root}images/nosakhare-alex-usiomoifo.jpg" alt="Sir A" width="56" height="56" style="border-radius:50%; object-fit:cover; margin:0 auto 10px; border:2.5px solid #003087;">
            <strong style="display:block; font-size:0.96rem; color:#000; margin-bottom:4px;">Prefer Direct WhatsApp?</strong>
            <p style="font-size:0.82rem; color:var(--muted); margin:0 0 14px;">Connect directly with <strong>Sir A</strong> on WhatsApp (<strong>${WHATSAPP_DISPLAY}</strong>) or open our full bottom Contact Form.</p>
            <a class="sira-wa-btn" id="siraWaDirectBtn" href="https://wa.me/${WHATSAPP_NUMBER}?text=Hello%20Sir%20A%2C%20I%20need%20help%20on%20siraOS." target="_blank" rel="noopener" style="margin-bottom:8px;">💬 Chat on WhatsApp (${WHATSAPP_DISPLAY})</a>
            <button type="button" class="btn btn-outline btn-sm btn-block" onclick="window.SiraPlatform.openContact()">✉️ Open Full Contact Us Form</button>
          </div>
        </div>

        <form class="sira-chat-input-bar" id="siraChatForm">
          <input id="siraChatInput" type="text" placeholder="Ask Sir A or type a message…" autocomplete="off">
          <button type="submit" class="btn btn-black btn-sm" style="padding:8px 14px;">Send</button>
        </form>
      </aside>`;
    document.body.appendChild(holder);

    const launcher = document.getElementById('siraChatLauncher');
    const dock = document.getElementById('siraChatDock');
    const thread = document.getElementById('siraChatThread');
    const input = document.getElementById('siraChatInput');
    let lastUserMsg = '';

    launcher.addEventListener('click', () => dock.classList.toggle('open'));
    document.getElementById('siraChatClose').addEventListener('click', () => dock.classList.remove('open'));

    holder.querySelectorAll('[data-lc]').forEach(t => {
      t.addEventListener('click', () => {
        holder.querySelectorAll('[data-lc]').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        ['chat', 'howto', 'contact'].forEach(k => document.getElementById('siraLc-' + k)?.classList.toggle('active', k === t.dataset.lc));
      });
    });

    function replyTo(text) {
      lastUserMsg = text;
      const u = document.createElement('div');
      u.className = 'sira-msg user';
      u.textContent = text;
      thread.appendChild(u);

      const low = text.toLowerCase();
      const hit = CHAT_KB.find(item => item.keys.some(k => low.includes(k)));
      const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello Sir A, from siraOS Live Chat: ' + text)}`;
      const b = document.createElement('div');
      b.className = 'sira-msg bot';
      b.innerHTML = (hit ? hit.ans : `Thanks for reaching out! I've logged your question for the Sir A Executive Desk. For an immediate live conversation, continue directly on WhatsApp or open our full Contact form below.`)
        + `<div style="margin-top:8px; display:flex; gap:6px; flex-wrap:wrap;">
             <a class="sira-wa-btn" style="padding:6px 10px; font-size:0.74rem;" href="${waHref}" target="_blank" rel="noopener">💬 Continue on WhatsApp</a>
             <button type="button" class="sira-quick-chip" onclick="window.SiraPlatform.openContact()">✉️ Contact Form</button>
           </div>`;
      setTimeout(() => {
        thread.appendChild(b);
        const pane = document.getElementById('siraLc-chat');
        pane.scrollTop = pane.scrollHeight;
      }, 220);
      const waBtn = document.getElementById('siraWaDirectBtn');
      if (waBtn) waBtn.href = waHref;
    }

    holder.querySelectorAll('[data-ask]').forEach(ch => {
      ch.addEventListener('click', () => replyTo(ch.dataset.ask));
    });
    document.getElementById('siraChatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (input.value || '').trim();
      if (!v) return;
      input.value = '';
      // Ensure chat tab visible
      holder.querySelector('[data-lc="chat"]')?.click();
      replyTo(v);
    });
  }

  /* ---------- 4. AUTO-ENHANCE FOOTER WITH CONTACT & LEGAL MODAL TRIGGERS ---------- */
  function wireFooterTriggers() {
    document.querySelectorAll('[data-open-contact]').forEach(el => {
      el.addEventListener('click', (e) => { e.preventDefault(); openContact(el.getAttribute('data-open-contact') || ''); });
    });
    document.querySelectorAll('[data-open-legal]').forEach(el => {
      el.addEventListener('click', (e) => { e.preventDefault(); openLegal(el.getAttribute('data-open-legal') || 'privacy'); });
    });
  }

  function initPlatformSuite() {
    mountSechVaultLocaleAndAccount();
    mountSirALiveChat();
    wireFooterTriggers();
  }

  window.SiraPlatform = {
    openContact,
    openLegal,
    applyLocale,
    openChat: () => document.getElementById('siraChatDock')?.classList.add('open'),
    WHATSAPP_NUMBER,
    LOCALE_CATALOG
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initPlatformSuite);
  else initPlatformSuite();
})();
