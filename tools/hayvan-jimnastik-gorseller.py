#!/usr/bin/env python3
"""Hayvan Jimnastik Okulu: keep the asset list and the placeholders in step with assets/manifest.json.

    python3 tools/hayvan-jimnastik-gorseller.py            # writes assets/ASSET_LIST.md and any missing placeholder
    python3 tools/hayvan-jimnastik-gorseller.py --force    # redraws every placeholder (never touches status "final")

assets/manifest.json is the single source of truth: every image and sound the game uses, with its size,
transparency, pose, licence and a ready-to-use image prompt. A placeholder is a plain labelled card
("YER TUTUCU") so it can never be mistaken for finished art. To add real art, save it under the same file
name, set "status": "final" and fill "license" and "source"; the game picks it up with no code change.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

GAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'hayvan-jimnastik')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def font(size):
    try:
        return ImageFont.truetype(FONT, size)
    except OSError:
        return ImageFont.load_default()


def placeholder(a, path):
    w, h = a['size']
    transparent = a.get('transparent', False)
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0) if transparent else (236, 228, 214, 255))
    d = ImageDraw.Draw(img)
    pad = max(8, w // 40)
    d.rounded_rectangle([pad, pad, w - pad, h - pad], radius=w // 14,
                        fill=(250, 246, 238, 235), outline=(150, 140, 125, 255), width=max(3, w // 160))
    # dashed inner frame: says "this is a slot", not a drawing
    step = max(18, w // 30)
    for x in range(pad * 3, w - pad * 3, step * 2):
        d.line([x, pad * 3, x + step, pad * 3], fill=(190, 180, 165, 255), width=3)
        d.line([x, h - pad * 3, x + step, h - pad * 3], fill=(190, 180, 165, 255), width=3)
    big = a.get('size_role') != 'background'
    k = 1 if big else 0.32          # a background keeps its label small and faint so the screen stays usable
    alpha = 255 if big else 120
    lines = [('YER TUTUCU', w // 11 * k, (120, 110, 98)), (a['label'], w // 13 * k, (70, 62, 54)),
             (a.get('pose_tr', ''), w // 16 * k, (120, 110, 98)), (f"{w}x{h}" + (' saydam' if transparent else ''), w // 26 * k, (150, 140, 125))]
    fitted = []
    for text, size, col in lines:
        if not text:
            continue
        size = int(size)
        while size > 10 and d.textlength(text, font=font(size)) > w - pad * 8:
            size -= 2
        fitted.append((text, size, col))
    total = sum(s * 1.35 for _, s, _ in fitted)
    y = (h - total) / 2 if big else pad * 5
    for text, size, col in fitted:
        f = font(size)
        tw = d.textlength(text, font=f)
        d.text(((w - tw) / 2, y), text, font=f, fill=col + (alpha,))
        y += size * 1.35
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, 'WEBP', quality=70, method=6)


def main():
    force = '--force' in sys.argv
    man = json.load(open(os.path.join(GAME, 'assets', 'manifest.json'), encoding='utf-8'))
    style = man['style']
    made = 0
    for a in man['assets']:
        if a['type'] != 'image' or a['status'] == 'final':
            continue
        path = os.path.join(GAME, a['file'])
        if force or not os.path.exists(path):
            placeholder(a, path)
            made += 1
    out = ['# Hayvan Jimnastik Okulu: görsel ve ses listesi', '',
           'Bu dosya `tools/hayvan-jimnastik-gorseller.py` ile `assets/manifest.json` dosyasından üretilir; elle değiştirmeyin.', '',
           '**Durum:** `placeholder` = etiketli yer tutucu (bitmiş çizim değil), `missing` = dosya yok, oyun onsuz çalışır, `final` = bitmiş ve lisansı kayıtlı.', '',
           '## Ortak stil paragrafı (her görsel isteminin sonuna eklenir)', '', '> ' + style, '',
           '## Liste', '',
           '| Dosya | Tür | Boyut | Saydam | Poz / içerik | Durum | Lisans |', '|---|---|---|---|---|---|---|']
    for a in man['assets']:
        size = 'x'.join(map(str, a['size'])) if a.get('size') else a.get('duration', '')
        out.append(f"| `{a['file']}` | {a['type']} | {size} | {'evet' if a.get('transparent') else 'hayır'} | {a.get('pose_tr') or a['label']} | {a['status']} | {a.get('license') or '-'} |")
    out += ['', '## Hazır istemler', '']
    for a in man['assets']:
        out.append(f"### `{a['file']}`")
        out.append('')
        if a['type'] == 'image':
            out.append('```')
            out.append(a['prompt'] + ' ' + style)
            out.append('```')
        else:
            out.append(a['prompt'])
        if a.get('notes'):
            out.append('')
            out.append('Not: ' + a['notes'])
        out.append('')
    open(os.path.join(GAME, 'assets', 'ASSET_LIST.md'), 'w', encoding='utf-8').write('\n'.join(out))
    print(f'{made} placeholder(s) drawn, {len(man["assets"])} assets listed')


if __name__ == '__main__':
    main()
