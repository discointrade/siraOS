/* ============================================================================
 * siraOS Machine Media Cache Bootstrapper v1.0
 * - Registers persistent range-capable Service Worker (/siraOS/sw-media-cache.js)
 * - Requests persistent OS disk storage (navigator.storage.persist)
 * - Promotes already-visible media from volatile HTTP cache into permanent
 *   machine CacheStorage with ZERO extra internet bytes
 * - Exposes window.SiraMachineMediaCache diagnostics
 * ============================================================================ */
(function () {
  'use strict';
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  if (window.__SIRA_MEDIA_CACHE_BOOTED__) return;
  window.__SIRA_MEDIA_CACHE_BOOTED__ = true;

  function resolveSiteBase() {
    const p = window.location.pathname || '/';
    if (p === '/siraOS' || p.startsWith('/siraOS/')) return '/siraOS/';
    return '/';
  }

  const SITE_BASE = resolveSiteBase();
  const SW_URL = SITE_BASE + 'sw-media-cache.js?v=13.8';
  const sealedUrls = new Set();
  let swRegRef = null;

  function requestPersistentMachineStorage() {
    try {
      if (navigator.storage && typeof navigator.storage.persist === 'function') {
        navigator.storage.persist().catch(function () {});
      }
    } catch (_) {}
  }

  function collectActiveLoadedMediaUrls() {
    const urls = new Set();
    try {
      document.querySelectorAll('video').forEach(function (v) {
        if (v.currentSrc && v.readyState >= 1) urls.add(v.currentSrc);
        const poster = v.getAttribute('poster');
        if (poster) {
          try { urls.add(new URL(poster, window.location.href).href); } catch (_) {}
        }
      });
      document.querySelectorAll('img').forEach(function (img) {
        if (img.complete && img.naturalWidth > 0 && (img.currentSrc || img.src)) {
          urls.add(img.currentSrc || img.src);
        }
      });
    } catch (_) {}
    return Array.from(urls);
  }

  function sealUrlsIntoMachineCache(urls, reg) {
    try {
      const worker = (reg && reg.active) || (swRegRef && swRegRef.active) || navigator.serviceWorker.controller;
      if (!worker || !urls || !urls.length) return;
      const fresh = urls.filter(function (u) {
        if (!u || sealedUrls.has(u)) return false;
        sealedUrls.add(u);
        return true;
      });
      if (fresh.length > 0) {
        worker.postMessage({ type: 'SEAL_ACTIVE_MEDIA', urls: fresh });
      }
    } catch (_) {}
  }

  function sealVisibleMediaIntoMachineCache(reg) {
    sealUrlsIntoMachineCache(collectActiveLoadedMediaUrls(), reg);
  }

  function bindFirstPlayAutoCache() {
    if (window.__SIRA_FIRST_PLAY_BOUND__) return;
    window.__SIRA_FIRST_PLAY_BOUND__ = true;
    const sealVideo = function (v) {
      if (!v) return;
      const list = [];
      if (v.currentSrc) list.push(v.currentSrc);
      const poster = v.getAttribute('poster');
      if (poster) {
        try { list.push(new URL(poster, window.location.href).href); } catch (_) {}
      }
      if (list.length) sealUrlsIntoMachineCache(list);
    };
    document.querySelectorAll('video').forEach(function (v) {
      if (v.currentSrc && v.readyState >= 2) sealVideo(v);
      ['loadeddata', 'playing', 'canplaythrough'].forEach(function (ev) {
        v.addEventListener(ev, function () { sealVideo(v); }, { once: true, passive: true });
      });
    });
  }

  async function detectNativeMachineDiskCache() {
    try {
      const resp = await fetch(SITE_BASE + 'media/brand/sira-os-mark-white.svg?v=10.16', {
        method: 'GET',
        credentials: 'same-origin',
      });
      if (resp && resp.headers) {
        const tag = resp.headers.get('X-Sira-Machine-Cache') || '';
        if (tag.indexOf('NATIVE-DISK') !== -1) return true;
      }
    } catch (_) {}
    return false;
  }

  async function boot() {
    requestPersistentMachineStorage();
    // On siraOS native Sir A Browser (siraos-hyperengine), C++ SiraSiteDiskMediaHandler serves ALL
    // media directly from local NVMe disk (/usr/share/siraos/site-media-cache + user disk cache)
    // with 0 internet bytes and 0 JS RAM copy — no duplicate Service Worker cache layer needed!
    if (await detectNativeMachineDiskCache()) {
      window.SiraMachineMediaCache.mode = 'native-disk-cache';
      try {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (const r of regs) {
          if (r.active && r.active.scriptURL && r.active.scriptURL.indexOf('sw-media-cache.js') !== -1) {
            await r.unregister();
          }
        }
      } catch (_) {}
      return;
    }
    try {
      const reg = await navigator.serviceWorker.register(SW_URL, {
        scope: SITE_BASE,
        updateViaCache: 'none',
      });
      swRegRef = reg;
      window.SiraMachineMediaCache.mode = 'service-worker-cache';
      await navigator.serviceWorker.ready;
      bindFirstPlayAutoCache();
      // Gently seal already-loaded visible media after initial paint (pulls from browser HTTP cache, 0 extra bytes)
      const schedule = window.requestIdleCallback || function (cb) { setTimeout(cb, 900); };
      schedule(function () {
        sealVisibleMediaIntoMachineCache(reg);
      });
    } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  window.SiraMachineMediaCache = {
    version: '1.0',
    scope: SITE_BASE,
    getStats: function () {
      return new Promise(function (resolve) {
        navigator.serviceWorker.ready
          .then(function (reg) {
            const w = reg.active || navigator.serviceWorker.controller;
            if (!w) return resolve({ count: 0, bytes: 0 });
            const ch = new MessageChannel();
            ch.port1.onmessage = function (ev) { resolve(ev.data || { count: 0, bytes: 0 }); };
            w.postMessage({ type: 'GET_CACHE_STATS' }, [ch.port2]);
          })
          .catch(function () { resolve({ count: 0, bytes: 0 }); });
      });
    },
    clearCache: function () {
      return navigator.serviceWorker.ready.then(function (reg) {
        const w = reg.active || navigator.serviceWorker.controller;
        if (w) w.postMessage({ type: 'CLEAR_MEDIA_CACHE' });
      });
    },
  };
})();
