const CACHE_NAME = 'prospace-cache-v0.9.27';
const urlsToCache = [
  './',
  './index.html',
  'index.html',
  './css/style.css',
  './css/style.css?v=0.7.20',
  './js/app.js',
  './js/app.js?v=0.7.20',
  './js/grid.js?v=0.7.20',
  './js/storage.js?v=0.7.20',
  './js/hub.js?v=0.7.20',
  './js/wallpapers.js?v=0.7.20',
  './widgets/base.js',
  './widgets/shortcut.js?v=0.7.20',
  './widgets/search.js?v=0.7.20',
  './widgets/folder.js?v=0.7.20',
  './widgets/checklist.js?v=0.7.20',
  './widgets/clock.js?v=0.7.20',
  './widgets/notes.js?v=0.7.20',
  './widgets/community/quote.js?v=0.7.20',
  './widgets/community/pomodoro.js?v=0.7.20',
  './widgets/community/finance.js?v=0.7.20',
  './widgets/community/sessions.js?v=0.7.20',
  './widgets/community/weather.js?v=0.7.20',
  './widgets/community/news.js?v=0.7.20',
  './widgets/community/calendar.js?v=0.7.20',
  './widgets/registry.json',
  './favicon.svg',
  './icons/app-icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-icon-192.png',
  './icons/maskable-icon-512.png',
  './manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      // Bypass browser HTTP disk cache so widget/module updates are never stuck on stale files
      await Promise.allSettled(urlsToCache.map(async url => {
        try {
          const res = await fetch(new Request(url, { cache: 'reload' }));
          if (res && res.ok) await cache.put(url, res);
        } catch (_) {}
      }));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Allow cross-origin live API requests (CoinGecko, Binance, Unsplash, jsDelivr) to pass directly
  if (url.origin !== self.location.origin) {
    return;
  }

  // Bypass cache for explicit cache-busting network checks (e.g. manifest.json?t=...)
  if (event.request.cache === 'no-store') {
    event.respondWith(fetch(event.request).catch(() => caches.match(event.request, { ignoreSearch: true })));
    return;
  }

  // 1. Navigation Requests: Instant Cache-First with Background Revalidation
  if (event.request.mode === 'navigate' || event.request.destination === 'document') {
    event.respondWith(
      (async () => {
        const cached = await caches.match(event.request, { ignoreSearch: true })
          || await caches.match('./index.html', { ignoreSearch: true })
          || await caches.match('index.html', { ignoreSearch: true })
          || await caches.match('./', { ignoreSearch: true });

        const networkFetch = fetch(event.request).then(async networkResponse => {
          if (networkResponse && networkResponse.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(event.request, networkResponse.clone());
            await cache.put('./index.html', networkResponse.clone());
          }
          return networkResponse;
        }).catch(() => null);

        if (cached) {
          event.waitUntil(networkFetch);
          return cached;
        }

        const netRes = await networkFetch;
        if (netRes) return netRes;

        return new Response('<!DOCTYPE html><html><body><h1>ProSpace Offline</h1></body></html>', {
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
      })()
    );
    return;
  }

  // 2. Local Assets (JS, CSS, JSON, Images): Instant Cache-First + Stale-While-Revalidate
  event.respondWith(
    (async () => {
      const cachedResponse = await caches.match(event.request)
        || await caches.match(event.request, { ignoreSearch: true });

      const networkFetch = fetch(event.request).then(async networkResponse => {
        if (networkResponse && networkResponse.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(event.request, networkResponse.clone());
        }
        return networkResponse;
      }).catch(() => null);

      if (cachedResponse) {
        event.waitUntil(networkFetch);
        return cachedResponse;
      }

      const netRes = await networkFetch;
      if (netRes) return netRes;
      return new Response('', { status: 404, statusText: 'Not Found' });
    })()
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientsList => {
      for (const client of clientsList) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./');
    })
  );
});
