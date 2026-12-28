/* KadaiBill Pro offline cache v7.0 — network-first, versioned precache + photos */
const CACHE = 'kadaibill-pro-v7.0';
const FILES = ['index.html', 'css/styles.css?v=7.0', 'js/core.js?v=7.0', 'js/app.js?v=7.0',
  'js/vendor/qrcode.js', 'manifest.webmanifest', 'icon.svg', 'icon-96.png', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'img/atta-1kg.jpg', 'img/back-cover.jpg', 'img/bajji.jpg', 'img/beard-trim.jpg', 'img/bonda.jpg', 'img/boost.jpg', 'img/bread.jpg', 'img/bun-butter-jam.jpg', 'img/bun.jpg', 'img/charger.jpg', 'img/chicken-biryani.jpg', 'img/coffee.jpg', 'img/cool-drink-250ml.jpg', 'img/dosa.jpg', 'img/earphones.jpg', 'img/egg-1-pc.jpg', 'img/facial.jpg', 'img/hair-colour.jpg', 'img/haircut.jpg', 'img/head-massage.jpg', 'img/horlicks.jpg', 'img/idli-2-pc.jpg', 'img/meals.jpg', 'img/milk-500ml.jpg', 'img/oil-1l.jpg', 'img/parotta-2-pc.jpg', 'img/pongal.jpg', 'img/recharge-service.jpg', 'img/rice-1kg.jpg', 'img/shampoo-sachet.jpg', 'img/shave.jpg', 'img/soap.jpg', 'img/sugar-1kg.jpg', 'img/tea.jpg', 'img/tempered-glass.jpg', 'img/usb-cable.jpg', 'img/vadai.jpg', 'img/water-bottle-1l.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res && res.ok && new URL(e.request.url).origin === self.location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })
      .then(hit => hit || caches.match('index.html')))
  );
});
