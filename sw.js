// Cache hors-ligne : on sert le cache puis on le rafraîchit en arrière-plan.
const CACHE = 'ascension-v147';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'world2.js', 'quiz.js', 'game.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'fonts/archivo.woff2', 'assets/screens/accueil.webp', 'assets/screens/niveau.webp', 'assets/screens/avatar.webp', 'assets/sprites/hero.webp', 'assets/sprites/archer.webp', 'assets/sprites/priest.webp', 'assets/sprites/mage.webp', 'assets/sprites/guard.webp', 'assets/sprites/z1-rat.webp', 'assets/sprites/z1-serpent.webp', 'assets/sprites/z1-sanglier.webp', 'assets/sprites/z1-boss.webp', 'assets/sprites/z2-araignee.webp', 'assets/sprites/z2-chauve-souris.webp', 'assets/sprites/z2-loup.webp', 'assets/sprites/z2-boss.webp', 'assets/sprites/z3-grenouille.webp', 'assets/sprites/z3-crocodile.webp', 'assets/sprites/z3-scorpion.webp', 'assets/sprites/z3-boss.webp', 'assets/sprites/z4-squelette.webp', 'assets/sprites/z4-zombie.webp', 'assets/sprites/z4-fantome.webp', 'assets/sprites/z4-boss.webp', 'assets/sprites/z5-aigle.webp', 'assets/sprites/z5-belier.webp', 'assets/sprites/z5-troll.webp', 'assets/sprites/z5-boss.webp', 'assets/sprites/z6-salamandre.webp', 'assets/sprites/z6-ogre.webp', 'assets/sprites/z6-elementaire.webp', 'assets/sprites/z6-boss.webp', 'assets/sprites/z7-calmar.webp', 'assets/sprites/z7-pieuvre.webp', 'assets/sprites/z7-requin.webp', 'assets/sprites/z7-boss.webp', 'assets/sprites/z8-gobelin.webp', 'assets/sprites/z8-diablotin.webp', 'assets/sprites/z8-automate.webp', 'assets/sprites/z8-boss.webp', 'assets/arena/z1.webp', 'assets/arena/z2.webp', 'assets/arena/z3.webp', 'assets/arena/z4.webp', 'assets/arena/z5.webp', 'assets/arena/z6.webp', 'assets/arena/z7.webp', 'assets/arena/z8.webp'];

// cache: 'reload' : on va chercher chaque fichier sur le serveur, sans passer par le cache HTTP du navigateur
// (GitHub Pages autorise 10 min de cache : sans ça, une nouvelle version pouvait s'installer avec les anciens fichiers).
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(e.request);
    const fresh = fetch(new Request(e.request.url, { cache: 'no-cache' })).then(res => { if (res.ok) cache.put(e.request, res.clone()); return res; }).catch(() => cached);
    return cached || fresh;
  }));
});
