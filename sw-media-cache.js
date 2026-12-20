/* ============================================================================
 * siraOS Official Website — Persistent Machine Media Cache Service Worker v1.0
 * Stores ALL siraOS videos, images, posters, logos, audio & fonts locally in
 * the user's persistent machine cache (with full HTTP 206 Partial Content
 * Range slicing for <video>/<audio> looping & seeking) so zero repeat internet
 * data is ever consumed across reloads, tab switches, or reboots.
 * ============================================================================ */
'use strict';

const CACHE_VERSION = 'v4';
const MEDIA_CACHE = `siraos-machine-media-${CACHE_VERSION}`;
const STATIC_CACHE = `siraos-machine-static-v13-8`;
const PAGE_CACHE = `siraos-machine-pages-v13-8`;
const ACTIVE_CACHES = new Set([MEDIA_CACHE, STATIC_CACHE, PAGE_CACHE]);

const STREAM_MEDIA_RE = /\.(?:mp4|webm|m4v|mov|ogv|mp3|wav|ogg|m4a|aac|flac)$/i;
const ASSET_MEDIA_RE = /\.(?:jpe?g|png|webp|avif|gif|svg|ico|woff2?|ttf|otf)$/i;
const STATIC_CODE_RE = /\.(?:css|js|mjs|json)$/i;

const EXCLUDED_PREFIXES = [
  '/siraOS/one/',
  '/siraOS/onepassport/',
  '/siraOS/unique-eye-centre/',
  '/siraOS/royal-eye-hospital/',
  '/siraOS/medricvision/',
  '/siraOS/downloads/',
  '/siraOS/api/',
  '/one/',
  '/onepassport/',
  '/unique-eye-centre/',
  '/royal-eye-hospital/',
  '/medricvision/',
  '/downloads/',
  '/api/',
];

const MIME_MAP = {
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  ogv: 'video/ogg',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  flac: 'audio/flac',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
  woff2: 'font/woff2',
  woff: 'font/woff',
  ttf: 'font/ttf',
  otf: 'font/otf',
};

// Deduplicate parallel first-time media fetches (e.g. concurrent Range probes)
const inFlightMedia = new Map();
// Lightweight disk-backed Blob handle cache for zero-copy HTTP 206 slicing (0 MB full-file RAM copy!)
const mediaBlobLru = new Map();
const MAX_BLOB_LRU = 24;
// Auto-detected when siraOS native C++ disk cache (siraos-hyperengine) is serving media directly from NVMe
let nativeDiskCacheActive = false;

function rememberMediaBlob(keyUrl, blob, mime) {
  if (!blob) return;
  if (mediaBlobLru.has(keyUrl)) mediaBlobLru.delete(keyUrl);
  mediaBlobLru.set(keyUrl, { blob, mime });
  if (mediaBlobLru.size > MAX_BLOB_LRU) {
    const oldest = mediaBlobLru.keys().next().value;
    if (oldest) mediaBlobLru.delete(oldest);
  }
}

function guessMime(pathname) {
  const m = /\.([a-z0-9]+)$/i.exec(pathname || '');
  return (m && MIME_MAP[m[1].toLowerCase()]) || 'application/octet-stream';
}

function isExcludedPath(pathname) {
  const lower = (pathname || '').toLowerCase();
  for (const pref of EXCLUDED_PREFIXES) {
    if (lower.startsWith(pref.toLowerCase())) return true;
  }
  return false;
}

function isFontOrigin(hostname) {
  return hostname === 'fonts.googleapis.com' || hostname === 'fonts.gstatic.com';
}

function canonicalKeyUrl(urlObj) {
  return `${urlObj.origin}${urlObj.pathname}${urlObj.search}`;
}

async function pruneOlderVersions(cache, pathname, keepUrl) {
  try {
    const keys = await cache.keys();
    for (const req of keys) {
      try {
        const u = new URL(req.url);
        if (u.pathname === pathname && req.url !== keepUrl) {
          await cache.delete(req);
        }
      } catch (_) {}
    }
  } catch (_) {}
}

