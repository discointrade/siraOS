const CACHE_NAME = 'uec-vision-ai-v2.0.0';
const ASSETS = [
  './',
  './index.html',
  './patient.html',
  './clinic.html',
  './partner.html',
  './download.html',
  './vision-app.css',
  './vision-welcome-cookie.js',
  './vision-engine.js',
  './vision-3d-scan.js',
  './vision-labs-clinic.js',
  './vision-patient-modules.js',
  './vision-clinic-os.js',
  './vision-partner-pro.js',
  './manifest.json',
  './manifest-patient.json',
  './manifest-clinic.json',
  './manifest-partner.json',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './icon-patient-180.png',
  './icon-patient-192.png',
  './icon-patient-512.png',
  './icon-clinic-180.png',
  './icon-clinic-192.png',
  './icon-clinic-512.png',
  './icon-partner-180.png',
  './icon-partner-192.png',
  './icon-partner-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
