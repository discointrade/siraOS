/* ============================================================================
 * siraOS Official Website — Native Browser Streaming Cleanup v13.9
 * Unregisters legacy sw-media-cache.js Service Worker and purges legacy
 * siraos-machine-* CacheStorage buckets so all browsers stream videos and
 * assets natively through standard HTTP/2 & HTTP/3 CDN caching (Apple/PayPal
 * smoothness with zero SW Range-slicing stutter or stale-cache glitches).
 * ============================================================================ */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  if (window.__SIRA_MEDIA_CLEANUP_DONE__) return;
  window.__SIRA_MEDIA_CLEANUP_DONE__ = true;

  async function cleanupLegacyMediaCache() {
    try {
      if ('serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistrations === 'function') {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (const r of regs) {
          const url =
            (r.active && r.active.scriptURL) ||
            (r.installing && r.installing.scriptURL) ||
            (r.waiting && r.waiting.scriptURL) ||
            '';
          if (url.indexOf('sw-media-cache.js') !== -1) {
            await r.unregister().catch(function () {});
          }
        }
      }
    } catch (_) {}

    try {
      if ('caches' in window && typeof caches.keys === 'function') {
        const names = await caches.keys();
        await Promise.all(
          names.map(function (name) {
            return name.indexOf('siraos-machine-') === 0 ? caches.delete(name) : Promise.resolve();
          }),
        );
      }
    } catch (_) {}
  }

  cleanupLegacyMediaCache();

  window.SiraMachineMediaCache = {
    version: '13.9-native-streaming',
    mode: 'native-http-streaming',
    getStats: function () {
      return Promise.resolve({ count: 0, bytes: 0, mode: 'native-http-streaming' });
    },
    clearCache: cleanupLegacyMediaCache,
  };
})();
