/* PlopDoku · modo sin internet
   - El juego y sus íconos se guardan al instalar.
   - El juego se actualiza solo: se usa la copia guardada y se busca
     la versión nueva en segundo plano (llega en la siguiente apertura).
   - La música se guarda la primera vez que suena.
   - Los niveles en línea se piden a internet y, sin conexión, se usa la última copia. */
const CACHE = "plopdoku-5.2d";
const BASICOS = ["./", "./index.html", "./manifest.webmanifest", "./iconos/icono-192.png", "./iconos/icono-512.png", "./iconos/icono-maskable-512.png", "./iconos/apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICOS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("plopdoku-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;                     // PayPal, fuentes, etc.: directo a internet
  if (url.pathname.endsWith("niveles.json")) {                     // niveles: primero internet
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); return r; }).catch(() => caches.match(req)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(guardada => {
    const deRed = fetch(req).then(r => { if (r && r.ok && r.status === 200) { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); } return r; }).catch(() => guardada);
    return guardada || deRed;
  }));
});
