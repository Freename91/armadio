// Dopo la prima apertura l'app funziona senza rete. Cambiare V a ogni aggiornamento.
const V = 'armadio-2';
const FILE = ['./', 'index.html', 'stile.css', 'app.js', 'engine.js', 'tendenze.js', 'esempi.js', 'db.js', 'avatar.js', 'ritaglio.js', 'manifest.webmanifest', 'icona-180.png', 'icona-512.png', 'vendor/outfit.woff2', 'vendor/vision.mjs', 'vendor/vision_wasm_internal.js', 'vendor/vision_wasm_internal.wasm', 'models/seg.tflite', 'models/pose.task'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r ?? fetch(e.request))); });
