// Oyun 4: YARATICILIK, "Gösterimi Hazırla" (kendini ifade etme, hikâye kurma).
// Doğru ya da yanlış yok, puan yok. Çocuk sırayla hayvan, kıyafet, sahne ve müzik seçer, sonra 3-5 hareketi resimli
// zaman çizelgesine dizer. Gösteri perde, ışık ve alkışla oynar; tekrar izlenebilir, düzenlenebilir. Gösteriler yalnızca
// bu cihazda saklanır. Sonunda anlatıcı tek bir açık uçlu soru sorar; çocuğun sesi kaydedilmez.

const SVG = {
  back: '<path d="M38 12 L18 32 L38 52" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
  play: '<path d="M22 14 L52 32 L22 50 Z" fill="currentColor"/>',
  again: '<path d="M48 22a20 20 0 1 0 4 16" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M50 8 V24 H34" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  edit: '<path d="M14 50 L18 38 L42 14 L50 22 L26 46 Z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/><path d="M14 50 H50" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  plus: '<path d="M32 12 V52 M12 32 H52" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>',
};
const icon = (k) => `<svg viewBox="0 0 64 64" aria-hidden="true">${SVG[k]}</svg>`;

let state = null;
const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const STEPS = ['animal', 'outfit', 'stage', 'music', 'moves'];
const STEP_LINE = { animal: 'yar_hayvan', outfit: 'yar_kiyafet', stage: 'yar_sahne', music: 'yar_muzik', moves: 'yar_hareket' };

