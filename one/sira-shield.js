/*!
 * Sir A Sovereign Anti-Clone, Anti-Copy & Domain-Lock Shield v1.0
 * Intellectual Property of Sir A Studios & NT Network Solutions (Nosakhare Alex Usiomoifo)
 * Unauthorized copying, mirroring, framing, offline archiving, or counterfeiting is strictly prohibited.
 */
(function () {
  'use strict';
  if (window.__SIRA_SHIELD__ && window.__SIRA_SHIELD__.v === '1.0') return;

  var _K = 90;
  function _d(s) {
    try {
      var raw = atob(s), out = '';
      for (var i = 0; i < raw.length; i++) out += String.fromCharCode(raw.charCodeAt(i) ^ _K);
      return out;
    } catch (e) { return ''; }
  }
  function _dl(arr) {
    var r = [];
    for (var i = 0; i < arr.length; i++) r.push(_d(arr[i]));
    return r;
  }

  var _H = _dl(["PjMpOTUzNC4oOz4/dD0zLjIvOHQzNQ==", "LzQzKy8/PyM/OT80Lig/Ni4+dDk1Nw==", "LS0tdC80MysvPz8jPzk/NC4oPzYuPnQ5NTc=", "LzQzKy8/PyM/OTYzNDM5Ni4+dDk1Nw==", "LS0tdC80MysvPz8jPzk2MzQzOTYuPnQ5NTc=", "LzQzKy8/PyM/OT80Lig/dDk1Nw==", "LS0tdC80MysvPz8jPzk/NC4oP3Q5NTc=", "Nz8+KDM5LDMpMzU0dDk1Nw==", "LS0tdDc/PigzOSwzKTM1NHQ5NTc=", "KDUjOzY/Iz8yNSkqMy47NnQ5NTc=", "LS0tdCg1Izs2PyM/MjUpKjMuOzZ0OTU3", "KTMoOzUpdDk1Nw==", "LS0tdCkzKDs1KXQ5NTc=", "NTQ/KjspKSo1KC50Oyoq", "LS0tdDU0Pyo7KSkqNSgudDsqKg==", "NTQ/dCkzKDs1KXQ5NTc="]);
  var _S = _dl(["dC80MysvPz8jPzk/NC4oPzYuPnQ5NTc=", "dC80MysvPz8jPzk2MzQzOTYuPnQ5NTc=", "dC80MysvPz8jPzk/NC4oP3Q5NTc=", "dDc/PigzOSwzKTM1NHQ5NTc=", "dCg1Izs2PyM/MjUpKjMuOzZ0OTU3", "dCkzKDs1KXQ5NTc=", "dDU0Pyo7KSkqNSgudDsqKg=="]);
  var _NH = _dl(["NjU5OzYyNSku", "a2htdGp0anRr"]);
  var _NS = _dl(["dC80MysvPz8jP3Q2NTk7Ng==", "dDc/PigzOSwzKTM1NHQ2NTk7Ng==", "dCg1Izs2PyM/dDY1OTs2", "dDU0Pyo7KSkqNSgudDY1OTs2"]);
  var _RU = _dl(["Mi4uKDs5MQ==", "KTMuPykvOTE/KA==", "LT84OTUqMz8o", "OSM1Lj8x", "NTw8NjM0P3o/Iio2NSg/KA==", "Lj82Pyo1KC4=", "LT84IDMq", "LT0/LnU=", "KTkoOyoj", "ODY7OTEtMz41LQ==", "LT84KD87Kj8o", "LT84KS4oMyoqPyg=", "Kjs9Pz0oOzg4Pyg=", "Pzc7MzYpMyoyNTQ=", "KTMuPyk0Oz09Pyg=", "LT84LTI7OTE/KA==", "LT84ODs0PjMu", "LT84KTsvPT8o", "LT84KTMuP3orLz8pLj8o", "Ijs2PjU0"]);
  var _OFFICIAL = _d("Mi4uKilgdXU+Myk5NTM0Lig7Pj90PTMuMi84dDM1dSkzKDsVCXU=");
  var _OWNER = _d("CTMoeht6CS4vPjM1KXp8ehQOehQ/Li01KDF6CTU2Ly4zNTQperjaznoUNSk7MTI7KD96GzY/InoPKTM1NzUzPDU=");

  var loc = window.location || {};
  var proto = String(loc.protocol || '').toLowerCase();
  var host = String(loc.hostname || '').toLowerCase();
  var path = String(loc.pathname || '');
  var ua = String((navigator && navigator.userAgent) || '').toLowerCase();

  function _isNativeApp() {
    return !!(
      window.Capacitor ||
      window.OneAndroid ||
      window.UniqueEyeBridge ||
      window.MedricVisionBridge ||
      window.RoyalEyeBridge ||
      (window.webkit && window.webkit.messageHandlers && (window.webkit.messageHandlers.siraOS || window.webkit.messageHandlers.capacitor)) ||
      /;\s*wv\)|capacitor|siraos-app|visionai-app/i.test(ua)
    );
  }

  function _hostAllowed(h) {
    if (!h) return false;
    for (var i = 0; i < _H.length; i++) {
      if (h === _H[i]) {
        if (h === _H[0] && path && !/^\/siraos(\/|$)/i.test(path)) return false;
        return true;
      }
    }
    for (var j = 0; j < _S.length; j++) {
      if (h.length > _S[j].length && h.slice(-_S[j].length) === _S[j]) return true;
    }
    if (_isNativeApp()) {
      for (var k = 0; k < _NH.length; k++) if (h === _NH[k]) return true;
      for (var m = 0; m < _NS.length; m++) if (h.slice(-_NS[m].length) === _NS[m]) return true;
    }
    return false;
  }

  function _detectViolation() {
    if (proto !== 'https:' && proto !== 'http:') {
      if (!(_isNativeApp() && (proto === 'capacitor:' || proto === 'ionic:'))) {
        return 'OFFLINE_ARCHIVE_PROTOCOL (' + (proto || 'unknown') + ')';
      }
    }
    if (!_hostAllowed(host)) {
      return 'UNAUTHORIZED_DOMAIN (' + (host || proto || 'local-clone') + ')';
    }
    for (var i = 0; i < _RU.length; i++) {
      if (_RU[i] && ua.indexOf(_RU[i]) !== -1) return 'AUTOMATED_SITE_CLONER_UA';
    }
    try {
      if (window.self !== window.top) {
        var framedUnsafe = false;
        try {
          var topHost = String(window.top.location.hostname || '').toLowerCase();
          if (!_hostAllowed(topHost)) framedUnsafe = true;
        } catch (e) {
          framedUnsafe = true;
        }
        if (framedUnsafe) return 'UNAUTHORIZED_CROSS_ORIGIN_IFRAME';
      }
    } catch (e) {}
    return '';
  }

  function _detectSavedCloneDOM() {
    try {
      if (document.querySelector('meta[name="savepage-url"],meta[name="savepage-title"],[data-savepage-href],[data-savepage-src],html[data-singlefile],html.sf-root')) {
        return 'SAVED_CLONE_SIGNATURE';
      }
      var docEl = document.documentElement;
      if (docEl && typeof document.createNodeIterator === 'function') {
        var it = document.createNodeIterator(docEl, NodeFilter.SHOW_COMMENT);
        var n, checked = 0;
        while ((n = it.nextNode()) && checked < 18) {
          checked++;
          var v = String(n.nodeValue || '').toLowerCase();
          if (v.indexOf('saved from url=') !== -1 || v.indexOf('mirrored from ') !== -1 || v.indexOf('httrack website copier') !== -1 || v.indexOf('page saved with singlefile') !== -1) {
            return 'OFFLINE_MIRROR_COMMENT';
          }
        }
      }
    } catch (e) {}
    return '';
  }

  var _lockActive = false;
  function _engageLockdown(reason) {
    if (_lockActive) return;
    _lockActive = true;
    var refId = 'SIRA-IP-' + Math.abs((host + reason).split('').reduce(function (a, c) { return ((a << 5) - a + c.charCodeAt(0)) | 0; }, 7)).toString(36).toUpperCase();

    function _paintLock() {
      try {
        var vids = document.querySelectorAll('video,audio');
        for (var i = 0; i < vids.length; i++) { try { vids[i].pause(); vids[i].src = ''; } catch (e) {} }
      } catch (e) {}

      var html = ''
        + '<div id="siraSovereignLock" style="position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:24px;background:radial-gradient(circle at 18% 12%,#0d2b6b 0%,#050d20 55%,#020611 100%);color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,Inter,Segoe UI,Roboto,sans-serif;text-align:center;overflow:auto;">'
        + '  <div style="width:min(560px,100%);background:rgba(10,20,42,0.92);border:1.5px solid rgba(56,189,248,0.42);border-radius:26px;padding:34px 28px;box-shadow:0 32px 84px rgba(0,0,0,0.72);">'
        + '    <div style="display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(239,68,68,0.16);border:1px solid rgba(248,113,113,0.45);color:#fecaca;font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:18px;">&#x1F6E1; Anti-Counterfeit Lockdown Active</div>'
        + '    <h1 style="margin:0 0 12px;font-size:clamp(22px,4.8vw,30px);font-weight:900;letter-spacing:-0.02em;color:#ffffff;">Unauthorized Copy or Mirror Blocked</h1>'
        + '    <p style="margin:0 0 18px;font-size:14.5px;line-height:1.65;color:#cbd5e1;">This web application is cryptographically origin-locked and protected intellectual property of <strong style="color:#ffffff;">' + _OWNER + '</strong>. Offline downloads, clones, unauthorized mirrors, and cross-origin framing are strictly prohibited.</p>'
        + '    <div style="background:rgba(15,23,42,0.85);border:1px solid rgba(148,163,184,0.22);border-radius:14px;padding:12px 14px;margin-bottom:22px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;color:#7dd3fc;word-break:break-word;">'
        + '      TRIGGER: ' + reason + '<br>INCIDENT ID: ' + refId
        + '    </div>'
        + '    <a href="' + _OFFICIAL + '" rel="noopener" style="display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 24px;border-radius:999px;background:linear-gradient(135deg,#0052ff,#0ea5e9);color:#ffffff;font-weight:800;font-size:14px;text-decoration:none;box-shadow:0 12px 28px rgba(0,82,255,0.45);">Visit Official Verified Website &rarr;</a>'
        + '  </div>'
        + '</div>';

      if (document.body) {
        document.body.innerHTML = html;
        document.body.style.cssText = 'margin:0;padding:0;overflow:hidden;background:#020611;';
      } else if (document.documentElement) {
        var b = document.createElement('body');
        b.style.cssText = 'margin:0;padding:0;overflow:hidden;background:#020611;';
        b.innerHTML = html;
        document.documentElement.appendChild(b);
      }
    }

    if (document.body) {
      _paintLock();
    } else {
      document.addEventListener('DOMContentLoaded', _paintLock, { once: true });
    }

    function _ensureLock() {
      var el = document.getElementById('siraSovereignLock');
      if (!el || el.style.display === 'none' || el.style.visibility === 'hidden' || el.style.opacity === '0') {
        _paintLock();
      }
    }
    try {
      var mo = new MutationObserver(_ensureLock);
      if (document.documentElement) mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
    } catch (e) {}
    setInterval(_ensureLock, 800);
  }

  var initialViolation = _detectViolation();
  if (initialViolation) {
    _engageLockdown(initialViolation);
    return;
  }

  function _isEditable(t) {
    if (!t || t.nodeType !== 1) return false;
    var tag = (t.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'OPTION') return true;
    if (t.isContentEditable) return true;
    if (t.closest && t.closest('input,textarea,select,[contenteditable="true"],[data-allow-copy],.allow-copy')) return true;
    return false;
  }

  var _toastTimer = 0, _lastToast = 0;
  function _notify(msg) {
    var now = Date.now();
    if (now - _lastToast < 1600) return;
    _lastToast = now;
    if (!document.body) return;
    var el = document.getElementById('siraShieldToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'siraShieldToast';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%) translateY(-14px);z-index:2147483000;max-width:calc(100% - 28px);padding:10px 18px;border-radius:999px;background:rgba(6,17,43,0.94);color:#ffffff;border:1px solid rgba(56,189,248,0.45);box-shadow:0 16px 40px rgba(2,8,23,0.42);font-family:-apple-system,BlinkMacSystemFont,Inter,Segoe UI,sans-serif;font-size:12.5px;font-weight:700;letter-spacing:0.01em;opacity:0;pointer-events:none;transition:opacity 0.2s ease,transform 0.22s ease;text-align:center;';
      document.body.appendChild(el);
    }
    el.textContent = msg || 'Sir A Sovereign Shield — Copying, saving, or duplicating this site is prohibited.';
    el.style.opacity = '1';
    el.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(function () {
      if (el) {
        el.style.opacity = '0';
        el.style.transform = 'translateX(-50%) translateY(-14px)';
      }
    }, 2500);
  }

  function _injectShieldCSS() {
    if (document.getElementById('siraShieldStyle')) return;
    var st = document.createElement('style');
    st.id = 'siraShieldStyle';
    st.textContent = ''
      + 'body{-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none;-webkit-touch-callout:none;}'
      + 'input,textarea,select,[contenteditable="true"],[data-allow-copy],.allow-copy{-webkit-user-select:text!important;-moz-user-select:text!important;-ms-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important;}'
      + 'img,video,svg,picture{-webkit-user-drag:none;user-drag:none;}'
      + '@media print{html:not(.sira-print-authorized) body > *:not(#siraPrintGuard){display:none!important;}'
      + 'html:not(.sira-print-authorized) body::after{content:"PROTECTED CONTENT — \u00A9 Sir A Studios & NT Network Solutions. Unauthorized printing or duplication is prohibited. Use official Receipt/Invoice Print buttons where provided.";display:block;padding:48px 24px;font:700 16px/1.6 -apple-system,Inter,sans-serif;color:#0f172a;text-align:center;}}';
    (document.head || document.documentElement).appendChild(st);
  }
  _injectShieldCSS();

  try {
    var _origPrint = window.print;
    if (typeof _origPrint === 'function') {
      window.print = function () {
        document.documentElement.classList.add('sira-print-authorized');
        try {
          return _origPrint.apply(window, arguments);
        } finally {
          setTimeout(function () {
            document.documentElement.classList.remove('sira-print-authorized');
          }, 1200);
        }
      };
      window.addEventListener('afterprint', function () {
        document.documentElement.classList.remove('sira-print-authorized');
      });
    }
  } catch (e) {}

  document.addEventListener('contextmenu', function (e) {
    if (_isEditable(e.target)) return;
    e.preventDefault();
    _notify('Protected by Sir A Sovereign Shield — Right-click & content extraction disabled.');
  }, true);

  document.addEventListener('dragstart', function (e) {
    if (_isEditable(e.target)) return;
    e.preventDefault();
  }, true);

  document.addEventListener('selectstart', function (e) {
    if (_isEditable(e.target)) return;
    e.preventDefault();
  }, true);

  document.addEventListener('copy', function (e) {
    if (_isEditable(e.target)) return;
    e.preventDefault();
    if (e.clipboardData) {
      e.clipboardData.setData('text/plain', '\u00A9 ' + _OWNER + ' — Unauthorized copying or duplication prohibited. Official site: ' + loc.href);
    }
    _notify('Protected by Sir A Sovereign Shield — Copying site content is prohibited.');
  }, true);

  document.addEventListener('cut', function (e) {
    if (_isEditable(e.target)) return;
    e.preventDefault();
  }, true);

  document.addEventListener('keydown', function (e) {
    var k = String(e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    var shift = e.shiftKey;
    var alt = e.altKey;
    var editable = _isEditable(e.target);

    if (e.keyCode === 123 || k === 'f12') {
      e.preventDefault();
      e.stopPropagation();
      _notify('Sir A Sovereign Shield — Source inspection is disabled.');
      return false;
    }
    if ((mod && shift && (k === 'i' || k === 'j' || k === 'c' || k === 'k')) ||
        (e.metaKey && alt && (k === 'i' || k === 'j' || k === 'c' || k === 'u'))) {
      e.preventDefault();
      e.stopPropagation();
      _notify('Sir A Sovereign Shield — Developer inspection shortcut disabled.');
      return false;
    }
    if (mod && !alt && (k === 's' || k === 'u' || k === 'p')) {
      e.preventDefault();
      e.stopPropagation();
      _notify(k === 'p'
        ? 'Sir A Sovereign Shield — Use official Receipt/Invoice Print buttons where provided.'
        : 'Sir A Sovereign Shield — Saving or viewing page source is prohibited.');
      return false;
    }
    if (mod && !alt && !editable && (k === 'a' || k === 'c' || k === 'x')) {
      e.preventDefault();
      e.stopPropagation();
      _notify('Sir A Sovereign Shield — Copying site content is prohibited.');
      return false;
    }
  }, true);

  function _hardenMedia(root) {
    try {
      var nodes = (root || document).querySelectorAll('video,audio');
      for (var i = 0; i < nodes.length; i++) {
        var m = nodes[i];
        if (!m.getAttribute('controlsList')) m.setAttribute('controlsList', 'nodownload noplaybackrate');
        if (m.tagName === 'VIDEO') {
          m.disablePictureInPicture = true;
          m.setAttribute('disablepictureinpicture', '');
        }
      }
    } catch (e) {}
  }

  function _onReady() {
    var domViolation = _detectSavedCloneDOM();
    if (domViolation) {
      _engageLockdown(domViolation);
      return;
    }
    _hardenMedia(document);

    try {
      document.documentElement.setAttribute('data-sira-shield', 'active-1.0');
      document.documentElement.setAttribute('data-sira-ip', _OWNER);
      var wm = document.createElement('span');
      wm.setAttribute('aria-hidden', 'true');
      wm.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;pointer-events:none;opacity:0;';
      wm.textContent = '\u200B\u200C\u200D' + _OWNER + ' · Verified Origin: ' + host + '\u200D\u200C\u200B';
      if (document.body) document.body.appendChild(wm);
    } catch (e) {}

    try {
      var mo = new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          if (muts[i].addedNodes && muts[i].addedNodes.length) {
            _hardenMedia(document);
            break;
          }
        }
      });
      if (document.body) mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}

    try {
      console.log(
        '%cSTOP! PROTECTED INTELLECTUAL PROPERTY',
        'color:#ffffff;background:#dc2626;font-size:16px;font-weight:900;padding:6px 12px;border-radius:6px;'
      );
      console.log(
        '%cThis website & source architecture are protected by Sir A Sovereign Shield (' + _OWNER + '). Unauthorized copying, cloning, scraping, or counterfeiting is prohibited.',
        'color:#0ea5e9;font-size:12px;font-weight:700;'
      );
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _onReady, { once: true });
  } else {
    _onReady();
  }

  try {
    Object.defineProperty(window, '__SIRA_SHIELD__', {
      value: Object.freeze({ v: '1.0', owner: _OWNER, origin: host, active: true }),
      writable: false,
      configurable: false
    });
  } catch (e) {}
})();
