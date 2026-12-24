import numpy as np, colorsys
from PIL import Image
im = Image.open('cand/mats/kirmizi_r2.png').convert('RGB'); x = np.asarray(im).astype(float) / 255
mx, mn = x.max(2), x.min(2); sat = (mx - mn) / (mx + 1e-6); lum = x.mean(2)
H, W = lum.shape; yy, xx = np.mgrid[:H, :W]
inner = (xx > W * .17) & (xx < W * .83) & (yy > H * .17) & (yy < H * .83)
redpx = (sat > .35) & (x[..., 0] > x[..., 1] + .15)
heart = inner & redpx
grey = (sat < .2) & ~heart
red = np.array([.86, .16, .18])
out = x.copy()
out[grey] = red * (0.55 + 0.7 * lum[grey, None])  # keep the vinyl texture as shading
out[heart] = 0.97 * (0.85 + 0.15 * lum[heart, None] / lum[heart].max())
# white heart outline that was white stays white (it is grey-free bright: sat<.2 and lum>.85)
wh = (sat < .2) & (lum > .86) & inner
out[wh] = x[wh]
Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save('cand/mats/kirmizi_fix.png')
