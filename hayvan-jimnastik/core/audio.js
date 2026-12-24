// Ses yöneticisi: tek AudioContext, üç kanal (konuşma, müzik, efekt).
// - Konuşma satırları asla üst üste binmez: yeni satır eskisini yumuşakça keser ya da kuyruğa girer.
// - Konuşma sürerken müzik yaklaşık %70 kısılır (DUCK = 0.3).
// - İlk dokunuşta ses açılır (iOS/Android kilidi), uygulama değiştirilip geri gelinince yeniden başlar.
// - Ses dosyası yoksa oyun durmaz: satır "eksik" listesine yazılır ve sessizce geçilir.
// Tarayıcının kendi konuşma sentezi hiç kullanılmaz; bütün sesler önceden kaydedilmiş dosyalardır.

export const DUCK = 0.3;

export class AudioManager {
  constructor({ base = '', lines = [], folder = 'audio/tr', fetcher } = {}) {
    this.base = base;
    this.folder = folder;
    this.fetcher = fetcher || ((u) => fetch(u));
    this.lines = new Map(lines.map((l) => [l.id, l]));
    this.groups = new Map();
    for (const l of lines) {
      if (!this.groups.has(l.group)) this.groups.set(l.group, []);
      this.groups.get(l.group).push(l.id);
    }
    this.lastOfGroup = new Map();
    this.buffers = new Map();
    this.missing = new Set();
    this.played = [];          // test ve ebeveyn bilgisi için: çalınan satır kimlikleri
    this.maxConcurrentVoice = 0;
    this.voiceNow = null;      // { id, src, done }
    this.queue = Promise.resolve();
    this.lastInstruction = null;
    this.ctx = null;
    this.volumes = { master: 0.9, music: 0.5, voice: 1, sfx: 0.8 };
    this.musicSrc = null;
    this.listeners = new Set();
  }

