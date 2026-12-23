// Hayvan Jimnastik Okulu testleri (1. aşama): oyun mantığı, seviye değişimi, eksik dosya kontrolü ve
// tablet/telefon boyutlarında kabuk: ilk dokunuşta ses, kapılar, oyunun sonradan yüklenmesi, 100 ms içinde cevap,
// konuşmaların üst üste binmemesi, müziğin kısılması, tekrar dinle, ebeveyn kilidi, oturum sonu, az hareket, çevrimdışı.
// node hayvan-jimnastik-test.js [--only=cihaz]     (CHROMIUM_PATH ile başka bir Chromium verilebilir)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const { pathToFileURL } = require('url');
const ROOT = path.resolve(__dirname, '..'), GAME = path.join(ROOT, 'hayvan-jimnastik'), OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const ONLY = (process.argv.find((a) => a.startsWith('--only=')) || '').split('=')[1];
const DEVICES = [
  { name: 'ipad-yatay', width: 1180, height: 820, mobile: true },
  { name: 'android-tablet-yatay', width: 1280, height: 800, mobile: true },
  { name: 'ipad-dikey', width: 820, height: 1180, mobile: true },
  { name: 'telefon-yatay', width: 844, height: 390, mobile: true },
].filter((d) => !ONLY || d.name === ONLY);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fails = [];
const check = (ok, m) => { if (!ok) fails.push(m); };
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);

