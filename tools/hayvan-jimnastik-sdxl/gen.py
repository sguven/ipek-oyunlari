# Runs a job list: txt2img or img2img with SDXL-Turbo on CPU. python gen.py jobs.json
import torch, json, sys, os, time
if not hasattr(torch.jit, "script"): torch.jit.script = lambda f=None, *a, **k: f
from diffusers import StableDiffusionXLPipeline, StableDiffusionXLImg2ImgPipeline
from PIL import Image
torch.set_num_threads(4)
p = StableDiffusionXLPipeline.from_pretrained('stabilityai/sdxl-turbo', torch_dtype=torch.bfloat16, variant='fp16')
i2i = StableDiffusionXLImg2ImgPipeline(**p.components)
jobs = json.load(open(sys.argv[1]))
for j in jobs:
    if os.path.exists(j['out']) and not j.get('force'): continue
    t = time.time(); g = torch.Generator().manual_seed(j.get('seed', 1))
    if j.get('init'):
        init = Image.open(j['init']).convert('RGB').resize((j['w'], j['h']), Image.LANCZOS)
        s = j.get('strength', 0.5); steps = max(2, round(j.get('steps', 4) / s)) if s < 1 else j.get('steps', 4)
        im = i2i(j['prompt'], image=init, strength=s, num_inference_steps=max(steps, int(2 / s) + 1), guidance_scale=0.0, generator=g).images[0]
    else:
        im = p(j['prompt'], num_inference_steps=j.get('steps', 2), guidance_scale=0.0, width=j['w'], height=j['h'], generator=g).images[0]
    os.makedirs(os.path.dirname(j['out']), exist_ok=True); im.save(j['out'])
    print('ok', j['out'], round(time.time() - t, 1), flush=True)
print('ALLDONE', flush=True)
