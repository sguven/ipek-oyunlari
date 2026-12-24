// The six games on the shared engine (ortak/): orkestra, bahce, hava, yuzer-batar, duygular, ingilizce.
// A robot child plays each game from the first tap to the last star with real touches: the asked thing must be visible,
// big enough and not covered; one wrong answer per game must not end or punish anything. Timers run faster (SPEED), the sound is off.
// Also: every sentence has a Turkish and an English recording, and Turkish is spoken with the recordings.
// node ortak-test.js [--game=bahce] [--size=1180x820]      (CHROMIUM_PATH picks another Chromium)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const arg = (n) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || '').split('=')[1];
const GAMES = arg('game') ? arg('game').split(',') : ['orkestra', 'bahce', 'hava', 'yuzer-batar', 'duygular', 'ingilizce'];
const SIZES = (arg('size') ? arg('size').split(',') : ['1180x820', '820x1180', '390x844', '844x390']).map((s) => s.split('x').map(Number));
const TOTAL = { orkestra: 5, bahce: 5, hava: 4, 'yuzer-batar': 4, duygular: 3, ingilizce: 7 }, FAST = { ingilizce: 12 }; // seven places: a long game, so its waits run faster
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
const fails = [], check = (ok, m) => { if (!ok && !fails.includes(m)) fails.push(m); }, sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// recordings
for (const g of GAMES) {
  const L = new Function(fs.readFileSync(path.join(ROOT, g, 'lines.js'), 'utf8') + ';return LINES')();
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, g, 'audio/manifest.json'), 'utf8'));
  check(Object.keys(L.tr).join() === Object.keys(L.en).join(), `${g}: Turkish and English lines have different ids`);
  for (const [l, dir, map] of [['tr', 'kadin', m.clips], ['en', 'en', m.en], ...(L.ing ? [['ing', 'en', m.en]] : [])]) for (const t of Object.values(L[l])) {
    const f = path.join(ROOT, g, 'audio', dir, crypto.createHash('sha1').update(t).digest('hex').slice(0, 12) + '.mp3');
    check(map[t] && fs.existsSync(f) && fs.statSync(f).size > 1500, `${g}: no ${l} recording: "${t}"`);
  }
}

