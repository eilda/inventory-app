// 비품 관리 프로그램 — 홈 화면 앱용 (항상 최신 파일을 먼저 받고, 인터넷이 끊겼을 때만 저장해 둔 화면을 씀)
const CACHE = 'inv3-v1';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './manifest.webmanifest', './icon-192.png']).catch(() => {})));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return;   // 구글 서버 요청은 건드리지 않음
  e.respondWith(fetch(req).then(r => {
    if (r.ok && !/config\.json$/.test(u.pathname)) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
