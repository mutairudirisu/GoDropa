const CACHE_NAME = "godropa-shell-v1";
const PRECACHE_URLS = [
  "/",
  "/offline.html",
  "/godropa-icon.svg",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-512.png",
  "/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(PRECACHE_URLS);

      const shell = await cache.match("/");
      if (shell) {
        const html = await shell.text();
        const assets = new Set(
          [...html.matchAll(/(?:src|href)=["']([^"']*\/_next\/static\/[^"']+)["']/g)]
            .map((match) => new URL(match[1], self.location.origin).href),
        );

        await Promise.all(
          [...assets].map(async (url) => {
            try {
              const response = await fetch(url);
              if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}`);
              }
              await cache.put(url, response);
            } catch (error) {
              console.error(`GoDropa could not cache app asset: ${url}`, error);
            }
          }),
        );
      }

      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith("godropa-shell-") && name !== CACHE_NAME)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const response = await fetch(request);
          if (response.ok && url.pathname === "/") {
            await cache.put("/", response.clone());
          }
          return response;
        } catch (error) {
          console.warn("GoDropa navigation failed; serving the offline shell.", error);
          return (
            (await cache.match(request)) ||
            (await cache.match("/")) ||
            (await cache.match("/offline.html")) ||
            Response.error()
          );
        }
      })(),
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request);
        if (cached) {
          return cached;
        }

        const response = await fetch(request);
        if (response.ok) {
          await cache.put(request, response.clone());
        }
        return response;
      })(),
    );
  }
});