async function unit() {
  const A = await imp('hayvan-jimnastik/core/adaptive.js');
  // ipucu basamakları
  assert.deepStrictEqual([0, 1, 2, 3, 4].map(A.hintStep), ['none', 'retry', 'clue', 'demo', 'demo']);
  // 5 turun 4'ü ilk denemede doğru: seviye artar
  let s = A.createLevel({ level: 1 }), ch = [];
  for (const ft of [true, true, false, true]) { const r = A.recordRound(s, { firstTry: ft, mistakes: ft ? 0 : 1 }); s = r.state; ch.push(r.change); }
  assert.deepStrictEqual(ch, [0, 0, 0, 0], '5 turdan önce seviye değişmemeli');
  let r = A.recordRound(s, { firstTry: true, mistakes: 0 }); assert.strictEqual(r.change, 1); assert.strictEqual(r.state.level, 2); assert.strictEqual(r.state.window.length, 0);
  // 5 turun 3'ü: değişmez
  s = A.createLevel({ level: 1 });
  for (const ft of [true, false, true, false, true]) s = A.recordRound(s, { firstTry: ft, mistakes: ft ? 0 : 1 }).state;
  assert.strictEqual(s.level, 1);
  // üst sınırda kalır
  s = A.createLevel({ level: 3 }); for (let i = 0; i < 6; i++) s = A.recordRound(s, { firstTry: true, mistakes: 0 }).state; assert.strictEqual(s.level, 3);
  // arka arkaya 2 zorlanılan tur: sessizce iner; araya kolay tur girerse inmez; en alt seviyede kalır
  s = A.createLevel({ level: 2 }); s = A.recordRound(s, { firstTry: false, mistakes: 2 }).state; r = A.recordRound(s, { firstTry: false, mistakes: 3 });
  assert.strictEqual(r.change, -1); assert.strictEqual(r.state.level, 1);
  s = A.createLevel({ level: 2 }); for (const m of [2, 0, 2]) s = A.recordRound(s, { firstTry: m === 0, mistakes: m }).state; assert.strictEqual(s.level, 2);
  s = A.createLevel({ level: 1 }); for (const m of [3, 3, 3]) s = A.recordRound(s, { firstTry: false, mistakes: m }).state; assert.strictEqual(s.level, 1);
  // tek yanlış zorlanma sayılmaz
  s = A.createLevel({ level: 2 }); for (const m of [1, 1, 1]) s = A.recordRound(s, { firstTry: false, mistakes: m }).state; assert.strictEqual(s.level, 2);

  const { Session } = await imp('hayvan-jimnastik/core/session.js');
  let t = 0; const ses = new Session(3, () => t);
  t = 179000; assert.strictEqual(ses.over, false); ses.pause(); t = 400000; assert.strictEqual(ses.over, false, 'arka planda geçen süre sayılmamalı');
  ses.resume(); t += 1000; assert.strictEqual(ses.over, true);

  const { makeQuestion } = await imp('hayvan-jimnastik/core/parent.js');
  let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 200; i++) { const q = makeQuestion(rnd); assert.strictEqual(q.answer, q.a * q.b); assert.strictEqual(q.options.length, 4); assert(q.options.includes(q.answer)); assert(q.options.every((o) => o > 0)); }

  const { AudioManager } = await imp('hayvan-jimnastik/core/audio.js');
  const lines = JSON.parse(fs.readFileSync(path.join(GAME, 'content/voice-lines.json'), 'utf8')).lines;
  const am = new AudioManager({ lines });
  for (const g of ['aferin', 'tekrar', 'ipucu', 'goster']) { let prev = null; for (let i = 0; i < 300; i++) { const id = am.pick(g); assert.notStrictEqual(id, prev, g + ' arka arkaya aynı satır'); prev = id; } }
  assert.strictEqual(am.pick('bitis'), 'bitis');

  const { makeRound } = await imp('hayvan-jimnastik/games/dil/rounds.js');
  const zoo = JSON.parse(fs.readFileSync(path.join(GAME, 'content/animals.json'), 'utf8')).animals;
  const man = JSON.parse(fs.readFileSync(path.join(GAME, 'assets/manifest.json'), 'utf8')).assets;
  const soundOk = (a) => (man.find((x) => x.file === a.sound) || {}).status === 'final';
  const Z = Object.fromEntries(zoo.map((a) => [a.id, a]));
  let last = null;
  for (let i = 0; i < 600; i++) {
    const lv = 1 + (i % 3), rd = makeRound(lv, zoo, { rnd, soundOk, last });
    assert.strictEqual(rd.options.length, { 1: 2, 2: 3, 3: 3 }[lv]); assert(rd.options.includes(rd.target)); assert.strictEqual(new Set(rd.options).size, rd.options.length);
    assert(rd.options.length <= 4);
    if (lv === 1) { assert.strictEqual(rd.kind, 'sound'); assert(soundOk(Z[rd.target]), 'sesi olmayan hedef ' + rd.target); }
    if (lv === 3) { assert.strictEqual(rd.kind, 'syllable'); assert.notStrictEqual(rd.target, 'fil');
      const ini = rd.options.map((id) => Z[id].firstSyllable[0]); assert.strictEqual(new Set(ini).size, ini.length, 'ilk harfler aynı: ' + rd.options); }
    if (rd.kind === 'desc') for (const o of rd.options) if (o !== rd.target) assert(!(Z[rd.target].descClash || []).includes(o) && !(Z[o].descClash || []).includes(rd.target), 'tarif çakışması ' + rd.options);
    if (i % 3 === 0 && last) assert.notStrictEqual(rd.target, last, 'aynı hayvan arka arkaya');
    last = rd.target;
  }
  // hiç sesi olmayan bir hayvan listesinde 1. seviye 2. seviye gibi oynanır
  assert.strictEqual(makeRound(1, zoo, { rnd, soundOk: () => false }).level, 2);

  const { check: kontrol } = await imp('tools/hayvan-jimnastik-kontrol.mjs');
  const k = kontrol();
  check(!k.errors.length, 'eksik dosya kontrolü: ' + k.errors.join(' | '));
  console.log('  birim testleri tamam; uyarılar: ' + k.warnings.join(' | '));
}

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

