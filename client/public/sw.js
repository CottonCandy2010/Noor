const CACHE_NAME = 'noor-v2'; // bumped — forces the old noor-v1 cache to be discarded
const SHELL_ASSETS = [
  '/',
  '/manifest.json',
  '/icons/noor-192.png',
  '/icons/noor-512.png',
];

// Caches owned by app code rather than by the service worker. The
// nasheed audio cache is filled at runtime by Nasheeds.jsx (Cache API)
// and must survive service-worker activations, or every cached
// nasheed would be thrown away on install.
const PRESERVED_CACHES = ['nasheed-audio'];

// Install — cache the app shell for offline, but never let it go stale:
// the page (index.html) is always fetched network-first in the fetch handler,
// so new builds are picked up immediately.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(SHELL_ASSETS.map((url) => new Request(url, { cache: 'reload' })))
      )
      .then(() => self.skipWaiting())
  );
});

// Activate — delete old caches (including previous noor-v1) so no stale shell
// or assets survive a version bump. Caches in PRESERVED_CACHES are left alone.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && !PRESERVED_CACHES.includes(key))
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Skip non-GET
  if (event.request.method !== 'GET') return;

  // Nasheed audio files are fetched and cached by Nasheeds.jsx itself via the
  // Cache API ('nasheed-audio'). Pass these through untouched so the app keeps
  // full control and the file is never double-cached into the app-shell cache.
  if (
    url.hostname === 'raw.githubusercontent.com' ||
    url.hostname.endsWith('.github.io')
  ) {
    return;
  }

  // API: network-first, cache fallback when offline.
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  // Navigation (the app page / index.html): ALWAYS network-first so every
  // reload pulls the newest HTML + hashed JS/CSS bundles. This is what stops
  // "my changes don't show up" — the old page was being served from cache.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html').then((r) => r || caches.match('/')))
    );
    return;
  }

  // Everything else (hashed JS/CSS assets, images): cache-first, then fetch+store.
  event.respondWith(
    caches.match(event.request)
      .then((cached) => {
        if (cached) return cached;
        return fetch(event.request)
          .then((response) => {
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            return response;
          })
          .catch(() => {
            if (event.request.destination === 'document') return caches.match('/');
          });
      })
  );
});
