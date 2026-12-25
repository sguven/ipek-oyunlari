// Panelin oyun listesi ana sayfadan (../index.html içindeki kart listesi) okunur: oradaki her yeni oyun panelde kendiliğinden görünür.
// Aşama için oyunun  window.ipekKayit?.asama(biten, toplam)  çağırması yeter; buraya satır eklemek gerekmez.
// Aşağıdaki liste yalnızca bu çağrıdan önce yazılmış oyunlar için: kendi kayıtlarını (localStorage) okuyup aşamaya çevirir.
//   oku(s) → { d, n: çubuk için biten/toplam (isteğe bağlı), metin: 'nerede olduğu', ek: ['kısa ayrıntı', ...] }, boş kayıtta null
//   ad: ana sayfa okunamazsa ya da oyun orada yoksa kullanılan ad;  serbest: bölümü olmayan oyun;  birim: asama() sayısının adı
const say = (v) => (Array.isArray(v) ? v.length : Number(v) || 0);
const dogru = (ad, [c, t] = [0, 0]) => (t ? `${ad}: ilk denemede %${Math.round((100 * c) / t)}` : '');
const varsa = (n, metin) => (n ? metin : '');

export const OYUNLAR = [
  { id: 'sayi-treni', ad: 'Sayı Treni', key: 'sayi-treni-v2', oku: (s) => {
    const b = Math.min(20, say(s.best));
    if (!b && !s.pts) return null;
    return { d: b, n: 20, metin: b >= 20 ? '20 durağın hepsi bitti' : b ? `${b}. durağı bitirdi, sırada ${b + 1} sayısı` : 'İlk durakta, 1 sayısını öğreniyor',
      ek: [`${say(s.badges)}/9 rozet`, `${say(s.pts)} puan`] };
  } },
  { id: 'hayvan-jimnastik', ad: 'Hayvan Jimnastik Okulu', simge: 'assets/animals/tavsan/idle.webp', key: 'hayvan-jimnastik-v1', oku: (s) => {
    const AD = { dil: 'Kim Bu?', fen: 'Kim Nerede Yaşar', mantik: 'Minderleri Diz' }, p = s.progress || {};
    const oynanan = Object.keys(AD).filter((k) => p[k] && p[k].rounds), gosteri = say(s.shows);
    if (!oynanan.length && !gosteri) return null;
    return { metin: oynanan.map((k) => `${AD[k]}: seviye ${p[k].level}/3`).join(', ') || 'Kendi gösterisini hazırlıyor',
      ek: [...oynanan.map((k) => `${AD[k]}: ${p[k].rounds} tur, ilk denemede %${Math.round((100 * say(p[k].firstTry)) / p[k].rounds)}`), varsa(gosteri, `${gosteri} kayıtlı gösteri`)] };
  } },
  { id: 'agac', ad: 'Yılbaşı Ağacı', key: 'agac-v1', oku: (s) => (say(s.total) ? { metin: `${say(s.total)} ağaç süsledi` } : null) },
  { id: 'direksiyon', ad: 'İpek Direksiyonda', key: 'direksiyon-v1', oku: (s) => {
    const v = say(s.visited);
    return v || say(s.total) ? { d: v, n: 4, metin: `4 yerden ${v} tanesine gitti`, ek: [`${say(s.total)} yıldız`] } : null;
  } },
  { id: 'veteriner', ad: 'Hayvan Hastanesi', key: 'veteriner-v1', oku: (s) => (say(s.total)
    ? { d: say(s.healed), n: 5, metin: `Bu turda 5 hayvandan ${say(s.healed)} tanesi iyileşti`, ek: [`Toplam ${say(s.total)} tedavi`] } : null) },
  { id: 'evcilik', ad: 'Minik Ev', simge: 'home.svg', birim: 'yıldız' },
  { id: 'dondurma', ad: 'Dondurmacı', simge: 'cone.svg', birim: 'sipariş' },
  { id: 'saklambac', ad: 'Saklambaç', simge: 'icon.svg', key: 'ipek-saklambac-v1', oku: (s) => {
    const m = say(s.medals);
    return m ? { d: m, n: 3, metin: `3 yerden ${m} tanesinde herkesi buldu` } : null;
  } },
  { id: 'bade', ad: 'İpek ve Bade', simge: 'icon.png', key: 'bade.stars', oku: (s) => (say(s) ? { metin: `${say(s)} yıldız kazandı` } : null) },
  { id: 'kukla', ad: 'Kukla Sahnesi', simge: 'ayi.svg', serbest: true },
  { id: 'zeka', ad: 'Zekâ Oyunları', key: 'zeka-oyunlari-v1', oku: (s) => {
    const O = { hafiza: ['Hafıza', 6], yapboz: ['Yapboz', 7], robot: ['Robot Yolu', 10], farkli: ['Hangisi Farklı', 6], sirala: ['Sırala', 7] };
    const bit = (k) => ((s.prog || {})[k] || []).filter(Boolean).length;
    const ks = Object.keys(O), d = ks.reduce((a, k) => a + bit(k), 0), n = ks.reduce((a, k) => a + O[k][1], 0);
    return d ? { d, n, metin: `${n} bölümden ${d} tanesi bitti`, ek: ks.filter(bit).map((k) => `${O[k][0]} ${bit(k)}/${O[k][1]}`) } : null;
  } },
  { id: 'boyama', ad: 'Boyama Kitabı', key: 'boyama-kitabi-v1', oku: (s) => {
    const p = s.pics || {}, d = Object.keys(p).filter((k) => k !== 'serbest' && p[k] && p[k].done).length;
    const basladi = Object.values(p).some((x) => x && (say(Object.keys(x.f || {})) || say(x.b) || say(x.s)));
    return d || basladi ? { d, n: 12, metin: `12 resimden ${d} tanesi bitti` } : null;
  } },
  { id: 'minik-kasif', ad: 'Minik Kâşif', key: 'minik-kasif-v1', oku: (s) => {
    const st = s.stats || {};
    return say(s.total) ? { d: Math.min(4, 1 + Math.floor(say(s.total) / 8)), n: 4, metin: `Seviye ${Math.min(4, 1 + Math.floor(say(s.total) / 8))}/4`,
      ek: [`${say(s.stickers)} çıkartma`, dogru('Sayma', st.count), dogru('Renkler', st.color), dogru('Şekiller', st.shape)] } : null;
  } },
  { id: 'unicorn', ad: 'Pırıl’ın Gökkuşağı', key: 'piril-rainbow-v1', oku: (s) => {
    const st = s.stats || {};
    return say(s.total) ? { d: say(s.bands), n: 7, metin: `${say(s.rainbows)} gökkuşağı bitti, şimdikinde 7 renkten ${say(s.bands)} tanesi var`,
      ek: [dogru('Örüntü', st.pattern), dogru('Çok mu, az mı', st.more), dogru('Gölgeler', st.shadow)] } : null;
  } },
  { id: 'kelebek', ad: 'Kelebek Bahçesi', key: 'kelebek-bahcesi-v1', oku: (s) => (say(s.caught)
    ? { metin: `${say(s.caught)} kelebek yakaladı, ${say(s.jars)} kavanoz doldurdu`,
      ek: [varsa(say(s.colorRounds), `Renk avı: ${say(s.colorRounds)} tur`), varsa(say(s.countRounds), `Say ve yakala: ${say(s.countRounds)} tur`), varsa(say(s.aiDone), `Robota öğretme: ${say(s.aiDone)}`)] } : null) },
  { id: 'yardim', ad: 'Yardım Köyü', key: 'yardim-koyu-v1', oku: (s) => {
    const d = Object.keys(s.helped || {}).length;
    return say(s.hearts) || d ? { d, n: 9, metin: `9 arkadaştan ${d} tanesine yardım etti`,
      ek: [`${say(s.hearts)} kalp`, varsa(say(s.shares), `${say(s.shares)} paylaşma`), varsa(say(s.cleans), `${say(s.cleans)} park temizliği`)] } : null;
  } },
  { id: 'araba', ad: 'Araba Gezisi', key: 'araba-gezisi-v1', oku: (s) => (say(s.tours) || say(s.starsAll)
    ? { metin: say(s.tours) ? `${say(s.tours)} tur tamamladı` : 'İlk turunda', ek: [`${say(s.starsAll)} yıldız`] } : null) },
  { id: 'cesnigir', ad: 'Çeşnigir Turu', simge: null,   // simgesi yok, baş harfi görünür
    key: 'cesnigir-surus-v1', oku: (s) => (say(s.rounds) || say(s.stars)
    ? { metin: say(s.rounds) ? `${say(s.rounds)} tur tamamladı` : 'İlk turunda', ek: [`${say(s.stars)} yıldız`] } : null) },
  { id: 'jimnastik', ad: 'Jimnastik Salonu', key: 'jimnastik-v1', oku: (s) => {
    const d = Object.keys(s.st || {}).filter((k) => k !== 'free' && s.st[k]).length, h = Object.keys(s.learned || {}).length;
    return d || h ? { d, n: 7, metin: `7 istasyondan ${d} tanesi bitti`, ek: [`12 hareketten ${h} tanesini öğrendi`] } : null;
  } },
  { id: 'ingilizce', ad: 'Koko ile İngilizce', key: 'ingilizce-v1', oku: (s) => {
    const w = Object.values(s.words || {}), d = Object.keys(s.done || {}).length, ok = w.reduce((a, x) => a + say(x.ok), 0), n = w.reduce((a, x) => a + say(x.ok) + say(x.no), 0);
    return d || w.length ? { d, n: 7, metin: `7 bölümden ${d} tanesi bitti`, ek: [`30 kelimeden ${w.filter((x) => x.ok).length} tanesini ilk denemede buldu`, dogru('Dinleyip bulma', [ok, n])] } : null;
  } },
  { id: 'konusan-kedi', ad: 'Konuşan Kedi Pofi', simge: 'icon.png', serbest: true },
];

