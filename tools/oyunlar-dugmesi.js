// Her oyuna "Tüm oyunlar" düğmesini (sitenin ana sayfasına dönüş) aynı biçimde ekler.
// Kullanım: node tools/oyunlar-dugmesi.js   (tekrar çalıştırmak güvenli: işaretli bloğu yeniler)
//
// Düğme: yazısız, renkli dört kareli yuvarlak düğme; tek dokunuşla sitenin ana sayfasına gider.
// (İlk sürümdeki "1 sn basılı tut" iPhone/iPad'de çalışmıyor gibi göründü: kaldırıldı, 2026-12-24.)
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
  // ortak motorlu oyunlar (ortak/motor.js başlığı kendisi kurar)
  orkestra: { replace: ['#gamesLink'], cls: 'round' },
  bahce: { replace: ['#gamesLink'], cls: 'round' },
  hava: { replace: ['#gamesLink'], cls: 'round' },
  'yuzer-batar': { replace: ['#gamesLink'], cls: 'round' },
  duygular: { replace: ['#gamesLink'], cls: 'round' },
  ingilizce: { replace: ['#gamesLink'], cls: 'round' },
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
.ipek-oyunlar:active{transform:scale(.92)}
[hidden]+.ipek-oyunlar[data-io-after]{display:none!important}
${cfg.css || ''}
</style>
<script>
(function () {
  var C = ${conf};
  var SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="21" height="21" rx="6" fill="#e8735a"/><rect x="35" y="8" width="21" height="21" rx="6" fill="#f2b84b"/><rect x="8" y="35" width="21" height="21" rx="6" fill="#5fae7a"/><rect x="35" y="35" width="21" height="21" rx="6" fill="#5b8fd6"/></svg>';
  var going = false;
  function go(a) { if (going) return; going = true; location.href = a.href; setTimeout(function () { going = false; }, 1500); }
  function make(kind) {
    var a = document.createElement('a');
    a.href = '../'; a.className = (C.cls ? C.cls + ' ' : '') + 'ipek-oyunlar'; a.draggable = false;
    a.setAttribute('aria-label', 'Tüm oyunlar / All games');
    a.setAttribute('data-io-' + kind, '');
    a.innerHTML = SVG;
    // Tek dokunuş yeter. Oyunun kendi dokunma dinleyicileri düğmeyi yutmasın diye olaylar burada durdurulur;
    // bazı oyunlar touchstart'ı engellediği için iPhone/iPad'de click gelmeyebilir: pointerup'ta da gidilir.
    var downId = null;
    a.addEventListener('pointerdown', function (e) { e.stopPropagation(); downId = e.pointerId; });
    a.addEventListener('pointerup', function (e) {
      e.stopPropagation();
      if (e.pointerType !== 'mouse' && downId === e.pointerId) { e.preventDefault(); go(a); }
      downId = null;
    });
    a.addEventListener('pointercancel', function () { downId = null; });
    a.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });
    a.addEventListener('touchend', function (e) { e.stopPropagation(); });
    a.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); go(a); });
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
