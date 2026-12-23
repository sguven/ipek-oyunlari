// Oturum süresi: ekranda saat yok. Süre dolunca oyun o turu bitirir, sonra kabuk vedalaşır.
export class Session {
  constructor(minutes = 4, now = () => performance.now()) {
    this.now = now;
    this.setMinutes(minutes);
    this.start = now();
    this.hiddenAt = null;
    this.hiddenTotal = 0;
  }
  setMinutes(m) { this.limitMs = Math.max(0.05, m) * 60000; }
  pause() { if (this.hiddenAt == null) this.hiddenAt = this.now(); }
  resume() { if (this.hiddenAt != null) { this.hiddenTotal += this.now() - this.hiddenAt; this.hiddenAt = null; } }
  get elapsed() { return (this.hiddenAt ?? this.now()) - this.start - this.hiddenTotal; }
  get over() { return this.elapsed >= this.limitMs; }
  restart() { this.start = this.now(); this.hiddenTotal = 0; this.hiddenAt = null; }
}
