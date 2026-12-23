// Seviye ve ipucu kuralları (saf fonksiyonlar, testleri tests/hayvan-jimnastik-test.js içinde).
// - Son 5 turun 4'ünde ilk denemede doğru: bir üst seviye.
// - Arka arkaya 2 zorlanılan tur (ipucu ya da gösterim gerekti): sessizce bir alt seviye.
// - Yanlışlar: 1. nazik tekrar, 2. ipucu (doğru seçenek parlar), 3. gösterim (doğruyu gösterir, çocuk dokunarak bitirir).

export const WINDOW = 5;
export const UP_AFTER = 4;
export const DOWN_AFTER = 2;

export function hintStep(mistakes) {
  if (mistakes <= 0) return 'none';
  if (mistakes === 1) return 'retry';
  if (mistakes === 2) return 'clue';
  return 'demo';
}

// bir tur zorlanılmış sayılır: en az 2 yanlış (yani ipucu ya da gösterim gerekti)
export const struggled = (r) => r.mistakes >= 2;

export function createLevel({ level = 1, min = 1, max = 3, history = [] } = {}) {
  return { level, min, max, window: history.slice(-WINDOW), struggleRun: 0 };
}

// r = { firstTry: boolean, mistakes: number }; yeni durumu ve olan değişikliği döndürür
export function recordRound(state, r) {
  const s = { ...state, window: [...state.window, !!r.firstTry].slice(-WINDOW) };
  s.struggleRun = struggled(r) ? state.struggleRun + 1 : 0;
  let change = 0;
  if (s.window.length >= WINDOW && s.window.filter(Boolean).length >= UP_AFTER && s.level < s.max) {
    s.level += 1; change = 1;
  } else if (s.struggleRun >= DOWN_AFTER && s.level > s.min) {
    s.level -= 1; change = -1;
  }
  if (change) { s.window = []; s.struggleRun = 0; }
  return { state: s, change };
}
