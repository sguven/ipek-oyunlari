// "Tüm oyunlar" düğmesi testi (tools/oyunlar-dugmesi.js ile eklenen düğme).
// Her oyunda: düğme açılışta görünür, eski küçük bağlantı gizli, tek dokunuş sitenin ana sayfasına götürür.
// Çalıştırma: cd tests && node oyunlar-dugmesi-test.js   (CHROMIUM_PATH ile başka bir Chromium verilebilir)
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const GAMES = ['agac', 'sayi-treni', 'veteriner', 'minik-kasif', 'unicorn', 'cesnigir', 'araba', 'evcilik', 'kukla',
  'zeka', 'boyama', 'kelebek', 'yardim', 'direksiyon', 'orkestra', 'bahce', 'hava', 'yuzer-batar', 'duygular', 'ingilizce'];
// saklambaç: düğme yalnızca oyun içinde (açılışta kendi ev düğmesi var)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ttf': 'font/ttf', '.webmanifest': 'application/json' };
const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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

async function game(browser, base, g, vp) {
  const tag = `${g} ${vp.width}x${vp.height}`;
  const ctx = await browser.newContext({ viewport: vp, hasTouch: true, isMobile: vp.width < 900 });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  const url = `${base}/${g}/`;
  await page.goto(url); await sleep(1200);
  const info = await page.evaluate(() => {
    const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
    const btns = [...document.querySelectorAll('.ipek-oyunlar')].filter(vis);
    const r = btns[0] && btns[0].getBoundingClientRect();
    return { n: btns.length, r: r && { x: r.x, y: r.y, w: r.width, h: r.height }, old: [...document.querySelectorAll('#gamesLink')].filter(vis).length, href: btns[0] && btns[0].getAttribute('href') };
  });
  check(info.n === 1, `${tag}: görünen tüm oyunlar düğmesi sayısı ${info.n}`);
  check(info.old === 0, `${tag}: eski küçük "Games" bağlantısı hâlâ görünüyor`);
  if (info.r) {
    check(info.r.w >= 40 && info.r.h >= 40, `${tag}: düğme küçük ${Math.round(info.r.w)}x${Math.round(info.r.h)}`);
    check(info.r.x >= 0 && info.r.y >= 0 && info.r.x + info.r.w <= vp.width + 1 && info.r.y + info.r.h <= vp.height + 1, `${tag}: düğme ekranın dışında`);
    check(info.href === '../', `${tag}: düğme ana sayfaya gitmiyor (${info.href})`);
    // sayfadan ayrılırken çıkan hatalar (ör. araba: bulutta three.js CDN'i yok) bu testin konusu değil
    errs.forEach((e) => fails.push(`${tag}: sayfa hatası ${e}`)); errs.length = 0; page.removeAllListeners('pageerror');
    // tek dokunuş ana sayfaya götürür
    // açılışta düğmenin üstünü örten bir pencere varsa (Çeşnigir'in başlangıç kartı, bulutta 3D'si yüklenemeyen araba)
    // dokunuş olayları doğrudan düğmeye verilir
    const covered = await page.evaluate(({ x, y }) => !document.elementFromPoint(x, y).closest('.ipek-oyunlar'), { x: info.r.x + info.r.w / 2, y: info.r.y + info.r.h / 2 });
    const touch = covered
      ? page.evaluate(() => { const b = [...document.querySelectorAll('.ipek-oyunlar')].find((e) => e.getBoundingClientRect().width > 0);
          for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'touch' })); })
      : page.touchscreen.tap(info.r.x + info.r.w / 2, info.r.y + info.r.h / 2);
    if (covered && !['cesnigir', 'araba'].includes(g)) fails.push(`${tag}: düğmenin üstünü başka bir şey örtüyor`);
    await Promise.all([page.waitForURL(base + '/', { timeout: 5000 }).catch(() => fails.push(`${tag}: dokununca ana sayfaya gitmedi`)), touch]);
  } else errs.forEach((e) => fails.push(`${tag}: sayfa hatası ${e}`));
  await ctx.close();
}

(async () => {
  const srv = await serve(), base = 'http://localhost:' + srv.address().port;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
  for (const vp of [{ width: 1180, height: 820 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) for (const g of GAMES) await game(browser, base, g, vp);
  await browser.close(); srv.close();
  if (fails.length) { console.log('BAŞARISIZ:\n- ' + fails.join('\n- ')); process.exit(1); }
  console.log('Tüm oyunlar düğmesi: bütün testler geçti');
})().catch((e) => { console.error(e); process.exit(1); });
