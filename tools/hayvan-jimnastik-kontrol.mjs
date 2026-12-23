#!/usr/bin/env node
// Hayvan Jimnastik Okulu: eksik dosya ve içerik kontrolü.  node tools/hayvan-jimnastik-kontrol.mjs [--json]
// Hata (çıkış kodu 1): JSON'da adı geçen ama diskte olmayan dosya (manifest'te "missing" işaretli değilse),
// manifest'te olmayan görsel, eksik hayvan pozu, kaydı olmayan ses satırı, 8 kelimeden uzun yönerge,
// 4'ten az değişkenli övgü/tekrar grubu, oyun kodunda speechSynthesis.
// Uyarı: yer tutucular ve "missing" dosyalar (bitmiş sayılmaz, dürüstçe listelenir).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GAME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'hayvan-jimnastik');
const read = (p) => JSON.parse(fs.readFileSync(path.join(GAME, p), 'utf8'));

export function check() {
  const errors = [], warnings = [], placeholders = [], missingOk = [];
  const voice = read('content/voice-lines.json'), animals = read('content/animals.json'), games = read('content/games.json'), man = read('assets/manifest.json');
  const assets = new Map(man.assets.map((a) => [a.file, a]));
  const exists = (f) => fs.existsSync(path.join(GAME, f));

  for (const a of man.assets) {
    if (a.status === 'missing') { if (!exists(a.file)) missingOk.push(a.file); else warnings.push(`${a.file} diskte var ama manifest'te "missing"`); continue; }
    if (!exists(a.file)) errors.push(`manifest'teki dosya yok: ${a.file}`);
    if (a.status === 'placeholder') placeholders.push(a.file);
    if (a.status === 'final' && !a.license) errors.push(`bitmiş görselin lisansı yazılmamış: ${a.file}`);
    if (a.type === 'image' && !a.prompt) errors.push(`istem yok: ${a.file}`);
  }
  const needAsset = (f, where) => { if (!assets.has(f)) errors.push(`${where}: ${f} assets/manifest.json'da yok`); else if (assets.get(f).status !== 'missing' && !exists(f)) errors.push(`${where}: ${f} diskte yok`); };
  for (const a of animals.animals) {
    for (const p of animals.poses) { if (!a.images[p]) errors.push(`${a.id}: '${p}' pozu yok`); else needAsset(a.images[p], a.id); }
    if (a.images.blink) needAsset(a.images.blink, a.id);
    if (a.sound) needAsset(a.sound, a.id);
    for (const id of Object.values(a.lines || {})) if (!voice.lines.some((l) => l.id === id)) errors.push(`${a.id}: '${id}' satırı voice-lines.json'da yok`);
  }
  for (const g of games.games) {
    needAsset(g.door, g.id);
    if (g.ready && !exists(g.module)) errors.push(`${g.id}: modül yok: ${g.module}`);
  }
  const ids = new Set();
  const groups = {};
  for (const l of voice.lines) {
    if (ids.has(l.id)) errors.push(`aynı id iki kez: ${l.id}`); ids.add(l.id);
    (groups[l.group] ||= []).push(l.id);
    const f = `${voice.narrator.folder}/${l.id}.mp3`;
    if (!exists(f)) errors.push(`ses kaydı yok: ${f} ("${l.text}")`);
    const words = l.text.replace(/\.\.\.|…/g, ' ').split(/\s+/).filter(Boolean).length;
    if (words > 8 && !l.fixedByParent) errors.push(`8 kelimeden uzun: ${l.id} (${words})`);
    if (/lütfen|seçiniz|yanlış/i.test(l.text)) errors.push(`yasaklı ton: ${l.id}`);
  }
  for (const g of ['aferin', 'tekrar', 'ipucu', 'goster']) if ((groups[g] || []).length < 4) errors.push(`'${g}' grubunda 4'ten az satır`);
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  for (const f of walk(GAME).filter((f) => /\.(js|html)$/.test(f))) {
    if (/speechSynthesis|SpeechSynthesisUtterance/.test(fs.readFileSync(f, 'utf8'))) errors.push(`speechSynthesis kullanılıyor: ${path.relative(GAME, f)}`);
  }
  if (placeholders.length) warnings.push(`${placeholders.length} yer tutucu görsel (bitmiş değil)`);
  if (missingOk.length) warnings.push(`${missingOk.length} dosya henüz yok: ${missingOk.join(', ')}`);
  return { errors, warnings, placeholders, missing: missingOk };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = check();
  if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 1));
  else {
    for (const e of r.errors) console.log('HATA  ', e);
    for (const w of r.warnings) console.log('uyarı ', w);
    console.log(r.errors.length ? `${r.errors.length} hata` : 'tamam');
  }
  process.exit(r.errors.length ? 1 : 0);
}
