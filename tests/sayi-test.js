// Test for İpek's Number Train: a whole ride is played by touch (find the numeral balloon, count things by touching them,
// load a wagon, which wagon has more, the missing number, trace a numeral with a finger), a wrong answer is tried on the way,
// then the train leaves, free play with the numbers 0 to 10 and "new train" are checked, plus layout/overflow, both languages,
// the recorded Turkish voice and page errors.
// node sayi-test.js [--only=device]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').split('=')[1];
const DEVICES0 = [{ name: 'iphone-se', width: 375, height: 667, mobile: true }, { name: 'iphone-15', width: 393, height: 852, mobile: true }, { name: 'ipad', width: 820, height: 1180, mobile: true }, { name: 'telefon-yatay', width: 844, height: 390, mobile: true }, { name: 'masaustu', width: 1280, height: 800, mobile: false }];
const DEVICES = DEVICES0.filter(d => !ONLY || d.name === ONLY);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = []; const check = (ok, m) => { if (!ok) fails.push(m); };
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const dev of DEVICES) {
    const tag = dev.name;
    const ctx = await browser.newContext({ viewport: { width: dev.width, height: dev.height }, hasTouch: dev.mobile, isMobile: dev.mobile, locale: 'tr-TR' });
    await ctx.route(/fonts\./, r => r.abort());
    // a fake device voice, so a Turkish line without a recording would show up as device speech
    await ctx.addInitScript(() => {
      window.__tts = [];
      const fake = [{ name: 'Yelda', lang: 'tr-TR', default: false, localService: true, voiceURI: 'y' }, { name: 'Samantha', lang: 'en-US', default: true, localService: true, voiceURI: 's' }];
      try { Object.defineProperty(speechSynthesis, 'getVoices', { value: () => fake }); speechSynthesis.speak = () => { }; } catch (e) { }
      const O = window.SpeechSynthesisUtterance;
      window.SpeechSynthesisUtterance = function (t) { window.__tts.push(String(t)); const u = new O(t); return new Proxy(u, { set(o, k, v) { try { o[k] = v; } catch (e) { } return true; }, get(o, k) { const x = o[k]; return typeof x === 'function' ? x.bind(o) : x; } }); };
    });
    const page = await ctx.newPage(); const errs = [], clips = [];
    page.on('pageerror', e => errs.push(String(e)));
    page.on('request', q => { if (/\/sayi-treni\/audio\/kadin\/.*\.mp3$/.test(q.url())) clips.push(q.url()); });
    const cdp = dev.mobile ? await ctx.newCDPSession(page) : null;
    const box = async (sel, nth = 0) => { const b = await page.locator(sel).nth(nth).boundingBox(); if (!b) throw new Error('görünmüyor: ' + sel); return { x: b.x + b.width / 2, y: b.y + b.height / 2, b }; };
    const tapXY = async (x, y) => { if (dev.mobile) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); };
    const tap = async (sel, nth = 0) => { const c = await box(sel, nth); await tapXY(c.x, c.y); };
    // a finger (or the mouse) drawn through a list of points
    const draw = async pts => {
      if (cdp) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0].x, y: pts[0].y }] });
        for (const p of pts.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p.x, y: p.y }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } else { await page.mouse.move(pts[0].x, pts[0].y); await page.mouse.down(); for (const p of pts.slice(1)) await page.mouse.move(p.x, p.y); await page.mouse.up(); }
    };
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.documentElement.scrollHeight <= innerHeight + 1);
    const inView = b => b.x >= -1 && b.y >= -1 && b.x + b.width <= dev.width + 1 && b.y + b.height <= dev.height + 1;
    const q = () => page.evaluate(() => { const g = __sayi.G, x = g.q; return { k: x.k, want: x.want, n: x.n, i: g.i, free: g.free, opts: x.opts, counts: x.counts, done: x.done }; });
    const waitQ = i => page.waitForFunction(i => __sayi.G.i >= i && !__sayi.busy, i, { timeout: 15000 });
    const allIn = async (sel, what) => { const n = await page.locator(sel).count(); for (let i = 0; i < n; i++) { const b = (await box(sel, i)).b; check(inView(b), `${tag}: ${what}: ${i}. öğe ekranda değil`); check(b.width >= 40 && b.height >= 40, `${tag}: ${what}: ${i}. öğe küçük (${Math.round(b.width)}x${Math.round(b.height)})`); } return n; };
    try {
      await page.goto(base + '/sayi-treni/'); await sleep(500);
      check((await page.title()) === "Ipek's Number Train", `${tag}: başlık İngilizce açılmadı`);
      check(await fits(), `${tag}: açılışta sayfa taşıyor`);
      const tts0 = await page.evaluate(() => __tts.length);
      await tap('.lang button[data-lang="tr"]'); await sleep(200);
      check((await page.title()) === "İpek'in Sayı Treni", `${tag}: TR başlık`);
      // every Turkish sentence has a recording
      const missing = await page.evaluate(async () => { const m = await (await fetch('audio/manifest.json')).json(); return __sayi.allLines('tr').filter(t => !m.clips[t]); });
      check(missing.length === 0, `${tag}: kaydı olmayan cümleler: ${missing.join(' | ')}`);

      const seen = new Set(); let guard = 0, wrongs = 0;
      while (guard++ < 20) {
        const s = await q(); if (s.free || s.k === 'done') break;
        await sleep(800);
        if (!seen.has(s.k)) {
          seen.add(s.k);
          check(await fits(), `${tag}: ${s.k}: sayfa taşıyor`);
          await page.screenshot({ path: path.join(OUT, `sayi-${tag}-${seen.size}-${s.k}.png`) });
        }
        if (s.k === 'find') {
          check(await allIn('.balloon', 'balon') === s.opts.length, `${tag}: balon sayısı`);
          if (!wrongs++) { await tap(`.balloon[data-n="${s.opts.find(n => n !== s.want)}"]`); await sleep(300); check((await q()).i === s.i && await page.locator('.balloon.tried').count() === 1, `${tag}: yanlış balon kabul edildi`); }
          await tap(`.balloon[data-n="${s.want}"]`);
        } else if (s.k === 'count') {
          check(await allIn('.thing', 'sayılacak') === s.n, `${tag}: sayma: ${s.n} şey yok`);
          await allIn('#tray .opt', 'rakam kartı');
          // a numeral before counting does nothing
          await tap(`#tray .opt[data-n="${s.n}"]`); await sleep(200); check((await q()).i === s.i, `${tag}: sayma: saymadan rakam kabul edildi`);
          for (let j = 0; j < s.n; j++) { await tap('.thing:not(.counted)'); await sleep(250); }
          check(await page.locator('.thing .badge').count() === s.n, `${tag}: sayma: rozetler yok`);
          await sleep(1100);
          check(await page.locator('#tray .opt.locked').count() === 0, `${tag}: sayma: rakamlar açılmadı`);
          await tap(`#tray .opt[data-n="${s.n}"]`);
        } else if (s.k === 'load') {
          check(await page.locator('.cuebar i').count() === s.n, `${tag}: yükleme: halka sayısı`);
          check(inView((await box('.wg.big')).b), `${tag}: yükleme: vagon ekranda değil`);
          await allIn('#tray .opt', 'yük');
          for (let j = 0; j < s.n; j++) { await tap('#tray .opt:not(.gone)', j % 5); await sleep(650); }
          check(await page.locator('.wbox i svg').count() === s.n, `${tag}: yükleme: vagonda ${s.n} şey yok`);
          check(await page.locator('.cuebar i.on').count() === s.n, `${tag}: yükleme: halkalar dolmadı`);
          await tap('#tray .opt', 0); await sleep(300);
          check(await page.locator('.wbox i svg').count() === s.n, `${tag}: yükleme: fazladan yüklendi`);
        } else if (s.k === 'more') {
          check(await allIn('button.wg', 'vagon') === 2, `${tag}: iki vagon yok`);
          await tap(`button.wg[data-w="${1 - s.want}"]`); await sleep(300);
          check((await q()).i === s.i, `${tag}: az olan vagon kabul edildi`);
          await tap(`button.wg[data-w="${s.want}"]`);
        } else if (s.k === 'seq') {
          check(await page.locator('.wg.gap').count() === 1, `${tag}: eksik vagon yok`);
          const row = (await box('.row')).b; check(inView(row), `${tag}: sıra treni ekrana sığmıyor`);
          await allIn('#tray .opt', 'rakam kartı');
          await tap(`#tray .opt[data-n="${s.opts.find(n => n !== s.want)}"]`); await sleep(300);
          check((await q()).i === s.i, `${tag}: yanlış eksik sayı kabul edildi`);
          await tap(`#tray .opt[data-n="${s.want}"]`); await sleep(900);
          check(await page.locator('.wg.gap').count() === 0, `${tag}: eksik sayı yerine oturmadı`);
        } else if (s.k === 'trace') {
          const tb = (await box('#trace')).b; check(inView(tb) && tb.height >= 200, `${tag}: çizim alanı küçük ya da dışarıda`);
          // a scribble in a corner is not enough
          await draw([{ x: tb.x + 10, y: tb.y + tb.height - 10 }, { x: tb.x + 30, y: tb.y + tb.height - 15 }]); await sleep(200);
          check((await q()).i === s.i, `${tag}: köşeye karalama çizim sayıldı`);
          const pts = await page.evaluate(() => __sayi.tracePath());
          for (const st of [...new Set(pts.map(p => p.s))]) await draw(pts.filter(p => p.s === st));
          await sleep(300);
          check(await page.locator('#trace.ok').count() === 1, `${tag}: rakam çizimi tamamlanmadı`);
          // the last wagon: the train leaves
          await page.waitForFunction(() => __sayi.G.q.k === 'done', null, { timeout: 8000 }).catch(() => fails.push(`${tag}: tren yola çıkmadı`));
          break;
        }
        await waitQ(s.i + 1).catch(() => fails.push(`${tag}: ${s.k}: sıradaki soru gelmedi`));
      }
      check(['find', 'count', 'load', 'more', 'seq', 'trace'].every(k => seen.has(k)), `${tag}: bütün etkinlikler görülmedi (${[...seen]})`);
      await sleep(2000);
      check(await page.locator('#bigtrain .wg').count() === 9, `${tag}: final treni 8 vagon + lokomotif değil`);
      await page.screenshot({ path: path.join(OUT, `sayi-${tag}-7-final.png`) });
      check(await page.evaluate(() => __sayi.S.total) === 1, `${tag}: biten yolculuk sayılmadı`);

      await page.waitForFunction(() => __sayi.G.free, null, { timeout: 12000 }).catch(() => fails.push(`${tag}: serbest oyun başlamadı`));
      await sleep(300);
      check(await page.locator('#prog .pw[data-on="1"]').count() === 8, `${tag}: bütün vagonlar dolmadı`);
      check(await allIn('#tray .opt', 'sayı tuşu') === 11, `${tag}: 0-10 tuşları yok`);
      check(inView((await box('#againBtn')).b), `${tag}: yeni tren düğmesi ekranda değil`);
      await tap('#tray .opt[data-n="4"]'); await sleep(900 + 4 * 780 + 300);
      check(await page.locator('.wbox i svg').count() === 4, `${tag}: serbest oyun: 4 şey gelmedi`);
      await tap('#tray .opt[data-n="0"]'); await sleep(300);
      check(await page.locator('.wbox i').count() === 0 && (await page.locator('.bignum').textContent()) === '0', `${tag}: serbest oyun: sıfır boş değil`);
      check(await fits(), `${tag}: serbest oyunda sayfa taşıyor`);
      await page.screenshot({ path: path.join(OUT, `sayi-${tag}-8-serbest.png`) });
      const tts = await page.evaluate(() => __tts.slice());
      check(tts.length === tts0, `${tag}: Türkçede cihaz sesi kullanıldı: ${JSON.stringify(tts.slice(tts0))}`);
      check(clips.length >= 15, `${tag}: Türkçe kayıtlar çalınmadı (${clips.length} istek)`);

      // English works too
      await tap('.lang button[data-lang="en"]'); await sleep(200);
      check((await page.title()) === "Ipek's Number Train", `${tag}: EN başlık`);
      await tap('#againBtn'); await sleep(400);
      const s2 = await q();
      check(s2.k === 'find' && s2.i === 0 && !s2.free, `${tag}: yeni tren baştan başlamadı`);
      check(await page.evaluate(() => __sayi.level()) === 7, `${tag}: ikinci yolculukta sayılar büyümedi`);
      await page.reload(); await sleep(300);
      check(await page.evaluate(() => __sayi.S.total) === 1, `${tag}: yolculuk kaydedilmedi`);
    } catch (e) { fails.push(`${tag}: ${e.message.split('\n')[0]}`); await page.screenshot({ path: path.join(OUT, `sayi-${tag}-HATA.png`) }).catch(() => { }); }
    errs.forEach(e => fails.push(`${tag}: sayfa hatası: ${e}`));
    console.log(tag, 'bitti');
    await ctx.close();
  }
  await browser.close(); srv.close();
  if (fails.length) { console.log('HATALAR:\n' + fails.join('\n')); process.exit(1); }
  console.log('Sayı Treni: tüm testler geçti');
})();
