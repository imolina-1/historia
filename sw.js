/* Funciona sin conexión. Cambia VERSION cuando se publique una versión nueva de la web. */
const VERSION = "hde-v24";
/* Instalación ligera: solo la página. El resto se guarda a medida que se usa y, pasados unos segundos, la web pide "warm" para completar la copia sin competir con la primera carga. */
const CORE = ["./", "index.html"];
const LATE = ["identidad.css", "linea.css", "pau.css", "temario.css", "temario-data.js", "temario.js", "data.json", "extras.js", "pau.js", "linea.js", "anyo.js", "efemerides.js", "mundo.js", "nota.js", "pulso.js", "mapas.js", "arte_min.js", "fonts/inter-latin-wght-normal.woff2", "fonts/bricolage-latin-wdth-normal.woff2", "fonts/newsreader-latin-wght-normal.woff2", "fonts/newsreader-latin-wght-italic.woff2", "fonts/fraunces-latin-wght-normal.woff2", "fonts/atkinson-hyperlegible-latin-400-normal.woff2", "fonts/atkinson-hyperlegible-latin-700-normal.woff2", "fonts/atkinson-hyperlegible-latin-400-italic.woff2", "icon-192.png"];
self.addEventListener("message", e => {
  if (e.data === "warm") e.waitUntil(caches.open(VERSION).then(c => Promise.all(LATE.map(u => c.match(u).then(h => h || c.add(u)).catch(() => {})))));
});
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => console.warn("SW: no se pudo precargar", u))))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/") || u.searchParams.has("d")) return;
  const estatico = /\.(webp|jpe?g|png|woff2|svg)$/i.test(u.pathname);
  if (estatico) {
    e.respondWith(caches.match(r).then(h => h || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(ch => ch.put(r, c)); } return res; })));
    return;
  }
  /* red primero, pero sin esperar eternamente: si la red tarda más de 2,5 s (bloqueo, mala cobertura) se sirve la copia guardada y la red sigue actualizando la caché */
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(ch => ch.put(r, c)); } return res; });
    if (!hit) return net.catch(() => r.mode === "navigate" ? caches.match("index.html") : Response.error());
    return Promise.race([net, new Promise(ok => setTimeout(() => ok(hit), 2500))]).catch(() => hit);
  }));
});