// ana sayfadaki kart listesi (Türkçe adlar önce gelir): [{ id, ad, kart: true, gizli }]; gizli = hidden:true (varsayılan)
export function kartlar(html) {
  const out = new Map(), re = /\{\s*href:\s*'([a-z0-9-]+)\/',\s*name:\s*(?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)")([^\n]*)/g;
  for (const m of html.matchAll(re)) {
    if (out.has(m[1])) continue;
    const ad = (m[2] ?? m[3]).replace(/\\(.)/g, '$1');
    out.set(m[1], { id: m[1], ad, kart: true, gizli: /hidden:\s*true/.test(m[4]) });
  }
  return [...out.values()];
}
// kart listesi + bilinen oyunlar + yalnızca kaydı olanlar. Ana sayfada kartı olmayan ya da gizli oyun, oynanmadıysa gösterilmez.
export function oyunListesi(kart, kayitlar) {
  const bil = new Map(OYUNLAR.map((o) => [o.id, o]));
  const list = kart.map((k) => ({ ...bil.get(k.id), ...k }));
  const var_ = new Set(list.map((o) => o.id));
  for (const o of OYUNLAR) if (!var_.has(o.id)) { var_.add(o.id); list.push({ ...o, gizli: kart.length > 0 }); }
  for (const id of Object.keys(kayitlar)) if (!var_.has(id)) list.push({ id, ad: kayitlar[id].baslik || id, gizli: true });
  return list;
}

// ebeveynin bu cihazdaki aç/kapat tercihi: { oyun: true (gizli) | false (açık) }; tercih yoksa hidden:true geçerli.
// Ana sayfa aynı kaydı okur (index.html, isHidden).
export const GIZLI_KEY = 'ipek-gizli-v1';
function tercihler(depo) {
  let o = null; try { o = JSON.parse(depo.getItem(GIZLI_KEY)); } catch (e) { /* bozuk kayıt: varsayılan */ }
  return o && typeof o === 'object' ? o : {};
}
export function gizliMi(o, depo = window.localStorage) {
  const v = tercihler(depo)[o.id];
  return typeof v === 'boolean' ? v : !!o.gizli;
}
export function gizle(id, gizli, depo = window.localStorage) {
  try { depo.setItem(GIZLI_KEY, JSON.stringify({ ...tercihler(depo), [id]: gizli })); return true; } catch (e) { return false; }
}

// bir oyunun durumu: { d, n, metin, ek } ya da null (henüz başlamadı)
export function durum(o, kayit, depo = window.localStorage) {
  let r = null;
  try {
    const ham = o.key && depo.getItem(o.key);
    if (ham && o.oku) r = o.oku(JSON.parse(ham));
  } catch (e) { r = null; }
  const a = kayit && kayit.asama;
  if (!r && a && a.toplam) {
    const birim = o.birim || 'bölüm';
    r = { d: a.eniyi, n: a.toplam, ek: [a.son !== a.eniyi ? `Son oyunda ${a.son}/${a.toplam}` : ''],
      metin: a.eniyi >= a.toplam ? `Hepsini tamamladı (${a.toplam} ${birim})` : `En iyi sonucu ${a.eniyi}/${a.toplam} ${birim}` };
  } else if (!r && a && a.eniyi) r = { metin: `${a.eniyi} ${o.birim || 'bölüm'} bitti` };
  if (r) r.ek = (r.ek || []).filter(Boolean);
  return r;
}
