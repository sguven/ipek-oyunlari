// Bütün kayıtlar yalnızca bu cihazda, localStorage içinde. Hesap, analiz ya da veri gönderimi yok.
export const KEY = 'hayvan-jimnastik-v1';

export const DEFAULTS = () => ({
  settings: { sessionMinutes: 4, volume: 0.9, music: 0.5, levels: {} },   // levels[gameId] = null (otomatik) ya da 1..3
  progress: {},                                                            // progress[gameId] = { level, rounds, firstTry, window, minutes }
  shows: [],
});

export class Store {
  constructor(storage = window.localStorage) {
    this.storage = storage;
    this.data = DEFAULTS();
    try {
      const raw = storage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        this.data = { ...DEFAULTS(), ...d, settings: { ...DEFAULTS().settings, ...(d.settings || {}) } };
      }
    } catch (e) { /* bozuk kayıt: varsayılanla devam */ }
  }
  save() { try { this.storage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* özel mod: bellekte kalır */ } }
  get settings() { return this.data.settings; }
  game(id) {
    if (!this.data.progress[id]) this.data.progress[id] = { level: 1, rounds: 0, firstTry: 0, window: [], minutes: 0 };
    return this.data.progress[id];
  }
  reset() { this.data = DEFAULTS(); this.save(); }
}
