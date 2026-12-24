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


  // Fen: hiçbir turda savunulabilir ikinci cevap yok; seçenek sayıları; bilgi cümlesi her eşte var
  const { makeFenRound, ambiguous } = await imp('hayvan-jimnastik/games/fen/rounds.js');
  const fen = JSON.parse(fs.readFileSync(path.join(GAME, 'content/fen.json'), 'utf8'));
  const lineIds = new Set(lines.map((l) => l.id));
  for (const p of [...fen.homes, ...fen.meals]) { assert(Z[p.animal], 'fen hayvanı animals.json içinde yok: ' + p.animal); for (const k of ['ask', 'right', 'fact']) assert(lineIds.has(p.lines[k]), 'fen cümlesi yok: ' + p.lines[k]); }
  for (const t of [...fen.places, ...fen.foods]) assert(lineIds.has(t.line), 'fen cümlesi yok: ' + t.line);
  const facts = fs.readFileSync(path.join(GAME, 'content/FACTS.md'), 'utf8');
  for (const p of [...fen.homes, ...fen.meals]) { const txt = lines.find((l) => l.id === p.lines.fact).text; assert(facts.includes(txt), 'bilgi FACTS.md içinde kaynaksız: ' + txt); }
  last = null;
  for (let i = 0; i < 900; i++) {
    const lv = 1 + (i % 3), rd = makeFenRound(lv, fen, { rnd, last });
    assert(rd.options.includes(rd.target)); assert.strictEqual(new Set(rd.options).size, rd.options.length); assert(rd.options.length >= 2 && rd.options.length <= 4);
    assert(!ambiguous(rd, fen), 'iki savunulabilir cevap: ' + JSON.stringify(rd));
    if (lv < 3) { assert.strictEqual(rd.kind, 'home'); assert.strictEqual(rd.options.length, lv + 1); }
    else { assert.strictEqual(rd.kind, 'meal'); assert(rd.options.every((o) => fen.foods.some((f) => f.id === o))); }
    if (rd.kind === 'meal' && rd.animal === 'ayi') assert(!rd.options.includes('findik') && !rd.options.includes('ot'), 'ayı turunda fındık/ot');
    if (rd.kind === 'meal' && rd.animal === 'panda') assert(!rd.options.includes('balik_yem') && !rd.options.includes('ot'), 'panda turunda balık/ot');
    if (rd.kind === 'home' && rd.animal === 'kus') assert(!rd.options.includes('ahir') && !rd.options.includes('in'), 'kuş turunda ahır/in');
    last = rd.animal;
  }

  // Mantık: renk hiç tek ipucu değil; turlar doğru kuruluyor; örüntülerin tek doğru devamı var
  const MR = await imp('hayvan-jimnastik/games/mantik/rounds.js');
  const md = JSON.parse(fs.readFileSync(path.join(GAME, 'content/mantik.json'), 'utf8'));
  assert.strictEqual(new Set(md.mats.map((m) => m.name.split(' ')[1])).size, md.mats.length, 'her rengin ayrı bir deseni olmalı');
  for (const m of md.mats) assert(lineIds.has(m.line), 'mantık cümlesi yok: ' + m.line);
  for (const p of md.performers) { assert(Z[p.animal], 'gösteri hayvanı yok: ' + p.animal); assert(lineIds.has(p.line)); }
  let lastSig = null;
  for (let i = 0; i < 900; i++) {
    const lv = 1 + (i % 3), abW = i % 7, rd = MR.makeMantikRound(lv, md, { rnd, abWins: abW, last: lastSig });
    assert(rd.items.length <= 4 && rd.items.length >= 3, 'seçenek sayısı ' + rd.items.length);
    assert.strictEqual(new Set(rd.items.map((x) => x.key)).size, rd.items.length);
    if (lv === 1) { assert.strictEqual(rd.kind, 'sort'); assert.strictEqual(rd.bins.length, 2); for (const b of rd.bins) assert.strictEqual(rd.items.filter((x) => x.mat === b).length, 2); }
    if (lv === 2) { assert.strictEqual(rd.kind, 'size'); assert.notDeepStrictEqual(rd.items.map((x) => x.key), rd.answer, 'boy turu hazır sıralı geldi'); assert(rd.items.every((x) => x.mat === rd.mat)); }
    if (lv === 3) {
      assert.strictEqual(rd.kind, 'pattern'); assert.strictEqual(rd.pattern, abW < md.abFirst ? 'ab' : rd.pattern); if (abW >= md.abFirst) assert(['aab', 'abc'].includes(rd.pattern));
      assert(rd.items.some((x) => x.mat === rd.answer)); assert.strictEqual(rd.items.length, 3);
      assert(MR.continuations(rd.shown, rd.items.map((x) => x.mat), md.trackLength), 'örüntünün tek devamı yok: ' + JSON.stringify(rd));
    }
    lastSig = rd.sig;
  }
  assert.strictEqual(MR.firstWrong(['s0', 's2', 's1'], ['s0', 's1', 's2']), 1); assert.strictEqual(MR.firstWrong(['s0', 's1', 's2'], ['s0', 's1', 's2']), -1);

  // Yaratıcılık: içerik tutarlı, en çok 4 seçenek, soru cümleleri ve dosyalar var
  const yd = JSON.parse(fs.readFileSync(path.join(GAME, 'content/yaraticilik.json'), 'utf8'));
  for (const k of ['animals', 'outfits', 'stages', 'music', 'moves']) assert(yd[k].length >= 2 && yd[k].length <= 4, k + ' seçenek sayısı ' + yd[k].length);
  for (const a of yd.animals) { assert(Z[a.id], 'yaratıcılık hayvanı yok: ' + a.id); assert(lines.some((l) => l.group === a.question), 'açık uçlu soru yok: ' + a.question); }
  for (const f of [...yd.music.map((m) => m.file), 'assets/sounds/alkis.mp3', 'assets/music/salon.mp3']) assert(fs.existsSync(path.join(GAME, f)), 'müzik yok: ' + f);
  assert(yd.minMoves === 3 && yd.maxMoves === 5);
  // Dil yalnızca adı kayıtlı hayvanları kullanır
  assert(zoo.filter((a) => a.lines && a.lines.name).every((a) => !['ari', 'balik', 'kus', 'ayi', 'panda', 'sincap'].includes(a.id)));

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
    await fits('açılış', ['#startBtn', '#parentBtn', '#gamesBtn']);
    await page.screenshot({ path: path.join(OUT, `hj-${tag}-1-acilis.png`) });

    // ilk dokunuş sesi açar, karşılama ve yönerge sırayla, üst üste binmeden çalar
    await tapEl('#startBtn');
    await page.waitForFunction(() => __hj.audio.played.includes('kapi_sec'), null, { timeout: 15000 }).catch(() => fails.push(`${tag}: karşılama/yönerge çalmadı`));
    check(await H(() => __hj.audio.unlocked), `${tag}: ses ilk dokunuşta açılmadı`);
    const order = await H(() => __hj.audio.played.slice(0, 2));
    check(order[0] === 'karsilama' && order[1] === 'kapi_sec', `${tag}: konuşma sırası ${order}`);
    check(await H(() => __hj.screen) === 'home', `${tag}: kapılar açılmadı`);
    check(await page.locator('.door').count() === 4, `${tag}: 4 kapı yok`);
    await sleep(300); await fits('kapılar', ['.door', '#replayBtn', '#parentBtn', '#gamesBtn']);
    await page.screenshot({ path: path.join(OUT, `hj-${tag}-2-kapilar.png`) });

    // hazır olmayan kapı varsa: nazik cümle, modül yüklenmez
    const notReady = await H(() => (__hj.content.games.games.find((g) => !g.ready) || {}).id);
    if (notReady) {
      await tapEl(`.door[data-game="${notReady}"]`);
      await page.waitForFunction(() => __hj.audio.played.at(-1) === 'kapi_yakinda', null, { timeout: 5000 }).catch(() => fails.push(`${tag}: yakında cümlesi yok`));
      check(await H(() => __hj.screen) === 'home', `${tag}: hazır olmayan kapı açıldı`);
    }

    // Dil kapısı: modül şimdi yüklenir, giriş cümlesi ve ilk tur
    await tapEl('.door[data-game="dil"]');
    await page.waitForFunction(() => __hj.dil && __hj.dil.round && document.querySelectorAll('.choice').length, null, { timeout: 8000 });
    check(reqs.some((u) => /games\/dil\/index\.js/.test(u)), `${tag}: oyun modülü yüklenmedi`);
    check(!reqs.some((u) => /games\/(fen|mantik|yaraticilik)\/|content\/(fen|mantik|yaraticilik)\.json/.test(u)), `${tag}: başka oyun modülü yüklendi`);
    const R = () => H(() => ({ ...__hj.dil.round, mistakes: __hj.dil.mistakes, busy: __hj.dil.busy, level: __hj.ctx.level.level }));
    let r = await R();
    check(r.level === 1 && r.kind === 'sound' && r.options.length === 2, `${tag}: 1. seviye turu yanlış ${JSON.stringify(r)}`);
    check(['kedi', 'kopek', 'inek', 'kuzu'].includes(r.target), `${tag}: sesi olmayan hayvan 1. seviyede hedef oldu (${r.target})`);
    await page.waitForFunction(() => __hj.audio.played.includes('dil_giris') && __hj.audio.played.some((p) => p.startsWith('dinle_')), null, { timeout: 15000 }).catch(() => fails.push(`${tag}: giriş/dinle cümlesi yok`));
    check(await H(() => __hj.audio.played.indexOf('dil_giris') < __hj.audio.played.findIndex((p) => p.startsWith('dinle_'))), `${tag}: giriş cümlesi yönergeyi kesti`);
    await sleep(300); await fits('dil-1', ['.choice', '#replayBtn', '#homeBtn', '#gamesBtn']);
    check(await H(() => { const a = document.getElementById('gamesBtn').getBoundingClientRect(), b = document.getElementById('homeBtn').getBoundingClientRect(); return a.width > 0 && (a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top); }), `${tag}: tüm oyunlar düğmesi oyun sırasında görünmüyor ya da ev düğmesiyle çakışıyor`);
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

