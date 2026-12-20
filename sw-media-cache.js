/* ============================================================================
 * siraOS Official Website — Media Cache Cleanup Worker v13.9
 * Cleanly disables legacy Service Worker media interception, purges all
 * siraos-machine-* CacheStorage buckets, and unregisters itself so videos,
 * images, and assets stream natively via standard browser HTTP/2 & HTTP/3
 * with zero SW Blob/ArrayBuffer stutter or seeking glitches.
 * ============================================================================ */
'use strict';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const names = await caches.keys();
        await Promise.all(
          names.map((name) =>
            name.startsWith('siraos-machine-') ? caches.delete(name) : Promise.resolve(),
          ),
        );
      } catch (_) {}
      try {
        await self.registration.unregister();
      } catch (_) {}
    })(),
  );
});
