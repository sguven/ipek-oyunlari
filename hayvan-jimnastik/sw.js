// Çevrimdışı çalışma: ilk açılışta kabuk, içerik, görseller ve ses dosyaları önbelleğe alınır.
// Bir şey değiştiğinde VERSION artırılır; eski önbellek silinir.
const VERSION = 'hj-13';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'core/style.css', 'core/app.js', 'core/audio.js', 'core/store.js',
  'core/session.js', 'core/content.js', 'core/animal.js', 'core/adaptive.js', 'core/parent.js',
  'content/voice-lines.json', 'content/animals.json', 'content/games.json', 'assets/manifest.json', 'icons/icon-192.png',
  '../ebeveyn/kayit.js'];

async function listAll() {
  const files = [...CORE];
  try {
    const [voice, assets, games] = await Promise.all(['content/voice-lines.json', 'assets/manifest.json', 'content/games.json']
      .map((p) => fetch(p, { cache: 'no-cache' }).then((r) => r.json())));
    for (const l of voice.lines) files.push(`${voice.narrator.folder}/${l.id}.mp3`);
    for (const a of assets.assets) if (a.status !== 'missing') files.push(a.file);
    for (const g of games.games) if (g.ready) files.push(g.module, ...(g.files || []));
  } catch (e) { /* çekirdekle yetin */ }
  return files;
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    // eksik bir dosya kurulumu bozmasın diye tek tek eklenir
    await Promise.all((await listAll()).map((f) => c.add(f).catch(() => null)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const r = await fetch(req);
      if (r.ok) c.put(req, r.clone());
      return r;
    } catch (err) {
      return (await c.match('index.html')) || Response.error();
    }
  })());
});
