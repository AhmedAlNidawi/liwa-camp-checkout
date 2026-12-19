const SAVE = 'cleancheck-app-7';
const SHELL = [
  './',
  'index.html',
  'qrcode.js',
  'src/app.js',
  'src/trip.js',
  'src/text.js',
  'src/style.css',
  'src/fonts.css',
  'src/about.css',
  'about.html',
  'litter-worker.js',
  'sample-before.jpg',
  'sample-after.jpg',
  'manifest.webmanifest',
  'icon-192.png',
];
const ENGINE = /ort\.wasm\.min\.js$|ort-wasm\.(js|wasm)$/;
addEventListener('install', (e) => {
  skipWaiting();
  e.waitUntil(
    caches.open(SAVE).then((c) => Promise.allSettled(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' }))))),
  );
});
addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) =>
        Promise.all(k.filter((x) => x.startsWith('cleancheck-app-') && x !== SAVE).map((x) => caches.delete(x))),
      )
      .then(() => clients.claim()),
  ),
);
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.onnx')) return;
  const save = (r) => {
    if (r.ok) {
      const c = r.clone();
      e.waitUntil(caches.open(SAVE).then((x) => x.put(u.origin + u.pathname, c)));
    }
    return r;
  };
  const saved = () => caches.match(u.origin + u.pathname);
  if (ENGINE.test(u.pathname)) {
    e.respondWith(saved().then((r) => r || fetch(e.request).then(save)));
    return;
  }
  e.respondWith(
    fetch(e.request)
      .then(save)
      .catch(() => saved().then((r) => r || Response.error())),
  );
});
