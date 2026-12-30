const CACHE_PREFIX = 'prospace-cache-';
const CACHE_NAME = 'prospace-cache-v0.9.84';

// Core shell + every ES module statically imported by js/app.js.
// These MUST all be present in CacheStorage before a new SW activation is allowed,
// otherwise the previous working offline cache stays active (prevents iOS white/offline screen).
const CRITICAL_ASSETS = [
  './',
  './index.html',
  './css/style.css?v=0.7.73',
  './js/app.js?v=0.7.73',
  './js/grid.js?v=0.7.73',
  './js/storage.js?v=0.7.73',
  './js/hub.js?v=0.7.73',
  './js/wallpapers.js?v=0.7.73',
  './js/icon_cache.js?v=0.7.73',
  './widgets/base.js',
  './widgets/shortcut.js?v=0.7.73',
  './widgets/search.js?v=0.7.73',
  './widgets/folder.js?v=0.7.73',
  './widgets/checklist.js?v=0.7.73',
  './widgets/clock.js?v=0.7.73',
  './widgets/notes.js?v=0.7.73',
  './widgets/community/finance.js?v=0.7.73',
  './widgets/community/sessions.js?v=0.7.73',
  './widgets/community/pomodoro.js?v=0.7.73',
  './widgets/community/quote.js?v=0.7.73',
  './widgets/community/weather.js?v=0.7.73',
  './widgets/community/news.js?v=0.7.73',
  './widgets/community/calendar.js?v=0.7.73',
  './widgets/community/sober.js?v=0.7.73'
];

const OPTIONAL_ASSETS = [
  './widgets/registry.json',
  './manifest.json',
  './favicon.svg',
  './icons/app-icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-icon-192.png',
  './icons/maskable-icon-512.png'
];

async function fetchAndCache(cache, url) {
  const res = await fetch(new Request(url, { cache: 'reload' }));
  if (!res || !res.ok) throw new Error(`Precache failed: ${url} (${res ? res.status : 'network'})`);
  await cache.put(url, res.clone());
  // Alias the unversioned path from the same network response. This keeps runtime
  // lookups offline-safe without downloading every asset twice during install.
  const cleanUrl = url.split('?')[0];
  if (cleanUrl !== url) {
    try { await cache.put(cleanUrl, res.clone()); } catch (_) {}
  }
}

async function fetchAndCacheWithRetry(cache, url) {
  try {
    await fetchAndCache(cache, url);
  } catch (err) {
    // One gentle retry for flaky mobile connections
    await new Promise(r => setTimeout(r, 350));
    await fetchAndCache(cache, url);
  }
}

async function precacheAll() {
  const cache = await caches.open(CACHE_NAME);
  // Batch critical assets (6 at a time) so weak connections don't saturate and drop requests
  const BATCH_SIZE = 6;
  const failedCritical = [];
  for (let i = 0; i < CRITICAL_ASSETS.length; i += BATCH_SIZE) {
    const batch = CRITICAL_ASSETS.slice(i, i + BATCH_SIZE);
    const results = await Promise.allSettled(batch.map(url => fetchAndCacheWithRetry(cache, url)));
    results.forEach(r => { if (r.status === 'rejected') failedCritical.push(r); });
  }
  if (failedCritical.length > 0) {
    // Abort activation: keep the previous healthy service worker + cache alive for offline use.
    throw new Error(`Precache incomplete (${failedCritical.length} critical assets failed)`);
  }
  // Ensure navigation shell is truly available offline before allowing activation.
  const hasShell = await cache.match('./index.html') || await cache.match('./');
  if (!hasShell) throw new Error('Precache incomplete: navigation shell missing');
  await Promise.allSettled(OPTIONAL_ASSETS.map(url => fetchAndCache(cache, url)));
}

self.addEventListener('install', event => {
  event.waitUntil(
    precacheAll().then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const hasShell = await cache.match('./index.html') || await cache.match('./');
      if (hasShell) {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter(key => key !== CACHE_NAME && key.startsWith(CACHE_PREFIX))
            .map(key => caches.delete(key))
        );
      }
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function matchInAnyCache(request, ignoreSearch = true) {
  const opts = ignoreSearch ? { ignoreSearch: true } : undefined;
  let hit = await caches.match(request, opts);
  if (hit) return hit;
  try {
    const keys = await caches.keys();
    for (const key of keys) {
      if (!key.startsWith(CACHE_PREFIX)) continue;
      const cache = await caches.open(key);
      hit = await cache.match(request, opts);
      if (hit) return hit;
    }
  } catch (_) {}
  return null;
}

async function matchShellInAnyCache() {
  const candidates = ['./index.html', './', 'index.html'];
  for (const candidate of candidates) {
    const hit = await matchInAnyCache(candidate, true);
    if (hit) return hit;
  }
  return null;
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Allow cross-origin live API requests (CoinGecko, Binance, Unsplash, jsDelivr) to pass directly
  if (url.origin !== self.location.origin) {
    return;
  }

  // Bypass cache for explicit cache-busting network checks (e.g. manifest.json?t=...)
  if (event.request.cache === 'no-store') {
    event.respondWith(
      fetch(event.request).catch(async () => {
        const cached = await matchInAnyCache(event.request, true);
        return cached || new Response('', { status: 503, statusText: 'Offline' });
      })
    );
    return;
  }

  // 1. Navigation Requests: Instant Cache-First with Background Revalidation
  if (event.request.mode === 'navigate' || event.request.destination === 'document') {
    event.respondWith(
      (async () => {
        const cached = await matchInAnyCache(event.request, true) || await matchShellInAnyCache();

        const networkFetch = fetch(event.request).then(async networkResponse => {
          if (networkResponse && networkResponse.ok) {
            try {
              const cache = await caches.open(CACHE_NAME);
              await cache.put(event.request, networkResponse.clone());
              await cache.put('./index.html', networkResponse.clone());
              await cache.put('./', networkResponse.clone());
            } catch (_) {}
          }
          return networkResponse;
        }).catch(() => null);

        if (cached) {
          event.waitUntil(networkFetch);
          return cached;
        }

        const netRes = await networkFetch;
        if (netRes) return netRes;

        // Last-resort recovery: try every cache one more time before showing offline shell
        const fallbackShell = await matchShellInAnyCache();
        if (fallbackShell) return fallbackShell;

        return new Response(
          `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ProSpace</title><style>html,body{height:100%;margin:0;background:#1a1d22;color:#fff;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center}button{margin-top:16px;padding:10px 18px;border:0;border-radius:12px;background:#3b82f6;color:#fff;font-weight:700;font-size:14px}</style></head><body><div><div style="font-size:18px;font-weight:800;margin-bottom:6px">ProSpace</div><div style="opacity:.7;font-size:13px">You are offline. Reconnect once to finish caching the workspace.</div><button onclick="location.reload()">Retry</button></div></body></html>`,
          { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
        );
      })()
    );
    return;
  }

  // 2. Local Assets (JS, CSS, JSON, Images): Instant Cache-First + Stale-While-Revalidate
  event.respondWith(
    (async () => {
      const cachedResponse = await matchInAnyCache(event.request, true);

      const networkFetch = fetch(event.request).then(async networkResponse => {
        if (networkResponse && networkResponse.ok) {
          try {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(event.request, networkResponse.clone());
          } catch (_) {}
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
