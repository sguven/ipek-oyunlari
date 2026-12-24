// Test for İpek's Gym: all seven stations are played by touch to the end (with wrong answers on the way), then her own
// show, on phone, tablet and desktop sizes; also layout, both languages, the recorded Turkish voice and page errors.
// The game's clock runs faster here. node jimnastik-test.js [--only=device]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').split('=')[1];
const DEVICES = [{ name: 'iphone-se', width: 375, height: 667, mobile: true }, { name: 'iphone-15', width: 393, height: 852, mobile: true }, { name: 'ipad', width: 820, height: 1180, mobile: true }, { name: 'telefon-yatay', width: 844, height: 390, mobile: true }, { name: 'masaustu', width: 1280, height: 800, mobile: false }].filter(d => !ONLY || d.name === ONLY);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = []; const check = (ok, m) => { if (!ok) fails.push(m); };
async function run(browser, base, dev) {
  const tag = dev.name, ctx = await browser.newContext({ viewport: { width: dev.width, height: dev.height }, hasTouch: dev.mobile, isMobile: dev.mobile, locale: 'tr-TR' });
  await ctx.route(/fonts\./, r => r.abort());
  await ctx.addInitScript(() => { // a fake device voice: a Turkish line without a recording would show up here
    window.__tts = []; const fake = [{ name: 'Yelda', lang: 'tr-TR', localService: true, voiceURI: 'y' }, { name: 'Samantha', lang: 'en-US', localService: true, voiceURI: 's' }];
    Object.defineProperty(speechSynthesis, 'getVoices', { value: () => fake }); speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 20);
    window.SpeechSynthesisUtterance = function (t) { window.__tts.push(String(t)); };
  });
  const page = await ctx.newPage(), errs = []; let clips = 0, enClips = 0;
  page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errs.push(m.text()); });
  page.on('request', q => { if (/\/jimnastik\/audio\/kadin\/.*\.mp3$/.test(q.url())) clips++; if (/\/jimnastik\/audio\/en\/.*\.mp3$/.test(q.url())) enClips++; });
  const tapXY = (x, y) => dev.mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y);
  const tap = async sel => { const b = await page.locator(sel).first().boundingBox(); if (!b) throw new Error('görünmüyor: ' + sel); await tapXY(b.x + b.width / 2, b.y + b.height / 2); return b; };
  const st = () => page.evaluate(() => { const q = __jim.q; return { cur: __jim.cur, step: __jim.step, steps: __jim.steps, q: q && !q.busy ? { k: q.k, want: q.want, opts: q.opts, n: q.n, done: q.done } : null, t: q && q.target && !q.busy ? q.target() : null, next: !!document.getElementById('nextBtn') }; });
  const fits = async where => { const o = await page.evaluate(() => { const bad = []; if (document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1) bad.push('sayfa taşıyor');
      for (const e of document.querySelectorAll('.pill,.lang,.sta,.round,.big,.cap,.cue,.tray:not(.many) .opt')) { const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)) bad.push(e.className + ' ekranın dışında'); }
      const mid = [...document.querySelectorAll('.cap,.cue')], rd = [...document.querySelectorAll('.round')]; for (const a of mid) for (const b of rd) { const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); if (x.width && y.width && x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top) bad.push(a.className + ' düğmenin üstünde'); }
      for (const e of document.querySelectorAll('.opt,.big,.sta')) { const r = e.getBoundingClientRect(); if (r.width && Math.min(r.width, r.height) < 44) bad.push(e.className + ' çok küçük'); } return [...new Set(bad)]; }); o.forEach(m => fails.push(`${tag}: ${where}: ${m}`)); };
  try {
    await page.goto(base + '/jimnastik/'); await page.waitForFunction(() => window.__jim);
    check((await page.title()) === "Ipek's Gym", `${tag}: başlık İngilizce açılmadı`); await sleep(300); await fits('harita');
    const tts0 = await page.evaluate(() => __tts.length); await tap('.lang button[data-lang="tr"]');
    check((await page.title()) === "İpek'in Jimnastik Salonu", `${tag}: TR başlık`);
    const missing = await page.evaluate(async () => { const m = await (await fetch('audio/manifest.json')).json(); return __jim.allLines('tr').filter(t => !m.clips[t]); });
    check(!missing.length, `${tag}: kaydı olmayan cümleler: ${missing.join(' | ')}`);
    await page.evaluate(() => __jim.fast(12));
    for (const id of ['warm', 'mat', 'beam', 'tramp', 'stretch', 'ribbon', 'show']) {
      await tap(`.sta[data-id="${id}"]`); const kinds = {}; let wrong = false, lastQ = '', t0 = Date.now();
      for (;;) {
        if (Date.now() - t0 > 60000) throw new Error(id + ': bitmedi ' + JSON.stringify(await st()));
        const s = await st(); if (s.next) break; if (!s.q) { await sleep(60); continue; }
        const q = s.q, key = q.k + q.want; if (!kinds[q.k]) { kinds[q.k] = 0; await sleep(420); await fits(id + '/' + q.k); await page.screenshot({ path: path.join(OUT, `jim-${tag}-${id}-${q.k}.png`) }); if (!(await st()).q) continue; }
        if (q.k === 'hold') { const b = await page.locator('#holdBtn').boundingBox(); if (dev.mobile) await page.evaluate(() => { const b = document.getElementById('holdBtn'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 77 })); }); else { await page.mouse.move(b.x + 30, b.y + 30); await page.mouse.down(); } await page.waitForFunction(() => !__jim.q || __jim.q.k !== 'hold', null, { timeout: 8000 }); if (!dev.mobile) await page.mouse.up(); kinds.hold++; continue; }
        if (q.k === 'trace') { const pts = await page.evaluate(() => __jim.q.pts());
          if (dev.mobile) await page.evaluate(pts => { const s = document.getElementById('stage'), f = (t, p) => s.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: p.x, clientY: p.y, pointerId: 78 })); f('pointerdown', pts[0]); for (const p of pts) f('pointermove', p); f('pointerup', pts[pts.length - 1]); }, pts);
          else { await page.mouse.move(pts[0].x, pts[0].y); await page.mouse.down(); for (let i = 0; i < pts.length; i += 2) await page.mouse.move(pts[i].x, pts[i].y); await page.mouse.move(pts.at(-1).x, pts.at(-1).y); await page.mouse.up(); }
          kinds.trace++; await page.waitForFunction(w => !__jim.q || __jim.q.want !== w, q.want, { timeout: 4000 }).catch(() => fails.push(`${tag}: ${id}: ${q.want} çizilemedi`)); continue; }
        if (q.k === 'jump') { if (q.done >= q.n) { await sleep(40); continue; } await tap('#jumpBtn'); if (key !== lastQ) kinds.jump++; lastQ = key; await sleep(50); continue; }
        if (!wrong && q.opts && q.k !== 'mat') { wrong = true; const bad = q.opts.find(o => o !== q.want); await tap(`#tray .opt[data-key="${bad}"]`); await sleep(60); check((await st()).step === s.step, `${tag}: ${id}: yanlış cevap geçti`); await page.waitForFunction(() => __jim.q && !__jim.q.busy, null, { timeout: 20000 }); check(await page.evaluate(() => __jim.q.want) === q.want, `${tag}: ${id}: yanlış cevaptan sonra soru değişti`); continue; }
        lastQ = ''; const target = s.t; await page.evaluate(() => { window.__q = __jim.q; });
        if (target) await tapXY(target.x, target.y); else await tap(`#tray .opt[data-key="${q.want}"]`);
        await page.waitForFunction(() => __jim.q !== window.__q, null, { timeout: 4000 }).catch(() => fails.push(`${tag}: ${id}: ${q.k} doğru cevap kabul edilmedi (${q.want})`)); kinds[q.k]++;
      }
      const need = { warm: { part: 5 }, mat: { mat: 7 }, beam: { next: 4, hold: 1 }, tramp: { jump: 2, guess: 2 }, stretch: { pose: 3, shadow: 2 }, ribbon: { trace: 4 }, show: { seq: 5 } }[id];
      for (const k in need) check(kinds[k] >= need[k], `${tag}: ${id}: ${k} ${kinds[k]}/${need[k]}`);
      await sleep(200); await fits(id + '/bitti'); await tap('#mapBtn'); await sleep(200);
      check(await page.evaluate(id => __jim.S.st[id], id) === 1, `${tag}: ${id}: yıldız verilmedi`);
    }
    check(await page.evaluate(() => Object.keys(__jim.S.learned).length) === 12, `${tag}: 12 hareket öğrenilmedi`);
    await tap('.sta[data-id="free"]'); await sleep(300); for (const m of ['tiptoe', 'star']) { await page.locator(`.opt[data-key="${m}"]`).scrollIntoViewIfNeeded(); await page.locator(`.opt[data-key="${m}"]`).click(); await sleep(120); }
    check(await page.locator('.slot.full').count() === 2, `${tag}: gösteri listesi dolmadı`); await fits('gösterim'); await page.screenshot({ path: path.join(OUT, `jim-${tag}-free.png`) });
    await tap('#showBtn'); await page.waitForFunction(() => __jim.S.st.free === 1, null, { timeout: 15000 }).catch(() => fails.push(`${tag}: kendi gösterisi bitmedi`));
    const tts = await page.evaluate(() => __tts.slice()); check(tts.length === tts0, `${tag}: Türkçede cihaz sesi kullanıldı: ${JSON.stringify(tts.slice(tts0, tts0 + 5))}`); check(clips > 30, `${tag}: Türkçe kayıtlar çalınmadı (${clips})`);
    await tap('.lang button[data-lang="en"]'); await sleep(300); check((await page.title()) === "Ipek's Gym", `${tag}: EN başlık`); check(enClips > 0 && await page.evaluate(() => __tts.length) === tts0, `${tag}: İngilizce kayıtlı sesle konuşmadı`);
    await page.goto(base + '/jimnastik/?lang=tr'); await page.waitForFunction(() => window.__jim); check((await page.title()).startsWith('İpek'), `${tag}: ?lang=tr`); check(await page.locator('.sta .st svg').count() === 21 && (await page.locator('#stars b').textContent()) === '7', `${tag}: yıldızlar kaydedilmedi`);
  } catch (e) { fails.push(`${tag}: ${e.message.split('\n')[0]}`); await page.screenshot({ path: path.join(OUT, `jim-${tag}-HATA.png`) }).catch(() => { }); }
  errs.forEach(e => fails.push(`${tag}: sayfa hatası: ${e}`)); console.log(tag, 'bitti'); await ctx.close();
}
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  await Promise.all(DEVICES.map(d => run(browser, base, d)));
  const home = await browser.newPage(); await home.goto(base + '/'); check(await home.locator('#games a').first().getAttribute('href') === 'jimnastik/', 'ana sayfa: jimnastik ilk kart değil');
  await browser.close(); srv.close();
  if (fails.length) { console.log('HATALAR:\n' + [...new Set(fails)].join('\n')); process.exit(1); }
  console.log("İpek'in Jimnastik Salonu: tüm testler geçti");
})();
