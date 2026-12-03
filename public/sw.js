/* MyMoneyDecoder offline service worker.
 *
 * Strategy:
 * - Navigations (pages): network first, cache a copy on success, fall back
 *   to the cached copy when offline, then to /offline.html.
 * - /_next/static/* (hashed, immutable build assets): cache first.
 * - Images, fonts and other same-origin GETs: stale-while-revalidate.
 * - /api/* (comments etc.): never intercepted — always network, so a
 *   comment POST can never be served from or written to the cache.
 * - Only the offline page and the homepage are precached, so the worker
 *   installs even if an icon is still being uploaded. The homepage is
 *   precached because the offline page's button points at it.
 * - The page the user is currently on is cached on request (the first
 *   load happens before the worker controls the page).
 */

const CACHE_VERSION = "mmd-v1";
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGES_CACHE = `${CACHE_VERSION}-pages`;
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all([
      caches
        .open(STATIC_CACHE)
        .then((cache) => cache.addAll([OFFLINE_URL])),
      // The offline page's button points at "/", so save the homepage for
      // offline use too — the first visit happens before this worker
      // controls the page, so the fetch handler never sees it. Best
      // effort: a failed fetch must not fail the install.
      caches
        .open(PAGES_CACHE)
        .then((cache) => cache.add("/").catch(() => {})),
    ]).then(() => self.skipWaiting()),
  );
});

// The entry page loads before this worker controls it, so the page asks
// the worker to save it for offline reading once the worker is ready.
self.addEventListener("message", (event) => {
  if (!event.data || event.data.type !== "cache-page") return;
  event.waitUntil(
    caches
      .open(PAGES_CACHE)
      .then((cache) => cache.add(event.data.url).catch(() => {})),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !key.startsWith(CACHE_VERSION))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);
  return cached || network;
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGES_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    const offline = await caches.match(OFFLINE_URL);
    return offline || new Response("You are offline.", { status: 503 });
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // API routes (comments, OG images) are always live — never cached.
  if (url.pathname.startsWith("/api/")) return;

  // Immutable build assets: cache first.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  // Page navigations: network first, cached copy offline, offline page last.
  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
    return;
  }

  // Images, fonts and other same-origin GETs: stale-while-revalidate.
  event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
});
