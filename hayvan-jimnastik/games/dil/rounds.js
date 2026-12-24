// "Kim Bu?" turlarını kuran saf fonksiyonlar (testleri tests/hayvan-jimnastik-test.js içinde).
// 1. seviye: hayvan sesini duy, 2 hayvandan seç (yalnızca gerçek, lisanslı kaydı olan hayvanlar hedef olur).
// 2. seviye: adını ya da kısa tarifini duy, 3 hayvandan seç (tarifi iki hayvana uyabilecekler birlikte gösterilmez).
// 3. seviye: ilk heceyi duy, 3 hayvandan seç (seçeneklerin ilk harfleri de birbirinden farklı).

export const CHOICES = { 1: 2, 2: 3, 3: 3 };

const shuffle = (arr, rnd) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const initial = (a) => a.firstSyllable.toLocaleLowerCase('tr')[0];

export function targetsFor(level, animals, soundOk) {
  if (level === 1) return animals.filter((a) => soundOk(a));
  if (level === 3) return animals.filter((a) => a.syllableRound !== false && a.lines.syllable);
  return animals;
}

// soundOk(a): hayvanın gerçek sesi var mı. last: bir önceki hedefin id'si (arka arkaya aynı hayvan gelmez).
export function makeRound(level, allAnimals, { rnd = Math.random, soundOk = () => true, last = null } = {}) {
  const animals = allAnimals.filter((a) => a.lines && a.lines.name);   // yalnızca Dil cümleleri kayıtlı hayvanlar
  let lv = level;
  let pool = targetsFor(lv, animals, soundOk);
  if (!pool.length) { lv = 2; pool = animals; }            // hiç ses yoksa 1. seviye yerine 2. seviye oynanır
  const fresh = pool.filter((a) => a.id !== last);
  const target = (fresh.length ? fresh : pool)[Math.floor(rnd() * (fresh.length ? fresh : pool).length)];
  let kind = lv === 1 ? 'sound' : lv === 3 ? 'syllable' : (rnd() < 0.5 ? 'name' : 'desc');
  const n = CHOICES[lv];
  const ok = (cand, chosen) => {
    if (cand.id === target.id || chosen.some((c) => c.id === cand.id)) return false;
    if (kind === 'desc') {
      const clash = (x, y) => (x.descClash || []).includes(y.id) || (y.descClash || []).includes(x.id);
      if (clash(cand, target)) return false;
    }
    if (kind === 'syllable') {
      if ([target, ...chosen].some((c) => initial(c) === initial(cand) || c.firstSyllable === cand.firstSyllable)) return false;
    }
    return true;
  };
  const chosen = [];
  for (const cand of shuffle(animals, rnd)) { if (chosen.length >= n - 1) break; if (ok(cand, chosen)) chosen.push(cand); }
  const options = shuffle([target, ...chosen], rnd).map((a) => a.id);
  const prompt = kind === 'sound' ? ['dinle'] : kind === 'name' ? [target.lines.name] : kind === 'desc' ? [target.lines.desc] : [target.lines.syllable];
  return { level: lv, kind, target: target.id, options, prompt };
}
