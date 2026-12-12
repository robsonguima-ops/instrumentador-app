// Guarda os arquivos do app no aparelho para funcionar sem internet.
const VERSAO = 'instrumentador-v1.6.0';
const ARQUIVOS = [
  './', './index.html', './styles.css', './app.js', './conteudo.js', './manifest.json',
  './vendor/jspdf.umd.min.js', './icons/icone-192.png', './icons/icone-512.png',
  './fotos/fotos.js', './fotos/adson.jpg', './fotos/afastador-balfour.jpg', './fotos/afastador-deaver.jpg', './fotos/afastador-farabeuf.jpg', './fotos/allis.jpg', './fotos/babcock.jpg', './fotos/bisturi-3.jpg', './fotos/canula-de-aspiracao-poole-yankauer.jpg', './fotos/otica.jpg', './fotos/pinca-backhaus.jpg', './fotos/pinca-de-apreensao-grasper.jpg', './fotos/pinca-foerster-de-anel.jpg', './fotos/pinca-halsted-mosquito.jpg', './fotos/pinca-kocher.jpg', './fotos/pinca-mixter.jpg', './fotos/porta-agulha-mathieu.jpg', './fotos/tesoura-iris.jpg', './fotos/tesoura-metzenbaum.jpg', './fotos/valvula-de-doyen.jpg'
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