  // --- açılış ---------------------------------------------------------------------------------
  get unlocked() { return !!this.ctx && this.ctx.state === 'running'; }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC({ latencyHint: 'interactive' });
    const g = (v) => { const n = this.ctx.createGain(); n.gain.value = v; return n; };
    this.master = g(this.volumes.master); this.master.connect(this.ctx.destination);
    this.musicBus = g(this.volumes.music); this.musicBus.connect(this.master);
    this.duckNode = g(1); this.duckNode.connect(this.musicBus);
    this.voiceBus = g(this.volumes.voice); this.voiceBus.connect(this.master);
    this.sfxBus = g(this.volumes.sfx); this.sfxBus.connect(this.master);
    return this.ctx;
  }

  // ilk dokunuşta çağrılır: bağlamı açar ve iOS için kısa bir sessiz tampon çalar
  async unlock() {
    const ctx = this.ensureContext();
    try {
      const b = ctx.createBuffer(1, 1, 22050);
      const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
    } catch (e) { /* önemli değil */ }
    if (ctx.state !== 'running') { try { await ctx.resume(); } catch (e) { /* bir sonraki dokunuşta tekrar */ } }
    return this.unlocked;
  }

  // sayfa gizlenince sustur, geri gelince devam et; iOS "interrupted" durumunu da ilk dokunuşta onarır
  attachLifecycle(target = document) {
    const resume = () => { if (this.ctx && this.ctx.state !== 'running' && !document.hidden) this.ctx.resume().catch(() => {}); };
    target.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) { this.stopVoice(); this.ctx.suspend().catch(() => {}); } else resume();
    });
    window.addEventListener('pageshow', resume);
    window.addEventListener('focus', resume);
    window.addEventListener('pointerdown', resume, { capture: true, passive: true });
    // Dokunmatik ekranda tarayıcılar sesi yalnızca parmak kalkınca (pointerup/touchend/click) "kullanıcı hareketi" sayar.
    // iPad Safari ve Android Chrome'da ilk dokunuşta açılmayan bağlam burada açılır; uygulamadan dönünce de onarır.
    const kick = () => { if (this.ctx && this.ctx.state !== 'running' && !document.hidden) this.unlock(); };
    for (const ev of ['pointerup', 'touchend', 'click']) window.addEventListener(ev, kick, { capture: true, passive: true });
  }

  setVolume(kind, v) {
    this.volumes[kind] = v;
    const node = { master: this.master, music: this.musicBus, voice: this.voiceBus, sfx: this.sfxBus }[kind];
    if (node && this.ctx) node.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  }

  // --- dosyalar -------------------------------------------------------------------------------
  urlFor(id) { return `${this.base}${this.folder}/${id}.mp3`; }

  async loadUrl(url) {
    if (this.buffers.has(url)) return this.buffers.get(url);
    const p = (async () => {
      try {
        const r = await this.fetcher(url);
        if (!r.ok) throw new Error(r.status);
        const data = await r.arrayBuffer();
        const ctx = this.ensureContext();
        return await new Promise((res, rej) => ctx.decodeAudioData(data, res, rej));
      } catch (e) {
        this.missing.add(url);
        this.emit('missing', url);
        return null;
      }
    })();
    this.buffers.set(url, p);
    return p;
  }

  preload(ids) { return Promise.all(ids.map((id) => this.loadUrl(this.urlFor(id)))); }

  // aynı gruptan rastgele bir satır; bir önceki satırı hemen tekrar etmez
  pick(groupOrId, rnd = Math.random) {
    const ids = this.groups.get(groupOrId);
    if (!ids) return groupOrId;
    if (ids.length === 1) return ids[0];
    const last = this.lastOfGroup.get(groupOrId);
    const pool = ids.filter((i) => i !== last);
    const id = pool[Math.floor(rnd() * pool.length)];
    this.lastOfGroup.set(groupOrId, id);
    return id;
  }

  // --- konuşma --------------------------------------------------------------------------------
  // say(): o an konuşan satırı keser ve hemen konuşur (dokunuşa cevap). queue(): sırayla konuşur.
  // instruction: true ise "tekrar dinle" düğmesi bu satırı çalar.
  say(groupOrId, opts = {}) {
    this.stopVoice();
    this.queue = Promise.resolve();
    return this.queueSay(groupOrId, opts);
  }

  queueSay(groupOrId, opts = {}) {
    const id = this.pick(groupOrId);
    if (opts.instruction) this.lastInstruction = id;
    const gen = this.gen = (this.gen || 0) + 1;
    const run = this.queue.then(() => (gen < (this.cancelledBefore || 0) ? null : this.playVoice(id)));
    this.queue = run.catch(() => {});
    return run;
  }

  // bir oyun kendi yönergesini (ör. cümle + hayvan sesi) tekrar çaldırmak için replayFn verebilir
  replay() {
    if (this.replayFn) return this.replayFn();
    return this.lastInstruction ? this.say(this.lastInstruction) : Promise.resolve();
  }

  // konuşma kuyruğu boşalınca çözülür
  idle() { return this.queue.then(() => new Promise((r) => { if (!this.voiceNow) r(); else { const off = this.on((t) => { if ((t === 'voice-end') && !this.voiceNow) { off(); r(); } }); } })); }

  stopVoice() {
    this.cancelledBefore = (this.gen || 0) + 1;
    const v = this.voiceNow;
    if (v) {
      try { v.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02); v.src.stop(this.ctx.currentTime + 0.08); } catch (e) { /* zaten bitti */ }
      this.voiceNow = null;
      this.activeVoices = Math.max(0, (this.activeVoices || 0) - 1);
      v.counted = false;
      v.done();
    }
    this.unduck();
  }

  async playVoice(id) {
    const url = this.urlFor(id);
    const buf = await this.loadUrl(url);
    this.played.push(id);
    this.emit('voice', id);
    if (!buf || !this.ctx) { this.emit('voice-missing', id); return id; }
    if (this.voiceNow) this.stopVoice();
    return new Promise((resolve) => {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf; src.connect(gain); gain.connect(this.voiceBus);
      let finished = false;
      const done = () => {
        if (finished) return; finished = true;
        if (this.voiceNow && this.voiceNow.counted && this.voiceNow.src === src) this.activeVoices = Math.max(0, this.activeVoices - 1);
        if (this.voiceNow && this.voiceNow.src === src) { this.voiceNow = null; this.unduck(); }
        this.emit('voice-end', id);
        resolve(id);
      };
      src.onended = done;
      this.voiceNow = { id, src, gain, done, counted: true };
      this.activeVoices = (this.activeVoices || 0) + 1;
      this.maxConcurrentVoice = Math.max(this.maxConcurrentVoice, this.activeVoices);
      this.duck();
      src.start();
    });
  }

  get speaking() { return !!this.voiceNow; }

  // --- müzik ve efekt -------------------------------------------------------------------------
  duck() { if (this.ctx) this.duckNode.gain.setTargetAtTime(DUCK, this.ctx.currentTime, 0.08); this.ducked = true; }
  unduck() { if (this.ctx) this.duckNode.gain.setTargetAtTime(1, this.ctx.currentTime, 0.25); this.ducked = false; }

  async playMusic(url) {
    const buf = await this.loadUrl(this.base + url);
    if (!buf || !this.ctx) return false;
    this.stopMusic();
    const src = this.ctx.createBufferSource();
    src.buffer = buf; src.loop = true; src.connect(this.duckNode); src.start();
    this.musicSrc = src; this.musicUrl = url;
    return true;
  }

  stopMusic() { if (this.musicSrc) { try { this.musicSrc.stop(); } catch (e) { /* */ } this.musicSrc = null; } }

  async sfx(url) {
    (this.sfxLog || (this.sfxLog = [])).push(url);
    const buf = await this.loadUrl(this.base + url);
    if (!buf || !this.ctx) return false;
    const src = this.ctx.createBufferSource();
    src.buffer = buf; src.connect(this.sfxBus); src.start();
    return true;
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(type, data) { for (const fn of this.listeners) fn(type, data); }
}
