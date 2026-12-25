const SHELL_CACHE = 'sticky-zk-vault-shell-v1';
const SHELL_ASSETS = ['./', './index.html', './manifest.webmanifest', './icon.png'];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL_ASSETS)));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SHELL_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.pathname.includes('/b/')) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res && res.status === 200 && u.origin === self.location.origin) {
        const clone = res.clone();
        caches.open(SHELL_CACHE).then((c) => c.put(e.request, clone)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }) || caches.match('./index.html'))
  );
});
