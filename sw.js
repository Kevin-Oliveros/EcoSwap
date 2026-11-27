const CACHE_NAME = 'ecoswap-pwa-v10';
const ASSETS = [
  './',
  './index.html',
  './video.html',
  './demo.html',
  './voices-data.js',
  './styles.css?v=10',
  './app.js?v=10',
  './logo.jpg',
  './manifest.json'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  // Only intercept same-origin GET requests so external CDNs (Tailwind, FontAwesome, Leaflet, Supabase) never fail or cache opaque errors
  if (url.origin !== self.location.origin || event.request.method !== 'GET') {
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then(res => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }).then(cached => cached || Response.error()))
  );
});