// Fen oyunu: 2 ev, ipucu basamakları, sürükleyerek doğru eve götürme, bilgi cümlesi, 3 ev, yiyecek turu
async function fenRun(browser, base, dev) {
  const tag = dev.name + '/fen';
  const ctx = await browser.newContext({ viewport: { width: dev.width, height: dev.height }, hasTouch: dev.mobile, isMobile: dev.mobile, locale: 'tr-TR' });
  const page = await ctx.newPage(), errs = [], reqs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('request', (q) => reqs.push(q.url()));
  const H = (fn, arg) => page.evaluate(fn, arg);
  const tapEl = async (sel) => { const b = await page.locator(sel).first().boundingBox(); if (!b) throw new Error('görünmüyor: ' + sel); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
  const R = () => H(() => ({ ...__hj.fen.round, mistakes: __hj.fen.mistakes, busy: __hj.fen.busy, level: __hj.ctx.level.level }));
  const next = async (prev) => { await page.waitForFunction((p) => __hj.fen && __hj.fen.round && !__hj.fen.busy && JSON.stringify(__hj.fen.round) !== p && document.querySelectorAll('.target:not(.dim)').length > 1, prev, { timeout: 25000 }); return R(); };
  const J = () => H(() => JSON.stringify(__hj.fen.round));
  const drag = async (to) => H((to) => {
    const m = document.querySelector('.mover'), t = document.querySelector(`.target[data-target="${to}"]`).getBoundingClientRect(), a = m.getBoundingClientRect();
    const ev = (type, x, y) => m.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, clientX: x, clientY: y, pointerType: 'touch' }));
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = t.left + t.width / 2, y1 = t.top + t.height / 2;
    ev('pointerdown', x0, y0); for (let i = 1; i <= 6; i++) ev('pointermove', x0 + (x1 - x0) * i / 6, y0 + (y1 - y0) * i / 6); ev('pointerup', x1, y1);
  }, to);
  try {
    await page.goto(base + '/hayvan-jimnastik/'); await page.waitForFunction(() => window.__hj && __hj.ready);
    await tapEl('#startBtn'); await page.waitForFunction(() => __hj.screen === 'home');
    await tapEl('.door[data-game="fen"]');
    await page.waitForFunction(() => __hj.fen && __hj.fen.round && document.querySelectorAll('.target').length, null, { timeout: 8000 });
    check(reqs.some((u) => /games\/fen\/index\.js/.test(u)) && !reqs.some((u) => /games\/dil\//.test(u)), `${tag}: modüller yanlış yüklendi`);
    let r = await R();
    check(r.level === 1 && r.kind === 'home' && r.options.length === 2, `${tag}: 1. seviye turu yanlış ${JSON.stringify(r)}`);
    await page.waitForFunction((a) => __hj.audio.played.includes('fen_giris') && __hj.audio.played.includes(a), r.lines.ask, { timeout: 15000 }).catch(() => fails.push(`${tag}: giriş/soru cümlesi yok`));
    await sleep(300);
    const bad = await H(() => { const out = []; if (document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1) out.push('sayfa taşıyor');
      for (const e of document.querySelectorAll('.target,.mover,#replayBtn')) { const b = e.getBoundingClientRect(); if (b.width < 96 || b.height < 96) out.push(e.className + ' küçük ' + Math.round(b.width));
        if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) out.push(e.className + ' ekran dışında'); } return out; });
    bad.forEach((m) => fails.push(`${tag}: ${m}`));
    await page.screenshot({ path: path.join(OUT, `hj-${tag.replace('/', '-')}-1-ev.png`) });
    // yanlış 1-2-3: yerin adı + tekrar, ipucu, gösterim
    const w = r.options.find((o) => o !== r.target);
    await tapEl(`.target[data-target="${w}"]`);
    await page.waitForFunction((w) => __hj.audio.played.includes('bu_' + w), w, { timeout: 5000 }).catch(() => fails.push(`${tag}: yanlışta yerin adı söylenmedi`));
    await page.waitForFunction(() => __hj.audio.played.some((p) => p.startsWith('tekrar_')), null, { timeout: 8000 }).catch(() => fails.push(`${tag}: tekrar cümlesi yok`));
    await drag(w);
    check(await page.locator(`.target[data-target="${r.target}"].clue`).count() === 1, `${tag}: 2. yanlışta (sürükleyerek) ipucu yok`);
    check(await H(() => document.querySelector('.mover').style.transform) === '', `${tag}: yanlış sürüklemede kart yerine dönmedi`);
    await tapEl(`.target[data-target="${w}"]`);
    check(await page.locator(`.target[data-target="${r.target}"].demo`).count() === 1 && await page.locator('.target.dim').count() === 1, `${tag}: 3. yanlışta gösterim yok`);
    await page.screenshot({ path: path.join(OUT, `hj-${tag.replace('/', '-')}-2-gosterim.png`) });
    // doğru: sürükleyerek; "Evet!" cümlesinden sonra bilgi cümlesi
    await drag(r.target);
    await page.waitForSelector('.hero .animal', { timeout: 3000 }).catch(() => fails.push(`${tag}: doğru evde hayvan hareketi yok`));
    await page.waitForFunction((l) => { const p = __hj.audio.played; return p.includes(l.right) && p.includes(l.fact) && p.indexOf(l.right) < p.indexOf(l.fact); }, r.lines, { timeout: 15000 }).catch(() => fails.push(`${tag}: doğru + bilgi cümlesi sırayla çalmadı`));
    await page.screenshot({ path: path.join(OUT, `hj-${tag.replace('/', '-')}-3-dogru.png`) });
    check(await H(() => __hj.store.game('fen').rounds) === 1, `${tag}: tur kaydedilmedi`);
    // 5 ilk deneme başarısı (dokun-dokun: önce hayvana, sonra eve): 3 ev
    for (let i = 0; i < 5; i++) { r = await next(await J()); await tapEl('.mover'); await tapEl(`.target[data-target="${r.target}"]`); }
    r = await next(await J());
    check(r.level === 2 && r.kind === 'home' && r.options.length === 3, `${tag}: 5 başarıdan sonra 3 ev yok ${JSON.stringify(r)}`);
    await sleep(300); await page.screenshot({ path: path.join(OUT, `hj-${tag.replace('/', '-')}-4-uc-ev.png`) });
    // 3. seviye: yiyecek
    await H(() => { __hj.ctx.level.level = 3; });
    await tapEl(`.target[data-target="${r.target}"]`);
    r = await next(await J());
    check(r.kind === 'meal' && r.options.length >= 2, `${tag}: yiyecek turu yok ${JSON.stringify(r)}`);
    await page.waitForFunction(() => __hj.audio.played.includes('fen_yemek'), null, { timeout: 15000 }).catch(() => fails.push(`${tag}: yiyecek giriş cümlesi yok`));
    await sleep(300); await page.screenshot({ path: path.join(OUT, `hj-${tag.replace('/', '-')}-5-yiyecek.png`) });
    await drag(r.target);
    await page.waitForFunction((l) => __hj.audio.played.includes(l.fact), r.lines, { timeout: 15000 }).catch(() => fails.push(`${tag}: yiyecek bilgi cümlesi yok`));
    check(await H(() => __hj.audio.maxConcurrentVoice) <= 1, `${tag}: konuşmalar üst üste bindi`);
    // eve dön: modül temizlenir
    await tapEl('#homeBtn'); await page.waitForFunction(() => __hj.screen === 'home' && !__hj.fen, null, { timeout: 3000 }).catch(() => fails.push(`${tag}: eve dönüşte oyun kapanmadı`));
    check(!errs.length, `${tag}: sayfa hataları: ${errs.join(' | ')}`);
  } catch (e) { fails.push(`${tag}: ${e.message}`); await page.screenshot({ path: path.join(OUT, `hj-${tag.replace('/', '-')}-hata.png`) }).catch(() => {}); }
  await ctx.close();
}

