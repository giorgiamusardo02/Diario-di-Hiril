/* Service worker del Diario di Hiril: cache propria, separata da altre app.
   Alza il numero di versione a ogni pubblicazione di file cambiati. */
const CACHE = "diario-hiril-v1";
const FILES = [
  ".", "index.html", "manifest.webmanifest", "assets/icon.svg",
  "css/theme.css?v=1", "css/styles.css?v=1",
  "js/manuale-config.js?v=1", "js/seed.js?v=1", "js/party-photos.js?v=1",
  "js/bestiario-data.js?v=1", "js/bestiario-imgs.js?v=1",
  "js/indice-manuale.js?v=1", "js/assets.js?v=1", "js/bootstrap.js?v=1", "js/app.js?v=1",
  "js/srd-search.js?v=1", "js/srd-pages.js?v=1",
  "data/backup.json",
];
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: false }).then((hit) => {
      const net = fetch(event.request).then((res) => {
        if (res && res.ok && new URL(event.request.url).origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
