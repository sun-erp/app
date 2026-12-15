/* SFWL Maintenance ERP — ইনস্টল-অ্যাপের service worker
   শুধু এই ছোট খোলস-পাতা (লোগো, আইকন, ম্যানিফেস্ট) ফোনে জমা রাখে, যাতে অ্যাপ দ্রুত খোলে
   আর নেট না থাকলে "ইন্টারনেট নেই" পাতা দেখায়। আসল ERP-র কোনো ডাটা এখানে জমা হয় না। */
const CACHE = 'sfwl-erp-shell-v1';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-192.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;          // Google-এর পাতা/ডাটা — সবসময় সরাসরি নেট থেকে
  // খোলস-পাতা: আগে নেট (নতুন ভার্সন পেতে), নেট না থাকলে জমা রাখা কপি
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match('./index.html'); });
    })
  );
});
