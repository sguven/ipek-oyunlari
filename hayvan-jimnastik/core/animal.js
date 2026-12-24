// Hayvan görünümü: her poz ayrı bir görsel (idle, happy, thinking, jumping, balancing, isteğe bağlı blink).
// Canlılık CSS ile: nefes alma, göz kırpma, zıplarken ezilip uzama. "Daha az hareket" ayarında hepsi sakinleşir.
const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export class AnimalView {
  constructor(animal, { base = '', placeholder = false } = {}) {
    this.animal = animal;
    this.base = base;
    this.el = document.createElement('div');
    this.el.className = 'animal';
    this.el.dataset.animal = animal.id;
    this.el.innerHTML = '<div class="shadow"></div><div class="body"><img alt="" draggable="false"></div>';
    if (placeholder) this.el.classList.add('is-placeholder');
    this.img = this.el.querySelector('img');
    this.body = this.el.querySelector('.body');
    this.pose = null;
    this.setPose('idle');
    this.blinkTimer = null;
    this.startBlinking();
  }
  src(pose) { const f = this.animal.images[pose] || this.animal.images.idle; return this.base + f; }
  setPose(pose) {
    this.pose = pose;
    this.el.dataset.pose = pose;
    this.img.src = this.src(pose);
  }
  startBlinking() {
    if (!this.animal.images.blink) return;
    const tick = () => {
      this.blinkTimer = setTimeout(() => {
        if (this.pose === 'idle' && !reduced()) {
          this.img.src = this.src('blink');
          setTimeout(() => { if (this.pose === 'idle') this.img.src = this.src('idle'); }, 150);
        }
        tick();
      }, 2800 + Math.random() * 3200);
    };
    tick();
  }
  // bir hareketi oynatır ve bitince 'then' pozunda kalır
  perform(move, then = 'happy') {
    const dur = reduced() ? 500 : ({ jumping: 950, balancing: 1600, happy: 700, thinking: 1200, spin: 1100 }[move] || 900);
    this.el.classList.remove('do-jumping', 'do-balancing', 'do-happy', 'do-thinking', 'do-spin');
    void this.el.offsetWidth;   // animasyonu yeniden başlat
    this.setPose(move === 'spin' ? 'happy' : move);   // dönüş için ayrı görsel yok: mutlu poz döner
    this.el.classList.add('do-' + move);
    clearTimeout(this.moveTimer);
    return new Promise((res) => {
      this.moveTimer = setTimeout(() => { this.el.classList.remove('do-' + move); this.setPose(then); res(); }, dur);
    });
  }
  destroy() { clearTimeout(this.blinkTimer); clearTimeout(this.moveTimer); this.el.remove(); }
}
