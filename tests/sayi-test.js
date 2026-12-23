// Test for İpek's Number Train (1 to 20): the map opens with only station 1 open; a locked station does not open;
// station 1 is played by touch (meet the number, write it with a finger, match the dot card, count by touch, count the
// drum beats, more or fewer, the missing number), wrong answers are tried on the way and never move on; the station ends
// with stars, points and a badge and opens station 2; then station 14 (two wagons of ten, writing a two-digit number,
// listen-and-find, adding two wagons) and on one device stations 3 and 4 (one leaves, one more comes). Also: free play,
// saving, both languages, one voice at a time (never two clips at once), the recorded Turkish voice, layout and page errors.
// node sayi-test.js [--only=device]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').split('=')[1];
const DEVICES0 = [{ name: 'iphone-se', width: 375, height: 667, mobile: true }, { name: 'iphone-15', width: 393, height: 852, mobile: true, deep: true }, { name: 'ipad', width: 820, height: 1180, mobile: true }, { name: 'telefon-yatay', width: 844, height: 390, mobile: true }, { name: 'masaustu', width: 1280, height: 800, mobile: false }];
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
    // a fake device voice (so a Turkish line without a recording shows up as device speech), and a watch on how many
    // voice clips play at the same time
    await ctx.addInitScript(() => {
      window.__tts = []; window.__maxVoices = 0;
      const fake = [{ name: 'Yelda', lang: 'tr-TR', default: false, localService: true, voiceURI: 'y' }, { name: 'Samantha', lang: 'en-US', default: true, localService: true, voiceURI: 's' }];
      try { Object.defineProperty(speechSynthesis, 'getVoices', { value: () => fake }); speechSynthesis.speak = () => { }; } catch (e) { }
      const O = window.SpeechSynthesisUtterance;
      window.SpeechSynthesisUtterance = function (t) { window.__tts.push(String(t)); const u = new O(t); return new Proxy(u, { set(o, k, v) { try { o[k] = v; } catch (e) { } return true; }, get(o, k) { const x = o[k]; return typeof x === 'function' ? x.bind(o) : x; } }); };
      // every voice clip that starts is checked against the clips still sounding (not stopped, not at their natural end)
      const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop, live = new Set();
      P.start = function (...a) {
        if (this.buffer && this.buffer.duration > .25) {
          const t = this.context.currentTime; for (const x of [...live]) if (x.stopped || t >= x.end - .03) live.delete(x);
          const me = { end: t + this.buffer.duration, stopped: false }; this.__me = me; live.add(me);
          window.__maxVoices = Math.max(window.__maxVoices, live.size);
          if (live.size > 1) (window.__ov = window.__ov || []).push(window.__sayi && __sayi.G && __sayi.G.q ? __sayi.G.q.k : '?');
        }
        return start.apply(this, a);
      };
      /* a clip that is stopped fades out in 60 ms: from here on it no longer counts as talking */
      P.stop = function () { if (this.__me) this.__me.stopped = true; return stop.apply(this, arguments); };
    });
    const page = await ctx.newPage(); const errs = [], clips = [];
    page.on('pageerror', e => errs.push(String(e)));
    page.on('request', q => { if (/\/sayi-treni\/audio\/\w+\/.*\.mp3$/.test(q.url())) clips.push(q.url()); });
    const cdp = dev.mobile ? await ctx.newCDPSession(page) : null;
    const box = async (sel, nth = 0) => { const b = await page.locator(sel).nth(nth).boundingBox(); if (!b) throw new Error('görünmüyor: ' + sel); return { x: b.x + b.width / 2, y: b.y + b.height / 2, b }; };
    const tapXY = async (x, y) => { if (dev.mobile) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); };
    const tap = async (sel, nth = 0) => { const c = await box(sel, nth); await tapXY(c.x, c.y); };
    const draw = async pts => {
      if (cdp) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0].x, y: pts[0].y }] });
        for (const p of pts.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p.x, y: p.y }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } else { await page.mouse.move(pts[0].x, pts[0].y); await page.mouse.down(); for (const p of pts.slice(1)) await page.mouse.move(p.x, p.y); await page.mouse.up(); }
    };
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.documentElement.scrollHeight <= innerHeight + 1);
    const inView = b => b.x >= -1 && b.y >= -1 && b.x + b.width <= dev.width + 1 && b.y + b.height <= dev.height + 1;
    const q = () => page.evaluate(() => { const g = __sayi.G, x = g.q; return { k: x.k, N: x.N, want: x.want, n: x.n, i: g.i, opts: x.opts, counts: x.counts, ready: x.ready, locked: x.locked, a: x.a, b: x.b, busy: __sayi.busy }; });
    const until = (fn, arg, ms = 15000) => page.waitForFunction(fn, arg, { timeout: ms });
    const idle = () => until(() => !__sayi.busy && !__sayi.talking, null, 15000).catch(() => { });
    const allIn = async (sel, what) => { await sleep(500); const n = await page.locator(sel).count(); for (let i = 0; i < n; i++) { const b = (await box(sel, i)).b; check(inView(b), `${tag}: ${what}: ${i}. öğe ekranda değil`); check(b.width >= 39 && b.height >= 39, `${tag}: ${what}: ${i}. öğe küçük (${Math.round(b.width)}x${Math.round(b.height)})`); } return n; };
    const stays = async (s, what) => { await sleep(250); const s2 = await q(); check(s2.i === s.i && s2.k === s.k, `${tag}: ${what}`); };

    // plays the station that is on screen to its end; wrongs=true also tries a wrong answer at every question
    const playStation = async (N, wrongs, shots) => {
      const seen = new Set(); let guard = 0;
      while (guard++ < 12) {
        await page.waitForFunction(() => __sayi.G && __sayi.G.q, null, { timeout: 8000 });
        let s = await q(); if (s.k === 'done') break;
        if (!seen.has(s.k)) {
          seen.add(s.k);
          check(await fits(), `${tag}: ${N}/${s.k}: sayfa taşıyor`);
          if (shots) { await sleep(700); await page.screenshot({ path: path.join(OUT, `sayi-${tag}-${N}-${seen.size}-${s.k}.png`) }); }
        }
        const k = s.k;
        if (k === 'intro') {
          await until(() => __sayi.G.q.ready, null, 20000).catch(() => fails.push(`${tag}: ${N}: tanışma bitmedi`));
          check(await page.locator('.wbox i svg').count() === N, `${tag}: ${N}: tanışmada vagonda ${N} şey yok`);
          check(await page.locator('.wg').count() === (N > 10 ? 2 : 1), `${tag}: ${N}: tanışmada vagon sayısı`);
          if (shots) await page.screenshot({ path: path.join(OUT, `sayi-${tag}-${N}-1b-intro.png`) });
          await tap('#bn');
        } else if (k === 'trace') {
          await idle();
          const tb = (await box('#trace')).b; check(inView(tb) && tb.height >= 180, `${tag}: çizim alanı küçük ya da dışarıda`);
          if (wrongs) { await draw([{ x: tb.x + 10, y: tb.y + tb.height - 10 }, { x: tb.x + 30, y: tb.y + tb.height - 15 }]); await stays(s, 'köşeye karalama çizim sayıldı'); }
          const pts = await page.evaluate(() => __sayi.tracePath());
          check(new Set(pts.map(p => p.s)).size === await page.evaluate(N => __sayi.strokes(N).length, N), `${tag}: ${N}: çizgi sayısı`);
          // a numeral drawn only most of the way (each stroke stops before its last bit) is not finished yet
          if (wrongs) { for (const stn of [...new Set(pts.map(p => p.s))]) { const a = pts.filter(p => p.s === stn); await draw(a.slice(0, Math.max(2, Math.floor(a.length * 0.8)))); } await stays(s, `${N}: yarım çizim tamamlandı sayıldı`); }
          for (const stn of [...new Set(pts.map(p => p.s))]) await draw(pts.filter(p => p.s === stn));
          await until(i => __sayi.G.i > i || __sayi.G.q.ok, s.i, 3000).catch(() => fails.push(`${tag}: ${N}: sayı yazma tamamlanmadı`));
        } else if (k === 'match') {
          await idle();
          check(await allIn('.dcard', 'nokta kartı') === 3, `${tag}: 3 nokta kartı yok`);
          if (wrongs) { await tap(`.dcard[data-n="${s.opts.find(n => n !== s.want)}"]`); await stays(s, 'yanlış nokta kartı kabul edildi'); await idle(); }
          await tap(`.dcard[data-n="${s.want}"]`);
        } else if (k === 'count') {
          await idle();
          check(await allIn('.thing', 'sayılacak') === s.n, `${tag}: sayma: ${s.n} şey yok`);
          await tap(`#tray .opt[data-n="${s.n}"]`); await stays(s, 'saymadan rakam kabul edildi');
          for (let j = 0; j < s.n; j++) { await tap('.thing:not(.counted)'); await sleep(120); }
          check(await page.locator('.thing .badge').count() === s.n, `${tag}: sayma: rozetler yok`);
          await until(() => !__sayi.busy && document.querySelectorAll('#tray .opt.locked').length === 0, null, 8000).catch(() => fails.push(`${tag}: sayma: rakamlar açılmadı`));
          await allIn('#tray .opt', 'rakam kartı');
          if (wrongs) { await tap(`#tray .opt[data-n="${s.opts.find(n => n !== s.want)}"]`); await stays(s, 'sayma: yanlış rakam kabul edildi'); await idle(); }
          await tap(`#tray .opt[data-n="${s.n}"]`);
        } else if (k === 'beats') {
          check(await page.locator('#drum').count() === 1, `${tag}: davul yok`);
          await until(() => __sayi.G.q.locked === false && !__sayi.busy, null, 20000).catch(() => fails.push(`${tag}: davul bitmedi`));
          if (wrongs) {
            await tap(`#tray .opt[data-n="${s.opts.find(n => n !== s.want)}"]`); await stays(s, 'davul: yanlış sayı kabul edildi');
            await sleep(400); await until(() => __sayi.G.q.locked === false && !__sayi.busy && !__sayi.G.q.playing, null, 20000).catch(() => fails.push(`${tag}: davul tekrar çalmadı`));
          }
          await tap(`#tray .opt[data-n="${s.want}"]`);
        } else if (k === 'listen') {
          await idle();
          check(await allIn('.balloon', 'balon') === s.opts.length, `${tag}: balon sayısı`);
          if (wrongs) { await tap(`.balloon[data-n="${s.opts.find(n => n !== s.want)}"]`); await stays(s, 'yanlış balon kabul edildi'); await idle(); }
          await tap(`.balloon[data-n="${s.want}"]`);
        } else if (k === 'more' || k === 'less') {
          await idle();
          check(await allIn('[data-w]', 'karşılaştırma') === 2, `${tag}: iki vagon/kart yok`);
          if (wrongs) { await tap(`[data-w="${1 - s.want}"]`); await stays(s, `${k}: yanlış taraf kabul edildi`); await idle(); }
          await tap(`[data-w="${s.want}"]`);
        } else if (k === 'plus' || k === 'minus') {
          await until(() => __sayi.G.q.locked === false && !__sayi.busy, null, 15000).catch(() => fails.push(`${tag}: ${k}: hazır olmadı`));
          check(await page.locator('.wbox i svg').count() === N, `${tag}: ${k}: vagonda ${N} şey yok`);
          if (wrongs) { await tap(`#tray .opt[data-n="${s.opts.find(n => n !== s.want)}"]`); await stays(s, `${k}: yanlış kabul edildi`); await idle(); }
          await tap(`#tray .opt[data-n="${s.want}"]`);
        } else if (k === 'add') {
          await idle();
          check(await page.locator('.wbox.tap>i').count() === N, `${tag}: toplama: ${N} şey yok`);
          await tap('.wbox.tap>i', 0); await sleep(150);
          check(await page.locator('.wbox.tap>i.counted').count() === 1, `${tag}: toplama: dokunarak sayılmadı`);
          if (wrongs) { await tap(`#tray .opt[data-n="${s.opts.find(n => n !== s.want)}"]`); await stays(s, 'toplama: yanlış kabul edildi'); await idle(); }
          await tap(`#tray .opt[data-n="${s.want}"]`);
        } else if (k === 'seq') {
          await idle();
          check(await page.locator('.wg.gap').count() === 1, `${tag}: eksik vagon yok`);
          check(inView((await box('.row')).b), `${tag}: sıra treni ekrana sığmıyor`);
          if (wrongs) { await tap(`#tray .opt[data-n="${s.opts.find(n => n !== s.want)}"]`); await stays(s, 'yanlış eksik sayı kabul edildi'); await idle(); }
          await tap(`#tray .opt[data-n="${s.want}"]`);
        }
        await until(i => __sayi.G.i > i || __sayi.G.q.k === 'done', s.i, 20000).catch(() => fails.push(`${tag}: ${N}/${k}: sıradaki soru gelmedi`));
      }
      return seen;
    };
    try {
      await page.goto(base + '/sayi-treni/'); await sleep(500);
      check((await page.title()) === "Ipek's Number Train", `${tag}: başlık İngilizce açılmadı`);
      check(await page.evaluate(() => __sayi.view) === 'map', `${tag}: harita açılmadı`);
      check(await fits(), `${tag}: haritada sayfa taşıyor`);
      const tts0 = await page.evaluate(() => __tts.length);
      await tap('.lang button[data-lang="tr"]'); await sleep(200);
      check((await page.title()) === "İpek'in Sayı Treni", `${tag}: TR başlık`);
      const missing = await page.evaluate(async () => { const m = await (await fetch('audio/manifest.json')).json(); return __sayi.allLines('tr').filter(t => !m.clips[t]); });
      check(missing.length === 0, `${tag}: kaydı olmayan cümleler: ${missing.slice(0, 5).join(' | ')} (${missing.length})`);
      // the map: 20 stations, 1 open, the rest locked; all on screen
      check(await allIn('.st', 'durak') === 20, `${tag}: 20 durak yok`);
      check(await page.locator('.st.cur').count() === 1 && await page.locator('.st.lock').count() === 19, `${tag}: kilitler yanlış`);
      await allIn('.bdg', 'rozet');
      await page.screenshot({ path: path.join(OUT, `sayi-${tag}-0-harita.png`) });
      // the voice can be changed on the map (Emel -> Emma -> Thalita -> Emel); each plays its own recordings
      for (const v of ['emma', 'thalita', 'kadin']) {
        await tap('#voiceBtn'); await sleep(900);
        check(await page.evaluate(() => __sayi.S.voice) === v, `${tag}: ses seçimi ${v} olmadı`);
        check(clips.some(u => u.includes('/audio/' + v + '/')), `${tag}: ${v} sesi çalınmadı`);
      }
      await tap('.st[data-n="5"]'); await sleep(300);
      check(await page.evaluate(() => __sayi.view) === 'map', `${tag}: kilitli durak açıldı`);

      // station 1, played slowly (real voice timing) with wrong answers
      await tap('.st[data-n="1"]'); await sleep(300);
      check(await page.evaluate(() => __sayi.view) === 'play', `${tag}: 1. durak açılmadı`);
      const seen1 = await playStation(1, true, true);
      check(['intro', 'trace', 'match', 'count', 'beats', 'more', 'seq'].every(k => seen1.has(k)), `${tag}: 1. durakta etkinlikler eksik (${[...seen1]})`);
      await sleep(1500);
      check(await page.locator('.dstar').count() === 3, `${tag}: 3 yıldız yok`);
      check(await page.evaluate(() => __sayi.S.best) === 1, `${tag}: durak bitti sayılmadı`);
      check(await page.evaluate(() => __sayi.S.badges.includes('first')), `${tag}: ilk rozet verilmedi`);
      check(await page.evaluate(() => __sayi.S.pts) >= 120, `${tag}: puan yok`);
      check(await fits(), `${tag}: bitişte sayfa taşıyor`);
      await allIn('#tray .opt', 'bitiş düğmesi');
      await page.screenshot({ path: path.join(OUT, `sayi-${tag}-1-9-bitti.png`) });
      await tap('#toMap'); await sleep(400);
      check(await page.locator('.st.done').count() === 1 && (await page.locator('.st.cur').getAttribute('data-n')) === '2', `${tag}: 2. durak açılmadı`);
      await page.screenshot({ path: path.join(OUT, `sayi-${tag}-1-harita-sonra.png`) });

      // station 14, fast
      await page.evaluate(() => { __sayi.setFast(true); __sayi.open(13); });
      await tap('.st[data-n="14"]'); await sleep(300);
      const seen14 = await playStation(14, dev.deep, true);
      check(['intro', 'trace', 'match', 'count', 'listen', 'less', 'add'].every(k => seen14.has(k)), `${tag}: 14. durakta etkinlikler eksik (${[...seen14]})`);
      await sleep(300);
      check(await page.evaluate(() => __sayi.S.best) === 14, `${tag}: 14 bitmedi`);
      if (dev.deep) {
        for (const N of [3, 4, 20]) { await page.evaluate(N => __sayi.startLevel(N), N); await sleep(200); const sn = await playStation(N, true, N === 20); check(sn.has(N === 3 ? 'minus' : 'plus'), `${tag}: ${N}: bir eksik/fazla yok`); await sleep(200); }
        check(await page.evaluate(() => __sayi.S.badges.length) >= 5, `${tag}: rozetler kazanılmadı (${await page.evaluate(() => __sayi.S.badges)})`);
      }
      await page.evaluate(() => __sayi.setFast(false));

      // free play from the map
      await page.evaluate(() => __sayi.showMap()); await sleep(300);
      await tap('#freeBtn'); await sleep(400);
      const pad = await allIn('#tray .opt', 'sayı tuşu');
      check(pad >= 15, `${tag}: serbest oyunda açık sayılar yok (${pad})`);
      check(await fits(), `${tag}: serbest oyunda sayfa taşıyor`);
      await tap('#tray .opt[data-n="12"]');
      await until(() => document.querySelectorAll('.wbox i svg').length === 12, null, 20000).catch(() => fails.push(`${tag}: serbest oyun: 12 şey gelmedi`));
      check(await page.locator('.wg').count() === 2, `${tag}: serbest oyun: 12 için iki vagon yok`);
      await page.screenshot({ path: path.join(OUT, `sayi-${tag}-serbest.png`) });
      await tap('#tray .opt[data-n="0"]'); await sleep(300);
      check(await page.locator('.wbox i svg').count() === 0 && (await page.locator('.bignum').textContent()) === '0', `${tag}: serbest oyun: sıfır boş değil`);

      const tts = await page.evaluate(() => __tts.slice());
      check(tts.length === tts0, `${tag}: Türkçede cihaz sesi kullanıldı: ${JSON.stringify(tts.slice(tts0, tts0 + 3))}`);
      check(clips.length >= 20, `${tag}: Türkçe kayıtlar çalınmadı (${clips.length} istek)`);
      const mv = await page.evaluate(() => __maxVoices);
      check(mv === 1, `${tag}: aynı anda ${mv} ses çaldı (üst üste bindi) ${JSON.stringify(await page.evaluate(() => window.__ov))}`);

      // English works too, and the progress is saved
      await tap('.lang button[data-lang="en"]'); await sleep(200);
      check((await page.title()) === "Ipek's Number Train", `${tag}: EN başlık`);
      await page.reload(); await sleep(400);
      check(await page.evaluate(() => __sayi.S.best) >= 14 && await page.locator('.st.done').count() >= 14, `${tag}: ilerleme kaydedilmedi`);
    } catch (e) { fails.push(`${tag}: ${e.message.split('\n')[0]}`); await page.screenshot({ path: path.join(OUT, `sayi-${tag}-HATA.png`) }).catch(() => { }); }
    errs.forEach(e => fails.push(`${tag}: sayfa hatası: ${e}`));
    console.log(tag, 'bitti');
    await ctx.close();
  }
  await browser.close(); srv.close();
  if (fails.length) { console.log('HATALAR:\n' + fails.join('\n')); process.exit(1); }
  console.log('Sayı Treni: tüm testler geçti');
})();
