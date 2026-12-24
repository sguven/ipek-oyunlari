// Kabuk: açılış, kapılar, oyun modülünü gerektiğinde yükleme (lazy import), tekrar dinle, oturum sonu, ebeveyn alanı.
// Her oyun games/<id>/index.js içinde bağımsız bir modüldür ve şu sözleşmeye uyar:
//   export default { async mount(ctx, stageEl) {...}, unmount() {...} }
// ctx: { audio, store, content, session, base, AnimalView, adaptive, roundDone(result), progress }
import { AudioManager } from './audio.js';
import { Store } from './store.js';
import { Session } from './session.js';
import { loadContent, preloadImages } from './content.js';
import { AnimalView } from './animal.js';
import * as adaptive from './adaptive.js';
import { setupParent } from './parent.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const DEV = params.has('dev');
const base = new URL('../', import.meta.url).href;

const store = new Store();
const session = new Session(store.settings.sessionMinutes);
let content, audio, current = null, currentGame = null, ending = false;

const screens = ['start', 'home', 'play', 'end'];
function show(name) {
  for (const s of screens) $('#' + s).hidden = s !== name;
  $('#replayBtn').hidden = name === 'start';
  $('#homeBtn').hidden = name !== 'play';
  $('#gamesBtn').hidden = name === 'play';
  hook.screen = name;
}

// dokunuşa 100 ms içinde görünür cevap: basılı görünümü pointerdown'da hemen verilir
function press(el) { el.classList.add('pressed'); setTimeout(() => el.classList.remove('pressed'), 160); }

async function boot() {
  content = await loadContent(base);
  audio = new AudioManager({ base, lines: content.voice.lines, folder: content.voice.narrator.folder });
  audio.setVolume('master', store.settings.volume);
  audio.attachLifecycle();
  audio.on((type, data) => {
    if (type === 'voice') $('#replayBtn').classList.add('talking');
    if (type === 'voice-end' || type === 'voice-missing') $('#replayBtn').classList.toggle('talking', audio.speaking);
    if (DEV && (type === 'missing')) { const b = $('#devBadge'); b.hidden = false; b.textContent = 'Eksik: ' + [...audio.missing].map((u) => u.replace(base, '')).join(', '); }
  });
  hook.audio = audio; hook.content = content;
  renderDoors();
  // kapı görsellerini ve ortak satırları önceden yükle
  preloadImages(content.games.games.map((g) => base + g.door)).then((m) => { hook.missingImages.push(...m); });
  document.addEventListener('visibilitychange', () => (document.hidden ? session.pause() : session.resume()));
  setupParent({ button: $('#parentBtn'), root: $('#parentRoot'), store, audio, games: content.games.games, session,
    onChange: () => { audio.setVolume('master', store.settings.volume); } });
  $('#startBtn').addEventListener('pointerdown', start, { once: true });
  $('#replayBtn').addEventListener('pointerdown', (e) => { press(e.currentTarget); audio.replay(); });
  $('#homeBtn').addEventListener('pointerdown', (e) => { press(e.currentTarget); goHome(); });
  setupGamesBtn($('#gamesBtn'));
  $('#againBtn').addEventListener('pointerdown', (e) => { press(e.currentTarget); session.restart(); ending = false; goHome(); });
  hook.ready = true;
}

// Tüm oyunlar düğmesi: 1 sn basılı tutunca sitenin ana sayfasına gider (kazara çıkış olmasın).
// Kısa dokunuş yalnızca düğmeyi kıpırdatır. Klavyeyle (Enter) normal bağlantı gibi çalışır.
const GAMES_HOLD_MS = 1000;
function setupGamesBtn(btn) {
  const ring = btn.querySelector('.ring');
  let timer = null, raf = 0, t0 = 0;
  const setP = (p) => ring.style.setProperty('--p', p);
  const stop = () => { clearTimeout(timer); cancelAnimationFrame(raf); setP(0); const was = !!timer; timer = null; return was; };
  const nudge = () => { btn.classList.remove('nudge'); void btn.offsetWidth; btn.classList.add('nudge'); };
  const tick = () => { setP(Math.min(1, (performance.now() - t0) / GAMES_HOLD_MS)); raf = requestAnimationFrame(tick); };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault(); stop(); t0 = performance.now(); tick();
    timer = setTimeout(() => { stop(); hook.leaving = true; location.href = btn.href; }, GAMES_HOLD_MS);
  });
  btn.addEventListener('pointerup', () => { if (stop()) nudge(); });
  for (const ev of ['pointerleave', 'pointercancel']) btn.addEventListener(ev, stop);
  btn.addEventListener('animationend', () => btn.classList.remove('nudge'));
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  // fare/dokunuş tıklaması hemen götürmesin; klavye (detail 0) götürsün
  btn.addEventListener('click', (e) => { if (e.detail !== 0) e.preventDefault(); });
}

