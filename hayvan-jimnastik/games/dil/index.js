// 1. aşama örnek sahnesi: tek hayvan (tavşan) ve örnek cümleler. Kabuğu, ses sistemini ve hayvan pozlarını gösterir.
// 2. aşamada bu dosyanın yerini gerçek "Kim Bu?" oyunu alacak (aynı sözleşme: mount / unmount).
let view = null, stageEl = null, onTap = null;

export default {
  async mount(ctx, stage) {
    stageEl = stage;
    const a = ctx.content.animal('tavsan');
    ctx.audio.preload([a.lines.meet, a.lines.move, a.lines.balance, a.lines.syllable, 'aferin_1', 'aferin_2', 'aferin_3', 'aferin_4', 'aferin_5']);
    view = new ctx.AnimalView(a, { base: ctx.base, placeholder: ctx.content.isPlaceholder(a.images.idle) });
    stage.appendChild(view.el);
    ctx.audio.say(a.lines.meet, { instruction: true });
    let taps = 0;
    onTap = async (e) => {
      e.preventDefault();
      taps += 1;
      view.el.classList.add('tapped');                // görünür cevap hemen (100 ms sınırının çok altında)
      setTimeout(() => view && view.el.classList.remove('tapped'), 200);
      const step = (taps - 1) % 3;
      if (step === 0) {
        view.perform(a.move, 'happy');
        ctx.audio.sfx(a.sound);                        // gerçek kayıt yoksa sessizce geçer
        ctx.audio.say(a.lines.move);
        ctx.audio.queueSay('aferin');
      } else if (step === 1) {
        view.perform('balancing', 'happy');
        ctx.audio.say(a.lines.balance);
      } else {
        view.perform('thinking', 'idle');
        ctx.audio.say(a.lines.syllable);
      }
      ctx.roundDone({ firstTry: true, mistakes: 0 });
    };
    view.el.addEventListener('pointerdown', onTap);
  },
  unmount() {
    if (view) { view.el.removeEventListener('pointerdown', onTap); view.destroy(); }
    view = null; stageEl = null;
  },
};