async function run(browser, base, dev) {
  const tag = dev.name;
  const ctx = await browser.newContext({ viewport: { width: dev.width, height: dev.height }, hasTouch: dev.mobile, isMobile: dev.mobile, locale: 'tr-TR' });
  const page = await ctx.newPage(), errs = [], reqs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('request', (q) => reqs.push(q.url()));
  const tapEl = async (sel) => { await page.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); const b = await page.locator(sel).first().boundingBox(); if (!b) throw new Error('görünmüyor: ' + sel); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); return b; };
  const H = (fn, arg) => page.evaluate(fn, arg);
  const fits = async (where, sels) => {
    const bad = await H((sels) => {
      const out = []; if (document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1) out.push('sayfa taşıyor');
      for (const s of sels) for (const e of document.querySelectorAll(s)) { const r = e.getBoundingClientRect(); if (!r.width) continue;
        if (r.width < 96 || r.height < 96) out.push(`${s} ${Math.round(r.width)}x${Math.round(r.height)} (96'dan küçük)`);
        if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(s + ' ekranın dışında'); }
      return [...new Set(out)];
    }, sels);
    bad.forEach((m) => fails.push(`${tag}: ${where}: ${m}`));
  };
  try {
    await page.goto(base + '/hayvan-jimnastik/');
    await page.waitForFunction(() => window.__hj && __hj.ready);
    check(await H(() => __hj.screen) === 'start', `${tag}: açılış ekranı yok`);
    check(!reqs.some((u) => /games\/dil\/index\.js/.test(u)), `${tag}: oyun modülü baştan yüklendi (sonradan yüklenmeli)`);
    await fits('açılış', ['#startBtn', '#parentBtn']);
    await page.screenshot({ path: path.join(OUT, `hj-${tag}-1-acilis.png`) });

    // ilk dokunuş sesi açar, karşılama ve yönerge sırayla, üst üste binmeden çalar
    await tapEl('#startBtn');
    await page.waitForFunction(() => __hj.audio.played.includes('kapi_sec'), null, { timeout: 15000 }).catch(() => fails.push(`${tag}: karşılama/yönerge çalmadı`));
    check(await H(() => __hj.audio.unlocked), `${tag}: ses ilk dokunuşta açılmadı`);
    const order = await H(() => __hj.audio.played.slice(0, 2));
    check(order[0] === 'karsilama' && order[1] === 'kapi_sec', `${tag}: konuşma sırası ${order}`);
    check(await H(() => __hj.screen) === 'home', `${tag}: kapılar açılmadı`);
    check(await page.locator('.door').count() === 4, `${tag}: 4 kapı yok`);
    await sleep(300); await fits('kapılar', ['.door', '#replayBtn', '#parentBtn']);
    await page.screenshot({ path: path.join(OUT, `hj-${tag}-2-kapilar.png`) });

    // hazır olmayan kapı: nazik cümle, modül yüklenmez
    await tapEl('.door[data-game="fen"]');
    await page.waitForFunction(() => __hj.audio.played.at(-1) === 'kapi_yakinda', null, { timeout: 5000 }).catch(() => fails.push(`${tag}: yakında cümlesi yok`));
    check(await H(() => __hj.screen) === 'home', `${tag}: hazır olmayan kapı açıldı`);

    // Dil kapısı: modül şimdi yüklenir, giriş cümlesi ve ilk tur
    await tapEl('.door[data-game="dil"]');
    await page.waitForFunction(() => __hj.dil && __hj.dil.round && document.querySelectorAll('.choice').length, null, { timeout: 8000 });
    check(reqs.some((u) => /games\/dil\/index\.js/.test(u)), `${tag}: oyun modülü yüklenmedi`);
    check(!reqs.some((u) => /games\/(fen|mantik|yaraticilik)\//.test(u)), `${tag}: başka oyun modülü yüklendi`);
    const R = () => H(() => ({ ...__hj.dil.round, mistakes: __hj.dil.mistakes, busy: __hj.dil.busy, level: __hj.ctx.level.level }));
    let r = await R();
    check(r.level === 1 && r.kind === 'sound' && r.options.length === 2, `${tag}: 1. seviye turu yanlış ${JSON.stringify(r)}`);
    check(['kedi', 'kopek', 'inek', 'kuzu'].includes(r.target), `${tag}: sesi olmayan hayvan 1. seviyede hedef oldu (${r.target})`);
    await page.waitForFunction(() => __hj.audio.played.includes('dil_giris') && __hj.audio.played.some((p) => p.startsWith('dinle_')), null, { timeout: 15000 }).catch(() => fails.push(`${tag}: giriş/dinle cümlesi yok`));
    check(await H(() => __hj.audio.played.indexOf('dil_giris') < __hj.audio.played.findIndex((p) => p.startsWith('dinle_'))), `${tag}: giriş cümlesi yönergeyi kesti`);
    await sleep(300); await fits('dil-1', ['.choice', '#replayBtn', '#homeBtn']);
    await page.screenshot({ path: path.join(OUT, `hj-${tag}-3-dil-ses.png`) });

    // konuşma sürerken müzik kısılır
    await page.waitForFunction(() => __hj.audio.speaking, null, { timeout: 5000 }).catch(() => {});
    if (await H(() => __hj.audio.speaking)) check(await H(() => __hj.audio.ducked), `${tag}: konuşurken müzik kısılmadı`);

    // yanlış 1: dokunulan hayvanın adı + nazik tekrar; dokunuşa 100 ms içinde görünür cevap
    const wrongId = r.options.find((o) => o !== r.target);
    await H((w) => { const el = document.querySelector(`.choice[data-animal="${w}"]`); window.__lat = null;
      el.addEventListener('pointerdown', () => { const t0 = performance.now(); const mo = new MutationObserver(() => { if (window.__lat == null) { window.__lat = performance.now() - t0; mo.disconnect(); } }); mo.observe(el, { attributes: true }); }, { capture: true, once: true }); }, wrongId);
    await tapEl(`.choice[data-animal="${wrongId}"]`);
    await page.waitForFunction(() => window.__lat != null, null, { timeout: 2000 }).catch(() => {});
    const lat = await H(() => window.__lat);
    check(lat != null && lat < 100, `${tag}: dokunuşa cevap ${lat} ms`);
    await page.waitForFunction((w) => __hj.audio.played.includes('bu_' + w), wrongId, { timeout: 5000 }).catch(() => fails.push(`${tag}: yanlışta hayvanın adı söylenmedi`));
    await page.waitForFunction(() => __hj.audio.played.some((p) => p.startsWith('tekrar_')), null, { timeout: 8000 }).catch(() => fails.push(`${tag}: nazik tekrar cümlesi yok`));
    check((await R()).target === r.target, `${tag}: yanlıştan sonra soru değişti`);
    // yanlış 2: doğru kart parlar
    await tapEl(`.choice[data-animal="${wrongId}"]`);
    check(await page.locator(`.choice[data-animal="${r.target}"].clue`).count() === 1, `${tag}: 2. yanlışta ipucu yok`);
    await page.waitForFunction(() => __hj.audio.played.some((p) => p.startsWith('ipucu_')), null, { timeout: 8000 }).catch(() => fails.push(`${tag}: ipucu cümlesi yok`));
    // yanlış 3: gösterim, diğerleri soluk ve dokunulamaz, çocuk dokunarak tamamlar
    await tapEl(`.choice[data-animal="${wrongId}"]`);
    check(await page.locator(`.choice[data-animal="${r.target}"].demo`).count() === 1 && await page.locator('.choice.dim').count() === 1, `${tag}: 3. yanlışta gösterim yok`);
    await page.waitForFunction(() => __hj.audio.played.some((p) => p.startsWith('goster_')), null, { timeout: 8000 }).catch(() => fails.push(`${tag}: gösterim cümlesi yok`));
    await page.screenshot({ path: path.join(OUT, `hj-${tag}-4-dil-gosterim.png`) });
    await tapEl(`.choice[data-animal="${r.target}"]`);
    await page.waitForSelector('.hero .animal');
    check(await H(() => document.querySelector('.hero .animal').dataset.pose) !== 'idle', `${tag}: doğru cevapta hareket yok`);
    await page.waitForFunction((t) => __hj.audio.played.includes('hareket_' + t), r.target, { timeout: 8000 }).catch(() => fails.push(`${tag}: adıyla hareket cümlesi yok`));
    await sleep(300); await page.screenshot({ path: path.join(OUT, `hj-${tag}-5-dil-hareket.png`) });
    check(await H(() => __hj.store.game('dil').rounds) === 1 && await H(() => __hj.store.game('dil').firstTry) === 0, `${tag}: zorlanılan tur doğru kaydedilmedi`);

    // tekrar dinle: yeni turun yönergesini (ve 1. seviyede hayvan sesini) çalar
    const next = async (prev) => { await page.waitForFunction((p) => __hj.dil && __hj.dil.round && __hj.dil.round !== null && !__hj.dil.busy && JSON.stringify(__hj.dil.round) !== p && document.querySelectorAll('.choice:not(.dim)').length, prev, { timeout: 20000 }); return R(); };
    let prevJ = await H(() => JSON.stringify(__hj.dil.round));
    r = await next(prevJ);
    await page.waitForFunction(() => !__hj.audio.speaking, null, { timeout: 10000 }).catch(() => {});
    const n0 = await H(() => __hj.audio.played.length);
    await tapEl('#replayBtn');
    await page.waitForFunction((n) => __hj.audio.played.length > n && __hj.audio.played.at(-1).startsWith('dinle_'), n0, { timeout: 3000 }).catch(() => fails.push(`${tag}: tekrar dinle yönergeyi çalmadı`));

    // 5 ilk-deneme başarısı: seviye 2 (3 seçenek); konuşmalar asla üst üste binmez
    for (let i = 0; i < 5; i++) {
      if (i) { prevJ = await H(() => JSON.stringify(__hj.dil.round)); r = await next(prevJ); }
      await tapEl(`.choice[data-animal="${r.target}"]`);
    }
    prevJ = await H(() => JSON.stringify(__hj.dil.round)); r = await next(prevJ);
    check(r.level === 2 && r.options.length === 3 && ['name', 'desc'].includes(r.kind), `${tag}: 5 başarıdan sonra 2. seviye olmadı ${JSON.stringify(r)}`);
    check(await H(() => __hj.store.game('dil').level) === 2, `${tag}: seviye kaydedilmedi`);
    check(await H(() => __hj.audio.maxConcurrentVoice) <= 1, `${tag}: konuşmalar üst üste bindi`);
    await sleep(300); await fits('dil-2', ['.choice']);
    await page.screenshot({ path: path.join(OUT, `hj-${tag}-6-dil-ad.png`) });
    // 2 zorlanılan tur: sessizce 1. seviyeye iner
    for (let k = 0; k < 2; k++) {
      if (k) { prevJ = await H(() => JSON.stringify(__hj.dil.round)); r = await next(prevJ); }
      const w = r.options.find((o) => o !== r.target);
      await tapEl(`.choice[data-animal="${w}"]`); await tapEl(`.choice[data-animal="${w}"]`);
      await tapEl(`.choice[data-animal="${r.target}"]`);
    }
    prevJ = await H(() => JSON.stringify(__hj.dil.round)); r = await next(prevJ);
    check(r.level === 1, `${tag}: 2 zorlanılan turdan sonra seviye inmedi (${r.level})`);
    // 3. seviye (ebeveyn ayarındaki gibi): ilk hece, seçeneklerin ilk harfleri farklı
    await H(() => { __hj.ctx.level.level = 3; });
    await tapEl(`.choice[data-animal="${r.target}"]`);
    prevJ = await H(() => JSON.stringify(__hj.dil.round)); r = await next(prevJ);
    check(r.kind === 'syllable' && r.options.length === 3 && r.target !== 'fil', `${tag}: 3. seviye turu yanlış ${JSON.stringify(r)}`);
    await page.waitForFunction((t) => __hj.audio.played.includes('hece_' + t), r.target, { timeout: 8000 }).catch(() => fails.push(`${tag}: hece yönergesi yok`));
    await sleep(200); await page.screenshot({ path: path.join(OUT, `hj-${tag}-7-dil-hece.png`) });
    await tapEl(`.choice[data-animal="${r.target}"]`);
    await page.waitForFunction((t) => __hj.audio.played.includes('tek_' + t) && __hj.audio.played.includes('hareket_' + t), r.target, { timeout: 8000 }).catch(() => fails.push(`${tag}: hece + hareket cümlesi yok`));
    prevJ = await H(() => JSON.stringify(__hj.dil.round)); r = await next(prevJ);

    // ebeveyn kilidi: kısa basış açmaz, 3 sn basılı tutunca soru; yanlış cevap yeni soru, doğru cevap ayarlar
    const pb = await page.locator('#parentBtn').boundingBox();
    const hold = async (ms) => { await H(() => document.getElementById('parentBtn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 9 })));
      await sleep(ms); await H(() => document.getElementById('parentBtn').dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 9 }))); };
    await hold(1200);
    check(await page.locator('#parentRoot').isHidden(), `${tag}: ebeveyn alanı kısa basışta açıldı`);
    await hold(3300);
    check(await page.locator('#parentRoot .gate').isVisible(), `${tag}: 3 sn sonra soru çıkmadı`);
    const q = await H(() => { const t = document.querySelector('.p-q').textContent.match(/(\d+) × (\d+)/); return +t[1] * +t[2]; });
    const wrong = await H((q) => [...document.querySelectorAll('[data-v]')].map((b) => +b.dataset.v).find((v) => v !== q), q);
    await tapEl(`[data-v="${wrong}"]`);
    check(await page.locator('#parentRoot .gate').isVisible(), `${tag}: yanlış cevapta ayarlar açıldı`);
    const q2 = await H(() => { const t = document.querySelector('.p-q').textContent.match(/(\d+) × (\d+)/); return +t[1] * +t[2]; });
    await tapEl(`[data-v="${q2}"]`);
    check(await page.locator('#parentRoot [data-min="3"]').isVisible(), `${tag}: doğru cevapta ayarlar açılmadı`);
    await page.screenshot({ path: path.join(OUT, `hj-${tag}-5-ebeveyn.png`) });
    await tapEl('[data-min="5"]');
    check(await H(() => __hj.store.settings.sessionMinutes) === 5, `${tag}: oturum süresi kaydedilmedi`);
    check(JSON.parse(await H(() => localStorage.getItem('hayvan-jimnastik-v1'))).settings.sessionMinutes === 5, `${tag}: ayar localStorage'a yazılmadı`);
    await tapEl('[data-close]');

    // oturum sonu: süre dolunca tur biter, veda cümlesi, oyun kendiliğinden başka yere geçmez
    await H(() => { __hj.session.start -= 6 * 60000; });
    r = await R();
    await tapEl(`.choice[data-animal="${r.target}"]`);
    await page.waitForFunction(() => __hj.screen === 'end', null, { timeout: 15000 }).catch(() => fails.push(`${tag}: oturum bitmedi`));
    await page.waitForFunction(() => __hj.audio.played.at(-1) === 'bitis', null, { timeout: 15000 }).catch(() => fails.push(`${tag}: veda cümlesi çalmadı`));
    await sleep(500); await fits('bitiş', ['#againBtn']);
    await page.screenshot({ path: path.join(OUT, `hj-${tag}-6-bitis.png`) });
    await sleep(1500);
    check(await H(() => __hj.screen) === 'end', `${tag}: bitişten sonra kendiliğinden geçti`);
    await tapEl('#againBtn');
    await page.waitForFunction(() => __hj.screen === 'home', null, { timeout: 3000 }).catch(() => {});
    check(await H(() => __hj.screen) === 'home', `${tag}: yeniden başlama kapılara dönmedi`);
    check(!errs.length, `${tag}: sayfa hataları: ${errs.join(' | ')}`);
  } catch (e) { fails.push(`${tag}: ${e.message}`); await page.screenshot({ path: path.join(OUT, `hj-${tag}-hata.png`) }).catch(() => {}); }
  await ctx.close();
}

