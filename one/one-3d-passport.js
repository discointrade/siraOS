/* ============================================================================
 * ONE 3D Assets & Environment Math Engine — website/one-3d-passport.js
 *
 * Delivers physically grounded 3D interactive surfaces across ONE Passport:
 *  1. 3D Holographic Sovereign Passport Card:
 *     - Frame-rate-independent exponential spring damping: alpha = 1 - exp(-k*dt)
 *     - Analytical surface normal n_hat(theta_x, theta_y)
 *     - Blinn-Phong half-vector specular: max(0, n_hat . h_hat)^48
 *     - Schlick Fresnel rim factor: F0 + (1 - F0)*(1 - max(0, n_hat . v_hat))^5
 *     - Thin-film optical path iridescence + front/MRZ back flip
 *  2. 3D Global Sovereign PIN & SOS Corridor Globe:
 *     - HiDPI Canvas (DPR <= 2.5) + ResizeObserver
 *     - Spherical-to-Cartesian projection p(lat, lon) + orthogonal Rx*Ry camera
 *     - Back-face culling (z_cam > 0), analytical Lambertian + Fresnel limb glow
 *     - Great-circle geodesic slerp(p0, p1, t) arcs with altitude lift 4*t*(1-t)
 *     - WCAG 2.2.2 Pause/Play control (no aria-pressed on toggling label),
 *       prefers-reduced-motion static lit default, IntersectionObserver &
 *       visibilitychange zero-idle pause.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.ONE_3D_PASSPORT) return;

  var DEG = Math.PI / 180;
  var TWO_PI = Math.PI * 2;

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function prefersReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }

  function norm3(x, y, z) {
    var m = Math.hypot(x, y, z) || 1;
    return [x / m, y / m, z / m];
  }

  function dot3(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  /* Spherical (lat, lon in degrees) -> unit Cartesian [x, y, z] */
  function latLonToVec3(latDeg, lonDeg) {
    var phi = latDeg * DEG;
    var lam = lonDeg * DEG;
    var cp = Math.cos(phi);
    return [cp * Math.sin(lam), Math.sin(phi), cp * Math.cos(lam)];
  }

  /* Orthogonal camera rotation R = Rx(pitch) * Ry(yaw) */
  function rotateCam(p, yaw, pitch) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw);
    var x1 = p[0] * cy + p[2] * sy;
    var y1 = p[1];
    var z1 = -p[0] * sy + p[2] * cy;
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    return [
      x1,
      y1 * cp - z1 * sp,
      y1 * sp + z1 * cp
    ];
  }

  /* Great-circle spherical linear interpolation with parabolic altitude lift */
  function slerp3(p0, p1, t, liftMax) {
    var d = clamp(dot3(p0, p1), -1, 1);
    var omega = Math.acos(d);
    var x, y, z;
    if (omega < 1e-4) {
      x = p0[0] + (p1[0] - p0[0]) * t;
      y = p0[1] + (p1[1] - p0[1]) * t;
      z = p0[2] + (p1[2] - p0[2]) * t;
      var n = norm3(x, y, z);
      x = n[0]; y = n[1]; z = n[2];
    } else {
      var so = Math.sin(omega);
      var w0 = Math.sin((1 - t) * omega) / so;
      var w1 = Math.sin(t * omega) / so;
      x = w0 * p0[0] + w1 * p1[0];
      y = w0 * p0[1] + w1 * p1[1];
      z = w0 * p0[2] + w1 * p1[2];
    }
    var alt = 1 + (liftMax || 0) * 4 * t * (1 - t);
    return [x * alt, y * alt, z * alt];
  }

  var HUBS = [
    { code: 'DUB', city: 'Dublin', lat: 53.35, lon: -6.26, primary: true },
    { code: 'LOS', city: 'Lagos', lat: 6.52, lon: 3.38, primary: true },
    { code: 'LON', city: 'London', lat: 51.51, lon: -0.13, primary: true },
    { code: 'NYC', city: 'New York', lat: 40.71, lon: -74.01, primary: true },
    { code: 'ZRH', city: 'Zurich', lat: 47.37, lon: 8.54, primary: false },
    { code: 'DXB', city: 'Dubai', lat: 25.20, lon: 55.27, primary: true },
    { code: 'NBO', city: 'Nairobi', lat: -1.29, lon: 36.82, primary: false },
    { code: 'SIN', city: 'Singapore', lat: 1.35, lon: 103.82, primary: false },
    { code: 'TYO', city: 'Tokyo', lat: 35.68, lon: 139.65, primary: false },
    { code: 'GRU', city: 'Sao Paulo', lat: -23.55, lon: -46.63, primary: false },
    { code: 'YYZ', city: 'Toronto', lat: 43.65, lon: -79.38, primary: false },
    { code: 'JNB', city: 'Johannesburg', lat: -26.20, lon: 28.05, primary: false }
  ].map(function (h) {
    h.vec = latLonToVec3(h.lat, h.lon);
    return h;
  });

  var CORRIDORS = [
    [0, 1, '#38BDF8', 'PIN Corridor'],
    [1, 2, '#34D399', 'Voice E2E'],
    [0, 3, '#818CF8', 'eIDAS Sync'],
    [1, 5, '#FBBF24', 'ONE Funds'],
    [2, 7, '#38BDF8', 'Verified ID'],
    [5, 8, '#34D399', 'SOS Relay'],
    [1, 6, '#22D3EE', 'PIN Mesh'],
    [3, 9, '#A78BFA', 'Travel Pass'],
    [0, 4, '#38BDF8', 'Vault Quorum'],
    [6, 11, '#34D399', 'Live Ping']
  ];

  /* Compact continental landmass seed bands [lat, lonStart, lonEnd, step] for
     authentic terrestrial silhouette points without external GeoJSON fetches */
  var LAND_DOTS = (function () {
    var bands = [
      // Africa
      [33, -8, 11], [30, -9, 32], [26, -13, 34], [22, -16, 36], [18, -16, 38],
      [14, -17, 42], [10, -14, 48], [6, -10, 46], [2, 9, 44], [-2, 10, 41],
      [-6, 12, 39], [-10, 13, 40], [-14, 13, 38], [-18, 14, 36], [-22, 15, 34],
      [-26, 16, 32], [-30, 18, 30], [-33, 18, 27],
      // Europe
      [64, 6, 28], [60, 5, 38], [56, -6, 38], [52, -9, 36], [48, -4, 36],
      [44, -8, 28], [40, -9, 26], [38, -8, 24],
      // Asia
      [62, 42, 135], [56, 42, 136], [50, 46, 140], [44, 52, 142], [38, 36, 140],
      [32, 36, 122], [26, 46, 120], [22, 70, 114], [16, 74, 108], [10, 77, 105],
      [4, 96, 118], [-4, 102, 120],
      // North America
      [62, -150, -72], [56, -132, -62], [50, -126, -58], [45, -124, -66],
      [40, -123, -74], [35, -119, -76], [30, -114, -81], [24, -108, -97],
      [19, -104, -90],
      // South America
      [8, -77, -62], [4, -77, -52], [0, -79, -50], [-5, -80, -36], [-10, -77, -37],
      [-15, -75, -39], [-20, -70, -41], [-25, -70, -48], [-30, -71, -51],
      [-36, -72, -57], [-44, -73, -65], [-51, -74, -68],
      // Australia
      [-16, 124, 145], [-21, 116, 148], [-26, 114, 152], [-31, 116, 151], [-35, 136, 149]
    ];
    var pts = [];
    for (var i = 0; i < bands.length; i++) {
      var lat = bands[i][0], l0 = bands[i][1], l1 = bands[i][2];
      for (var lon = l0; lon <= l1; lon += 4.5) {
        pts.push(latLonToVec3(lat, lon));
      }
    }
    return pts;
  })();

  function injectStyles() {
    if (document.getElementById('one3d-passport-css')) return;
    var s = document.createElement('style');
    s.id = 'one3d-passport-css';
    s.textContent = [
      '.one3d-wrap{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:20px;align-items:stretch;width:100%;max-width:1060px;margin:18px auto 26px;position:relative;z-index:2;opacity:1}',
      '.one3d-wrap.one3d-dash{max-width:none;margin:0 0 18px;gap:16px}',
      '@media(max-width:880px){.one3d-wrap{grid-template-columns:1fr;gap:16px;margin:14px auto 22px}}',
      '.one3d-stage{perspective:1100px;display:flex;flex-direction:column;justify-content:center;min-width:0;opacity:1}',
      '.one3d-card{position:relative;width:100%;min-height:262px;border-radius:24px;transform-style:preserve-3d;cursor:grab;user-select:none;touch-action:pan-y;translate:0px;rotate:0deg;scale:1;will-change:transform;box-shadow:0 24px 52px -24px rgba(5,16,42,.62)}',
      '.one3d-card:active{cursor:grabbing}',
      '.one3d-face{position:relative;width:100%;min-height:262px;border-radius:24px;padding:22px 22px 18px;overflow:hidden;color:#F4F8FF;background:radial-gradient(120% 90% at var(--one3d-sx,28%) var(--one3d-sy,22%),rgba(125,211,252,var(--one3d-spec,.22)),transparent 54%),linear-gradient(135deg,#07152E 0%,#0B2B5E 48%,#0A465C 100%);border:1px solid rgba(186,230,253,var(--one3d-rim,.28));display:flex;flex-direction:column;justify-content:space-between;gap:14px;box-sizing:border-box}',
      '.one3d-card.is-flipped .one3d-front{display:none}',
      '.one3d-card:not(.is-flipped) .one3d-back{display:none}',
      '.one3d-foil{position:absolute;inset:0;pointer-events:none;opacity:var(--one3d-foil,.26);background:repeating-linear-gradient(calc(115deg + var(--one3d-hue,0deg)),rgba(56,189,248,.0) 0px,rgba(56,189,248,.18) 2px,rgba(52,211,153,.16) 4px,rgba(129,140,248,.0) 9px);mix-blend-mode:screen}',
      '.one3d-guilloche{position:absolute;right:-46px;bottom:-58px;width:220px;height:220px;border-radius:50%;border:1px solid rgba(147,197,253,.18);box-shadow:inset 0 0 0 18px rgba(56,189,248,.05),inset 0 0 0 38px rgba(52,211,153,.05);pointer-events:none}',
      '.one3d-top{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}',
      '.one3d-kicker{display:inline-flex;align-items:center;gap:7px;font-size:10px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;color:#BAE6FD}',
      '.one3d-dot{width:7px;height:7px;border-radius:50%;background:#34D399;box-shadow:0 0 0 4px rgba(52,211,153,.2)}',
      '.one3d-chip-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:100px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);font-size:10px;font-weight:700;color:#E0F2FE}',
      '.one3d-mid{position:relative;z-index:2;display:flex;align-items:center;gap:16px;flex-wrap:wrap}',
      '.one3d-icchip{width:46px;height:34px;border-radius:8px;background:linear-gradient(135deg,#FDE68A 0%,#F59E0B 52%,#FDE047 100%);border:1px solid rgba(255,255,255,.55);position:relative;flex-shrink:0;box-shadow:inset 0 0 0 1px rgba(120,53,15,.28)}',
      '.one3d-icchip::before{content:"";position:absolute;inset:7px 11px;border:1px solid rgba(120,53,15,.42);border-radius:3px}',
      '.one3d-icchip::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(120,53,15,.38)}',
      '.one3d-ident{min-width:0;flex:1}',
      '.one3d-holder-lbl{font-size:9.5px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:rgba(224,242,254,.72)}',
      '.one3d-holder{font-size:clamp(18px,2.2vw,22px);font-weight:800;letter-spacing:-.4px;color:#FFFFFF;line-height:1.2;margin-top:2px;overflow-wrap:anywhere}',
      '.one3d-pin-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:6px}',
      '.one3d-pin{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:13px;font-weight:700;letter-spacing:1.2px;color:#7DD3FC;font-variant-numeric:tabular-nums}',
      '.one3d-stat{font-size:10.5px;font-weight:700;color:#A7F3D0;background:rgba(16,185,129,.16);border:1px solid rgba(52,211,153,.34);padding:2px 9px;border-radius:100px}',
      '.one3d-foot{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:10px;border-top:1px solid rgba(186,230,253,.16)}',
      '.one3d-meta{display:flex;gap:14px;flex-wrap:wrap;font-size:10.5px;color:rgba(224,242,254,.84);font-variant-numeric:tabular-nums}',
      '.one3d-meta b{color:#FFFFFF;font-weight:800}',
      '.one3d-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:6px 13px;border-radius:100px;border:1px solid rgba(186,230,253,.32);background:rgba(15,23,42,.48);color:#F0F9FF;font-family:inherit;font-size:11px;font-weight:700;cursor:pointer;translate:0px;scale:1;transition:background .18s ease,border-color .18s ease}',
      '.one3d-btn:hover{background:rgba(56,189,248,.22);border-color:rgba(125,211,252,.6)}',
      '.one3d-btn:focus-visible{outline:2px solid #7DD3FC;outline-offset:2px}',
      '@media(pointer:coarse){.one3d-btn{min-height:44px;min-width:44px;padding:8px 15px}}',
      '.one3d-mrz{position:relative;z-index:2;background:rgba(2,8,23,.66);border:1px solid rgba(148,163,184,.28);border-radius:12px;padding:11px 13px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:11px;line-height:1.65;letter-spacing:1.1px;color:#E2E8F0;overflow-x:auto;white-space:nowrap;font-variant-numeric:tabular-nums}',
      '.one3d-globe-panel{position:relative;border-radius:24px;padding:16px 18px 14px;background:linear-gradient(150deg,#061226 0%,#0A1E3F 62%,#082F44 100%);border:1px solid rgba(147,197,253,.24);color:#F0F9FF;display:flex;flex-direction:column;justify-content:space-between;min-height:262px;overflow:hidden;box-shadow:0 24px 52px -24px rgba(5,16,42,.58);box-sizing:border-box;opacity:1}',
      '.one3d-globe-head{display:flex;align-items:center;justify-content:space-between;gap:8px;position:relative;z-index:2}',
      '.one3d-globe-title{font-size:12px;font-weight:800;letter-spacing:-.2px;color:#F8FAFC;display:flex;align-items:center;gap:7px}',
      '.one3d-canvas-host{position:relative;width:100%;height:186px;min-height:186px;display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:pan-y}',
      '.one3d-canvas-host:active{cursor:grabbing}',
      '.one3d-canvas-host canvas{display:block;width:100%;height:100%}',
      '.one3d-globe-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:10.5px;color:rgba(224,242,254,.8);position:relative;z-index:2;font-variant-numeric:tabular-nums}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function readIdentity() {
    var name = 'NOSAKHARE ALEX U. (SIR A)';
    var pin = '1111 1111';
    var creds = 3;
    var verified = true;
    var country = 'IRL';
    try {
      if (typeof window.uName === 'function') {
        var n = String(window.uName() || '').trim();
        if (n && n.toLowerCase() !== 'user') name = n.toUpperCase();
      }
      if (typeof window.uPin === 'function') {
        var p = String(window.uPin() || '').trim();
        if (p && p.indexOf('---') < 0) pin = p;
      }
      if (window.D && window.D.passport && Array.isArray(window.D.passport.credentials)) {
        creds = window.D.passport.credentials.length;
      }
      if (window.D && window.D.country) {
        country = String(window.D.country).slice(0, 3).toUpperCase() || 'IRL';
      }
    } catch (e) {}
    var cleanName = name.replace(/[^A-Z\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
    var surname = cleanName.length > 1 ? cleanName[cleanName.length - 1] : (cleanName[0] || 'HOLDER');
    var given = cleanName.length > 1 ? cleanName.slice(0, -1).join('<') : 'ONE<CITIZEN';
    var mrz1 = ('P<ONE' + surname + '<<' + given + '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 44);
    var rawPin = pin.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 9);
    while (rawPin.length < 9) rawPin += '8';
    var mrz2 = (rawPin + '<7' + (country + '<<<').slice(0, 3) + '9206148M3611154ONEPASSPORT<<<08').slice(0, 44);
    return { name: name, pin: pin, creds: creds, verified: verified, mrz1: mrz1, mrz2: mrz2 };
  }

  /* 1. Interactive 3D Sovereign Passport Card */
  function createPassportCard(host, opts) {
    injectStyles();
    var id = readIdentity();
    var stage = document.createElement('div');
    stage.className = 'one3d-stage';
    var subAction = (opts && opts.inDashboard)
      ? '<button type="button" class="one3d-btn" data-one3d-scan="1">Scan ID</button>'
      : '';

    stage.innerHTML =
      '<div class="one3d-card" tabindex="0" role="region" aria-label="Interactive 3D Sovereign ONE Passport card">' +
        '<div class="one3d-face one3d-front">' +
          '<div class="one3d-foil" aria-hidden="true"></div>' +
          '<div class="one3d-guilloche" aria-hidden="true"></div>' +
          '<div class="one3d-top">' +
            '<span class="one3d-kicker"><span class="one3d-dot" aria-hidden="true"></span>ONE Sovereign Passport</span>' +
            '<span class="one3d-chip-badge">eIDAS 2.0 · W3C VC</span>' +
          '</div>' +
          '<div class="one3d-mid">' +
            '<div class="one3d-icchip" aria-hidden="true"></div>' +
            '<div class="one3d-ident">' +
              '<div class="one3d-holder-lbl">Verified Holder</div>' +
              '<div class="one3d-holder">' + esc(id.name) + '</div>' +
              '<div class="one3d-pin-row">' +
                '<span class="one3d-pin">PIN · ' + esc(id.pin) + '</span>' +
                '<span class="one3d-stat">✓ Biometric Sealed</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="one3d-foot">' +
            '<div class="one3d-meta">' +
              '<span>Credentials <b>' + Number(id.creds) + '</b></span>' +
              '<span>Trust <b>Tier 1 Sovereign</b></span>' +
              '<span>SOS Ping <b>Ready</b></span>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              subAction +
              '<button type="button" class="one3d-btn" data-one3d-flip="1">Inspect MRZ</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="one3d-face one3d-back">' +
          '<div class="one3d-foil" aria-hidden="true"></div>' +
          '<div class="one3d-top">' +
            '<span class="one3d-kicker"><span class="one3d-dot" aria-hidden="true"></span>ICAO 9303 Machine-Readable Zone</span>' +
            '<span class="one3d-chip-badge">SHA-256 Anchored</span>' +
          '</div>' +
          '<div class="one3d-mrz" aria-label="Machine readable passport zone">' +
            esc(id.mrz1) + '<br>' + esc(id.mrz2) +
          '</div>' +
          '<div class="one3d-foot">' +
            '<div class="one3d-meta">' +
              '<span>Selective Disclosure <b>Zero-Knowledge</b></span>' +
              '<span>Offline Cache <b>Encrypted</b></span>' +
            '</div>' +
            '<button type="button" class="one3d-btn" data-one3d-flip="1">Front Cover</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    host.appendChild(stage);
    var card = stage.querySelector('.one3d-card');

    /* Lighting vectors: key light l_hat and view vector v_hat */
    var L = norm3(0.36, -0.58, 0.73);
    var V = [0, 0, 1];
    var H = norm3(L[0] + V[0], L[1] + V[1], L[2] + V[2]);

    var targetRx = 0, targetRy = 0;
    var curRx = 0, curRy = 0;
    var rafId = 0, lastTs = 0;

    function applyOptics(rxDeg, ryDeg) {
      var tx = rxDeg * DEG;
      var ty = ryDeg * DEG;
      /* Analytical surface normal n_hat(theta_x, theta_y) */
      var n = norm3(-Math.sin(ty), Math.sin(tx) * Math.cos(ty), Math.cos(tx) * Math.cos(ty));
      var ndh = Math.max(0, dot3(n, H));
      var ndv = Math.max(0, dot3(n, V));
      var spec = Math.pow(ndh, 48);
      /* Schlick Fresnel rim: F0 + (1 - F0)*(1 - n.v)^5 */
      var fresnel = 0.04 + 0.96 * Math.pow(1 - ndv, 5);
      var sx = clamp(50 + ryDeg * 2.4, 8, 92);
      var sy = clamp(42 - rxDeg * 2.4, 8, 92);

      card.style.transform = 'rotateX(' + rxDeg.toFixed(2) + 'deg) rotateY(' + ryDeg.toFixed(2) + 'deg)';
      card.style.setProperty('--one3d-sx', sx.toFixed(1) + '%');
      card.style.setProperty('--one3d-sy', sy.toFixed(1) + '%');
      card.style.setProperty('--one3d-spec', (0.16 + spec * 0.42).toFixed(3));
      card.style.setProperty('--one3d-rim', (0.24 + fresnel * 0.62).toFixed(3));
      card.style.setProperty('--one3d-foil', (0.20 + Math.abs(ryDeg) * 0.012 + fresnel * 0.25).toFixed(3));
      card.style.setProperty('--one3d-hue', (ryDeg * 2.2 - rxDeg * 1.6).toFixed(1) + 'deg');
    }

    function stepSpring(ts) {
      rafId = 0;
      var dt = lastTs ? Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) : 0.016;
      lastTs = ts;
      /* Exponential spring damping: alpha = 1 - exp(-k * dt) */
      var alpha = 1 - Math.exp(-14 * dt);
      curRx += (targetRx - curRx) * alpha;
      curRy += (targetRy - curRy) * alpha;
      applyOptics(curRx, curRy);
      if (Math.abs(targetRx - curRx) > 0.04 || Math.abs(targetRy - curRy) > 0.04) {
        rafId = requestAnimationFrame(stepSpring);
      } else {
        curRx = targetRx;
        curRy = targetRy;
        applyOptics(curRx, curRy);
        lastTs = 0;
      }
    }

    function scheduleSpring() {
      if (prefersReducedMotion()) {
        curRx = 0; curRy = 0;
        card.style.transform = 'none';
        return;
      }
      if (!rafId) rafId = requestAnimationFrame(stepSpring);
    }

    card.addEventListener('pointermove', function (e) {
      if (prefersReducedMotion()) return;
      var r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var nx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      var ny = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
      targetRy = nx * 11.5;
      targetRx = -ny * 8.5;
      scheduleSpring();
    }, { passive: true });

    card.addEventListener('pointerleave', function () {
      targetRx = 0;
      targetRy = 0;
      scheduleSpring();
    }, { passive: true });

    card.addEventListener('click', function (e) {
      var flipBtn = e.target && e.target.closest ? e.target.closest('[data-one3d-flip]') : null;
      if (flipBtn) {
        e.stopPropagation();
        card.classList.toggle('is-flipped');
        return;
      }
      var scanBtn = e.target && e.target.closest ? e.target.closest('[data-one3d-scan]') : null;
      if (scanBtn && typeof window.scanNewId === 'function') {
        e.stopPropagation();
        window.scanNewId();
      }
    });

    applyOptics(0, 0);
    return stage;
  }

  /* 2. Interactive 3D Global Sovereign Corridor Globe */
  function createCorridorGlobe(host) {
    injectStyles();
    var reduced = prefersReducedMotion();
    var panel = document.createElement('div');
    panel.className = 'one3d-globe-panel';
    panel.innerHTML =
      '<div class="one3d-globe-head">' +
        '<div class="one3d-globe-title"><span class="one3d-dot" aria-hidden="true"></span>Global PIN &amp; SOS Mesh</div>' +
        '<button type="button" class="one3d-btn one3d-pause-btn">' + (reduced ? 'Play' : 'Pause') + '</button>' +
      '</div>' +
      '<div class="one3d-canvas-host"><canvas aria-label="Interactive 3D globe showing encrypted ONE Passport PIN and SOS corridors across 12 sovereign hubs" role="img"></canvas></div>' +
      '<div class="one3d-globe-foot">' +
        '<span><b>12</b> Sovereign Hubs · <b>10</b> Geodesic Arcs</span>' +
        '<span>Drag globe to orbit</span>' +
      '</div>';

    host.appendChild(panel);
    var canvasHost = panel.querySelector('.one3d-canvas-host');
    var canvas = canvasHost.querySelector('canvas');
    var pauseBtn = panel.querySelector('.one3d-pause-btn');
    var ctx = canvas.getContext('2d');

    var width = 320, height = 186, dpr = 1;
    var yaw = -0.28, pitch = 0.24, velYaw = 0;
    var userPaused = reduced;
    var inView = true;
    var dragging = false, lastX = 0, lastY = 0;
    var animTime = 1.6;
    var rafId = 0, lastFrame = 0;
    var lightDir = norm3(-0.45, 0.42, 0.79);

    function resize() {
      var r = canvasHost.getBoundingClientRect();
      var w = Math.max(220, Math.round(r.width || 320));
      var h = Math.max(160, Math.round(r.height || 186));
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      width = w;
      height = h;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      renderFrame();
    }

    function project(camVec, cx, cy, radius) {
      /* Mild perspective foreshortening from camera at z = 3.2*R */
      var persp = 3.2 / (3.2 - camVec[2] * 0.42);
      return [
        cx + camVec[0] * radius * persp,
        cy - camVec[1] * radius * persp
      ];
    }

    function renderFrame() {
      if (!ctx) return;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      var cx = width * 0.5;
      var cy = height * 0.51;
      var R = Math.max(58, Math.min(width * 0.36, height * 0.43));

      /* 1. Outer Rayleigh/Fresnel atmospheric halo */
      var atmo = ctx.createRadialGradient(cx, cy, R * 0.78, cx, cy, R * 1.28);
      atmo.addColorStop(0, 'rgba(56,189,248,0)');
      atmo.addColorStop(0.55, 'rgba(56,189,248,0.16)');
      atmo.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = atmo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.28, 0, TWO_PI);
      ctx.fill();

      /* 2. Lit ocean sphere (analytical directional key light + deep shadow) */
      var lx = cx + lightDir[0] * R * 0.46;
      var ly = cy - lightDir[1] * R * 0.46;
      var sphereGrad = ctx.createRadialGradient(lx, ly, R * 0.08, cx, cy, R);
      sphereGrad.addColorStop(0, '#164E87');
      sphereGrad.addColorStop(0.48, '#0B2952');
      sphereGrad.addColorStop(0.88, '#06152D');
      sphereGrad.addColorStop(1, '#0E3A66');
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TWO_PI);
      ctx.fill();

      /* 3. Graticule lat/lon grid (culled to front hemisphere z_cam > 0) */
      ctx.strokeStyle = 'rgba(148,197,255,0.11)';
      ctx.lineWidth = 0.8;
      var lat, lon, p3, c3, pr, started;
      for (lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        started = false;
        for (lon = -180; lon <= 180; lon += 8) {
          c3 = rotateCam(latLonToVec3(lat, lon), yaw, pitch);
          if (c3[2] > 0) {
            pr = project(c3, cx, cy, R);
            if (!started) { ctx.moveTo(pr[0], pr[1]); started = true; }
            else ctx.lineTo(pr[0], pr[1]);
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }
      for (lon = -150; lon <= 180; lon += 30) {
        ctx.beginPath();
        started = false;
        for (lat = -75; lat <= 75; lat += 6) {
          c3 = rotateCam(latLonToVec3(lat, lon), yaw, pitch);
          if (c3[2] > 0) {
            pr = project(c3, cx, cy, R);
            if (!started) { ctx.moveTo(pr[0], pr[1]); started = true; }
            else ctx.lineTo(pr[0], pr[1]);
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      /* 4. Continental landmass point cloud with Lambertian irradiance */
      for (var i = 0; i < LAND_DOTS.length; i++) {
        c3 = rotateCam(LAND_DOTS[i], yaw, pitch);
        if (c3[2] <= 0.02) continue;
        var diff = Math.max(0, dot3(c3, lightDir));
        var alpha = (0.24 + 0.58 * diff) * Math.min(1, c3[2] * 2.2);
        pr = project(c3, cx, cy, R);
        ctx.fillStyle = 'rgba(125,211,252,' + alpha.toFixed(3) + ')';
        ctx.fillRect(pr[0] - 1.1, pr[1] - 1.1, 2.2, 2.2);
      }

      /* 5. Great-circle slerp corridors + travelling encrypted packets */
      for (var k = 0; k < CORRIDORS.length; k++) {
        var arc = CORRIDORS[k];
        var h0 = HUBS[arc[0]], h1 = HUBS[arc[1]];
        var col = arc[2];
        ctx.beginPath();
        started = false;
        var steps = 28;
        for (var sIdx = 0; sIdx <= steps; sIdx++) {
          var t = sIdx / steps;
          p3 = slerp3(h0.vec, h1.vec, t, 0.14);
          c3 = rotateCam(p3, yaw, pitch);
          if (c3[2] > -0.05) {
            pr = project(c3, cx, cy, R);
            if (!started) { ctx.moveTo(pr[0], pr[1]); started = true; }
            else ctx.lineTo(pr[0], pr[1]);
          } else {
            started = false;
          }
        }
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.48;
        ctx.lineWidth = 1.35;
        ctx.stroke();
        ctx.globalAlpha = 1;

        /* Animated packet along geodesic */
        var pktT = (animTime * 0.26 + k * 0.13) % 1;
        var pktCam = rotateCam(slerp3(h0.vec, h1.vec, pktT, 0.14), yaw, pitch);
        if (pktCam[2] > 0) {
          var pkt2 = project(pktCam, cx, cy, R);
          ctx.beginPath();
          ctx.arc(pkt2[0], pkt2[1], 2.6, 0, TWO_PI);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(pkt2[0], pkt2[1], 5.2, 0, TWO_PI);
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.32;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      /* 6. Sovereign Hub Beacons + collision-free labels for primary visible hubs */
      ctx.font = '700 9.5px Inter, -apple-system, sans-serif';
      var placedLabels = [];
      for (var hIdx = 0; hIdx < HUBS.length; hIdx++) {
        var hub = HUBS[hIdx];
        c3 = rotateCam(hub.vec, yaw, pitch);
        if (c3[2] <= 0.08) continue;
        pr = project(c3, cx, cy, R);
        ctx.beginPath();
        ctx.arc(pr[0], pr[1], hub.primary ? 3.2 : 2.3, 0, TWO_PI);
        ctx.fillStyle = hub.primary ? '#34D399' : '#7DD3FC';
        ctx.fill();
        if (hub.primary && c3[2] > 0.36) {
          var lblW = ctx.measureText(hub.code).width || 22;
          var alignLeft = (hub.code === 'DUB' || hub.code === 'NYC');
          var lx = alignLeft ? (pr[0] - lblW - 6) : (pr[0] + 6);
          var ly = (hub.code === 'DUB') ? (pr[1] - 4) : (hub.code === 'LON' ? pr[1] + 8 : pr[1] + 3);
          var collides = false;
          for (var pIdx = 0; pIdx < placedLabels.length; pIdx++) {
            var pl = placedLabels[pIdx];
            if (Math.abs(lx - pl.x) < (lblW + 18) && Math.abs(ly - pl.y) < 16) {
              collides = true;
              break;
            }
          }
          if (!collides) {
            placedLabels.push({ x: lx, y: ly });
            ctx.fillStyle = 'rgba(240,249,255,0.95)';
            ctx.fillText(hub.code, lx, ly);
          }
        }
      }

      /* 7. Crisp Fresnel specular rim ring */
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TWO_PI);
      ctx.strokeStyle = 'rgba(186,230,253,0.36)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.restore();
    }

    function shouldAnimate() {
      return !userPaused && inView && !document.hidden && panel.isConnected;
    }

    function tick(ts) {
      rafId = 0;
      if (!shouldAnimate() && !dragging && Math.abs(velYaw) < 0.002) {
        lastFrame = 0;
        return;
      }
      var dt = lastFrame ? Math.min(0.05, Math.max(0.001, (ts - lastFrame) / 1000)) : 0.016;
      lastFrame = ts;
      if (!dragging) {
        if (shouldAnimate()) {
          yaw += 0.22 * dt;
          animTime += dt;
        }
        if (Math.abs(velYaw) > 0.001) {
          yaw += velYaw * dt;
          velYaw *= Math.exp(-3.5 * dt);
        }
      }
      renderFrame();
      if (shouldAnimate() || dragging || Math.abs(velYaw) >= 0.002) {
        rafId = requestAnimationFrame(tick);
      } else {
        lastFrame = 0;
      }
    }

    function kickLoop() {
      if (!rafId && (shouldAnimate() || dragging || Math.abs(velYaw) >= 0.002)) {
        rafId = requestAnimationFrame(tick);
      }
    }

    /* Accessible WCAG 2.2.2 Pause / Play toggle — label changes, so no aria-pressed */
    pauseBtn.addEventListener('click', function () {
      userPaused = !userPaused;
      pauseBtn.textContent = userPaused ? 'Play' : 'Pause';
      if (!userPaused) kickLoop();
    });

    canvasHost.addEventListener('pointerdown', function (e) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velYaw = 0;
      try { canvasHost.setPointerCapture(e.pointerId); } catch (err) {}
      kickLoop();
    });
    canvasHost.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      yaw += dx * 0.0075;
      pitch = clamp(pitch + dy * 0.0055, -0.85, 0.85);
      velYaw = dx * 0.18;
      renderFrame();
    });
    function endDrag() { dragging = false; kickLoop(); }
    canvasHost.addEventListener('pointerup', endDrag);
    canvasHost.addEventListener('pointercancel', endDrag);

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { resize(); });
      ro.observe(canvasHost);
    } else {
      window.addEventListener('resize', resize, { passive: true });
    }

    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (entries) {
        if (!entries || !entries.length) return;
        inView = entries[0].isIntersecting;
        if (inView) kickLoop();
      }, { threshold: 0.05 });
      io.observe(panel);
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) kickLoop();
    }, { passive: true });

    requestAnimationFrame(function () {
      resize();
      kickLoop();
    });
    return panel;
  }

  function mountShowcase(target, opts) {
    if (!target || target.querySelector('.one3d-wrap')) return;
    var wrap = document.createElement('div');
    wrap.className = 'one3d-wrap' + (opts && opts.inDashboard ? ' one3d-dash' : '');
    if (!(opts && opts.globeOnly)) createPassportCard(wrap, opts || {});
    createCorridorGlobe(wrap);
    if (opts && opts.globeOnly) wrap.style.gridTemplateColumns = '1fr';
    if (opts && opts.prepend && target.firstChild) target.insertBefore(wrap, target.firstChild);
    else target.appendChild(wrap);
    return wrap;
  }

  function enhanceDashboardRoute() {
    var C = document.getElementById('C');
    if (!C) return;
    var route = (typeof window.cur === 'string' ? window.cur : '');
    if (route === 'passport') {
      if (!C.querySelector('.one3d-wrap')) {
        mountShowcase(C, { inDashboard: true, prepend: true });
      }
    } else if (route === 'travel') {
      if (!C.querySelector('.one3d-wrap')) {
        mountShowcase(C, { inDashboard: true, prepend: true, globeOnly: true });
      }
    } else if (route === 'home') {
      var hero = C.querySelector('.one-dashboard .one-hero');
      var actions = C.querySelector('.one-dashboard .one-hero-actions');
      if (actions && !actions.querySelector('[data-one3d-pill]')) {
        var pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'one-pill';
        pill.setAttribute('data-one3d-pill', '1');
        pill.textContent = '🛂 3D Sovereign Card';
        pill.addEventListener('click', function () {
          if (typeof window.show === 'function') window.show('passport');
        });
        actions.appendChild(pill);
      }
      if (hero && !hero.dataset.one3dOptics && window.matchMedia && window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion()) {
        hero.dataset.one3dOptics = '1';
        hero.style.transformStyle = 'preserve-3d';
        hero.addEventListener('pointermove', function (e) {
          var r = hero.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var nx = ((e.clientX - r.left) / r.width) * 2 - 1;
          var ny = ((e.clientY - r.top) / r.height) * 2 - 1;
          hero.style.transform = 'perspective(1100px) rotateX(' + (-ny * 2.2).toFixed(2) + 'deg) rotateY(' + (nx * 2.8).toFixed(2) + 'deg)';
        });
        hero.addEventListener('pointerleave', function () {
          hero.style.transform = '';
        });
      }
    }
  }

  function boot() {
    var heroSlot = document.getElementById('oneHero3dShowcase');
    if (heroSlot) mountShowcase(heroSlot, { inDashboard: false });

    var C = document.getElementById('C');
    if (C && window.MutationObserver) {
      var queued = false;
      new MutationObserver(function () {
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () {
          queued = false;
          enhanceDashboardRoute();
        });
      }).observe(C, { childList: true });
      enhanceDashboardRoute();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  window.ONE_3D_PASSPORT = {
    mount: mountShowcase,
    createPassportCard: createPassportCard,
    createCorridorGlobe: createCorridorGlobe,
    refresh: enhanceDashboardRoute
  };
})();
