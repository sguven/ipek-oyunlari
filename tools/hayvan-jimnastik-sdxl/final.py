# python final.py final.json : {asset_file: candidate_png}. Upscale + light refine, cut out if transparent, save webp into the game.
import torch, json, sys, os, time
if not hasattr(torch.jit, "script"): torch.jit.script = lambda f=None, *a, **k: f
from diffusers import StableDiffusionXLImg2ImgPipeline
from PIL import Image
from rembg import remove, new_session
torch.set_num_threads(4)
GAME = '/home/user/ipek-oyunlari/hayvan-jimnastik/'
M = {a['file']: a for a in json.load(open(GAME + 'assets/manifest.json'))['assets']}
i2i = StableDiffusionXLImg2ImgPipeline.from_pretrained('stabilityai/sdxl-turbo', torch_dtype=torch.bfloat16, variant='fp16')
cut = new_session('isnet-general-use')
jobs = json.load(open(sys.argv[1]))
for f, src in jobs.items():
    a = M[f]; W, H = a['size']; t = time.time()
    k = 1024 / max(W, H); rw, rh = int(W * k) // 8 * 8, int(H * k) // 8 * 8
    im = Image.open(src).convert('RGB').resize((rw, rh), Image.LANCZOS)
    pr = 'high detail realistic photograph, sharp focus, ' + a['prompt'][:200]
    im = i2i(pr, image=im, strength=(0.5 if 'perde' in f else 0.3), num_inference_steps=7, guidance_scale=0.0, generator=torch.Generator().manual_seed(5)).images[0]
    if a.get('transparent') and 'perde' not in f:
        im = remove(im, session=cut)
        if '/mats/' in f:
            import numpy as np; from scipy.ndimage import binary_fill_holes
            a_ = np.array(im); m_ = binary_fill_holes(a_[..., 3] > 100); a_[..., 3] = np.where(m_, 255, 0); im = Image.fromarray(a_)
    im = im.resize((W, H), Image.LANCZOS)
    os.makedirs(os.path.dirname(GAME + f), exist_ok=True)
    im.save(GAME + f, 'WEBP', quality=82, method=6)
    print('ok', f, round(time.time() - t, 1), flush=True)
print('ALLDONE', flush=True)
