// Her oyuna "Tüm oyunlar" düğmesini (sitenin ana sayfasına dönüş) aynı biçimde ekler.
// Kullanım: node tools/oyunlar-dugmesi.js   (tekrar çalıştırmak güvenli: işaretli bloğu yeniler)
//
// Düğme: yazısız, renkli dört kareli yuvarlak düğme. Kazara çıkılmasın diye 1 sn basılı tutulur
// (halka dolar), kısa dokunuşta yalnızca kıpırdar. Klavyeyle (Enter) normal bağlantı gibi çalışır.
//   after:   bu düğmelerin hemen yanına (oyun içi geri/ev düğmesi) bir kopya konur;
//            komşusu gizliyse ([hidden]) o da gizlenir.
//   replace: eski küçük "Oyunlar/Games" bağlantısı gizlenir, yerine bu düğme konur.
//   cls:     oyunun kendi yuvarlak düğme sınıfı (görünüş ve boyut oyunla aynı olsun diye).
//   css:     oyuna özel ek ayar.
// Hayvan Jimnastik Okulu kendi modül yapısında aynı düğmeyi taşır (core/app.js, #gamesBtn).
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

const GAMES = {
  agac:          { replace: ['#gamesLink'], cls: 'round', css: '.ipek-oyunlar{width:56px;height:56px}' },
  'sayi-treni':  { replace: ['#gamesLink'], cls: 'round', css: '.ipek-oyunlar{width:56px;height:56px}' },
  veteriner:     { replace: ['#gamesLink'], cls: 'round' },
  'minik-kasif': { replace: ['#gamesLink'], cls: 'round' },
  unicorn:       { replace: ['#gamesLink'], cls: 'round' },
  cesnigir:      { replace: ['#gamesLink'], cls: 'round' },
  araba:         { replace: ['#gamesLink'], cls: 'round' },
  evcilik:       { replace: ['#back'], cls: '', css: '.ipek-oyunlar{width:60px;height:60px;border-radius:50%;background:#fff;border:3px solid currentColor;box-shadow:0 4px 0 rgba(0,0,0,.18)}' },
  kukla:         { replace: ['#home'], cls: '', css: '.ipek-oyunlar{padding:0;width:56px;height:56px;border-radius:50%;background:#fff;border:3px solid currentColor;box-shadow:0 4px 0 rgba(0,0,0,.18)}' },
  zeka:          { replace: ['#gamesLink'], after: ['#backBtn'], cls: 'round' },
  boyama:        { replace: ['#gamesLink'], after: ['#backBtn'], cls: 'round' },
  kelebek:       { replace: ['#gamesLink'], after: ['#backBtn'], cls: 'round' },
  yardim:        { replace: ['#gamesLink'], after: ['#backBtn'], cls: 'round' },
  direksiyon:    { replace: ['#gamesLink'], after: ['#homeBtn'], cls: 'round white' },
  saklambac:     { after: ['#back'], cls: 'round', css: '#hud .ipek-oyunlar{pointer-events:auto;margin-right:auto}' },
};

const START = '<!-- oyunlar-dugmesi:basla (tools/oyunlar-dugmesi.js ile üretilir, elle değiştirmeyin) -->';
const END = '<!-- oyunlar-dugmesi:bitti -->';

function block(cfg) {
  const conf = JSON.stringify({ after: cfg.after || [], replace: cfg.replace || [], cls: cfg.cls || '' });
  return `${START}
<style>
.ipek-oyunlar{position:relative;display:grid;place-items:center;flex:none;text-decoration:none;color:inherit;touch-action:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.ipek-oyunlar svg{display:block!important;width:62%!important;height:62%!important;max-width:34px!important;max-height:34px!important;margin:0!important}
.round.ipek-oyunlar,.ipek-oyunlar{background:#fff}
.ipek-oyunlar .io-ring{position:absolute;inset:-8px;border-radius:50%;pointer-events:none;background:conic-gradient(rgba(91,143,214,.9) calc(var(--p,0)*360deg),transparent 0);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 7px),#000 calc(100% - 6px));mask:radial-gradient(farthest-side,transparent calc(100% - 7px),#000 calc(100% - 6px))}
.ipek-oyunlar.io-nudge{animation:ioNudge .45s ease-in-out 2}
@keyframes ioNudge{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
@media (prefers-reduced-motion:reduce){.ipek-oyunlar.io-nudge{animation:none}}
[hidden]+.ipek-oyunlar[data-io-after]{display:none!important}
${cfg.css || ''}
</style>
<script>
(function () {
  var C = ${conf}, HOLD = 1000;
  var SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="21" height="21" rx="6" fill="#e8735a"/><rect x="35" y="8" width="21" height="21" rx="6" fill="#f2b84b"/><rect x="8" y="35" width="21" height="21" rx="6" fill="#5fae7a"/><rect x="35" y="35" width="21" height="21" rx="6" fill="#5b8fd6"/></svg>';
  function make(kind) {
    var a = document.createElement('a');
    a.href = '../'; a.className = (C.cls ? C.cls + ' ' : '') + 'ipek-oyunlar'; a.draggable = false;
    a.setAttribute('aria-label', 'Tüm oyunlar / All games');
    a.setAttribute('data-io-' + kind, '');
    a.innerHTML = '<span class="io-ring"></span>' + SVG;
    var ring = a.firstChild, timer = null, raf = 0, t0 = 0;
    function setP(p) { ring.style.setProperty('--p', p); }
    function stop() { clearTimeout(timer); cancelAnimationFrame(raf); setP(0); var was = !!timer; timer = null; return was; }
    function tick() { setP(Math.min(1, (performance.now() - t0) / HOLD)); raf = requestAnimationFrame(tick); }
    a.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation(); stop(); t0 = performance.now(); tick();
      timer = setTimeout(function () { stop(); location.href = a.href; }, HOLD);
    });
    a.addEventListener('pointerup', function (e) {
      e.stopPropagation();
      if (stop()) { a.classList.remove('io-nudge'); void a.offsetWidth; a.classList.add('io-nudge'); }
    });
    a.addEventListener('pointerleave', stop); a.addEventListener('pointercancel', stop);
    a.addEventListener('animationend', function () { a.classList.remove('io-nudge'); });
    a.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    // fare/dokunuş tıklaması hemen götürmesin; klavye (detail 0) götürsün
    a.addEventListener('click', function (e) { e.stopPropagation(); if (e.detail !== 0) e.preventDefault(); });
    return a;
  }
  function init() {
    C.replace.forEach(function (s) { document.querySelectorAll(s).forEach(function (el) {
      el.parentNode.insertBefore(make('replace'), el); el.style.setProperty('display', 'none', 'important'); el.setAttribute('aria-hidden', 'true'); el.tabIndex = -1; }); });
    C.after.forEach(function (s) { document.querySelectorAll(s).forEach(function (el) {
      el.parentNode.insertBefore(make('after'), el.nextSibling); }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
</script>
${END}`;
}

for (const [game, cfg] of Object.entries(GAMES)) {
  const f = path.join(ROOT, game, 'index.html');
  let s = fs.readFileSync(f, 'utf8');
  const i = s.indexOf(START), j = s.indexOf(END);
  if (i >= 0 && j > i) s = s.slice(0, i) + s.slice(j + END.length).replace(/^\n/, '');
  const b = block(cfg) + '\n';
  const k = s.lastIndexOf('</body>');
  s = k >= 0 ? s.slice(0, k) + b + s.slice(k) : s.replace(/\s*$/, '\n') + b;
  fs.writeFileSync(f, s);
  console.log('tamam:', game);
}