async function play(browser, base, g, [w, h]) {
  const SPEED = FAST[g] || 5;
  const tag = `${g} ${w}x${h}`, ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript(({ g, SPEED }) => { const T = window.setTimeout; window.setTimeout = (f, ms, ...a) => T(f, (ms || 0) / SPEED, ...a); try { if (!localStorage.getItem(g + '-v1')) localStorage.setItem(g + '-v1', '{"sound":false}'); } catch (e) { } }, { g, SPEED });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => check(false, `${tag}: page error ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) check(false, `${tag}: ${m.text()}`); });
  await page.goto(`${base}/${g}/`); await page.waitForSelector('#splash');
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('header button,header a,.stars')].every((e) => { const r = e.getBoundingClientRect(); return !r.width || (r.left >= 0 && r.right <= innerWidth && r.height >= 40); })), `${tag}: header does not fit`);
  await page.tap('#splash');
  let wrong = false, shots = 0, idle = 0; const t0 = Date.now(), limit = 150000;
  for (;;) {
    const s = await page.evaluate(({ g, wrong }) => {
      const G = window.__oyun.G, a = G.ask, S = G.S, done = Object.keys(S.done || {});
      const box = (el) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y); return { x, y, w: el.offsetWidth || r.width, h: el.offsetHeight || r.height, in: r.left >= -2 && r.top >= -2 && r.right <= innerWidth + 2 && r.bottom <= innerHeight + 2, hit: !!top && (el.contains(top) || top.contains(el) && top.closest('[data-tap]') === el), k: el.dataset.key || el.dataset.k || el.getAttribute('class') }; };
      if (!a) { const c = document.getElementById('concertBtn'); return { done, stars: S.stars, free: c && !done.includes('free') ? box(c) : null }; }
      const opts = [...document.querySelectorAll('#tray .opt')];
      let el = a.answer(), bad = null;
      if (a.ok) { const next = a.ok.find((k) => !done.includes(k)); if (a.ok.length > 2 && next) el = document.querySelector(`#tray [data-key="${next}"]`) || el;
        if (!wrong) { const b = opts.find((o) => !a.ok.includes(o.dataset.key)); if (b) bad = box(b); }
        const small = opts.map(box).filter((b) => b.w < 56 || b.h < 56 || !b.in); return { done, stars: S.stars, el: el && box(el), bad, small, ids: a.ids }; }
      return { done, stars: S.stars, el: el && box(el), hold: a.hold, ids: a.ids };
    }, { g, wrong });
    if (s.done.length >= TOTAL[g] && !(g === 'yuzer-batar' && s.el)) { check(s.stars >= 1, `${tag}: no star`); break; }
    if (Date.now() - t0 > limit) { check(false, `${tag}: did not finish (${s.done}) at ${JSON.stringify(s.ids)}`); await page.screenshot({ path: path.join(OUT, `ortak-${g}-${w}-stuck.png`) }); break; }
    if (s.free) { await page.touchscreen.tap(s.free.x, s.free.y); await sleep(400); continue; }
    if (s.small && s.small.length) check(false, `${tag}: small or cut option ${JSON.stringify(s.small[0])}`);
    if (!s.el) { await sleep(60); if (++idle > 400) { check(false, `${tag}: nothing to do for 25 s`); await page.screenshot({ path: path.join(OUT, `ortak-${g}-${w}-stuck.png`) }); break; } continue; }
    idle = 0;
    if (s.el.w < 44 || s.el.h < 44) check(false, `${tag}: small target ${s.el.k} ${Math.round(s.el.w)}x${Math.round(s.el.h)}`);
    if (!s.el.hit) { await sleep(150); s.miss = 1; const again = await page.evaluate(() => { const a = window.__oyun.G.ask, el = a && a.answer(); if (!el) return true; const r = el.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (el.contains(t) || (el.classList.contains("cl") && !!t.closest(".cl"))); }); if (!again) check(false, `${tag}: covered target ${s.el.k} ${JSON.stringify(s.ids)}`); }
    if (shots < 40 && w !== 844) { shots++; if (shots % 4 === 1) await page.screenshot({ path: path.join(OUT, `ortak-${g}-${w}-${String(shots).padStart(2, '0')}.png`) }); }
    if (s.bad) { wrong = true; await page.touchscreen.tap(s.bad.x, s.bad.y); await sleep(350); check(await page.evaluate(() => !!document.querySelector('#tray .opt.tried') && !document.querySelector('#tray .opt.right')), `${tag}: a wrong tap was not answered gently`); continue; }
    if (s.hold) { await page.mouse.move(s.el.x, s.el.y); await page.mouse.down(); await page.waitForFunction(() => !(window.__oyun.G.ask && window.__oyun.G.ask.hold), null, { timeout: 15000 }).catch(() => check(false, `${tag}: holding does not finish`)); await page.mouse.up(); } else await page.touchscreen.tap(s.el.x, s.el.y);
    await sleep(110);
  }
  const p = await page.evaluate(() => JSON.parse(localStorage.getItem('ipek-ebeveyn-v1') || '{}'));
  check(p.oyun && p.oyun[g] && p.oyun[g].asama && p.oyun[g].asama.eniyi === TOTAL[g], `${tag}: the parents' page was not told`);
  console.log(`${tag}: ${Math.round((Date.now() - t0) / 1000)} s`);
  await ctx.close();
}
// Turkish opens by itself and is spoken with recordings; the device voice stays silent
async function voice(browser, base, g) {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, serviceWorkers: 'block' }), page = await ctx.newPage(), got = { kadin: 0, en: 0 };
  await ctx.addInitScript(() => { window.__tts = []; speechSynthesis.speak = (u) => window.__tts.push(u.text); });
  page.on('request', (q) => { const m = /\/audio\/(kadin|en)\/.*mp3$/.exec(q.url()); if (m) got[m[1]]++; });
  await page.goto(`${base}/${g}/`); await page.tap('#splash'); await sleep(1800);
  check(got.kadin > 0 && (g === 'ingilizce' ? got.en > 0 : got.en === 0), /* Koko answers in English */ `${g}: Turkish recordings are not played at the start (${JSON.stringify(got)})`);
  await page.tap('[data-lang="en"]'); await sleep(1500); check(got.en > 0, `${g}: English recordings are not played after switching`);
  check(!(await page.evaluate(() => window.__tts.length)), `${g}: the device voice was used`);
  await ctx.close();
}
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
  await Promise.all(GAMES.map(async (g) => { if (!process.argv.includes('--play')) await voice(browser, base, g); for (const s of SIZES) await play(browser, base, g, s); }));
  await browser.close(); srv.close();
  if (fails.length) { console.log('FAILED:\n- ' + fails.join('\n- ')); process.exit(1); }
  console.log('Shared-engine games: all tests passed');
})().catch((e) => { console.error(e); process.exit(1); });
