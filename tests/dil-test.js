// Language switch test: when a game is switched from English to Turkish in the middle of play,
// the running English clip stops and no English sentence is read afterwards (not by a clip, not by the device voice).
// node dil-test.js [game ...]      ROOT=<folder> tests another copy of the site
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.env.ROOT || path.join(__dirname, '..'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg', '.js': 'text/javascript' };
const all = fs.readdirSync(ROOT).filter(d => fs.existsSync(path.join(ROOT, d, 'index.html')) && (d === 'saklambac' || (fs.existsSync(path.join(ROOT, d, 'audio/manifest.json')) && JSON.parse(fs.readFileSync(path.join(ROOT, d, 'audio/manifest.json'))).en)));
const games = process.argv.slice(2).length ? process.argv.slice(2) : all;
const fails = [];

// remembers which clip files are sounding and what the device voice is asked to read
function spy() {
  window.__tts = []; window.__on = new Map(); let n = 0;
  const vs = [{ name: 'Yelda', lang: 'tr-TR', localService: true, voiceURI: 'y' }, { name: 'Samantha', lang: 'en-US', default: true, localService: true, voiceURI: 's' }];
  Object.defineProperty(speechSynthesis, 'getVoices', { value: () => vs });
  speechSynthesis.speak = u => { window.__tts.push(u.text); setTimeout(() => u.onend && u.onend(), 600); };
  window.SpeechSynthesisUtterance = function (t) { return { text: String(t) }; };
  const url = new WeakMap(), ab = Response.prototype.arrayBuffer;
  Response.prototype.arrayBuffer = async function () { const b = await ab.call(this); url.set(b, this.url); return b; };
  const dec = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function (b, ok, no) { const u = url.get(b); return dec.call(this, b, x => { if (u) url.set(x, u); ok && ok(x); }, no).then(x => { if (u) url.set(x, u); return x; }); };
  const P = AudioBufferSourceNode.prototype, start = P.start, stop = AudioScheduledSourceNode.prototype.stop;
  P.start = function (...a) { const u = this.buffer && url.get(this.buffer); if (u) { const k = ++n; this.__k = k; window.__on.set(k, u); this.addEventListener('ended', () => window.__on.delete(k)); } return start.apply(this, a); };
  P.stop = function (...a) { window.__on.delete(this.__k); return stop.apply(this, a); };
  const play = HTMLMediaElement.prototype.play; window.__media = new Set();
  HTMLMediaElement.prototype.play = function () { window.__media.add(this); return play.call(this); };
  window.__playing = () => [...window.__on.values(), ...[...window.__media].filter(m => !m.paused && !m.ended).map(m => m.src)];
  window.__sounding = () => window.__playing().filter(u => /\/audio\/en\//.test(u));
}
const setLang = (p, l) => p.evaluate(l => {
  const b = document.querySelector(`[data-lang="${l}"]`) ; if (b) { b.click(); return true; }
  const t = document.querySelector('#lang,#language'); if (t) { if (document.documentElement.lang !== l) t.click(); return true; }
  if (window.setLang) { window.setLang(l); return true; } return false;
}, l);
// presses the k-th visible game button
const press = (p, k) => p.evaluate(k => {
  const els = [...document.querySelectorAll('button,[role=button],.sta,.st')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && !e.disabled && !e.closest('a') && !/lang|sound|ses|mute|parent|reset|home|map|back|menu/i.test(e.id + ' ' + e.className) && !e.closest('.lang'); });
  const e = els[k % Math.max(1, els.length)]; if (!e) return;
  const r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 };
  for (const t of ['pointerdown', 'pointerup']) e.dispatchEvent(new PointerEvent(t, o)); e.click();
}, k);

(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader'] });
  for (const g of games) {
    const mf = path.join(ROOT, g === 'saklambac' ? 'sayi-treni' : g, 'audio/manifest.json'), m = JSON.parse(fs.readFileSync(mf));
    const english = t => m.en && m.en[t] !== undefined && m.clips[t] === undefined;
    const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true }); await ctx.addInitScript(spy);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.route('**/cdnjs.cloudflare.com/**', r => r.fulfill({ path: ROOT + '/cesnigir/three.min.js', contentType: 'text/javascript' }));
    await p.goto(`http://127.0.0.1:${srv.address().port}/${g}/`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1200);
    await setLang(p, 'en');
    let heard = 0, turkish = 0; const bad = new Set();
    for (let round = 0; round < 4; round++) {
      // play a little in English: press something, wait until a sentence is being said
      for (let i = 0; i < 4; i++) {
        await press(p, round * 5 + i * 3);
        await p.waitForTimeout(350);
      }
      for (let i = 0; i < 20 && !(await p.evaluate(() => window.__sounding().length)); i++) await p.waitForTimeout(150);
      heard += await p.evaluate(() => window.__sounding().length);
      await p.evaluate(() => { window.__tts.length = 0; });
      if (!await setLang(p, 'tr')) { fails.push(g + ': no language button'); break; }
      for (let i = 0; i < 14; i++) {
        await p.waitForTimeout(500);
        if (i === 7 || i === 9) await press(p, round * 5 + i); // and keep playing in Turkish
        const s = await p.evaluate(() => ({ on: window.__sounding(), tts: window.__tts.slice(), tr: window.__playing().length - window.__sounding().length }));
        turkish += s.tr;
        s.on.forEach(u => bad.add('clip ' + u.split('/').slice(-2).join('/'))); s.tts.filter(english).forEach(t => bad.add('device voice "' + t + '"'));
      }
      await setLang(p, 'en'); await p.waitForTimeout(400);
    }
    if (!heard) fails.push(g + ': nothing was said in English, the switch was not tested');
    if (!turkish) fails.push(g + ': no Turkish clip was heard after the switch');
    if (bad.size) fails.push(`${g}: English after switching to Turkish: ${[...bad].slice(0, 4).join(' | ')}`);
    if (errs.length) fails.push(g + ': ' + errs[0]);
    console.log(g, 'heard', heard, 'turkish', turkish, 'bad', bad.size); await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'OK'); process.exit(fails.length ? 1 : 0);
})();
