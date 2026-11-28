// Test for İpek's New Year Tree: a whole tree is decorated by touch from the first colour question to the star on top
// (colours, shapes, counting, big/small, what comes next), a wrong ornament is tried, then free decorating and "new tree"
// are checked, plus layout/overflow, both languages, the recorded Turkish voice and page errors.
// node agac-test.js [--only=device]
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
    page.on('request', q => { if (/\/agac\/audio\/kadin\/.*\.mp3$/.test(q.url())) clips.push(q.url()); });
    const box = async (sel, nth = 0) => { const b = await page.locator(sel).nth(nth).boundingBox(); if (!b) throw new Error('görünmüyor: ' + sel); return { x: b.x + b.width / 2, y: b.y + b.height / 2, b }; };
    const tapXY = async (x, y) => { if (dev.mobile) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); };
    const tap = async (sel, nth = 0) => { const c = await box(sel, nth); await tapXY(c.x, c.y); };
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.documentElement.scrollHeight <= innerHeight + 1);
    const inView = b => b.x >= -1 && b.y >= -1 && b.x + b.width <= dev.width + 1 && b.y + b.height <= dev.height + 1;
    const q = () => page.evaluate(() => { const g = __agac.G, x = g.q; return { k: x.k, want: x.want, n: x.n, done: x.done, i: g.i, free: g.free, keys: x.opts.map(o => o.key) }; });
    const hung = () => page.locator('#orns .orn').count();
    const waitQ = i => page.waitForFunction(i => __agac.G.i >= i && !__agac.busy, i, { timeout: 12000 });
    try {
      await page.goto(base + '/agac/'); await sleep(500);
      check((await page.title()) === "Ipek's New Year Tree", `${tag}: başlık İngilizce açılmadı`);
      check(await fits(), `${tag}: açılışta sayfa taşıyor`);
      const tts0 = await page.evaluate(() => __tts.length);
      await tap('.lang button[data-lang="tr"]'); await sleep(200);
      check((await page.title()) === "İpek'in Yılbaşı Ağacı", `${tag}: TR başlık`);
      // every Turkish sentence has a recording
      const missing = await page.evaluate(async () => { const m = await (await fetch('audio/manifest.json')).json(); return __agac.allLines('tr').filter(t => !m.clips[t]); });
      check(missing.length === 0, `${tag}: kaydı olmayan cümleler: ${missing.join(' | ')}`);
      const tree = (await box('#tree')).b;
      check(tree.height >= 200, `${tag}: ağaç çok küçük (${Math.round(tree.height)}px)`);
      await page.screenshot({ path: path.join(OUT, `agac-${tag}-1-renk.png`) });

      const seen = new Set(); let guard = 0, triedWrong = false;
      while (guard++ < 20) {
        const s = await q(); if (s.free || s.k === 'done') break;
        if (!seen.has(s.k)) {
          seen.add(s.k); await sleep(600);
          check(await fits(), `${tag}: ${s.k}: sayfa taşıyor`);
          const n = await page.locator('#tray .opt').count();
          for (let i = 0; i < n; i++) { const b = (await box('#tray .opt', i)).b; check(inView(b), `${tag}: ${s.k}: ${i}. süs ekranda değil`); check(b.width >= 44, `${tag}: ${s.k}: süs düğmesi küçük (${Math.round(b.width)}px)`); }
          if (s.k === 'count' || s.k === 'pattern') check(inView((await box('#cue')).b), `${tag}: ${s.k}: ipucu kartı ekranda değil`);
          if (['shape', 'count', 'size', 'pattern', 'star'].includes(s.k)) await page.screenshot({ path: path.join(OUT, `agac-${tag}-${['', 'shape', 'count', 'size', 'pattern', 'star'].indexOf(s.k) + 1}-${s.k}.png`) });
        }
        if (s.k === 'count') {
          const before = await hung();
          for (let j = 0; j < s.n; j++) { await tap('#tray .opt:not(.gone)'); await sleep(700); }
          check((await hung()) === before + s.n, `${tag}: sayma: ${s.n} top asılmadı`);
          check(await page.locator('#cue .ring.on').count() === s.n || (await q()).i > s.i, `${tag}: sayma: halkalar dolmadı`);
          // more taps must not hang more than the asked number
          const extra = await page.locator('#tray .opt:not(.gone)').count();
          if (extra && (await q()).i === s.i) { await tap('#tray .opt:not(.gone)'); await sleep(200); check((await hung()) === before + s.n, `${tag}: sayma: fazladan top asıldı`); }
        } else {
          if (!triedWrong && s.keys.length > 1) {
            // a wrong ornament: nothing is hung, the question stays, no error
            triedWrong = true; const before = await hung();
            await tap(`#tray .opt[data-key="${s.keys.find(k => k !== s.want)}"]`); await sleep(400);
            check((await hung()) === before && (await q()).i === s.i, `${tag}: yanlış süs kabul edildi`);
            check(await page.locator('#tray .opt.tried').count() === 1, `${tag}: yanlış süs soluklaşmadı`);
          }
          const before = await hung();
          await tap(`#tray .opt[data-key="${s.want}"]`); await sleep(750);
          if (s.k === 'color' || s.k === 'shape' || s.k === 'size') check((await hung()) === before + 1, `${tag}: ${s.k}: süs ağaca asılmadı`);
          if (s.k === 'star') { check(await page.locator('#tree.topped').count() === 1, `${tag}: yıldız tepeye takılmadı`); await sleep(900); await page.screenshot({ path: path.join(OUT, `agac-${tag}-7-bitti.png`) }); break; }
        }
        await waitQ(s.i + 1).catch(() => fails.push(`${tag}: ${s.k}: sıradaki soru gelmedi`));
      }
      check(['color', 'shape', 'count', 'size', 'pattern', 'star'].every(k => seen.has(k)), `${tag}: bütün adımlar görülmedi (${[...seen]})`);
      check(await page.locator('#garl .garl').count() === 2, `${tag}: iki süs ipi yok`);
      check(await page.evaluate(() => __agac.S.total) === 1, `${tag}: süslenen ağaç sayılmadı`);
      // all ornaments hang inside the picture of the tree
      const tb = (await box('#tree')).b;
      const out = await page.locator('#orns .orn').evaluateAll((els, tb) => els.filter(e => { const r = e.getBoundingClientRect(); return r.left < tb.x - 2 || r.right > tb.x + tb.width + 2 || r.top < tb.y - 2 || r.bottom > tb.y + tb.height + 2; }).length, tb);
      check(out === 0, `${tag}: ${out} süs ağacın dışında`);

      await page.waitForFunction(() => __agac.G.free, null, { timeout: 9000 }).catch(() => fails.push(`${tag}: serbest süsleme başlamadı`));
      await sleep(400);
      check(await page.locator('#prog svg[data-on="1"]').count() === 6, `${tag}: altı yıldız dolmadı`);
      check(await page.locator('#tray .opt').count() === 5, `${tag}: serbest süslemede 5 süs yok`);
      check(inView((await box('#againBtn')).b), `${tag}: yeni ağaç düğmesi ekranda değil`);
      const h0 = await hung();
      for (let j = 0; j < 3; j++) { await tap('#tray .opt', j); await sleep(750); }
      check((await hung()) === h0 + 3, `${tag}: serbest süsleme: süsler asılmadı`);
      check(await page.locator('#tray .opt:not(.gone)').count() === 5, `${tag}: serbest süsleme: tepsi yeniden dolmadı`);
      await tap('#orns .orn', 0); await sleep(150);
      check(await page.locator('#orns .orn.swing').count() >= 1, `${tag}: ağaçtaki süs sallanmadı`);
      check(await fits(), `${tag}: serbest süslemede sayfa taşıyor`);
      await page.screenshot({ path: path.join(OUT, `agac-${tag}-8-serbest.png`) });
      const tts = await page.evaluate(() => __tts.slice());
      check(tts.length === tts0, `${tag}: Türkçede cihaz sesi kullanıldı: ${JSON.stringify(tts.slice(tts0))}`);
      check(clips.length >= 10, `${tag}: Türkçe kayıtlar çalınmadı (${clips.length} istek)`);

      await tap('#againBtn'); await sleep(400);
      const s2 = await q();
      check(s2.k === 'color' && s2.i === 0 && (await hung()) === 0 && await page.locator('#tree.topped').count() === 0, `${tag}: yeni ağaç boş başlamadı`);
      await page.reload(); await sleep(300);
      check(await page.evaluate(() => __agac.S.total) === 1, `${tag}: yıldız kaydedilmedi`);
    } catch (e) { fails.push(`${tag}: ${e.message.split('\n')[0]}`); await page.screenshot({ path: path.join(OUT, `agac-${tag}-HATA.png`) }).catch(() => { }); }
    errs.forEach(e => fails.push(`${tag}: sayfa hatası: ${e}`));
    console.log(tag, 'bitti');
    await ctx.close();
  }
  await browser.close(); srv.close();
  if (fails.length) { console.log('HATALAR:\n' + fails.join('\n')); process.exit(1); }
  console.log('Yılbaşı Ağacı: tüm testler geçti');
})();
