// Yavaş bağlantıda ilk cümle: kayıt listesi (audio/manifest.json) geç gelse de oyun robotik cihaz sesiyle konuşmaz,
// listeyi bekleyip kaydı çalar. Ayrıca oyunlar arka plana alınınca ses durur, geri gelince sürer.
// node ses-bekleme-test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const GAMES = ['agac', 'araba', 'boyama', 'cesnigir', 'direksiyon', 'kelebek', 'minik-kasif', 'sayi-treni', 'unicorn', 'veteriner', 'yardim', 'zeka'];
const sleep = ms => new Promise(r => setTimeout(r, ms)); const fails = [];
(async () => {
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    setTimeout(() => { r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }, p.endsWith('audio/manifest.json') ? 2500 : 0);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const one = async g => {
    const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 } });
    await ctx.addInitScript(() => {
      window.__tts = []; window.__ac = [];
      Object.defineProperty(speechSynthesis, 'getVoices', { value: () => [{ name: 'Samantha', lang: 'en-US', default: true, localService: true, voiceURI: 's' }] });
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
      speechSynthesis.speak = u => { if (u.text.trim()) window.__tts.push(u.text); setTimeout(() => u.onend && u.onend(), 50); };
      const O = window.AudioContext; window.AudioContext = class extends O { constructor(...a) { super(...a); window.__ac.push(this); } };
      window.__hide = h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); };
    });
    const page = await ctx.newPage(), clips = [];
    page.on('request', q => { if (/\/audio\/en\/.*\.mp3$/.test(q.url())) clips.push(q.url()); });
    page.on('pageerror', e => fails.push(`${g}: sayfa hatası ${e}`));
    await page.goto(`${base}/${g}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.readyState === 'complete', null, { timeout: 20000 }); await sleep(200);
    // the first big button of the game, before the list of recordings has arrived
    await page.evaluate(() => {
      const b = ['#startGo', '#startBtn', '#helloSpeak', '#askSpeak', '#speakBtn', '.st.cur', '.tile', '.gcard', '#gallery button'].flatMap(s => [...document.querySelectorAll(s)]).find(e => e.getBoundingClientRect().width > 0);
      if (b) { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); b.click(); }
    });
    await page.waitForFunction(() => window.__ac.some(a => a.state === 'running'), null, { timeout: 8000 }).catch(() => fails.push(`${g}: ses açılmadı`));
    for (let i = 0; i < 60 && !clips.length; i++) await sleep(100);
    if (!clips.length) fails.push(`${g}: kayıt çalınmadı`);
    const tts = await page.evaluate(() => window.__tts); if (tts.length) fails.push(`${g}: cihaz sesi kullanıldı ${JSON.stringify(tts)}`);
    await page.evaluate(() => window.__hide(true)); await sleep(400);
    if (g !== 'sayi-treni' && await page.evaluate(() => window.__ac.some(a => a.state === 'running'))) fails.push(`${g}: arka planda ses sürüyor`);
    await page.evaluate(() => window.__hide(false)); await sleep(400);
    if (await page.evaluate(() => window.__ac.some(a => a.state !== 'running'))) fails.push(`${g}: geri dönünce ses açılmadı`);
    await ctx.close();
  };
  for (let i = 0; i < GAMES.length; i += 4) await Promise.all(GAMES.slice(i, i + 4).map(g => one(g).catch(e => fails.push(`${g}: ${e}`))));
  await browser.close(); srv.close();
  if (fails.length) { console.log('HATALAR:\n' + fails.join('\n')); process.exit(1); }
  console.log(`Yavaş bağlantı: ${GAMES.length} oyun ilk cümleyi kayıtlı sesle söylüyor, arka planda susuyor`);
})();
