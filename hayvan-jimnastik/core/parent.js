// Ebeveyn alanı: köşedeki kilide 3 saniye basılı tutmak + basit bir çarpma sorusu.
// İçinde: oturum süresi, ses, müzik, oyun seviyeleri, basit ilerleme ve sıfırlama. Hepsi yalnızca bu cihazda.
export const HOLD_MS = 3000;

export function makeQuestion(rnd = Math.random) {
  const a = 2 + Math.floor(rnd() * 7), b = 2 + Math.floor(rnd() * 7);
  const answer = a * b;
  const opts = new Set([answer]);
  while (opts.size < 4) {
    const d = [a, b, -a, -b, 1, -1, 10, -2][Math.floor(rnd() * 8)];
    const v = answer + d;
    if (v > 0) opts.add(v);
  }
  return { a, b, answer, options: [...opts].sort((x, y) => x - y) };
}

export function setupParent({ button, root, store, audio, games, session, onChange }) {
  let timer = null, startT = 0, raf = 0;
  const ring = button.querySelector('.ring');
  const setP = (p) => ring && ring.style.setProperty('--p', p);
  const cancel = () => { clearTimeout(timer); cancelAnimationFrame(raf); button.classList.remove('holding'); setP(0); };
  const tick = () => { setP(Math.min(1, (performance.now() - startT) / HOLD_MS)); raf = requestAnimationFrame(tick); };
  button.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    startT = performance.now(); button.classList.add('holding'); tick();
    timer = setTimeout(() => { cancel(); ask(); }, HOLD_MS);
  });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) button.addEventListener(ev, cancel);
  button.addEventListener('contextmenu', (e) => e.preventDefault());

  function ask() {
    const q = makeQuestion();
    root.hidden = false;
    root.innerHTML = `<div class="sheet gate" role="dialog" aria-label="Ebeveyn alanı">
      <p class="p-title">Ebeveyn alanı</p>
      <p class="p-q">${q.a} × ${q.b} = ?</p>
      <div class="p-opts">${q.options.map((o) => `<button class="p-btn" data-v="${o}">${o}</button>`).join('')}</div>
      <button class="p-close" data-close>Kapat</button></div>`;
    root.querySelector('[data-close]').onclick = close;
    root.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => (+b.dataset.v === q.answer ? panel() : ask()); });
  }

  function panel() {
    const s = store.settings;
    const rows = games.map((g) => {
      const p = store.game(g.id);
      const pct = p.rounds ? Math.round((100 * p.firstTry) / p.rounds) : 0;
      const lv = s.levels[g.id] ?? '';
      return `<tr><td>${g.title}</td><td>${p.rounds}</td><td>${p.rounds ? pct + '%' : '–'}</td><td>${p.level}</td>
        <td><select data-level="${g.id}"><option value="">Otomatik</option>${[1, 2, 3].map((n) => `<option ${lv === n ? 'selected' : ''}>${n}</option>`).join('')}</select></td></tr>`;
    }).join('');
    root.innerHTML = `<div class="sheet" role="dialog" aria-label="Ebeveyn ayarları">
      <p class="p-title">Ebeveyn ayarları</p>
      <label class="p-row">Oturum süresi
        <span class="seg">${[3, 4, 5].map((m) => `<button data-min="${m}" aria-pressed="${s.sessionMinutes === m}">${m} dk</button>`).join('')}</span></label>
      <label class="p-row">Ses <input type="range" min="0" max="1" step="0.05" value="${s.volume}" data-vol="master"></label>
      <label class="p-row">Müzik <input type="range" min="0" max="1" step="0.05" value="${s.music}" data-vol="music"></label>
      <table class="p-table"><thead><tr><th>Oyun</th><th>Tur</th><th>İlk denemede</th><th>Seviye</th><th>Seviye ayarı</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="p-note">Kayıtlar yalnızca bu cihazda tutulur. Hesap, reklam, analiz ya da veri gönderimi yoktur.</p>
      <div class="p-foot"><button class="p-reset" data-reset>İlerlemeyi sıfırla</button><button class="p-close" data-close>Kapat</button></div></div>`;
    root.querySelector('[data-close]').onclick = close;
    root.querySelectorAll('[data-min]').forEach((b) => b.onclick = () => {
      s.sessionMinutes = +b.dataset.min; session.setMinutes(s.sessionMinutes); store.save(); panel();
    });
    root.querySelectorAll('[data-vol]').forEach((r) => r.oninput = () => {
      const k = r.dataset.vol; const v = +r.value;
      if (k === 'master') s.volume = v; else s.music = v;
      audio.setVolume(k, v); store.save();
    });
    root.querySelectorAll('[data-level]').forEach((sel) => sel.onchange = () => {
      s.levels[sel.dataset.level] = sel.value ? +sel.value : null; store.save(); onChange && onChange();
    });
    const reset = root.querySelector('[data-reset]');
    reset.onclick = () => {
      if (reset.dataset.sure) { store.reset(); session.setMinutes(store.settings.sessionMinutes); onChange && onChange(); panel(); return; }
      reset.dataset.sure = '1'; reset.textContent = 'Emin misiniz? Tekrar dokunun';
    };
  }

  function close() { root.hidden = true; root.innerHTML = ''; }
  return { open: ask, panel, close };
}