// Mantık oyunu: renge göre ayırma (ipucu basamakları), boy sırası (yanlışta hayvan durup düşünür), AB ve AAB/ABC örüntüsü
async function mantikRun(browser, base, dev) {
  const tag = dev.name + '/mantik', shot = (n) => page.screenshot({ path: path.join(OUT, `hj-${dev.name}-mantik-${n}.png`) });
  const ctx = await browser.newContext({ viewport: { width: dev.width, height: dev.height }, hasTouch: dev.mobile, isMobile: dev.mobile, locale: 'tr-TR' });
  const page = await ctx.newPage(), errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  const H = (fn, arg) => page.evaluate(fn, arg);
  const tapEl = async (sel) => { const b = await page.locator(sel).first().boundingBox(); if (!b) throw new Error('görünmüyor: ' + sel); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
  const R = () => H(() => ({ ...__hj.mantik.round, mistakes: __hj.mantik.mistakes, level: __hj.ctx.level.level }));
  const J = () => H(() => JSON.stringify(__hj.mantik.round));
  const next = async (prev) => { await page.waitForFunction((p) => __hj.mantik && __hj.mantik.round && !__hj.mantik.busy && JSON.stringify(__hj.mantik.round) !== p && document.querySelector('.tray .mat'), prev, { timeout: 25000 }); return R(); };
  const drag = (key, sel) => H(([key, sel]) => {
    const m = document.querySelector(`.tray .mat[data-key="${key}"]`), t = document.querySelector(sel).getBoundingClientRect(), a = m.getBoundingClientRect();
    const ev = (type, x, y) => m.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, clientX: x, clientY: y, pointerType: 'touch' }));
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = t.left + t.width / 2, y1 = t.top + t.height / 2;
    ev('pointerdown', x0, y0); for (let i = 1; i <= 6; i++) ev('pointermove', x0 + (x1 - x0) * i / 6, y0 + (y1 - y0) * i / 6); ev('pointerup', x1, y1);
  }, [key, sel]);
  const played = (fn, arg, t = 15000) => page.waitForFunction(fn, arg, { timeout: t });
  const solve = async (r) => {
    if (r.kind === 'sort') for (const it of r.items) { await tapEl(`.tray .mat[data-key="${it.key}"]`); await tapEl(`.bin[data-mat="${it.mat}"]`); }
    else if (r.kind === 'size') for (const k of r.answer) await tapEl(`.tray .mat[data-key="${k}"]`);
    else await tapEl(`.tray .mat[data-mat="${r.answer}"]`);
  };
  const fits = async (where) => { const bad = await H(() => { const out = []; if (document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1) out.push('sayfa taşıyor');
    for (const e of document.querySelectorAll('.tray .mat,.bin,.slot:not(.fixed)')) { const b = e.getBoundingClientRect(); if (b.width < 95 || b.height < 95) out.push(e.className + ' küçük ' + Math.round(b.width) + 'x' + Math.round(b.height));
      if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) out.push(e.className + ' ekran dışında'); } return [...new Set(out)]; }); bad.forEach((m) => fails.push(`${tag}: ${where}: ${m}`)); };
  try {
    await page.goto(base + '/hayvan-jimnastik/'); await page.waitForFunction(() => window.__hj && __hj.ready);
    await tapEl('#startBtn'); await page.waitForFunction(() => __hj.screen === 'home');
    await tapEl('.door[data-game="mantik"]');
    await page.waitForFunction(() => __hj.mantik && __hj.mantik.round && document.querySelector('.tray .mat'), null, { timeout: 8000 });
    let r = await R();
    check(r.kind === 'sort' && r.items.length === 4 && await page.locator('.bin').count() === 2, `${tag}: 1. seviye turu yanlış ${JSON.stringify(r)}`);
    await played(() => __hj.audio.played.includes('mantik_giris') && __hj.audio.played.includes('renk_giris')).catch(() => fails.push(`${tag}: giriş/yönerge yok`));
    await sleep(300); await fits('ayırma'); await shot('1-ayirma');
    // yanlış 1 (dokun-dokun): minderin adı + tekrar; yanlış 2 (sürükle): doğru kutu parlar; yanlış 3: gösterim
    const it = r.items[0], wrongBin = r.bins.find((b) => b !== it.mat);
    await tapEl(`.tray .mat[data-key="${it.key}"]`); await tapEl(`.bin[data-mat="${wrongBin}"]`);
    await played((m) => __hj.audio.played.includes('min_' + m), it.mat, 5000).catch(() => fails.push(`${tag}: yanlışta minderin adı yok`));
    await played(() => __hj.audio.played.some((p) => p.startsWith('tekrar_')), null, 8000).catch(() => fails.push(`${tag}: tekrar cümlesi yok`));
    await drag(it.key, `.bin[data-mat="${wrongBin}"]`);
    check(await page.locator(`.bin[data-mat="${it.mat}"].clue`).count() === 1, `${tag}: 2. yanlışta ipucu yok`);
    check(await page.locator(`.tray .mat[data-key="${it.key}"]`).count() === 1, `${tag}: yanlış kutuya bırakılan minder tepsiye dönmedi`);
    await tapEl(`.tray .mat[data-key="${it.key}"]`); await tapEl(`.bin[data-mat="${wrongBin}"]`);
    check(await page.locator(`.bin[data-mat="${it.mat}"].demo`).count() === 1 && await page.locator(`.bin.dim`).count() === 1, `${tag}: 3. yanlışta gösterim yok`);
    await shot('2-gosterim');
    await drag(it.key, `.bin[data-mat="${it.mat}"]`);
    check(await page.locator(`.bin[data-mat="${it.mat}"] .stack .mat`).count() === 1, `${tag}: sürükleyerek koyulamadı`);
    for (const x of r.items.slice(1)) { await tapEl(`.tray .mat[data-key="${x.key}"]`); await tapEl(`.bin[data-mat="${x.mat}"]`); }
    await played(() => __hj.audio.played.some((p) => p.startsWith('pist_hazir_')) && __hj.audio.played.some((p) => p.startsWith('gosteri_'))).catch(() => fails.push(`${tag}: pist hazır + gösteri cümlesi yok`));
    await sleep(400); await shot('3-gosteri');
    // 5 başarı: boy sırası
    for (let i = 0; i < 5; i++) { r = await next(await J()); await solve(r); }
    r = await next(await J());
    check(r.kind === 'size' && r.level === 2 && r.items.length === 3, `${tag}: 5 başarıdan sonra boy turu yok ${JSON.stringify(r)}`);
    await sleep(300); await fits('boy'); await shot('4-boy');
    // yanlış sıra: tepsideki karışık sırayla diz, hayvan durur ve düşünür, minderler geri döner
    for (const x of r.items) await tapEl(`.tray .mat[data-key="${x.key}"]`);
    await played(() => __hj.audio.played.some((p) => p.startsWith('sasirdi_')), null, 10000).catch(() => fails.push(`${tag}: yanlış sırada şaşırma cümlesi yok`));
    check(await H(() => __hj.mantik.view && ['thinking', 'idle'].includes(__hj.mantik.view.pose)), `${tag}: hayvan durup düşünmedi`);
    check(await H(() => !document.querySelector('.walker.fall, .fall')), `${tag}: düşme yok olmalı`);
    await shot('5-sasirdi');
    await page.waitForFunction(() => !__hj.mantik.busy, null, { timeout: 8000 });
    check(await page.locator('.tray .mat').count() >= 1, `${tag}: yanlış minderler tepsiye dönmedi`);
    // kalan doğru sıra
    const g0 = await H(() => __hj.audio.played.filter((p) => p.startsWith('gosteri_')).length);
    const placedNow = await H(() => __hj.mantik.placed);
    for (const k of r.answer) if (!placedNow.includes(k)) await tapEl(`.tray .mat[data-key="${k}"]`);
    await played((n) => __hj.audio.played.filter((p) => p.startsWith('gosteri_')).length > n, g0, 20000).catch(() => fails.push(`${tag}: boy turu tamamlanmadı`));
    // 3. seviye: önce AB
    await H(() => { __hj.ctx.level.level = 3; __hj.store.game('mantik').abWins = 0; });
    r = await next(await J()); if (r.kind !== 'pattern') { await solve(r); r = await next(await J()); }
    check(r.kind === 'pattern' && r.pattern === 'ab' && r.items.length === 3, `${tag}: AB örüntüsü yok ${JSON.stringify(r)}`);
    await played(() => __hj.audio.played.includes('oruntu_giris')).catch(() => fails.push(`${tag}: örüntü yönergesi yok`));
    await sleep(300); await fits('örüntü'); await shot('6-oruntu-ab');
    const wc = r.items.find((x) => x.mat !== r.answer);
    await tapEl(`.tray .mat[data-key="${wc.key}"]`);
    await played((n) => __hj.audio.played.filter((p) => p.startsWith('sasirdi_')).length > n, 1, 10000).catch(() => fails.push(`${tag}: örüntüde şaşırma yok`));
    await page.waitForFunction(() => !__hj.mantik.busy && document.querySelectorAll('.tray .mat').length === 3, null, { timeout: 8000 }).catch(() => fails.push(`${tag}: yanlış seçim geri dönmedi`));
    await tapEl(`.tray .mat[data-mat="${r.answer}"]`);
    // AB yeterince başarılınca AAB / ABC
    await H(() => { __hj.store.game('mantik').abWins = 5; });
    r = await next(await J());
    check(r.kind === 'pattern' && ['aab', 'abc'].includes(r.pattern), `${tag}: AAB/ABC örüntüsü yok ${JSON.stringify(r)}`);
    await sleep(300); await shot('7-oruntu-' + r.pattern);
    const g1 = await H(() => __hj.audio.played.filter((p) => p.startsWith('gosteri_')).length);
    await solve(r);
    await played((n) => __hj.audio.played.filter((p) => p.startsWith('gosteri_')).length > n, g1, 20000).catch(() => fails.push(`${tag}: örüntü turu tamamlanmadı`));
    check(await H(() => __hj.audio.maxConcurrentVoice) <= 1, `${tag}: konuşmalar üst üste bindi`);
    await tapEl('#homeBtn'); await page.waitForFunction(() => __hj.screen === 'home' && !__hj.mantik, null, { timeout: 3000 }).catch(() => fails.push(`${tag}: eve dönüşte oyun kapanmadı`));
    check(!errs.length, `${tag}: sayfa hataları: ${errs.join(' | ')}`);
  } catch (e) { fails.push(`${tag}: ${e.message}`); await shot('hata').catch(() => {}); }
  await ctx.close();
}

