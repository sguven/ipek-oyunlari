// Oyun 1: DİL, "Kim Bu?" (kelime, dinleme, ilk hece farkındalığı).
// Bir yönerge duyulur, hayvan kartlarından biri seçilir. Doğru seçimde hayvan bir jimnastik hareketi yapar ve
// anlatıcı adını bir cümlede kullanır. Yanlışta hiç ceza yok: dokunulan hayvanın adı söylenir ve yeniden sorulur;
// 2. yanlışta doğru kart parlar, 3. yanlışta gösterilir ve çocuk dokunarak tamamlar.
import { makeRound } from './rounds.js';

let state = null;

export default {
  async mount(ctx, stage) {
    const { audio, content, base } = ctx;
    const animals = content.animals.animals.filter((a) => a.lines && a.lines.name);   // Fen'in yeni hayvanları Dil'e girmez
    const byId = Object.fromEntries(animals.map((a) => [a.id, a]));
    const soundOk = (a) => !!a.sound && !content.isPlaceholder(a.sound) && (content.assetByFile.get(a.sound) || {}).status === 'final';
    const root = document.createElement('div');
    root.className = 'dil';
    root.innerHTML = '<div class="choices"></div><div class="hero"></div>';
    stage.appendChild(root);
    const box = root.querySelector('.choices'), hero = root.querySelector('.hero');
    const S = state = { round: null, mistakes: 0, busy: false, alive: true, last: null, hero: null, timers: [] };
    window.__hj && (window.__hj.dil = S);

    // ön yükleme: kart görselleri ve ortak cümleler
    for (const a of animals) { const im = new Image(); im.src = base + a.images.idle; }
    audio.preload(['dil_giris', 'dinle_1', 'dinle_2', 'dinle_3', 'dinle_4']);

    const playPrompt = async (queue = false) => {
      const r = S.round; if (!r) return;
      const speak = (id) => (queue ? audio.queueSay(id, { instruction: true }) : audio.say(id, { instruction: true }));
      if (r.kind === 'sound') {
        await speak('dinle');
        if (S.round === r && S.alive) await audio.sfx(byId[r.target].sound);
      } else {
        await speak(r.prompt[0]);
      }
    };
    audio.replayFn = () => playPrompt(false);
    S.audio = audio;

    const later = (fn, ms) => { const t = setTimeout(() => S.alive && fn(), ms); S.timers.push(t); };

    function newRound() {
      if (!S.alive) return;
      const lv = ctx.level.level;
      const r = makeRound(lv, animals, { soundOk, last: S.last });
      S.round = r; S.mistakes = 0; S.busy = false; S.last = r.target;
      for (const a of r.prompt) if (a !== 'dinle') audio.preload([a]);
      audio.preload(Object.values(byId[r.target].lines).concat(r.options.map((id) => byId[id].lines.wrong)));
      hero.innerHTML = ''; if (S.hero) { S.hero.destroy(); S.hero = null; }
      box.className = 'choices n' + r.options.length;
      box.innerHTML = '';
      for (const id of r.options) {
        const a = byId[id];
        const b = document.createElement('button');
        b.className = 'choice';
        b.dataset.animal = id;
        b.setAttribute('aria-label', a.name);
        b.innerHTML = `<img src="${base + a.images.idle}" alt="" draggable="false">`;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); pick(b, id); });
        box.appendChild(b);
      }
      playPrompt(S.first !== false); S.first = false;
    }

    function pick(btn, id) {
      if (S.busy || !S.round) return;
      btn.classList.add('pressed'); setTimeout(() => btn.classList.remove('pressed'), 160);   // hemen görünen cevap
      const r = S.round;
      if (id === r.target) return correct(btn);
      // yanlış: ceza yok, adını söyle ve yeniden sor
      S.mistakes += 1;
      btn.classList.remove('wiggle'); void btn.offsetWidth; btn.classList.add('wiggle');
      const step = ctx.adaptive.hintStep(S.mistakes);
      const right = box.querySelector(`[data-animal="${r.target}"]`);
      audio.say(byId[id].lines.wrong);
      if (step === 'retry') {
        audio.queueSay('tekrar');
      } else if (step === 'clue') {
        right.classList.add('clue');
        audio.queueSay('ipucu');
      } else {
        right.classList.remove('clue'); right.classList.add('demo');
        for (const c of box.querySelectorAll('.choice')) if (c !== right) c.classList.add('dim');
        audio.queueSay('goster');
      }
      if (r.kind === 'sound') audio.idle().then(() => { if (S.round === r && !S.busy && S.alive) audio.sfx(byId[r.target].sound); });
      else audio.queueSay(r.prompt[0], { instruction: true });
    }

    async function correct(btn) {
      const r = S.round, a = byId[r.target];
      S.busy = true;
      box.classList.add('away');
      const view = S.hero = new ctx.AnimalView(a, { base, placeholder: content.isPlaceholder(a.images.idle) });
      hero.appendChild(view.el);
      view.perform(a.move, 'happy');
      if (r.kind === 'syllable' && a.lines.firstSyllable) { audio.say(a.lines.firstSyllable); audio.queueSay(a.lines.move); }
      else audio.say(a.lines.move);
      if (Math.random() < 0.5 || S.mistakes === 0) audio.queueSay('aferin');
      const res = ctx.roundDone({ firstTry: S.mistakes === 0, mistakes: S.mistakes });
      if (res.ended) return;
      await audio.idle();
      later(newRound, 500);
    }

    audio.say('dil_giris');
    later(newRound, 50);
  },
  unmount() {
    if (!state) return;
    state.alive = false;
    state.timers.forEach(clearTimeout);
    if (state.hero) state.hero.destroy();
    if (state.audio) state.audio.replayFn = null;
    if (window.__hj) window.__hj.dil = null;
    state = null;
  },
};
