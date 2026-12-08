
/* =====================================================
   STRIPON SERVICE WORKER
   Offline app shell and safe static-resource caching
   GitHub Pages compatible
   ===================================================== */

const CACHE_VERSION = "stripon-offline-v3";
const APP_CACHE = CACHE_VERSION + "-app";
const STATIC_CACHE = CACHE_VERSION + "-static";

// Automatically uses the folder containing this file.
// Works with https://username.github.io/Stripon-/
const APP_ROOT = new URL("./", self.location.href);
const INDEX_URL = new URL("index.html", APP_ROOT).href;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(APP_CACHE);

      try {
        const response = await fetch(INDEX_URL, {
          cache: "reload"
        });

        if (response.ok) {
          await cache.put(INDEX_URL, response);
        }
      } catch (error) {
        console.warn("STRIPON app shell will cache after first visit:", error);
      }

      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys.map((key) => {
          if (
            key.startsWith("stripon-offline-") &&
            key !== APP_CACHE &&
            key !== STATIC_CACHE
          ) {
            return caches.delete(key);
          }
        })
      );

      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never intercept Firebase authentication,
  // Firestore, Storage uploads, or other live APIs.
  if (
    url.hostname.includes("googleapis.com") ||
    url.hostname.includes("firebaseio.com") ||
    url.hostname.includes("firebasestorage.app") ||
    url.hostname.includes("cloudfunctions.net")
  ) {
    return;
  }

  // Navigation: try internet first, then cached STRIPON.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);

          if (response.ok) {
            const cache = await caches.open(APP_CACHE);
            await cache.put(INDEX_URL, response.clone());
          }

          return response;
        } catch (error) {
          const cached = await caches.match(INDEX_URL);

          if (cached) return cached;

          return new Response(
            "STRIPON is offline. Please connect to the internet once to load the app.",
            {
              status: 503,
              headers: {
                "Content-Type": "text/plain; charset=utf-8"
              }
            }
          );
        }
      })()
    );

    return;
  }

  // Cache same-origin app files, excluding media downloads.
  if (url.origin === self.location.origin) {
    const isMedia =
      /\.(mp4|webm|mov|mp3|m4a|wav|jpg|jpeg|png|gif|webp)$/i.test(url.pathname);

    if (isMedia) return;

    event.respondWith(
      (async () => {
        const cache = await caches.open(STATIC_CACHE);
        const cached = await cache.match(request);

        if (cached) return cached;

        try {
          const response = await fetch(request);

          if (response.ok && response.type !== "opaque") {
            await cache.put(request, response.clone());
          }

          return response;
        } catch (error) {
          return new Response("This resource is unavailable offline.", {
            status: 503,
            headers: {
              "Content-Type": "text/plain; charset=utf-8"
            }
          });
        }
      })()
    );

    return;
  }

  // Cache Firebase SDK JavaScript after a successful online visit.
  if (
    url.hostname === "www.gstatic.com" &&
    request.destination === "script"
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(STATIC_CACHE);
        const cached = await cache.match(request);

        if (cached) return cached;

        try {
          const response = await fetch(request);

          if (response.ok || response.type === "opaque") {
            await cache.put(request, response.clone());
          }

          return response;
        } catch (error) {
          return new Response(
            "Firebase SDK is not cached. Reconnect to the internet.",
            {
              status: 503,
              headers: {
                "Content-Type": "text/plain; charset=utf-8"
              }
            }
          );
        }
      })()
    );
  }
});

