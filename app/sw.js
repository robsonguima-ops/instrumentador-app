// Guarda os arquivos do app no aparelho para funcionar sem internet.
const VERSAO = 'instrumentador-v1.6.0';
const ARQUIVOS = [
  './', './index.html', './styles.css', './app.js', './conteudo.js', './manifest.json',
  './vendor/jspdf.umd.min.js', './icons/icone-192.png', './icons/icone-512.png',
  './fotos/fotos.js', './fotos/adson.jpg', './fotos/allis.jpg', './fotos/babcock.jpg', './fotos/bisturi-3.jpg', './fotos/tesoura-iris.jpg', './fotos/tesoura-metzenbaum.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request))
  );
});
