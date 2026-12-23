// "Kim Nerede Yaşar, Ne Yer?" turlarını kuran saf fonksiyonlar (testleri tests/hayvan-jimnastik-test.js içinde).
// 1. seviye: hayvanı 2 evden doğru olana götür. 2. seviye: 3 evden. 3. seviye: hayvanı yiyeceğiyle eşleştir.
// Kural: bir turda savunulabilir iki doğru cevap olmaz. Ev turlarında 'notWith' içindeki yerler, yiyecek turlarında
// 'distractors' dışındaki yiyecekler gösterilmez (ör. ayı fındık ve ot da yer, bu yüzden ayının turunda yalnızca bambu çıkar).

export const PLACES = { 1: 2, 2: 3 };

const shuffle = (arr, rnd) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// last: bir önceki turun hayvanı (arka arkaya aynı hayvan gelmez).
export function makeFenRound(level, fen, { rnd = Math.random, last = null } = {}) {
  const meal = level >= 3;
  const pool = meal ? fen.meals : fen.homes;
  const fresh = pool.filter((p) => p.animal !== last);
  const from = fresh.length ? fresh : pool;
  const pair = from[Math.floor(rnd() * from.length)];
  let options;
  if (meal) {
    options = [pair.food, ...shuffle(pair.distractors, rnd).slice(0, 2)];
  } else {
    const n = PLACES[level] || 2;
    const others = fen.places.map((p) => p.id).filter((id) => id !== pair.place && !(pair.notWith || []).includes(id));
    options = [pair.place, ...shuffle(others, rnd).slice(0, n - 1)];
  }
  return { level: meal ? 3 : level, kind: meal ? 'meal' : 'home', animal: pair.animal, target: meal ? pair.food : pair.place,
    options: shuffle(options, rnd), lines: pair.lines };
}

// Bir turda savunulabilir ikinci cevap var mı? (test ve içerik denetimi için)
export function ambiguous(round, fen) {
  if (round.kind === 'meal') {
    const m = fen.meals.find((x) => x.animal === round.animal);
    return round.options.some((o) => o !== m.food && !m.distractors.includes(o));
  }
  const h = fen.homes.find((x) => x.animal === round.animal);
  return round.options.some((o) => o !== h.place && (h.notWith || []).includes(o));
}
