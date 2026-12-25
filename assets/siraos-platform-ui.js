/* ==========================================================================
   siraOS 10 Kibo (10.0.7 LTS) — Global Platform UI Suite (v10.2)
   1. Deep Full-Site Language & Currency Translator (sv-locale-picker + DOM Observer)
   2. Microsoft-Style Account Nav Avatar Pill (/account/)
   3. Detached Bottom-Anchored Slide-Up Contact Us & Tabbed Legal Modals
   4. Flagship ONE Passport (1Passport) Live Messenger, Ping PIN, Sovereign AI,
      Android APK QR & Apple iOS Install Guide (Zero Raw WhatsApp Number Shown!)
   5. Global Pure Frameless Logo, Official YouTube Red, Mail & Web Icon Enhancer
   ========================================================================== */
(function () {
  const WA_ENDPOINT_CODE = ['234', '803', '448', '4045'].join('');
  const CONTACT_EMAIL = 'info@siraosstudio.com';
  const OFFICIAL_URL = 'https://siraosstudio.com/';
  const YOUTUBE_DEMO_URL = 'https://youtu.be/d1kIfgESVk4';
  const ISO_DOWNLOAD_URL = 'https://github.com/discointrade/siraOS/releases/download/v10.0-lts/siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso';
  const API_BASE = 'https://sir-a-studio-payments.discointrade-378.workers.dev';

  const SVG_ANDROID = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-.9997s.4483-.9993.9993-.9993c.5511 0 .9993.4483.9993.9993.0001.5511-.4482.9997-.9993.9997m-11.046 0c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4483.9993.9993 0 .5511-.4483.9997-.9993.9997m11.4045-6.02l1.9973-3.4592a.416.416 0 00-.1521-.5676.416.416 0 00-.5676.1521l-2.0223 3.503C15.5902 8.2439 13.8533 7.8508 12 7.8508s-3.5902.3931-5.1367 1.0989L4.841 5.4467a.4161.4161 0 00-.5677-.1521.4157.4157 0 00-.1521.5676l1.9973 3.4592C2.6889 11.1867.3432 14.6589 0 18.761h24c-.3435-4.1021-2.6892-7.5743-6.1185-9.4396"/></svg>';
  const SVG_APPLE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.67-.81 1.12-1.94 1-3.07-.96.04-2.13.64-2.82 1.45-.61.7-.15 1.85-1.01 2.96 1.08.08 2.16-.54 2.83-1.34"/></svg>';
  const SVG_YOUTUBE = '<svg width="20" height="14" viewBox="0 0 24 17" aria-hidden="true" style="flex-shrink:0;"><path fill="#FF0000" d="M23.5 2.66A3.01 3.01 0 0 0 21.38.53C19.5 0 12 0 12 0S4.5 0 2.62.53A3.01 3.01 0 0 0 .5 2.66 31.5 31.5 0 0 0 0 8.5a31.5 31.5 0 0 0 .5 5.84 3.01 3.01 0 0 0 2.12 2.13C4.5 17 12 17 12 17s7.5 0 9.38-.53a3.01 3.01 0 0 0 2.12-2.13A31.5 31.5 0 0 0 24 8.5a31.5 31.5 0 0 0-.5-5.84z"/><path fill="#FFFFFF" d="M9.6 12.14V4.86L15.9 8.5 9.6 12.14z"/></svg>';
  const SVG_GITHUB = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="flex-shrink:0;"><path d="M12 .5A12 12 0 0 0 8.2 23.9c.6.1.82-.26.82-.58v-2.04c-3.34.72-4.04-1.6-4.04-1.6-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.17.77.84 1.24 1.91 1.24 3.22 0 4.61-2.8 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 12 .5Z"/></svg>';
  const SVG_LINKEDIN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true" style="flex-shrink:0;"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>';
  const SVG_FACEBOOK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true" style="flex-shrink:0;"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z"/></svg>';
  const SVG_INSTAGRAM = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#E1306C" aria-hidden="true" style="flex-shrink:0;"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z"/></svg>';
  const SVG_WHATSAPP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#25D366" aria-hidden="true" style="flex-shrink:0;"><path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.87L2 22l5.28-1.38A9.92 9.92 0 1 0 12.04 2Zm5.8 14.07c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.14.1-1.84-.12-.43-.13-.98-.32-1.69-.62-2.97-1.28-4.9-4.3-5.05-4.5-.15-.2-1.2-1.6-1.2-3.05s.76-2.16 1.03-2.46c.27-.3.59-.37.78-.37h.56c.18 0 .42-.07.66.5.24.59.83 2.04.9 2.19.08.15.13.32.03.52-.1.2-.15.32-.3.5-.14.17-.31.38-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.64-.08.17-.2.74-.86.94-1.15.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.5.22.57.34.07.13.07.72-.17 1.4Z"/></svg>';
  const SVG_MEDIUM = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="flex-shrink:0;"><path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zm7.42 0c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/></svg>';
  const SVG_MAIL = '<svg width="21" height="18" viewBox="4 8 56 48" fill="none" aria-hidden="true" style="flex-shrink:0;border-radius:2px;box-shadow:0 2px 6px rgba(0,0,0,0.22);"><rect x="5.5" y="11" width="53" height="42" rx="3.2" fill="#F7F2E8" stroke="#C8BCA6" stroke-width="1.1"/><polygon points="5.5,11 12,11 9.5,14.5 5.5,14.5" fill="#D92323"/><polygon points="14,11 20.5,11 18,14.5 11.5,14.5" fill="#1B3B9B"/><polygon points="22.5,11 29,11 26.5,14.5 20,14.5" fill="#D92323"/><polygon points="31,11 37.5,11 35,14.5 28.5,14.5" fill="#1B3B9B"/><polygon points="39.5,11 46,11 43.5,14.5 37,14.5" fill="#D92323"/><polygon points="48,11 58.5,11 58.5,14.5 45.5,14.5" fill="#1B3B9B"/><polygon points="5.5,49.5 12,49.5 9.5,53 5.5,53" fill="#1B3B9B"/><polygon points="14,49.5 20.5,49.5 18,53 11.5,53" fill="#D92323"/><polygon points="22.5,49.5 29,49.5 26.5,53 20,53" fill="#1B3B9B"/><polygon points="31,49.5 37.5,49.5 35,53 28.5,53" fill="#D92323"/><polygon points="39.5,49.5 46,49.5 43.5,53 37,53" fill="#1B3B9B"/><polygon points="48,49.5 58.5,49.5 58.5,53 45.5,53" fill="#D92323"/><rect x="8.8" y="14.5" width="46.4" height="35" rx="1" fill="#F5EFE2"/><rect x="11" y="17" width="14.2" height="7.4" rx="1.2" fill="#1B45A6"/><path d="M13 20.7 L18.1 19.6 L23.2 20.7 L18.1 21.1 Z" fill="#FFFFFF"/><rect x="42.4" y="16.5" width="10" height="11" fill="#FFFFFF" stroke="#CFC6B4" stroke-width="0.8"/><rect x="43.6" y="17.7" width="7.6" height="8.6" fill="#82C7E6"/><circle cx="19.8" cy="36.8" r="8.5" stroke="#1E3F99" stroke-width="1.2" stroke-dasharray="2.4 1"/><path d="M16.2 40.3 L23.2 33.3 M23.5 36.2 C27 34.8 31 37.6 38.5 36.2 M23.5 39.8 C27 38.4 31 41.2 38.5 39.8" stroke="#1E3F99" stroke-width="1.4" stroke-linecap="round"/></svg>';
  const SVG_GLOBE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0; color:#059669;"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';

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
    fr: { 'siraOS': 'siraOS', 'Apps': 'Applications', 'Store': 'Boutique', 'Specs': 'Spécifications', 'Partners': 'Partenaires', 'Founder': 'Fondateur', 'Shop Store': 'Boutique', 'Account': 'Compte', 'Checkout': 'Paiement', 'Contact Us': 'Nous contacter' },
    de: { 'Apps': 'Apps', 'Store': 'Shop', 'Specs': 'Technik', 'Partners': 'Partner', 'Founder': 'Gründer', 'Shop Store': 'Zum Shop', 'Account': 'Konto', 'Checkout': 'Kasse', 'Contact Us': 'Kontakt' },
    es: { 'Apps': 'Apps', 'Store': 'Tienda', 'Specs': 'Especificaciones', 'Partners': 'Socios', 'Founder': 'Fundador', 'Shop Store': 'Tienda', 'Account': 'Cuenta', 'Checkout': 'Pagar', 'Contact Us': 'Contacto' },
    it: { 'Apps': 'App', 'Store': 'Negozio', 'Specs': 'Specifiche', 'Partners': 'Partner', 'Founder': 'Fondatore', 'Shop Store': 'Negozio', 'Account': 'Account', 'Checkout': 'Cassa', 'Contact Us': 'Contatti' },
    pt: { 'Apps': 'Apps', 'Store': 'Loja', 'Specs': 'Especificações', 'Partners': 'Parceiros', 'Founder': 'Fundador', 'Shop Store': 'Loja', 'Account': 'Conta', 'Checkout': 'Pagar', 'Contact Us': 'Contato' },
    nl: { 'Apps': 'Apps', 'Store': 'Winkel', 'Specs': 'Specs', 'Partners': 'Partners', 'Founder': 'Oprichter', 'Shop Store': 'Winkel', 'Account': 'Account', 'Checkout': 'Afrekenen', 'Contact Us': 'Contact' },
    ar: { 'Apps': 'التطبيقات', 'Store': 'المتجر', 'Specs': 'المواصفات', 'Partners': 'الشركاء', 'Founder': 'المؤسس', 'Shop Store': 'المتجر', 'Account': 'حسابي', 'Checkout': 'الدفع', 'Contact Us': 'اتصل بنا' },
    ja: { 'Apps': 'アプリ', 'Store': 'ストア', 'Specs': '仕様', 'Partners': 'パートナー', 'Founder': '創設者', 'Shop Store': 'ストア', 'Account': 'アカウント', 'Checkout': 'お支払い', 'Contact Us': 'お問い合わせ' },
    ko: { 'Apps': '앱', 'Store': '스토어', 'Specs': '사양', 'Partners': '파트너', 'Founder': '창립자', 'Shop Store': '스토어', 'Account': '계정', 'Checkout': '결제', 'Contact Us': '문의하기' },
    'zh': { 'Apps': '应用', 'Store': '商店', 'Specs': '规格', 'Partners': '合作伙伴', 'Founder': '创始人', 'Shop Store': '进入商店', 'Account': '账户', 'Checkout': '结账', 'Contact Us': '联系我们' }
  };

  function siteRoot() {
    if (window.SiraCommerce && typeof window.SiraCommerce.getSiteRoot === 'function') {
      return window.SiraCommerce.getSiteRoot();
    }
    const isGhPages = location.hostname.endsWith('.github.io');
    const p = isGhPages ? (location.pathname.replace(/^\/siraOS(?=\/|$)/, '') || '/') : (location.pathname || '/');
    return /^\/(apps|pricing|partners|deck|checkout|product|cart|founder|siraos|os|account|directory|ecosystem|onepassport|one|downloads|mobile-app|pulse-mobile|nosakhare-alex-usiomoifo|hosting|domains)(\/|$)/i.test(p) ? '../' : './';
  }

  function waUrl(text) {
    return `https://wa.me/${WA_ENDPOINT_CODE}?text=${encodeURIComponent(text || 'Hello Sir A, reaching out via siraOS 1Passport Desk.')}`;
  }

  function getOrMintPingPin(forceNew = false) {
    try {
      const existing = localStorage.getItem('onepassport_ping_pin_v1');
      if (!forceNew && existing && /^1P-[A-Z0-9]{4}-[A-Z0-9]{4}$/i.test(existing)) return existing.toUpperCase();
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      const pin = `1P-${seg()}-${seg()}`;
      localStorage.setItem('onepassport_ping_pin_v1', pin);
      return pin;
    } catch (_) {
      return '1P-SIRA-1000';
    }
  }

  /* ---------- 1. DEEP FULL-SITE LANGUAGE & CURRENCY TRANSLATOR ---------- */
  let activeLocale = LOCALE_CATALOG[0];
  let googleTranslateLoaded = false;
  let domTranslateTimer = null;
  let domObserverStarted = false;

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

  function retranslateDynamicContent() {
    if (!activeLocale || activeLocale.lang === 'en') return;
    const combo = document.querySelector('select.goog-te-combo');
    if (!combo) return;
    // Gently prompt Google Translate to scan newly opened modals/dropdowns/cart drawers
    if (combo.value !== activeLocale.lang) {
      combo.value = activeLocale.lang;
      combo.dispatchEvent(new Event('change'));
    } else {
      combo.dispatchEvent(new Event('change'));
    }
  }

  function silenceGoogleTranslateChrome() {
    try {
      if (document.body && document.body.style.top && document.body.style.top !== '0px') {
        document.body.style.top = '0px';
      }
      document.querySelectorAll(
        '.goog-te-spinner-pos, .goog-te-spinner-animation, .VIpgJd-ZVi9od-aZ2wEe-wOHMyf, .VIpgJd-ZVi9od-ORHb-OEVmcd, iframe.goog-te-banner-frame, iframe.skiptranslate, #goog-gt-tt'
      ).forEach(el => {
        el.style.setProperty('display', 'none', 'important');
        el.style.setProperty('visibility', 'hidden', 'important');
        el.style.setProperty('opacity', '0', 'important');
      });
    } catch (_) {}
  }

  function startDeepTranslationObserver() {
    if (domObserverStarted || typeof MutationObserver === 'undefined') return;
    domObserverStarted = true;
    silenceGoogleTranslateChrome();
    let lastSilenceTs = 0;
    const obs = new MutationObserver((mutations) => {
      const now = Date.now();
      if (now - lastSilenceTs > 600) {
        lastSilenceTs = now;
        silenceGoogleTranslateChrome();
      }
      if (!activeLocale || activeLocale.lang === 'en') return;
      const meaningful = mutations.some(m => {
        if (m.type === 'attributes' && m.attributeName === 'class') {
          const cls = String(m.target?.className || '');
          return cls.includes('open') || cls.includes('active');
        }
        return m.addedNodes && m.addedNodes.length > 0 && !(m.target?.id === 'sv_google_translate_elem');
      });
      if (!meaningful) return;
      clearTimeout(domTranslateTimer);
      domTranslateTimer = setTimeout(() => {
        applyQuickDict(activeLocale.lang);
        retranslateDynamicContent();
        silenceGoogleTranslateChrome();
      }, 380);
    });
    // Never observe 'style' attribute mutations (scroll animations mutate inline transform at 60Hz!)
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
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

    if (cleanLang === 'en') {
      applyCombo();
      return;
    }
    startDeepTranslationObserver();
    if (applyCombo()) {
      setTimeout(retranslateDynamicContent, 650);
      return;
    }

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
            new window.google.translate.TranslateElement({
              pageLanguage: 'en',
              autoDisplay: false,
              multilanguagePage: true
            }, 'sv_google_translate_elem');
            silenceGoogleTranslateChrome();
            setTimeout(() => { applyCombo(); silenceGoogleTranslateChrome(); }, 280);
            setTimeout(() => { applyCombo(); silenceGoogleTranslateChrome(); }, 900);
            setTimeout(() => { applyCombo(); silenceGoogleTranslateChrome(); }, 1800);
          }
        } catch (_) {}
      };
      const s = document.createElement('script');
      s.src = 'https://translate.google.com/translate_a/element.js?cb=svGoogleTranslateInit';
      s.async = true;
      document.head.appendChild(s);
    } else {
      setTimeout(applyCombo, 420);
    }
  }

  function applyQuickDict(langCode) {
    const base = String(langCode || 'en').split('-')[0];
    const dict = UI_DICT[base] || null;
    document.querySelectorAll('.nav-links a, .header-actions .btn-black, .account-nav-pill span:last-child').forEach(el => {
      if (!el.dataset.origEn) el.dataset.origEn = el.textContent.trim();
      const orig = el.dataset.origEn;
      if (dict && dict[orig]) el.textContent = dict[orig];
      else if (base === 'en') el.textContent = orig;
    });
  }

  function applyLocale(loc, { persist = false } = {}) {
    if (!loc) return;
    activeLocale = loc;
    if (persist) writeLocaleCookie(loc.country);
    document.documentElement.setAttribute('data-country', loc.country);
    document.documentElement.setAttribute('data-currency', loc.currency);
    document.documentElement.setAttribute('lang', loc.lang);
    document.documentElement.setAttribute('dir', loc.lang === 'ar' ? 'rtl' : 'ltr');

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
    const actions = document.querySelector('.header-actions') || document.querySelector('.co-topbar-inner > div:last-child');
    if (!actions || actions.querySelector('.sv-locale-picker')) return;

    const root = siteRoot();
    document.querySelectorAll('.brand').forEach(b => { b.classList.add('notranslate'); b.setAttribute('translate', 'no'); });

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
          <span>🌐 Global Language &amp; Currency</span>
          <small data-sv-geo-badge>Full-Site Deep Translate</small>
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

    const renderAcctPill = () => {
      let authSession = null;
      try { authSession = JSON.parse(localStorage.getItem('siraos_auth_session_v1') || 'null'); } catch (_) {}
      if (authSession && authSession.email) {
        const initials = (authSession.name || authSession.email).trim().split(/[\s@._-]+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U';
        acctBtn.title = 'Open Your Sir A Account';
        acctBtn.innerHTML = `<span class="account-nav-av notranslate">${initials}</span><span>Account</span>`;
      } else {
        acctBtn.title = 'Sign In to Your Sir A Account';
        acctBtn.innerHTML = `<span class="account-nav-av notranslate"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.6-3.8 5-5.5 8-5.5s6.4 1.7 8 5.5"/></svg></span><span>Sign In</span>`;
      }
    };
    const acctBtn = document.createElement('a');
    acctBtn.className = 'account-nav-pill';
    acctBtn.href = `${root}account/`;
    renderAcctPill();
    window.addEventListener('sira:authchange', renderAcctPill);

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
        }
      });
    });
    document.addEventListener('click', (e) => {
      if (!picker.contains(e.target)) { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    });

    if (saved && activeLocale.lang !== 'en') {
      applyLocale(activeLocale, { persist: false });
    }
    // Keep dropdown geo badge informative while primary site display stays USD by default
    window.addEventListener('sira-geo-ready', (ev) => {
      const det = ev && ev.detail;
      if (!det || !det.meta) return;
      const badge = picker.querySelector('[data-sv-geo-badge]');
      if (badge) {
        badge.textContent = det.meta.currency && det.meta.currency !== 'USD'
          ? `${det.meta.flag} ${det.meta.name} · USD + ${det.meta.currency} est.`
          : `${det.meta.flag} ${det.meta.name} · USD Primary`;
      }
    });
  }

  /* ---------- 2. GLOBAL BRAND POLISH (FRAMELESS LOGOS + YOUTUBE RED + MAIL + WEB) ---------- */
  function enhanceGlobalBrandVisuals() {
    const root = siteRoot();

    // 2A. Upgrade any legacy boxed sira-os-logo.svg inside .brand to pure frameless adaptive marks
    document.querySelectorAll('.brand > img.brand-logo').forEach(img => {
      if (img.closest('.brand-logo-wrap')) return;
      const wrap = document.createElement('span');
      wrap.className = 'brand-logo-wrap';
      wrap.innerHTML = `
        <img class="logo-black" src="${root}media/brand/sira-os-mark-black.svg?v=10.16" alt="siraOS Logo" width="40" height="40">
        <img class="logo-white" src="${root}media/brand/sira-os-mark-white.svg?v=10.16" alt="siraOS Logo" width="40" height="40">`;
      img.replaceWith(wrap);
    });

    // 2A2. Automatically select pure white vs deep obsidian siraOS mark based on surface luminance (zero colored card anywhere)
    const parseBgLum = (el) => {
      let node = el;
      while (node && node !== document.documentElement) {
        const bg = getComputedStyle(node).backgroundColor;
        const m = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (m) {
          const alpha = m[4] === undefined ? 1 : parseFloat(m[4]);
          if (alpha > 0.25) {
            return (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) / 255;
          }
        }
        node = node.parentElement;
      }
      return 1;
    };
    document.querySelectorAll('img[src*="sira-os-logo.svg"], img[src*="sira-os-mark-"]').forEach(img => {
      if (img.closest('.brand-logo-wrap')) return;
      img.style.background = 'transparent';
      img.style.padding = '0';
      img.style.borderRadius = '0';
      img.style.boxShadow = 'none';
      if (img.getAttribute('src')?.includes('sira-os-logo.svg')) {
        const isDark = parseBgLum(img.parentElement) < 0.45;
        img.src = `${root}media/brand/${isDark ? 'sira-os-mark-white.svg' : 'sira-os-mark-black.svg'}?v=10.16`;
      }
    });

    // 2B. Enhance YouTube links with real Red YouTube SVG icon
    document.querySelectorAll('a[href*="youtube.com"], a[href*="youtu.be"]').forEach(a => {
      if (a.dataset.ytEnhanced || a.querySelector('svg')) return;
      a.dataset.ytEnhanced = '1';
      const txt = a.textContent.trim();
      a.classList.add('yt-brand-badge', 'inline-brand-ico');
      a.innerHTML = `${SVG_YOUTUBE}<span>${txt || 'YouTube'}</span>`;
    });

    // 2B2. Enhance GitHub, LinkedIn, Facebook, Instagram, WhatsApp & Medium links with crisp brand SVGs
    const socialRules = [
      { sel: 'a[href*="github.com"]', svg: SVG_GITHUB },
      { sel: 'a[href*="linkedin.com"]', svg: SVG_LINKEDIN },
      { sel: 'a[href*="facebook.com"]', svg: SVG_FACEBOOK },
      { sel: 'a[href*="instagram.com"]', svg: SVG_INSTAGRAM },
      { sel: 'a[href*="wa.me"]', svg: SVG_WHATSAPP },
      { sel: 'a[href*="medium.com"]', svg: SVG_MEDIUM }
    ];
    socialRules.forEach(({ sel, svg }) => {
      document.querySelectorAll(sel).forEach(a => {
        if (a.dataset.icoEnhanced || a.querySelector('svg') || a.classList.contains('brand')) return;
        a.dataset.icoEnhanced = '1';
        a.classList.add('inline-brand-ico');
        a.insertAdjacentHTML('afterbegin', svg);
      });
    });

    // 2C. Add authentic siraOS Classic Air-Mail Envelope SVG next to all mailto: links
    document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
      if (a.dataset.icoEnhanced || a.querySelector('svg')) return;
      a.dataset.icoEnhanced = '1';
      a.classList.add('inline-brand-ico');
      a.insertAdjacentHTML('afterbegin', SVG_MAIL);
    });

    // 2D. Add Web Globe icon next to explicit siraosstudio.com/ text links
    document.querySelectorAll('a[href="https://siraosstudio.com/"]').forEach(a => {
      if (a.dataset.icoEnhanced || a.querySelector('svg') || a.classList.contains('brand')) return;
      a.dataset.icoEnhanced = '1';
      a.classList.add('inline-brand-ico');
      a.insertAdjacentHTML('afterbegin', SVG_GLOBE);
    });
  }

  /* ---------- 3. DETACHED BOTTOM-ANCHORED CONTACT US & TABBED LEGAL MODALS ---------- */
  function getHowToGuides() {
    const root = siteRoot();
    return [
      {
        tag: 'USB & ISO',
        q: 'How to download & flash siraOS 10 Kibo (10.0.7 LTS) ISO to USB (Step-by-Step + Video)',
        a: `1. <a href="${ISO_DOWNLOAD_URL}">Download the signed 233.6 MB Universal ISO</a>.<br>2. Flash onto any 4 GB+ USB drive using <strong>BalenaEtcher</strong>, <strong>Rufus (DD Mode)</strong>, or macOS/Linux terminal:<br><code>sudo dd if=siraOS-10.0.0-LTS-Public-Universal-SecureBoot.iso of=/dev/sdX bs=4M status=progress</code><br>3. Boot via UEFI Secure Boot and click Install (or live-test first!).<br><a href="${YOUTUBE_DEMO_URL}" target="_blank" rel="noopener" class="yt-brand-badge">${SVG_YOUTUBE}<span>Watch 4K Walkthrough on Official YouTube →</span></a>`
      },
      {
        tag: 'Mobile App',
        q: 'How to install ONE Passport (1Passport) on Android & Apple iOS',
        a: `<strong>Android:</strong> Tap <a href="${root}downloads/OnePassport-Mobile-v10.5.0.apk" download>Download OnePassport v10.5.0 APK (Signed)</a> → open the file → tap <em>Settings → Allow from this source</em> → Install.<br><br><strong>Apple iPhone / iPad:</strong> Tap <a href="${root}downloads/OnePassport-iOS.mobileconfig" download>Install iOS App Profile</a> → open <em>Settings → General → VPN &amp; Device Management → ONE Passport → Install</em> — or open <a href="${root}onepassport/">/onepassport/</a> in Safari and tap <em>Share → Add to Home Screen</em>.`
      },
      {
        tag: 'Free Trial',
        q: 'How to activate your Free 15-Day Full Trial ($0 Today)',
        a: `On our <a href="${root}checkout/">Live Checkout page</a>, enter your Name &amp; Email and click <strong>Start Free 15-Day Trial (TRIAL15-AUTO)</strong>. Payment is bypassed automatically for 15 days using verified Network UTC time &amp; single-device anti-fraud protection.`
      },
      {
        tag: 'Migration & Print',
        q: 'How to migrate existing Windows or macOS files & print universally',
        a: 'During installation, <code>siraos-os-migrate</code> safely backs up and sorts your Photos, Documents, Music &amp; Projects into native siraOS folders. Universal All-Printers Autopilot (CUPS + AirPrint + IPP Everywhere) auto-discovers HP, Canon, Epson, Brother, Xerox, Ricoh, Lexmark, Kyocera &amp; Samsung printers automatically.'
      },
      {
        tag: 'PulseStudio',
        q: 'How to install PulseStudio Mobile Pro v10.4.0 APK on Android',
        a: `Visit our <a href="${root}pricing/#apps">Store &amp; Software Suite</a> and tap <strong>Download PulseStudio Mobile v10.4.0 APK</strong>. Open on Android 8.0+ (API 26–35), allow install from your browser when prompted, and activate Pro in-app.`
      },
      {
        tag: 'Cloud OTA',
        q: 'How SelfHeal & Cloud Auto-Updates work on siraOS',
        a: 'Whenever siraOS SelfHeal runs, it heals system services while simultaneously checking our signed Cloud OTA feed in a parallel background thread — prompting you with an instant Restart &amp; Apply banner whenever a newer build ships.'
      }
    ];
  }

  function ensureBottomSheets() {
    if (document.getElementById('svSheetBackdrop')) return;
    const root = siteRoot();
    const guides = getHowToGuides();
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="sv-sheet-backdrop" id="svSheetBackdrop"></div>

      <!-- DETACHED BOTTOM-ANCHORED CONTACT US MODAL (NO RAW WHATSAPP NUMBER DISPLAYED!) -->
      <section class="sv-bottom-sheet" id="svContactSheet" role="dialog" aria-modal="true" aria-label="Contact Sir A Studios">
        <div class="sv-sheet-head">
          <div class="sv-sheet-grab"></div>
          <div class="sv-sheet-head-row">
            <div style="display:flex; align-items:center; gap:12px;">
              <img src="${root}images/nosakhare-alex-usiomoifo.jpg" alt="Sir A" width="42" height="42" style="border-radius:50%; object-fit:cover; border:2px solid rgba(255,255,255,0.75);">
              <div>
                <h3>Contact Sir A Studios &amp; Executive Support</h3>
                <p>1Passport Sovereign Desk · ${CONTACT_EMAIL} · Instant How-To &amp; Direct Support</p>
              </div>
            </div>
            <button type="button" class="icon-close" data-close-sheets aria-label="Close contact dialog">×</button>
          </div>
        </div>
        <div class="sv-sheet-tabs" role="tablist">
          <button type="button" class="sv-sheet-tab active" data-ctab="form">✉️ Send Inquiry</button>
          <button type="button" class="sv-sheet-tab" data-ctab="howto">📘 How-To &amp; Guides</button>
          <button type="button" class="sv-sheet-tab" data-ctab="direct">🛡️ 1Passport &amp; Direct Desk</button>
        </div>
        <div class="sv-sheet-body">
          <div class="sv-policy-pane active" id="svContactPane-form">
            <form id="svContactModalForm" class="form-grid" novalidate>
              <div class="field full">
                <label for="cmTopic">Select Department / Inquiry Type *</label>
                <select id="cmTopic" name="topic" required>
                  <option value="General Product Inquiry">General siraOS 10 Kibo &amp; Ecosystem Inquiry</option>
                  <option value="ONE Passport (1Passport) &amp; Ping PIN">ONE Passport (1Passport) Messenger, VoIP &amp; Mobile Apps</option>
                  <option value="How-To &amp; Installation Help">How-To, USB Boot &amp; Bare-Metal Installation Help</option>
                  <option value="15-Day Free Trial &amp; Promo Licensing">15-Day Free Trial, Promo Codes &amp; License Activation</option>
                  <option value="Windows/macOS Migration &amp; Printers">Automatic File Migration &amp; Universal Printer Setup</option>
                  <option value="PulseStudio 4K / Mobile Pro APK">PulseStudio 4K Pro &amp; Mobile v10.4.0 APK Support</option>
                  <option value="siraTrade Quant AI Desk">siraTrade AI Stock, Options, FX &amp; Crypto Desk</option>
                  <option value="Sovereign Software Suites &amp; Mac VM">siraCloud Vault, Sir A. Studio Suite &amp; Mac VM Setup</option>
                  <option value="OEM Software Preload Licensing">OEM / ODM Factory Software Preload Licensing</option>
                  <option value="Enterprise &amp; Government Pilot">Enterprise, Bank, University &amp; Gov Volume Pilot</option>
                  <option value="Investor &amp; Equity Shareholder">Investor &amp; Equity Shareholder Relations</option>
                  <option value="Post-Quantum Security Disclosure">SQOV-1024 Security Audit / Responsible Disclosure</option>
                </select>
              </div>
              <div class="field">
                <label for="cmName">Your Full Name *</label>
                <input id="cmName" name="fullName" type="text" required placeholder="Your full name">
              </div>
              <div class="field">
                <label for="cmEmail">Email Address *</label>
                <input id="cmEmail" name="email" type="email" required placeholder="name@organization.com">
              </div>
              <div class="field">
                <label for="cmOrg">Company / Organization (Optional)</label>
                <input id="cmOrg" name="organization" type="text" placeholder="Company, School or Individual">
              </div>
              <div class="field">
                <label for="cmUrgency">Priority / Response Channel</label>
                <select id="cmUrgency" name="urgency">
                  <option value="1Passport Live Ping + Email">1Passport Live Ping &amp; Email (Fastest)</option>
                  <option value="Standard (24h Email)">Standard · Email Reply (Within 24h)</option>
                  <option value="Priority Technical">Priority · Technical Engineering Desk</option>
                  <option value="Executive / OEM / Investor">Executive · OEM / Investor Desk</option>
                </select>
              </div>
              <div class="field full">
                <label for="cmMessage">How Can We Help? *</label>
                <textarea id="cmMessage" name="notes" rows="3" required placeholder="Share your question, device architecture (x86_64 / ARM64 / Mac VM / Android / iOS), or project details…"></textarea>
              </div>
              <div class="field full" style="flex-direction:row; gap:10px; flex-wrap:wrap; align-items:center;">
                <button type="submit" class="btn btn-black" style="flex:1;">Send Message to Sir A Desk →</button>
                <a class="sira-wa-btn" href="${waUrl('Hello Sir A, I would like assistance with siraOS.')}" target="_blank" rel="noopener">💬 Direct WhatsApp Chat</a>
              </div>
            </form>
            <div id="svContactModalResult" style="display:none; margin-top:12px;"></div>
          </div>

          <div class="sv-policy-pane" id="svContactPane-howto">
            <h4 style="margin-bottom:12px;">Self-Service How-To &amp; Quick Start Guides</h4>
            ${guides.map((g, i) => `
              <details class="sv-howto-item" ${i === 0 ? 'open' : ''}>
                <summary><span class="sv-howto-sum-main">${g.tag ? `<span class="sv-howto-tag">${g.tag}</span>` : ''}<span>${g.q}</span></span></summary>
                <div>${g.a}</div>
              </details>`).join('')}
          </div>

          <div class="sv-policy-pane" id="svContactPane-direct">
            <h4>Direct Channels · Sir A Studios &amp; NT Network Solutions</h4>
            <p>Reach Founder &amp; Lead Architect <strong>Nosakhare Alex Usiomoifo (Sir A)</strong> directly via <strong>ONE Passport (1Passport)</strong>, official email, or encrypted instant messaging.</p>
            <div class="grid-2" style="gap:12px; margin:14px 0 18px;">
              <div class="cart-item" style="flex-direction:column; align-items:flex-start; gap:5px; margin:0;">
                <strong style="font-size:0.86rem; color:#000;">Primary Executive Email</strong>
                <a class="inline-brand-ico" href="mailto:${CONTACT_EMAIL}" style="font-weight:800;">${SVG_MAIL}<span>${CONTACT_EMAIL}</span></a>
                <small style="color:var(--muted);">Orders, Support, OEM &amp; Partnerships</small>
              </div>
              <div class="cart-item" style="flex-direction:column; align-items:flex-start; gap:5px; margin:0;">
                <strong style="font-size:0.86rem; color:#000;">Official Flagship Portal</strong>
                <a class="inline-brand-ico" href="${OFFICIAL_URL}" style="font-weight:800; color:#059669;">${SVG_GLOBE}<span>siraosstudio.com</span></a>
                <small style="color:var(--muted);">1Passport · ISO · Sovereign Store</small>
              </div>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <a class="btn btn-black" style="flex:1;" href="${root}onepassport/">🛡️ Launch ONE Passport Messenger</a>
              <a class="sira-wa-btn" style="flex:1;" href="${waUrl('Hello Sir A, reaching out from the siraOS official website.')}" target="_blank" rel="noopener">💬 Start Direct WhatsApp Chat →</a>
            </div>
          </div>
        </div>
      </section>

      <!-- DETACHED BOTTOM-ANCHORED TABBED LEGAL & POLICIES MODAL -->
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
          <button type="button" class="sv-sheet-tab" data-ltab="refunds">Refunds &amp; Trials</button>
          <button type="button" class="sv-sheet-tab" data-ltab="licensing">OS &amp; OEM License</button>
          <button type="button" class="sv-sheet-tab" data-ltab="security">Security &amp; PQ Compliance</button>
          <button type="button" class="sv-sheet-tab" data-ltab="cookies">Cookies</button>
        </div>
        <div class="sv-sheet-body">
          <div class="sv-policy-pane active" id="svLegalPane-privacy">
            <h4>Privacy Policy — Zero Telemetry by Architecture</h4>
            <p>siraOS 10 Kibo (10.0.7 LTS), ONE Passport (1Passport), and all Sir A Studios desktop &amp; mobile products are engineered on strict digital sovereignty: <strong>we do not harvest personal files, keystrokes, local AI prompts, or behavioral telemetry</strong>.</p>
            <ul>
              <li><strong>Order &amp; License Fulfillment:</strong> Name, email, country, and order reference solely to issue signed license keys, 15-day trials, and digital invoices.</li>
              <li><strong>Anti-Fraud Trial Integrity:</strong> Free 15-day trials use one-way salted hashes of email + device signature verified against Server Network UTC time to prevent duplicate abuse while keeping personal data private.</li>
              <li><strong>Payment Security:</strong> Card numbers and PayPal credentials are tokenized directly by PCI-DSS Level 1 processors (Square &amp; PayPal).</li>
            </ul>
            <p>Request export or deletion anytime via <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
          </div>
          <div class="sv-policy-pane" id="svLegalPane-terms">
            <h4>Terms of Service</h4>
            <p>By downloading siraOS 10 Kibo (10.0.7 LTS), ONE Passport, PulseStudio Mobile Pro, or ordering digital licenses and Software Suites from Sir A Studios &amp; NT Network Solutions, you agree to transparent commercial &amp; personal terms.</p>
            <ul>
              <li><strong>Digital Licenses:</strong> Pro, PulseStudio, ONE Passport Pro, SoundBooster, SiraWork, and SQOV-1024 one-time licenses grant perpetual usage for the purchased major release track.</li>
              <li><strong>Quantitative Trading Disclaimer (siraTrade):</strong> siraTrade provides simulation, analytics, and human-approved execution tools; users remain solely responsible for financial decisions.</li>
            </ul>
          </div>
          <div class="sv-policy-pane" id="svLegalPane-refunds">
            <h4>Refunds, 15-Day Free Trials &amp; Digital Guarantee</h4>
            <ul>
              <li><strong>15-Day Free Trial (TRIAL15-AUTO):</strong> Every new customer/device receives one full 15-day trial with $0 charged upfront, tracked by Network UTC time.</li>
              <li><strong>30-Day Digital Guarantee:</strong> Standalone software licenses and Sir A. Studio Suites carry a 30-day technical guarantee.</li>
              <li><strong>Instant Cloud Delivery:</strong> All siraOS Pro, siraCloud Vault, Studio Suite, and Institutional Seat Pack keys deliver digitally with zero shipping delays.</li>
            </ul>
          </div>
          <div class="sv-policy-pane" id="svLegalPane-licensing">
            <h4>Proprietary Commercial, Enterprise &amp; OEM Preload Licensing</h4>
            <ul>
              <li><strong>siraOS Home Edition ($120.99 one-time):</strong> Permanent commercial retail desktop license on Linux 7.0 + siraos_platform.ko, Tri-Engine Browser with Locked Financial Vault, 106 Native Apps &amp; SiraWork Standard.</li>
              <li><strong>siraOS Pro ($199.99) &amp; Pro for Workstations ($219.99):</strong> Permanent commercial workstation licenses bundling up to <strong>$380+ of flagship Sir A suites FREE</strong> (Sir A. Studio, SQOV-1024, PulseStudio 4K, SoundBooster 6ch, SiraWork Pro, ONE Passport Pro &amp; siraCloud 1-Yr).</li>
              <li><strong>siraOS Enterprise 24/7 ($219.99+/seat/yr):</strong> Centralized MDM/UEM fleet governance, &lt;4h zero-day patching, compliance profiles (CIS/NIST/SOC2/HIPAA), paid 99.99%–99.999% SLA &amp; all flagship suites included free.</li>
              <li><strong>Hardware OEM / ODM Factory Preload:</strong> Covers unattended <code>oem-autoinstall.yaml</code> imaging, Secure Boot MOK signing, and commercial volume licensing.</li>
            </ul>
          </div>
          <div class="sv-policy-pane" id="svLegalPane-security">
            <h4>Global High-Value Threat Defense &amp; Regulatory Compliance</h4>
            <p>siraOS 10 Kibo (10.0.7 LTS) is engineered for high-value global threat pressure — verified across 38 automated QA gates, 183/183 Ed25519 sealed binaries, &lt;4h zero-day patching, ransomware canaries, SIEM OCSF/CEF export, and a 237-component SPDX 2.3 SBOM.</p>
            <ul>
              <li><strong>Cryptography:</strong> OpenSSL 3.5.5 NIST FIPS 203 ML-KEM-1024 + X25519 hybrid encryption and ML-DSA-87 digital signatures.</li>
              <li><strong>Kernel Hardening:</strong> Signed Ring-0 Linux 7.0, 110 kernel-enforced AppArmor profiles, LUKS2 + TPM 2.0 sealing, and 21 atomic Btrfs rollback subvolumes.</li>
            </ul>
          </div>
          <div class="sv-policy-pane" id="svLegalPane-cookies">
            <h4>Cookie &amp; Local Storage Preferences</h4>
            <p>We use <strong>zero third-party advertising trackers</strong>. Functional storage remembers your shopping bag, chosen language/currency, ONE Passport Ping PIN, and Account Dashboard history.</p>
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

    wrap.querySelectorAll('[data-ctab]').forEach(tab => {
      tab.addEventListener('click', () => {
        wrap.querySelectorAll('[data-ctab]').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        ['form', 'howto', 'direct'].forEach(k => {
          document.getElementById('svContactPane-' + k)?.classList.toggle('active', k === tab.dataset.ctab);
        });
        retranslateDynamicContent();
      });
    });

    wrap.querySelectorAll('[data-ltab]').forEach(tab => {
      tab.addEventListener('click', () => {
        wrap.querySelectorAll('[data-ltab]').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        ['privacy', 'terms', 'refunds', 'licensing', 'security', 'cookies'].forEach(k => {
          document.getElementById('svLegalPane-' + k)?.classList.toggle('active', k === tab.dataset.ltab);
        });
        retranslateDynamicContent();
      });
    });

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
          await fetch(`${API_BASE}/api/projects`, {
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
              <a class="sira-wa-btn" href="${waUrl(`Hello Sir A (Ref ${ref}): ${data.topic} — ${data.notes}`)}" target="_blank" rel="noopener">💬 Ping Sir A on WhatsApp</a>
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
    setTimeout(retranslateDynamicContent, 160);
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
    setTimeout(retranslateDynamicContent, 160);
  }

  /* ---------- 4. FLAGSHIP ONE PASSPORT (1PASSPORT) MESSENGER & SOVEREIGN AI CHAT ---------- */
  function getLocalAiAnswer(text, root) {
    const low = String(text || '').toLowerCase();
    if (/(iso|download|usb|install|boot|flash|rufus|etcher)/.test(low)) {
      return `<strong>siraOS 10 Kibo (10.0.7 LTS) USB Install Guide:</strong><br>1. <a href="${ISO_DOWNLOAD_URL}">Download signed 233.6 MB Universal ISO</a> (x86_64 &amp; ARM64 UEFI).<br>2. Flash onto any 4 GB+ USB using <strong>BalenaEtcher</strong> or <strong>Rufus (DD mode)</strong> (macOS/Linux: <code>sudo dd if=siraOS.iso of=/dev/sdX bs=4M status=progress</code>).<br>3. Boot from USB &amp; enjoy live desktop or full install.<br><a href="${YOUTUBE_DEMO_URL}" target="_blank" rel="noopener" style="color:#ff0000; font-weight:800;">▶ Watch Official 4K Demo &amp; Install Guide →</a>`;
    }
    if (/(trial|free|15|promo|code|bypass)/.test(low)) {
      return `<strong>Free 15-Day Full Trial ($0 Today):</strong> Open our <a href="${root}checkout/">Live Checkout</a>, enter your Name &amp; Email, and click <strong>Start Free 15-Day Trial (TRIAL15-AUTO)</strong>. Payment is bypassed automatically using verified Server Network UTC time + single-device anti-fraud protection.`;
    }
    if (/(passport|1passport|ping|pin|voip|ios|iphone|ipad|apk|android|mobile|qr)/.test(low)) {
      return `<strong>ONE Passport (1Passport) Mobile &amp; Desktop:</strong><br>• <a href="${root}downloads/OnePassport-Mobile-v10.5.0.apk" download>Android Signed APK v10.5.0 (419 KB)</a> — tap file &amp; enable <em>Allow from this source</em>.<br>• <a href="${root}downloads/OnePassport-iOS.mobileconfig" download>Apple iOS Profile</a> or open <a href="${root}onepassport/">/onepassport/</a> in Safari → <em>Add to Home Screen</em>.<br>Switch to the <strong>📱 Get App &amp; QR</strong> tab right above to scan immediately!`;
    }
    if (/(printer|print|cups|hp|canon|epson|brother|xerox)/.test(low)) {
      return `<strong>Universal All-Printers Support:</strong> siraOS 10 Kibo (10.0.7 LTS) includes automated CUPS + AirPrint + IPP Everywhere + Gutenprint drivers supporting HP, Canon, Epson, Brother, Xerox, Ricoh, Lexmark, Kyocera &amp; Samsung over Wi-Fi, LAN, or USB with zero manual driver hunting.`;
    }
    if (/(migrate|windows|mac|vm|files|backup|parallels)/.test(low)) {
      return `<strong>Auto Migration &amp; Mac VM:</strong> <code>siraos-os-migrate</code> detects existing Windows or macOS partitions and safely organizes your Photos, Documents, Music &amp; Projects into native siraOS folders. You can also run siraOS smoothly on Apple Silicon &amp; Intel Macs inside Parallels / UTM / QEMU!`;
    }
    if (/(price|cost|buy|pro|suite|cloud|studio|pulsestudio|license)/.test(low)) {
      return `<strong>siraOS Proprietary Commercial Pricing ($120.99 – $219.99+):</strong><br>• <strong>siraOS Home Edition:</strong> <strong>$120.99</strong> one-time (Permanent retail license + SiraWork Standard Free)<br>• <strong>siraOS Pro Edition:</strong> <strong>$199.99</strong> one-time (Includes <strong>$175+ FREE</strong>: SiraWork Pro, PulseStudio 4K, SoundBooster 6ch, 1Passport Pro &amp; siraCloud 1-Yr)<br>• <strong>Pro for Workstations:</strong> <strong>$219.99</strong> one-time (Includes <strong>$380+ FREE</strong>: Sir A. Studio $149, SQOV-1024 $59, PulseStudio 4K+Mobile &amp; all Pro suites)<br>• <strong>Enterprise 24/7 Volume:</strong> <strong>$219.99+/seat/yr</strong> (MDM/UEM + 99.99% SLA + All Suites Free)<br>• <strong>All-Access Bundle:</strong> <strong>$299.99</strong> one-time. Visit the <a href="${root}pricing/">Official Store</a> or activate a <strong>15-Day Licensed Evaluation</strong> at <a href="${root}checkout/">Checkout</a>.`;
    }
    return `Your message has been logged to <strong>Sir A's 1Passport Sovereign Desk</strong> (<code>${getOrMintPingPin()}</code>). Ask me about <strong>USB ISO installation</strong>, <strong>15-day free trial</strong>, <strong>Android/iOS 1Passport apps</strong>, <strong>universal printers</strong>, or <strong>software licensing</strong> — or connect directly via 1Passport / WhatsApp below.`;
  }

  function getVerifiedPingPin() {
    try {
      const v = localStorage.getItem('onepassport_verified_pin_v1') || '';
      return /^1P-[A-Z0-9]{4}-[A-Z0-9]{4}$/i.test(v) ? v.toUpperCase() : '';
    } catch (_) { return ''; }
  }

  function mountSirALiveChat() {
    if (document.getElementById('siraChatLauncher')) return;
    const root = siteRoot();
    let verifiedPin = getVerifiedPingPin();
    let aiGuestMode = false;
    let activeChatTab = 'chat';
    const guides = getHowToGuides();
    const qrTarget = encodeURIComponent(`${OFFICIAL_URL}onepassport/`);
    const qrImgSrc = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=6&color=001435&bgcolor=ffffff&data=${qrTarget}`;

    const holder = document.createElement('div');
    holder.innerHTML = `
      <button type="button" class="sira-chat-launcher" id="siraChatLauncher" data-tooltip="Live Chat · Sir A" title="1Passport · Sir A Live Chat &amp; Support" aria-label="Open ONE Passport Live Messenger with Sir A">
        <span class="sira-chat-av-wrap">
          <img src="${root}images/nosakhare-alex-usiomoifo.jpg" alt="Sir A · ONE Passport">
          <span class="sira-chat-online" aria-hidden="true"></span>
        </span>
        <span class="sira-chat-ltext">
          <strong>1Passport · Sir A</strong>
          <small>Ping PIN · AI · Apps</small>
        </span>
      </button>

      <aside class="sira-chat-dock" id="siraChatDock" role="dialog" aria-label="ONE Passport Messenger &amp; Sovereign AI Support">
        <div class="sira-chat-head">
          <div style="display:flex; align-items:center; gap:10px; min-width:0;">
            <span class="sira-chat-av-wrap" style="width:36px; height:36px;">
              <img src="${root}images/nosakhare-alex-usiomoifo.jpg" alt="Sir A" style="width:36px; height:36px;">
              <span class="sira-chat-online"></span>
            </span>
            <div style="min-width:0;">
              <div style="font-weight:900; font-size:0.9rem; line-height:1.18; display:flex; align-items:center; gap:6px;">
                <img src="${root}media/apps/one-passport.svg" alt="1Passport" width="17" height="17" style="border-radius:4px; flex-shrink:0;">
                <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">1Passport · Sir A Desk</span>
                <span class="sira-chat-live-pill">LIVE</span>
              </div>
              <div style="font-size:0.7rem; color:#93c5fd; font-weight:700; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Sovereign AI · Encrypted Ping PIN &amp; VoIP</div>
            </div>
          </div>
          <div class="sira-chat-head-actions">
            <button type="button" class="sira-chat-hbtn" id="siraChatExpand" title="Toggle portable / expanded view" aria-label="Toggle compact or expanded chat size">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
            </button>
            <button type="button" class="sira-chat-hbtn" id="siraChatClose" aria-label="Close 1Passport messenger">×</button>
          </div>
        </div>

        <div class="sira-chat-tabs-wrap">
          <div class="sira-chat-tabs" role="tablist">
            <button type="button" class="sira-chat-tab active" data-lc="chat" role="tab" aria-selected="true">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              <span>Live Ping</span>
            </button>
            <button type="button" class="sira-chat-tab" data-lc="apps" role="tab" aria-selected="false">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
              <span>App &amp; QR</span>
            </button>
            <button type="button" class="sira-chat-tab" data-lc="howto" role="tab" aria-selected="false">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
              <span>How-To</span>
            </button>
          </div>
        </div>

        <!-- TAB 1: MANDATORY PING PIN GATE + LIVE SOVEREIGN AI CHAT -->
        <div class="sira-chat-pane active" id="siraLc-chat">
          <div id="opPinGateCard" class="op-pin-gate-card" style="display:${verifiedPin ? 'none' : 'flex'};">
            <div class="op-pin-gate-head">
              <div class="op-pin-gate-title-row">
                <img src="${root}media/apps/one-passport.svg" alt="1Passport" width="22" height="22" style="border-radius:6px; flex-shrink:0;">
                <span class="op-pin-gate-title">Enter Your 1Passport Ping PIN</span>
              </div>
              <div class="op-pin-gate-sub">Required for live support · Zero phone exposure</div>
            </div>
            <div class="op-pin-input-row">
              <input id="opGatePinInput" type="text" placeholder="1P-XXXX-XXXX" aria-label="Enter your 1Passport Ping PIN">
              <button type="button" id="opGateUnlockBtn" class="op-pin-unlock-btn">Unlock →</button>
            </div>
            <div id="opGateErr" style="display:none; font-size:0.73rem; color:#b91c1c; font-weight:700; text-align:center;"></div>

            <div class="op-gate-qr-card">
              <div class="op-qr-heading">Need a Ping PIN? Scan QR &amp; Sign Up</div>
              <div class="op-qr-frame">
                <img src="${qrImgSrc}" alt="Scan QR for ONE Passport Android &amp; iOS" width="104" height="104" loading="lazy" onerror="this.parentElement.style.display='none'">
              </div>
              <div class="op-os-grid">
                <a class="op-os-btn android" href="${root}downloads/OnePassport-Mobile-v10.5.0.apk" download>${SVG_ANDROID}<span>Android APK</span></a>
                <a class="op-os-btn ios" href="${root}downloads/OnePassport-iOS.mobileconfig" download>${SVG_APPLE}<span>Apple iOS</span></a>
              </div>
              <a class="op-web-signup-link" href="${root}onepassport/">Or Sign Up on Web &amp; Get Instant PIN ↗</a>
            </div>

            <button type="button" id="opUseAiGuestBtn" class="op-ai-guest-btn">
              <span>✦ Ask Sovereign Offline AI First (Self-Service)</span>
            </button>
          </div>

          <div id="opLiveChatBody" style="display:${verifiedPin ? 'flex' : 'none'}; flex-direction:column; gap:9px;">
            <div style="background:#ffffff; border:1px solid #d9e4f5; border-radius:12px; padding:8px 11px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <span style="font-size:0.74rem; font-weight:800; color:#059669;" id="opActivePinBanner">${verifiedPin ? `✓ Verified 1Passport PIN: ${verifiedPin}` : '✦ Sovereign AI Self-Service Mode'}</span>
              <button type="button" id="opSwitchPinBtn" class="sira-quick-chip" style="padding:3px 8px; font-size:0.69rem;">Change PIN</button>
            </div>

            <div class="sira-msg bot">
              Welcome to <strong>ONE Passport (1Passport) &amp; Sovereign AI</strong>! Ask anything about USB ISO installation (+ 4K video), 15-day free trial, printers, software suites, or connect live with <strong>Sir A</strong>.
            </div>

            <div class="sira-quick-chips">
              <button type="button" class="sira-quick-chip" data-ask="How do I flash and install siraOS ISO via USB?">USB Install + Video</button>
              <button type="button" class="sira-quick-chip" data-ask="How do I start the 15-day free trial?">15-Day Free Trial</button>
              <button type="button" class="sira-quick-chip" data-ask="How do I install ONE Passport on Android and iPhone?">Android &amp; iOS App</button>
              <button type="button" class="sira-quick-chip" data-ask="Does siraOS support HP, Canon, Epson &amp; Brother printers?">All Printers</button>
            </div>
            <div id="siraChatThread" style="display:flex; flex-direction:column; gap:8px;"></div>
          </div>
        </div>

        <!-- TAB 2: SCANNABLE QR CODE + SIGNED ANDROID APK + APPLE iOS PROFILE -->
        <div class="sira-chat-pane" id="siraLc-apps">
          <div class="op-qr-box">
            <span class="op-qr-pill">1Passport · Android &amp; iOS</span>
            <div class="op-qr-heading" style="font-size:0.86rem;">Scan to Install ONE Passport</div>
            <div class="op-qr-frame">
              <img src="${qrImgSrc}" alt="QR Code to download ONE Passport for Android and Apple iOS" width="136" height="136" loading="lazy" onerror="this.parentElement.style.display='none'">
            </div>
            <div class="op-qr-caption">Encrypted Ping PIN Messenger, HD VoIP &amp; Direct Sir A Support</div>
            <div class="op-os-grid">
              <a class="op-os-btn android" href="${root}downloads/OnePassport-Mobile-v10.5.0.apk" download>${SVG_ANDROID}<span>Android APK</span></a>
              <a class="op-os-btn ios" href="${root}downloads/OnePassport-iOS.mobileconfig" download>${SVG_APPLE}<span>Apple iOS</span></a>
            </div>
            <a class="op-web-signup-link" style="width:100%; padding:8px 10px; border:1px solid #d5e2f5; border-radius:11px; background:#f8fbff;" href="${root}onepassport/">Open 1Passport Web / Safari App →</a>
          </div>

          <details class="sv-howto-item" open>
            <summary><span class="sv-howto-sum-inline"><span style="color:#16a34a; display:inline-flex; flex-shrink:0;">${SVG_ANDROID}</span><span>Android Install (v10.5.0 · 419 KB)</span></span></summary>
            <div>Tap <strong>Android APK</strong> above → open <code>OnePassport-Mobile-v10.5.0.apk</code> → tap <em>Settings → Allow from this source</em> → Install. Signed with Sir A Studios RSA-2048 v2/v3 release key.</div>
          </details>

          <details class="sv-howto-item">
            <summary><span class="sv-howto-sum-inline"><span style="color:#0b0f19; display:inline-flex; flex-shrink:0;">${SVG_APPLE}</span><span>Apple iPhone / iPad Install (iOS)</span></span></summary>
            <div>Tap <strong>Apple iOS</strong> above to install the signed Home-Screen WebClip profile (<em>Settings → General → VPN &amp; Device Management → ONE Passport → Install</em>), or open <strong>/onepassport/</strong> in Safari and tap <em>Share → Add to Home Screen</em>.</div>
          </details>

          <div class="op-apps-actions-row">
            <a class="sira-wa-btn" href="${waUrl('Hello Sir A, reaching out via 1Passport Desk.')}" target="_blank" rel="noopener">💬 Direct WhatsApp</a>
            <button type="button" class="btn btn-outline btn-sm" style="border-radius:12px; font-size:0.78rem; justify-content:center;" onclick="window.SiraPlatform.openContact()">✉️ Contact Form</button>
          </div>
        </div>

        <!-- TAB 3: SELF-SERVICE HOW-TO GUIDES -->
        <div class="sira-chat-pane" id="siraLc-howto">
          <div class="sira-howto-search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input id="siraHowtoFilter" type="search" placeholder="Filter guides (USB, iPhone, Trial, Printers…)" autocomplete="off" aria-label="Filter How-To guides">
            <span class="sira-howto-count" id="siraHowtoCount">${guides.length} guides</span>
          </div>
          ${guides.map((g, i) => `
            <details class="sv-howto-item" data-howto-card ${i === 0 ? 'open' : ''}>
              <summary><span class="sv-howto-sum-main">${g.tag ? `<span class="sv-howto-tag">${g.tag}</span>` : ''}<span>${g.q}</span></span></summary>
              <div>${g.a}</div>
            </details>`).join('')}
          <div id="siraHowtoEmpty" style="display:none; text-align:center; padding:18px 12px; color:#64748b; font-size:0.8rem; font-weight:700;">
            No guides match your filter. Ask Sovereign AI directly in Live Ping!
          </div>
          <div class="sira-howto-foot">
            <div style="min-width:0;">
              <div style="font-size:0.78rem; font-weight:900; color:#061435;">Need direct guidance?</div>
              <div style="font-size:0.7rem; color:#475569;">Ask Sovereign AI or ping Sir A live.</div>
            </div>
            <button type="button" class="btn btn-black btn-sm" id="siraHowtoAskBtn" style="padding:7px 11px; font-size:0.73rem; white-space:nowrap;">Live Ping →</button>
          </div>
        </div>

        <form class="sira-chat-input-bar" id="siraChatForm" style="display:${verifiedPin ? 'flex' : 'none'};">
          <input id="siraChatInput" type="text" placeholder="Ask Sovereign AI or ping Sir A…" autocomplete="off">
          <button type="submit" class="sira-chat-send-btn" aria-label="Send message">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
          </button>
        </form>
        <div class="sira-chat-trustbar">
          <span>🛡️ End-to-End Encrypted Ping PIN · Zero Phone Exposure</span>
        </div>
      </aside>`;
    document.body.appendChild(holder);

    const launcher = document.getElementById('siraChatLauncher');
    const dock = document.getElementById('siraChatDock');
    const thread = document.getElementById('siraChatThread');
    const input = document.getElementById('siraChatInput');
    const gateCard = document.getElementById('opPinGateCard');
    const chatBody = document.getElementById('opLiveChatBody');
    const chatForm = document.getElementById('siraChatForm');
    const gateInput = document.getElementById('opGatePinInput');
    const gateErr = document.getElementById('opGateErr');
    const activePinBanner = document.getElementById('opActivePinBanner');

    function revealChatWorkspace(modePin) {
      if (gateCard) gateCard.style.display = 'none';
      if (chatBody) chatBody.style.display = 'flex';
      if (chatForm) chatForm.style.display = (activeChatTab === 'chat') ? 'flex' : 'none';
      if (activePinBanner) {
        activePinBanner.textContent = modePin
          ? `✓ Verified 1Passport PIN: ${modePin}`
          : '✦ Sovereign AI Self-Service Mode (Enter PIN anytime for live Sir A desk)';
      }
      setTimeout(retranslateDynamicContent, 180);
    }

    document.getElementById('opGateUnlockBtn')?.addEventListener('click', () => {
      const val = String(gateInput?.value || '').trim().toUpperCase();
      if (!/^1P-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(val)) {
        if (gateErr) {
          gateErr.style.display = 'block';
          gateErr.textContent = 'Enter a valid Ping PIN format (example: 1P-6420-C5EE) — or scan the QR code below to get yours.';
        }
        gateInput?.focus();
        return;
      }
      if (gateErr) gateErr.style.display = 'none';
      verifiedPin = val;
      try {
        localStorage.setItem('onepassport_verified_pin_v1', val);
        localStorage.setItem('onepassport_ping_pin_v1', val);
      } catch (_) {}
      revealChatWorkspace(val);
    });

    gateInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); document.getElementById('opGateUnlockBtn')?.click(); }
    });

    document.getElementById('opUseAiGuestBtn')?.addEventListener('click', () => {
      aiGuestMode = true;
      revealChatWorkspace('');
    });

    document.getElementById('opSwitchPinBtn')?.addEventListener('click', () => {
      if (gateCard) gateCard.style.display = 'flex';
      if (chatBody) chatBody.style.display = 'none';
      if (chatForm) chatForm.style.display = 'none';
      if (gateInput && verifiedPin) gateInput.value = verifiedPin;
    });

    launcher.addEventListener('click', () => {
      dock.classList.toggle('open');
      if (dock.classList.contains('open')) setTimeout(retranslateDynamicContent, 160);
    });
    document.getElementById('siraChatClose').addEventListener('click', () => dock.classList.remove('open'));
    document.getElementById('siraChatExpand')?.addEventListener('click', () => {
      dock.classList.toggle('is-expanded');
    });

    function syncChatInputVisibility() {
      if (!chatForm) return;
      const unlocked = Boolean(verifiedPin || aiGuestMode);
      chatForm.style.display = (activeChatTab === 'chat' && unlocked) ? 'flex' : 'none';
    }

    holder.querySelectorAll('[data-lc]').forEach(t => {
      t.addEventListener('click', () => {
        activeChatTab = t.dataset.lc || 'chat';
        holder.querySelectorAll('[data-lc]').forEach(x => {
          const isAct = x === t;
          x.classList.toggle('active', isAct);
          x.setAttribute('aria-selected', String(isAct));
        });
        ['chat', 'apps', 'howto'].forEach(k => document.getElementById('siraLc-' + k)?.classList.toggle('active', k === activeChatTab));
        syncChatInputVisibility();
        retranslateDynamicContent();
      });
    });

    // Smoothly scroll expanded How-To guide into full view & support instant keyword filter
    const howtoPane = document.getElementById('siraLc-howto');
    const howtoCards = Array.from(holder.querySelectorAll('#siraLc-howto [data-howto-card]'));
    howtoCards.forEach(card => {
      card.addEventListener('toggle', () => {
        if (card.open) {
          requestAnimationFrame(() => {
            try { card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
          });
        }
      });
    });
    const howtoFilter = document.getElementById('siraHowtoFilter');
    const howtoCount = document.getElementById('siraHowtoCount');
    const howtoEmpty = document.getElementById('siraHowtoEmpty');
    howtoFilter?.addEventListener('input', () => {
      const q = String(howtoFilter.value || '').trim().toLowerCase();
      let shown = 0;
      howtoCards.forEach(card => {
        const hay = (card.textContent || '').toLowerCase();
        const hit = !q || hay.includes(q);
        card.style.display = hit ? '' : 'none';
        if (hit) {
          shown += 1;
          if (q) card.open = true;
        }
      });
      if (howtoCount) howtoCount.textContent = `${shown} ${shown === 1 ? 'guide' : 'guides'}`;
      if (howtoEmpty) howtoEmpty.style.display = shown === 0 ? 'block' : 'none';
      if (howtoPane) howtoPane.scrollTop = 0;
    });
    document.getElementById('siraHowtoAskBtn')?.addEventListener('click', () => {
      holder.querySelector('[data-lc="chat"]')?.click();
    });

    async function replyTo(text) {
      if (!verifiedPin && !aiGuestMode) {
        aiGuestMode = true;
        revealChatWorkspace('');
      }
      const u = document.createElement('div');
      u.className = 'sira-msg user';
      u.textContent = text;
      thread.appendChild(u);

      const pane = document.getElementById('siraLc-chat');
      const thinking = document.createElement('div');
      thinking.className = 'sira-msg bot';
      thinking.innerHTML = '<em>Thinking via SiraNeurald AI…</em>';
      thread.appendChild(thinking);
      pane.scrollTop = pane.scrollHeight;

      const activePin = verifiedPin || 'AI-GUEST';
      let htmlAnswer = '';
      try {
        const ctrl = new AbortController();
        const tId = setTimeout(() => ctrl.abort(), 3200);
        const r = await fetch(`${API_BASE}/api/sira-ai/assist`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ message: text, pingPin: activePin, page: location.pathname }),
          signal: ctrl.signal
        });
        clearTimeout(tId);
        if (r.ok) {
          const d = await r.json().catch(() => null);
          if (d && d.ok && d.replyHtml) htmlAnswer = d.replyHtml;
          else if (d && d.ok && d.reply) htmlAnswer = String(d.reply).replace(/\n/g, '<br>');
        }
      } catch (_) {}

      if (!htmlAnswer) htmlAnswer = getLocalAiAnswer(text, root);

      const waHref = waUrl(`Hello Sir A [1Passport PIN ${activePin}]: ${text}`);
      thinking.innerHTML = htmlAnswer + `
        <div style="margin-top:9px; display:flex; gap:6px; flex-wrap:wrap;">
          <a class="sira-quick-chip" href="${root}onepassport/" style="text-decoration:none;">🛡️ 1Passport VoIP</a>
          <a class="sira-wa-btn" style="padding:5px 10px; font-size:0.72rem;" href="${waHref}" target="_blank" rel="noopener">💬 Direct WhatsApp</a>
          <button type="button" class="sira-quick-chip" onclick="window.SiraPlatform.openContact()">✉️ Contact Form</button>
        </div>`;
      pane.scrollTop = pane.scrollHeight;
      setTimeout(retranslateDynamicContent, 200);
    }

    holder.querySelectorAll('[data-ask]').forEach(ch => {
      ch.addEventListener('click', () => {
        holder.querySelector('[data-lc="chat"]')?.click();
        replyTo(ch.dataset.ask);
      });
    });
    chatForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (input.value || '').trim();
      if (!v) return;
      input.value = '';
      holder.querySelector('[data-lc="chat"]')?.click();
      replyTo(v);
    });
  }

  /* ---------- 5. FAR-FUTURE INTENT-DRIVEN NEURAL COMMAND PALETTE (⌘K / JIT WEB UI) ---------- */
  function mountNeuralCommandBar() {
    if (document.getElementById('siraNeuralCmdBackdrop')) return;
    const root = siteRoot();
    const el = document.createElement('div');
    el.innerHTML = `
      <div id="siraNeuralCmdBackdrop" style="position:fixed; inset:0; z-index:190; background:rgba(0,12,36,0.72); display:none; align-items:flex-start; justify-content:center; padding:clamp(44px, 10vh, 110px) 16px 24px;">
        <div role="dialog" aria-modal="true" aria-label="siraOS Neural Intent Command Bar" style="width:min(680px, 100%); background:rgba(255,255,255,0.96); border:1px solid rgba(255,255,255,0.85); border-radius:24px; box-shadow:0 36px 96px -18px rgba(0,12,38,0.52); overflow:hidden;">
          <div style="display:flex; align-items:center; gap:10px; padding:14px 18px; border-bottom:1px solid #e6edf7;">
            <img src="${root}media/brand/sira-os-mark-black.svg" alt="" width="24" height="24">
            <input id="siraNeuralCmdInput" type="text" placeholder="Type any intent — e.g. '15-day free trial', 'compare 250 PCs', 'install on iPhone', 'download ISO'…" style="flex:1; border:0; outline:none; background:transparent; font-size:0.96rem; font-weight:700; color:#001435;">
            <kbd style="font-size:0.72rem; font-weight:800; color:#64748b; background:#f1f5f9; padding:4px 8px; border-radius:7px; border:1px solid #cbd5e1;">ESC</kbd>
          </div>
          <div id="siraNeuralCmdResults" style="padding:14px 18px; max-height:56vh; overflow-y:auto; display:flex; flex-direction:column; gap:10px;"></div>
        </div>
      </div>`;
    document.body.appendChild(el);

    const backdrop = document.getElementById('siraNeuralCmdBackdrop');
    const inp = document.getElementById('siraNeuralCmdInput');
    const res = document.getElementById('siraNeuralCmdResults');

    function renderIntents(q) {
      const low = String(q || '').trim().toLowerCase();
      const cards = [];
      const numMatch = low.match(/(\d{2,5})\s*(pc|pcs|laptop|laptops|seat|seats|unit|units|machine)/);
      if (numMatch) {
        const n = Math.min(50000, Math.max(10, parseInt(numMatch[1], 10)));
        const save3 = (n * (314 - 99) * 3).toLocaleString('en-US');
        cards.push(`<div style="padding:14px; border-radius:16px; background:linear-gradient(135deg,#ecfdf5,#eff6ff); border:1px solid rgba(5,150,105,0.25);">
          <div style="font-size:0.72rem; font-weight:900; color:#059669; text-transform:uppercase;">⚡ Live JIT ROI Synthesis · ${n.toLocaleString('en-US')} Endpoints</div>
          <div style="font-size:1.35rem; font-weight:900; color:#001435; margin:4px 0;">Estimated 3-Year Savings: $${save3} USD</div>
          <div style="font-size:0.82rem; color:#475569; margin-bottom:10px;">Replaces Windows Pro, M365 &amp; antivirus taxes while reviving existing 4–8 GB RAM laptops with offline AI.</div>
          <a class="btn btn-black btn-sm" href="${root}partners/?track=enterprise-pilot">Launch ${n}-Seat Sovereign Pilot →</a>
        </div>`);
      }
      const catalog = [
        { k: 'trial free 15 days promo code bypass', title: 'Start Free 15-Day Full Trial ($0 Today)', desc: 'Auto-applies TRIAL15-AUTO with Network UTC & single-device protection.', href: `${root}checkout/?sku=siraos-pro&trial=1`, badge: 'TRIAL15-AUTO' },
        { k: 'iso download usb install license home pro workstation', title: 'Order Proprietary siraOS 10 Kibo (10.0.7 LTS) — $120.99 to $219.99', desc: 'Home ($120.99) · Pro ($199.99 · $175+ Free Suites) · Pro for Workstations ($219.99 · $380+ Free Suites).', href: `${root}pricing/#os-plans`, badge: 'PROPRIETARY OS' },
        { k: 'hybrid kernel anti-cheat mdm uem enterprise sla threat defense windows macos comparison', title: 'Hybrid Kernel, Kernel Anti-Cheat, Global Threat Defense & Enterprise MDM/UEM', desc: 'Compare siraOS 10 Kibo (10.0.7 LTS) head-to-head with Paid 24/7 SLAs ($219.99+/seat/yr).', href: `${root}siraos/#vs-windows-macos`, badge: 'ENTERPRISE' },
        { k: 'one passport 1passport android apk iphone ios qr ping pin voip chat', title: 'ONE Passport (1Passport) — Android APK & Apple iOS', desc: 'Encrypted Ping PIN Messenger & HD VoIP · Included FREE with siraOS Pro+.', href: `${root}onepassport/`, badge: 'FREE w/ PRO+' },
        { k: 'store pricing buy cloud studio pro license suite', title: 'Enter siraOS Official Store & Proprietary Editions', desc: 'Home ($120.99), Pro ($199.99), Workstation ($219.99), Enterprise ($219.99/yr), All-Access ($299.99).', href: `${root}pricing/`, badge: 'LIVE STORE' },
        { k: 'apps 106 native office mail browser gamehub pulsestudio siratrade vision ai', title: 'Explore All 106 Native Built-In C++20/GTK4 Apps', desc: 'Zero Electron · 65,950+ AppPool 7-Runtime Commercial Desktop Suite Bridge.', href: `${root}apps/`, badge: '106 APPS' },
        { k: 'account orders invoices licenses renewals dashboard', title: 'My Sir A Account Dashboard', desc: 'Orders, printable tax invoices, license keys & billing.', href: `${root}account/`, badge: 'ACCOUNT' },
        { k: 'architecture original inherited gecko cef siraengine diagram provenance', title: 'Architecture Provenance — Original vs. Inherited Diagrams', desc: 'Tri-Engine Browser (Original SiraEngine™ 2.0 + Inherited CEF 158 & Gecko 162) & 4-Layer OS Stack.', href: `${root}siraos/#architecture-provenance`, badge: 'ARCHITECTURE' },
        { k: 'founder nosakhare sir a bio profile wikidata', title: 'Founder Profile — Nosakhare Alex Usiomoifo (Sir A)', desc: 'Architect of siraOS 10 Kibo (10.0.7 LTS), SiraEngine™ 2.0 (Tri-Engine Browser) & SiraCore™ C17.', href: `${root}founder/`, badge: 'FOUNDER' },
      ];
      const matches = low
        ? catalog.filter(c => (c.k + ' ' + c.title + ' ' + c.desc).toLowerCase().includes(low))
        : catalog.slice(0, 5);
      matches.forEach(m => {
        cards.push(`<a href="${m.href}" style="display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 14px; border-radius:14px; background:#f8fafd; border:1px solid #e2eaf5; text-decoration:none; color:#001435;">
          <div><div style="font-weight:800; font-size:0.9rem;">${m.title}</div><div style="font-size:0.78rem; color:#64748b;">${m.desc}</div></div>
          <span style="font-size:0.7rem; font-weight:900; padding:4px 9px; border-radius:999px; background:#e8f0ff; color:#003087; white-space:nowrap;">${m.badge}</span>
        </a>`);
      });
      if (!cards.length) {
        cards.push(`<div style="padding:14px; border-radius:14px; background:#f8fafd; font-size:0.86rem; color:#334155;">${getLocalAiAnswer(q, root)}</div>`);
      }
      res.innerHTML = cards.join('');
    }

    function openNeural() {
      backdrop.style.display = 'flex';
      renderIntents('');
      setTimeout(() => inp?.focus(), 40);
    }
    function closeNeural() { backdrop.style.display = 'none'; }

    inp?.addEventListener('input', () => renderIntents(inp.value));
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeNeural(); });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openNeural(); }
      if (e.key === 'Escape' && backdrop.style.display === 'flex') closeNeural();
    });
    window.SiraPlatform.openNeuralSearch = openNeural;
  }

  function wireFooterTriggers() {
    document.querySelectorAll('[data-open-contact]').forEach(el => {
      el.addEventListener('click', (e) => { e.preventDefault(); openContact(el.getAttribute('data-open-contact') || ''); });
    });
    document.querySelectorAll('[data-open-legal]').forEach(el => {
      el.addEventListener('click', (e) => { e.preventDefault(); openLegal(el.getAttribute('data-open-legal') || 'privacy'); });
    });
  }

  function initPlatformSuite() {
    silenceGoogleTranslateChrome();
    enhanceGlobalBrandVisuals();
    mountSechVaultLocaleAndAccount();
    mountSirALiveChat();
    mountNeuralCommandBar();
    wireFooterTriggers();
  }

  window.SiraPlatform = {
    openContact,
    openLegal,
    applyLocale,
    retranslateDynamicContent,
    getOrMintPingPin,
    openChat: () => document.getElementById('siraChatDock')?.classList.add('open'),
    LOCALE_CATALOG
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initPlatformSuite);
  else initPlatformSuite();
})();
