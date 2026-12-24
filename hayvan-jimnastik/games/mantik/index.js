// Oyun 3: MANTIK, "Minderleri Diz" (ayırma, boy sırası, örüntü, plan).
// Minderler alttaki tepside. Bir mindere dokunup sonra yerine dokunmak ya da sürüklemek ikisi de çalışır.
// Pist tamamlanınca bir hayvan minderlerin üstünde yürür ve hareketini yapar. Sıra yanlışsa yanlış minderin önünde
// durur, düşünür ve yeniden denemeye çağırır; hiçbir zaman düşmez ya da canı yanmaz.
import { makeMantikRound, firstWrong } from './rounds.js';

let state = null;
const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default {
  async mount(ctx, stage) {
    const { audio, content, base, store } = ctx;
    const token = state = { alive: true, timers: [] };
    const data = await fetch(base + 'content/mantik.json').then((r) => r.json());
    if (state !== token) return;
    const mats = Object.fromEntries(data.mats.map((m) => [m.id, m]));
    const animals = Object.fromEntries(content.animals.animals.map((a) => [a.id, a]));
    const root = document.createElement('div');
    root.className = 'mantik';
    root.innerHTML = '<div class="area"></div><div class="tray"></div><div class="hero"></div>';
    stage.appendChild(root);
    const area = root.querySelector('.area'), tray = root.querySelector('.tray'), hero = root.querySelector('.hero');
    const S = state = { round: null, mistakes: 0, busy: false, alive: true, last: null, sel: null, placed: [], timers: [], audio, data, view: null, perfIndex: 0 };
    window.__hj && (window.__hj.mantik = S);
    const game = store.game('mantik');

    for (const m of data.mats) { const im = new Image(); im.src = base + m.image; }
    audio.preload(['mantik_giris', 'renk_giris', 'boy_giris', 'oruntu_giris']);

    const intro = { sort: 'renk_giris', size: 'boy_giris', pattern: 'oruntu_giris' };
    const ask = (queue) => { const r = S.round; if (r) (queue ? audio.queueSay : audio.say).call(audio, intro[r.kind], { instruction: true }); };
    audio.replayFn = () => ask(false);
    const later = (fn, ms) => { const t = setTimeout(() => S.alive && fn(), ms); S.timers.push(t); };
    const wait = (ms) => new Promise((res) => later(res, ms));

    const matEl = (item, cls = 'mat') => {
      const m = mats[item.mat];
      const b = document.createElement('button');
      b.className = cls; b.dataset.key = item.key; b.dataset.mat = item.mat;
      if (item.size != null) { b.dataset.size = item.size; b.style.setProperty('--k', data.sizes[item.size]); }
      b.style.setProperty('--c', m.colour);
      b.setAttribute('aria-label', m.name);
      b.innerHTML = `<img src="${base + m.image}" alt="" draggable="false">`;
      return b;
    };
    const items = () => [...tray.querySelectorAll('.mat')];
    const targets = () => [...area.querySelectorAll('.bin, .slot:not(.fixed)')];
    const select = (key) => { S.sel = key; for (const b of items()) b.classList.toggle('selected', b.dataset.key === key); };
    const selectFirst = () => { const f = items().find((b) => !b.classList.contains('dim')) || items()[0]; select(f ? f.dataset.key : null); };
    const clearHints = () => { for (const e of root.querySelectorAll('.clue, .demo, .dim')) e.classList.remove('clue', 'demo', 'dim'); };

    function newRound() {
      if (!S.alive) return;
      const r = makeMantikRound(ctx.level.level, data, { abWins: game.abWins || 0, last: S.last });
      S.round = r; S.mistakes = 0; S.busy = false; S.last = r.sig; S.placed = [];
      audio.preload([intro[r.kind], ...data.mats.map((m) => m.line), 'pist_hazir_1', 'sasirdi_1']);
      if (S.view) { S.view.destroy(); S.view = null; } hero.innerHTML = '';
      root.classList.remove('done');
      root.dataset.kind = r.kind;
      area.innerHTML = ''; tray.innerHTML = '';
      if (r.kind === 'sort') {
        for (const id of r.bins) {
          const bin = document.createElement('button');
          bin.className = 'bin'; bin.dataset.mat = id; bin.style.setProperty('--c', mats[id].colour);
          bin.setAttribute('aria-label', mats[id].name);
          bin.innerHTML = `<span class="sign"><img src="${base + mats[id].image}" alt="" draggable="false"></span><span class="stack"></span>`;
          bin.addEventListener('pointerdown', (e) => { e.preventDefault(); if (S.sel) place(S.sel, bin); });
          area.appendChild(bin);
        }
      } else {
        const n = r.kind === 'size' ? 3 : r.shown.length + 1;
        const track = document.createElement('div');
        track.className = 'track n' + n;
        for (let i = 0; i < n; i++) {
          const s = document.createElement('div');
          s.className = 'slot'; s.dataset.i = i;
          if (r.kind === 'pattern' && i < r.shown.length) { s.classList.add('fixed'); s.appendChild(matEl({ key: 'f' + i, mat: r.shown[i] }, 'mat placed')); }
          else s.addEventListener('pointerdown', (e) => { e.preventDefault(); onSlot(s); });
          track.appendChild(s);
        }
        area.appendChild(track);
      }
      for (const it of r.items) { const b = matEl(it); attach(b); tray.appendChild(b); }
      if (r.kind === 'sort') selectFirst(); else select(null);
      ask(!S.first); S.first = true;
    }

    // dokunma ve sürükleme: kısa dokunuş seçer (boy ve örüntüde hemen yerine koyar), sürükleyip bırakmak hedefe koyar
    function attach(b) {
      let d = null;
      b.addEventListener('pointerdown', (e) => {
        if (S.busy || b.classList.contains('dim')) return;
        e.preventDefault();
        try { b.setPointerCapture(e.pointerId); } catch (err) { /* sentetik dokunuş */ }
        d = { x: e.clientX, y: e.clientY, moved: false };
        b.classList.add('pressed');   // hemen görünen cevap
      });
      b.addEventListener('pointermove', (e) => {
        if (!d) return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (Math.hypot(dx, dy) > 8) d.moved = true;
        if (d.moved) { b.style.transform = `translate(${dx}px, ${dy}px)`; b.classList.add('dragging'); }
        const t = targetAt(e.clientX, e.clientY);
        for (const x of targets()) x.classList.toggle('over', x === t);
      });
      const end = (e) => {
        if (!d) return;
        const dd = d; d = null;
        b.classList.remove('pressed', 'dragging'); b.style.transform = '';
        for (const x of targets()) x.classList.remove('over');
        if (!b.isConnected) return;
        if (dd.moved) { const t = targetAt(e.clientX, e.clientY); if (t) place(b.dataset.key, t); return; }
        if (S.round.kind === 'sort') select(b.dataset.key);
        else place(b.dataset.key, null);
      };
      b.addEventListener('pointerup', end);
      b.addEventListener('pointercancel', end);
    }
    function targetAt(x, y) {
      let best = null, bd = Infinity;
      for (const t of targets()) {
        const r = t.getBoundingClientRect(), pad = Math.min(r.width, r.height) * 0.4;
        if (x < r.left - pad || x > r.right + pad || y < r.top - pad || y > r.bottom + pad) continue;
        const dist = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
        if (dist < bd) { bd = dist; best = t; }
      }
      return best;
    }
    // yerleştirilmiş bir mindere dokununca tepsiye geri döner (boy sırasında)
    function onSlot(slot) {
      if (S.busy) return;
      const m = slot.querySelector('.mat');
      if (m && S.round.kind === 'size') { unplace(+slot.dataset.i); return; }
      if (!m && S.sel) place(S.sel, slot);
    }
    function unplace(i) {
      const key = S.placed[i]; if (!key) return;
      const slot = area.querySelector(`.slot[data-i="${i}"]`), b = slot.querySelector('.mat');
      S.placed[i] = null; b.classList.remove('placed'); tray.appendChild(b);
    }

    function place(key, target) {
      if (S.busy || !S.round) return;
      const r = S.round, b = tray.querySelector(`.mat[data-key="${key}"]`);
      if (!b) return;
      if (r.kind === 'sort') {
        if (!target || !target.classList.contains('bin')) return;
        target.classList.add('pressed'); setTimeout(() => target.classList.remove('pressed'), 160);
        if (b.dataset.mat === target.dataset.mat) {
          clearHints();
          b.classList.remove('selected'); b.classList.add('placed');
          const clone = b.cloneNode(true); clone.disabled = true; target.querySelector('.stack').appendChild(clone); b.remove();
          if (!items().length) return success();
          selectFirst();
          return;
        }
        S.mistakes += 1;
        b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle');
        audio.say(mats[b.dataset.mat].line);
        const right = area.querySelector(`.bin[data-mat="${b.dataset.mat}"]`);
        hint(right, () => { for (const x of area.querySelectorAll('.bin')) if (x !== right) x.classList.add('dim'); }, 'tekrar');
        ask(true);
        return;
      }
      // boy ve örüntü: hedef verilmediyse ilk boş yer
      const slots = [...area.querySelectorAll('.slot:not(.fixed)')];
      let slot = target && target.classList.contains('slot') && !target.querySelector('.mat') ? target : slots.find((s) => !s.querySelector('.mat'));
      if (!slot) return;
      clearHintsKeepDemo();
      b.classList.remove('selected', 'wiggle'); b.classList.add('placed');
      slot.appendChild(b);
      S.placed[+slot.dataset.i] = key;
      if (slots.every((s) => s.querySelector('.mat'))) check();
    }
    // gösterimde seçilen doğru minder yerine konunca soluklaştırma kalkar
    function clearHintsKeepDemo() { for (const e of root.querySelectorAll('.clue, .demo, .dim')) e.classList.remove('clue', 'demo', 'dim'); }

    // ipucu basamakları: 1. nazik tekrar, 2. doğru olan parlar, 3. gösterim (diğerleri soluk, çocuk dokunarak bitirir)
    function hint(right, dimOthers, firstLine) {
      const step = ctx.adaptive.hintStep(S.mistakes);
      if (step === 'retry') audio.queueSay(firstLine);
      else if (step === 'clue') { right && right.classList.add('clue'); audio.queueSay('ipucu'); }
      else { if (right) { right.classList.remove('clue'); right.classList.add('demo'); } dimOthers(); audio.queueSay('goster'); }
    }

    function performerFor() {
      const p = data.performers[S.perfIndex++ % data.performers.length];
      return { ...p, a: animals[p.animal] };
    }
    function walker() {
      if (S.view) return S.view;
      const p = S.perf = performerFor();
      const v = S.view = new ctx.AnimalView(p.a, { base, placeholder: content.isPlaceholder(p.a.images.idle) });
      v.el.classList.add('walker');
      area.appendChild(v.el);
      moveTo(-1, true);
      return v;
    }
    // hayvanı i. minderin üstüne götürür (-1: pistin başı)
    function moveTo(i, now) {
      const slots = [...area.querySelectorAll('.slot')], a = area.getBoundingClientRect();
      let x;
      if (i < 0) { const r0 = slots[0].getBoundingClientRect(); x = r0.left - a.left - r0.width * 0.4; }
      else { const r = slots[i].getBoundingClientRect(); x = r.left - a.left + r.width / 2; }
      const tr = area.querySelector('.track').getBoundingClientRect();
      S.view.el.style.bottom = (a.bottom - tr.top - tr.height * 0.25) + 'px';
      S.view.el.style.transition = now || reduced() ? 'none' : 'left .38s ease-in-out';
      S.view.el.style.left = x + 'px';
    }
    async function walk(upTo) {
      const v = walker(); v.setPose('jumping');
      for (let i = 0; i <= upTo; i++) { moveTo(i); await wait(reduced() ? 60 : 420); if (!S.alive) return; }
      v.setPose('idle');
    }

    async function check() {
      const r = S.round;
      S.busy = true;
      const answer = r.kind === 'size' ? r.answer : [...r.shown.map((_, i) => 'f' + i), 'c' + r.answer];
      const placed = r.kind === 'size' ? S.placed : [...r.shown.map((_, i) => 'f' + i), S.placed[r.shown.length]];
      const wrong = firstWrong(placed, answer);
      if (wrong < 0) return success(true);
      // durur, düşünür, yeniden denemeye çağırır
      await walk(wrong - 1);
      if (!S.alive) return;
      S.view.perform('thinking', 'thinking');
      const slot = area.querySelector(`.slot[data-i="${wrong}"]`);
      slot.classList.add('puzzled'); later(() => slot.classList.remove('puzzled'), 1200);
      S.mistakes += 1;
      audio.say('sasirdi');
      await wait(reduced() ? 200 : 900);
      if (!S.alive) return;
      for (let i = answer.length - 1; i >= wrong; i--) if (S.placed[i] && S.placed[i] !== answer[i]) unplace(i);
      if (r.kind === 'size') for (let i = answer.length - 1; i >= wrong; i--) if (S.placed[i]) unplace(i);
      S.view.setPose('idle'); moveTo(-1);
      const need = answer[wrong];
      const right = tray.querySelector(`.mat[data-key="${need}"]`);
      const step = ctx.adaptive.hintStep(S.mistakes);
      if (step === 'clue') { right && right.classList.add('clue'); audio.queueSay('ipucu'); }
      else if (step === 'demo') { if (right) { right.classList.add('demo'); for (const x of items()) if (x !== right) x.classList.add('dim'); } audio.queueSay('goster'); }
      ask(true);
      S.busy = false;
    }

    async function success(onTrack) {
      const r = S.round;
      S.busy = true;
      clearHints();
      audio.say('pist_hazir');
      let p;
      if (onTrack) { await walk(area.querySelectorAll('.slot').length - 1); if (!S.alive) return; p = S.perf; S.view.perform(p.move, 'happy'); }
      else {
        p = S.perf = performerFor();
        root.classList.add('done');
        const v = S.view = new ctx.AnimalView(p.a, { base, placeholder: content.isPlaceholder(p.a.images.idle) });
        hero.appendChild(v.el); v.perform(p.move, 'happy');
      }
      audio.queueSay(p.line);
      if (S.mistakes === 0 || Math.random() < 0.5) audio.queueSay('aferin');
      if (r.kind === 'pattern' && r.pattern === 'ab' && S.mistakes === 0) { game.abWins = (game.abWins || 0) + 1; store.save(); }
      const res = ctx.roundDone({ firstTry: S.mistakes === 0, mistakes: S.mistakes });
      if (res.ended) return;
      await audio.idle();
      later(newRound, 600);
    }

    audio.say('mantik_giris');
    later(newRound, 50);
  },
  unmount() {
    if (!state) return;
    state.alive = false;
    state.timers.forEach(clearTimeout);
    if (state.view) state.view.destroy();
    if (state.audio) state.audio.replayFn = null;
    if (window.__hj) window.__hj.mantik = null;
    state = null;
  },
};