// Yaratıcılık: hayvan, kıyafet, sahne, müzik seç; 3-5 hareket diz; gösteri (perde, ışık, alkış), soru, tekrar, düzenle, kayıt
async function yarRun(browser, base, dev) {
  const tag = dev.name + '/yaraticilik', shot = (n) => page.screenshot({ path: path.join(OUT, `hj-${dev.name}-yar-${n}.png`) });
  const ctx = await browser.newContext({ viewport: { width: dev.width, height: dev.height }, hasTouch: dev.mobile, isMobile: dev.mobile, locale: 'tr-TR' });
  const page = await ctx.newPage(), errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { window.__mic = 0; if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { window.__mic += 1; throw new Error('yok'); }; });
  const H = (fn, arg) => page.evaluate(fn, arg);
  const tapEl = async (sel) => { const b = await page.locator(sel).first().boundingBox(); if (!b) throw new Error('görünmüyor: ' + sel); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
  const step = (s) => page.waitForFunction((s) => __hj.yar && __hj.yar.step === s, s, { timeout: 8000 });
  const played = (fn, arg, t = 15000) => page.waitForFunction(fn, arg, { timeout: t });
  const fits = async (where, sels) => { const bad = await H((sels) => { const out = []; if (document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1) out.push('sayfa taşıyor');
    for (const s of sels) for (const e of document.querySelectorAll(s)) { const b = e.getBoundingClientRect(); if (!b.width) continue; if (b.width < 95 || b.height < 95) out.push(s + ' küçük ' + Math.round(b.width) + 'x' + Math.round(b.height));
      if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) out.push(s + ' ekran dışında'); } return [...new Set(out)]; }, sels); bad.forEach((m) => fails.push(`${tag}: ${where}: ${m}`)); };
  const open = async () => { await page.goto(base + '/hayvan-jimnastik/'); await page.waitForFunction(() => window.__hj && __hj.ready);
    await tapEl('#startBtn'); await page.waitForFunction(() => __hj.screen === 'home'); await tapEl('.door[data-game="yaraticilik"]'); };
  try {
    await open();
    await step('animal');
    check(await page.locator('.yar-card[data-kind="animal"]').count() === 4, `${tag}: 4 hayvan yok`);
    await played(() => __hj.audio.played.includes('yar_giris') && __hj.audio.played.includes('yar_hayvan')).catch(() => fails.push(`${tag}: giriş/hayvan cümlesi yok`));
    await sleep(300); await fits('hayvan', ['.yar-card', '.back']); await shot('1-hayvan');
    await tapEl('.yar-card[data-id="ayi"]'); await step('outfit');
    await tapEl('.yar-card[data-id="tac"]'); await step('stage');
    await sleep(300); await fits('sahne', ['.yar-card']); await shot('2-sahne');
    await tapEl('.yar-card[data-id="orman"]'); await step('music');
    await tapEl('.yar-card[data-id="sakin"]');
    await page.waitForFunction(() => __hj.audio.musicUrl === 'assets/music/sakin.mp3', null, { timeout: 5000 }).catch(() => fails.push(`${tag}: müzik dinletilmedi`));
    check(await H(() => __hj.yar.step) === 'music', `${tag}: ilk dokunuş müziği hemen seçti`);
    await tapEl('.yar-card[data-id="sakin"]'); await step('moves');
    // geri düğmesi bir adım geri götürür, seçim korunur
    await tapEl('.yar .back'); await step('music');
    check(await page.locator('.yar-card[data-id="sakin"].chosen').count() === 1, `${tag}: geri gidince seçim kayboldu`);
    await tapEl('.yar-card[data-id="sakin"]'); await tapEl('.yar-card[data-id="sakin"]'); await step('moves');
    await played(() => __hj.audio.played.includes('yar_hareket')).catch(() => fails.push(`${tag}: hareket cümlesi yok`));
    check(await page.locator('.tl-slot').count() === 5 && await page.locator('.choices.moves .choice').count() === 4, `${tag}: zaman çizelgesi ya da hareket kartları eksik`);
    check(await page.locator('.play-btn').isHidden(), `${tag}: 3 hareketten önce oynat göründü`);
    await tapEl('.choices.moves [data-id="zipla"]');
    await H(() => { const m = document.querySelector('.choices.moves [data-id="denge"]'), t = document.querySelector('.timeline').getBoundingClientRect(), a = m.getBoundingClientRect();
      const ev = (type, x, y) => m.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, clientX: x, clientY: y, pointerType: 'touch' }));
      ev('pointerdown', a.left + 20, a.top + 20); for (let i = 1; i <= 5; i++) ev('pointermove', a.left + 20 + (t.left + 60 - a.left) * i / 5, a.top + 20 + (t.top + 40 - a.top) * i / 5); ev('pointerup', t.left + 60, t.top + 40); });
    await tapEl('.choices.moves [data-id="dans"]');
    check(JSON.stringify(await H(() => __hj.yar.show.moves)) === '["zipla","denge","dans"]', `${tag}: hareketler sıraya girmedi ${await H(() => JSON.stringify(__hj.yar.show.moves))}`);
    check(await page.locator('.play-btn').isVisible(), `${tag}: 3 hareketten sonra oynat yok`);
    await played(() => __hj.audio.played.includes('yar_oynat')).catch(() => fails.push(`${tag}: oynat cümlesi yok`));
    await tapEl('.tl-slot[data-i="1"]');
    check(JSON.stringify(await H(() => __hj.yar.show.moves)) === '["zipla","dans"]' && await page.locator('.play-btn').isHidden(), `${tag}: dolu kareye dokununca hareket çıkmadı`);
    await tapEl('.choices.moves [data-id="don"]'); await tapEl('.choices.moves [data-id="denge"]');
    await sleep(300); await fits('zaman çizelgesi', ['.tl-slot', '.choices.moves .choice', '.play-btn', '.back']); await shot('3-zaman-cizelgesi');
    // gösteri
    await tapEl('.play-btn'); await step('show');
    await played(() => __hj.audio.played.includes('yar_perde')).catch(() => fails.push(`${tag}: perde cümlesi yok`));
    check(await page.locator('.theatre .animal .outfit').count() === 1, `${tag}: kıyafet giyilmedi`);
    await page.waitForFunction(() => document.querySelector('.theatre.open.lit'), null, { timeout: 3000 }).catch(() => fails.push(`${tag}: perde açılmadı`));
    check(await H(() => __hj.audio.musicUrl) === 'assets/music/sakin.mp3', `${tag}: gösteride seçilen müzik çalmıyor`);
    await sleep(2200); await shot('4-gosteri');
    await page.waitForSelector('.choices.after .choice', { timeout: 20000 }).catch(() => fails.push(`${tag}: gösteri bitmedi`));
    check(await H(() => (__hj.audio.sfxLog || []).includes('assets/sounds/alkis.mp3')), `${tag}: alkış yok`);
    await played(() => __hj.audio.played.some((p) => p.startsWith('soru_ayi_'))).catch(() => fails.push(`${tag}: açık uçlu soru yok`));
    check(await H(() => __hj.audio.musicUrl) === 'assets/music/salon.mp3', `${tag}: gösteriden sonra salon müziğine dönmedi`);
    check(await H(() => window.__mic) === 0, `${tag}: mikrofon istendi (çocuğun sesi kaydedilmemeli)`);
    await sleep(300); await fits('gösteri sonu', ['.choices.after .choice']); await shot('5-soru');
    const saved = JSON.parse(await H(() => localStorage.getItem('hayvan-jimnastik-v1'))).shows;
    check(saved.length === 1 && saved[0].animal === 'ayi' && saved[0].moves.length === 4 && saved[0].stage === 'orman', `${tag}: gösteri kaydedilmedi ${JSON.stringify(saved)}`);
    // tekrar izle, düzenle
    const q0 = await H(() => __hj.audio.played.filter((p) => p.startsWith('soru_')).length);
    await tapEl('.act-again'); await step('show');
    await page.waitForSelector('.choices.after .choice', { timeout: 20000 });
    check(await H((n) => __hj.audio.played.filter((p) => p.startsWith('soru_')).length > n, q0), `${tag}: tekrar izlemede soru yok`);
    await tapEl('.act-edit'); await step('moves');
    check(await page.locator('.tl-slot[data-move]').count() === 4, `${tag}: düzenlemede hareketler yok`);
    await tapEl('.choices.moves [data-id="zipla"]'); await tapEl('.choices.moves [data-id="dans"]');
    check(await H(() => __hj.yar.show.moves.length) === 5, `${tag}: 5'ten fazla hareket ya da eksik (${await H(() => __hj.yar.show.moves.length)})`);
    check(await H(() => __hj.audio.maxConcurrentVoice) <= 1, `${tag}: konuşmalar üst üste bindi`);
    // yeniden açınca kayıtlı gösteri başlangıçta durur
    await open(); await step('home');
    check(await page.locator('.yar-card.saved').count() === 1 && await page.locator('.yar-new').count() === 1, `${tag}: kayıtlı gösteri başlangıçta yok`);
    await sleep(300); await shot('6-kayitli');
    check(!errs.length, `${tag}: sayfa hataları: ${errs.join(' | ')}`);
  } catch (e) { fails.push(`${tag}: ${e.message}`); await shot('hata').catch(() => {}); }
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

