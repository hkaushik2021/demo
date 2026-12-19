const CACHE_NAME = "ynpb-shell-v1";
const MAX_PAGE_CACHE_AGE_MS = 5 * 60 * 1000; // never serve a cached page older than this
const NETWORK_TIMEOUT_MS = 4000;

const APP_SHELL = [
  "/offline.html",
  "/manifest.webmanifest",
  "/favicon.ico",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/logo.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function stampedResponse(response) {
  const headers = new Headers(response.headers);
  headers.set("sw-cached-at", Date.now().toString());
  const body = await response.clone().arrayBuffer();
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function isFresh(response) {
  const stampedAt = Number(response.headers.get("sw-cached-at"));
  if (!stampedAt) return true; // app-shell assets with no stamp: treat as always fresh
  return Date.now() - stampedAt < MAX_PAGE_CACHE_AGE_MS;
}

async function handleNavigation(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const networkResponse = await withTimeout(fetch(request), NETWORK_TIMEOUT_MS);
    if (networkResponse && networkResponse.ok) {
      cache.put(request, await stampedResponse(networkResponse));
      return networkResponse;
    }
    throw new Error("bad response");
  } catch {
    const cached = await cache.match(request);
    if (cached && isFresh(cached)) return cached;
    return (await cache.match("/offline.html")) || Response.error();
  }
}

async function handleStaticAsset(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);

  const networkFetch = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);

  return cached || (await networkFetch) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // never touch cross-origin requests

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request));
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(handleStaticAsset(request));
  }
});
