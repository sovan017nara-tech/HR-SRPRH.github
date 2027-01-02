const CACHE_NAME = "srprh-hr-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // Always let Supabase API calls go straight to the network
  if (event.request.url.includes("supabase.co")) return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