async function start(e) {
  press(e.currentTarget);
  await audio.unlock();
  audio.preload(['karsilama', 'kapi_sec', 'kapi_yakinda']);
  audio.playMusic('assets/music/salon.mp3');   // dosya yoksa sessizce geçer
  session.restart();
  show('home');
  audio.say('karsilama');
  audio.queueSay('kapi_sec', { instruction: true });
}

function renderDoors() {
  const box = $('#doors');
  box.innerHTML = '';
  for (const g of content.games.games) {
    const b = document.createElement('button');
    b.className = 'door' + (g.ready ? '' : ' soon');
    b.dataset.game = g.id;
    b.setAttribute('aria-label', g.title);
    b.innerHTML = `<img src="${base + g.door}" alt="">`;
    b.addEventListener('pointerdown', () => { press(b); openGame(g); });
    box.appendChild(b);
  }
}

async function openGame(g) {
  if (!g.ready) { audio.say('kapi_yakinda'); return; }
  if (current) return;
  const t0 = performance.now();
  const mod = (await import(base + g.module)).default;   // her oyun ilk açıldığında yüklenir
  hook.loadedModules.push(g.id);
  hook.lastLoadMs = performance.now() - t0;
  currentGame = g; current = mod;
  const stage = $('#stage');
  stage.innerHTML = '';
  show('play');
  const prog = store.game(g.id);
  const forced = store.settings.levels[g.id];
  const level = adaptive.createLevel({ level: forced || prog.level, history: prog.window });
  const ctx = {
    audio, store, content, session, base, AnimalView, adaptive, level, forced: !!forced,
    // oyun her turun sonunda çağırır: ilerlemeyi yazar, seviyeyi ayarlar, süre dolduysa vedalaşır
    roundDone(result) {
      prog.rounds += 1; if (result.firstTry) prog.firstTry += 1;
      let change = 0;
      if (!forced) { const r = adaptive.recordRound(ctx.level, result); ctx.level = r.state; change = r.change; prog.level = r.state.level; prog.window = r.state.window; }
      store.save();
      if (session.over) { finish(); return { change, ended: true }; }
      return { change, ended: false };
    },
  };
  hook.ctx = ctx;
  await mod.mount(ctx, stage);
}

function closeGame() {
  if (current) { try { current.unmount(); } catch (e) { console.error(e); } }
  current = null; currentGame = null;
  $('#stage').innerHTML = '';
}

function goHome() {
  closeGame();
  audio.stopVoice();
  show('home');
  audio.say('kapi_sec', { instruction: true });
}

// oturum sonu: açıkça biter, başka oyuna kendiliğinden geçmez
function finish() {
  if (ending) return; ending = true;
  setTimeout(async () => {
    await new Promise((r) => { if (!audio.speaking) r(); else { const off = audio.on((t) => { if (t === 'voice-end' && !audio.speaking) { off(); r(); } }); } });
    closeGame();
    show('end');
    const a = content.animals.animals[0];
    const view = new AnimalView(a, { base, placeholder: content.isPlaceholder(a.images.idle) });
    $('#endStage').innerHTML = ''; $('#endStage').appendChild(view.el);
    audio.say('bitis', { instruction: true });
    view.perform('jumping', 'happy');
    hook.ended = true;
  }, 400);
}

// testler ve geliştirme için küçük bir pencere (çocuğa görünmez)
const hook = window.__hj = { ready: false, screen: 'start', loadedModules: [], missingImages: [], store, session, finish, ended: false };

boot().catch((e) => { console.error(e); document.body.dataset.error = String(e); });

if ('serviceWorker' in navigator && (location.protocol === 'https:' || params.has('sw'))) {
  navigator.serviceWorker.register(base + 'sw.js').catch(() => {});
}