// tüm oyunlar düğmesi: kısa dokunuş sayfadan çıkarmaz, 1 sn basılı tutmak sitenin ana sayfasına götürür
async function gamesButton(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(base + '/hayvan-jimnastik/'); await page.waitForFunction(() => window.__hj && __hj.ready);
  const b = await page.locator('#startBtn').boundingBox(); await page.touchscreen.tap(b.x + 50, b.y + 50);
  await page.waitForFunction(() => __hj.screen === 'home');
  const g = await page.locator('#gamesBtn').boundingBox();
  const r = await page.locator('#replayBtn').boundingBox();
  check(g && r && (g.x > r.x + r.width || g.x + g.width < r.x), 'tüm oyunlar: düğme tekrar dinle ile çakışıyor');
  await page.touchscreen.tap(g.x + g.width / 2, g.y + g.height / 2);
  await new Promise((ok) => setTimeout(ok, 1500));
  check(/\/hayvan-jimnastik\/$/.test(page.url()) && await page.evaluate(() => __hj.screen) === 'home', 'tüm oyunlar: kısa dokunuş sayfadan çıkardı');
  const fire = (t) => page.evaluate((t) => document.getElementById('gamesBtn').dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7 })), t);
  await fire('pointerdown'); await new Promise((ok) => setTimeout(ok, 400)); await fire('pointerup');
  await new Promise((ok) => setTimeout(ok, 1000));
  check(/\/hayvan-jimnastik\/$/.test(page.url()), 'tüm oyunlar: 0,4 sn basış sayfadan çıkardı');
  await Promise.all([page.waitForURL(base + '/', { timeout: 5000 }).catch(() => fails.push('tüm oyunlar: basılı tutunca ana sayfaya gitmedi')), fire('pointerdown')]);
  await ctx.close();
}

