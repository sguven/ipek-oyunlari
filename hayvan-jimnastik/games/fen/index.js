// Oyun 2: FEN, "Kim Nerede Yaşar, Ne Yer?" (doğa bilgisi).
// Ortadaki hayvan kartı doğru eve ya da yiyeceğe sürüklenir. Sürüklemek zorunlu değil: hayvan hep seçili durur,
// hedefe dokunmak da yeter (dokun, sonra dokun da çalışır). Doğru eşleşmeden sonra anlatıcı kaynağı FACTS.md'de olan
// kısa, şaşırtıcı bir bilgi söyler. Yanlışta ceza yok: dokunulan yerin adı söylenir, sonra ipucu basamakları gelir.
import { makeFenRound } from './rounds.js';

let state = null;

export default {
  async mount(ctx, stage) {
    const { audio, content, base } = ctx;
    const token = state = { alive: true, timers: [] };
    const fen = await fetch(base + 'content/fen.json').then((r) => r.json());
    if (state !== token) return;              // bu arada oyundan çıkıldı
    const animals = Object.fromEntries(content.animals.animals.map((a) => [a.id, a]));
    const things = Object.fromEntries([...fen.places, ...fen.foods].map((p) => [p.id, p]));
    const root = document.createElement('div');
    root.className = 'fen';
    root.innerHTML = '<div class="targets"></div><div class="mover-home"><button class="mover selected" aria-label=""></button></div><div class="hero"></div>';
    stage.appendChild(root);
    const box = root.querySelector('.targets'), mover = root.querySelector('.mover'), hero = root.querySelector('.hero');
    const S = state = { round: null, mistakes: 0, busy: false, alive: true, last: null, hero: null, timers: [], fen, mealIntro: false, audio };
    window.__hj && (window.__hj.fen = S);

    for (const p of Object.values(things)) { const im = new Image(); im.src = base + p.image; }
    audio.preload(['fen_giris', 'fen_yemek']);

    const ask = (queue) => { const r = S.round; if (r) (queue ? audio.queueSay : audio.say).call(audio, r.lines.ask, { instruction: true }); };
    audio.replayFn = () => ask(false);
    const later = (fn, ms) => { const t = setTimeout(() => S.alive && fn(), ms); S.timers.push(t); };

    function newRound() {
      if (!S.alive) return;
      const r = makeFenRound(ctx.level.level, fen, { last: S.last });
      S.round = r; S.mistakes = 0; S.busy = false; S.last = r.animal;
      audio.preload([r.lines.ask, r.lines.right, r.lines.fact, ...r.options.map((id) => things[id].line)]);
      if (S.hero) { S.hero.destroy(); S.hero = null; } hero.innerHTML = '';
      root.classList.remove('done');
      const a = animals[r.animal];
      mover.dataset.animal = a.id; mover.setAttribute('aria-label', a.name);
      mover.innerHTML = `<img src="${base + a.images.idle}" alt="" draggable="false">`;
      mover.style.transform = ''; off = [0, 0]; mover.classList.remove('flying');
      box.className = 'targets n' + r.options.length + (r.kind === 'meal' ? ' food' : '');
      box.innerHTML = '';
      for (const id of r.options) {
        const p = things[id];
        const b = document.createElement('button');
        b.className = 'target'; b.dataset.target = id; b.setAttribute('aria-label', p.name);
        b.innerHTML = `<img src="${base + p.image}" alt="" draggable="false">`;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); drop(id); });
        box.appendChild(b);
      }
      if (r.kind === 'meal' && !S.mealIntro) { S.mealIntro = true; audio.queueSay('fen_yemek'); }
      ask(true);
    }

    // Sürükleme: kart parmağı izler; bırakıldığı yere en yakın hedef, kartın yarısı kadar pay ile kabul edilir.
    let drag = null, off = [0, 0];
    mover.addEventListener('pointerdown', (e) => {
      if (S.busy) return;
      e.preventDefault();
      try { mover.setPointerCapture(e.pointerId); } catch (err) { /* sentetik dokunuş */ }
      drag = { x: e.clientX, y: e.clientY, moved: false };
      mover.classList.add('pressed');
    });
    mover.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 8) drag.moved = true;
      off = [dx, dy]; mover.style.transform = `translate(${dx}px, ${dy}px) scale(1.05)`;
      const t = targetAt(e.clientX, e.clientY);
      for (const b of box.children) b.classList.toggle('over', b === t);
    });
    const end = (e) => {
      if (!drag) return;
      const d = drag; drag = null;
      mover.classList.remove('pressed');
      for (const b of box.children) b.classList.remove('over');
      const t = d.moved ? targetAt(e.clientX, e.clientY) : null;
      if (t) drop(t.dataset.target);
      else { mover.style.transform = ''; off = [0, 0]; }
    };
    mover.addEventListener('pointerup', end);
    mover.addEventListener('pointercancel', end);

    function targetAt(x, y) {
      let best = null, bd = Infinity;
      for (const b of box.children) {
        const r = b.getBoundingClientRect();
        const pad = r.width * 0.5;
        if (x < r.left - pad || x > r.right + pad || y < r.top - pad || y > r.bottom + pad) continue;
        const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
        if (d < bd) { bd = d; best = b; }
      }
      return best;
    }

    function drop(id) {
      if (S.busy || !S.round) return;
      const r = S.round, btn = box.querySelector(`[data-target="${id}"]`);
      btn.classList.add('pressed'); setTimeout(() => btn.classList.remove('pressed'), 160);   // hemen görünen cevap
      if (id === r.target) return correct(btn);
      S.mistakes += 1;
      mover.style.transform = ''; off = [0, 0];
      btn.classList.remove('wiggle'); void btn.offsetWidth; btn.classList.add('wiggle');
      const step = ctx.adaptive.hintStep(S.mistakes);
      const right = box.querySelector(`[data-target="${r.target}"]`);
      audio.say(things[id].line);
      if (step === 'retry') audio.queueSay('tekrar');
      else if (step === 'clue') { right.classList.add('clue'); audio.queueSay('ipucu'); }
      else {
        right.classList.remove('clue'); right.classList.add('demo');
        for (const b of box.children) if (b !== right) b.classList.add('dim');
        audio.queueSay('goster');
      }
      ask(true);
    }

    async function correct(btn) {
      const r = S.round, a = animals[r.animal];
      S.busy = true;
      // kart hedefin üstüne uçar
      const m = mover.getBoundingClientRect(), t = btn.getBoundingClientRect();
      mover.classList.add('flying');
      const [ox, oy] = mover.style.transform ? off : [0, 0];
      mover.style.transform = `translate(${t.left + t.width / 2 - (m.left + m.width / 2) + ox}px, ${t.top + t.height / 2 - (m.top + m.height / 2) + oy}px) scale(.55)`;
      btn.classList.remove('clue', 'demo'); btn.classList.add('got');
      for (const b of box.children) if (b !== btn) b.classList.add('dim');
      audio.say(r.lines.right);
      audio.queueSay(r.lines.fact);
      later(() => {
        root.classList.add('done');
        const view = S.hero = new ctx.AnimalView(a, { base, placeholder: content.isPlaceholder(a.images.idle) });
        hero.appendChild(view.el);
        view.perform(a.move, 'happy');
      }, 450);
      const res = ctx.roundDone({ firstTry: S.mistakes === 0, mistakes: S.mistakes });
      if (res.ended) return;
      await audio.idle();
      later(newRound, 500);
    }

    audio.say('fen_giris');
    later(newRound, 50);
  },
  unmount() {
    if (!state) return;
    state.alive = false;
    state.timers.forEach(clearTimeout);
    if (state.hero) state.hero.destroy();
    if (state.audio) state.audio.replayFn = null;
    if (window.__hj) window.__hj.fen = null;
    state = null;
  },
};