function parseByteRange(rangeHeader, totalSize) {
  if (!rangeHeader || !/^bytes=/i.test(rangeHeader)) return null;
  const spec = rangeHeader.replace(/^bytes=/i, '').split(',')[0].trim();
  const dash = spec.indexOf('-');
  if (dash < 0) return null;
  const startStr = spec.slice(0, dash).trim();
  const endStr = spec.slice(dash + 1).trim();

  let start = 0;
  let end = totalSize - 1;
  if (startStr === '' && endStr !== '') {
    const suffix = parseInt(endStr, 10);
    if (!Number.isFinite(suffix) || suffix <= 0) return { invalid: true };
    start = Math.max(0, totalSize - suffix);
    end = totalSize - 1;
  } else {
    start = parseInt(startStr, 10);
    if (!Number.isFinite(start) || start < 0) return { invalid: true };
    if (endStr !== '') {
      end = parseInt(endStr, 10);
      if (!Number.isFinite(end) || end < start) return { invalid: true };
    }
    if (end >= totalSize) end = totalSize - 1;
  }
  if (totalSize === 0 || start >= totalSize || start > end) {
    return { invalid: true };
  }
  return { start, end, invalid: false };
}

function buildRangeOrFullResponse(blob, contentType, rangeHeader, cacheTag) {
  const total = blob.size;
  const baseHeaders = {
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Sira-Machine-Cache': cacheTag,
  };

  if (rangeHeader) {
    const parsed = parseByteRange(rangeHeader, total);
    if (!parsed || parsed.invalid) {
      return new Response(null, {
        status: 416,
        statusText: 'Range Not Satisfiable',
        headers: {
          'Content-Range': `bytes */${total}`,
          'Accept-Ranges': 'bytes',
          'X-Sira-Machine-Cache': cacheTag,
        },
      });
    }
    const chunk = blob.slice(parsed.start, parsed.end + 1, contentType);
    return new Response(chunk, {
      status: 206,
      statusText: 'Partial Content',
      headers: {
        ...baseHeaders,
        'Content-Range': `bytes ${parsed.start}-${parsed.end}/${total}`,
        'Content-Length': String(chunk.size),
      },
    });
  }

  return new Response(blob, {
    status: 200,
    statusText: 'OK',
    headers: {
      ...baseHeaders,
      'Content-Length': String(total),
    },
  });
}

