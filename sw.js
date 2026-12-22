/* Hält das Programm auf dem Gerät vor, damit es ohne Netz startet. Neue Fassungen werden im Hintergrund geholt und gelten ab dem nächsten Öffnen. */
const CACHE = "ablesung-1";
const DATEIEN = ["./", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("ablesung-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(self.registration.scope)) return;
  const key = r.mode === "navigate" ? "./" : r;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), da = await c.match(key, { ignoreSearch: true });
    const neu = fetch(r.mode === "navigate" ? self.registration.scope : r.url, { cache: "no-cache" }).then(async a => { if (a.ok && !a.redirected) await c.put(key, a.clone()); return a; });
    if (!da) return neu;
    e.waitUntil(neu.catch(() => {}));
    return da;
  })());
});
