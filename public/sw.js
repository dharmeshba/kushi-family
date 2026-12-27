// Alerts, and a copy of the pictures, fonts and voices so the app opens quickly on a slow connection.
const CACHE = "kushi-1", KEEP = /^\/(art|fonts|voice|icons)\//;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // A sound asked for in parts cannot be stored, so those requests go straight to the network.
  if (e.request.method !== "GET" || url.origin !== location.origin || !KEEP.test(url.pathname) || e.request.headers.has("range")) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), had = await cache.match(e.request);
    if (had) return had;
    const r = await fetch(e.request);
    if (r.status === 200) e.waitUntil(cache.put(e.request, r.clone()));
    return r;
  })());
});

self.addEventListener("push", (e) => {
  const { body, url } = e.data.json();
  e.waitUntil(self.registration.showNotification("Kushi.family", { body, icon: "/icons/192.png", data: url }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const url = new URL(e.notification.data, location.origin).href;
    const open = (await self.clients.matchAll({ type: "window" })).find((c) => c.url.startsWith(url));
    return open ? open.focus() : self.clients.openWindow(url);
  })());
});
