// Ebeveyn paneli testi: kayıt satırı her oyunda var mı, süre/aşama kaydı doğru mu, kapı ve panel çalışıyor mu.
// Bölümler birbirinden bağımsızdır ve aynı anda koşar (yaklaşık yarım dakika).
// Çalıştırma: cd tests && node ebeveyn-test.js   (CHROMIUM_PATH ile başka bir Chromium verilebilir)
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ttf': 'font/ttf', '.webmanifest': 'application/json' };
const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEY = 'ipek-ebeveyn-v1';
const GAMES = fs.readdirSync(ROOT).filter((d) => d !== 'ebeveyn' && fs.existsSync(path.join(ROOT, d, 'index.html')));

function serve() {
  return new Promise((res) => {
    const srv = http.createServer((q, s) => {
      const u = decodeURIComponent(q.url.split('?')[0]);
      let f = path.join(ROOT, u); if (u.endsWith('/')) f = path.join(f, 'index.html');
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end('yok'); }
      s.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
    }).listen(0, () => res(srv));
  });
}
const day = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const load = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), KEY);
async function gate(page) {
  const [a, b] = (await page.textContent('#q')).split('+').map(Number);
  for (const c of String(a + b)) await page.click(`#keys button:text-is("${c}")`);
  await page.click('#keys button:text-is("Tamam")');
}