async function reducedMotion(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(base + '/hayvan-jimnastik/'); await page.waitForFunction(() => window.__hj && __hj.ready);
  const b = await page.locator('#startBtn').boundingBox(); await page.touchscreen.tap(b.x + 50, b.y + 50);
  const d = await page.locator('.door[data-game="dil"]').boundingBox(); await page.touchscreen.tap(d.x + 40, d.y + 40);
  await page.waitForFunction(() => __hj.dil && __hj.dil.round && document.querySelector('.choice'));
  const t = await page.evaluate(() => __hj.dil.round.target);
  const a = await page.locator(`.choice[data-animal="${t}"]`).boundingBox(); await page.touchscreen.tap(a.x + a.width / 2, a.y + a.height / 2);
  await page.waitForSelector('.hero .animal');
  const anim = await page.evaluate(() => ['.hero .animal .body', '#startBtn', '.door', '.choice'].map((s) => document.querySelector(s) && getComputedStyle(document.querySelector(s)).animationName));
  check(anim.every((n) => !n || n === 'none'), 'az hareket: animasyon sürüyor ' + anim);
  await ctx.close();
}

async function offline(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(base + '/hayvan-jimnastik/?sw'); await page.waitForFunction(() => window.__hj && __hj.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 20000 });
  await page.waitForFunction(async () => { const ks = await caches.keys(); if (!ks.length) return false; const c = await caches.open(ks[0]); return !!(await c.match('audio/tr/bitis.mp3')) && !!(await c.match('games/dil/index.js')); }, null, { timeout: 20000 })
    .catch(() => fails.push('çevrimdışı: dosyalar önbelleğe alınmadı'));
  await ctx.setOffline(true);
  await page.reload(); await page.waitForFunction(() => window.__hj && __hj.ready, null, { timeout: 10000 }).catch(() => fails.push('çevrimdışı: sayfa açılmadı'));
  const b = await page.locator('#startBtn').boundingBox(); await page.touchscreen.tap(b.x + 50, b.y + 50);
  const d = await page.locator('.door[data-game="dil"]').boundingBox(); await page.touchscreen.tap(d.x + 40, d.y + 40);
  await page.waitForSelector('.choice', { timeout: 5000 }).catch(() => fails.push('çevrimdışı: oyun açılmadı'));
  await page.waitForFunction(() => __hj.audio.played.some((p) => p.startsWith('dinle_')) && !__hj.audio.missing.size || [...__hj.audio.missing].every((u) => /assets\//.test(u)), null, { timeout: 8000 })
    .catch(async () => fails.push('çevrimdışı: ses eksik ' + (await page.evaluate(() => [...__hj.audio.missing]))));
  await ctx.close();
}

(async () => {
  await unit();
  const srv = await serve(), base = 'http://localhost:' + srv.address().port;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--autoplay-policy=user-gesture-required'] });
  for (const dev of DEVICES) { console.log('  ' + dev.name); await run(browser, base, dev); }
  if (!ONLY) { await reducedMotion(browser, base); await offline(browser, base); }
  await browser.close(); srv.close();
  if (fails.length) { console.log('BAŞARISIZ:\n- ' + fails.join('\n- ')); process.exit(1); }
  console.log('Hayvan Jimnastik Okulu: bütün testler geçti');
})().catch((e) => { console.error(e); process.exit(1); });
