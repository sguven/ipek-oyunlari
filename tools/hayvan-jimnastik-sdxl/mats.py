import json, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import label, binary_opening
F = json.load(open('final_a.json')); G = '/home/user/ipek-oyunlari/hayvan-jimnastik/'
SRC = {'kirmizi': ('cand/mats/kirmizi_r2.png', 'cand/mats/kirmizi_fix.png')}
for a in ['kirmizi', 'mavi', 'sari', 'yesil']:
    f = f'assets/mats/{a}.webp'; ms, cs = SRC.get(a, (F[f], F[f]))
    x = np.asarray(Image.open(ms).convert('RGB').resize((768, 768), Image.LANCZOS)).astype(float)
    c = Image.open(cs).convert('RGB').resize((768, 768), Image.LANCZOS)
    bg = np.median(np.concatenate([x[:8, :8].reshape(-1, 3), x[:8, -8:].reshape(-1, 3), x[-8:, :8].reshape(-1, 3), x[-8:, -8:].reshape(-1, 3)]), 0)
    m = np.abs(x - bg).sum(2) > 60; m = binary_opening(m, iterations=8); lab, n = label(m); k = np.bincount(lab.ravel())[1:].argmax() + 1; m = lab == k
    ys, xs = np.where(m); y0, y1 = np.percentile(ys, [1, 99]).astype(int); x0, x1 = np.percentile(xs, [1, 99]).astype(int)
    i = {'mavi': 30, 'sari': 12}.get(a, 0); c = c.crop((x0 + i, y0 + i, x1 - i, y1 - i)).resize((700, 700), Image.LANCZOS)
    mask = Image.new('L', (700, 700), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, 699, 699], radius=60, fill=255)
    out = Image.new('RGBA', (768, 768), (0, 0, 0, 0)); c.putalpha(mask); out.paste(c, (34, 34), c)
    out.save(G + f, 'WEBP', quality=85, method=6); print(a, x0, y0, x1, y1)
