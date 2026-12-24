// "Minderleri Diz" turlarını kuran saf fonksiyonlar (testleri tests/hayvan-jimnastik-test.js içinde).
// 1. seviye: 4 minderi (2 renk x 2) renklerine göre 2 kutuya ayır. Her rengin kendi deseni var, renk tek ipucu değil.
// 2. seviye: aynı renkteki 3 minderi küçükten büyüğe diz.
// 3. seviye: örüntüyü tamamla. İlk başarılar AB, sonra AAB ya da ABC. Son kare boştur, 3 seçenek gösterilir.

const shuffle = (arr, rnd) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickN = (arr, n, rnd) => shuffle(arr, rnd).slice(0, n);

export const UNITS = { ab: [0, 1], aab: [0, 0, 1], abc: [0, 1, 2] };

export function patternKind(abWins, rnd = Math.random, abFirst = 3) {
  if (abWins < abFirst) return 'ab';
  return rnd() < 0.5 ? 'aab' : 'abc';
}

// opts.abWins: 3. seviyede şimdiye kadar kaç AB turu ilk denemede bitti. opts.last: bir önceki turun renk dizisi (tekrarı önlemek için)
export function makeMantikRound(level, data, { rnd = Math.random, abWins = 0, last = null } = {}) {
  const ids = data.mats.map((m) => m.id);
  let r;
  for (let tries = 0; tries < 8; tries++) {
    if (level <= 1) {
      const [a, b] = pickN(ids, 2, rnd);
      const items = shuffle([a, a, b, b], rnd).map((mat, i) => ({ key: 'm' + i, mat }));
      r = { level: 1, kind: 'sort', bins: shuffle([a, b], rnd), items, sig: [a, b].sort().join() };
    } else if (level === 2) {
      const mat = ids[Math.floor(rnd() * ids.length)];
      let order;
      do { order = shuffle([0, 1, 2], rnd); } while (order.join() === '0,1,2');   // hazır sıralı gelmesin
      r = { level: 2, kind: 'size', mat, items: order.map((size) => ({ key: 's' + size, mat, size })), answer: ['s0', 's1', 's2'], sig: mat };
    } else {
      const kind = patternKind(abWins, rnd, data.abFirst);
      const unit = UNITS[kind];
      const cols = pickN(ids, 3, rnd);
      const n = data.trackLength || 6;
      const seq = Array.from({ length: n }, (_, i) => cols[unit[i % unit.length]]);
      const answer = seq[n - 1];
      const used = [...new Set(unit.map((u) => cols[u]))];
      const extra = ids.filter((id) => !used.includes(id));
      const pool = [...used, ...extra].filter((id) => id !== answer);
      const choices = shuffle([answer, ...pool.slice(0, 2)], rnd).map((mat) => ({ key: 'c' + mat, mat }));
      r = { level: 3, kind: 'pattern', pattern: kind, shown: seq.slice(0, n - 1), answer, items: choices, sig: seq.join() };
    }
    if (r.sig !== last) break;
  }
  return r;
}

// Dizilmiş minderlerde ilk yanlış yerin sırası; hepsi doğruysa -1.
export function firstWrong(placed, answer) {
  for (let i = 0; i < answer.length; i++) if (placed[i] !== answer[i]) return i;
  return -1;
}

// Örüntünün tek doğru devamı var mı? (test için: gösterilen 5 kareden birim tek anlamlı çıkmalı)
export function continuations(shown, choices, n) {
  return choices.filter((c) => {
    const seq = [...shown, c];
    for (const unit of Object.values(UNITS)) {
      const L = unit.length;
      // birimi gösterilen ilk L kareden çıkar ve bütün diziye uyuyor mu bak
      const base = seq.slice(0, L);
      if (seq.every((x, i) => x === base[i % L]) && new Set(base).size === new Set(unit).size) return true;
    }
    return false;
  }).length === 1 && shown.length === n - 1;
}