(async () => {
  /* 1. dosyalar: her oyun süre kaydını yüklüyor ve aşamasını bir yoldan bildiriyor; ana sayfadaki her kart panelde */
  const { OYUNLAR, kartlar } = await import('data:text/javascript;base64,' + fs.readFileSync(path.join(ROOT, 'ebeveyn/oyunlar.js')).toString('base64'));
  const { OZETLER } = await import('data:text/javascript;base64,' + fs.readFileSync(path.join(ROOT, 'ebeveyn/ozetler.js')).toString('base64'));
  const ana = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), kart = kartlar(ana).map((k) => k.id);
  for (const h of new Set([...ana.matchAll(/href:\s*['"]([^'"]+)\/['"]/g)].map((m) => m[1]))) check(kart.includes(h), `${h}: panel ana sayfadaki kartı okuyamıyor`);
  for (const k of kart) check(GAMES.includes(k), `${k}: ana sayfada kartı var, klasörü yok`);
  const kaynak = (d) => fs.readdirSync(d, { withFileTypes: true }).map((e) => { const f = path.join(d, e.name);
    return e.isDirectory() ? kaynak(f) : /\.(html|js)$/.test(e.name) && !/three/.test(e.name) ? fs.readFileSync(f, 'utf8') : ''; }).join('\n');
  for (const g of GAMES) {
    check(fs.readFileSync(path.join(ROOT, g, 'index.html'), 'utf8').includes('<script src="../ebeveyn/kayit.js" defer>'), `${g}: kayıt satırı yok (node tools/ebeveyn-kayit.js)`);
    const o = OYUNLAR.find((x) => x.id === g);
    const z = OZETLER[g] || {}, konu = (z.konu || '').trim(), fayda = (z.fayda || '').trim();
    check(konu && fayda, `${g}: ebeveyne özeti yok: ebeveyn/ozetler.js içine konu ve fayda ekleyin`);
    if (konu && fayda) check(konu.length <= 45 && fayda.length >= 40 && fayda.length <= 180, `${g}: özet 1-2 kısa cümle olmalı (konu ${konu.length}, fayda ${fayda.length} harf)`);
    check((o && (o.oku || o.serbest)) || /ipekKayit\??\.asama\(/.test(kaynak(path.join(ROOT, g))), `${g}: aşamasını bildirmiyor: window.ipekKayit?.asama(biten, toplam) çağrısı ekleyin`);
  }
  for (const id of Object.keys(OZETLER)) check(GAMES.includes(id), `${id}: özeti var, klasörü yok`);
  const srv = await serve(), base = `http://localhost:${srv.address().port}`;
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

  /* 2. her oyunda süre gerçekten yazılıyor (gerçek zamanla, çıkarken); üç sekme oyunları paylaşır */
  const sure = async (oyunlar) => {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, serviceWorkers: 'block' });
    const page = await ctx.newPage();
    for (const g of oyunlar) {
      const errs = []; const h = (e) => errs.push(String(e)); page.on('pageerror', h);
      await page.goto(`${base}/${g}/`, { waitUntil: 'domcontentloaded' }); await sleep(2300);
      check(await page.evaluate(() => !!window.ipekKayit), `${g}: ipekKayit yüklenmedi`);
      page.off('pageerror', h); errs.filter((e) => /kayit|ipekKayit/.test(e)).forEach((e) => fails.push(`${g}: ${e}`));
      await page.goto(`${base}/ebeveyn/`);
      const o = await load(page), sn = o && o.oyun[g] && o.oyun[g].sn;
      check(sn >= 1 && sn <= 20, `${g}: süre kaydı ${sn}`);
      check(o && o.gun[day(0)] && o.gun[day(0)][g] === sn, `${g}: günlük süre toplamla aynı değil`);
    }
    await ctx.close();
  };

  /* ana sayfanın eski kopyası tarayıcıda saklıyken yeni eklenen oyun panelden açılıyor: kart yine de görünmeli */
  const eskiKopya = async () => {
    let yeni = false; const son = [...ana.matchAll(/^ *\{href:'ingilizce\/'.*\n/gm)].map((m) => m[0]);
    check(son.length === 2, 'eski kopya: kart satırları bulunamadı');
    const s2 = http.createServer((q, s) => { const u = q.url.split('?')[0]; let f = path.join(ROOT, u); if (u.endsWith('/')) f = path.join(f, 'index.html');
      if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); }
      let b = fs.readFileSync(f); if (!yeni && f === path.join(ROOT, 'index.html')) b = son.reduce((t, x) => t.replace(x, ''), b.toString());
      s.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' }); s.end(b); });
    await new Promise((r) => s2.listen(0, r)); const u = `http://localhost:${s2.address().port}`;
    const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), kart_ = () => page.locator('a.game[href^="ingilizce/"]').count();
    await page.goto(`${u}/`); await sleep(500); check(await kart_() === 0, 'eski kopya: kart baştan vardı');
    yeni = true; await page.goto(`${u}/ebeveyn/`); await gate(page); await page.click('#switches [data-id="ingilizce"]');
    await page.click('header a.pill'); await page.waitForURL(`${u}/`); await sleep(1500);
    check(await kart_() === 1, 'panelden açılan yeni oyun ana sayfada çıkmıyor (eski kopya)');
    await ctx.close(); s2.close();
  };

  /* 3. sayaç kuralları: sahte saatle etkin süre, 90 sn dokunulmazsa durma, dokununca sürme, ziyaret sayısı */
  const sayac = async () => {
    const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage();
    await page.clock.install({ time: new Date(Date.now()) });
    await page.goto(`${base}/kukla/`);
    const sn = async () => { const o = await load(page); return o ? o.oyun.kukla.sn : 0; };
    await page.clock.runFor(60000); const a = await sn(); check(a >= 55 && a <= 61, `sayaç: 60 sn yerine ${a}`);
    await page.clock.runFor(600000); const b = await sn(); check(b >= 85 && b <= 95, `sayaç: boşta durmadı (${b})`);
    await page.mouse.move(50, 50); await page.clock.runFor(30000); const c = await sn(); check(c - b >= 25 && c - b <= 31, `sayaç: dokununca sürmedi (${c - b})`);
    check((await load(page)).oyun.kukla.giris === 2, 'ziyaret sayısı yanlış');
    await page.evaluate(() => { ipekKayit.asama(4, 6); ipekKayit.asama(2, 6); });
    const s = (await load(page)).oyun.kukla.asama; check(s.son === 2 && s.eniyi === 4 && s.toplam === 6, `aşama kaydı ${JSON.stringify(s)}`);
    await page.evaluate((k) => localStorage.setItem(k, '{bozuk'), KEY);
    await page.clock.runFor(10000); check(await sn() > 0, 'bozuk kayıttan sonra yeniden başlamadı');
    await ctx.close();
  };

  /* 4. oyunlardan gelen aşama: Minik Ev, Dondurmacı */
  const asama = async () => {
    const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage();
    await page.goto(`${base}/evcilik/`); await sleep(1500);
    await page.evaluate(() => { act(0); act(2); });
    const o = await load(page); check(o && o.oyun.evcilik.asama && o.oyun.evcilik.asama.eniyi === 2, 'evcilik: aşama bildirilmedi');
    await page.goto(`${base}/dondurma/`); await sleep(800);
    for (const id of [0, 3]) { await page.evaluate((i) => document.querySelector(`#choices [data-id="${i}"]`).click(), id); await sleep(700); }
    const d = await load(page); check(d.oyun.dondurma && d.oyun.dondurma.asama && d.oyun.dondurma.asama.eniyi === 1, 'dondurma: aşama bildirilmedi');
    await ctx.close();
  };

  /* 5. panel: boş, dolu, kapı, gün seçimi, silme; üç ekran boyu */
  const panel = async (ad, vp) => {
    const ctx = await browser.newContext({ viewport: vp, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: 'block' }), page = await ctx.newPage();
    page.on('pageerror', (e) => fails.push(`${ad}: sayfa hatası ${e}`));
    // ana sayfaya yarın eklenecek bir oyun: panele hiç dokunmadan görünmeli
    await page.route('**/index.html', async (r) => r.fulfill({ contentType: 'text/html', body: ana.replace(/\{href:'/, "{href:'yarinki-oyun/',name:'İpek\\'in Yarınki Oyunu',desc:'',tags:[]},\n      {href:'") }));
    await page.goto(`${base}/`);
    const box = await page.locator('a.parents').boundingBox(); check(box && box.height >= 44, `${ad}: ana sayfadaki giriş küçük ya da yok`);
    await page.screenshot({ path: path.join(OUT, `ebeveyn-${ad}-0-ana.png`) });
    await page.click('a.parents'); await page.waitForURL(`${base}/ebeveyn/`);
    check(await page.isHidden('#main'), `${ad}: kapı geçilmeden panel görünüyor`);
    await page.click('#keys button:text-is("9")'); await page.click('#keys button:text-is("Tamam")');
    check(await page.isHidden('#main') && await page.textContent('#ans') === '', `${ad}: yanlış cevap kapıyı açtı`);
    await page.screenshot({ path: path.join(OUT, `ebeveyn-${ad}-1-kapi.png`) });
    await gate(page); check(await page.isVisible('#main'), `${ad}: doğru cevap kapıyı açmadı`);
    check(/henüz oyun kaydı yok/.test(await page.textContent('#rest')), `${ad}: boş durum yazısı yok`);

    await page.evaluate(({ KEY, d }) => {
      const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), now = Date.now(), G = 864e5;
      set(KEY, { gun: { [d[0]]: { 'sayi-treni': 840, bade: 300 }, [d[1]]: { zeka: 1500 }, [d[2]]: { agac: 620, evcilik: 400 }, [d[4]]: { 'sayi-treni': 1300, boyama: 900 }, [d[5]]: { bade: 45 }, [d[9]]: { dondurma: 700 }, [d[12]]: { 'yeni-oyun': 1900 } },
        oyun: { 'sayi-treni': { sn: 2140, giris: 4, son: now }, bade: { sn: 345, giris: 2, son: now - 6e5 }, zeka: { sn: 1500, giris: 1, son: now - G }, agac: { sn: 620, giris: 1, son: now - 2 * G }, evcilik: { sn: 400, giris: 1, son: now - 2 * G, asama: { son: 3, eniyi: 7, toplam: 9 } },
          boyama: { sn: 900, giris: 1, son: now - 4 * G }, dondurma: { sn: 700, giris: 2, son: now - 9 * G, asama: { son: 5, eniyi: 5, toplam: 5 } }, 'yeni-oyun': { sn: 1900, giris: 3, son: now - 12 * G, baslik: '<b>Yeni</b> Oyun', asama: { son: 2, eniyi: 2, toplam: 8 } } } });
      set('sayi-treni-v2', { best: 7, pts: 640, badges: ['first', 'to5'] }); set('zeka-oyunlari-v1', { prog: { hafiza: [3, 2, 1], robot: [3, null, 2] } });
      set('agac-v1', { total: 3 }); localStorage.setItem('bade.stars', '12'); set('boyama-kitabi-v1', { pics: { ev: { f: { 0: 'red' }, done: true }, kedi: { f: {}, done: false }, serbest: { done: true } } });
      set('minik-kasif-v1', { total: 11, stickers: 2, stats: { count: [4, 5], color: [3, 6], shape: [0, 0] } });
      set('hayvan-jimnastik-v1', { progress: { dil: { level: 2, rounds: 12, firstTry: 9 } }, shows: [{}] }); localStorage.setItem('veteriner-v1', '{bozuk');
    }, { KEY, d: Array.from({ length: 14 }, (_, i) => day(i)) });
    await page.reload(); await gate(page);
    const T = (id) => page.textContent(`.g[data-id="${id}"]`);
    check(/19\sdk/.test(await page.textContent('.tile:nth-child(1)')), `${ad}: bugünkü süre yanlış`);
    check(/1\ssa\s38\sdk/.test(await page.textContent('.tile:nth-child(2)')), `${ad}: 7 günlük süre yanlış: ${await page.textContent('.tile:nth-child(2)')}`);
    check(/7\. durağı bitirdi, sırada 8/.test(await T('sayi-treni')) && /36\sdk/.test(await T('sayi-treni')), `${ad}: Sayı Treni satırı yanlış`);
    check(/36 bölümden 5 tanesi/.test(await T('zeka')), `${ad}: Zekâ satırı yanlış`);
    check(/12 resimden 1 tanesi/.test(await T('boyama')), `${ad}: Boyama satırı yanlış`);
    check(/7\/9 yıldız/.test(await T('evcilik')), `${ad}: Minik Ev satırı yanlış`);
    check(/Hepsini tamamladı/.test(await T('dondurma')), `${ad}: Dondurmacı satırı yanlış`);
    check(/Kim Bu\?: seviye 2\/3/.test(await T('hayvan-jimnastik')), `${ad}: Hayvan Jimnastik satırı yanlış`);
    check(/<b>Yeni<\/b> Oyun/.test(await T('yeni-oyun')), `${ad}: listede olmayan oyun görünmüyor`);
    check(/Hayvan Hastanesi/.test(await page.textContent('#rest')) && !/Pofi/.test(await page.textContent('#rest')), `${ad}: oynanmayanlar satırı yanlış`);
    check(/Yarınki Oyunu/.test(await page.textContent('#rest')), `${ad}: ana sayfaya eklenen oyun panelde kendiliğinden görünmedi`);
    /* aç/kapat: gizliler listede; tercih ana sayfaya ve arşive yansır, hidden:true'dan önce gelir */
    const dugme = (id) => page.locator(`#switches [data-id="${id}"]`), acik = async (id) => (await dugme(id).getAttribute('aria-checked')) === 'true';
    check(await page.locator('#switches button').count() === kart.length + 1, `${ad}: aç/kapat listesinde eksik oyun var`);
    const yazi = await page.locator('#switches li').allTextContents();
    for (const g of GAMES) check(yazi.some((t) => t.includes(OZETLER[g]?.konu) && t.includes(OZETLER[g]?.fayda)), `${ad}: ${g} özeti panelde görünmüyor`);
    check(!(await acik('konusan-kedi')) && !(await acik('jimnastik')) && await acik('bade') && await acik('zeka'), `${ad}: varsayılan açık/gizli durumu yanlış`);
    await dugme('konusan-kedi').click(); await dugme('bade').click(); await dugme('zeka').click();
    check(await acik('konusan-kedi') && !(await acik('bade')) && !(await acik('zeka')), `${ad}: aç/kapat düğmesi çalışmadı`);
    check(/12 yıldız/.test(await T('bade')), `${ad}: gizlenen oyunun kaydı panelden kayboldu`);
    const evde = await ctx.newPage(); await evde.goto(`${base}/`);
    const var_ = (id) => evde.locator(`a.game[href^="${id}/"]`).count();
    check(await var_('konusan-kedi') === 1 && await var_('bade') === 0 && await var_('zeka') === 0 && await var_('jimnastik') === 0 && await var_('boyama') === 1, `${ad}: ana sayfa tercihe uymuyor`);
    const arsiv = await evde.locator('#archGames a.game').count(); check((await evde.textContent('#archT')).includes(`(${arsiv})`), `${ad}: arşiv sayısı yanlış`);
    await evde.click('.lang [data-lang="tr"]'); check(await var_('bade') === 0 && await var_('konusan-kedi') === 1, `${ad}: Türkçede tercih kayboldu`);
    await evde.evaluate(() => localStorage.setItem('ipek-gizli-v1', '{bozuk')); await evde.reload(); check(await var_('bade') === 1 && await var_('konusan-kedi') === 0, `${ad}: bozuk tercih kaydında varsayılana dönmedi`);
    await evde.evaluate(() => localStorage.setItem('ipek-gizli-v1', '{"konusan-kedi":false,"bade":true}')); await evde.close();
    await page.click('.day[data-n="4"]');
    check(/Boyama Kitabı/.test(await page.textContent('#dayinfo')) && /22\sdk/.test(await page.textContent('#dayinfo')), `${ad}: gün ayrıntısı yanlış`);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); check(wide <= 0, `${ad}: sayfa ${wide}px taşıyor`);
    await page.screenshot({ path: path.join(OUT, `ebeveyn-${ad}-2-panel.png`), fullPage: true });
    await page.click('#reset'); check((await load(page)).oyun.zeka, `${ad}: tek dokunuş kayıtları sildi`);
    await page.click('#reset'); const o = await load(page);
    check(!Object.keys(o.gun).length && !o.oyun.zeka && o.oyun.evcilik.asama.eniyi === 7, `${ad}: silme yanlış`);
    check(await page.evaluate(() => JSON.parse(localStorage.getItem('sayi-treni-v2')).best) === 7, `${ad}: silme oyunun ilerlemesine dokundu`);
    await ctx.close();
  };

  const uc = [0, 1, 2].map((i) => GAMES.filter((_, k) => k % 3 === i));
  const isler = [eskiKopya, ...uc.map((o) => () => sure(o)), async () => { await sayac(); await asama(); }, async () => {
    for (const [ad, vp] of [['telefon', { width: 375, height: 667 }], ['ipad', { width: 1024, height: 768 }], ['kucuk', { width: 320, height: 568 }]]) await panel(ad, vp);
  }];
  await Promise.all(isler.map((f) => f().catch((e) => fails.push(e.message.split('\n')[0]))));
  await browser.close(); srv.close();
  if (fails.length) { console.log(`HATA (${fails.length}):\n- ` + fails.join('\n- ')); process.exit(1); }
  console.log(`Tamam: ${GAMES.length} oyun, sayaç, kapı ve panel.`);
})();