async function handleStreamMedia(request, urlObj) {
  // When running inside siraOS native Sir A Browser (siraos-hyperengine C++ disk cache),
  // stream zero-copy directly from local NVMe disk cache without buffering into SW JS RAM!
  if (nativeDiskCacheActive) {
    const directResp = await fetch(request);
    if (directResp && (directResp.ok || directResp.status === 206)) {
      return directResp;
    }
  }

  const keyUrl = canonicalKeyUrl(urlObj);
  const rangeHeader = request.headers.get('Range');

  // 0. Instant zero-copy Blob LRU HIT -> 0 network bytes & 0 full-file RAM copy!
  const lruHit = mediaBlobLru.get(keyUrl);
  if (lruHit && lruHit.blob && lruHit.blob.size > 0) {
    rememberMediaBlob(keyUrl, lruHit.blob, lruHit.mime);
    return buildRangeOrFullResponse(lruHit.blob, lruHit.mime, rangeHeader, rangeHeader ? 'SW-RANGE-HIT' : 'SW-HIT');
  }

  const cache = await caches.open(MEDIA_CACHE);

  // 1. Persistent Machine CacheStorage HIT -> 0 bytes of internet data across reloads & reboots!
  const cached = await cache.match(keyUrl);
  if (cached && cached.status === 200) {
    const mime = cached.headers.get('Content-Type') || guessMime(urlObj.pathname);
    const blob = await cached.blob();
    rememberMediaBlob(keyUrl, blob, mime);
    return buildRangeOrFullResponse(blob, mime, rangeHeader, rangeHeader ? 'SW-RANGE-HIT' : 'SW-HIT');
  }

  // 2. First-time MISS -> single deduplicated full download, stored permanently on machine
  let fetchPromise = inFlightMedia.get(keyUrl);
  if (!fetchPromise) {
    fetchPromise = (async () => {
      const resp = await fetch(keyUrl, {
        method: 'GET',
        mode: 'cors',
        credentials: 'same-origin',
      });
      if (!resp || !resp.ok || resp.status !== 200) {
        return { nativeHit: false, response: resp, blob: null, mime: guessMime(urlObj.pathname) };
      }
      const nativeTag = resp.headers.get('X-Sira-Machine-Cache') || '';
      const isNative = nativeTag.includes('NATIVE-DISK');
      if (isNative) nativeDiskCacheActive = true;
      const mime = resp.headers.get('Content-Type') || guessMime(urlObj.pathname);
      const blob = await resp.blob();
      // If siraOS native C++ machine disk cache already served it locally, avoid duplicating into CacheStorage!
      if (!isNative && blob.size > 0) {
        const toStore = new Response(blob, {
          status: 200,
          statusText: 'OK',
          headers: {
            'Content-Type': mime,
            'Content-Length': String(blob.size),
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        });
        await cache.put(keyUrl, toStore);
        rememberMediaBlob(keyUrl, blob, mime);
        void pruneOlderVersions(cache, urlObj.pathname, keyUrl);
      }
      return { nativeHit: isNative, response: null, blob, mime };
    })().finally(() => {
      inFlightMedia.delete(keyUrl);
    });
    inFlightMedia.set(keyUrl, fetchPromise);
  }

  try {
    const res = await fetchPromise;
    if (res && res.blob) {
      const tag = res.nativeHit
        ? (rangeHeader ? 'NATIVE-DISK-RANGE-HIT' : 'NATIVE-DISK-HIT')
        : (rangeHeader ? 'SW-RANGE-SEEDED' : 'SW-SEEDED');
      return buildRangeOrFullResponse(res.blob, res.mime, rangeHeader, tag);
    }
    if (res && res.response) return res.response;
  } catch (_) {}

  // Graceful fallback to original request if network fails
  return fetch(request);
}

async function handleImageOrFont(request, urlObj) {
  if (nativeDiskCacheActive && urlObj.origin === self.location.origin) {
    return fetch(request);
  }
  const keyUrl = canonicalKeyUrl(urlObj);
  const cache = await caches.open(MEDIA_CACHE);

  const cached = await cache.match(keyUrl);
  if (cached) {
    return cached;
  }

  const resp = await fetch(request);
  if (resp && (resp.ok || resp.type === 'opaque')) {
    const nativeTag = resp.headers ? (resp.headers.get('X-Sira-Machine-Cache') || '') : '';
    if (nativeTag.includes('NATIVE-DISK')) {
      nativeDiskCacheActive = true;
    } else {
      try {
        await cache.put(keyUrl, resp.clone());
        if (urlObj.origin === self.location.origin) {
          void pruneOlderVersions(cache, urlObj.pathname, keyUrl);
        }
      } catch (_) {}
    }
  }
  return resp;
}

async function handleStaticCode(request, urlObj) {
  const keyUrl = canonicalKeyUrl(urlObj);
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(keyUrl);

  // Versioned static bundles (?v=...) are immutable -> pure cache-first (0 bytes!)
  if (cached && urlObj.search && /[?&]v=/.test(urlObj.search)) {
    return cached;
  }

  const networkPromise = fetch(request)
    .then(async (resp) => {
      if (resp && resp.ok) {
        try {
          await cache.put(keyUrl, resp.clone());
          void pruneOlderVersions(cache, urlObj.pathname, keyUrl);
        } catch (_) {}
      }
      return resp;
    })
    .catch(() => null);

  if (cached) {
    return cached;
  }
  const net = await networkPromise;
  return net || fetch(request);
}

async function handleDocumentNavigation(request, urlObj) {
  const cache = await caches.open(PAGE_CACHE);
  const keyUrl = `${urlObj.origin}${urlObj.pathname}`;
  try {
    const resp = await fetch(request);
    if (resp && resp.ok) {
      try {
        await cache.put(keyUrl, resp.clone());
      } catch (_) {}
    }
    return resp;
  } catch (_) {
    const fallback = (await cache.match(keyUrl)) || (await cache.match(request));
    if (fallback) return fallback;
    throw new Error('Offline and page not cached');
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.map((name) => {
          if (name.startsWith('siraos-machine-') && !ACTIVE_CACHES.has(name)) {
            return caches.delete(name);
          }
          return Promise.resolve();
        }),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;

  let urlObj;
  try {
    urlObj = new URL(req.url);
  } catch (_) {
    return;
  }

  if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') return;

  const sameOrigin = urlObj.origin === self.location.origin;

  // Cache Google Fonts locally so typography never burns repeat internet data
  if (!sameOrigin) {
    if (isFontOrigin(urlObj.hostname)) {
      event.respondWith(handleImageOrFont(req, urlObj));
    }
    return;
  }

  if (isExcludedPath(urlObj.pathname)) return;
  // Never interfere with the SW script itself
  if (urlObj.pathname.endsWith('/sw-media-cache.js')) return;

  if (STREAM_MEDIA_RE.test(urlObj.pathname)) {
    event.respondWith(handleStreamMedia(req, urlObj));
    return;
  }

  if (ASSET_MEDIA_RE.test(urlObj.pathname)) {
    event.respondWith(handleImageOrFont(req, urlObj));
    return;
  }

  if (STATIC_CODE_RE.test(urlObj.pathname)) {
    event.respondWith(handleStaticCode(req, urlObj));
    return;
  }

  if (req.mode === 'navigate' || (req.headers.get('Accept') || '').includes('text/html')) {
    event.respondWith(handleDocumentNavigation(req, urlObj));
  }
});

// Promote already-fetched first-visit media into persistent CacheStorage (using browser HTTP cache, 0 extra internet bytes!)
self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SEAL_ACTIVE_MEDIA' && Array.isArray(data.urls)) {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(MEDIA_CACHE);
        for (const raw of data.urls) {
          try {
            const u = new URL(raw, self.location.origin);
            if (u.origin !== self.location.origin || isExcludedPath(u.pathname)) continue;
            if (!STREAM_MEDIA_RE.test(u.pathname) && !ASSET_MEDIA_RE.test(u.pathname)) continue;
            const keyUrl = canonicalKeyUrl(u);
            if (await cache.match(keyUrl)) continue;
            let resp = await fetch(keyUrl, {
              method: 'GET',
              mode: 'cors',
              credentials: 'same-origin',
              cache: 'force-cache',
            }).catch(() => null);
            if (!resp || !resp.ok || resp.status !== 200) {
              resp = await fetch(keyUrl, {
                method: 'GET',
                mode: 'cors',
                credentials: 'same-origin',
              }).catch(() => null);
            }
            if (!resp || !resp.ok || resp.status !== 200) continue;
            const nativeTag = resp.headers.get('X-Sira-Machine-Cache') || '';
            if (nativeTag.includes('NATIVE-DISK')) continue;
            await cache.put(keyUrl, resp.clone());
            void pruneOlderVersions(cache, u.pathname, keyUrl);
          } catch (_) {}
        }
      })(),
    );
  } else if (data.type === 'GET_CACHE_STATS' && event.ports && event.ports[0]) {
    event.waitUntil(
      (async () => {
        try {
          const cache = await caches.open(MEDIA_CACHE);
          const keys = await cache.keys();
          let bytes = 0;
          for (const k of keys) {
            const r = await cache.match(k);
            if (r) {
              const cl = parseInt(r.headers.get('Content-Length') || '0', 10);
              if (cl > 0) bytes += cl;
            }
          }
          event.ports[0].postMessage({ count: keys.length, bytes, cacheName: MEDIA_CACHE });
        } catch (err) {
          event.ports[0].postMessage({ count: 0, bytes: 0, error: String(err) });
        }
      })(),
    );
  } else if (data.type === 'CLEAR_MEDIA_CACHE') {
    event.waitUntil(
      Promise.all([caches.delete(MEDIA_CACHE), caches.delete(STATIC_CACHE), caches.delete(PAGE_CACHE)]),
    );
  }
});
