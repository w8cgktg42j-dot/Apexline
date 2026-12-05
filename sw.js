// Apexline service worker: page = network first (updates arrive), models/fonts = cache first (offline after the first load)
const V = 'apexline-v74';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(V).then((c) => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png']).catch(() => {}))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url), same = u.origin === location.origin;
  if (same && (r.mode === 'navigate' || /index\.html$|sw\.js$/.test(u.pathname))) {
    e.respondWith(fetch(r, { cache: 'no-cache' }).then((x) => { const c = x.clone(); caches.open(V).then((k) => k.put(r, c)); return x; }).catch(() => caches.match(r).then((m) => m || caches.match('index.html'))));
    return;
  }
  if (same || /^(fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com)$/.test(u.hostname)) {
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((x) => { if (x.ok || x.type === 'opaque') { const c = x.clone(); caches.open(V).then((k) => k.put(r, c)); } return x; })));
  }
});
