// Süre/aşama kayıt satırını (ebeveyn/kayit.js) bütün oyunlara ekler. Kullanım: node tools/ebeveyn-kayit.js
// Kök dizinde index.html'i olan her klasör oyundur; tekrar çalıştırmak güvenli (satır varsa dokunmaz).
// Yeni oyun ekleyince bunu çalıştırın ve ebeveyn/oyunlar.js listesine oyunun satırını yazın.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const LINE = '<script src="../ebeveyn/kayit.js" defer></script>';
const files = fs.readdirSync(ROOT).filter((d) => d !== 'ebeveyn' && fs.existsSync(path.join(ROOT, d, 'index.html'))).map((d) => `${d}/index.html`);
files.push('zeka/src.html');   // zeka/index.html bundan üretilir
for (const f of files) {
  const p = path.join(ROOT, f), s = fs.readFileSync(p, 'utf8');
  if (s.includes('ebeveyn/kayit.js')) continue;
  const out = s.replace(/<\/title>/, (m) => `${m}\n${LINE}`);
  if (out === s) { console.error('başlık bulunamadı:', f); process.exitCode = 1; continue; }
  fs.writeFileSync(p, out); console.log('eklendi:', f);
}
