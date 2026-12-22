const CACHE_NAME = 'shaley-planner-v1';
const PLANNER_PREFIX = '/planner/';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './shaley.js',
  './data/zones.js',
  './data/plants.js',
  './manifest.webmanifest',
  './assets/icon-192.png?v=3',
  './assets/icon-512.png?v=3',
  './assets/apple-touch-icon.png?v=3',
  './assets/hero-banner.jpg'
];

function inPlannerScope(url) {
  return url.origin === self.location.origin && url.pathname.startsWith(PLANNER_PREFIX);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('shaley-planner-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (!inPlannerScope(url)) return;

  const isHtmlOrManifest =
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.webmanifest');

  if (isHtmlOrManifest) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
