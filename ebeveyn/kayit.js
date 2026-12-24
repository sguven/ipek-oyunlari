// Ortak süre ve aşama kaydı: her oyunun <head> bölümünde tek satırla yüklenir:
//   <script src="../ebeveyn/kayit.js" defer></script>      (node tools/ebeveyn-kayit.js bu satırı ekler)
// Oyunun adı klasöründen bulunur. Yalnızca bu cihazdaki localStorage'a yazar; hiçbir yere veri göndermez.
// Süre: sayfa görünürken ve son dokunuştan bu yana en çok 90 saniye geçmişken sayılır (açık unutulan tablet sayılmaz).
// Aşama: panel, oyunların kendi kayıtlarını okur (ebeveyn/oyunlar.js). İlerlemesini kaydetmeyen ya da yeni bir oyun
//   window.ipekKayit?.asama(biten, toplam)   ile bildirebilir.
(function () {
  'use strict';
  if (window.ipekKayit) return;
  var KEY = 'ipek-ebeveyn-v1', TICK = 5000, IDLE = 90000, NEW_VISIT = 5 * 60000, KEEP_DAYS = 120;
  var parts = location.pathname.replace(/[^/]*$/, '').split('/').filter(Boolean);
  var game = parts[parts.length - 1] || '';
  if (!/^[a-z0-9-]+$/.test(game)) return;

  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var dayKey = function (d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };

  function read() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* bozuk kayıt: baştan */ }
    if (!o || typeof o !== 'object') o = {};
    if (!o.gun || typeof o.gun !== 'object') o.gun = {};       // gun['2026-12-24'][oyun] = saniye
    if (!o.oyun || typeof o.oyun !== 'object') o.oyun = {};    // oyun[ad] = { sn, giris, ilk, son, baslik, asama }
    return o;
  }
  function change(fn) {
    try {
      var o = read(), g = o.oyun[game] || (o.oyun[game] = { sn: 0, giris: 0 });
      fn(g, o);
      localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) { /* özel gezinme ya da dolu depo: oyun etkilenmez */ }
  }

  var last = Date.now(), touched = Date.now(), pending = 0;
  function count() {                       // son bakıştan bu yana geçen süreyi ekler
    var now = Date.now(), dt = now - last;
    last = now;
    // uyku ya da askıya alma büyük bir boşluk bırakır: en çok iki tik sayılır
    if (dt > 0 && now - touched <= IDLE) pending += Math.min(dt, 2 * TICK);
  }
  function flush() {
    if (pending < 1000) return;
    var sec = Math.round(pending / 1000); pending = 0;
    change(function (g, o) {
      var now = Date.now(), k = dayKey(new Date(now));
      if (!g.son || now - g.son > NEW_VISIT) g.giris = (g.giris || 0) + 1;
      if (!g.ilk) g.ilk = now;
      g.son = now; g.sn = (g.sn || 0) + sec; g.baslik = document.title;
      var day = o.gun[k] || (o.gun[k] = {}); day[game] = (day[game] || 0) + sec;
      var days = Object.keys(o.gun).sort();
      while (days.length > KEEP_DAYS) delete o.gun[days.shift()];
    });
  }
  function leave() { count(); flush(); }
  function back() { last = touched = Date.now(); }

  ['pointerdown', 'pointermove', 'touchstart', 'keydown'].forEach(function (t) {
    window.addEventListener(t, function () {
      var now = Date.now();
      if (now - touched > IDLE) last = now;   // aradan sonra ilk dokunuş: boşluk sayılmaz
      touched = now;
    }, { capture: true, passive: true });
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) leave(); else back(); });
  window.addEventListener('pagehide', function () { if (!document.hidden) leave(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) back(); });
  setInterval(function () { if (!document.hidden) { count(); flush(); } }, TICK);

  window.ipekKayit = {
    // biten/toplam: ör. asama(3, 9). Panelde en son ve en iyi değer görünür.
    asama: function (biten, toplam) {
      biten = Math.max(0, +biten || 0); toplam = Math.max(0, +toplam || 0);
      change(function (g) {
        var eski = g.asama || {};
        g.asama = { son: biten, eniyi: Math.max(biten, eski.eniyi || 0), toplam: toplam };
        g.baslik = document.title;
      });
    }
  };
})();