export default {
  async mount(ctx, stage) {
    const { audio, content, base, store } = ctx;
    const token = state = { alive: true, timers: [] };
    const data = await fetch(base + 'content/yaraticilik.json').then((r) => r.json());
    if (state !== token) return;
    const animals = Object.fromEntries(content.animals.animals.map((a) => [a.id, a]));
    const by = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
    const outfits = by(data.outfits), stages = by(data.stages), music = by(data.music), moves = by(data.moves);
    const salonMusic = audio.musicUrl || 'assets/music/salon.mp3';
    const root = document.createElement('div');
    root.className = 'yar';
    root.innerHTML = `<div class="yar-bg"></div><div class="yar-body"></div><button class="tool back" aria-label="geri" hidden>${icon('back')}</button>`;
    stage.appendChild(root);
    const bg = root.querySelector('.yar-bg'), body = root.querySelector('.yar-body'), back = root.querySelector('.back');
    const S = state = { alive: true, timers: [], audio, step: null, show: null, playing: false, plays: 0, view: null, data };
    window.__hj && (window.__hj.yar = S);
    if (!Array.isArray(store.data.shows)) store.data.shows = [];

    const later = (fn, ms) => { const t = setTimeout(() => S.alive && fn(), ms); S.timers.push(t); };
    const wait = (ms) => new Promise((res) => later(res, ms));
    const say = (id, queue) => (queue ? audio.queueSay(id, { instruction: true }) : audio.say(id, { instruction: true }));
    audio.replayFn = () => { if (S.step) say(STEP_LINE[S.step] || 'yar_giris'); };
    audio.preload(['yar_giris', ...Object.values(STEP_LINE), 'yar_oynat', 'yar_perde']);
    for (const f of [...data.outfits.map((o) => o.card), ...data.stages.map((s) => s.image), ...data.music.map((m) => m.card)]) { const im = new Image(); im.src = base + f; }

    const card = (kind, id, img, label, onPick) => {
      const b = document.createElement('button');
      b.className = 'choice yar-card'; b.dataset.kind = kind; b.dataset.id = id; b.setAttribute('aria-label', label);
      b.innerHTML = `<img src="${base + img}" alt="" draggable="false">`;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('pressed'); setTimeout(() => b.classList.remove('pressed'), 160); onPick(b); });
      return b;
    };
    const setBg = (sid) => { bg.style.backgroundImage = sid ? `url("${base + stages[sid].image}")` : ''; };

    // --- başlangıç: yeni gösteri ya da kayıtlı son 3 gösteri ---
    function home() {
      S.step = 'home'; S.show = null; back.hidden = true; setBg(null);
      body.innerHTML = '<div class="choices yar-home"></div>';
      const box = body.firstChild;
      const nb = document.createElement('button');
      nb.className = 'choice yar-card yar-new'; nb.dataset.id = 'new'; nb.setAttribute('aria-label', 'yeni gösteri');
      nb.innerHTML = `<span class="ic">${icon('plus')}</span>`;
      nb.addEventListener('pointerdown', (e) => { e.preventDefault(); S.show = { id: 'g' + Date.now(), moves: [] }; go('animal'); });
      box.appendChild(nb);
      for (const sh of store.data.shows.slice(-3).reverse()) {
        const a = animals[sh.animal];
        const b = card('saved', sh.id, a.images.happy || a.images.idle, 'kayıtlı gösteri', () => { S.show = JSON.parse(JSON.stringify(sh)); play(); });
        b.style.backgroundImage = `url("${base + stages[sh.stage].image}")`; b.classList.add('saved');
        box.appendChild(b);
      }
    }

    function go(step) {
      S.step = step; back.hidden = false;
      const sh = S.show;
      setBg(step === 'animal' || step === 'outfit' ? null : sh.stage);
      body.innerHTML = '';
      if (step === 'moves') return timeline();
      const box = document.createElement('div');
      box.className = 'choices n4';
      const pick = (key, next) => (b) => { sh[key] = b.dataset.id; for (const x of box.children) x.classList.toggle('chosen', x === b); later(() => go(next), reduced() ? 50 : 260); };
      if (step === 'animal') for (const x of data.animals) { const a = animals[x.id]; box.appendChild(card('animal', x.id, a.images.idle, a.name, pick('animal', 'outfit'))); }
      if (step === 'outfit') for (const o of data.outfits) box.appendChild(card('outfit', o.id, o.card, o.name, pick('outfit', 'stage')));
      if (step === 'stage') for (const s of data.stages) box.appendChild(card('stage', s.id, s.image, s.name, pick('stage', 'music')));
      if (step === 'music') for (const m of data.music) {
        // ilk dokunuş müziği dinletir, ikinci dokunuş seçer (seçili kart yeniden dokununca ilerler)
        box.appendChild(card('music', m.id, m.card, m.name, (b) => {
          if (b.classList.contains('listening')) { audio.playMusic(salonMusic); return pick('music', 'moves')(b); }
          for (const x of box.children) x.classList.toggle('listening', x === b);
          audio.playMusic(m.file);
        }));
      }
      if (sh[{ animal: 'animal', outfit: 'outfit', stage: 'stage', music: 'music' }[step]]) {
        const c = box.querySelector(`[data-id="${sh[step]}"]`); c && c.classList.add('chosen');
      }
      body.appendChild(box);
      say(STEP_LINE[step], S.queueNext); S.queueNext = false;
    }

    back.addEventListener('pointerdown', (e) => {
      e.preventDefault(); if (S.playing) return;
      if (S.step === 'music') audio.playMusic(salonMusic);
      const i = STEPS.indexOf(S.step);
      if (i <= 0) home(); else go(STEPS[i - 1]);
    });

    // --- resimli zaman çizelgesi: hareket kartına dokun ya da sürükle; dolu kareye dokununca hareket çıkar ---
    function timeline() {
      const sh = S.show, a = animals[sh.animal];
      body.innerHTML = `<div class="tl-row"><div class="timeline"></div><button class="play-btn" aria-label="oynat" hidden>${icon('play')}</button></div><div class="choices moves"></div>`;
      const tl = body.querySelector('.timeline'), playBtn = body.querySelector('.play-btn'), box = body.querySelector('.moves');
      const poseImg = (mid) => a.images[moves[mid].pose === 'spin' ? 'happy' : moves[mid].pose] || a.images.idle;
      const draw = () => {
        tl.innerHTML = '';
        for (let i = 0; i < data.maxMoves; i++) {
          const s = document.createElement('div');
          s.className = 'tl-slot' + (i >= data.minMoves ? ' extra' : ''); s.dataset.i = i;
          const mid = sh.moves[i];
          if (mid) { s.dataset.move = mid; s.innerHTML = `<img src="${base + poseImg(mid)}" alt="" draggable="false"><span class="mv mv-${mid}"></span>`; }
          s.addEventListener('pointerdown', (e) => { e.preventDefault(); if (sh.moves[i]) { sh.moves.splice(i, 1); draw(); } });
          tl.appendChild(s);
        }
        const ready = sh.moves.length >= data.minMoves;
        if (ready && playBtn.hidden && !S.toldPlay) { S.toldPlay = true; say('yar_oynat'); }
        playBtn.hidden = !ready;
      };
      const add = (mid) => { if (sh.moves.length >= data.maxMoves) return; sh.moves.push(mid); draw(); };
      for (const m of data.moves) {
        const b = card('move', m.id, poseImg(m.id), m.id, () => {});
        b.insertAdjacentHTML('beforeend', `<span class="mv mv-${m.id}"></span>`);
        dragOrTap(b, () => add(m.id), (x, y) => { const r = tl.getBoundingClientRect(); if (x > r.left - 40 && x < r.right + 40 && y > r.top - 60 && y < r.bottom + 60) add(m.id); });
        box.appendChild(b);
      }
      playBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); if (sh.moves.length >= data.minMoves) play(); });
      draw();
      say('yar_hareket');
    }
    function dragOrTap(b, onTap, onDrop) {
      let d = null;
      b.addEventListener('pointerdown', (e) => { try { b.setPointerCapture(e.pointerId); } catch (err) { /* sentetik dokunuş */ } d = { x: e.clientX, y: e.clientY, moved: false }; });
      b.addEventListener('pointermove', (e) => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 8) d.moved = true; if (d.moved) b.style.transform = `translate(${dx}px, ${dy}px)`; });
      const end = (e) => { if (!d) return; const dd = d; d = null; b.style.transform = ''; if (dd.moved) onDrop(e.clientX, e.clientY); else onTap(); };
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
    }

    // --- gösteri: perde açılır, müzik, sırayla hareketler, perde kapanır, alkış, tek açık uçlu soru ---
    async function play() {
      const sh = S.show, a = animals[sh.animal], o = outfits[sh.outfit];
      S.playing = true; S.step = 'show'; back.hidden = true;
      save(sh);
      setBg(sh.stage);
      body.innerHTML = '<div class="theatre"><div class="spot"></div><div class="performer"></div><div class="curtain left"></div><div class="curtain right"></div><div class="mini-tl"></div></div>';
      const th = body.querySelector('.theatre'), perf = th.querySelector('.performer'), mini = th.querySelector('.mini-tl');
      th.style.setProperty('--curtain', `url("${base}assets/scenes/perde.webp")`);
      const v = S.view = new ctx.AnimalView(a, { base, placeholder: content.isPlaceholder(a.images.idle) });
      perf.appendChild(v.el);
      if (o) {
        const anc = { ...o.anchor, ...((data.animals.find((x) => x.id === a.id) || {}).anchors || {})[o.id] };
        const im = document.createElement('img');
        im.className = 'outfit'; im.src = base + o.image; im.alt = ''; im.draggable = false;
        Object.assign(im.style, { left: anc.x + '%', top: anc.y + '%', width: anc.w + '%' });
        v.el.appendChild(im);
      }
      for (const mid of sh.moves) mini.insertAdjacentHTML('beforeend', `<span class="mini" data-move="${mid}"><img src="${base + (a.images[moves[mid].pose === 'spin' ? 'happy' : moves[mid].pose] || a.images.idle)}" alt=""></span>`);
      audio.say('yar_perde');
      await wait(60);
      th.classList.add('open', 'lit');
      audio.playMusic(music[sh.music].file);
      await wait(reduced() ? 300 : 1300);
      for (let i = 0; i < sh.moves.length; i++) {
        if (!S.alive) return;
        mini.children[i].classList.add('now');
        await v.perform(moves[sh.moves[i]].pose, 'idle');
        await wait(reduced() ? 100 : 250);
        mini.children[i].classList.remove('now'); mini.children[i].classList.add('done');
      }
      if (!S.alive) return;
      v.setPose('happy');
      th.classList.remove('open');
      await wait(reduced() ? 200 : 1000);
      audio.playMusic(salonMusic);
      audio.sfx('assets/sounds/alkis.mp3');
      th.classList.remove('lit');
      await wait(900);
      if (!S.alive) return;
      const q = data.animals.find((x) => x.id === a.id).question;
      audio.queueSay(q);
      S.playing = false; S.plays += 1;
      after();
      const res = ctx.roundDone({ firstTry: true, mistakes: 0 });   // puan yok: yalnızca oturum süresi için
      if (res && res.ended) return;
    }

    function after() {
      const box = document.createElement('div');
      box.className = 'choices after';
      const btn = (id, label, fn) => { const b = document.createElement('button'); b.className = 'choice yar-card act act-' + id; b.dataset.id = id; b.setAttribute('aria-label', label); b.innerHTML = `<span class="ic">${icon({ again: 'again', edit: 'edit', new: 'plus' }[id])}</span>`;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); }); box.appendChild(b); };
      btn('again', 'tekrar izle', () => play());
      btn('edit', 'düzenle', () => { if (S.view) { S.view.destroy(); S.view = null; } go('moves'); });
      btn('new', 'yeni gösteri', () => { if (S.view) { S.view.destroy(); S.view = null; } home(); });
      body.appendChild(box);
    }

    function save(sh) {
      const list = store.data.shows.filter((x) => x.id !== sh.id);
      list.push({ id: sh.id, animal: sh.animal, outfit: sh.outfit, stage: sh.stage, music: sh.music, moves: [...sh.moves], at: Date.now() });
      store.data.shows = list.slice(-data.maxSaved);
      store.save();
    }

    audio.say('yar_giris');
    if (store.data.shows.length) home();
    else { S.queueNext = true; S.show = { id: 'g' + Date.now(), moves: [] }; go('animal'); }
  },
  unmount() {
    if (!state) return;
    state.alive = false;
    state.timers.forEach(clearTimeout);
    if (state.view) state.view.destroy();
    if (state.audio) { state.audio.replayFn = null; if (state.playing || state.step === 'music') state.audio.playMusic('assets/music/salon.mp3'); }
    if (window.__hj) window.__hj.yar = null;
    state = null;
  },
};
