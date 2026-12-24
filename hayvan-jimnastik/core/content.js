// İçerik: bütün oyun içeriği JSON dosyalarında. Hayvan eklemek için content/animals.json'a bir kayıt,
// assets/manifest.json'a görselleri, content/voice-lines.json'a cümleleri eklemek yeter; kod değişmez.
export async function loadContent(base = '', fetcher = (u) => fetch(u)) {
  const get = async (p) => { const r = await fetcher(base + p); if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); };
  const [voice, animals, games, assets] = await Promise.all([
    get('content/voice-lines.json'), get('content/animals.json'), get('content/games.json'), get('assets/manifest.json'),
  ]);
  const assetByFile = new Map(assets.assets.map((a) => [a.file, a]));
  return {
    voice, animals, games, assets, assetByFile,
    animal: (id) => animals.animals.find((a) => a.id === id),
    isPlaceholder: (file) => (assetByFile.get(file) || {}).status !== 'final',
  };
}

// görselleri önceden yükler; eksik dosyalar listede döner (oyun durmaz)
export function preloadImages(urls) {
  return Promise.all(urls.map((u) => new Promise((res) => {
    const im = new Image();
    im.onload = () => res(null);
    im.onerror = () => res(u);
    im.src = u;
  }))).then((r) => r.filter(Boolean));
}
