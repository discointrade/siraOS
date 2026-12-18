/* ==========================================================================
   siraOS 10.0.0 LTS — Database-Driven Commerce Engine v4.0
   • Centralized JSON Database (data/siraos-db.json) + Live GitHub/Gateway Sync
   • US-First Global Automation + Visitor IP Geolocation
   • Intelligent Cross-Country Postal/ZIP -> City, State & Auto-Country Resolver
   • Persistent Cart, Live Multi-Currency Display & Zero-Lag Scroll / Specular FX
   ========================================================================== */
(function () {
  const WORKER_ORIGIN = 'https://sir-a-studio-payments.discointrade-378.workers.dev';
  const PAYPAL_LIVE_CLIENT_ID = 'AT0qwFYSEt_bnxjRJMq3m7WXGyqh4Gk65zh9fvFh9Wcc4MhQ9X3IX99uVPEPNtlG8dol7ww1Z3fwxkjQ';
  const SQUARE_LIVE_APP_ID = 'sq0idp-2YkICXtZYu0MsHTqx2pJjw';
  const SQUARE_LIVE_LOC_ID = 'LJ0JSXRCSKM79';

  const IS_SAME_ORIGIN_WORKER =
    location.hostname === 'sechvault.com' ||
    location.hostname === 'www.sechvault.com' ||
    location.hostname.endsWith('.workers.dev');
  const API_BASE = IS_SAME_ORIGIN_WORKER ? '' : WORKER_ORIGIN;

  function getSiteRoot() {
    const p = location.pathname.replace(/^\/siraOS/i, '') || '/';
    if (/^\/(apps|pricing|partners|deck|checkout|founder|siraos|os|account|directory|ecosystem|onepassport|downloads|mobile-app|pulse-mobile|nosakhare-alex-usiomoifo)(\/|$)/i.test(p)) {
      return '../';
    }
    return './';
  }

  // Comprehensive 34-Country Registry (United States Default!)
  const COUNTRIES = [
    { code: 'US', name: 'United States', flag: '🇺🇸', dial: '+1', phoneEx: '(415) 555-0192', stateLabel: 'State', postalLabel: 'ZIP Code', postalEx: '94105', currency: 'USD', zipApi: true, zipRe: /^\d{5}(?:-\d{4})?$/ },
    { code: 'CA', name: 'Canada', flag: '🇨🇦', dial: '+1', phoneEx: '(416) 555-0148', stateLabel: 'Province', postalLabel: 'Postal Code', postalEx: 'M5V 2T6', currency: 'CAD', zipApi: true, zipRe: /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]\s*\d[ABCEGHJ-NPRSTV-Z]\d$/i },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', dial: '+44', phoneEx: '20 7946 0958', stateLabel: 'County / Region', postalLabel: 'Postcode', postalEx: 'SW1A 1AA', currency: 'GBP', zipApi: true, zipRe: /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i },
    { code: 'DE', name: 'Germany', flag: '🇩🇪', dial: '+49', phoneEx: '30 12345678', stateLabel: 'State (Bundesland)', postalLabel: 'Postal Code (PLZ)', postalEx: '10115', currency: 'EUR', zipApi: true, zipRe: /^\d{5}$/ },
    { code: 'FR', name: 'France', flag: '🇫🇷', dial: '+33', phoneEx: '1 42 68 53 00', stateLabel: 'Region', postalLabel: 'Code Postal', postalEx: '75001', currency: 'EUR', zipApi: true, zipRe: /^\d{5}$/ },
    { code: 'NL', name: 'Netherlands', flag: '🇳🇱', dial: '+31', phoneEx: '20 794 0100', stateLabel: 'Province', postalLabel: 'Postcode', postalEx: '1012 AB', currency: 'EUR', zipApi: true, zipRe: /^\d{4}\s*[A-Z]{0,2}$/i },
    { code: 'ES', name: 'Spain', flag: '🇪🇸', dial: '+34', phoneEx: '91 123 45 67', stateLabel: 'Province', postalLabel: 'Postal Code', postalEx: '28001', currency: 'EUR', zipApi: true, zipRe: /^\d{5}$/ },
    { code: 'IT', name: 'Italy', flag: '🇮🇹', dial: '+39', phoneEx: '06 5550 1234', stateLabel: 'Province', postalLabel: 'CAP', postalEx: '00118', currency: 'EUR', zipApi: true, zipRe: /^\d{5}$/ },
    { code: 'CH', name: 'Switzerland', flag: '🇨🇭', dial: '+41', phoneEx: '44 555 01 99', stateLabel: 'Canton', postalLabel: 'Postal Code', postalEx: '8001', currency: 'CHF', zipApi: true, zipRe: /^\d{4}$/ },
    { code: 'SE', name: 'Sweden', flag: '🇸🇪', dial: '+46', phoneEx: '8 555 01 23', stateLabel: 'County', postalLabel: 'Postal Code', postalEx: '111 22', currency: 'SEK', zipApi: true, zipRe: /^\d{3}\s*\d{2}$/ },
    { code: 'IE', name: 'Ireland', flag: '🇮🇪', dial: '+353', phoneEx: '1 555 0199', stateLabel: 'County', postalLabel: 'Eircode', postalEx: 'D02 X285', currency: 'EUR', zipApi: false, zipRe: /^[AC-FHKNPRTV-Y]\d{2}\s*[0-9AC-FHKNPRTV-Y]{4}$/i },
    { code: 'AU', name: 'Australia', flag: '🇦🇺', dial: '+61', phoneEx: '2 9374 4000', stateLabel: 'State / Territory', postalLabel: 'Postcode', postalEx: '2000', currency: 'AUD', zipApi: true, zipRe: /^\d{4}$/ },
    { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', dial: '+64', phoneEx: '9 555 0199', stateLabel: 'Region', postalLabel: 'Postcode', postalEx: '1010', currency: 'NZD', zipApi: true, zipRe: /^\d{4}$/ },
    { code: 'JP', name: 'Japan', flag: '🇯🇵', dial: '+81', phoneEx: '3-5550-1920', stateLabel: 'Prefecture', postalLabel: 'Postal Code', postalEx: '100-0001', currency: 'JPY', zipApi: true, zipRe: /^\d{3}-\d{4}$/ },
    { code: 'SG', name: 'Singapore', flag: '🇸🇬', dial: '+65', phoneEx: '6555 0192', stateLabel: 'District', postalLabel: 'Postal Code', postalEx: '018956', currency: 'SGD', zipApi: false, zipRe: /^\d{6}$/ },
    { code: 'KR', name: 'South Korea', flag: '🇰🇷', dial: '+82', phoneEx: '2-555-0192', stateLabel: 'Province / City', postalLabel: 'Postal Code', postalEx: '04524', currency: 'KRW', zipApi: false, zipRe: /^\d{5}$/ },
    { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', dial: '+971', phoneEx: '4 555 0192', stateLabel: 'Emirate', postalLabel: 'PO Box / Postal', postalEx: '00000', currency: 'AED', zipApi: false },
    { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', dial: '+966', phoneEx: '11 555 0192', stateLabel: 'Province', postalLabel: 'Postal Code', postalEx: '11564', currency: 'SAR', zipApi: false },
    { code: 'IN', name: 'India', flag: '🇮🇳', dial: '+91', phoneEx: '22 5550 1920', stateLabel: 'State', postalLabel: 'PIN Code', postalEx: '400001', currency: 'INR', zipApi: true, zipRe: /^\d{6}$/ },
    { code: 'BR', name: 'Brazil', flag: '🇧🇷', dial: '+55', phoneEx: '11 5555-0192', stateLabel: 'State', postalLabel: 'CEP', postalEx: '01001-000', currency: 'BRL', zipApi: true, zipRe: /^\d{5}-\d{3}$/ },
    { code: 'MX', name: 'Mexico', flag: '🇲🇽', dial: '+52', phoneEx: '55 5555 0192', stateLabel: 'State', postalLabel: 'Código Postal', postalEx: '06600', currency: 'MXN', zipApi: true, zipRe: /^\d{5}$/ },
    { code: 'ZA', name: 'South Africa', flag: '🇿🇦', dial: '+27', phoneEx: '11 555 0192', stateLabel: 'Province', postalLabel: 'Postal Code', postalEx: '2001', currency: 'ZAR', zipApi: true, zipRe: /^\d{4}$/ },
    { code: 'NG', name: 'Nigeria', flag: '🇳🇬', dial: '+234', phoneEx: '800 555 0192', stateLabel: 'State / FCT', postalLabel: 'Postal Code', postalEx: '900001', currency: 'NGN', zipApi: false, zipRe: /^\d{6}$/ },
    { code: 'KE', name: 'Kenya', flag: '🇰🇪', dial: '+254', phoneEx: '20 555 0192', stateLabel: 'County', postalLabel: 'Postal Code', postalEx: '00100', currency: 'KES', zipApi: false },
    { code: 'GH', name: 'Ghana', flag: '🇬🇭', dial: '+233', phoneEx: '30 555 0192', stateLabel: 'Region', postalLabel: 'Digital Address', postalEx: 'GA-183', currency: 'GHS', zipApi: false },
    { code: 'PT', name: 'Portugal', flag: '🇵🇹', dial: '+351', phoneEx: '21 555 0192', stateLabel: 'District', postalLabel: 'Código Postal', postalEx: '1100-148', currency: 'EUR', zipApi: true, zipRe: /^\d{4}-\d{3}$/ },
    { code: 'PL', name: 'Poland', flag: '🇵🇱', dial: '+48', phoneEx: '22 555 01 92', stateLabel: 'Voivodeship', postalLabel: 'Postal Code', postalEx: '00-001', currency: 'PLN', zipApi: true, zipRe: /^\d{2}-\d{3}$/ },
    { code: 'NO', name: 'Norway', flag: '🇳🇴', dial: '+47', phoneEx: '21 55 01 92', stateLabel: 'County', postalLabel: 'Postnummer', postalEx: '0150', currency: 'NOK', zipApi: true, zipRe: /^\d{4}$/ },
    { code: 'DK', name: 'Denmark', flag: '🇩🇰', dial: '+45', phoneEx: '32 55 01 92', stateLabel: 'Region', postalLabel: 'Postnummer', postalEx: '1050', currency: 'DKK', zipApi: true, zipRe: /^\d{4}$/ },
    { code: 'BE', name: 'Belgium', flag: '🇧🇪', dial: '+32', phoneEx: '2 555 01 92', stateLabel: 'Province', postalLabel: 'Postal Code', postalEx: '1000', currency: 'EUR', zipApi: true, zipRe: /^\d{4}$/ },
    { code: 'AT', name: 'Austria', flag: '🇦🇹', dial: '+43', phoneEx: '1 555 0192', stateLabel: 'State', postalLabel: 'PLZ', postalEx: '1010', currency: 'EUR', zipApi: true, zipRe: /^\d{4}$/ },
    { code: 'TW', name: 'Taiwan', flag: '🇹🇼', dial: '+886', phoneEx: '2 2555 0192', stateLabel: 'City / County', postalLabel: 'Postal Code', postalEx: '100', currency: 'TWD', zipApi: false },
    { code: 'IL', name: 'Israel', flag: '🇮🇱', dial: '+972', phoneEx: '3-555-0192', stateLabel: 'District', postalLabel: 'Postal Code', postalEx: '61000', currency: 'ILS', zipApi: false },
    { code: 'TR', name: 'Turkey', flag: '🇹🇷', dial: '+90', phoneEx: '212 555 0192', stateLabel: 'Province', postalLabel: 'Postal Code', postalEx: '34000', currency: 'TRY', zipApi: true, zipRe: /^\d{5}$/ }
  ];
  const COUNTRY_MAP = Object.fromEntries(COUNTRIES.map(c => [c.code, c]));

  // Default US visitor context; refined automatically by live IP lookup
  let visitorGeo = { code: 'US', name: 'United States', city: '', region: '', postal: '', detected: false };
  try {
    const cached = JSON.parse(sessionStorage.getItem('siraos_geo_v2') || 'null');
    if (cached && cached.code && COUNTRY_MAP[cached.code]) visitorGeo = cached;
  } catch (_) {}

  async function detectVisitorGeo() {
    if (visitorGeo.detected) {
      broadcastGeoUpdate();
      return visitorGeo;
    }
    const sources = [
      {
        url: 'https://ipwho.is/',
        parse: d => (d && d.success && d.country_code) ? { code: String(d.country_code).toUpperCase(), city: d.city || '', region: d.region || '', postal: d.postal || '' } : null
      },
      {
        url: 'https://ipapi.co/json/',
        parse: d => (d && d.country_code && !d.error) ? { code: String(d.country_code).toUpperCase(), city: d.city || '', region: d.region || '', postal: d.postal || '' } : null
      }
    ];
    for (const s of sources) {
      try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 3200);
        const r = await fetch(s.url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
        clearTimeout(tid);
        if (!r.ok) continue;
        const parsed = s.parse(await r.json());
        if (parsed && parsed.code) {
          const matched = COUNTRY_MAP[parsed.code] ? parsed.code : 'US';
          visitorGeo = {
            code: matched,
            name: COUNTRY_MAP[matched].name,
            city: parsed.city || '',
            region: parsed.region || '',
            postal: parsed.postal || '',
            detected: true
          };
          try { sessionStorage.setItem('siraos_geo_v2', JSON.stringify(visitorGeo)); } catch (_) {}
          // Always keep USD as default primary display currency; render auto-detected local currency as smaller sub-text!
          refreshAllPrices();
          broadcastGeoUpdate();
          return visitorGeo;
        }
      } catch (_) {}
    }
    visitorGeo.detected = true;
    broadcastGeoUpdate();
    return visitorGeo;
  }

  function broadcastGeoUpdate() {
    const meta = COUNTRY_MAP[visitorGeo.code] || COUNTRY_MAP.US;
    document.querySelectorAll('[data-geo-pill]').forEach(el => {
      el.textContent = `${meta.flag} ${meta.code}`;
      el.title = `Detected region: ${meta.name}`;
    });
    window.dispatchEvent(new CustomEvent('sira-geo-ready', { detail: { ...visitorGeo, meta } }));
  }

  // ---------- INTELLIGENT MULTI-COUNTRY POSTAL/ZIP -> CITY, STATE & COUNTRY RESOLVER ----------
  const postalCache = new Map();

  function formatPostalForZipApi(code, raw) {
    const clean = raw.trim().toUpperCase();
    if (code === 'US') return clean.split('-')[0].replace(/\D/g, '').slice(0, 5);
    if (code === 'CA') return clean.replace(/\s+/g, '').slice(0, 3);
    if (code === 'GB') {
      const compact = clean.replace(/\s+/g, '');
      return compact.length > 3 ? compact.slice(0, compact.length - 3) : compact;
    }
    if (code === 'NL') return clean.replace(/\D/g, '').slice(0, 4);
    if (code === 'SE') return clean.replace(/\s+/g, '');
    return clean;
  }

  async function queryZippopotam(code, raw) {
    const queryVal = formatPostalForZipApi(code, raw);
    if (!queryVal || queryVal.length < 3) return null;
    const key = `${code}:${queryVal}`;
    if (postalCache.has(key)) return postalCache.get(key);
    try {
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 3500);
      const r = await fetch(`https://api.zippopotam.us/${code.toLowerCase()}/${encodeURIComponent(queryVal)}`, { signal: ctrl.signal });
      clearTimeout(tid);
      if (!r.ok) {
        postalCache.set(key, null);
        return null;
      }
      const d = await r.json();
      const place = d?.places?.[0];
      if (!place) {
        postalCache.set(key, null);
        return null;
      }
      const hit = {
        country: code,
        city: String(place['place name'] || '').trim(),
        state: String(place['state abbreviation'] || place['state'] || '').trim(),
        stateFull: String(place['state'] || '').trim()
      };
      postalCache.set(key, hit);
      return hit;
    } catch (_) {
      return null;
    }
  }

  function detectPatternCountry(raw) {
    const s = raw.trim().toUpperCase();
    if (/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(s)) return 'GB';
    if (/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]\s*\d[ABCEGHJ-NPRSTV-Z]\d$/.test(s)) return 'CA';
    if (/^\d{4}\s*[A-Z]{2}$/.test(s)) return 'NL';
    if (/^\d{5}-\d{3}$/.test(s)) return 'BR';
    if (/^\d{4}-\d{3}$/.test(s)) return 'PT';
    if (/^\d{3}-\d{4}$/.test(s)) return 'JP';
    if (/^\d{2}-\d{3}$/.test(s)) return 'PL';
    if (/^\d{5}-\d{4}$/.test(s)) return 'US';
    if (/^[AC-FHKNPRTV-Y]\d{2}\s*[0-9AC-FHKNPRTV-Y]{4}$/.test(s)) return 'IE';
    return null;
  }

  async function smartResolvePostal(rawPostal, currentCountryCode) {
    const raw = String(rawPostal || '').trim();
    if (raw.length < 3) return null;

    // 1. Unambiguous international format pattern (e.g. UK SW1A 1AA, CA M5V 2T6, NL 1012 AB, BR 01001-000, PT 1100-148, JP 100-0001)
    const patternCC = detectPatternCountry(raw);
    if (patternCC) {
      if (COUNTRY_MAP[patternCC]?.zipApi) {
        const hit = await queryZippopotam(patternCC, raw);
        if (hit) return { ...hit, switchedCountry: patternCC !== currentCountryCode };
      }
      return { country: patternCC, city: '', state: '', switchedCountry: patternCC !== currentCountryCode, patternOnly: true };
    }

    // 2. Try currently selected country FIRST if it supports lookup AND the format is valid for it
    const curMeta = COUNTRY_MAP[currentCountryCode];
    const compact = raw.replace(/\s+/g, '');
    if (curMeta && curMeta.zipApi && (!curMeta.zipRe || curMeta.zipRe.test(raw))) {
      const directHit = await queryZippopotam(currentCountryCode, raw);
      if (directHit) return { ...directHit, switchedCountry: false };
    }

    // 3. Selected country either does not have this postal format (e.g. NG/AE/SG) or returned 404 ->
    //    Automatically probe compatible countries in priority order and switch Country on hit!
    let candidates = [];
    if (/^\d{5}$/.test(compact)) {
      candidates = ['US', 'DE', 'FR', 'ES', 'IT', 'MX', 'SE', 'TR'];
    } else if (/^\d{6}$/.test(compact)) {
      candidates = ['IN'];
    } else if (/^\d{4}$/.test(compact)) {
      candidates = ['AU', 'CH', 'AT', 'BE', 'NO', 'DK', 'ZA', 'NZ', 'NL'];
    } else if (/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]$/i.test(compact)) {
      candidates = ['CA'];
    } else if (/^[A-Z]{1,2}\d[A-Z\d]?$/i.test(compact)) {
      candidates = ['GB'];
    }

    candidates = candidates.filter(cc => cc !== currentCountryCode && COUNTRY_MAP[cc]?.zipApi);
    if (!candidates.length) return null;

    // Query top 4 candidates in parallel, preserving priority order
    const topBatch = candidates.slice(0, 4);
    const results = await Promise.all(topBatch.map(cc => queryZippopotam(cc, raw)));
    const firstHit = results.find(Boolean);
    if (firstHit) return { ...firstHit, switchedCountry: firstHit.country !== currentCountryCode };

    if (candidates.length > 4) {
      const nextResults = await Promise.all(candidates.slice(4).map(cc => queryZippopotam(cc, raw)));
      const secondHit = nextResults.find(Boolean);
      if (secondHit) return { ...secondHit, switchedCountry: secondHit.country !== currentCountryCode };
    }
    return null;
  }

  function bindCountryAutomation({
    countrySelectId,
    dialInputId,
    phoneInputId,
    stateLabelId,
    stateInputId,
    cityInputId,
    postalLabelId,
    postalInputId,
    postalStatusId,
    geoBannerId
  }) {
    const cSel = document.getElementById(countrySelectId);
    if (!cSel) return;

    cSel.innerHTML = COUNTRIES.map(c =>
      `<option value="${c.code}">${c.flag} ${c.name} (${c.dial})</option>`
    ).join('');

    let userTouchedCountry = false;
    let lookupSeq = 0;

    function setPostalStatus(msg, tone = '') {
      const el = postalStatusId ? document.getElementById(postalStatusId) : null;
      if (!el) return;
      if (!msg) { el.style.display = 'none'; el.textContent = ''; return; }
      el.style.display = 'inline-flex';
      el.className = 'postal-live-pill' + (tone ? ' ' + tone : '');
      el.textContent = msg;
    }

    function applyCountry(code, mode = 'auto') {
      const meta = COUNTRY_MAP[code] || COUNTRY_MAP.US;
      cSel.value = meta.code;
      const dialEl = dialInputId ? document.getElementById(dialInputId) : null;
      const phoneEl = phoneInputId ? document.getElementById(phoneInputId) : null;
      const stLbl = stateLabelId ? document.getElementById(stateLabelId) : null;
      const pLbl = postalLabelId ? document.getElementById(postalLabelId) : null;
      const pInp = postalInputId ? document.getElementById(postalInputId) : null;
      const banner = geoBannerId ? document.getElementById(geoBannerId) : null;
      const cityEl = cityInputId ? document.getElementById(cityInputId) : null;
      const stEl = stateInputId ? document.getElementById(stateInputId) : null;

      if (dialEl) dialEl.value = meta.dial;
      if (phoneEl) phoneEl.placeholder = meta.phoneEx;
      if (stLbl) stLbl.textContent = meta.stateLabel;
      if (pLbl) pLbl.textContent = meta.postalLabel;
      if (pInp) pInp.placeholder = meta.postalEx;

      if (banner) {
        const detectedMeta = COUNTRY_MAP[visitorGeo.code] || COUNTRY_MAP.US;
        if (mode === 'auto' && visitorGeo.detected) {
          banner.innerHTML = `<span>📍 Auto-detected region: <strong>${detectedMeta.flag} ${detectedMeta.name}</strong>${visitorGeo.city ? ' (' + visitorGeo.city + ')' : ''}</span><span style="color:var(--muted); font-weight:500;">Enter any ZIP/postal code or change Country below to auto-adapt instantly.</span>`;
        } else if (mode === 'postal') {
          banner.innerHTML = `<span>✨ Auto-matched from ZIP/Postal Code: <strong>${meta.flag} ${meta.name} (${meta.dial})</strong></span><span style="color:var(--muted); font-weight:500;">City, state, phone code &amp; country synchronized automatically.</span>`;
        } else {
          banner.innerHTML = `<span>🌍 Selected Residence / Billing Country: <strong>${meta.flag} ${meta.name} (${meta.dial})</strong></span><span style="color:var(--muted); font-weight:500;">Phone format, state &amp; postal code updated automatically.</span>`;
        }
      }

      if (mode === 'auto' && visitorGeo.code === meta.code) {
        if (cityEl && !cityEl.value && visitorGeo.city) { cityEl.value = visitorGeo.city; cityEl.dataset.geoAuto = '1'; }
        if (stEl && !stEl.value && visitorGeo.region) { stEl.value = visitorGeo.region; stEl.dataset.geoAuto = '1'; }
        if (pInp && !pInp.value && visitorGeo.postal) { pInp.value = visitorGeo.postal; pInp.dataset.geoAuto = '1'; }
      } else if (mode === 'manual') {
        [cityEl, stEl, pInp].forEach(el => {
          if (el && el.dataset.geoAuto === '1') {
            el.value = '';
            delete el.dataset.geoAuto;
          }
        });
        setPostalStatus('');
      }
    }

    async function runPostalDetection() {
      const pInp = postalInputId ? document.getElementById(postalInputId) : null;
      if (!pInp) return;
      const val = pInp.value.trim();
      if (val.length < 3) { setPostalStatus(''); return; }
      const mySeq = ++lookupSeq;
      setPostalStatus('🔍 Detecting city, state & country…', 'checking');

      const hit = await smartResolvePostal(val, cSel.value || 'US');
      if (mySeq !== lookupSeq) return;
      if (!hit) {
        setPostalStatus('');
        return;
      }

      const cityEl = cityInputId ? document.getElementById(cityInputId) : null;
      const stEl = stateInputId ? document.getElementById(stateInputId) : null;
      const matchedMeta = COUNTRY_MAP[hit.country] || COUNTRY_MAP.US;

      if (hit.switchedCountry) {
        userTouchedCountry = true;
        applyCountry(hit.country, 'postal');
      }
      if (cityEl && hit.city) { cityEl.value = hit.city; delete cityEl.dataset.geoAuto; }
      if (stEl && (hit.state || hit.stateFull)) { stEl.value = hit.state || hit.stateFull; delete stEl.dataset.geoAuto; }

      const locText = [hit.city, hit.state].filter(Boolean).join(', ');
      if (hit.switchedCountry) {
        setPostalStatus(`✓ ${locText ? locText + ' · ' : ''}Country updated to ${matchedMeta.flag} ${matchedMeta.name} (${matchedMeta.dial})`, 'matched');
      } else if (locText) {
        setPostalStatus(`✓ Auto-filled ${locText} · ${matchedMeta.flag} ${matchedMeta.name}`, 'matched');
      } else {
        setPostalStatus(`✓ Matched ${matchedMeta.flag} ${matchedMeta.name}`, 'matched');
      }
    }

    cSel.addEventListener('change', () => {
      userTouchedCountry = true;
      applyCountry(cSel.value, 'manual');
      const pInp = postalInputId ? document.getElementById(postalInputId) : null;
      if (pInp && pInp.value.trim().length >= 3) runPostalDetection();
    });

    [cityInputId, stateInputId, postalInputId].forEach(id => {
      const el = id ? document.getElementById(id) : null;
      if (el) el.addEventListener('input', () => { delete el.dataset.geoAuto; });
    });

    const pInp = postalInputId ? document.getElementById(postalInputId) : null;
    if (pInp) {
      let zipTimer = null;
      pInp.addEventListener('input', () => {
        clearTimeout(zipTimer);
        if (pInp.value.trim().length < 3) { setPostalStatus(''); return; }
        zipTimer = setTimeout(runPostalDetection, 340);
      });
      pInp.addEventListener('blur', () => {
        clearTimeout(zipTimer);
        if (pInp.value.trim().length >= 3) runPostalDetection();
      });
    }

    applyCountry(visitorGeo.code || 'US', 'auto');
    window.addEventListener('sira-geo-ready', () => {
      if (!userTouchedCountry) applyCountry(visitorGeo.code || 'US', 'auto');
    });
  }

  // ---------- CENTRALIZED DATABASE STATE (Hydrated Live from data/siraos-db.json) ----------
  const CATALOG = {
    'siraos-pro': { id: 'siraos-pro', cat: 'os', name: 'siraOS 10.0.0 LTS Pro Edition', unit: 'one-time · 10.x LTS', priceUsd: 39, badge: 'Flagship OS', logo: 'media/apps/sira-os-logo.svg', desc: 'Commercial license, Pro workspace packs & priority bare-metal setup.' },
    'siraos-enterprise-seat': { id: 'siraos-enterprise-seat', cat: 'enterprise', name: 'Enterprise & Sovereign Seat', unit: '/ seat / year', priceUsd: 99, badge: 'B2B / Gov', logo: 'media/apps/sechvault-logo.svg', desc: 'Managed migration, SQOV-1024 compliance, LUKS2 + TPM 2.0 & 24/7 SLA.' },
    'siraos-enterprise-pilot': { id: 'siraos-enterprise-pilot', cat: 'enterprise', name: 'Enterprise 90-Day Sovereign Pilot (Up to 100 Seats)', unit: 'flat 90-day pilot', priceUsd: 15000, badge: 'Turnkey Pilot', logo: 'media/apps/sechvault-logo.svg', desc: 'Full enterprise/bank/ministry migration & security attestation.' },
    'siraos-oem-starter': { id: 'siraos-oem-starter', cat: 'enterprise', name: 'OEM Factory Certification Pack', unit: 'per SKU pack', priceUsd: 2500, badge: 'Hardware OEM', logo: 'media/apps/sira-core.svg', desc: 'Unattended oem-autoinstall.yaml calibration & MOK signing.' },
    'siracloud-sovereign-vault': { id: 'siracloud-sovereign-vault', cat: 'suites', name: 'siraCloud Sovereign Sync & Vault Pro', unit: 'per year · instant unlock', priceUsd: 49, badge: 'Zero-Knowledge Cloud', logo: 'media/apps/sira-vault-logo.svg', desc: '1 TB post-quantum encrypted cloud vault & multi-device sync.' },
    'sira-studio-creator-suite': { id: 'sira-studio-creator-suite', cat: 'suites', name: 'Sir A. Studio AI Developer & Creator Suite', unit: 'lifetime digital license', priceUsd: 149, badge: 'Flagship Suite', logo: 'media/apps/sira-studio-logo.svg', desc: 'AI Dev IDE, SoundBooster Pro, Document Studio Pro & AppPool SDK.' },
    'siraos-enterprise-fleet-pack': { id: 'siraos-enterprise-fleet-pack', cat: 'suites', name: 'siraOS Institutional 10-Seat License Pack', unit: '10-seat software pack', priceUsd: 499, badge: 'Teams & Institutions', logo: 'media/apps/living-intelligence.svg', desc: '10 verified commercial x86_64/VM seats with centralized MDM policy.' },
    'sira-ecosystem-bundle': { id: 'sira-ecosystem-bundle', cat: 'apps', name: 'Complete Sovereign Ecosystem Bundle', unit: 'one-time bundle', priceUsd: 129, badge: 'All-Access', logo: 'media/apps/sira-studio-logo.svg', desc: 'siraOS Pro + PulseStudio + ONE Passport + SoundBooster + SiraWork + SQOV-1024 + GPS.' },
    'one-passport-pro': { id: 'one-passport-pro', cat: 'apps', name: 'ONE Passport (1Passport) Messenger & VoIP', unit: 'Free App · $19 Pro', priceUsd: 19, badge: 'Flagship Ping PIN', logo: 'media/apps/one-passport.svg', apkUrl: 'downloads/OnePassport-Mobile-v10.5.0.apk', iosUrl: 'downloads/OnePassport-iOS.mobileconfig', desc: 'Post-quantum Ping PIN social messenger, HD VoIP audio/video calling & default siraOS support (Android APK + iOS WebClip).' },
    'pulsestudio-mobile-pro': { id: 'pulsestudio-mobile-pro', cat: 'apps', name: 'PulseStudio Mobile Pro (Android)', unit: 'Pro Unlock · Free APK', priceUsd: 19, badge: 'New Mobile APK', logo: 'media/apps/pulse-studio.svg', apkUrl: 'downloads/PulseStudio-Mobile-v10.4.0.apk', desc: 'Native Android mobile studio (v10.4.0 APK) with clean studio voices, character locking, 30-min documentary creator & 10-post scheduler.' },
    'pulsestudio-pro': { id: 'pulsestudio-pro', cat: 'apps', name: 'PulseStudio 4K Pro', unit: 'one-time license', priceUsd: 29, badge: 'Creative DAW & 4K', logo: 'media/apps/pulse-studio.svg', desc: 'Native C++20/GTK4 4K video editor and multi-track acoustic workstation.' },
    'soundbooster-pro': { id: 'soundbooster-pro', cat: 'apps', name: 'SoundBooster 6ch Studio DSP Pro', unit: 'one-time license', priceUsd: 19, badge: 'Audio DSP', logo: 'media/apps/soundbooster.svg', desc: '6-channel 32-bit float parametric EQ & spatial audio mastering engine.' },
    'sqov-enterprise': { id: 'sqov-enterprise', cat: 'apps', name: 'SQOV-1024 Quantum Vault Pro', unit: 'one-time license', priceUsd: 59, badge: 'Post-Quantum', logo: 'media/apps/sira-vault-logo.svg', desc: 'NIST ML-KEM-1024 hybrid vault, Shamir 3-of-5 recovery & Merkle ledger.' },
    'sirawork-enterprise': { id: 'sirawork-enterprise', cat: 'apps', name: 'SiraWork Office & SiraVaultDB Pro', unit: 'one-time license', priceUsd: 29, badge: 'Office & DB', logo: 'media/apps/sira-office.svg', desc: 'Local-first Office suite (Quill, Ledger, Stage, Canvas, PDF) & SQLite WAL.' },
    'trade-starter-monthly': { id: 'trade-starter-monthly', cat: 'apps', name: 'siraTrade AI Stock Trade — Starter', unit: '/ month', priceUsd: 49, badge: 'Quant Trading', logo: 'media/apps/sira-trade-logo.svg', desc: '13-agent risk-gated quantitative research & live simulator.' },
    'gps-lifetime': { id: 'gps-lifetime', cat: 'apps', name: 'Sir A. GPS Sovereign Navigation', unit: 'one-time lifetime', priceUsd: 79, badge: 'Mobile & GPS', logo: 'media/apps/sira-gps-logo.svg', desc: 'Private family/fleet map, offline routing & SiraOrbit off-grid mesh.' }
  };

  let siraDb = null;
  let siraDbPromise = null;

  async function loadDatabase() {
    if (siraDb) return siraDb;
    if (siraDbPromise) return siraDbPromise;
    siraDbPromise = (async () => {
      try {
        const res = await fetch(`${getSiteRoot()}data/siraos-db.json`, { cache: 'no-cache' });
        if (res.ok) {
          siraDb = await res.json();
          if (Array.isArray(siraDb.catalog)) {
            siraDb.catalog.forEach(item => {
              if (item && item.id && item.priceUsd > 0) CATALOG[item.id] = item;
            });
          }
          hydrateDynamicDbMounts(siraDb);
          window.dispatchEvent(new CustomEvent('sira-db-ready', { detail: siraDb }));
          syncLiveGitHubRelease(siraDb);
          return siraDb;
        }
      } catch (_) {}
      return null;
    })();
    return siraDbPromise;
  }

  async function syncLiveGitHubRelease(db) {
    const api = db?.release?.githubLatestApi;
    if (!api) return;
    try {
      const cached = JSON.parse(sessionStorage.getItem('siraos_gh_rel_v1') || 'null');
      let rel = cached;
      if (!rel || Date.now() - (rel._ts || 0) > 600_000) {
        const r = await fetch(api, { headers: { Accept: 'application/vnd.github+json' } });
        if (r.ok) {
          const data = await r.json();
          const isoAsset = (data.assets || []).find(a => /\.iso$/i.test(a.name || ''));
          rel = {
            tag: data.tag_name || db.release.tag,
            isoUrl: isoAsset?.browser_download_url || db.release.isoUrl,
            isoSizeMb: isoAsset?.size ? Number((isoAsset.size / (1024 * 1024)).toFixed(1)) : db.release.isoSizeMb,
            downloads: (data.assets || []).reduce((s, a) => s + Number(a.download_count || 0), 0),
            _ts: Date.now()
          };
          sessionStorage.setItem('siraos_gh_rel_v1', JSON.stringify(rel));
        }
      }
      if (rel) {
        document.querySelectorAll('[data-db-iso-link]').forEach(a => { a.href = rel.isoUrl; });
        document.querySelectorAll('[data-db-iso-size]').forEach(el => { el.textContent = `${rel.isoSizeMb} MB`; });
      }
    } catch (_) {}
  }

  function hydrateDynamicDbMounts(db) {
    const root = getSiteRoot();
    // 1. Architecture Bento Grid (Homepage)
    const bentoMount = document.getElementById('siraBentoMount');
    if (bentoMount && Array.isArray(db.architectureBento)) {
      bentoMount.innerHTML = db.architectureBento.map((b, idx) => `
        <article class="bento-card${b.span === 'wide' ? ' bento-wide' : ''}" data-specular data-reveal="up" data-delay="${(idx % 3) + 1}">
          <div class="bento-top">
            <div class="app-squircle"><img src="${root}${b.logo}" alt="${b.title} Logo" width="38" height="38" loading="lazy"></div>
            <span class="bento-metric">${b.metric}</span>
          </div>
          <div class="bento-kicker">${b.kicker}</div>
          <h3>${b.title}</h3>
          <p>${b.summary}</p>
          <ul class="bento-checks">${(b.highlights || []).map(h => `<li>${h}</li>`).join('')}</ul>
        </article>`).join('');
      bindSpecularCards(bentoMount);
      observeReveals(bentoMount);
    }

    // 2. Flagship Inbuilt Apps Showcase (Homepage)
    const appsMount = document.getElementById('siraAppsMount');
    if (appsMount && Array.isArray(db.inbuiltApps)) {
      renderInbuiltApps('all');
    }

    // 3. Dynamic Store Catalog Mounts (/pricing/)
    const osMount = document.getElementById('storeOsGrid');
    const hwMount = document.getElementById('storeHwGrid');
    const swMount = document.getElementById('storeSwGrid');
    if ((osMount || hwMount || swMount) && Array.isArray(db.catalog)) {
      const renderStoreCard = (item) => {
        const badgeCls = item.badgeClass ? `p-badge ${item.badgeClass}` : 'p-badge';
        const priceHtml = item.priceUsd === 0
          ? `<span class="p-price" data-price-usd="0">Free</span>`
          : `<span class="p-price" data-price-usd="${item.priceUsd}">${formatMoney(item.priceUsd)}</span>`;
        const ANDROID_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85-.29-.15-.65-.06-.83.22l-1.88 3.24a11.46 11.46 0 00-8.94 0L5.65 5.67c-.19-.28-.54-.37-.83-.22-.3.16-.42.54-.26.85l1.84 3.18C4.07 10.95 2.5 13.3 2.5 16h19c0-2.7-1.57-5.05-3.9-6.52zM8.5 13.5a1 1 0 110-2 1 1 0 010 2zm7 0a1 1 0 110-2 1 1 0 010 2z"/></svg>`;
        const APPLE_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94 1-3.08-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1 2.97 1.07.08 2.15-.53 2.82-1.34z"/></svg>`;
        let actionsHtml = '';
        if (item.downloadUrl) {
          actionsHtml = `<a class="btn btn-outline btn-block" href="${item.downloadUrl}">⬇ Download ISO Direct</a>`;
        } else if (item.apkUrl && item.iosUrl) {
          const resolvedApk = /^https?:\/\//i.test(item.apkUrl) ? item.apkUrl : `${root}${item.apkUrl}`;
          const resolvedIos = /^https?:\/\//i.test(item.iosUrl) ? item.iosUrl : `${root}${item.iosUrl}`;
          actionsHtml = `<div class="p-actions" style="flex-direction:column; gap:8px; width:100%;">
            <div style="display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:8px; width:100%;">
              <a class="btn btn-emerald btn-sm" style="min-width:0; padding:10px 8px; font-size:0.8rem; gap:5px;" href="${resolvedApk}" download>${ANDROID_SVG} Android APK</a>
              <a class="btn btn-black btn-sm" style="min-width:0; padding:10px 8px; font-size:0.8rem; gap:5px;" href="${resolvedIos}" download>${APPLE_SVG} iOS Profile</a>
            </div>
            <button class="btn btn-primary btn-sm btn-block" style="padding:11px 12px; white-space:normal;" onclick="SiraCommerce.buyNow('${item.id}')">Unlock Pro · Start 15-Day Trial</button>
          </div>`;
        } else if (item.apkUrl) {
          const resolvedApk = /^https?:\/\//i.test(item.apkUrl) ? item.apkUrl : `${root}${item.apkUrl}`;
          actionsHtml = `<div class="p-actions"><a class="btn btn-emerald" style="gap:6px;" href="${resolvedApk}" download>${ANDROID_SVG} Android APK</a><button class="btn btn-primary" onclick="SiraCommerce.buyNow('${item.id}')">Buy Pro</button></div>`;
        } else if (item.partnerUrl) {
          actionsHtml = `<div class="p-actions"><button class="btn btn-navy" onclick="SiraCommerce.buyNow('${item.id}')">Order Pack</button><a class="btn btn-outline" href="${item.partnerUrl}">OEM Form</a></div>`;
        } else if (item.secondarySku) {
          actionsHtml = `<div class="p-actions"><button class="btn btn-primary" onclick="SiraCommerce.buyNow('${item.id}')">Order Online</button><button class="btn btn-outline" onclick="SiraCommerce.addToCart('${item.secondarySku}')">${item.secondaryLabel || '+ Pilot'}</button></div>`;
        } else {
          actionsHtml = `<div class="p-actions"><button class="btn btn-primary" onclick="SiraCommerce.buyNow('${item.id}')">Buy Online</button><button class="btn btn-outline" onclick="SiraCommerce.addToCart('${item.id}')">+ Cart</button></div>`;
        }
        return `
          <article class="p-card${item.featured ? ' featured' : ''}" data-specular data-reveal="up">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:12px;">
              <span class="${badgeCls}" style="margin:0;">${item.badge}</span>
              ${item.logo ? `<div class="app-squircle sm"><img src="${root}${item.logo}" alt="${item.name}" width="26" height="26" loading="lazy"></div>` : ''}
            </div>
            <h3>${item.name}</h3>
            ${item.specs ? `<div class="p-specs">${item.specs}</div>` : `<p class="p-desc">${item.desc}</p>`}
            <div class="p-price-row">${priceHtml}<span class="p-unit">${item.unit}</span></div>
            ${Array.isArray(item.features) ? `<ul class="p-list">${item.features.map(f => `<li>${f}</li>`).join('')}</ul>` : ''}
            ${actionsHtml}
          </article>`;
      };
      if (osMount) {
        osMount.innerHTML = db.catalog.filter(i => i.cat === 'os' && !i.hiddenInGrid).map(renderStoreCard).join('');
        bindSpecularCards(osMount); observeReveals(osMount);
      }
      if (hwMount) {
        hwMount.innerHTML = db.catalog.filter(i => (i.cat === 'suites' || i.cat === 'hardware') && !i.hiddenInGrid).map(renderStoreCard).join('');
        bindSpecularCards(hwMount); observeReveals(hwMount);
      }
      if (swMount) {
        swMount.innerHTML = db.catalog.filter(i => i.cat === 'apps' && !i.hiddenInGrid).map(renderStoreCard).join('');
        bindSpecularCards(swMount); observeReveals(swMount);
      }
      refreshAllPrices();
    }
  }

  function renderInbuiltApps(category = 'all') {
    const mount = document.getElementById('siraAppsMount');
    if (!mount || !siraDb || !Array.isArray(siraDb.inbuiltApps)) return;
    const root = getSiteRoot();
    const list = category === 'all'
      ? siraDb.inbuiltApps
      : siraDb.inbuiltApps.filter(a => a.category === category);

    mount.innerHTML = list.map((app) => `
      <article class="app-showcase-card" data-specular>
        <div class="app-card-head">
          <div class="app-squircle"><img src="${root}${app.logo}" alt="${app.name} Official Logo" width="40" height="40" loading="lazy"></div>
          <span class="app-metric-chip">${app.metric}</span>
        </div>
        <h3>${app.name}</h3>
        <div class="app-tagline">${app.tagline}</div>
        <p>${app.desc}</p>
        <div class="app-card-foot">
          <span class="app-status-tag">${app.status}</span>
          ${app.apkUrl
            ? `<a class="app-action-link" href="${root}${app.apkUrl}" download>⬇ Download APK →</a>`
            : app.sku
            ? `<button type="button" class="app-action-link" onclick="SiraCommerce.buyNow('${app.sku}')">Order Pro →</button>`
            : `<a class="app-action-link" href="${root}siraos/">Included in ISO →</a>`}
        </div>
      </article>`).join('');
    bindSpecularCards(mount);
  }

  const CURRENCIES = {
    USD: { symbol: '$', rate: 1, decimals: 2 },
    EUR: { symbol: '€', rate: 0.93, decimals: 0 },
    GBP: { symbol: '£', rate: 0.79, decimals: 0 },
    CAD: { symbol: 'CA$', rate: 1.40, decimals: 0 },
    AUD: { symbol: 'A$', rate: 1.54, decimals: 0 },
    NZD: { symbol: 'NZ$', rate: 1.69, decimals: 0 },
    AED: { symbol: 'AED ', rate: 3.67, decimals: 0 },
    SAR: { symbol: 'SAR ', rate: 3.75, decimals: 0 },
    NGN: { symbol: '₦', rate: 1580, decimals: 0 },
    ZAR: { symbol: 'R', rate: 18.2, decimals: 0 },
    KES: { symbol: 'KSh ', rate: 129, decimals: 0 },
    GHS: { symbol: 'GH₵', rate: 15.6, decimals: 0 },
    INR: { symbol: '₹', rate: 84.5, decimals: 0 },
    JPY: { symbol: '¥', rate: 154, decimals: 0 },
    KRW: { symbol: '₩', rate: 1410, decimals: 0 },
    CNY: { symbol: '¥', rate: 7.25, decimals: 0 },
    SGD: { symbol: 'S$', rate: 1.34, decimals: 0 },
    BRL: { symbol: 'R$', rate: 5.85, decimals: 0 },
    MXN: { symbol: 'MX$', rate: 20.1, decimals: 0 },
    CHF: { symbol: 'CHF ', rate: 0.89, decimals: 0 },
    SEK: { symbol: 'kr ', rate: 10.8, decimals: 0 },
    NOK: { symbol: 'kr ', rate: 11.0, decimals: 0 },
    DKK: { symbol: 'kr ', rate: 6.95, decimals: 0 },
    PLN: { symbol: 'zł', rate: 4.02, decimals: 0 },
    TWD: { symbol: 'NT$', rate: 32.5, decimals: 0 },
    ILS: { symbol: '₪', rate: 3.72, decimals: 0 },
    TRY: { symbol: '₺', rate: 34.8, decimals: 0 }
  };

  // USD is ALWAYS the default primary display currency unless the visitor explicitly switches via the top dropdown
  let currency = 'USD';
  try {
    const manualFlag = localStorage.getItem('siraos_currency_manual') === '1';
    const savedC = localStorage.getItem('siraos_currency');
    if (manualFlag && savedC && CURRENCIES[savedC]) {
      currency = savedC;
    } else {
      localStorage.setItem('siraos_currency', 'USD');
    }
  } catch (_) {}

  let cart = [];
  try {
    const saved = JSON.parse(localStorage.getItem('siraos_cart_v1') || '[]');
    if (Array.isArray(saved)) cart = saved.filter(i => i && CATALOG[i.id] && i.qty > 0);
  } catch (_) {}

  function saveCart() { try { localStorage.setItem('siraos_cart_v1', JSON.stringify(cart)); } catch (_) {} }
  function formatMoney(usd, code = currency) {
    const c = CURRENCIES[code] || CURRENCIES.USD;
    const val = usd * c.rate;
    if (code === 'USD') return '$' + Number(val).toLocaleString('en-US', { minimumFractionDigits: usd % 1 ? 2 : 0, maximumFractionDigits: 2 });
    return c.symbol + Math.round(val).toLocaleString('en-US');
  }
  function formatUsdExact(usd) { return '$' + Number(usd).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function cartSubtotalUsd() { return cart.reduce((s, i) => s + (CATALOG[i.id]?.priceUsd || 0) * i.qty, 0); }

  function showToast(msg) {
    let t = document.getElementById('siraToast');
    if (!t) { t = document.createElement('div'); t.id = 'siraToast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function updateCartBadges() {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = String(count); });
  }

  function getDetectedLocalCurrencyMeta() {
    const ctry = COUNTRY_MAP[visitorGeo.code] || COUNTRY_MAP.US;
    const code = (ctry && ctry.currency && CURRENCIES[ctry.currency]) ? ctry.currency : 'USD';
    return { code, countryName: ctry ? ctry.name : 'United States', flag: ctry ? ctry.flag : '🇺🇸' };
  }

  function refreshAllPrices() {
    const localMeta = getDetectedLocalCurrencyMeta();
    document.querySelectorAll('[data-price-usd]').forEach(el => {
      const usd = Number(el.getAttribute('data-price-usd'));
      if (!Number.isFinite(usd)) return;
      el.textContent = usd === 0 ? 'Free' : formatMoney(usd, currency);

      // Show equivalent in auto-detected visitor country currency as clean smaller sub-text right below USD price
      const priceRow = el.closest('.p-price-row');
      if (priceRow && priceRow.parentElement) {
        let sub = priceRow.nextElementSibling;
        if (!sub || !sub.classList.contains('p-price-local-sub')) sub = null;
        if (usd > 0 && currency === 'USD' && localMeta.code !== 'USD') {
          if (!sub) {
            sub = document.createElement('div');
            sub.className = 'p-price-local-sub';
            priceRow.insertAdjacentElement('afterend', sub);
          }
          sub.innerHTML = `<span class="p-local-approx">≈ ${formatMoney(usd, localMeta.code)} ${localMeta.code}</span><span class="p-local-ctry">· ${localMeta.flag} Est. ${localMeta.countryName}</span>`;
        } else if (usd > 0 && currency !== 'USD') {
          if (!sub) {
            sub = document.createElement('div');
            sub.className = 'p-price-local-sub';
            priceRow.insertAdjacentElement('afterend', sub);
          }
          sub.innerHTML = `<span class="p-local-approx">${formatMoney(usd, 'USD')} USD</span><span class="p-local-ctry">· Official USD base</span>`;
        } else if (sub) {
          sub.remove();
        }
      }
    });
    document.querySelectorAll('.curr-select').forEach(sel => { sel.value = currency; });
    renderMiniCart();
    if (typeof window.onSiraCartChange === 'function') window.onSiraCartChange();
  }

  function addToCart(id, openDrawer = false) {
    const prod = CATALOG[id];
    if (!prod) return;
    const existing = cart.find(i => i.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ id, qty: 1 });
    saveCart(); updateCartBadges(); renderMiniCart();
    if (typeof window.onSiraCartChange === 'function') window.onSiraCartChange();
    if (openDrawer) openMiniCart();
    else showToast(`Added "${prod.name}" to cart`);
  }

  function buyNow(id) {
    const prod = CATALOG[id];
    if (!prod) return;
    if (!cart.find(i => i.id === id)) { cart.push({ id, qty: 1 }); saveCart(); updateCartBadges(); }
    window.location.href = `${getSiteRoot()}checkout/?sku=${encodeURIComponent(id)}`;
  }

  function goToCheckout() { window.location.href = `${getSiteRoot()}checkout/`; }
  function changeQty(id, delta) {
    const idx = cart.findIndex(i => i.id === id);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCart(); updateCartBadges(); renderMiniCart();
    if (typeof window.onSiraCartChange === 'function') window.onSiraCartChange();
  }
  function clearCart() {
    cart = []; saveCart(); updateCartBadges(); renderMiniCart();
    if (typeof window.onSiraCartChange === 'function') window.onSiraCartChange();
  }

  function setCurrency(code, manual = true) {
    if (!CURRENCIES[code]) return;
    currency = code;
    try {
      localStorage.setItem('siraos_currency', currency);
      if (manual) localStorage.setItem('siraos_currency_manual', '1');
    } catch (_) {}
    refreshAllPrices();
  }

  function recordOrderToHistory(order) {
    if (!order) return;
    try {
      const list = JSON.parse(localStorage.getItem('siraos_order_history_v1') || '[]');
      const entry = {
        orderCode: order.orderCode || ('SIRA-' + Date.now().toString(36).toUpperCase().slice(-6)),
        orderId: order.orderCode || ('SIRA-' + Date.now().toString(36).toUpperCase().slice(-6)),
        captureId: order.captureId || 'LIVE-CAPTURED',
        date: new Date().toISOString(),
        amountUsd: Number(order.paidAmount || 0),
        totalUsd: Number(order.paidAmount || 0),
        provider: order.provider || 'Square Live',
        method: order.provider || 'Square Live',
        status: order.status || 'COMPLETED',
        offline: Boolean(order.offline),
        paymentChannel: order.paymentChannel || '',
        preferredCurrency: order.preferredCurrency || 'USD',
        payerName: order.payerName || '',
        payerEmail: order.payerEmail || '',
        email: order.payerEmail || order.email || '',
        country: order.country || 'United States',
        items: Array.isArray(order.items) ? order.items : []
      };
      list.unshift(entry);
      localStorage.setItem('siraos_order_history_v1', JSON.stringify(list.slice(0, 50)));
      if (order.payerName || order.payerEmail) {
        const prof = JSON.parse(localStorage.getItem('siraos_user_profile_v1') || '{}');
        if (!prof.name && order.payerName) prof.name = order.payerName;
        if (!prof.email && order.payerEmail) prof.email = order.payerEmail;
        if (!prof.country && order.country) prof.country = order.country;
        localStorage.setItem('siraos_user_profile_v1', JSON.stringify(prof));
      }
    } catch (_) {}
  }

  function getSkuIcon(id, root) {
    if (id.includes('trade')) return `${root}media/apps/sira-trade-logo.svg`;
    if (id.includes('pulse')) return `${root}media/apps/pulse-studio.svg`;
    if (id.includes('sound')) return `${root}media/apps/soundbooster.svg`;
    if (id.includes('sqov')) return `${root}media/apps/sira-vault-logo.svg`;
    return `${root}media/brand/sira-os-mark-black.svg`;
  }

  function ensureDrawerMarkup() {
    if (document.getElementById('siraCartDrawer')) return;
    const root = getSiteRoot();
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="drawer-backdrop" id="siraDrawerBackdrop"></div>
      <aside class="drawer" id="siraCartDrawer" role="dialog" aria-modal="true" aria-label="Sovereign Order Bag">
        <div class="drawer-head">
          <div style="display:flex; align-items:center; gap:12px;">
            <img src="${root}media/brand/sira-os-mark-white.svg" alt="siraOS" width="34" height="34">
            <div>
              <h3 id="siraDrawerTitle">Sovereign Order Bag</h3>
              <div class="drawer-head-sub" id="siraDrawerSub">Instant PCI-DSS Checkout · Square · Apple Pay · Crypto · PayPal</div>
            </div>
          </div>
          <button class="icon-close" id="siraDrawerClose" aria-label="Close bag">×</button>
        </div>
        <div class="drawer-body" id="siraDrawerBody"></div>
        <div class="drawer-foot" id="siraDrawerFoot"></div>
      </aside>`;
    document.body.appendChild(wrap);
    document.getElementById('siraDrawerBackdrop').addEventListener('click', closeMiniCart);
    document.getElementById('siraDrawerClose').addEventListener('click', closeMiniCart);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.getElementById('siraCartDrawer')?.classList.contains('open')) closeMiniCart();
    });
  }

  function openMiniCart() {
    if (location.pathname.includes('/checkout/')) return;
    ensureDrawerMarkup(); renderMiniCart();
    document.getElementById('siraDrawerBackdrop').classList.add('open');
    document.getElementById('siraCartDrawer').classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMiniCart() {
    document.getElementById('siraDrawerBackdrop')?.classList.remove('open');
    document.getElementById('siraCartDrawer')?.classList.remove('open');
    document.body.style.overflow = '';
  }

  function renderMiniCart() {
    if (location.pathname.includes('/checkout/')) return;
    ensureDrawerMarkup();
    const root = getSiteRoot();
    const body = document.getElementById('siraDrawerBody');
    const foot = document.getElementById('siraDrawerFoot');
    const title = document.getElementById('siraDrawerTitle');
    if (!body || !foot) return;

    const itemCount = cart.reduce((s, i) => s + i.qty, 0);
    if (title) title.textContent = itemCount ? `Order Bag · ${itemCount} ${itemCount === 1 ? 'Item' : 'Items'}` : 'Sovereign Order Bag';

    if (!cart.length) {
      body.innerHTML = `
        <div style="text-align:center; padding:26px 12px 16px;">
          <div style="margin:0 auto 14px; display:grid; place-items:center;">
            <img src="${root}media/brand/sira-os-mark-black.svg" alt="siraOS" width="44" height="44">
          </div>
          <h4 style="font-family:var(--font-display); font-size:1.3rem; font-weight:900; margin-bottom:6px; color:#000;">Your order bag is ready</h4>
          <p style="color:var(--muted); font-size:0.9rem; margin:0 0 20px;">Add any siraOS edition, Sovereign Software Suite, or flagship studio app for instant digital activation.</p>
          <div class="cart-upsell-bar" style="justify-content:center; border-top:0; padding-top:0;">
            <button type="button" class="cart-upsell-chip" onclick="SiraCommerce.addToCart('siraos-pro', true)">+ siraOS Pro ($39)</button>
            <button type="button" class="cart-upsell-chip" onclick="SiraCommerce.addToCart('sira-studio-creator-suite', true)">+ Sir A. Studio Suite ($149)</button>
            <button type="button" class="cart-upsell-chip" onclick="SiraCommerce.addToCart('pulsestudio-pro', true)">+ PulseStudio ($29)</button>
          </div>
        </div>`;
      foot.innerHTML = `
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <a class="btn btn-black btn-block" href="${root}pricing/">Explore Store &amp; Product Suite →</a>
        </div>`;
      return;
    }

    const totalUsd = cartSubtotalUsd();
    body.innerHTML = cart.map(item => {
      const p = CATALOG[item.id];
      return `
        <div class="cart-item">
          <div class="cart-item-icon"><img src="${getSkuIcon(item.id, root)}" alt="${p.name}"></div>
          <div style="flex:1; min-width:0;">
            <div style="font-weight:800; font-size:0.93rem; color:#000000; line-height:1.25;">${p.name}</div>
            <div style="font-size:0.78rem; color:var(--muted); margin-top:2px;">${formatMoney(p.priceUsd)} · ${p.unit}</div>
          </div>
          <div style="display:flex; flex-direction:column; align-items:flex-end; gap:6px;">
            <div style="font-family:var(--font-display); font-weight:900; font-size:1.02rem; color:#001435;">${formatMoney(p.priceUsd * item.qty)}</div>
            <div class="qty-box">
              <button type="button" onclick="SiraCommerce.changeQty('${item.id}', -1)" aria-label="Decrease">−</button>
              <span style="font-size:0.82rem; font-weight:800; min-width:16px; text-align:center;">${item.qty}</span>
              <button type="button" onclick="SiraCommerce.changeQty('${item.id}', 1)" aria-label="Increase">+</button>
            </div>
          </div>
        </div>`;
    }).join('') + `
      <div class="cart-upsell-bar">
        <span style="font-size:0.74rem; font-weight:800; color:var(--muted); text-transform:uppercase; letter-spacing:0.05em;">Quick Add:</span>
        <button type="button" class="cart-upsell-chip" onclick="SiraCommerce.addToCart('sqov-enterprise', true)">+ SQOV-1024 ($59)</button>
        <button type="button" class="cart-upsell-chip" onclick="SiraCommerce.addToCart('pulsestudio-pro', true)">+ PulseStudio ($29)</button>
        <button type="button" onclick="SiraCommerce.clearCart()" style="margin-left:auto; border:none; background:none; color:var(--danger); font-weight:800; font-size:0.76rem; cursor:pointer;">Clear bag</button>
      </div>`;

    const localMeta = getDetectedLocalCurrencyMeta();
    const localCartSub = (currency === 'USD' && localMeta.code !== 'USD' && totalUsd > 0)
      ? `<div style="font-size:0.74rem; color:#475569; font-weight:600; margin-top:2px;">≈ ${formatMoney(totalUsd, localMeta.code)} ${localMeta.code} (${localMeta.flag} Est. ${localMeta.countryName})</div>`
      : '';
    foot.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:14px;">
        <div>
          <span style="font-size:0.82rem; color:var(--muted); font-weight:700; text-transform:uppercase; letter-spacing:0.05em;">Total Due</span>
          ${currency !== 'USD' ? `<div style="font-size:0.75rem; color:var(--muted);">Settled live in USD: <strong>${formatUsdExact(totalUsd)}</strong></div>` : '<div style="font-size:0.75rem; color:var(--emerald); font-weight:700;">Instant license &amp; receipt delivery</div>'}
          ${localCartSub}
        </div>
        <strong style="font-family:var(--font-display); font-size:1.68rem; font-weight:900; color:#000000; letter-spacing:-0.03em;">${formatMoney(totalUsd)}</strong>
      </div>
      <button type="button" class="btn btn-black btn-block btn-lg" onclick="SiraCommerce.goToCheckout()">Proceed to Instant Checkout →</button>
      <div style="display:flex; align-items:center; justify-content:center; gap:10px; margin-top:11px; opacity:0.86;">
        <img src="${root}media/brand/visa.svg" alt="Visa" style="height:16px;">
        <img src="${root}media/brand/mastercard.svg" alt="Mastercard" style="height:16px;">
        <img src="${root}media/brand/apple_pay.svg" alt="Apple Pay" style="height:16px;">
        <img src="${root}media/brand/paypal.svg" alt="PayPal" style="height:16px;">
        <img src="${root}media/brand/usdt.svg" alt="USDT" style="height:16px;">
      </div>`;
  }

  async function submitPartnershipApplication(formEl, resultEl) {
    const fd = new FormData(formEl);
    const data = Object.fromEntries(fd.entries());
    const track = data.track || 'investor-shareholder';
    const prefixMap = { 'investor-shareholder': 'SIRA-SHR', 'hardware-oem': 'SIRA-OEM', 'enterprise-pilot': 'SIRA-ENT', 'reseller-partner': 'SIRA-PRT' };
    const appRef = `${prefixMap[track] || 'SIRA-APP'}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const cMeta = COUNTRY_MAP[data.country] || { name: data.country || 'United States', dial: '+1' };
    const fullPhone = data.phone ? `${data.phoneDial || cMeta.dial} ${data.phone}`.trim() : '';

    const btn = formEl.querySelector('button[type="submit"]');
    const orig = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Submitting Application…'; }

    try {
      await fetch(`${API_BASE}/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          services: [track, 'other'], projectType: data.trackLabel || track,
          name: data.fullName, email: data.email, company: data.organization || '',
          phone: fullPhone, country: cMeta.name, budget: data.commitment || '', timeline: data.timeline || '',
          description: `[${appRef}] ${data.entityType || ''} | ${data.city || ''}, ${data.state || ''} ${data.postal || ''} | ${data.instrument || ''} | ${data.notes || ''}`
        })
      });
    } catch (_) {}

    try {
      await fetch('https://formsubmit.co/ajax/nosa.telecom@msn.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `[${appRef}] New ${data.trackLabel || track} — ${data.organization || data.fullName}`,
          _template: 'table', applicationRef: appRef, countryName: cMeta.name, fullPhone, ...data
        })
      });
    } catch (_) {}

    if (btn) { btn.disabled = false; btn.textContent = orig; }
    formEl.style.display = 'none';
    if (resultEl) {
      resultEl.style.display = 'block';
      resultEl.innerHTML = `
        <div class="confirm-card">
          <div style="font-size:0.78rem; font-weight:800; text-transform:uppercase; letter-spacing:0.08em; color:var(--emerald); margin-bottom:6px;">✓ Application Registered · Reference ${appRef}</div>
          <h3 style="margin-bottom:8px;">Thank you, ${String(data.fullName || 'Partner').replace(/</g, '&lt;')}!</h3>
          <p style="margin:0 0 14px; font-size:0.93rem;">
            Your <strong>${String(data.trackLabel || track).replace(/</g, '&lt;')}</strong> application (${cMeta.flag} ${cMeta.name}) has been submitted directly to <strong>Nosakhare Alex Usiomoifo (Sir A)</strong> and the Sir A Studios Executive Desk. Expect a response within 24–48 hours.
          </p>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <a class="btn btn-emerald btn-sm" href="${getSiteRoot()}deck/">Open 12-Slide Investor Deck →</a>
            <a class="btn btn-outline btn-sm" href="${getSiteRoot()}">← Return to siraOS Home</a>
          </div>
        </div>`;
    }
  }

  function animateCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const target = Number(el.dataset.countTo);
    const decimals = Number(el.dataset.decimals || 0);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const dur = 820;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = prefix + (decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-US')) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function bindSpecularCards(scope = document) {
    scope.querySelectorAll('[data-specular]').forEach(card => {
      if (card.dataset.specBound) return;
      card.dataset.specBound = '1';
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
        card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
      }, { passive: true });
    });
  }

  let sharedRevealIo = null;
  function observeReveals(scope = document) {
    const els = scope.querySelectorAll('.reveal:not(.in), [data-reveal]:not(.in)');
    if (!els.length) return;
    if ('IntersectionObserver' in window) {
      if (!sharedRevealIo) {
        sharedRevealIo = new IntersectionObserver((entries) => {
          entries.forEach(en => {
            if (en.isIntersecting) {
              en.target.classList.add('in');
              en.target.querySelectorAll('[data-count-to]').forEach(animateCounter);
              if (en.target.hasAttribute('data-count-to')) animateCounter(en.target);
              sharedRevealIo.unobserve(en.target);
            }
          });
        }, { threshold: 0.01, rootMargin: '90px 0px 90px 0px' });
      }
      els.forEach(el => sharedRevealIo.observe(el));
      // Fail-safe sweep so elements near or above viewport never stay hidden on fast scroll
      window.setTimeout(() => {
        const vh = window.innerHeight || 900;
        scope.querySelectorAll('.reveal:not(.in), [data-reveal]:not(.in)').forEach(el => {
          const r = el.getBoundingClientRect();
          if (r.top < vh + 140) {
            el.classList.add('in');
            el.querySelectorAll('[data-count-to]').forEach(animateCounter);
            if (el.hasAttribute('data-count-to')) animateCounter(el);
          }
        });
      }, 450);
    } else {
      els.forEach(el => el.classList.add('in'));
    }
  }

  function initSite() {
    updateCartBadges();
    refreshAllPrices();
    detectVisitorGeo();
    loadDatabase();

    const header = document.querySelector('.site-header');
    const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
    const expandEls = Array.from(document.querySelectorAll('[data-scroll-expand]'));
    const splitEls = Array.from(document.querySelectorAll('[data-paypal-split]'));
    const zoomBandEls = Array.from(document.querySelectorAll('[data-scroll-zoom]'));
    const stackCards = Array.from(document.querySelectorAll('[data-paypal-stack] .stack-card'));
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function runScrollChoreography() {
      const y = window.scrollY || 0;
      const vh = window.innerHeight || 900;
      const vw = window.innerWidth || 1280;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);

      // PHASE 1: FASTDOM READ-ONLY PASS (Zero interleaved read/write layout thrashing!)
      const pRects = [];
      const eRects = [];
      const sRects = [];
      const zRects = [];
      const cRects = [];
      if (!reducedMotion) {
        for (let i = 0; i < parallaxEls.length; i++) pRects.push(parallaxEls[i].getBoundingClientRect());
        for (let i = 0; i < expandEls.length; i++) eRects.push(expandEls[i].getBoundingClientRect());
        for (let i = 0; i < splitEls.length; i++) sRects.push(splitEls[i].getBoundingClientRect());
        for (let i = 0; i < zoomBandEls.length; i++) zRects.push(zoomBandEls[i].getBoundingClientRect());
        if (stackCards.length && vw > 900) {
          for (let i = 0; i < stackCards.length; i++) cRects.push(stackCards[i].getBoundingClientRect());
        }
      }

      // PHASE 2: FASTDOM WRITE-ONLY GPU COMPOSITOR PASS
      if (header) header.classList.toggle('scrolled', y > 20);
      if (reducedMotion) return;

      // 1. GPU Parallax Elements
      for (let i = 0; i < parallaxEls.length; i++) {
        const rect = pRects[i];
        if (rect.bottom < -100 || rect.top > vh + 100) continue;
        const el = parallaxEls[i];
        const speed = Number(el.getAttribute('data-parallax')) || 16;
        const progress = ((rect.top + rect.height * 0.5) / vh) - 0.5;
        const shift = Math.max(-speed, Math.min(speed, progress * speed * -1.4));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.06)`;
      }

      // 2. PayPal.com Signature Center-to-Full-Width Scroll-Expanding Live Media (Pure GPU Transform — Zero Continuous border-radius Repaint!)
      for (let i = 0; i < expandEls.length; i++) {
        const rect = eRects[i];
        if (rect.bottom < -120 || rect.top > vh + 120) continue;
        const el = expandEls[i];
        if (vw <= 768) {
          el.style.setProperty('--expand-card-scale', '1');
          el.style.setProperty('--expand-radius', '0');
          el.style.setProperty('--expand-scale', '1');
          el.style.setProperty('--expand-caption', '1');
          continue;
        }
        const raw = (vh * 0.90 - rect.top) / (vh * 0.72);
        const p = Math.max(0, Math.min(1, raw));
        const eased = 1 - Math.pow(1 - p, 2.15);
        const cardScale = 0.88 + eased * 0.12;
        const radiusBucket = eased >= 0.92 ? 0 : (eased >= 0.45 ? 14 : 28);
        const scale = 1.10 - eased * 0.10;
        const cap = Math.max(0, Math.min(1, (eased - 0.25) / 0.75));
        el.style.setProperty('--expand-card-scale', cardScale.toFixed(4));
        if (el.dataset._lastExpR !== String(radiusBucket)) {
          el.dataset._lastExpR = String(radiusBucket);
          el.style.setProperty('--expand-radius', String(radiusBucket));
        }
        el.style.setProperty('--expand-scale', scale.toFixed(4));
        el.style.setProperty('--expand-caption', cap.toFixed(3));
      }

      // 3. PayPal.com "Transfer Quickly" CONTINUOUS Edge-to-Edge Simultaneous Slide (Viewport-Gated!)
      for (let i = 0; i < splitEls.length; i++) {
        const rect = sRects[i];
        if (rect.bottom < -140 || rect.top > vh + 140) continue;
        const el = splitEls[i];
        const travel = vw <= 768 ? 42 : 56;
        const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
        const distFromCenter = Math.min(1, Math.abs(progress - 0.5) / 0.44);
        const easedEdge = Math.pow(distFromCenter, 1.35);
        const leftShift = -easedEdge * travel;
        const rightShift = easedEdge * travel;
        const centerPresence = 1 - easedEdge;
        const zoom = 1.08 - centerPresence * 0.08;
        const fade = Math.max(0.18, Math.min(1, centerPresence * 1.25));
        el.style.setProperty('--split-left', leftShift.toFixed(3));
        el.style.setProperty('--split-right', rightShift.toFixed(3));
        el.style.setProperty('--split-zoom', zoom.toFixed(4));
        el.style.setProperty('--split-fade', fade.toFixed(3));
      }

      // 4. Continuous Scroll-Linked Zoom In / Zoom Out Band (Viewport-Gated!)
      for (let i = 0; i < zoomBandEls.length; i++) {
        const rect = zRects[i];
        if (rect.bottom < -120 || rect.top > vh + 120) continue;
        const p = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
        const zoom = 1.00 + p * 0.22;
        zoomBandEls[i].style.setProperty('--hw-zoom', zoom.toFixed(4));
      }

      // 5. Curved-Edge PayPal Sticky Zoom-Stacking Cards (Viewport-Gated + Zero CSS Filter Thrash!)
      if (cRects.length) {
        for (let i = 0; i < stackCards.length; i++) {
          const rect = cRects[i];
          if (rect.bottom < -160 || rect.top > vh + 160) continue;
          const card = stackCards[i];
          const enter = Math.max(0, Math.min(1, (vh - rect.top) / (vh * 0.85)));
          const imgZoom = 1.08 - enter * 0.08;
          card.style.setProperty('--stack-img-zoom', imgZoom.toFixed(4));
          if (i + 1 < cRects.length) {
            const nRect = cRects[i + 1];
            const overlap = Math.max(0, Math.min(1, (rect.bottom - nRect.top) / Math.max(1, rect.height)));
            const scale = 1 - overlap * 0.068;
            card.style.setProperty('--stack-scale', scale.toFixed(4));
          } else {
            card.style.setProperty('--stack-scale', '1');
          }
        }
      }
    }

    // 6. Viewport-Gated Continuous Zero-Rough / Zero-Squeeze Frame-0 Crossfade Playback
    const bgVideos = Array.from(document.querySelectorAll('video.live-bg-video'));
    if (bgVideos.length) {
      const visibleVideos = new Set();
      const markVideoReady = (v) => {
        if (!v || v.classList.contains('v-ready')) return;
        const finish = () => {
          if (v.videoWidth > 0 && v.readyState >= 2) {
            v.classList.add('v-ready');
          }
        };
        if (typeof v.requestVideoFrameCallback === 'function') {
          v.requestVideoFrameCallback(() => finish());
        } else {
          requestAnimationFrame(() => requestAnimationFrame(finish));
        }
      };
      bgVideos.forEach(v => {
        v.muted = true;
        v.defaultMuted = true;
        v.loop = true;
        v.playsInline = true;
        v.controls = false;
        v.preload = 'auto';
        v.removeAttribute('controls');
        // Mirror exact poster onto parent layer so t=0ms matches decoded Frame 0 pixel-for-pixel
        const poster = v.getAttribute('poster');
        if (poster && v.parentElement && !v.parentElement.style.backgroundImage) {
          v.parentElement.style.backgroundImage = `url("${poster}")`;
        }
        const checkReady = () => {
          if (v.readyState >= 3 && !v.paused && v.currentTime > 0.02) {
            markVideoReady(v);
          }
        };
        v.addEventListener('playing', checkReady, { passive: true });
        v.addEventListener('canplaythrough', checkReady, { passive: true });
        v.addEventListener('timeupdate', function onTu() {
          if (v.readyState >= 3 && v.currentTime > 0.03) {
            markVideoReady(v);
            v.removeEventListener('timeupdate', onTu);
          }
        }, { passive: true });
      });
      const safePlay = (v) => {
        if (!v || document.hidden) return;
        v.muted = true;
        if (v.readyState === 0) {
          try { v.load(); } catch (_) {}
        }
        if (v.paused) {
          const p = v.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              if (v.readyState >= 3) markVideoReady(v);
            }).catch(() => {});
          }
        } else if (v.readyState >= 3) {
          markVideoReady(v);
        }
      };
      if ('IntersectionObserver' in window) {
        const vio = new IntersectionObserver((entries) => {
          entries.forEach(en => {
            const v = en.target;
            if (en.isIntersecting && !document.hidden) {
              visibleVideos.add(v);
              safePlay(v);
            } else {
              visibleVideos.delete(v);
              if (!v.paused) { try { v.pause(); } catch (_) {} }
            }
          });
        }, { rootMargin: '360px 0px', threshold: 0.01 });
        bgVideos.forEach(v => vio.observe(v));
      } else {
        safePlay(bgVideos[0]);
      }
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          bgVideos.forEach(v => { try { v.pause(); } catch (_) {} });
        } else {
          visibleVideos.forEach(v => safePlay(v));
        }
      });
    }

    // 7. Automatic Live Download & Release Telemetry Tracker (Streams to Sir A Control Center D1)
    initDownloadTelemetryTracker();

    let scrollTick = false;
    function scheduleScrollUpdate() {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(() => {
        runScrollChoreography();
        scrollTick = false;
      });
    }
    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
    window.addEventListener('resize', scheduleScrollUpdate, { passive: true });
    runScrollChoreography();

    document.querySelectorAll('.curr-select').forEach(sel => {
      sel.value = currency;
      sel.addEventListener('change', (e) => {
        currency = e.target.value;
        try {
          localStorage.setItem('siraos_currency', currency);
          localStorage.setItem('siraos_currency_manual', '1');
        } catch (_) {}
        refreshAllPrices();
        showToast(`Display currency switched to ${currency}`);
      });
    });

    document.querySelectorAll('[data-open-cart]').forEach(btn => btn.addEventListener('click', openMiniCart));
    const toggle = document.getElementById('menuToggle');
    const nav = document.getElementById('mainNav');
    if (toggle && nav) toggle.addEventListener('click', () => nav.classList.toggle('open'));

    bindSpecularCards(document);
    observeReveals(document);

    // Mount global v10.1 Platform UI Suite (Deep full-site sechvault translator, Frameless adaptive logos, Detached Contact/Legal sheets, 1Passport Messenger + AI + Android QR + iOS Profile)
    if (!window.__siraPlatformUiLoaded && !document.querySelector('script[src*="siraos-platform-ui.js"]')) {
      window.__siraPlatformUiLoaded = true;
      const uiScript = document.createElement('script');
      uiScript.src = `${getSiteRoot()}assets/siraos-platform-ui.js?v=10.17`;
      uiScript.async = true;
      document.body.appendChild(uiScript);
    }
  }

  function getSiraDeviceFingerprint() {
    const k = 'siraos_hw_device_id_v1';
    let cached = '';
    try { cached = localStorage.getItem(k) || ''; } catch (_) {}
    if (cached && cached.length >= 12) return cached;
    const raw = [
      navigator.userAgent,
      navigator.platform || '',
      navigator.language || '',
      `${screen.width}x${screen.height}x${screen.colorDepth}`,
      String(navigator.hardwareConcurrency || 4),
      Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    ].join('|');
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const id = 'DEV-' + (h >>> 0).toString(16).toUpperCase().padStart(8, '0') + '-' + Date.now().toString(36).toUpperCase().slice(-4);
    try { localStorage.setItem(k, id); } catch (_) {}
    return id;
  }

  window.SiraCommerce = {
    CATALOG,
    COUNTRIES,
    COUNTRY_MAP,
    PAYPAL_LIVE_CLIENT_ID,
    SQUARE_LIVE_APP_ID,
    SQUARE_LIVE_LOC_ID,
    WORKER_ORIGIN,
    API_BASE,
    getSiteRoot,
    loadDatabase,
    getDatabase: () => siraDb,
    renderInbuiltApps,
    addToCart,
    buyNow,
    goToCheckout,
    changeQty,
    clearCart,
    setCurrency,
    recordOrderToHistory,
    getSiraDeviceFingerprint,
    openCheckout: openMiniCart,
    closeCheckout: closeMiniCart,
    submitPartnershipApplication,
    bindCountryAutomation,
    smartResolvePostal,
    detectVisitorGeo,
    getVisitorGeo: () => visitorGeo,
    getDetectedLocalCurrencyMeta,
    formatMoney,
    formatUsdExact,
    cartSubtotalUsd,
    getCart: () => cart,
    getCurrency: () => currency,
    trackTelemetryEvent,
    showToast
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSite);
  else initSite();

  // =========================================================================
  // v10.16 LIVE DOWNLOAD, INSTALL & PRODUCT TELEMETRY ENGINE
  // =========================================================================
  function trackTelemetryEvent(eventType, productId, productName, extra = {}) {
    try {
      const payload = JSON.stringify({
        eventType: eventType || 'download',
        productId: productId || 'siraos-10.0-lts',
        productName: productName || productId || 'siraOS 10.0.0 LTS',
        version: extra.version || '10.0.0 LTS',
        arch: extra.arch || (navigator.userAgent.includes('ARM') || navigator.userAgent.includes('Apple') ? 'arm64' : 'x86_64'),
        edition: extra.edition || 'Web',
        platform: extra.platform || (navigator.platform || 'web'),
        page: location.pathname || '/',
        href: extra.href || '',
        country: (visitorGeo && visitorGeo.country) || '',
        machineId: getSiraDeviceFingerprint()
      });
      const url = `${WORKER_ORIGIN}/api/telemetry/event`;
      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: 'application/json' });
        if (navigator.sendBeacon(url, blob)) return;
      }
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true
      }).catch(() => {});
    } catch (_) {}
  }

  function classifyDownloadProduct(href, label) {
    const h = String(href || '').toLowerCase();
    const t = String(label || '').toLowerCase();
    if (h.includes('siraos') && (h.endsWith('.iso') || h.includes('secureboot'))) {
      return { id: 'siraos-10.0-lts-iso', name: 'siraOS 10.0.0 LTS Universal ISO' };
    }
    if (h.includes('pulsestudio') || t.includes('pulsestudio')) {
      return { id: 'pulsestudio-mobile-apk', name: 'PulseStudio 4K Mobile APK' };
    }
    if (h.includes('onepassport') || h.includes('one-passport') || t.includes('one passport')) {
      return { id: h.endsWith('.mobileconfig') ? 'onepassport-ios-profile' : 'onepassport-android-apk', name: h.endsWith('.mobileconfig') ? 'ONE Passport iOS Profile' : 'ONE Passport Android APK' };
    }
    if (h.includes('unique-eye') || h.includes('vision-ai')) {
      return { id: 'unique-eye-vision-ai', name: 'Unique Eye Vision AI Mobile App' };
    }
    if (h.endsWith('.deb')) {
      return { id: 'siraos-deb-package', name: (label || 'siraOS .deb Package').trim().slice(0, 72) };
    }
    if (h.endsWith('.apk')) {
      return { id: 'sira-android-apk', name: (label || 'Sir A Android APK').trim().slice(0, 72) };
    }
    if (h.endsWith('.sha256') || h.endsWith('.asc') || h.includes('sbom')) {
      return { id: 'siraos-verification-artifact', name: 'siraOS SHA-256 / SBOM Audit Artifact' };
    }
    return { id: 'siraos-release-download', name: (label || 'siraOS Release Download').trim().slice(0, 72) };
  }

  function initDownloadTelemetryTracker() {
    if (window.__siraDlTrackerBound) return;
    window.__siraDlTrackerBound = true;
    document.addEventListener('click', (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      const href = a.getAttribute('href') || '';
      const isDl = a.hasAttribute('download') ||
        a.hasAttribute('data-db-iso-link') ||
        a.hasAttribute('data-track-download') ||
        /\.(iso|apk|deb|dmg|exe|msi|appimage|mobileconfig|tar\.gz|zip|sha256|asc)(\?|$)/i.test(href) ||
        /releases\/download\//i.test(href);
      if (!isDl) return;
      const meta = classifyDownloadProduct(href, a.getAttribute('data-track-download') || a.textContent);
      trackTelemetryEvent('download', meta.id, meta.name, { href });
    }, true);
  }

  // =========================================================================
  // v10.16 FLAGSHIP UPGRADES: Site-Wide ⌘K SiraQuantum Command Palette &
  // Interactive Benchmark + Hardware Fit Studio (Top Scroll Bars Removed!)
  // =========================================================================

  function initCommandPalette() {
    if (document.getElementById('siraCmdkOverlay')) return;
    const root = getSiteRoot();
    const ITEMS = [
      { ic: '⚡', title: 'siraOS 10.0.0 LTS — Official Flagship Home', sub: 'Sovereign bare-metal OS, live benchmarks & zero-loss migration', tag: 'Page', href: root },
      { ic: '🧩', title: '94 Native Built-In Apps Showcase', sub: 'Explore pure C++20/GTK4 apps + 65,950+ AppBridge runtime', tag: 'Page', href: root + 'apps/' },
      { ic: '🛍️', title: 'siraOS Store, Sovereign Hardware & Cloud Suites', sub: 'siraOS Pro, Enterprise, SiraBook Pro, SiraBox & SiraStation', tag: 'Store', href: root + 'pricing/' },
      { ic: '📐', title: 'Technical Specification & Audit Proof (v10.0 LTS)', sub: 'SiraCore™ C17, SiraEngine™ 1.0, SQOV-1024 & 35/35 QA Gates', tag: 'Specs', href: root + 'siraos/' },
      { ic: '🛂', title: 'ONE Passport — Personal OS, PIN Messenger & 996+ Live TV', sub: 'Encrypted P2P Voice/Video, eIDAS 2.0 Digital ID & Life+ Toolkit', tag: 'App', href: root + 'one/' },
      { ic: '🤝', title: 'Partner, OEM Preload & Equity Shareholder Portal', sub: 'Apply as a hardware OEM, enterprise reseller, or strategic investor', tag: 'Partner', href: root + 'partners/' },
      { ic: '👤', title: 'Founder Profile — Nosakhare Alex Usiomoifo (Sir A)', sub: 'Chief Operating System Architect · Sir A Studios & NT Network Solutions', tag: 'Founder', href: root + 'founder/' },
      { ic: '💳', title: 'Live Secure Checkout (Square · Apple/Google Pay · Crypto · PayPal)', sub: 'Instant online settlement across all siraOS editions & suites', tag: 'Checkout', href: root + 'checkout/' },
      { ic: '🔐', title: 'My Sir A Account Dashboard', sub: 'Manage licenses, subscriptions, orders, downloads & renewals', tag: 'Account', href: root + 'account/' },
      { ic: '📊', title: 'Interactive 12-Slide Investor Pitch Deck', sub: 'Valuation, TAM, OEM roadmap & sovereign revenue streams', tag: 'Deck', href: root + 'deck/' },
      { ic: '👁️', title: 'Unique Eye Vision AI — Android APK, iOS & Optician SaaS', sub: 'AI Vision Digital Twin™ & 18-module clinical eye screening', tag: 'Health AI', href: root + 'unique-eye-centre/vision-ai/' },
      { ic: '🎬', title: 'PulseStudio 4K Mobile Pro (Signed APK & Desktop)', sub: 'Cinema 4K multi-track editing & native hardware acceleration', tag: 'App', href: root + 'pulse-mobile/' },
      { ic: '📈', title: 'siraTrade — 13-Agent Institutional Quant AI Suite', sub: 'Autonomous multi-agent market analytics & risk guardrails', tag: 'Suite', href: root + 'pricing/#suites' },
      { ic: '🛡️', title: 'SQOV-1024 Post-Quantum Cryptography Vault', sub: 'NIST FIPS 203 ML-KEM-1024 + X25519 + Shamir 3-of-5 recovery', tag: 'Security', href: root + 'siraos/#security' },
      { ic: '💿', title: 'Download Free siraOS 10.0.0 LTS Signed ISO (233.5 MB)', sub: 'Direct GitHub Releases UEFI Secure Boot universal ISO (x86_64 & ARM64)', tag: 'Download', href: 'https://github.com/discointrade/siraOS/releases/download/v10.0-lts/siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso' },
      { ic: '🏁', title: 'Interactive Live OS Benchmark Comparator & Hardware Fit', sub: 'Compare siraOS vs Windows 11, macOS 15 & Ubuntu 25 live', tag: 'Tools', href: root + '#verified' },
      { ic: '🧮', title: 'Windows-to-siraOS 5-Year Enterprise Cost Savings Calculator', sub: 'Estimate 60%–85% licensing & hardware TCO savings instantly', tag: 'Tools', href: root + '#roi' },
      { ic: '💬', title: 'Direct Contact & Live WhatsApp Support (Sir A)', sub: 'Email nosa.telecom@msn.com or open WhatsApp +234 803 448 4045', tag: 'Support', action: 'whatsapp' }
    ];

    // Add sleek ⌘K trigger into header-actions (or checkout/secondary topbar fallback)
    const actions =
      document.querySelector('.header-actions') ||
      document.querySelector('.co-topbar-inner > div:last-child') ||
      document.querySelector('.co-topbar-inner') ||
      document.querySelector('header .nav-right') ||
      document.querySelector('header .nav-links');
    if (actions && !document.getElementById('siraCmdkTrigger')) {
      const btn = document.createElement('button');
      btn.id = 'siraCmdkTrigger';
      btn.type = 'button';
      btn.className = 'sira-cmdk-trigger';
      btn.title = 'Quick Navigator & Search (⌘K)';
      btn.setAttribute('aria-label', 'Open SiraQuantum Quick Navigator');
      btn.innerHTML = '<span>✦</span><span class="sira-cmdk-lbl">Search</span><span class="sira-cmdk-kbd">⌘K</span>';
      btn.addEventListener('click', () => openCmdk());
      actions.insertBefore(btn, actions.firstChild);
    }

    const overlay = document.createElement('div');
    overlay.id = 'siraCmdkOverlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'SiraQuantum Quick Navigator');
    overlay.innerHTML = `
      <div class="sira-cmdk-modal">
        <div class="sira-cmdk-head">
          <span>✦ SiraQuantum Web Navigator · siraOS 10.0.0 LTS Ecosystem</span>
          <button type="button" class="sira-cmdk-esc" id="siraCmdkClose">Esc</button>
        </div>
        <div class="sira-cmdk-searchwrap">
          <span style="color:#7DD3FC;font-size:1.05rem;">⌕</span>
          <input id="siraCmdkInput" type="search" autocomplete="off" placeholder="Jump to any page, app, benchmark, ISO download, or suite…">
        </div>
        <div class="sira-cmdk-list" id="siraCmdkList"></div>
        <div class="sira-cmdk-foot">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <span>Direct: nosa.telecom@msn.com</span>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const input = document.getElementById('siraCmdkInput');
    const list = document.getElementById('siraCmdkList');
    const closeBtn = document.getElementById('siraCmdkClose');
    let activeIdx = 0;
    let filtered = ITEMS.slice();

    function execItem(item) {
      closeCmdk();
      if (!item) return;
      if (item.action === 'whatsapp') {
        window.open('https://wa.me/2348034484045?text=' + encodeURIComponent('Hello Sir A, I am exploring siraOS 10.0.0 LTS on the official site.'), '_blank', 'noopener');
      } else if (item.href) {
        window.location.href = item.href;
      }
    }

    function renderList() {
      const q = (input.value || '').trim().toLowerCase();
      filtered = q
        ? ITEMS.filter(it => (it.title + ' ' + it.sub + ' ' + it.tag).toLowerCase().includes(q))
        : ITEMS;
      activeIdx = Math.min(activeIdx, Math.max(0, filtered.length - 1));
      if (!filtered.length) {
        list.innerHTML = '<div style="padding:24px;text-align:center;color:#94A3B8;font-size:0.88rem;">No matching destinations. Press Esc or try "ISO", "ONE", "siraTrade", or "Store".</div>';
        return;
      }
      list.innerHTML = filtered.map((it, idx) => `
        <button type="button" class="sira-cmdk-item${idx === activeIdx ? ' is-active' : ''}" data-cmdk-idx="${idx}">
          <span class="sira-cmdk-ic">${it.ic}</span>
          <span class="sira-cmdk-copy">
            <div class="sira-cmdk-title">${it.title}</div>
            <div class="sira-cmdk-sub">${it.sub}</div>
          </span>
          <span class="sira-cmdk-tag">${it.tag}</span>
        </button>`).join('');
      list.querySelectorAll('[data-cmdk-idx]').forEach(el => {
        el.addEventListener('click', () => execItem(filtered[Number(el.getAttribute('data-cmdk-idx'))]));
        el.addEventListener('mouseenter', () => {
          activeIdx = Number(el.getAttribute('data-cmdk-idx'));
          list.querySelectorAll('.sira-cmdk-item').forEach((n, i) => n.classList.toggle('is-active', i === activeIdx));
        });
      });
    }

    function openCmdk() {
      overlay.classList.add('open');
      input.value = '';
      activeIdx = 0;
      renderList();
      setTimeout(() => input.focus(), 30);
    }
    function closeCmdk() { overlay.classList.remove('open'); }

    closeBtn.addEventListener('click', closeCmdk);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeCmdk(); });
    input.addEventListener('input', () => { activeIdx = 0; renderList(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); activeIdx = (activeIdx + 1) % Math.max(1, filtered.length); renderList(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx = (activeIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length); renderList(); }
      else if (e.key === 'Enter') { e.preventDefault(); execItem(filtered[activeIdx]); }
      else if (e.key === 'Escape') { e.preventDefault(); closeCmdk(); }
    });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        overlay.classList.contains('open') ? closeCmdk() : openCmdk();
      } else if (e.key === 'Escape' && overlay.classList.contains('open')) {
        closeCmdk();
      }
    });
  }

  function initBenchmarkAndFitStudio() {
    const benchRoot = document.getElementById('siraBenchStudio');
    if (benchRoot) {
      const BENCH_DATA = {
        ram: {
          note: 'Lower is better · siraOS uses up to 16× less idle memory than Windows 11 — leaving >94% of RAM free on 4 GB laptops.',
          rows: [
            { name: 'siraOS 10.0 LTS (Native C++20/GTK4)', val: '~240 MB', pct: 8, sira: true },
            { name: 'Ubuntu 25 Desktop (GNOME)', val: '~1,450 MB', pct: 38 },
            { name: 'macOS 15 Sequoia (Desktop Idle)', val: '~3,200 MB', pct: 76 },
            { name: 'Windows 11 24H2 (Fresh Boot)', val: '~3,950 MB', pct: 100 }
          ]
        },
        compositor: {
          note: 'Lower is better · siraOSQuartzWM + HyperBoost™ v10.3 delivers 0.16 ms WM avg and sustained 58–60 FPS Retina glass fluidity.',
          rows: [
            { name: 'siraOS 10.0 LTS (HyperBoost™ v10.3 · Mesa 26.2)', val: '0.16 ms', pct: 7, sira: true },
            { name: 'macOS 15 WindowServer', val: '1.80 ms', pct: 38 },
            { name: 'Ubuntu 25 Mutter', val: '2.95 ms', pct: 62 },
            { name: 'Windows 11 DWM + WebView2', val: '4.60 ms', pct: 100 }
          ]
        },
        ai: {
          note: 'Higher is better · Native llama.cpp (55.63 tok/s CPU) + ONNX 1.23 + 0.088 ms JIT UI + Living Sentinel offline AI Self-Heal (zero NPU tax).',
          rows: [
            { name: 'siraOS 10.0 LTS (llama.cpp + 0.088 ms JIT + Self-Heal)', val: '55.63 tok/s · 0 Cloud', pct: 100, sira: true },
            { name: 'macOS 15 Apple Intelligence', val: 'Cloud-Hybrid / M-Series Only', pct: 68 },
            { name: 'Windows 11 Copilot+ PC', val: 'Requires 40-TOPS NPU + Cloud', pct: 54 },
            { name: 'Ubuntu 25 (Out-of-Box)', val: 'No Built-In Local OS AI', pct: 14 }
          ]
        },
        iso: {
          note: 'Lower is better · Complete UEFI Secure Boot OS with 94 native apps in a single signed 233.5 MB download.',
          rows: [
            { name: 'siraOS 10.0 LTS Universal ISO', val: '233.5 MB', pct: 5, sira: true },
            { name: 'Ubuntu 25 Desktop ISO', val: '5,900 MB', pct: 78 },
            { name: 'Windows 11 24H2 Official ISO', val: '6,400 MB', pct: 86 },
            { name: 'macOS 15 Full Installer', val: '14,800 MB', pct: 100 }
          ]
        },
        crypto: {
          note: 'Higher is better · OpenSSL 3.5.5 AES-256-GCM + NIST FIPS 203 ML-KEM-1024 post-quantum vault sealed into the OS core.',
          rows: [
            { name: 'siraOS 10.0 LTS (OpenSSL 3.5.5 + ML-KEM-1024)', val: '5,999 MB/s · PQ Ready', pct: 100, sira: true },
            { name: 'macOS 15 FileVault (AES-XTS)', val: '4,420 MB/s', pct: 74 },
            { name: 'Ubuntu 25 LUKS2 Default', val: '4,180 MB/s', pct: 70 },
            { name: 'Windows 11 BitLocker', val: '3,650 MB/s', pct: 61 }
          ]
        }
      };
      const barsEl = document.getElementById('siraBenchBars');
      const noteEl = document.getElementById('siraBenchNote');
      const renderBench = (key) => {
        const d = BENCH_DATA[key] || BENCH_DATA.ram;
        if (barsEl) {
          barsEl.innerHTML = d.rows.map(r => `
            <div class="sira-bench-row${r.sira ? ' is-sira' : ''}">
              <div class="sira-bench-meta"><span>${r.name}</span><span class="sira-bench-val">${r.val}</span></div>
              <div class="sira-bench-track"><div class="sira-bench-fill" style="width:${r.pct}%;"></div></div>
            </div>`).join('');
        }
        if (noteEl) noteEl.textContent = d.note;
      };
      benchRoot.querySelectorAll('.sira-bench-tab[data-bench]').forEach(tab => {
        tab.addEventListener('click', () => {
          benchRoot.querySelectorAll('.sira-bench-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          renderBench(tab.getAttribute('data-bench'));
        });
      });
      renderBench('ram');

      const copyBtn = document.getElementById('siraCopyBenchCmd');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          const cmd = 'python3 benchmarks/siraos-verify-benchmark.py';
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(cmd).then(() => {
              copyBtn.textContent = '✓ Command Copied';
              showToast('Benchmark command copied to clipboard');
              setTimeout(() => { copyBtn.textContent = '📋 Copy Audit Cmd'; }, 2200);
            });
          }
        });
      }
    }

    const fitRoot = document.getElementById('siraFitStudio');
    if (fitRoot) {
      const state = { arch: 'x86_64', ram: '8', os: 'windows' };
      const out = document.getElementById('siraFitResult');
      const renderFit = () => {
        const ramGb = Number(state.ram);
        const freePct = Math.round(((ramGb * 1024 - 240) / (ramGb * 1024)) * 100);
        const osMap = {
          windows: 'Automatic NTFS Vault Migration: Documents, Desktop, Pictures, Videos, Downloads & Browser bookmarks are securely moved into native siraOS folders during setup.',
          macos: 'APFS / Parallels Dual-Boot & Migration Ready: Run siraOS natively on ARM64 or import existing Documents, Media & Keychain exports automatically.',
          linux: 'Direct Ext4/Btrfs Home Preservation: Existing home folders, SSH keys, Dev toolchains & Flatpaks map cleanly via siraOS 7-Runtime AppBridge.'
        };
        const rec = ramGb >= 16
          ? { ed: 'siraOS 10.0 LTS Pro + Sovereign AI Suite', sku: 'siraos-pro' }
          : ramGb >= 8
          ? { ed: 'siraOS 10.0 LTS Pro Edition ($39 One-Time)', sku: 'siraos-pro' }
          : { ed: 'siraOS 10.0 LTS Community Edition (Free 233.5 MB ISO)', sku: '' };
        const isoUrl = 'https://github.com/discointrade/siraOS/releases/download/v10.0-lts/siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso';
        if (out) {
          out.innerHTML = `
            <strong>✓ 100% Verified Ready · ${state.arch === 'arm64' ? 'ARM64 / Apple Silicon' : 'Intel / AMD x86_64'} · ${ramGb} GB RAM</strong>
            <div>Expected Idle RAM: <b>~240 MB</b> (${freePct}% of your ${ramGb} GB stays free for native apps &amp; offline AI).</div>
            <div style="margin-top:6px;color:#CBD5E1;">${osMap[state.os]}</div>
            <div style="margin-top:7px;color:#BAE6FD;"><b>Recommended:</b> ${rec.ed}</div>
            <div class="sira-fit-actions">
              <a class="btn btn-white-glow btn-sm" href="${isoUrl}">⬇ Download Free ISO (233.5 MB)</a>
              ${rec.sku ? `<button type="button" class="btn btn-sm" style="background:linear-gradient(135deg,#10B981,#0EA5E9);color:#04150C;border:none;font-weight:800;" onclick="SiraCommerce.buyNow('${rec.sku}')">Order Pro ($39) →</button>` : '<a class="btn btn-glass-light btn-sm" href="./pricing/">Explore Store →</a>'}
            </div>`;
        }
      };
      fitRoot.querySelectorAll('.sira-fit-pill[data-fit-k]').forEach(pill => {
        pill.addEventListener('click', () => {
          const k = pill.getAttribute('data-fit-k');
          const v = pill.getAttribute('data-fit-v');
          state[k] = v;
          if (k === 'arch' && v === 'arm64' && state.os === 'windows') {
            state.os = 'macos';
            fitRoot.querySelectorAll('.sira-fit-pill[data-fit-k="os"]').forEach(p => p.classList.toggle('active', p.getAttribute('data-fit-v') === 'macos'));
          } else if (k === 'arch' && v === 'x86_64' && state.os === 'macos') {
            state.os = 'windows';
            fitRoot.querySelectorAll('.sira-fit-pill[data-fit-k="os"]').forEach(p => p.classList.toggle('active', p.getAttribute('data-fit-v') === 'windows'));
          }
          fitRoot.querySelectorAll(`.sira-fit-pill[data-fit-k="${k}"]`).forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          renderFit();
        });
      });
      renderFit();
    }
  }

  function initFlagshipV1013() {
    initCommandPalette();
    initBenchmarkAndFitStudio();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initFlagshipV1013);
  else initFlagshipV1013();

  // Load shared Serene Welcome Preloader (24h/IP cache) & Luxury Cookie Consent across all siraOS pages
  if (!document.getElementById('siraWelcomeCookieScript')) {
    const sws = document.createElement('script');
    sws.id = 'siraWelcomeCookieScript';
    sws.src = getSiteRoot() + 'assets/sira-welcome-cookie.js?v=1.0';
    sws.defer = true;
    document.head.appendChild(sws);
  }
  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('[data-open-legal="cookies"]') : null;
    if (btn && window.SiraWelcomeCookie && typeof window.SiraWelcomeCookie.openCookieSettings === 'function') {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.SiraWelcomeCookie.openCookieSettings();
    }
  }, true);
})();