async function offline(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(base + '/hayvan-jimnastik/?sw'); await page.waitForFunction(() => window.__hj && __hj.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 20000 });
  await page.waitForFunction(async () => { const ks = await caches.keys(); if (!ks.length) return false; const c = await caches.open(ks[0]); return !!(await c.match('audio/tr/bitis.mp3')) && !!(await c.match('games/dil/index.js')) && !!(await c.match('games/fen/rounds.js')) && !!(await c.match('content/fen.json')) && !!(await c.match('content/mantik.json')) && !!(await c.match('content/yaraticilik.json')) && !!(await c.match('assets/music/neseli.mp3')); }, null, { timeout: 20000 })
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
  for (const dev of DEVICES) { console.log('  ' + dev.name); await run(browser, base, dev); await fenRun(browser, base, dev); await mantikRun(browser, base, dev); await yarRun(browser, base, dev); }
  if (!ONLY || ONLY === 'ek') { await reducedMotion(browser, base); await offline(browser, base); await gamesButton(browser, base); }
  await browser.close(); srv.close();
  if (fails.length) { console.log('BAŞARISIZ:\n- ' + fails.join('\n- ')); process.exit(1); }
  console.log('Hayvan Jimnastik Okulu: bütün testler geçti');
})().catch((e) => { console.error(e); process.exit(1); });
